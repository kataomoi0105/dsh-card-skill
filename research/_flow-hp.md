# 用「哈利波特世界模拟器」走一遍做卡流程

> 2026-12-20。目的：不再一份一份看 82 份 B 稿，改成拿一张真卡从头走一遍，看每一步 AI 会打开哪些资料。走到的 B 稿先定，走不到的往后放。
> 标记：**A** 已改好可直接用 · **B** 要你拍板 · **C** 先放着 · **自带** dsh 内置 Skill。

## 先说清楚：做卡时 AI 手上有什么

- 你在卡片工作台说「帮我做一张哈利波特世界模拟器」。DeepSeek 先只看到一份 Skill 目录，每个 Skill 一行「名字: 一句说明」，觉得用得上才打开全文。
- 到时候会有两套 Skill 同时在场：
  - **dsh 自带的**（create-card、card-to-mvu、create-dsh-card、stage……）：管**怎么写进卡**，比如用哪个工具、字段怎么填、怎么校验。
  - **我们从 TW 改的**（tavern-card-builder、worldbook-design-and-writing……）：管**怎么设计好**，比如人物怎么立、世界书怎么拆、变量怎么定。
- 工作台能读写文件、能联网搜索、能按名字打开另一个 Skill，所以 TW 原本「这一步交给某某 Skill」的写法，在 dsh 里照样走得通。

## 自带的 create-card 和 card-to-mvu 有没有过时

拿它们提到的每个工具名、每条行为，逐条对照酒馆代码（版本 3.7.0）：

- **大部分是新的。** 提到的 12 个工具在代码里都有。card-to-mvu 连最新的上下限（limits / meter / clamp）、分段退回、规则检定（dsh.rules v2）、隐藏数值都写了。
- **有两处过时：**
  1. create-card 的世界书写法说「条目里写一个 `{{user}}` 就会变成动态条目」。代码现在会把只含 `{{user}}` / `{{char}}` 的条目当普通资料，开局时换成本局名字（`play-world-book.js:19-21`）。
  2. card-to-mvu 让你去看「AI 检定模组的 README」学规则写法，但安装版里没有这个 README，只有代码（`mods/dice/rules-engine.js`）。
- **有三样新功能，所有自带 Skill 都没写：** 程序型 MVU（`registerMvuController`）、世界书闸门（`registerWorldbookGate`）、`[mvu_code]` 条目。林微卡用的就是这三样，目前只能看代码和林微卡本身。

结论：拿来学怎么写进卡可以，但不算第一手资料。第一手是代码。要把接口研究透，就得直接读代码。

## 流程：8 步

### 第 0 步 · 定规模和玩法
- **HP 例子**：玩家是新生，从一年级开学开始。规模是大型（城堡、霍格莫德、对角巷）。人物轮流出场，不是每轮都在。核心是校园生活、学咒语、拿学院分。这些状态要跨轮记住，所以用 MVU。
- **AI 会打开**：[tavern-card-builder/SKILL.md](f/tavern-card-builder/SKILL.md) **B** · [authoring-detail.md](f/tavern-card-builder/authoring-detail.md) **B** · [planning-and-loading.md](f/worldbook-design-and-writing/references/planning-and-loading.md) **B** · [first-card-outline.md](f/worldbook-design-and-writing/references/first-card-outline.md) **B**（里面有斗罗大陆这种大型同人的大纲例子，跟 HP 最像）· 想法还很散时加 [brainstorm-protocol.md](f/orchestrate-project-blueprint/references/brainstorm-protocol.md) **A**
- **写进卡**：自带 create-card 的「确定内容」段。
- **产出**：一页提案（世界书大纲、顶层变量、开场方式）。你点头才动手。

