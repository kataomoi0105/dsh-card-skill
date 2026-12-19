# references/design-wiki/酒馆宿主与iframe分层.md（谁造了这个窗）
> B 类 · 原文：upstream/consult-tavernweave-library/references/design-wiki/酒馆宿主与iframe分层.md（274 行，中文）

## 一页看懂
- **这是做什么的**：卡里跑 JS 的地方有好几层“窗”（宿主页、脚本框、消息框、blob 真身框），每层里 `window`、`$`、`Mvu` 在不在不一样。先认窗，再写代码。
- **它怎么做到的**：ST 自己的消息楼会净化掉脚本；只有酒馆助手把 ` ```html ` 代码块渲成 iframe 才能跑 JS，并注入 `eventOn`、`getVariables`、`$`、`_` 等；原页还列了大量 ST 宿主页私有节点（`#send_textarea`、`#extensionsMenu`、`.mes_text` 等）。
- **在 dsh 里差在哪**：思路成立（先认窗），但 dsh 是另一个宿主（用一层“ST 虚拟 DOM”做兼容）：没有 ST 的私有 DOM，窗口命名沿用 `TH-message--楼号--序号`；消息里的 HTML 页面在 iframe 里跑；`100vh` 会变黑条，要加 `<meta name="dsh-tavern-frame" content="viewport">`；frame 的 localStorage 按 [卡路径, 会话] 分开；跨局存数据用 helper 的 character 变量。原页的“宿主 chrome 选择器”表只有部分对应。
- **建议怎么改**：缩成 dsh 版“认窗”页（约 60 行）：保留分层思想和 TH 全局表（核对后），换上 dsh 的 frame 规则。
- **要你决定的**：1. 要不要缩写？这页 274 行里大半是 ST 私有节点和卡A 细节，缩写后价值才高。建议缩写。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 消息里的脚本 | ST 剥掉 | HTML 页面在 iframe 里跑 | dsh 更宽松 | 见 _dsh-facts「前端」 |
| iframe 命名 | `TH-message--N--k` | 同名格式被 dsh 识别 | 一致 | TP\lib\client.js |
| 视口单位 | 一般无问题 | 100vh 会黑条，加 `dsh-tavern-frame` meta | dsh 特有 | 见 _dsh-facts |
| 本地存储 | 酒馆自己 | frame 的 localStorage 按 [卡路径, 会话] 分开，不跨局 | 要跨局用 helper 的 character 变量 | 见 _dsh-facts |
| 宿主页私有 DOM | `#send_textarea`、`#extensionsMenu`… | dsh 自己的界面，但代码里有一层“ST 虚拟 DOM”兼容，至少 `#extensionsMenu` 有对应槽位（迁移助手往里挂按钮） | 不能说“没有”，也不能默认全有；用到哪个节点就实测哪个 | TP\lib\domain\sillytavern-migration-helper.js:931；client.js 的 ST_VIRTUAL_DOM_CATEGORIES |
| `$`/`_`/`eventOn` 注入 | TH 注入 | 有兼容层，具体清单未核对 | 写前先看控制台 | 见验证结果 |
| `Mvu` 全局 | `waitGlobalInitialized('Mvu')` | `Mvu.getMvuData`、`eventOn(Mvu.events…)` 可用 | 一致 | 见 _dsh-facts |
| git-mount / blob 真身 | 卡A 做法 | 不需要 | 删 | 卡A 专属 |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 里有没有 `#send_textarea` 之类 ST 节点 | 部分有兼容槽位：`extensionsMenu` 已确认（迁移助手在用），其余节点逐个没查 | grep 命中 sillytavern-migration-helper.js 与 client.js；每个节点要单独实测 |
| dsh 的 iframe 注入全局清单 | 未核对 | 需读 tavern-script-host-adapter.js 或实机在 iframe 里 `console.log(Object.keys(window))` |
