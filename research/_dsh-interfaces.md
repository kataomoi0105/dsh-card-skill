# dsh 接口参考（研究稿）

> 2026-12-20 起，按块慢慢写透。对照的是酒馆 3.7.0（`D:\Deepseek\Tavern`）。**第一手是代码**，自带 Skill 只当二手。每条结论都带代码出处，路径省略前缀 `Tavern\app\tavern-plugin\`。
> 以后会改写成 TW `sillytavern-api-reference` 的 dsh 版，结构到时再按原版对。

## 这份拿来做什么

- **做新卡**：查 dsh 原生怎么写。
- **修社区卡**（类脑、ST 社区拿来的）：查「ST 里这样写 → dsh 认不认 → 不认的换成什么」。
- **dsh 缺的、说明写错的**：收进最后的「要提的 issue」，不自己改酒馆。

## 接口总清单

状态：**写透** 已逐条对过代码 · **大概** `_dsh-facts.md` 里有几条，还没成体系 · **没查**

| # | 接口 | 社区卡里长什么样 | 第一手在哪 | 状态 |
|---|---|---|---|---|
| 1 | 卡片字段 | 描述、性格、场景、开场、备选开场、示例对话、作者备注、扩展字段 | `lib\domain\card-reading.js` 等 | 没查 |
| 2 | **世界书** | 蓝灯绿灯、关键词、次要关键词、组、递归、概率、深度插入 | `lib\domain\worldbook-*.js` | **写透（见下）** |
| 3 | 正则 | 美化状态栏、隐藏标签、只改提示词 | `lib\domain\tavern-regex-engine.js`、`tavern-helper-regex-api.js` | 大概 |
| 4 | 宏 `{{…}}` | `{{user}}`、`{{random}}`、`{{getvar}}`、时间日期 | `lib\domain\tavern-macro-engine.js` | 没查 |
| 5 | EJS 模板 | `<% %>`、`getvar()`、`[InitialVariables]` | `lib\vendor\st-prompt-template\`、`packages\dsh-tavern-STcontext\lib\prompt-template.mjs` | 大概 |
| 6 | 预设 | 卡带的预设、提示词顺序 | `packages\dsh-tavern-STcontext\lib\preset*.mjs` | 没查 |
| 7 | MVU | `<initvar>`、`[mvu_update]`、上下限、面板 | `lib\domain\worldbook-mvu-entry.js`、`mvu-limits.js`、`lib\vendor\magvarupdate\` | 大概 |
| 8 | 程序型 MVU、世界书闸门 | 林微卡那种 | `lib\plugin-api.js:867` 起 | 大概 |
| 9 | 规则检定 | 掷骰、花资源、价目表 | `mods\dice\rules-engine.js` | 大概 |
| 10 | 酒馆助手函数 | `getVariables`、`getChatMessages`、`eventOn`、世界书读写 | `lib\client.js`（压缩过）、`lib\domain\tavern-helper-*.js` | 没查 |
| 11 | 斜杠命令 | `/send`、`/trigger`、`/setvar`、`/gen` | `lib\rpc\template.js` 等 | 没查 |
| 12 | 消息里的 HTML 页面 | 开场主页、状态栏、手机界面 | 自带 stage 的 `page-contract.md` | 大概 |
| 13 | 舞台页、开局页 | dsh 专有 | 自带 stage 的 `pages.md`、`setup-openings.md` | 大概 |
| 14 | 插件、`.dshcard` 卡包 | dsh 专有 | 自带 tavern-plugin 的 `plugin-api-*.md` | 大概 |
| 15 | 游玩时 AI 的工具 | `query_lorebook`、`tavern_check`、`mvu_submit_update` | `lib\domain\turn-orchestration.js`、`foreground-tools.js` | 大概 |
| 16 | 不支持的 | 群聊、`generate` 生成、`openCharacterChat` | `lib\domain\tavern-compatibility-diagnostics.js` | 大概 |

---

## 2 · 世界书

### 一句话

dsh 的世界书**照 ST 的方式判断条目该不该触发**（关键词、次要关键词、组、递归都照做），但**触发之后放哪、放几条**是自己的一套：只有「系统提示前缀」和「每轮尾部」两个位置，绿灯一次最多进 5 条。另外有几个 ST 字段 dsh 只读不用。

### 一条条目在 dsh 里走哪条路

代码先按内容和设置把条目分成几类（`lib\domain\worldbook-entry-classification.js:67-73`）：

| 条目 | 去哪 | 占不占预算 |
|---|---|---|
| 常驻、纯文字（蓝灯） | 系统提示前缀，每轮都在 | 不占 |
| 非常驻、纯文字（绿灯） | 平时不在上下文里。关键词命中后按相关性挑，**最多 5 条**注入；没挑上的给标题提醒；AI 也能用 `query_lorebook` 自己查 | 占 |
| 通道设成 `tail` | 每轮放在尾部，紧贴最新消息，不看关键词 | 占 |
| 通道设成 `prefix` | 固定进系统提示前缀，不看关键词 | 不占 |
| 常驻 + 会变的内容（EJS、随机、读变量的宏） | 每次请求重新算，放尾部 | 占 |
| 非常驻 + 会变的内容 | 关键词命中才算、才注入；`query_lorebook` 读到的是上次算的结果 | 占 |
| 只含 `{{user}}` / `{{char}}` | **当纯文字处理**，开局时换成这局的名字（`play-world-book.js:19-21`） | 看常驻与否 |

通道（auto / prefix / tail）是 dsh 专有的，存在条目的 `extensions.tavern_channel`，导回 ST 也不会丢（`worldbook-channel.js`）。

### ST 字段对照（修卡时查这张）

| ST 字段 | ST 里做什么 | dsh 怎么处理 | 出处 |
|---|---|---|---|
| `keys` 主关键词 | 命中就触发 | **照用**，也支持 `/正则/` 写法。**单个汉字的关键词，前后必须是标点、空格或句首句尾才算**：用酒馆自己的函数试过，「龙」碰不到「龙金」，连「一条龙从天上飞过」也碰不到，「看，龙！」才碰得到。两个字以上的词正常 | `worldbook-activation.js:111-113` |
| `secondary_keys` + `selective` + `selectiveLogic` | 次要关键词：AND_ANY / NOT_ALL / NOT_ANY / AND_ALL | **照用**，四种逻辑都实现了 | `worldbook-activation.js:156-170` |
| `constant` 蓝灯 | 每轮都进 | **照用**，进系统提示前缀。但设了 `group` 的常驻条目要参加组内抽选，会改放尾部 | `worldbook-placement.js` |
| 绿灯（非常驻） | 每轮命中就重新插入 | **不一样**：命中后按相关性排序挑最多 5 条；**注入过的会留在对话历史里，还在历史里就不重复注入**，被压缩、回退或内容改了才会再进 | `worldbook-auto-injection.js:15`、`:306-307` |
| `scan_depth` 扫描深度 | 往回看几层消息 | **照用**，默认 2；单条的 `scanDepth` 也认。**开场白不参与扫描** | `worldbook-activation.js:33`、`:198-200` |
| `token_budget` 预算 | 超了就不再加 | **照用**，默认 8192，软上限，硬上限是两倍 | `worldbook-activation.js:34`、`:339-347` |
| `recursive_scanning` 递归 | 条目内容再去触发别的条目 | **照用**，默认关。`excludeRecursion`、`preventRecursion`、`delayUntilRecursion` 都认 | `worldbook-activation.js:319-364` |
| `case_sensitive` / `match_whole_words` | 大小写、整词匹配 | **照用**，整本和单条都认 | `worldbook-activation.js:36-37`、`:106-119` |
| `group` / `groupOverride` / `groupWeight` / `useGroupScoring` | 同组只出一条 | **照用** | `worldbook-activation.js:202-244` |
| `order` | 优先级和插入顺序 | **照用**：数字大的先被挑上；同一位置里按它排先后 | `worldbook-prompt-order.js` |
| `position` / `depth` / `role` | 插在角色卡前后、作者注释、第几层消息 | **只用来分组排序，不真的插到那个位置**。代码注释原话的意思是「保留作者分的位置边界，但不假装实现了 ST 所有的消息/深度锚点」 | `worldbook-prompt-order.js:23-29` |
| `probability` / `useProbability` | 按概率触发 | **读进来、保存，但不生效**：触发时不掷概率 | 只出现在 `worldbook-resource.js:190-191`，触发流程里没有 |
| `sticky` / `cooldown` / `delay` | 定时效果：触发后持续几轮、冷却几轮、前几轮不触发 | **读进来、保存，但不生效**。dsh 有自己的「不重复注入」（见绿灯那行） | `worldbook-resource.js:202-204` |
| `vectorized` | 向量检索触发 | **不生效**。这类条目常常没写关键词，在 dsh 里只能靠 AI 用 `query_lorebook` 搜到 | `worldbook-resource.js:184` |
| `comment` 标题 | 备注 | **很重要**：它就是 AI 翻目录、搜索时看到的名字 | `worldbook-resource.js:173` |

卡里自带的世界书（`character_book`）和独立的世界书文件两种格式都认，字段名不同的地方代码都做了兼容（`worldbook-resource.js:170-206` 的 `embedded` 分支）。

### 包裹标签（`<人物档案>` … `</人物档案>`）

社区卡常用两条常驻空条目把一批绿灯条目包起来。自带 create-card 说这样写在 dsh 里只剩一对空标签。代码其实专门处理了这种情况（`worldbook-placement.js` 的 wrapperSpans）。我用酒馆自己的函数跑了一个例子：开头标签 order 10、两条绿灯 order 50、结尾标签 order 90，结果两个标签**跟着绿灯条目一起放到每轮那部分**，没有留在系统提示里。

所以 create-card 那条反例跟代码对不上，收进 issue。前提是 order 要排对：开头标签数字最小，结尾标签最大。

### 修社区卡时常见的坑

| 原卡这样做 | 在 dsh 会怎样 | 改成 |
|---|---|---|
| 用概率条目做随机事件 | 不掷概率，命中就当普通条目 | 用 `{{random}}`、EJS，或规则检定掷骰 |
| 用 sticky 让条目持续几轮 | 不生效，但注入过的本来就留在历史里 | 通常不用改 |
| 用「@深度 4」让规则贴近最新消息 | 不会插到第 4 层 | 通道设 `tail` |
| 向量化条目、没写关键词 | 不会自动触发 | 补关键词，或写进常驻资料索引 |
| 几十条人物绿灯，靠关键词轮流出场 | 一次最多进 5 条，按相关性挑 | 重要人物设常驻；资料多时加常驻资料索引 |
| 单个汉字当关键词（「龙」「剑」） | 几乎不命中（正文里前后都是字） | 改成两个字以上的词（「龙族」「长剑」），或写成正则 `/龙/` |
| 规则写在绿灯里，靠关键词触发 | 命中了也可能挤不进 5 条，AI 只看到标题 | 规则一律常驻 |

---

## 要提的 issue（草稿，你点头再提交）

边查边收。每条写清楚：现象、代码出处、建议。

1. **自带 create-card 的世界书说明有两处跟代码不一致**：「`{{user}}` 会让条目变动态」（代码当静态，`play-world-book.js:19-21`），「包裹标签会剩一对空标签」（代码会带着走，`worldbook-placement.js`）。另外建议写明「单个汉字的关键词前后要有标点才命中」，从 ST 过来的人常这样写。建议更新 `create-card/references/worldbook-entries.md`。
2. **card-to-mvu 和 stage 让人去看 `mods/dice/README.md`，安装版里没有这个文件。** 建议安装时带上 README，或把规则格式写进 Skill 参考。
3. **`registerMvuController`、`registerWorldbookGate`、`[mvu_code]` 没有任何自带 Skill 写到。** 建议加一份参考，或写进 card-to-program-driven。
4. **ST 世界书的 `probability`、`sticky`、`cooldown`、`delay`、`vectorized` 读进来但不生效，导入时也没提示。** 修卡的人不知道这些失效了。建议至少让 `tavern_validate_card` 对用到这些字段的条目给 warning；要不要真的支持，由作者决定。
5. **ST 的 `position` / `depth`（@深度插入）不生效，也没提示。** 同上，建议 warning。
6. **酒馆助手环境里的 `DOMPurify.sanitize` 是占位，原样返回**（`packages\dsh-tavern-STcontext\lib\helper-browser.mjs:121`）。依赖它清理 HTML 的卡以为自己安全，其实没清理。建议实现，或至少在说明里写明。
