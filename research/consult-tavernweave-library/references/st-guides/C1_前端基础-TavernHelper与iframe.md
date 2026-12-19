# references/st-guides/C1_前端基础-TavernHelper与iframe.md（前端基础：酒馆助手与 iframe）
> B 类 · 原文：upstream/consult-tavernweave-library/references/st-guides/C1_前端基础-TavernHelper与iframe.md（881 行，中文）

## 一页看懂
- **这是做什么的**：给写卡前端的人一张「酒馆助手（Tavern Helper，一套让卡里的 JS 能读写变量、监听事件、改聊天楼层的接口）」的全家福：有哪些函数、怎么互相通信、有哪些坑。
- **它怎么做到的**：基于 ST 的 JS-Slash-Runner 扩展：卡里的 `<script>` 被包进 iframe，iframe 里直接有 `getVariables`、`eventOn`、`injectPrompts`、`Mvu` 等全局函数，`window.parent` 指向 ST 主页面。
- **在 dsh 里差在哪**：函数名大部分 dsh 都有（见下表），所以这份「API 地图」大半还能用；但 (1) dsh 不是 ST，`window.parent` 后面不是 ST 的 DOM，文中「挂到 `#extensionsMenu`」「读 `window.SillyTavern`」那套不能照搬；(2) dsh 有自己的 `DshCardPage`、舞台页、`<mvu-status/>` 面板；(3) 文中 MVU 用 Zod schema 和 `registerMvuSchema`，dsh 不用。
- **建议怎么改**：保留 §3–§9（事件、变量、聊天消息、injectPrompts 的签名和避坑），在顶部加一张「dsh 有/没有」对照表；删掉 §10 的 ST DOM 挂载、§12 `window.SillyTavern`、§11 里 Zod 部分，换成指向 dsh 内置 `stage/references/page-contract.md` 和 `card-to-mvu/references/mvu-format.md`。
- **要你决定的**：
  1. 要不要在 skill 里保留「全家福」？建议保留但标注「以下函数 dsh 里有，以实机为准」；也可以只留 dsh 官方确认用过的那几个（`Mvu.getMvuData`、`eventOn`、`triggerSlash`、`getWorldbook` 等），其余删掉防止模型乱用。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 卡里 JS 的运行位置 | 楼层 iframe / 脚本 iframe 两种，名字 `TH-message-N`、`TH-script-X` | 消息里的 HTML 在 iframe 里跑；舞台页也是同一个 HTML 构建器；没有「后台脚本 iframe」的说法照搬 | 文中两种 iframe 的表格要改写成 dsh 的「消息 HTML / 舞台页」 | 见 _dsh-facts；page-contract.md「渲染」 |
