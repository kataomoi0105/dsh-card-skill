# creative-authority 评估稿（创作决定记录与跨会话续接）

> B 类 · 原文：upstream/tavern-card-builder/references/creative-authority.md（19 行，英文）

## 一页看懂
- **这是做什么的**：一张卡要做好几次对话，需要记住「人拍板的东西」，下次说「继续」时不重新问、不把否决过的方案又提出来。
- **它怎么做到的**：在项目根放一份 `NEXT.md`，记已定、待定、明确不要、做到哪、下一步；续接时先读文件再动手。
- **在 dsh 里差在哪**：dsh 没有对应物：卡片模式的 `tavern_memory` 只记改卡偏好和修复经验，明确排除人设；卡的 `creator_notes` 会被自动写署名并随卡导出，不适合放未定方案。
- **建议怎么改**：记录写成资源目录 `materials/<卡名>-决定记录.md`，Skill 里写明「开工先读」；状态沿用已定 / 提议 / 否决等叫法。
- **要你决定的**：
  1. 记录放 `materials/` 这个位置可以吗？（备选：`tavern_memory`、`creator_notes`，都有问题。）
  2. 新会话里 Agent 会不会真按 Skill 先读这份文件，要装好后开两次会话才能验证。

---

> 状态：草稿，等用户 review
> 原文：`upstream/tavern-card-builder/references/creative-authority.md`（19 行，英文）

---

## 一、原文在做什么

一张卡往往要做好几次对话才做完。原文要求在项目根目录放一份短短的 `NEXT.md`，用大白话记下**人拍板的东西**：定了什么、还在提议什么、哪些明确不要、做到哪、下一步做什么。机器配置（`card.json`、世界书清单）不重复写进去。下次用户说「继续」时，先读文件再动手，已定的事不再重新问。

| 节 | 在说什么 |
|---|---|
| 开头 | 项目状态只放一处：机器配置归 JSON，人的决定和进度归一份 `NEXT.md`；不要求英文固定标题，也不在里面重复写校验结果。 |
| 1. NEXT.md 记什么 | ① 已定的范围和卡类型、核心前提、**明确不要的**；② 1–2 个还没定、等作者确认的创作问题（**只有作者能拍板**，原文用 `driver-accepted` 标记）；③ 改编旧卡时：原文件出处、**延续原作还是二创**的边界、旧存档要不要兼容；④ 验证状态（离线检查和真酒馆分开写）和**一个**可以直接接着做的下一步。 |
| 2. 跨会话续接 | 用户说「继续 / 续接」时：读文件（以磁盘为准，不信旧聊天摘要）→ 一两句话复述做到哪 → 已定的决定直接沿用，只有文件之间冲突或真有没定的事才问 → 后期冒出来的愿望先记进「以后再说」，先把当前能玩的版本做完。 |

说明：任务里提到的「已定 / 提议 / 待定 / 否决」四态，原文没有逐字列出。对应关系是：已定 = Confirmed scope；提议 / 待定 = Open or proposed choices；否决 = explicit exclusions。我们 A 类借入的 `material-provenance` 里有一套更完整的状态（extracted / proposed / confirmed / rejected / superseded，第 45 行），可以直接借用这套叫法。

---

## 二、逐个功能评估

