# authoring-workflow 评估稿（整卡制作流程）

> 状态：草稿，等用户 review
> 原文：`upstream/tavern-card-builder/references/authoring-workflow.md`（58 行，英文）

---

## 一、原文在做什么

从零做一整张卡（或接手一张旧卡）的总流程：先对齐大纲，再定会改变结构的几个选择，复杂卡画几张「地图」，然后按顺序搭：建项目 → 写世界书和人物 → 变量 → 开场 → 审稿导出。只要一个开场、一件道具、一份人物档案时，跳过整套流程直接写。

| 节 | 在说什么 |
|---|---|
| 开头 | 只做小件时直接去 card-writing 或 character-design，不填整卡地图。 |
| 1. 起步 | 新卡：在对话里先对齐一份可改的世界书大纲（开场前提、顶层状态块、界面）；批准写文件后先写世界书条目，再定顶层变量块，再拆子字段。旧卡：只读检查并留快照。 |
| 2. 关键选择 | 只定会改结构的：卡类型、活动规模（小 / 中 / 大）、单核心还是多核心人物、固定多开场还是动态开局、CoT / 界面 / 尺度，以及（用户要求时才定的）玩家代写限制。 |
| 3. 复杂卡的地图 | 按需选：内容地图（人物、场所、规则、支线、开场）、状态地图、CoT 地图、运行依赖台账。 |
| 4. CoT 放哪 | 通用检查留在预设；卡专属的放增量；变量规则给更新模型；算术交给脚本。 |
| 5. 搭建顺序 | 确认范围 → 建项目 / 拆副本 → 世界书和人物 → 变量 → 开场 → 中文审稿、导出、真机排查。 |
| 6. 交接 | 交给别的 Skill 时写清目标、输入、期望输出、验收关口；作者认可创作不等于允许安装或公开发布。 |

---

## 二、逐个功能评估

| 功能 | dsh 有没有对应 | 依据 | 结论 | 理由 |
|---|---|---|---|---|
| 小件跳过整套流程 | — | — | 不在本稿处理 | 跟 card-writing 第 3 节是同一条，已在那份评估里算作「搬」，不重复计。 |
| 新卡先对齐大纲再动手 | 有：信息够了先展示卡名、玩家、角色、世界书、开场、功能摘要；用户已说直接做就不重复确认 | `create-card/SKILL.md:8,18` | 不搬 | 已有。 |
| 旧卡只读检查、留快照 | 有 | `edit-card/SKILL.md:12`；`card-to-mvu/SKILL.md:12,16`（总览 + 默认复制） | 不搬 | 已有，见 retrofit 评估。 |
| 只定会改结构的关键选择 | 有：MVU / 美化由用户决定；开场数量和切入点、玩家身份都在「确定内容」里 | `create-card/SKILL.md:16,18` | 不搬 | 已有。活动规模、单 / 多核心、开场策略、代写限制分别在 A 类 worldbuilding-design、B 类 lorebook-and-prompts、A 类 opening-strategies、A 类 player-profile-and-agency 里。 |
| 内容地图（人物、场所、规则、支线、开场一览） | 部分有：create-card 的信息摘要就是简版内容地图 | `create-card/SKILL.md:18` | 不搬 | 多人物卡真需要时，lorebook-and-prompts 的人物分条和 dsh 的「资料索引」条目（`worldbook-entries.md:24`）已能承担。 |
| 状态地图、CoT 地图、依赖台账 | 状态归 card-to-mvu；CoT 另评；依赖由宿主接管 | `card-to-mvu/SKILL.md:12-23`；`domain/tavern-helper-scripts.js:21-25` | 不搬 | 见各自评估。 |
| 先世界书后变量；先定顶层变量块再拆子字段 | — | — | 不在本稿处理 | 归 variable-systems（B 类，已在 review）。 |
| CoT 放哪 | — | — | 不在本稿处理 | 归 cot-design-and-authoring。 |
| 搭建顺序（init / unpack / export） | 有自己的流程 | `create-card/SKILL.md:24-32`（创建 → 世界书 → MVU → 美化 → 校验 → 报告） | 不搬 | `tw_card.py` 那套在 dsh 不存在。 |
| 交接时写清目标、输入、输出、验收 | 有类似：内置 Skill 之间互相指路（如 create-card 选 MVU 时加载 card-to-mvu） | `create-card/SKILL.md:10,28`；`card-to-mvu/SKILL.md:14` | 不搬 | tavern-card-builder（dsh 版） 只需在 SKILL.md 写「保存、校验、MVU 交给哪个内置 Skill」，仓库 `AGENTS.md` 已定这个分工。 |
| 作者认可创作 ≠ 允许发布 | 部分有：原地更新卡、删卡都要用户单独同意 | `stage/references/card-convert.md:34,37` | 不搬 | 发布相关的如实原则已在 card-writing 评估里随「发布简介」搬了。 |

---

## 三、结论

**不搬（0 条）**。整卡流程 dsh 的 create-card 已经有自己的一套；原文各步骤里有价值的写法分别落在 A 类资料、variable-systems、cot-design-and-authoring、card-writing 的评估里，这里不重复计。将来写 `skills/tavern-card-builder/SKILL.md` 时，可以参考原文开头那句「小件直接写」和第 2 节「只定会改结构的选择」来组织入口。

---

## 四、验证结果

| 判断 | 怎么确认的 |
|---|---|
| create-card 先展示摘要再做 | 读 `create-card/SKILL.md` 全文（32 行），第 18 行 |
| 旧卡只读 + 复制 | 读 edit-card:12、card-to-mvu:12,16 |
| 资料索引条目 | 读 `worldbook-entries.md:24` |
| 原地更新 / 删卡要单独同意 | 读 `stage/references/card-convert.md:34-37` |
| 各项「不在本稿处理」的去处 | 对照仓库 `status.json` 的条目清单，variable-systems、cot-design-and-authoring 都在其中 |

本稿没有无法验证的条目。