| 变量读写 | `getVariables`、`replaceVariables`、`insertOrAssignVariables` 等 | 页面里同名接口可用（`option.type` 可为 message、chat 等） | 基本一致；`preset`/`extension` 类型文中本来就标未验证，不要写进 dsh 卡 | page-contract.md「Helper」表；client.js 导出名 |
| 事件 | `eventOn/eventOnce/eventEmit`、`tavern_events`、`iframe_events` | `eventOn`、`eventOff`、`tavern_events` 有；`Mvu.events` 有 | 事件名枚举里有哪些在 dsh 触发，要看实机；文中 80+ 个常量不要整表照抄 | page-contract.md；client.js 里能搜到这些名字 |
| 聊天楼层 | `getChatMessages/setChatMessages/createChatMessages/deleteChatMessages` | 同名函数可用 | 一致；`rotateChatMessages` 只搜到一处提及，别用 | client.js（静态搜索，没运行） |
| 提示词注入 | `injectPrompts/uninjectPrompts` | 同名函数导出了 | 但 dsh 推荐用「常驻 + EJS」把变量送进提示词；injectPrompts 在 dsh 里的效果没验证 | _dsh-facts「MVU」；见验证表 |
| 世界书 | `getWorldbook/updateWorldbookWith` 等 | 有，但只能访问本卡绑定那本；聊天有副本时只改副本 | 文中全局世界书操作要收窄 | page-contract.md「Helper」 |
| MVU | `Mvu` 全局由 MagVarUpdate 注入；Zod schema | 原生 MVU：`Mvu.getMvuData`、`VARIABLE_UPDATE_ENDED`；不用 Zod schema（范围写 `$meta.limits`） | §11 的 Zod 和 `parseMessage` 要删或标 ST 专属 | _dsh-facts「MVU」；mvu-format.md:77,83；client.js 里没有 registerMvuSchema |
| 挂载宿主 DOM | `window.parent.document.querySelector('#extensionsMenu')` | dsh 宿主界面不是 ST 的 DOM；受信任模式下 iframe 与页面同源，但没有这些节点 | §10 整节 ST 专属，要删 | page-contract.md「渲染」；client.js 无 `#send_textarea` |
| 内置库 | `_`、`z`、`$`、`YAML`、`Vue`、`PIXI` | jQuery 与 lodash 在 client.js 里有出现，其余未确认 | 不要假设 Vue/PIXI 可用 | client.js（静态） |
| `window.SillyTavern` | ST 本体上下文 | dsh 提供一个同名对象，只有 `substituteParams` 等少数方法 | §12 的方法表整节不可信 | client.js `window.SillyTavern=Object.assign(...)` |
| 跨楼层通信三条路径 | 变量 + 事件 + `initializeGlobal/waitGlobalInitialized` 共享接口 | 三种名字 dsh 都导出；chat 变量跨楼层、character 变量跨局 | 路径 A、B 可直接用；C 要注意舞台页与消息页是不同 iframe，未验证能否共享 | client.js；_dsh-facts「正则、前端、舞台」 |
| frame 里存数据 | 随便 localStorage | 按 [卡路径, 会话] 分开，不跨局；跨局用 character 变量 | 文中范式 E（chat 变量当总线）可用；localStorage 要提醒不跨局 | _dsh-facts |
| 高度与视口 | 靠酒馆助手自动撑高 | 用 100vh 会出黑条，要加 `<meta name="dsh-tavern-frame" content="viewport">` | 文中范式代码里加这一句 | _dsh-facts |
| 版本演进表（§15）、悬案表（§16） | ST 助手 v3–v4 | dsh 没有对应版本号 | 整节删掉；悬案 U1–U10 全是「ST 真机验证」，对 dsh 无意义 | 原文 §15–16 |
| 置信度体系（§1） | high/medium + 依据标签 | — | 方法本身有用（每条结论标出处），可保留为写 skill 的习惯，但标签里的 `[运行时源码]` 指 ST 源码，要改说法 | 原文 §1 |
| 脚本按钮（`getButtonEvent`、`replaceScriptButtons`） | 酒馆助手脚本库的按钮 | client.js 导出了这些名字，但 dsh 没有「脚本库界面」 | 文中提到的脚本按钮不要写进 dsh 卡 | client.js（静态搜到名字） |
| 范式 A–H（§13） | 带 disposer 生命周期、重载前销毁旧实例 | 通用 JS 写法，dsh 一样适用；其中 `getScriptId` / `initializeGlobal` 的用法要实机验证 | 保留 A、B、E、F；C、D、H 里涉及 ST DOM 的删 | 原文 §13；client.js |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 里有没有这批 Helper 函数名 | 大部分有：变量、聊天楼层、世界书、injectPrompts、事件、triggerSlash、generate 都在 | 在 `tavern-plugin/lib/client.js` 里搜到导出名，已核；只是「名字存在」，行为是否和 ST 完全一样没跑过 |
| 每个函数行为和 ST 一致吗 | 不能下结论 | 需要在运行中的 dsh 里开一张测试卡逐个调用。我不运行酒馆，所以由你或下一步实机验证；建议只验证 skill 里最终保留的那十来个 |
| `injectPrompts` 在 dsh 是否真进提示词 | 未知 | 同上；dsh 官方推荐的做法是常驻 + EJS，写 skill 时先用后者 |
| `Mvu.events.VARIABLE_INITIALIZED` 的双 i 拼写 bug dsh 里还在吗 | 未知 | dsh 的 Mvu 是原生实现，不是 MagVarUpdate；用枚举字段（`Mvu.events.VARIABLE_INITIALIZED`）本身是安全写法，mvu-format.md:83 就这么写 |
| `$` 开头的变量键对 AI 不可见（§14 第 12 条）在 dsh 成立吗 | 不确定，别写进 dsh 版 | 原文自己标「单源孤证」；dsh 的可见性规则是 `mvuVisibility` 和前台默认看不到变量值（_dsh-facts「MVU」）。要验证需实机建一个 `$` 开头的键看提示词，下一步由实机测试者做 |
