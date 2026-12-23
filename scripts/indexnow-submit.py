#!/usr/bin/env python3
"""Submit sitemap URLs to IndexNow (Bing endpoint; api.indexnow.org may time out)."""
import re, json, subprocess, glob, os
key_file = [p for p in glob.glob(os.path.join(os.path.dirname(__file__), '..', 'public', '*.txt'))
            if re.fullmatch(r'[0-9a-f]{32}\.txt', os.path.basename(p))][0]
key = os.path.basename(key_file)[:-4]
sm = subprocess.check_output(['curl', '-s', 'https://xtcer.cn/sitemap.xml'], text=True)
urls = re.findall(r'<loc>([^<]+)</loc>', sm)
print('urls', len(urls))
assert len(urls) > 100, 'sitemap looks truncated, abort'
for i in range(0, len(urls), 1000):
    batch = urls[i:i+1000]
    payload = json.dumps({"host": "xtcer.cn", "key": key,
                          "keyLocation": f"https://xtcer.cn/{key}.txt", "urlList": batch})
    r = subprocess.run(['curl', '-s', '-m', '60', '-w', '\n%{http_code}', '-X', 'POST',
                        'https://www.bing.com/indexnow', '-H',
                        'Content-Type: application/json; charset=utf-8', '--data-binary', '@-'],
                       input=payload, capture_output=True, text=True)
    print('batch', i//1000+1, len(batch), r.stdout.strip()[-120:])
