# lorebook-and-prompts 研究稿（世界书接入与收件人路由）

> B 类 · 原文：upstream/tavern-card-builder/references/lorebook-and-prompts.md（71 行，英文）

## 一页看懂
- **这是做什么的**：世界书条目什么时候发给模型、发给谁：单人卡人物常驻，多人卡怎么配，变量规则别发给写正文的模型。
- **它怎么做到的**：蓝灯（常驻）绿灯（关键词）、`scan_depth = 2`、关闭递归，用 `[mvu_plot]` / `[mvu_update]` 前缀决定收件人，再配条件 CoT 模块。
- **在 dsh 里差在哪**：dsh 的条目有四种到达方式（常驻、关键词自动注入最多 5 条、模型 `query_lorebook` 自查、动态常驻）；没有 `[mvu_plot]`；`[mvu_update]` 只给后台，`[mvu_code]` 不进任何提示词；前缀必须写在标题最前面。
- **建议怎么改**：重写成 dsh 四种到达方式的小表；人物档案配法保留（单人全常驻，多人总览常驻 + 档案按需）；收件人路由换成 dsh 三类前缀；原文 CoT 一节删掉（归 cot 那份）。
- **要你决定的**：
  1. 多人卡配角档案：「总览常驻 + 档案靠模型自查」和「全常驻」哪个好，代码查不出来，要找一张 3 人以上的卡试玩。
  2. 内置 `worldbook-entries.md` 里「一个宏就变动态」的说法比代码旧，要不要向 dsh-tavern 上游反馈？（我们不改内置文件。）

---

