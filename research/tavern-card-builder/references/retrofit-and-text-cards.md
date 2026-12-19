# retrofit-and-text-cards 评估稿（改旧卡与纯文字状态）

> B 类 · 原文：upstream/tavern-card-builder/references/retrofit-and-text-cards.md（49 行，英文）

## 一页看懂
- **这是做什么的**：改别人（或自己以前）做的卡时不把它改坏：先只读检查，先问清是延续原作还是二创，再动手。
- **它怎么做到的**：用 `tw_card.py inspect/unpack` 看结构，原文件留底，在副本上先做一个小改动，新局和旧存档分开测；不装脚本的卡用「文字状态块」记状态。
- **在 dsh 里差在哪**：dsh 的只读检查有 `tavern_read_card`、`tavern_mvu_overview`，复制有 `tavern_copy_card`；但没有「延续 vs 二创」这个问题（内置 Skill 里搜不到）；`edit-card` 局部修改不自动复制。
- **建议怎么改**：搬「延续 vs 二创先问清、列锚点」「二创先用 `tavern_copy_card` 建副本」「对照口吻和开场前提」「文字状态块的写法」；`tw_card.py` 那些步骤删掉。
- **要你决定的**：
  1. 每次改旧卡都先问一句「延续还是二创」，可以吗？
  2. 确定二创且要大改人物时，要求先建副本，可以吗？

---

> 状态：草稿，等用户 review
> 原文：`upstream/tavern-card-builder/references/retrofit-and-text-cards.md`（49 行，英文）

---

## 一、原文在做什么

拿到一张别人做的（或自己以前做的）卡要改时，怎么不把它改坏：先只看不动，搞清楚它有什么；问清楚这次是**延续原作**（照原样补完、修问题）还是**二创改编**（拿它当底子改成自己的版本）；原文件留着当退路，在副本上先做一个小改动；新开局和旧存档分开测。另外讲了不想装脚本的纯文字卡怎么用「文字状态块」记简单状态。

| 节 | 在说什么 |
|---|---|
| 1. 改前只读检查 | 先看清：经典字段 vs 世界书、各个开场、有没有文字状态块或 MVU、正则、脚本、内嵌界面、远程加载。原来能用的结构（人物配色、阶段控制）没人要求就别动。人物演歪先跑「人物演歪诊断」，别把「没送到模型」误判成「档案写得差」。 |
| 2. 最小 MVU 补加 | 给旧卡加状态时只加新玩法要的字段，初值、更新规则、显示一起配好；静态设定留在世界书。 |
| 3. 纯文字状态块 | 不装脚本的卡，让模型每轮在正文后附一小段状态：固定开始 / 结束标记、哪些行必填哪些选填、每轮怎么延续和压缩、用展示正则把原始标记藏起来。 |
| 4. 改完对照 | 改前改后比六样：人物口吻、开场前提、世界书触发、长度、依赖、导出往返是否保真。 |
| 5. 旧卡流程：延续 vs 二创 | ① 只读看一遍，总结人物、前提、开场、界面、世界书、依赖；② 问清延续还是二创：什么必须不动、先改什么、旧存档要不要兼容；③ 拆到另一个工作目录，原文件不动当退路；④ 先做一个小改动，说明影响（只影响新局，还是旧存档也变）；⑤ 新局和旧存档副本分开测，过了再替换作者日常用的那张。客户端偏好别写进卡里。 |

---

## 二、逐个功能评估