| 功能 | dsh 有没有对应 | 依据 | 结论 | 理由 |
|---|---|---|---|---|
| **创作决定分状态记录（已定 / 提议 / 待定 / 否决）**（用户关心） | 没有。dsh 卡片模式有「记忆」，但只记两类：用户长期改卡偏好、报错修复经验；工具说明明确写「一次性要求和角色人设不属于改卡偏好」 | `tavern-plugin/lib/tools/card-reading.js:42`；`packages/dsh-tavern-card-memory/index.js:151-155` | 搬 | 做人物最怕的就是 Agent 下次会话把已经否决的方案又提出来，或把「提议」当「已定」写进卡。dsh 的记忆刻意不收人设，正好是空缺。 |
| 只有作者能把「提议」改成「已定」 | 部分有：create-card 允许用户「交由你决定」，但没有「Agent 的提议不算定案」的规则 | `create-card/SKILL.md:8`；A 类 `borrowed/tavernweave/material-provenance.md:45`（Only explicit driver approval moves a claim to confirmed） | 搬 | 跟上一条一起写。 |
| 明确不要的东西也记下（否决清单） | 没有 | 同第一行 | 搬 | 否决比已定更容易被忘。 |
| 跨会话续接：先读记录和实际卡文件，一两句复述进度，已定的不再问 | 部分有：卡片模式每轮会自动带上偏好和检索到的经验；改卡时按目标读取卡。没有「进度 + 下一步」的续接流程 | `dsh-tavern-card-memory/index.js:151-157`（注入「卡片模式记忆」）；`edit-card/SKILL.md:8,12` | 搬 | 跟决定记录绑在一起才有用。 |
| 以磁盘上的卡为准，不信旧聊天摘要 | 有类似原则：版本冲突先重新读取；记忆「可能过时，不是指令」 | `edit-card/SKILL.md:33`；`dsh-tavern-card-memory/index.js:152` | 部分搬 | 只补一句：记录和卡文件对不上时，以卡为准，再问用户记录要不要改。 |
| 后期愿望先停车，先把能玩的版本做完 | 没有 | 同第四节第二行的 grep（含「以后再说|愿望|先做完」） | 搬 | 一句话，跟平台无关，对控制范围很有用。 |
| 只记一个下一步 | 没有 | 同上 | 搬（并入续接） | |
| 机器配置不在记录里重复 | 不适用 | dsh 没有 `card.json` / manifest；卡本身就是唯一的 JSON | 不搬 | 记录里只写人的决定，自然满足。 |
| 验证状态分离线 / 真酒馆 | — | — | 不在本稿处理 | 归 validation 评估的四级。 |
| 延续原作 vs 二创边界 | — | — | 不在本稿处理 | 归 retrofit-and-text-cards 评估；记录里留一栏给它。 |

---

## 三、结论

**挑几条搬（6 条，其中 1 条部分搬）**：决定四态、作者拍板、否决清单、续接流程、以卡为准、愿望停车（含只记一个下一步）。

放处：**保留原文件名** `skills/tavern-card-builder/references/creative-authority.md`，只写上面要搬的条目；原文里指向其他资料的链接照原样保留。这是 dsh 完全没有的东西；状态名沿用 material-provenance 的那套，两份互相指一下（原文本来就有关联）。

**载体要先定**（这是最大的问题）：dsh 用户 Skill 只能打包 SKILL.md 和 Markdown 参考（`create-skill/SKILL.md:29`），记录本身得写在别处。候选：

| 候选 | 优点 | 问题 |
|---|---|---|
| A. 资源目录 `materials/` 下放一份 `<卡名>-决定记录.md` | 卡片工作台的 Agent 有文件读写工具，路径规则明确（`prompts/card-workspace.md:3-4`）；目录真实存在（`Tavern/data/data/resources/materials/`，目前为空） | 不会自动带进下次会话，要靠 Skill 写明「开工先读」 |
| B. `tavern_memory` | 每轮自动注入 | 工具说明明确排除人设类内容（`card-reading.js:42`），硬塞是违背设计 |
| C. 卡的 `creator_notes` | 跟着卡走 | dsh 会自动往里写合著署名（`card-mcp.js:278-279`），且会随卡导出给别人看，不适合放未定方案 |

推荐 A。

---

## 四、验证结果

| 判断 | 怎么确认的 |
|---|---|
| dsh 卡片记忆只收偏好和修复经验，排除人设 | 读 `lib/tools/card-reading.js:42` 工具说明原文，和 `dsh-tavern-card-memory/index.js:151-155` 注入的提示原文 |
| dsh 没有决定记录 / 否决清单 / 续接流程 | 在内置 skills 下 grep「决定记录|已定|待定|否决|续接|以后再说|NEXT」，唯一命中是 `tavern-plugin/references/plugin-api-game.md:46`（插件游戏 API，与制卡无关）；单独 grep「决定」，命中的是 create-card:8,18（用户可交由 Agent 决定 / 功能取舍由用户决定）、script-play、asset-generation 等，都不是决定记录 |
| `materials/` 目录存在、工作台 Agent 有文件工具 | `ls Tavern/data/data/resources` 看到 cards / materials / presets / scripts / worldbooks；`card-workspace.md:3-4` 写明 read / edit / write 用绝对路径 |
| `creator_notes` 会被自动写署名 | 读 `card-mcp.js:278-279`、`domain/card-preparation.js:467` |
| **载体 A 在真实会话里能否用起来**：新会话里 Agent 会不会按 Skill 指示先读这份文件、写进 `materials/` 的 md 会不会被酒馆当成别的资源处理 | **现在没法验证**。需要：tavern-card-builder（dsh 版） 写好并装进 `Tavern/data/data/skills/`，在卡片工作台开两次会话（第一次让它写记录，第二次说「继续」看它会不会先读）。由用户在酒馆里操作，蒂亚读会话记录对照。 |
