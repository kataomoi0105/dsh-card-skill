# SKILL.md（嵌入式界面总纲：状态栏、控制中心、消息页面）
> B 类 · 原文：upstream/sillytavern-embedded-ui/SKILL.md（265 行，英文）

## 一页看懂
- **这是做什么的**：给卡做「卡里的界面」——消息里的信件页/日记页、开场页、状态栏、控制中心、弹窗——的总流程：先选界面类型，再查现有代码，管好状态归属，写出安全、能适配窄屏、能无障碍的前端，最后交给实机验收。
- **它怎么做到的**：大部分是通用前端规矩（状态分四层、语义化 HTML、用 textContent 不用 innerHTML、生命周期清理、弹窗焦点、无障碍），再叠加 ST 专属的东西：Tavern Helper 的 iframe、`$consult-tavernweave-library` 查库、`sillytavern-runtime-debug` 实机验收、`sillytavern-card-pipeline` 热编译、本地「前端沙盒」、开源扩展 ST-UniPhone。
- **在 dsh 里差在哪**：通用前端规矩全部成立，可以直接留。要换的是「界面挂在哪」：dsh 的卡内界面有三个载体（正文 iframe、MVU 面板、舞台页面 `dsh_tavern.pages`），各有自己的接口和尺寸声明；验收靠 `tavern_validate_card`（只做静态检查）加 `debug-card` 内置 Skill（看保存下来的 iframe 布局证据），没有实机验收 Skill、没有 pipeline、没有 TW 查库。
- **建议怎么改**：保留「选界面 → 查现状 → 状态归属 → 结构样式 → 防御渲染 → 生命周期 → 弹窗 → 无障碍」整段方法；把「Identify the surface」那张表改成 dsh 的载体表；删掉 pipeline 热编译、沙盒、ST-UniPhone、runtime-debug 交接几段，换成「用 `tavern_validate_card` + 内置 debug-card」。
- **要你决定的**：
  1. 「本地前端沙盒」整套（3 份 sandbox/adapter 文件）这版先不要（我分成 C 类，见 _classify.json）。同意就从 SKILL.md 里一并删掉那一节；不同意的话需要先想清楚 dsh 里用什么当宿主。
  2. 原文要求「先去网上搜设计参考、Awwwards 水准」。dsh 的卡工作台 Agent 不一定能联网，要不要保留这条，还是改成「有联网工具才做」？我倾向后者。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 消息内容页（信、日记） | regex 把标签换成 HTML，在 Tavern Helper iframe 里渲染 | 同样靠正则（`regex_scripts`）+ 正文 iframe | 机制相近，可保留；改成 dsh 的正则字段名 | 见 _dsh-facts「正则、前端、舞台」 |
