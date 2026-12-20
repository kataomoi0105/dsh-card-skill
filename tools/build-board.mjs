// 生成 review 网站 board.html（单文件，双击打开，不需要服务器）。
// 用法（在仓库根目录）：node tools/build-board.mjs
// 数据来源：
//   upstream/<skill>/**.md              TW 原文
//   research/<skill>/_classify*.json    子 agent 的分类结果（A/B/C）
//   research/<skill>/<原路径>           B 类 review 稿（或旧研究稿）
//   skills/<skill>/<原路径>             A 类 dsh 改稿
// 同时写出 status.json（自动生成的进度摘要，不要手改）。
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { join, dirname, posix } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const rel = (...p) => join(root, ...p)
const read = p => existsSync(p) ? readFileSync(p, 'utf8') : null

function walk(dir, base = '') {
  const out = []
  for (const name of readdirSync(dir)) {
    const full = join(dir, name), sub = base ? base + '/' + name : name
    if (statSync(full).isDirectory()) out.push(...walk(full, sub))
    else if (name.endsWith('.md')) out.push(sub)
  }
  return out
}

const skillNames = readdirSync(rel('upstream')).filter(n => statSync(rel('upstream', n)).isDirectory()).sort()
const skills = [], files = []
const problems = []

for (const skill of skillNames) {
  // 合并分类结果
  const cls = new Map(); let purpose = ''
  const rdir = rel('research', skill)
  if (existsSync(rdir)) {
    for (const f of readdirSync(rdir).filter(n => /^_classify.*\.json$/.test(n))) {
      try {
        const j = JSON.parse(readFileSync(join(rdir, f), 'utf8'))
        if (!purpose && j.purpose) purpose = j.purpose
        for (const x of j.files || []) cls.set(x.path.replace(/\\/g, '/').replace(/^\.\//, ''), x)
      } catch (e) { problems.push(`${skill}/${f} 读不了：${e.message}`) }
    }
  }
  const paths = walk(rel('upstream', skill)).sort((a, b) => {
    const rank = p => p === 'SKILL.md' ? 0 : p.includes('/') ? 2 : 1
    return rank(a) - rank(b) || a.localeCompare(b)
  })
  const counts = { A: 0, B: 0, C: 0, '?': 0 }
  for (const p of paths) {
    const c = cls.get(p)
    const k = c?.class && 'ABC'.includes(c.class) ? c.class : '?'
    const research = read(rel('research', skill, p))
    const adapted = read(rel('skills', skill, p))
    let status
    if (k === 'A') status = adapted ? 'a-done' : 'a-doing'
    else if (k === 'B') status = research ? 'b-review' : 'b-doing'
    else if (k === 'C') status = 'c-park'
    else status = 'pending'
    counts[k]++
    files.push({
      id: skill + '/' + p, skill, path: p,
      zh: c?.zh || '', cls: k, reason: c?.reason || '', status,
      upstream: read(rel('upstream', skill, p)), research, adapted
    })
  }
  skills.push({ name: skill, purpose, counts, total: paths.length })
}

// 原文里的相互引用：把相对链接解析成 <skill>/<path>
const ids = new Set(files.map(f => f.id))
for (const f of files) {
  const out = new Set()
  for (const m of (f.upstream || '').matchAll(/\]\(([^)#\s]+\.md)(?:#[^)]*)?\)/g)) {
    if (/^[a-z]+:/i.test(m[1])) continue
    const target = posix.normalize(posix.join(posix.dirname(f.id), m[1]))
    if (target !== f.id && ids.has(target)) out.add(target)
  }
  f.links = [...out]
}

const today = new Date().toLocaleDateString('sv-SE')
const decisions = read(rel('research', '_decisions.md')) || ''
const flow = read(rel('research', '_flow-hp.md')) || ''
const api = read(rel('research', '_dsh-interfaces.md')) || ''
const data = JSON.stringify({ updated: today, skills, files, decisions, flow, api }).replace(/</g, '\\u003c')
const template = readFileSync(rel('tools', 'board-template.html'), 'utf8')
if (!template.includes('/*__DATA__*/null')) { console.error('board-template.html 缺少数据占位符'); process.exit(1) }
writeFileSync(rel('board.html'), template.replace('/*__DATA__*/null', () => data))

// 进度摘要
const sum = s => files.filter(f => f.status === s).length
const summary = {
  _说明: '由 tools/build-board.mjs 自动生成，不要手改。分类结果改 research/<skill>/_classify*.json。',
  updated: today,
  totals: { skills: skills.length, files: files.length, 'A 已改好': sum('a-done'), 'A 改写中': sum('a-doing'), 'B 等你看': sum('b-review'), 'B 写稿中': sum('b-doing'), 'C 先放着': sum('c-park'), '未分类': sum('pending') },
  skills: skills.map(s => ({ name: s.name, purpose: s.purpose, total: s.total, ...s.counts }))
}
writeFileSync(rel('status.json'), JSON.stringify(summary, null, 2) + '\n')
console.log(`board.html 已生成：${skills.length} 个 skill，${files.length} 份文件`)
console.log(Object.entries(summary.totals).map(([k, v]) => `${k} ${v}`).join(' · '))
if (problems.length) console.log('注意：\n  ' + problems.join('\n  '))