| 功能 | dsh 有没有对应 | 依据 | 结论 | 理由 |
|---|---|---|---|---|
| **延续原作 vs 二创改编：先问清范围**（用户关心） | 没有。dsh 内置 skills 里「原作」只出现在配音（找原作角色的声音），没有「改编范围」这个问题 | grep 结果见第四节；`stage/references/voice-start.md:28-40` | 搬 | 改人物最大的分歧就在这里：延续时人设事实、口吻、关系都是锚点，只补缺口、修演歪；二创时可以改，但要先列出「哪些是锚点不动、哪些允许改」。不先问清，Agent 要么畏手畏脚，要么把原角色改成另一个人。同样适用于根据原著（小说、动漫）做同人卡。 |
| 二创时先复制一份，原卡不动 | 部分有：转 MVU 时默认先 `tavern_copy_card`；普通局部修改（edit-card）不复制；同作品出新版时原地更新可撤回 | `card-to-mvu/SKILL.md:16`；`edit-card/SKILL.md:8`；`stage/references/card-convert.md:34` | 部分搬 | 只加一句：确定是二创、且要大改人物时，先用 `tavern_copy_card` 建副本。工具已有，只是 edit-card 没要求。 |
| 改前改后对照人物口吻、开场前提 | 部分有：精修「设定事实一律不改」；edit-card「保留未涉及内容」。没有改完对照口吻的步骤 | `polish-card/SKILL.md:46`；`edit-card/SKILL.md:8` | 部分搬 | 六样里只搬跟人物有关的两样（口吻、开场前提）。其余四样（世界书触发、长度、依赖、导出往返）是平台机制。 |
| 纯文字状态块：必填 / 选填行、每轮怎么延续 | 部分有：dsh 有不用 MVU 时的状态栏做法（模型输出标签 → 展示正则换成 HTML → promptOnly 正则清掉历史里的旧状态块），但没讲状态块里写什么、怎么逐轮延续 | `create-card/SKILL.md:29`；`card-to-mvu/references/mvu-format.md:42-48`（两条正则的写法） | 部分搬 | 显示机制归内置；「哪些行必填、每轮照抄还是重写」是写法，可以并入变量资料。 |
| 改前只读检查各个部件 | 有 | `edit-card/SKILL.md:12`（`tavern_read_card` search 一次搜字段、开场、世界书、正则、脚本）；`card-to-mvu/SKILL.md:12`（`tavern_mvu_overview`）；`card-to-program-driven/references/audit-and-architecture.md:3-9`（`tavern_audit_card`） | 不搬 | 内置已做。 |
| 原来能用的结构别动；演歪先诊断 | 有 | `edit-card/SKILL.md:8`；A 类 `borrowed/tavernweave/character-review-and-correction.md` | 不搬 | 已覆盖。 |
| 最小 MVU 补加 | 有 | `card-to-mvu/SKILL.md:12-23` | 不搬 | MVU 归内置。 |
| 先落一个小改动，说明影响新局还是旧存档 | 有 | `edit-card/SKILL.md:33`（保存不会自动更新进行中的游戏）；`debug-card/references/live-update.md:3`（「应用变化到当前游戏」） | 不搬 | 内置已讲清。 |
| 新局和旧存档分开测 | 有 | `stage/references/card-convert.md:41`；`debug-card/references/live-update.md:45` | 不搬 | 内置已讲清。 |
| 客户端偏好别写进卡 | 有 | `tavern-plugin/lib/card-scripts.js:3`（脚本静音是本机偏好，不进卡） | 不搬 | 平台已这样设计。 |

---

## 三、结论

**挑几条搬（4 条，其中 3 条部分搬）**：延续 vs 二创（重点）、二创先复制、口吻与开场前提对照、文字状态块写法。

放处：**保留原文件名** `skills/tavern-card-builder/references/retrofit-and-text-cards.md`，只写上面要搬的条目；原文里指向其他资料的链接照原样保留。

---

## 四、验证结果

| 判断 | 怎么确认的 |
|---|---|
| dsh 没有「延续 vs 二创」 | 在内置 skills 下 grep「二创|同人|原作|衍生|延续|改编|续作」：「原作」只命中 stage 配音参考（voice-start.md、voice-clone.md），「延续」只命中 live-update.md:45（数值延续）和 plugin-api-prompt.md:116，都不是改编范围 |
| 转 MVU 默认复制，edit-card 不复制 | 读 `card-to-mvu/SKILL.md:16` 和 `edit-card/SKILL.md` 全文 |
| 不用 MVU 的状态栏机制 | 读 `create-card/SKILL.md:29`、`mvu-format.md:40-48` |
| 只读检查工具 | 读 edit-card:12、card-to-mvu:12、audit-and-architecture.md:3-9 |
| 脚本静音不进卡 | 读 `card-scripts.js` 全文（75 行），第 3 行注释 |

本稿没有无法验证的条目。