> 状态：草稿，等用户 review
> 原文：TavernWeave `skills/tavern-card-builder/references/lorebook-and-prompts.md`（commit e39a6f7，71 行，英文），搭配模板 `assets/templates/worldbook-design.md`（124 行）
> 参考：flizzywine/dshcard-linwei（林微 v2.0）的 `README.md`「由程序控制后台变量更新条目的开关」「由程序动态开关世界书条目」两节、`MVU-PROTOTYPE.md` 第 3 节
> dsh-tavern 机制依据：内置 `create-card/references/worldbook-entries.md`；代码 `Tavern\app\tavern-plugin\lib\domain\` 下 `worldbook-entry-classification.js`、`worldbook-mvu-entry.js`、`worldbook-channel.js`、`worldbook-activation.js`、`worldbook-auto-injection.js`、`worldbook-prompt-order.js`、`worldbook-placement.js`、`play-world-book.js`；真实请求记录 `data\data\model-requests\chat-mx0l7bs3-7s0k2l\`
> 名词：**世界书**是挂在卡上的一堆资料条目（人物、地点、规则……）。**常驻**（ST 里叫「蓝灯」）＝每轮都发给模型；**关键词触发**（ST 里叫「绿灯」）＝聊天里出现关键词才发。**前台**＝写正文的模型；**后台**＝剧情写完后改 MVU 变量的模型。**路由**＝决定某条条目发给前台、后台还是两边都发。

---

## 一、这份资料要解决什么

人物、世界、变量规则都写进世界书以后，每一条「什么时候发」「发给谁」怎么定。

- 单人卡把人物档案设成关键词触发：玩家没喊名字的那几轮，模型手里没有人设，演着演着就走样。
- 多人卡把所有人的详细档案都设成常驻：每轮都很长，还互相串戏。
- 变量更新规则发给了写正文的模型：正文里冒出变量指令，或者模型照着规则「演」数值。
- 在世界书里抄一整份思维链（CoT，让模型先想后写的步骤清单）：和预设里的那份打架。

---

## 二、原文长什么样（逐节大白话）

| 节 | 原文在说什么 |
|---|---|
| 1. 整卡接入边界 | 每张可玩的卡都要有开场白和绑定的世界书。新卡把人设、世界规则、状态协议都放世界书，经典字段（描述、性格等）留空；旧卡没授权前不动经典字段。条目怎么拆、怎么加载交给另一个 Skill（`worldbook-design-and-writing`），全卡只维护一张内容地图。作者批注、制作说明不能出现在模型看得到的正文里。 |
| 2. 核心角色的激活方式 | 先数**核心角色**（有独立完整设定的人，路人配角不算）。一个核心角色：他的所有档案条目全设常驻，哪怕按主题拆成好几条。多个核心角色：一条简短的「角色总览」常驻，每人的详细档案改成关键词触发。世界规则、地点等条目各自决定，不要因为是多人卡就全改成关键词触发。总览和详细档案内容重叠是故意的兜底。 |
| 2 附. 扫描深度与递归 | 关键词只扫最近 2 条消息（`scan_depth = 2`）；递归（A 条目正文里的词再去触发 B 条目）两个方向都关。改旧卡时保留已验证的位置（position）和排序号（order）。「纠偏条目」只在人物评审确认某个误读反复出现、又改不进主档案时才加。 |
| 3. 关键词窗口与状态交接 | 角色进场、连续几轮没提名字、离场、别名撞车，这些情况按另一个 Skill 处理。会变的状态归变量系统管；按状态变演法时用人物阶段，并提醒：外层关键词条目没被扫到时，里面的阶段条件根本不会执行。 |
| 4. 收件人路由 | 只针对「正文和变量更新分两个模型」的设置：正文模型收无前缀条目 + `[mvu_plot]` 条目；更新模型收无前缀条目（含「变量列表」当前状态）+ `[mvu_update]` 条目。前缀是在正常激活**之后**再筛收件人，不能绕过「未启用」「没扫到关键词」。一条不能同时带两个前缀。 |
| 5. 条件式 CoT 模块 | 世界书里的 CoT 片段只做「某种场景才需要的判断」，要写清负责什么、接在预设 CoT 的哪一步、规则编号、何时启用、发给谁、输出到哪为止。不要把整份预设 CoT 抄进世界书。 |
| 6. 成对配置与共享条目 | 正文和配置（激活方式、关键词、位置……）成对维护，打包交给 `$sillytavern-card-pipeline`。分模型时无前缀条目两边都收，所以只给一边的规则要加前缀。平时不算 token 预算。 |
| 7. 验证边界 | 检查核心角色激活、收件人路由、开场与初始状态一致；静态检查和抓真实请求、实际试玩分开写。 |
| 模板 `worldbook-design.md` | 一张填空工作表：范围与已有来源 → 规模（小 / 中 / 大）先定 → 内容地图（每条一个职责）→ 认知差异表（谁知道多少）→ 每条的正文 + 配置表（启用、激活、关键词、扫描深度 2、递归关、位置与排序、概率 / 粘性 / 冷却……）→ 收件人台账 → 世界与状态交接表 → 九个检查案例（首次登场没关键词、连续场景不提名字、离场、别名撞车……）。 |

---

## 三、对照：原文 → dsh-tavern 版

### 保留（写法，跟平台无关）

| 原文 | 处理 |
|---|---|
| 第 2 节：先数核心角色，路人不算；按主题拆成多条仍算单人卡 | 保留，这是判断「谁该每轮在场」的方法 |
| 单人卡人物档案全常驻；多人卡总览常驻、详细档案不常驻 | 保留。dsh 里常驻纯文字条目每轮进系统提示（`worldbook-entries.md:9`），非常驻的靠关键词自动注入或模型自己查（`:10-11`），这个分法照样成立。不常驻的档案要按 dsh 写法让模型查得到（见「改」） |
| 世界规则、地点各自决定，不因为多人就全改成关键词 | 保留 |
| 一条讲一件事、避免「X 与 Y」合体标题 | 保留，和内置写法一致（`worldbook-entries.md:19`） |
| 第 1 节：作者批注不进模型看得到的正文 | 保留 |
| 第 3 节：会变的状态归变量系统，按状态变演法用人物阶段 | 保留，指向同一 Skill 的 `variable-systems`、`character-stages` |
| 模板「认知差异表」（谁知道多少、哪里理解错了） | 保留，精简成一张小表 |
| 模板九个检查案例里的「首次登场没关键词」「连续场景不提名字」「离场」「别名撞车」 | 保留，换成 dsh 版检查方法（见「改」） |

### 改（机制换成 dsh-tavern 的）

| 原文（SillyTavern） | dsh-tavern 版 | 出处 |
|---|---|---|
| 不常驻的档案只靠关键词扫描召回 | 两条路：①关键词命中的非常驻静态条目按相关性最多自动注入 5 条，总量受预算 8192 限制，注入过的条目留在历史里，不重复注入；②其余命中的只给模型一行标题提醒，模型用 `query_lorebook` 自己查，前台每轮最多查 20 次。所以不常驻的档案要标题写「类别·名称」、别名写进正文，资料多时加常驻「资料索引」 | `worldbook-auto-injection.js:15、352-357`；`worldbook-activation.js:8`；`foreground-worldbook-limit.js:4`；`worldbook-entries.md:3、11、18-24` |
| 扫描深度 2、两向递归关闭 | dsh 也读世界书的 `scan_depth`，默认也是 2；递归只有世界书设了 `recursive_scanning: true` 才开，默认关。所以原文建议的值正好是 dsh 默认值，改写稿只写「不用改」，不讲原理 | `worldbook-activation.js:33、35` |
| 首次登场没关键词怎么办 | dsh 扫关键词时**不扫开场白**，扫的是最近消息加本轮玩家输入。开场里出场的人，第一轮不会被开场白触发。单人卡档案常驻就没这问题；多人卡靠常驻总览 + 资料索引 | `worldbook-activation.js:185-200` |
| 位置（position）、排序（order）决定插在哪 | dsh 的说法是「注入通道」：`auto`（默认，常驻静态进系统提示，其余进每轮尾部）/ `prefix`（固定进系统提示）/ `tail`（固定进每轮尾部、紧贴最新消息）。`order` 仍用来排同一位置内的先后；`position` 只当分组边界；`position=4` 的深度锚点 dsh 没有完整实现 | `worldbook-channel.js:1-9`；`worldbook-placement.js:46-57`；`worldbook-prompt-order.js:1-27` |
| 「变量列表」条目把当前状态给模型 | dsh 前台默认只收 `<variable_directory>`（路径 + 类型，不带值），要值得调 `tavern_read_variables`。要每轮带上当前状态，用常驻 + EJS 条目：`getvar('stat_data.路径')`。这种条目是「动态常驻」，每次请求重新渲染 | `session-variable-directory.js:13`；`worldbook-entry-classification.js:69-72`；`character-stages` 研究稿第五节 |
| 第 3 节：外层关键词条目没扫到，里面的阶段条件不执行 | dsh 同理：非常驻 + EJS 的条目要关键词命中才渲染，还占 5 条注入名额；`query_lorebook` 读到的是最近一次渲染的快照，不是当场重算。会按阶段变的人物档案用常驻 + EJS | `worldbook-entries.md:12`；`worldbook-entry-classification.js:69-72` |
| 第 4 节：分模型时的收件人 | dsh 天生就是前后台两个模型。无前缀条目：常驻的前后台都收（后台请求的系统提示里也有 `<lorebook_constant>`）；`[mvu_update]` 只给后台；`[mvu_code]` 只读，哪边都不发。**新坑**：`[mvu_update]` / `[mvu_code]` 必须写在标题最前面（前面只能有编号，如 `01_[mvu_update]`），写成 `[本体][变量][mvu_update]…` 就不算，前台也会收到 | `worldbook-mvu-entry.js:1-15`；真实请求见第五节第 1、3 条 |
| 第 6 节：正文与配置成对维护、打包交给 pipeline | dsh 用 `tavern_lorebook`（`action: "update"`）按条目改，字段 `comment` / `content` / `primaryKeys` / `enabled` / `constant`，也接受 `channel`、`order` 等；保存时自带校验，直接改文件才调 `tavern_validate_card` | `edit-card/SKILL.md:15、17`；`worldbook-resource.js:466` |
| 第 1 节：新卡经典字段留空、全放世界书 | dsh 内置 `create-card` 是填描述、性格、场景等字段，「设定较多时才建世界书」。改写稿不硬性要求留空，跟内置流程走 | `create-card/SKILL.md:16、26` |

### 删

| 原文 | 理由 / 由谁接手 |
|---|---|
| 第 4 节 `[mvu_plot]` 前缀 | dsh 没有这个路由。代码里带 `[mvu_plot]` 的条目被当成普通条目（注释原文：plot 条目照普通规则放置），常驻时前后台都会收到，起不到「只给正文模型」的作用 |
| 「变量列表」当前状态投影条目、@D0/@D1/@D2 深度 | 见 `variable-systems` 研究稿；dsh 用 `<variable_directory>` + 常驻 EJS |
| 模板里的概率、粘性（sticky）、冷却（cooldown）、延迟、分组 | 字段 dsh 能存（`worldbook-resource.js:466`），但原文自己也说「通常不用」；改写稿不提，旧卡里有就原样保留 |
| 第 5 节条件式 CoT 模块与预设拼接 | 属于预设怎么写，不归「人物怎么写」。dsh 里你自己的预设确实带思维链（`data\data\resources\presets\Prime-1.18.json`），但要让卡里某条规则每轮生效，dsh 的写法是勾常驻（`worldbook-entries.md:23`） |
| `$sillytavern-card-pipeline`、`$sillytavern-rolecard-performance`、`worldbook-design-and-writing` 等链接 | 我们没有这些 Skill；保存、校验交给内置 `create-card` / `edit-card`，排查交给 `debug-card` |
| 模板的规模三档、内容地图的「来源路径 / 配置路径」两列、收件人台账表 | TW 的项目文件制度（manifest、磁盘文件）；dsh 直接在卡上改条目，不需要两份台账 |
| text / mvu_zod / hybrid 三分法 | TW 自己的卡分类，dsh 不用 |

### 新增

| 内容 | 说明 | 出处 |
|---|---|---|
| **前缀写在标题开头** | `[mvu_update]` / `[mvu_code]` 放最前，可带编号（林微写法 `01_[mvu_update] 时空与移动`）；不要在前面加 `[本体][变量]` 这类分类标签 | `worldbook-mvu-entry.js:9、14`；`MVU-PROTOTYPE.md` 3.2 节 |
| **常驻条目两边都收** | 只想给前台看的演法提示，常驻时后台也会读到；一般无害，但不要在常驻条目里写「请输出变量指令」这类会误导后台的话 | 第五节第 3 条 |
| **只含 `{{user}}` / `{{char}}` 的条目现在当静态处理** | dsh 开局时把这两个宏换成本局名字，仍可被检索、不算动态。内置 `worldbook-entries.md:87` 还写着「一个宏就变动态」，与代码不一致；改写稿仍建议写「玩家」或具体人名（两边都不会错），不重复那句说法 | `worldbook-entry-classification.js:76-91`；`play-world-book.js:14-22` |
| **程序开关条目（林微）** | 前台的阶段边界、生理期、地点各一条纯文字条目，后台的三个剧情任务各一条 `[mvu_update]`，默认关闭，插件按状态每轮开关。普通卡用常驻 + EJS 达到同样效果（作者也这么说） | 林微 `README.md`「由程序动态开关世界书条目」；接口核对见 `variable-systems` 研究稿第五节第 4 条 |

---

## 四、改写后的样子（草稿大纲）

将来放在 `skills/tavern-card-builder/references/lorebook-and-prompts.md`，预计 60–80 行（原文 71 行 + 模板 124 行）：

1. **先数核心角色**：判断标准 + 单人 / 多人两种配法的小表
2. **dsh 里条目怎么到模型手里**：常驻 / 关键词自动注入（5 条）/ 模型自己查 / 动态常驻，四行表；写法细节指向内置 `create-card` 的 `worldbook-entries.md`，不重复
3. **人物档案怎么配**：单人全常驻；多人「总览常驻 + 档案不常驻 + 资料索引」；会按阶段变的用常驻 + EJS（指向 `character-stages`）
4. **前台 / 后台各收什么**：常驻两边收、`[mvu_update]` 只后台、`[mvu_code]` 都不收；前缀写在标题最前面
5. **认知差异小表**：谁知道多少、哪里理解错
6. **检查清单**：首次登场（开场白不扫关键词）、连续几轮不提名字、离场、别名撞车、`[mvu_update]` 标题前缀、常驻条目总长

---

## 五、验证结果

路径前缀 `T` = `D:\Deepseek\Tavern\app\tavern-plugin\lib\domain\`，`R` = `D:\Deepseek\Tavern\data\data\model-requests\chat-mx0l7bs3-7s0k2l\`（你的《命定之诗》，11-29 的请求）。

| # | 问题 | 结论 | 依据 / 为什么没法现在验证 |
|---|---|---|---|
| 1 | `[mvu_update]` 前缀放在标题中间算不算 | **不算。** 判定只认标题开头（前面只允许编号）。`[本体][变量][mvu_update]变量更新规则` 判为 false，`01_[mvu_update]规则` 判为 true。《命定之诗》的四条更新规则就是这么写的，结果前台正文请求里也收到了整段 `variables_update_rules` 和 `variables_update_format` | `T worldbook-mvu-entry.js:9、14`（正则带 `^`）；用 node 直接调用该函数跑了五个标题；`R mx1dzv7c-….json` 前台请求 `messages[3]`（`worldbook-snapshot`，`<lorebook_activated>` 开头）含这两段正文 |
| 2 | dsh 有没有 `[mvu_plot]` | **没有。** 带 `[mvu_plot]` 的条目判为普通静态条目（常驻 = `static-constant`，非常驻 = `static-skill`），不做任何收件人筛选 | `T worldbook-entry-classification.js:35-38`（`mvu[_ -](?!plot\])` 特意排除 plot）；node 实测 |
| 3 | 无前缀常驻条目后台收不收 | **收。** 后台结算请求的系统提示里有 `<lorebook_constant>`，和前台同一块；后台另外收到 `<lorebook_current_snapshot>`（动态条目快照） | `R mx16l3cm-….json`（scope = background，task = settlement）`messages[0]`、`[1]` 的标签；代码 `..\background-agent-task.js:762-765` 取同一份 `staticPrefix`。请求是 11-29 的版本，之后的版本没有带 MVU 的请求记录可对照 |
| 4 | 扫描深度、递归、order、position 在 dsh 里还管不管用 | **部分管用。** `scan_depth` 默认 2、递归默认关，和原文建议一致；`order` 排同组先后；`position` 只当分组边界，`position=4` 的深度锚点不完整实现；dsh 自己的 `channel`（auto / prefix / tail）决定进系统提示还是每轮尾部 | `T worldbook-activation.js:30-38`；`T worldbook-prompt-order.js:4-27`；`T worldbook-placement.js:46-57`；`T worldbook-channel.js:1-9` |
| 5 | 开场白会不会触发关键词 | **不会。** 扫描时把开场白过滤掉，只扫最近的用户 / 正文消息和本轮输入 | `T worldbook-activation.js:185-200`（注释：开场白常含设置菜单和初始变量，不是当前场景） |
| 6 | 自动注入的上限和预算 | **最多 5 条，预算默认 8192**（按估算 token），按 BM25 相关性排序；注入过的条目留在历史里，压缩、回退、内容变了才解除冷却。前台每轮 `query_lorebook` 最多 20 次 | `T worldbook-auto-injection.js:15、272-283、306-307、352-357`；`T worldbook-activation.js:8`；`T foreground-worldbook-limit.js:4` |
| 7 | 只有 `{{user}}` / `{{char}}` 的条目是不是动态条目 | **代码里不是。** 开局时把宏换成本局名字，常驻的留在固定前缀，非常驻的照常自动注入和检索。内置 `worldbook-entries.md:12、87` 说「一个宏就变动态」，比代码旧。`{{getvar::…}}` 等读变量的宏仍是动态 | `T worldbook-entry-classification.js:76-91`；`T play-world-book.js:14-22`。没有直接改内置文档，要改得由用户决定是否向 dsh-tavern 上游反馈 |
| 8 | 模板说的「新卡起始布局与排序示例」在哪 | **没法在本仓库确认。** 模板第 70、80 行指向 `lorebook-and-prompts.md` 里的 new-card starting layout，但快照里的这份文件没有这一节，可能在 TW 另一个 Skill `worldbook-design-and-writing/references/planning-and-loading.md`，它不在快照里 | 要看就得去 TavernWeave 仓库 commit e39a6f7 读那份文件（联网，由 Claude 在用户同意后做）。价值不高：它讲的是 ST 的位置 / 深度，dsh 不完整实现（第 4 条），改写稿不依赖它 |
| 9 | 单人卡全常驻 vs 多人卡「总览常驻 + 档案自查」，在 dsh 里实际效果哪个好 | **代码查不出，要试玩。** 代码只能说明常驻每轮都在、非常驻要么注入要么靠模型查（第 6 条），模型会不会主动查、查得准不准是模型行为 | 需要一张 3 人以上的卡，两种配法各玩十来轮，看配角出场时请求里有没有档案（`model-requests` 里搜 `【世界书 ·` 和 `query_lorebook` 调用）。由用户在酒馆里玩，Claude 读请求记录对照 |
| 10 | 卡里常驻的「思维链」规则会不会和预设里的思维链打架 | **代码查不出，要试玩。** 两者都只是提示词文字，顺序取决于预设怎么排，模型听哪个是模型行为。改写稿已把这节删掉，不影响 | 需要用带思维链的预设（如 `Prime-1.18.json`）配一张常驻里也写了思考步骤的卡试几轮。目前没有这种需求，暂不安排 |
