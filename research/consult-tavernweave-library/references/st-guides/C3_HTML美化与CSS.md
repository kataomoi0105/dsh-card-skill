# references/st-guides/C3_HTML美化与CSS.md（HTML 美化与 CSS 参考手册）
> B 类 · 原文：upstream/consult-tavernweave-library/references/st-guides/C3_HTML美化与CSS.md（766 行，中文）

## 一页看懂
- **这是做什么的**：教你在卡里做好看的 HTML：配色、网格布局、动画、毛玻璃、纯 CSS 分页、主题色切换；同时讲 ST 怎么净化（DOMPurify，ST 自带的 HTML 安全过滤器）你写的 HTML、为什么样式会丢。
- **它怎么做到的**：一半是通用 CSS 范式（§4–§9：色板、grid、keyframes、backdrop-filter、radio-hack 分页、JS 写 CSS 变量）；另一半是 ST 的限制和绕法（§1–§3、§12–§13：`<script>` 被剥掉、`class` 被加 `custom-` 前缀、`<style>` 变 `<custom-style>`，唯一出路是 iframe）。
- **在 dsh 里差在哪**：通用 CSS 那半原样成立；ST 限制那半在 dsh 基本不存在，因为 dsh 的卡片 HTML 本来就在 iframe 里跑，脚本能执行、类名不会被改。反过来 dsh 有自己的约束：`100vh` 会出黑条要加 meta、`html/body` 的 margin 被归零、高度被设为 auto、小图用 data: URI、颜色用宿主主题变量。
- **建议怎么改**：拆成两半。通用 CSS 半（§4–§11 去掉 `custom-` 相关）按 A 类小改直接用；ST 限制半（§1–§3、§12、§13 的坑 1–4、悬案节）删掉，换成一小节「dsh 的 iframe 渲染约束」。
- **要你决定的**：
  1. 要不要把这份拆成两份文件（通用 CSS 一份、dsh 渲染约束一份）？建议拆，但这会改动原版目录结构，所以先问你。
  2. 色板示例是橙黑/科幻风（卡 A、卡 B），要不要换成 dsh 的 `--dsh-theme-*` 变量写法作为默认？建议换，这样明暗主题自动切换。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| HTML 注入 | 正则 Replace With，进 DOMPurify | 正则替换后整段卡片 HTML 装进 iframe，`<script>` 可执行 | §1–§2 的管线和拦截表不适用，删 | page-contract.md「渲染」；mvu-format.md:53 |
| `<script>` | 消息楼层里被剥，必须借 iframe | iframe 里直接执行（受信任会话无 sandbox；不受信任带 `sandbox="allow-scripts"`） | 不用绕路；要提醒不受信任会话下 `parent` 读写会抛错 | page-contract.md「渲染」 |
| class 前缀 `custom-` | DOMPurify hook 给所有 class 加前缀 | 不改写 | §12、坑 1、坑 2 整节删 | 无依据反例；页面构建器说「其余内容原样保留」 |
| 视口高度 | iframe 靠酒馆助手自动撑高 | `html/body` 高度被设成 auto，`height:100%` 无效；外层用 `min-height:100vh`；消息框架里 100vh 要加 `<meta name="dsh-tavern-frame" content="viewport">` | 要在 skill 里写明 | page-contract.md「怎么画」；_dsh-facts |
| 边距 | 自己写 | `html/body` margin、padding 被强制归零，边距写在外层容器 | 补一句 | page-contract.md「渲染」 |
| 颜色 | 自己的色板 | `--dsh-theme-bg/surface/text/muted/accent/border`；舞台页用 `theme` | 色板示例保留当「配色灵感」，默认用主题变量 | mvu-format.md:53 |
| 手机 | 自己写媒体查询 | 要求 `@media (max-width:760px)` 单列、按钮 ≥44px、支持 `prefers-reduced-motion` | 文中动画章节加上 reduced-motion | page-contract.md「怎么画」 |
| 外部资源 | 可以用 CDN 字体等 | 「不依赖外部网络资源」，小图 data: URI，本卡素材用 `asset()` | 删掉外链字体/图片示例 | page-contract.md「渲染」 |
| 安全转义（§11.3） | 手写转义函数 | 舞台页文档也要求「剧情来的台账和人物名插进 HTML 前转义」 | 保留 | page-contract.md「快照」末 |
| 1.19.1 安全修复、messageFormatter（§1 路径 B） | ST 版本专属 | 没有 | 删 | 原文 §1 |
| 毛玻璃 / 动画 / 网格（§5–§7） | 纯 CSS | 一样可写，iframe 内无限制 | 保留；加 `prefers-reduced-motion` 一句 | 原文 §5–§7 |
| Tab 纯 CSS radio-hack（§8） | 避开 JS，适合被净化的环境 | dsh 可以直接用 JS，也可继续用 radio-hack | 保留当可选方案，说明 dsh 里不是必须 | page-contract.md「渲染」 |
| JS 写 CSS 变量换主题（§9）、读变量链路（§10） | `document.documentElement.style.setProperty` | 同；page-contract.md「皮肤配色」给了同样写法 | §9 保留，§10 的历史 r5 摘录删 | page-contract.md「皮肤配色」 |
| 找宿主 `.mes` 容器、防重复 iframe（§11.1–11.2） | 操作 ST 的 `.mes` DOM | dsh 没有 `.mes` | 删 | client.js 无此结构（未逐项核） |
| 悬案 A/B/C（§14） | 全是「ST 真机验证」 | 对 dsh 无意义 | 删 | 原文 §14 |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 里 `<script>` 在消息 HTML 中能执行吗 | 能 | page-contract.md「渲染」+ mvu-format.md:53（面板「可以自由写样式和脚本」） |
| dsh 会不会给 class 加 `custom-` | 没发现 | 文档说「其余内容原样保留」；没找到相关代码。要百分百确认需实机渲染一个带 class 的 `<style>` 看结果，我不运行酒馆 |
| `backdrop-filter`、`:has`、radio-hack 在 dsh 的 iframe 里生效吗 | 应该生效（标准浏览器 iframe） | dsh 是 Electron/浏览器壳，未实测；建议卡作者首次用时自己看一眼，skill 里不保证 |
| iframe 高度自适应怎么做 | dsh 消息框架有自己的高度处理，page-contract 只讲舞台页 | 原文本身也标「未实测」；先用 `min-height` 写法，需要时看 dsh 文档，没有现成证据就不写具体方案 |
| `<style>` 里用 `body` 选择器在 dsh 生效吗 | 生效（iframe 里是独立文档） | page-contract.md「渲染」；原文「不要用 body」是 ST 专属坑 |
| 不受信任会话下卡 HTML 的 `parent` 访问 | 会抛错，`parent.postMessage` 可用 | page-contract.md「渲染」写明；哪些会话算「不受信任」由设置 `trustedCardMode` 决定（默认开）。skill 里写「别依赖 parent」最稳 |
