// 生成 review 看板：读 status.json 和各份 md，嵌进一个单文件 board.html。
// 用法（在仓库根目录）：node tools/build-board.mjs
// board.html 直接双击用浏览器打开，不需要服务器。
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const status = JSON.parse(readFileSync(join(root, 'status.json'), 'utf8'))
const read = p => (p && existsSync(join(root, p))) ? readFileSync(join(root, p), 'utf8') : null

const missing = []
const items = status.items.map(item => {
  const upstream = read(item.upstream)
  const research = read(item.research)
  if (item.upstream && upstream === null) missing.push(item.upstream)
  if (item.research && research === null) missing.push(item.research)
  const path = item.upstream ? item.upstream.replace(/^upstream\/tavern-card-builder\//, '') : item.id
  return { ...item, path, upstreamText: upstream, researchText: research }
})

// 原文里互相引用的链接：(xxx.md) → 对应条目 id
const idOfFile = file => {
  const name = file.split('/').pop().replace(/\.md$/, '')
  if (file.includes('templates/')) return 'templates/' + name
  return name
}
for (const item of items) {
  const ids = new Set()
  for (const m of (item.upstreamText || '').matchAll(/\]\(([^)#\s]+\.md)(?:#[^)]*)?\)/g)) {
    if (m[1].includes('../../') || /^\.\.\/(?!assets\/)/.test(m[1])) continue // 指向别的 skill，不算
    const id = idOfFile(m[1])
    if (id !== item.id && items.some(x => x.id === id)) ids.add(id)
  }
  item.links = [...ids]
}
if (missing.length) {
  console.error('找不到这些文件：\n  ' + missing.join('\n  '))
  process.exit(1)
}

const data = JSON.stringify({ updated: status.updated, current: status.current, items }).replace(/</g, '\\u003c')
const template = readFileSync(join(root, 'tools', 'board-template.html'), 'utf8')
if (!template.includes('/*__DATA__*/null')) { console.error('board-template.html 缺少数据占位符'); process.exit(1) }
writeFileSync(join(root, 'board.html'), template.replace('/*__DATA__*/null', () => data))
console.log(`board.html 已生成：${items.length} 项，更新日期 ${status.updated}`)
