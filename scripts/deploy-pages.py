#!/usr/bin/env python3
"""Direct-upload deploy dist/ to Cloudflare Pages project `xtcer`.

Uses the Muse custom.cloudflare dynamic-credential surrogate (the real
token is never read, printed, or stored). Implements the wrangler Pages
direct-upload protocol:
  upload-token -> assets/check-missing -> assets/upload ->
  assets/upsert-hashes -> POST deployments (manifest + _worker.bundle
  + _headers + _routes.json)

Usage: python3 scripts/deploy-pages.py [--branch main] [--message TEXT]
Rollback: POST /accounts/{id}/pages/projects/xtcer/deployments/{id}/rollback
(see deploy-pipeline doc), or redeploy a previous commit.
"""
from __future__ import annotations

import argparse
import base64
import json
import mimetypes
import subprocess
import sys
import urllib.error
import urllib.request
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
ACCOUNT_ID = "e0b59ba0845dba41abc02c1b14f7895e"
PROJECT = "xtcer"
SPECIAL = {"_worker.js", "_headers", "_redirects", "_routes.json"}

sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request, read_json_response  # noqa: E402

try:
    import blake3
except ImportError:  # deploy.sh installs it into a cache dir on PYTHONPATH
    sys.exit("missing blake3: pip install blake3")


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


OPENER = urllib.request.build_opener(NoRedirect())


def api(method, path, payload=None, data=None, content_type=None, jwt=None):
    body = data
    headers = {"Accept": "application/json", "User-Agent": "xtcer-deploy/1.0"}
    if payload is not None:
        body = json.dumps(payload).encode()
        headers["Content-Type"] = "application/json"
    elif content_type:
        headers["Content-Type"] = content_type
    req = urllib.request.Request(
        "https://api.cloudflare.com/client/v4" + path, data=body,
        method=method, headers=headers)
    if jwt:
        req.add_header("Authorization", f"Bearer {jwt}")
    else:
        add_surrogate_to_request(req, "custom.cloudflare",
                                 allowed_hosts=["api.cloudflare.com"])
    try:
        with OPENER.open(req, timeout=120) as resp:
            return resp.status, read_json_response(resp)
    except urllib.error.HTTPError as e:
        raw = e.read().decode("utf-8", "replace")
        try:
            return e.code, json.loads(raw)
        except json.JSONDecodeError:
            return e.code, {"success": False, "errors": [{"message": raw[:500]}]}


def call(method, path, **kw):
    status, body = api(method, path, **kw)
    if status >= 400 or not body.get("success", False):
        raise RuntimeError(f"{method} {path} -> HTTP {status}: {body.get('errors')}")
    return body.get("result")


def multipart(parts):
    """parts: list of (name, filename|None, content_type, bytes)"""
    boundary = "----xtcer-deploy-" + uuid.uuid4().hex
    chunks = []
    for name, filename, ctype, content in parts:
        disp = f'Content-Disposition: form-data; name="{name}"'
        if filename:
            disp += f'; filename="{filename}"'
        chunks.append((f"--{boundary}\r\n{disp}\r\n"
                       f"Content-Type: {ctype}\r\n\r\n").encode()
                      + content + b"\r\n")
    chunks.append(f"--{boundary}--\r\n".encode())
    return b"".join(chunks), f"multipart/form-data; boundary={boundary}"


def asset_hash(path: Path) -> str:
    b64 = base64.b64encode(path.read_bytes()).decode()
    ext = path.suffix.lstrip(".")
    return blake3.blake3((b64 + ext).encode()).hexdigest()[:32]


def worker_bundle() -> bytes:
    """_worker.bundle is itself a multipart body: metadata + _worker.js."""
    metadata = {
        "main_module": "_worker.js",
        "compatibility_date": "2025-05-28",
        "compatibility_flags": ["nodejs_compat"],
        "bindings": [{"type": "d1", "name": "DB",
                      "id": "7396e16f-a21a-491d-9852-af670b75698a"}],
    }
    body, _ = multipart([
        ("metadata", None, "application/json",
         json.dumps(metadata).encode()),
        ("_worker.js", "_worker.js", "application/javascript+module",
         (DIST / "_worker.js").read_bytes()),
    ])
    return body


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--branch", default="main")
    ap.add_argument("--message", default="")
    args = ap.parse_args()
    if not (DIST / "_worker.js").exists():
        sys.exit("dist/_worker.js missing: run npm run build first")

    files = {}
    for p in sorted(DIST.rglob("*")):
        if p.is_file() and p.name not in SPECIAL and ".DS_Store" != p.name:
            files["/" + p.relative_to(DIST).as_posix()] = p
    manifest = {url: asset_hash(p) for url, p in files.items()}
    by_hash = {h: files[u] for u, h in manifest.items()}
    print(f"assets: {len(files)}")

    proj = call("GET", f"/accounts/{ACCOUNT_ID}/pages/projects/{PROJECT}")
    latest = proj.get("latest_deployment") or {}
    print(f"current production deployment: {latest.get('id')} "
          f"({(latest.get('deployment_trigger') or {}).get('metadata', {}).get('commit_hash', '?')[:7]})")

    jwt = call("GET", f"/accounts/{ACCOUNT_ID}/pages/projects/{PROJECT}/upload-token")["jwt"]
    missing = call("POST", "/pages/assets/check-missing",
                   payload={"hashes": list(by_hash)}, jwt=jwt) or []
    print(f"missing assets to upload: {len(missing)}")
    if missing:
        batch = []
        for h in missing:
            p = by_hash[h]
            batch.append({
                "key": h,
                "value": base64.b64encode(p.read_bytes()).decode(),
                "metadata": {"contentType":
                             mimetypes.guess_type(p.name)[0] or "application/octet-stream"},
                "base64": True,
            })
        call("POST", "/pages/assets/upload", payload=batch, jwt=jwt)
    call("POST", "/pages/assets/upsert-hashes",
         payload={"hashes": list(by_hash)}, jwt=jwt)

    commit = subprocess.run(["git", "rev-parse", "HEAD"], cwd=ROOT,
                            capture_output=True, text=True).stdout.strip()
    dirty = bool(subprocess.run(["git", "status", "--porcelain"], cwd=ROOT,
                                capture_output=True, text=True).stdout.strip())
    parts = [
        ("manifest", None, "text/plain", json.dumps(manifest).encode()),
        ("branch", None, "text/plain", args.branch.encode()),
        ("commit_hash", None, "text/plain", commit.encode()),
        ("commit_dirty", None, "text/plain", b"true" if dirty else b"false"),
        ("commit_message", None, "text/plain",
         (args.message or f"direct upload {commit[:7]}").encode()),
        ("_worker.bundle", "_worker.bundle", "application/octet-stream",
         worker_bundle()),
    ]
    for name in ("_headers", "_redirects", "_routes.json"):
        p = DIST / name
        if p.exists():
            parts.append((name, name, "application/octet-stream", p.read_bytes()))
    body, ctype = multipart(parts)
    dep = call("POST", f"/accounts/{ACCOUNT_ID}/pages/projects/{PROJECT}/deployments",
               data=body, content_type=ctype)
    print(json.dumps({k: dep.get(k) for k in
                      ("id", "short_id", "environment", "url", "created_on")},
                     ensure_ascii=False))
    print(f"previous deployment (rollback target): {latest.get('id')}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