### 第 1 步 · 整理原作资料（同人才有这步）
- **HP 例子**：先整理一份原作设定：学院、地点、课程、咒语、人物。标清楚哪些是原作、哪些是同人、剧透到第几部。全部用自己的话写摘要，不整段抄书。
- **AI 会打开**：[build-work-library/SKILL.md](f/build-work-library/SKILL.md) **B** · [research-and-media.md](f/build-work-library/references/research-and-media.md) **A**（工作台能联网查）· [material-provenance.md](f/tavern-card-builder/references/material-provenance.md) **A**
- **先放着**：资料库的命令和格式 [data-and-commands.md](f/build-work-library/references/data-and-commands.md) **C**。那套 Python 脚本 dsh 没有。
- **产出**：`materials\` 下几份资料 md。

### 第 2 步 · 世界书
- **HP 例子**：
  - 常驻：世界规则（魔法界保密、学年时间线）、玩家档案、资料索引。
  - 可查：每个学院、每个地点、重要人物（教授、同学）。
  - 咒语不要一个咒语一条，按「咒语·一年级课程」这样分组。dsh 的关键词一次最多自动带 5 条，条目切太碎会抢位置。
  - 人物轮流出场：1 条常驻名单，每人再一条可查。
- **AI 会打开**：[worldbook-design-and-writing/SKILL.md](f/worldbook-design-and-writing/SKILL.md) **B** · [writing-contracts.md](f/worldbook-design-and-writing/references/writing-contracts.md) **A** · [worldbuilding-design.md](f/tavern-card-builder/references/worldbuilding-design.md) **A** · [character-design.md](f/tavern-card-builder/references/character-design.md) **A** · [lorebook-and-prompts.md](f/tavern-card-builder/references/lorebook-and-prompts.md) **B** · [worldbook-design.md 工作表](f/tavern-card-builder/assets/templates/worldbook-design.md) **B**
- **写进卡**：自带 create-card 的世界书写法（有一处过时，见上），工具 `tavern_lorebook`。

### 第 3 步 · 变量
- **HP 例子**：年级、日期、时段、所在地点、学院、学院分、会的咒语（可以增加的列表）、加隆、魔杖、物品、跟主要人物的关系。上下限也写上，比如学院分不低于 0、好感 0–100。
- **AI 会打开**：[variable-systems.md](f/tavern-card-builder/references/variable-systems.md) **B** · [variable-design.md 工作表](f/tavern-card-builder/assets/templates/variable-design.md) **B** · [character-stages.md](f/tavern-card-builder/references/character-stages.md) **B**（好感要分阶段时才用）· [memory-architecture.md](f/tavern-card-builder/references/memory-architecture.md) **B**（七个学年这种长线，要想好什么记进变量、什么交给记忆）
- **写进卡**：自带 card-to-mvu，工具 `tavern_apply_mvu`。

### 第 4 步 · 规则和剧情推进
- **HP 例子**：施咒成不成功、考试成绩，交给 dsh 的规则检定，由程序掷骰算数，不让 AI 自己编。学年推进和主线事件（期末、节日、魁地奇比赛）用阶段变量推进，后台负责结算。
- **AI 会打开**：[world-mechanics-and-scenarios.md](f/tavern-card-builder/references/world-mechanics-and-scenarios.md) **B** · [cot-design-and-authoring.md](f/tavern-card-builder/references/cot-design-and-authoring.md) **B**
- **写进卡**：自带 card-to-mvu 第 5 节「规则类的卡」。它指向的 README 没装，规则格式要看代码。
- 这一块 TW 没有对应（TW 在 ST 里靠脚本算数），是 dsh 比 ST 强的地方。

### 第 5 步 · 开场
- **HP 例子**：几个开场可选：九又四分之三站台、分院仪式、对角巷买魔杖。也可以做一个开局页，让玩家先选出身和性格，再分院。
- **AI 会打开**：[opening-strategies.md](f/tavern-card-builder/references/opening-strategies.md) **A** · [player-profile-and-agency.md](f/tavern-card-builder/references/player-profile-and-agency.md) **A** · [card-writing.md](f/tavern-card-builder/references/card-writing.md) **B**（卡片字段怎么填、发布简介）
- **写进卡**：普通开场用自带 create-card；开局页用自带 create-dsh-card / stage（`setup-openings.md`）。

### 第 6 步 · 界面
- **HP 例子**：状态面板（学院分、会的咒语、今天的课表），以后可以加城堡地图。
- **AI 会打开**：[sillytavern-embedded-ui/SKILL.md](f/sillytavern-embedded-ui/SKILL.md) **B** · [mvu-statusbar-design.md](f/sillytavern-embedded-ui/references/mvu-statusbar-design.md) **B** · [状态栏工作表](f/sillytavern-embedded-ui/assets/templates/mvu-statusbar-design.md) **A**
- **先放着**：地图 [tw-25d-map-builder](f/tw-25d-map-builder/SKILL.md)，第一版不做。
- **写进卡**：自带 card-to-mvu 的面板模板；舞台页看自带 stage 的 `pages.md`、`page-contract.md`。

### 第 7 步 · 检查和试玩
- **AI 会打开**：[validation.md](f/tavern-card-builder/references/validation.md) **B** · [creative-authority.md](f/tavern-card-builder/references/creative-authority.md) **B**（决定记录，换一次对话也能接着做）· [natural-chinese-review.md](f/rewrite-natural-prose/references/natural-chinese-review.md) **A**（去 AI 腔）· 试玩不对味时 [character-review-and-correction.md](f/tavern-card-builder/references/character-review-and-correction.md) **A**
- **写进卡**：`tavern_validate_card` 校验，然后你在游玩区开新局试。

## 按这条流程，82 份 B 稿只要先看 19 份

上面标 **B** 的就是。集中在 tavern-card-builder（13 份）、worldbook-design-and-writing（3 份）、sillytavern-embedded-ui（2 份）、build-work-library（1 份）。

剩下的 B 稿用在别的场合，等用到再看：修别人的卡（拆零件、只改一个零件、安全审查、排查）、大卡变慢、声音立绘、数据库式的卡。

## 接口：做卡和修卡共用的底

你说要把接口研究透，方便修从社区拿来的卡。TW 里对应的是 [sillytavern-api-reference](f/sillytavern-api-reference/SKILL.md)。它讲的是 ST 的接口，所以被分到 C。我觉得它不该丢，应该改写成一份 **dsh 接口参考**：社区卡里会出现的每样东西（经典字段、世界书条目字段、正则、MVU、酒馆助手脚本、EJS、开局页），dsh 认不认、怎么认、不认的换成什么。

第一手资料在这些地方（都在 `Tavern\app\tavern-plugin\` 下）：

| 接口 | 第一手在哪 |
|---|---|
| 世界书（常驻、可查、动态、通道） | `lib\domain\worldbook-entry-classification.js`、`play-world-book.js`、`worldbook-channel.js` |
| MVU（初值、更新规则、上下限） | `lib\domain\worldbook-mvu-entry.js`、`mvu-limits.js` |
| 规则检定 | `mods\dice\rules-engine.js` |
| 程序型 MVU、世界书闸门 | `lib\plugin-api.js`（自带 Skill 都没写） |
| ST 兼容层（角色、聊天、世界书） | `lib\st-compat\` |
| 舞台页、开局页 | 自带 stage 的 `page-contract.md`、`pages.md`、`setup-openings.md` |
| 插件 | 自带 tavern-plugin 的 `plugin-api-*.md` |

## 要你定的

1. **这 8 步对不对？** 有缺的步骤、顺序不对，直接在那一步划词批注。
2. **两套 Skill 怎么分工？** 建议：TW 版只管设计方法，写进卡交给自带 Skill。TW 版的说明不要写成「做新卡用这个」，免得跟自带的 create-card 抢入口，AI 挑错。
