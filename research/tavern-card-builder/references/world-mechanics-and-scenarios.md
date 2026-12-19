# world-mechanics-and-scenarios 研究稿（世界法则与剧情幕）

> 状态：草稿，等用户 review
> 原文：TavernWeave `skills/tavern-card-builder/references/world-mechanics-and-scenarios.md`（77 行，英文，例子是《斗罗大陆》）
> 参考：flizzywine/dshcard-linwei（林微 v2.0）的 `README.md`「时间系统」「日程系统」「关系阶段与剧情任务」、`MVU-PROTOTYPE.md` 第 2–3 节、`mvu-plugin/controller.mjs`、`mvu-plugin/appointments.mjs`
> dsh-tavern 机制依据：内置 `card-to-mvu/references/mvu-format.md`、`stage/references/mod-dice.md`、`stage/references/mod-card-declared.md`、`script-play/SKILL.md`；代码 `tavern-plugin/lib/domain/story-graph.js`、`story-graph-runtime.js`、`worldbook-library.js`、`tavern-plugin/lib/index.js`、`tavern-plugin/mods/dice/rules-engine.js`
> 名词：
> - **幕**：长篇剧情卡把故事切成「篇 → 幕」，像连续剧的季和集。**定幕**是存档里记「现在演到哪一篇第几幕」的变量。
> - **分歧**：玩家把某个原作结局改掉了，记一笔「哪一幕、改成什么、后面受什么影响」。
> - **有向图**：篇和篇之间画单向箭头，只能顺着箭头往下走，不能倒退。
> - **门控**：判断「条件够不够、能不能进下一段」的那道关卡。

