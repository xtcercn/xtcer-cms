/**
 * 搜索同义词扩展（2026-12-24 从 Worker 注入层合并进源码）。
 * 查询包含 key 时额外搜索 values，最多 3 个扩展词。
 */
const SYNONYMS: Array<[string, string[]]> = [
  ['接码', ['验证码', '虚拟号码', '短信接收']],
  ['验证码', ['接码', '虚拟号码']],
  ['虚拟号码', ['接码', '验证码']],
  ['短信接收', ['接码', '验证码']],
  ['白嫖', ['免费']],
  ['机场', ['代理']],
  ['代理', ['机场']],
  ['云服务器', ['vps', '服务器']],
  ['vps', ['云服务器']],
  ['短信', ['接码', '验证码']],
]

export function synonymQueries(q: string): string[] {
  const lower = q.toLowerCase()
  const out: string[] = []
  for (const [key, vals] of SYNONYMS) {
    if (lower.includes(key)) {
      for (const v of vals) {
        const replaced = lower.replace(key, v)
        if (replaced !== lower && !out.includes(replaced)) out.push(replaced)
        if (!out.includes(v) && q.length <= key.length + 2) out.push(v)
      }
      break
    }
  }
  return out.slice(0, 3)
}
