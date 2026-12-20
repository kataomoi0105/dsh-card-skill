# dsh-tavern 已查明事实（供子 agent 共用）

这些都已经对照过代码或真实请求记录，可以直接引用，不用再查。写到这些点时注明「见 _dsh-facts」即可。新查到的事实写进自己的稿子并带出处。

路径缩写：`APP` = `D:\Deepseek\Tavern\app`，`TP` = `APP\tavern-plugin`，`SK` = `APP\presets\tavern\skills`（内置 Skill），`DATA` = `D:\Deepseek\Tavern\data\data`。

## 是什么
- dsh-tavern 是跑在 DeepSeek Harness 上、兼容 SillyTavern 卡格式的酒馆。前台写正文的模型默认是 DeepSeek（也能接 Gemini 等）。有「卡片工作台」，里面的 Agent 用工具改卡。
- 内置 Skill（`SK`）：create-card、edit-card、card-to-mvu、card-to-program-driven、create-dsh-card、polish-card、debug-card、script-play、stage、tavern-plugin、create-skill、create-writing-skill。建卡、保存、校验、MVU、舞台、插件都由它们负责。
- 用户 Skill：一个文件夹，`SKILL.md`（frontmatter：name、description，可选 metadata.tavern.purpose）+ `references/*.md`，只能打包 Markdown（`SK\create-skill\SKILL.md:29`）。装在 `DATA\skills\<name>\`。
- 用户 Skill 默认可以被用户手动调用（frontmatter `user-invocable: false` 才关；`/skill` 调用路径见 `TP\lib\domain\play-skill-context.js:58-69`、`TP\lib\domain\tavern-skills.js:225`）。但没有「自定义斜杠命令带参数」这种机制，`/soul on` 这类口令要靠 Skill 正文里约定的说法。
- 卡片工作台 Agent 有文件工具 `read` / `edit` / `write`（要绝对路径，资源根目录下）和终端（从资源目录启动），所以能在 `DATA\resources\materials\` 等处写任意 md 文件（`TP\prompts\card-workspace.md:4-6`）。
- 联网：卡片工作台（card 模式）固定有 `web_search`、`web_fetch`、终端、文件工具、`skill`、`tavern_read_skill_reference`、`tavern_save_skill`（`TP\lib\domain\turn-orchestration.js:1161`）。后台 agent 任务有 `web_search`（开了 web_fetch 时还有 `web_fetch`，`TP\lib\background-agent-task.js:444-449`）。前台游玩模型要本局开「联网搜索」才有（`TP\lib\domain\play-request-policy.js:14`、`foreground-tools.js:38`）。
- AI 怎么看到 Skill：先只拿到目录 `<available_skills>`，每个 Skill 一行「名字: 说明」，判断用得上才打开全文（`TP\lib\domain\play-skill-context.js:38-39`）。所以我们的 Skill 和内置 Skill 说明重叠时，AI 可能挑错。
- 安全：dsh 默认受信任会话（`trustedCardMode` 默认开），卡页面同源、没有 sandbox、能访问 `parent`（`SK\stage\references\page-contract.md:214-215`）；含 `plugins/` 的 `.dshcard` 在本机运行，权限和普通插件一样（`SK\tavern-plugin\references\plugin-api.md:106`）。审别人的卡要当作可执行程序看。
- 正则两个作用标志都没开时，dsh 在显示层和提示词层都应用（`TP\lib\domain\tavern-regex-engine.js:98-99`），跟 ST 说法不同。关键词注入只从非常驻条目里选（`TP\lib\domain\worldbook-recall.js:440,454`）。
- dsh 没有可用的 HTML 清理器：helper 里的 `DOMPurify.sanitize` 只是占位，原样返回字符串（`TP\packages\dsh-tavern-STcontext\lib\helper-browser.mjs:121`）。卡内前端显示模型或玩家写的文字，一律用 textContent 或自己转义。
- 不支持多角色群聊：`openGroupChat` 在兼容诊断里标为 missing（`TP\lib\domain\tavern-compatibility-diagnostics.js:6`）。
- 舞台页面「不依赖外部网络资源」（`SK\stage\references\page-contract.md:217`），CDN 版 Tailwind 等外部库不能用。
- 工作台工具：`tavern_update_card`、`tavern_lorebook`、`tavern_update_preset`、`tavern_validate_card`（只做静态格式校验，不跑脚本和 MVU 结算，`TP\prompts\card-workspace.md`）、`tavern_apply_mvu`、`tavern_mvu_overview`、`tavern_copy_card`、`tavern_read_skill_reference`。游玩时前台有 `query_lorebook`、`tavern_read_variables`、`tavern_check`、`tavern_memory`、`tavern_recall_history`。

## 世界书
- 常驻（constant）纯文字条目：每轮原文进系统提示，前后台都收。
- 非常驻纯文字条目：不整篇占上下文，前台模型用 `query_lorebook`（read / search / list）按需查。
- 关键词命中的非常驻静态条目：按相关性最多自动注入 5 条，注入预算 8192，每轮最多查 20 次；其余命中的只给标题提醒。扫描深度默认 2，递归默认关；开场白不参与关键词扫描。
- 带 EJS / 宏 / 脚本的是动态条目：常驻 + EJS =「动态常驻」，每次请求渲染；非常驻 + EJS 要关键词命中才渲染并占注入名额，`query_lorebook` 读到的是最近一次渲染的快照，可能过时。只含 `{{user}}`/`{{char}}` 的条目按静态处理（开局时换成本局名字）。依据 `TP\lib\domain\worldbook-entry-classification.js`。内置 `SK\create-card\references\worldbook-entries.md` 说 `{{user}}` 会让条目变动态，比代码旧。
- 条目通道 channel：auto / prefix / tail（`TP\lib\domain\worldbook-channel.js`）。
- 触发判断照 ST 做（主/次关键词四种逻辑、组、递归、扫描深度、大小写、整词）；ST 的 `position`/`depth` 只用来分组排序，不真的插到那一层；`probability`、`sticky`、`cooldown`、`delay`、`vectorized` 读进来但不生效。单个汉字的关键词前后要是标点或空格才命中（实测）。逐条对照和出处见 `research\_dsh-interfaces.md` 第 2 块。
- 写法规范：标题「类别·名称」，别名写进正文（搜索只认原字），资料多时加常驻「资料索引」（`SK\create-card\references\worldbook-entries.md`）。

## MVU（原生）
- 开场末尾写 `<initvar>` JSON（根上 `"$meta":{"strictSet":true}`），可选 `[initvar]` 条目兜底；`[mvu_update]` 条目写更新规则，只给后台；`[mvu_code]` 条目只读、不进任何提示词。前缀必须在标题**最前面**（最多带编号如 `01_`），否则不算（`TP\lib\domain\worldbook-mvu-entry.js`）。**dsh 没有 `[mvu_plot]`**。不从 CDN 加载 MVU，不用 Zod schema.js。
- 后台用 `mvu_submit_update` 提交，路径相对 `stat_data`。范围用 `$meta.limits`：maxStep、min、max、cap、integer、meter、clamp、values，**没有数组长度限制**（`TP\lib\domain\mvu-limits.js`）。空数组要写 `["$__META_EXTENSIBLE__$"]`，可扩展对象写 `"$meta":{"extensible":true}`，否则后台加不进元素。
- **前台默认看不到变量当前值**，只收到开局拍的 `<variable_directory>`（路径+类型，无值），要值得调 `tavern_read_variables`（`TP\lib\domain\session-variable-directory.js:13`）。想每轮把状态送进提示词，用常驻 + EJS。
- EJS 读变量：`getvar('stat_data.路径')`（内置 ST-Prompt-Template 引擎 `TP\lib\vendor\st-prompt-template`）。
- 面板：`Mvu.getMvuData({type:'message',message_id:'latest'}).stat_data`，`eventOn(Mvu.events.VARIABLE_UPDATE_ENDED, fn)`；开场写 `<mvu-status/>`；`mvuVisibility` 的 masked / trend / tiered 只影响面板，不进提示词（`SK\card-to-mvu\references\mvu-format.md`）。
- 规则类的卡：`data.extensions["dsh.rules"]`（dsh-rules v2），前台用 `tavern_check` 提交动作，程序算数写变量；`when`/`require` 会直接拒绝动作。安装版没有 `TP\mods\dice\README.md`，格式看 `TP\mods\dice\rules-engine.js`。

## 正则、前端、舞台
- 正则在卡的 `data.extensions.regex_scripts`，有展示正则和 promptOnly 正则（`SK\create-card\SKILL.md`）。
- 消息里的 HTML 页面在 iframe 里跑；用 100vh 会变黑条，要加 `<meta name="dsh-tavern-frame" content="viewport">`。frame 的 localStorage 按 [卡路径, 会话] 分开，不跨局。跨局存数据用 helper 的 character 变量。
- 舞台页面：`data.extensions.dsh_tavern.pages`（最多 8 个），只在舞台模式显示。开舞台后导演模型每轮额外跑两次。
- 卡的 mod 开关必须是字符串 "on"/"off"，写布尔值会导致每轮失败。
- 开局时选中的开场会立刻存成第 0 楼；开场页里的 slash 命令只接受 `/send … | /trigger`。
- 插件：`.dshcard` 卡包可带 JS 插件；`registerMvuController`、`registerWorldbookGate` 等接口在 `TP\lib\plugin-api.js`，只给插件用（`plugin-api.js:867` 起）。**没有任何内置 Skill 写到 `registerMvuController`、`registerWorldbookGate`、`[mvu_code]`**；`SK\card-to-program-driven` 走的是另一条路（gameMode 服务端引擎 + `registerGameModeView` + `tavern_pack_dshcard`）。这三样目前只能看代码和林微卡（flizzywine/dshcard-linwei）。
- 「剧情图」Story Graph v1 存在但默认关，要环境变量 `DSH_TAVERN_STORY_GRAPH=1`（`TP\lib\index.js:888`）。

## 提示词与模型
- DeepSeek 前台每轮都开原生思考；思考不进下一轮历史。开了原生思考时，`submit_story` 工具不加思考槽，代码注释说是避免双倍思考（`TP\lib\domain\tool-protocol-enforcement.js:203-207`）。没有「把卡的 CoT 拼进预设」的机制，预设和卡各在固定位置原样发出。
- 每轮固定发正文规则 `<story_rules>`（承接、不重复、推进剧情）。卡的系统提示后台结算模型也读得到。
- 压缩（摘要）默认手动；最近 10 轮原文不压缩；压缩时看不到世界书。

## 证据去哪找
- 代码：`TP\lib\`（plugin-api.js、domain\、tools\）、`TP\prompts\`、`TP\mods\`。
- 真实请求：`DATA\model-requests\chat-*\*.json`（文件大，用 grep 抽片段，别整份读）。
- 用户笔记：`D:\Deepseek\workspace\docs\knowledge\`。