路径前缀 `T` = `D:\Deepseek\Tavern\app\tavern-plugin\lib\`，`S` = `D:\Deepseek\Tavern\app\presets\tavern\skills\`，`L` = 林微仓库根目录。

---

## 一、这份资料要解决什么

长篇剧情卡（同人、跑团式冒险）要同时做到三件事：

- 世界有硬规矩（力量体系、危险区域），后果要真实，但不变成「每走一步扣一张船票」的记账游戏。
- 想跟原作走的人能跟，想改结局、想离开主线乱逛的人也能玩，不被剧情大纲拖着走。
- 「现在演到哪」只有一个地方说了算，不靠模型从聊天里猜。

---

## 二、原文长什么样（逐节大白话）

| 节 | 原文在说什么 |
|---|---|
| 开头 | 用《斗罗大陆》说明：长篇卡用「章节有向图」+ `剧情.定幕`（当前幕）+ `剧情.分歧`（偏离记录）管多章推进；MVU 写状态、世界书 EJS 只读，两边单向。整卡世界观、条目拆分、变量合同分别指向 TW 的另外三份资料。 |
| 1. 世界法则与玩家自主 | 世界法则是给剧情压力和角色选择打底的，**不要把对话变成扣干粮、扣药水、扣船票的解析器游戏**。核心力量规则要守（魂士没到 10 级吸收不了魂环；魂师独闯星斗核心区就是送死），给真实的后果或别的路，不凭空送外挂。路线交给玩家：可以跟原作、中途改大结局、或者离开主线自由逛，靠记录「实际玩成什么样」而不是写死大纲。 |
| 2. 幕推进、分歧、自由游玩 | `定幕` 存 `{篇, 幕, 进展: 展开/高潮, 走向: 原作/改写/原创}`，纯沙盒时为 `null`。一张五行结算表：日常互动不动篇幕，冲突到顶把进展改「高潮」；本幕收尾里程碑成立才沿合法的边进下一幕（不倒退、不跳章）；大结局改了就往 `分歧` 记一条、走向改「改写」；离开主线就走向改「原创」、篇幕停在离开那一刻，回来时改回「改写」；`定幕: null` 时只更新时间、地点、关系、事件。 |
| 3. 章节图与稳定 ID | 章节节点和连线用固定的英文 / 拼音 ID，显示标题和界面坐标（`view`）只是装饰。可选支线（冰火两仪眼篇）可以进，也可以直接绕过去到大赛篇。附一段给 TW 自己单元测试用的 JSON 样例（5 个节点、5 条边）。改标题、挪坐标、换数组顺序都不影响存档，因为连线绑的是 ID。 |
| 4. 单向边界 | ①地点、在场、战斗状态、定幕推进**全部由回合末的 MVU 更新**根据已结算的事实写进 `stat_data`。②世界书 EJS **只读** `stat_data`，**绝不扫描聊天正文**去猜玩家到没到武魂城。③对话里随口提到「星斗核心区」可能召回地点条目（绿灯），但 `世界.地点` 和 `定幕` 不变，直到真的抵达或里程碑成立。 |
| 5. 边界检查表 | 六个例子：本幕里程碑成立 → 进下一幕；跳过支线直接走另一条边；想从第一篇直接跳大赛或倒退 → 拦下、保留原定幕；改了仙草分配 → 记分歧、走向「改写」；独自去极北修炼 → 走向「原创」、篇幕不动；沙盒模式对话提到大赛 → 不注入大赛剧本。 |
| 结尾一句 | TW 的单元测试只测这份虚构样例的可达性；SillyTavern 真实楼层存储和提示词送达要另外实测。 |

---

## 三、对照：原文 → dsh-tavern 版

### 保留（写法，跟平台无关）

| 原文 | 处理 |
|---|---|
| 世界法则给后果，不做记账解析器 | 原样保留，正好对上用户偏好「偏现实的沙盒、不锁选项」 |
| 守核心力量规则，给真实后果或别的路，不送外挂 | 保留，并补一句：规矩通过**成功率和后果**体现，不通过「不准做」体现（dsh 怎么做见「改」） |
| 走向三分：原作 / 改写 / 原创，外加纯沙盒 `null` | 保留，这是「玩家掌握路线」的核心 |
| 分歧要记录，后面的戏照分歧演，不弹回原作 | 保留 |
| 只在里程碑真的成立时推进，不倒退、不跳章 | 保留 |
| 可选支线能进能绕 | 保留，对上「不要没做 A 就玩不到 B」 |
| 稳定 ID 和显示名分开 | 保留。dsh 自带的剧情图也要求 ID 只用英文、数字和 `._-`（`T domain\story-graph.js:9`） |
| 状态只由变量更新写，世界书只读；提到 ≠ 到达 | 保留，理由换成 dsh 的（见「改」最后两行） |
| 边界检查表 | 保留，换成短例子 |

### 改（机制换成 dsh-tavern 的）

| 原文（SillyTavern） | dsh-tavern 版 | 出处 |
|---|---|---|
| 定幕只有一种做法：MVU 变量 + 更新规则 | 分四种载体，制卡前先选：**①不用幕**（纯沙盒）；**②普通卡 MVU**：`剧情.定幕` 写进每个开场的 `<initvar>`，枚举用 `$meta.limits` 的 `values` 锁住（走向、进展），推进规则写在 `[mvu_update]`；**③剧本绑定**：跟原作走时把原作文本导入剧本库、绑到卡上，游玩按切块推进；**④剧情图**（dsh 自带，实验功能，默认关，见「新增」） | `S card-to-mvu\references\mvu-format.md:113,119`；`S script-play\SKILL.md:12,29-31` |
| 「只能沿声明的边推进」由 TW 单元测试保证 | 普通 MVU 卡**没有程序保证**：`$meta.limits` 只能限枚举和数值范围，管不了「从哪幕到哪幕合法」。合法的边只能写进 `[mvu_update]` 规则，由后台模型遵守；要程序把关就用剧情图或插件 | `T domain\mvu-limits.js:30-59`（规则字段只有 maxStep / min / max / cap / integer / meter / clamp / values） |
| 世界书 EJS 按 `定幕.篇` 输出本章剧情 | 写成**常驻 + EJS** 条目：`<% if (getvar('stat_data.剧情.定幕.篇') === 'shrek') { %>……<% } %>`，每次请求按当前值渲染。不放进非常驻条目（非常驻 + EJS 查到的是旧快照，见 `character-stages` 研究稿） | `T domain\worldbook-entry-classification.js:49-55`（带 `<% %>` 归动态）；`character-stages.md` 第五节 |
| 前台从「变量列表」条目看到定幕 | dsh 前台**默认看不到当前值**，只收到不带值的 `<variable_directory>`；要值得自己调 `tavern_read_variables`。所以「现在是第几幕、走向是什么」要靠上一行的常驻 EJS 送进去 | `T domain\session-variable-directory.js:13` |
| 绿灯地点条目被关键词召回 | 非常驻条目靠前台模型用 `query_lorebook` 自己查，或关键词命中后自动注入（每轮最多 5 条）。「被查到 / 被注入」同样不等于「到了」 | `T domain\worldbook-auto-injection.js:15,352-357` |
| 世界法则靠写在条目里的文字让模型守 | 两种程序帮手：**AI检定** `dsh.dice`（卡声明后，前台模型掷 1d100，五档结果：大成功 / 成功 / 代价成功 / 失败 / 大失败，失败也推动剧情）；**规则检定** `dsh.rules` + `tavern_check`（卡自带规则，程序掷骰、算数、写变量）。用 `dsh.rules` 时优先写**按点数分档的 outcomes**，少写 `require`：`require` 不满足会直接拒绝动作，等于锁选项 | `S stage\references\mod-dice.md:3,5,13-15`；`mod-card-declared.md:3,31`；`T ..\mods\dice\rules-engine.js:416`（最后一个 outcome 是默认档）、`:1018-1027`（require 拒绝）、`:971,979`（动作 `when` 不成立就不可用） |
| 禁止 EJS 扫聊天正文 | 规则照留，而且 dsh 上这个坑是真的：dsh 内置的模板引擎带 `getChatMessages`，聊天记录也传给了模板，写得出来。理由同原文：正文里的「去武魂城」可能只是计划、回忆或假设 | `T vendor\st-prompt-template\server-artifact\engine.js`（含 `getChatMessages`）；`T domain\full-prompt-template-state.js:21` |
| `[mvu_plot]` 给剧情模型 | dsh 没有 `[mvu_plot]`；`[mvu_update]` 只给后台 | `T domain\worldbook-mvu-entry.js:1-15`；`variable-systems` 研究稿第五节第 1 条 |

### 删

| 原文 | 理由 / 由谁接手 |
|---|---|
| 指向 `$worldbook-design-and-writing`、`worldbuilding-design.md`、`variable-systems.md` 的链接 | TW 的另一套 Skill；变量合同交给我们自己的 `variable-systems`，装配交给内置 `card-to-mvu` |
| 第 3 节 JSON 样例、`tw-world-mechanics-fixture` 标记、「静态单元测试」 | TW 自己的测试工具链 |
| `view` 界面坐标 | TW 画图工具用的，dsh 剧情图节点没有这个字段（只认 `id / title / worldbook / entry / next`，`T domain\story-graph.js:11`） |
| 「绿灯」「SillyTavern 楼层存储」说法 | ST 机制，dsh 已在「改」里换成对应说法 |
| 《斗罗大陆》的完整篇章名和魂环细节 | 太长；换成短例子（例如三篇的校园冒险：入学 / 地下城支线 / 大赛） |

### 新增

**A. 借自林微（程序型卡）**

| 设计 | 林微怎么做 | 普通卡能借吗 | 要带 JS 插件吗 |
|---|---|---|---|
| **时间由程序推** | 后台 LLM 每轮只给「本轮经过分钟」，程序累加、过午夜 +1 天，再推出日期、星期、时段；没改时默认 +2 分钟（`L README.md:23-27`、`L MVU-PROTOTYPE.md:53-56`） | 半套：后台写「经过分钟」和「当前时间」，进位靠模型自己算，会出错 | **要**（`registerMvuController` 的 `derived` / `tick`） |
| **日程底稿 + 只提醒、不强迫** | 程序排日程底稿，到时段只往上下文加一句提醒（「陈言上午要上班」），人已在公司就不提；去不去由玩家决定，也不把林微直接挪到日程地点（`L README.md:51-55`、`L mvu-plugin\appointments.mjs:318-322`） | **能借写法**：常驻 + EJS 按 `时段` 变量输出一句提醒，措辞写成「提醒」不写成「必须」。底稿自动生成做不到 | 自动排底稿要 |
| **约定** | 双方都明确同意才记，改期 / 取消 / 完成都要引用本轮原文作证；错过、睡过头**不等于取消**，保留到剧情决定，程序按时间自动归档（`L mvu-plugin\appointments.mjs:105-118,287-290`）。提醒分「未到 / 已到 / 可能错过」三种，且一律写「不替玩家赴约」（同文件 `:324-341`） | **能借规则**：MVU 里放一个可扩展的「约定」数组，`[mvu_update]` 照林微那几条写记录条件；提醒用常驻 EJS 比对天数和时段。逾期判断靠模型，长了要封顶（数组不能限长度，见 `variable-systems` 第五节第 2 条） | 独立日程 Agent 要（`tavern.member`、`tavern.runTask`、`onTurnSettled`，`L mvu-plugin\appointments.mjs:353-400,479`） |
| **剧情任务 = 幕的收尾里程碑** | 每阶段一个需要 LLM 判断的任务（破冰谈心 / 真诚安抚烦恼 / 正式告白回应），写成独立 `[mvu_update]`，程序每轮只开当前阶段那一条；任务、好感上限、同居天数三样都够才升（`L README.md:74-88`、`L mvu-plugin\controller.mjs:36-41,349-382,531-541`） | **能借拆法**：每幕的收尾里程碑写成「何时算成立」的具体描述，规则里写清「只判当前幕」 | 自动开关判定条目要 |
| **不借：按阶段锁地点** | 咖啡馆条目要阶段 ≥ 2、游乐场要 ≥ 3 才送进前台（`L mvu-plugin\controller.mjs:558-559`） | 不借。跟用户偏好「不锁内容」冲突；地点随时能去，阶段只影响人物怎么反应 | — |

**B. dsh 自带：剧情图（Story Graph v1，实验功能）**

| 项 | 内容 | 出处 |
|---|---|---|
| 是什么 | `.dshcard` 卡包里的 `assets/x_dsh_story_graph/graph.json`：节点（最多 1000）+ 每个节点的后继（最多 5）+ 进入条件（文字，最多 20 条，`all` 全部满足或 `any` 任一满足）。每个节点可挂自己的世界书，只在演到这个节点时并进来 | `T domain\story-graph.js:4-11,82-146`；`T domain\worldbook-library.js:319-331` |
| 谁判定 | 每轮正文前，一个「门控判定器」模型只看上一轮正文和玩家新消息，判断当前节点后继的条件有没有成立，必须附原文证据；程序按 `next` 顺序取第一个满足的，一轮只走一步；模型出错就留在原地；也能手动切换 | `T domain\story-graph.js:239-250,317-338,380-410,412` |
| 节点带变量 | 节点世界书里的 `[initvar]` 在进入时**追加**新字段，不覆盖已有值 | `T domain\story-graph-mvu.js:145-150` |
| 跟原文的对应 | 篇 / 幕 ≈ 节点；合法的边 ≈ `next`；里程碑 ≈ 进入条件。分歧、走向原创它不管，仍要靠 MVU 变量 | — |
| 限制 | **默认关闭**：只有环境变量 `DSH_TAVERN_STORY_GRAPH=1` 时才启用；本机没设。内置 Skill 里没有任何关于它的说明 | `T index.js:888,899,2500`；见第五节第 1 条 |

---

## 四、改写后的样子（草稿大纲）

将来放在 `skills/tavern-card-builder/references/world-mechanics-and-scenarios.md`，预计 90–110 行（原文 77 行英文，中文加 dsh 说明会稍长）：

1. **世界法则**：守核心规矩，后果真实，不记账；规矩体现在成功率和后果上，不锁选项。要真随机就声明 AI检定，数是规则算的就用 `dsh.rules`（多写 outcomes 分档、少写 require）
2. **先选载体**：一张判断表，纯沙盒 / 普通卡 MVU 定幕 / 剧本绑定跟原作 / 剧情图（实验，要开开关）/ 程序型
3. **定幕与走向**：字段结构 + 五行结算表（原文第 2 节），合法边写进 `[mvu_update]`
4. **章节怎么画**：稳定 ID、可选支线能进能绕、一个三篇短例子
5. **单向边界**：变量写、常驻 EJS 只读；不扫聊天正文；被查到 ≠ 到了
6. **时间、日程、约定**（借林微）：普通卡能做的部分（提醒不强迫、约定记录条件、错过不等于取消），以及哪些要插件
7. **检查表**：原文第 5 节换成短例子，加「错过约定」「沙盒模式提到主线地名」两条

---

## 五、验证结果

| # | 问题 | 结论 | 依据 / 为什么没法现在验证 |
|---|---|---|---|
| 1 | dsh 有没有自带的「剧情幕」机制 | **有，但默认关。** 剧情图（Story Graph v1）代码完整，启用要环境变量 `DSH_TAVERN_STORY_GRAPH=1`。查过本机：当前会话、用户级、系统级都没设，酒馆目录里也没有启动脚本设它。内置 Skill 里搜不到「storyGraph」「剧情图」 | `T index.js:888`；PowerShell 读用户 / 系统环境变量为空；`Grep` 搜 `app\presets` 无结果，`grep -r` 搜 `Tavern\` 只命中 `index.js` |
| 2 | 剧情图怎么推进、会不会乱跳 | **一轮最多一步，只能走到当前节点的后继。** 门控模型只能报候选清单里的条件 ID，且必须带证据，否则丢弃；按 `next` 顺序取第一个满足的；模型调用失败就留在原节点 | `T domain\story-graph.js:239-250`（提示词）、`:273-305`（无证据、ID 不在清单就丢）、`:317-338`（单步、按顺序）、`:380`（失败不抛错） |
| 3 | 普通 MVU 卡能不能用程序挡住「跳章 / 倒退」 | **不能。** `$meta.limits` 只有数值范围和枚举，没有「上一值 → 下一值」的规则。只能写进 `[mvu_update]` 靠后台模型守 | `T domain\mvu-limits.js:30-59` |
| 4 | dsh 的 EJS 能不能读聊天正文（原文的禁令在 dsh 还有没有意义） | **能读，所以禁令要留。** 模板引擎带 `getChatMessages`，聊天消息也被传进模板状态 | `T vendor\st-prompt-template\server-artifact\engine.js`（搜到 `getChatMessages`）；`T domain\full-prompt-template-state.js:21` |
| 5 | 前台模型能不能直接看到 `定幕` 当前值 | **不能直接看到**，只有不带值的变量目录，要调 `tavern_read_variables`。所以当前幕要用常驻 EJS 送 | `T domain\session-variable-directory.js:13` |
| 6 | `dsh.rules` 会不会变成「锁选项」 | **会，看怎么写。** 动作的 `when` 不成立时整个动作不可用；`require` 不满足时拒绝并把卡写的理由回给模型。改用 `outcomes` 按点数分档就是「能做、结果看骰」 | `T ..\mods\dice\rules-engine.js:971,979`（when）、`:1018-1027`（require）、`:407-416`（outcomes，最后一档是默认）；`S stage\references\mod-dice.md:15` |
| 7 | 剧情图在真实游玩里能不能跑通（门控用哪个模型、界面在哪、和 MVU 一起用会不会打架） | **现在没法验证。** 要先设环境变量、重启酒馆，再做一个带 `storyGraph` 的 `.dshcard` 导入开新局。这是实验功能，开不开由用户决定；开了之后由用户在酒馆里跑几轮，我们看存档里的 `storyGraphState` | 条件：用户同意开实验开关。代码里门控模型从 `callGateModel` 传入（`T domain\story-graph-runtime.js:88,169`），具体是哪个模型要看 `index.js` 的装配，静态看不出实际调用效果 |
| 8 | 剧本绑定（跟原作走）的游标是每轮自动往前，还是要手动 | **静态看不清。** `script-play/SKILL.md` 只说「游玩时按切块推进」，并给了手动调游标的工具；代码里有按正文匹配切块的逻辑（`script-continuity.js:49-63`），但没确认它是不是每轮自动 +1，也不知道玩家「改写」后游标怎么走 | 需要用户绑一本短剧本，玩五六轮（含一次故意偏离原作），然后用 `tavern_script_manage` 的 `browse` 看游标；由用户在酒馆里做，或开局后交给我读结果 |
| 9 | 普通卡照林微写「约定」（MVU 数组 + 常驻 EJS 提醒）靠不靠得住 | **没有依据，不能下结论。** 这是后台模型能不能按条件记录、能不能正确判断逾期的问题，代码里查不出来 | 需要一张试验卡跑十几轮：约一次、改期一次、故意错过一次、跨两天。由用户玩，我们看存档变量里的约定数组 |
