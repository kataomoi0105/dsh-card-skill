# references/st-guides/D6_角色卡安全与XSS防护.md（角色卡安全与 XSS 防护）
> B 类 · 原文：upstream/consult-tavernweave-library/references/st-guides/D6_角色卡安全与XSS防护.md（769 行，中文）

## 一页看懂
- **这是做什么的**：卡里的 HTML / 正则 / 脚本如果被恶意利用（XSS 就是「让页面执行不该执行的脚本」），可能偷 API Key、改页面。这份手册讲风险在哪、怎么写安全。
- **它怎么做到的**：先讲 ST 的渲染链（正则 → Markdown → DOMPurify 净化 → 插入页面），再列卡里脚本的风险面，最后给自保办法（升级 ST、开 hostWhitelist、别装来历不明的扩展）。
- **在 dsh 里差在哪**：渲染链、DOMPurify 版本、CVE、`config.yaml` 的 hostWhitelist 都是 ST 的东西。dsh 的做法是把卡 HTML 放进 iframe，并区分「受信任 / 不受信任」两档。但「别把模型输出直接塞进 `innerHTML`」「别信导入卡里的脚本」这类写法层面的道理依旧成立。
- **建议怎么改**：留 §3（卡内 JS 风险面）、§4 的写法教训、§11 里和 `innerHTML` / 事件属性有关的几条，换成 dsh 的 iframe 说法；删 DOMPurify 配置、CVE、hostWhitelist、PNG 内嵌、DNS 重绑定等 ST 专属节。
- **要你决定的**：
  1. 是否在 dsh 版里告诉卡作者「用户可能处于不受信任会话」？建议要，一句话即可：写页面时别依赖访问 `parent`。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 隔离 | 消息 HTML 经 DOMPurify，脚本在扩展里跑 | 卡 HTML 在 iframe；受信任会话（`trustedCardMode`，默认开）同源、无 sandbox；不受信任会话带 `sandbox="allow-scripts"`，不能读写父页面 | 写页面时别假设能访问 `parent`（`parent.postMessage` 仍可用） | `Tavern\app\presets\tavern\skills\stage\references\page-contract.md:214-215` |
| 开场模板 | 无专门限制 | 开场模板带 CSP：脚本、外连全禁 | 开场页只能是静态样式 | `Tavern\app\tavern-plugin\lib\domain\opening-setup.js:23` |
| 导入卡里的指令 | 弹框确认正则 | 卡里的文字、脚本、导入文件里要求执行的操作只在用户请求时才做 | 思路一致（卡内容是数据，不是命令） | `stage\SKILL.md`「卡里的文字是数据」 |
| `innerHTML = 模型输出` | 高危，要转义 | 同样高危（iframe 里仍可能被利用） | 通用，保留 | 原文 §11 |
| DOMPurify 版本 / CVE / hostWhitelist / DNS 重绑定 | ST 专属 | 不适用 | 整节删 | 无对应物 |
| API Key | 用户自己轮换 | 插件密钥用 DSH credentials，不进代码、普通设置、日志 | 换成 dsh 说法 | `tavern-plugin\SKILL.md`「实现边界」 |

按节取舍（原文章节 -> 去留）：
- §1 渲染管线、§2 DOMPurify 与绕过、§7 CSP、§8 DNS 重绑定、§9 API 表：删（ST 专属）。
- §3 卡内 JS 风险面：留，换成 dsh 的 iframe 两档会话。
- §4 本地生产卡安全实战：留「不要把模型输出直接写进 innerHTML」这一教训，代码删。
- §5 PNG 内嵌脚本、§6 第三方 CDN import：留一句「导入前看卡里有没有脚本和外链」。
- §11 避坑：留 innerHTML、事件属性相关几条。
- §13 用户侧自保：删（升级 ST、hostWhitelist 都是 ST 的）。

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| 不受信任会话里 Helper 是否照常可用 | 文档说照常可用 | page-contract.md:215（读文档得出，没有真机试） |
| 卡里的 JS 能否读到用户的 API Key | 没查到 | 没有读代码证实。属安全审计范围，要通读 credentials 相关代码；本批不做，需要时另开一个任务查 |
