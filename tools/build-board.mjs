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
  return { ...item, upstreamText: upstream, researchText: research }
})
if (missing.length) {
  console.error('找不到这些文件：\n  ' + missing.join('\n  '))
  process.exit(1)
}

const data = JSON.stringify({ updated: status.updated, current: status.current, items }).replace(/</g, '\\u003c')
const template = readFileSync(join(root, 'tools', 'board-template.html'), 'utf8')
if (!template.includes('/*__DATA__*/null')) { console.error('board-template.html 缺少数据占位符'); process.exit(1) }
writeFileSync(join(root, 'board.html'), template.replace('/*__DATA__*/null', () => data))
console.log(`board.html 已生成：${items.length} 项，更新日期 ${status.updated}`)
