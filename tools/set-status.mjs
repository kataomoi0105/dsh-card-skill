// 改某份资料的状态。用法：node tools/set-status.mjs <id> <status> [研究稿路径]
// 例：node tools/set-status.mjs memory-architecture review research/memory-architecture.md
import { readFileSync, writeFileSync } from 'node:fs'
const [id, status, research] = process.argv.slice(2)
const s = JSON.parse(readFileSync('status.json', 'utf8'))
const x = s.items.find(i => i.id === id)
if (!x || !status) { console.error('用法：node tools/set-status.mjs <id> <status> [研究稿路径]'); process.exit(1) }
x.status = status
if (research) x.research = research
for (const k of ['review', 'writing']) s.current[k] = s.current[k].filter(i => i !== id)
if (status === 'review' || status === 'writing') s.current[status].push(id)
s.updated = new Date().toLocaleDateString('sv-SE')
writeFileSync('status.json', JSON.stringify(s, null, 2) + '\n')
console.log(`${id} → ${status}`)