| 开场页 | `first_mes` 里放页面，向导用 `/send` 发消息 | 开场页仍是开场白里的 HTML，slash 命令只接受 `/send … | /trigger`；舞台卡另有 `opening:true` 的开局页（`opening()`/`startGame()`） | 原文的 setup wizard 事务规则可保留，但发消息要走这个受限写法；开局页是 dsh 新增选项 | _dsh-facts；`SK\stage\references\page-contract.md`「开局页」 |
| 状态栏 / HUD | 读 MVU（Zod）`stat_data` | 开场写 `<mvu-status/>`，正则把它换成面板 HTML；读 `Mvu.getMvuData({type:'message',message_id:'latest'}).stat_data` | 面板读法一致；入口标记是 dsh 自己的 | `SK\card-to-mvu\references\mvu-format.md` 第 3 节 |
| 控制中心（长期存在的面板） | 酒馆里的单例面板 | 舞台页面（`pages`，最多 8 个，`icon`/`menu`/`shortcut` 入口，`size:window|full`），只在舞台模式显示 | 文字模式没有对应物；要不要为它开舞台由用户定 | `page-contract.md`「声明」「入口」 |
| 弹窗 / 抽屉 | 挂到宿主 document.body 的覆盖层 | 页面在 iframe 里，读不到宿主 DOM；只能在页内做覆盖层，或用 `DshCardPage.openSettings()` 等接口开宿主窗口 | 原文「宿主不可访问就用页内覆盖层」那条正好适用，宿主覆盖层这条不适用 | `page-contract.md` DshCardPage 表 |
| iframe 尺寸 | 原文：别只依赖 100vh | 必须声明 `<meta name="dsh-tavern-frame" content="content|viewport|fixed">`，否则旧兼容测高；100vh 会出黑条 | 原文只有一句，dsh 需要补上这条硬规矩 | `SK\debug-card\references\frame-sizing.md`；_dsh-facts |
| 主题色 | 自己写 token | 宿主注入 `--dsh-theme-bg/-surface/-text/-muted/-accent/-border`，明暗切换实时更新 | 「token 层」一节可加一句指向这些变量 | `mvu-format.md` 第 3 节 |
| 持久化界面状态 | 别写进 MVU | frame 的 localStorage 按 [卡路径, 会话] 分开，不跨局；舞台页有 `store.get/set`（save/card 两级，每值 4 KiB） | 「UI 状态别进 MVU」原则不变，存放处换成这两个 | _dsh-facts；`page-contract.md`「页面小存储」 |
| 调研与路由 | `$consult-tavernweave-library` | 无 | 删掉，换成「按需用 `tavern_read_skill_reference` 读内置 Skill」 | `SK\stage\SKILL.md` |
| 热编译 / 沙盒 / 实机验收 | pipeline、前端沙盒、runtime-debug | 无同名 Skill；`tavern_validate_card` 只静态校验，`tavern_read_play_chat` 看已保存的 iframe 证据 | 删掉相关段落与「Prepare the runtime handoff」里的 runtime-debug 交接，改写成「静态校验 + 用户在游玩里确认」 | `TP\prompts\card-workspace.md`；frame-sizing.md 开头 |
| 找现成开源扩展，别重造 | 推荐 ST-UniPhone 等 | dsh 没有 ST 扩展体系；内置有 `dsh.phone`（剧情短信）等模组 | 这一段整体删掉，改成「想做手机/骰子先看舞台模组 `mod-phone`、`mod-dice`」 | `SK\stage\references\mod-phone.md` |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| 正文 iframe 里能用 Helper 和 Mvu 吗 | 能，同一套 Tavern Helper；`Mvu` 只在本卡启用 MVU 时存在 | `page-contract.md`「Helper」一节 |
| dsh 有没有 DOMPurify 之类的「受信任清理器」可调用 | 没有可靠的清理器。唯一的 `DOMPurify` 是 `TP\packages\dsh-tavern-STcontext\lib\helper-browser.mjs:121` 里的占位，`sanitize` 原样返回字符串，什么都不清理。「需要 HTML 时用宿主清理器」在 dsh 里不成立，改为「一律 textContent / DOM 构建，需要 HTML 就自己转义」 | grep `TP` 全目录 DOMPurify，仅命中该占位和 ST-Prompt-Template 的第三方许可文件 |
| 页面内弹窗能否盖住宿主 | 不能。iframe 内的覆盖层只在 iframe 里 | 页面在 iframe 里运行，见 _dsh-facts；没有宿主覆盖层接口，只有 `openSettings`、`openGallery` 等固定入口 |
| 原文要求实机验收「宽桌面/320px/键盘弹出」等案例 | dsh 没有可调用的自动化验收。需要用户在游玩里自己看，Agent 能做的是读保存下来的 iframe 布局证据 | frame-sizing.md 说明该接口「不提供实时截图或自动浏览器操作」 |
| 原文引用的 `sillytavern-api-reference`、`tavern-card-builder/opening-strategies` 等链接 | 只有 `tavern-card-builder` 会进最终仓库，其余链接要删或指向内置 Skill | AGENTS.md「结构照原版」；upstream 目录只含 24 个 skill 中的 .md |
