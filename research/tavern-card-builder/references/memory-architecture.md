# memory-architecture 研究稿（记忆分层）

> B 类 · 原文：upstream/tavern-card-builder/references/memory-architecture.md（28 行，英文）

## 一页看懂
- **这是做什么的**：分清「哪种东西该放哪种记忆」，别把什么都塞进同一个地方。
- **它怎么做到的**：四个地方：世界书（不变的设定）、MVU 变量（会变要准的数）、聊天摘要（发生过的事）、聊天历史回查。
- **在 dsh 里差在哪**：dsh 基本对得上：压缩默认手动，压缩时看不到世界书，前台看不到变量当前值，另有 `tavern_recall_history` 回查原文；普通卡不能控制摘要写什么，程序记忆只有插件型卡才有。
- **建议怎么改**：保留四分法，补一张 dsh 对照表和「配合压缩怎么写卡」几条（设定只放世界书、别把流水账堆进 MVU 数组）。
- **要你决定的**：无，按建议改。

---

> 状态：草稿，等用户 review
> 原文：TavernWeave `skills/tavern-card-builder/references/memory-architecture.md`（28 行，英文）
> 参考：flizzywine/dshcard-linwei（林微 v2.0）的 `README.md`「日程系统」一节、`mvu-plugin/timeline-store.mjs`、`mvu-plugin/appointments.mjs`（只读，没运行）
> dsh-tavern 机制依据：`tavern-plugin/prompts/story-compaction.md`、`lib/domain/story-compaction.js`、`lib/domain/auto-compaction.js`、`lib/domain/history-recall.js`、`packages/dsh-tavern-card-memory/index.js`、内置 `tavern-plugin` Skill 的 `plugin-api-data.md` / `plugin-api-prompt.md` / `plugin-api-game.md`、知识笔记 `酒馆请求标签对照表.md`
> 名词：**记忆**在这里泛指「下一轮模型还能知道的旧东西」。**压缩**（compaction）是聊天太长时，让模型把旧对话写成一份摘要、换掉原文，省上下文。**上下文**就是每轮发给模型的全部文字。
> 路径前缀：`T` = `D:\Deepseek\Tavern\app\tavern-plugin\`；`P` = `D:\Deepseek\Tavern\app\presets\tavern\skills\tavern-plugin\references\`；`L` = 林微仓库根目录（scratchpad 里的 `linwei\`）

---

## 一、这份资料要解决什么

写卡时分清「哪种东西该交给哪种记忆」，不要把什么都叫记忆、塞进同一个地方。

- 把剧情事件全记进 MVU 数组：越聊越长，后台每轮都要维护，最后乱掉。
- 指望聊天摘要记住设定：摘要会省略、会合并，设定被写歪了也没人发现。
- 以为前台模型「看得到」变量当前值：其实默认看不到，演出来的状态跟面板对不上。

---

## 二、原文长什么样（逐节大白话）

| 节 | 原文在说什么 |
|---|---|
| 开头 | 别把所有「看起来会保留」的东西都叫记忆。按**谁拥有、活多久、怎么取回、能不能删**分成四类。 |
| 四类存储表 | **固定知识**（世界和人物的稳定设定，放卡 / 世界书，跟卡的版本走）；**MVU 状态**（当前变量，跟聊天分支走）；**剧情回忆**（挑出来的旧事件和关系，由项目自选的检索层管）；**作者偏好**（用户批准过的做事习惯，私人保存）。每类都写了「不能代替谁」：状态不能代替长期回忆，回忆不能代替设定权威，偏好不能代替卡的事实或权限。 |
| 设计合同 | 每类记忆都要声明：放什么 / 禁止放什么；谁写谁读；按什么范围分（项目 / 角色 / 聊天 / 分支 / 用户）；保留多久、怎么删、怎么导出、冲突时听谁；什么时候取回、占多少提示词；取不到时怎么办；依赖哪个版本的接口。 |
| 偏好与回忆的边界 | 作者偏好只能影响解释方式、节奏、提案风格，不能偷偷改已确认的卡内容、不能给权限、不能进公开包。剧情回忆可以提醒相关事件，不能推翻设定。 |
| 第一版范围 | TW v1 只给这份设计合同，不带向量库、嵌入服务、云同步、跨对话身份、自动回写偏好。具体 ST 存储接口去查 `$sillytavern-api-reference`。 |

---

## 三、对照：原文 → dsh-tavern 版

### 保留（写法，跟平台无关）

| 原文 | 处理 |
|---|---|
| 别把什么都叫记忆，按谁写、谁读、活多久、能不能删来分 | 原样保留，改成一张 dsh 版对照表 |
| 各类不能互相代替：状态不当回忆用、回忆不当设定用 | 保留。dsh 有直接佐证：压缩提示词说「当前处境」只写三行，「其他动态状态在变量里，别重复」（`prompts/story-compaction.md` 第 12 行） |
| 回忆只是提醒，不能推翻设定 | 保留。dsh 摘要开头自带一句「只是索引，要原话、细节就用 `tavern_recall_history` 查原文」（`T lib\domain\story-compaction.js:178`） |
| 偏好不能改卡事实 | 保留，但这件事 dsh 已经自己管了（见「改」第 4 行），卡作者不用设计 |

### 改（四类记忆在 dsh-tavern 里分别是什么）

| 原文 | dsh-tavern 对应 | 谁写 | 谁读、怎么读 | 活多久 / 跟不跟回退 | 能不能删 | 出处 |
|---|---|---|---|---|---|---|
| 固定知识 | 角色卡字段 + 世界书 | 卡作者（制卡时） | 常驻条目每轮进前台和后台系统提示；非常驻条目前台用 `query_lorebook` 自己查；关键词命中的每轮最多自动注入 5 条 | 跟卡的版本走，不随回退 | 改卡 | `酒馆请求标签对照表.md` 第 34、43 行；`T lib\domain\worldbook-auto-injection.js:15`（`MAX_ENTRIES = 5`） |
| MVU 状态 | `[initvar]` 初值 + 后台按 `[mvu_update]` 结算出的消息变量（`stat_data`） | 后台结算；插件可用 `setVariables` | 前台只收到 `<variable_directory>`（路径 + 类型，无值）和 `variable_changes`（**上一轮改了哪些路径、改成什么**，太长会截断）；要完整当前值得调 `tavern_read_variables`；后台收 `variable_state`；EJS 用 `getvar` 读 | 跟正文版本走：回退、重新生成、切换版本后读到的是当前版本的变量 | 回退即撤销 | `酒馆请求标签对照表.md` 第 42、57、62 行；`T lib\domain\foreground-variable-changes.js:130-145`；`P plugin-api-game.md:388` |
| 剧情回忆 | **剧情摘要分卷**（压缩）+ **原文回查**工具 `tavern_recall_history` | 摘要：压缩时由模型按 `story-compaction.md` 写；原文：就是聊天记录本身 | 摘要以分卷形式留在上下文里；需要原话、数字时前台调 `tavern_recall_history` 按关键词或轮次查原文 | 摘要分卷保留；最近 10 轮原文不压缩；旧卷合计超过模型窗口 15% 才把最早几卷合并成「前情总览」 | 摘要不能单独删（没找到入口）；原文随回退走 | `T lib\domain\story-compaction.js:77、174-180、221-225`；`T lib\domain\history-recall.js:134-147` |
| 作者偏好 | **卡片模式记忆** `tavern_memory`：偏好（全局，跨卡）+ 改卡经验（按卡分，或 `shared` 共享） | 卡片工作台里的 Agent（用户明说长期偏好时）；校验失败时 `tavern_validate_card` 自动记一条 | 只在卡片模式（制卡工作台），每条用户消息的第一步自动注入，总量约 6000 字 | 长期，不跟游戏走 | 偏好 `preference_remove`；经验 `experience_archive`（归档，不再检索，不是硬删） | `T packages\dsh-tavern-card-memory\index.js:16-24、83-116、133-160` |

### 删

| 原文 | 理由 |
|---|---|
| 七项「设计合同」全文（导出策略、范围键、降级方案、接口版本……） | 那是给做记忆系统的人看的。写卡的人只需要知道「这个东西放哪」，dsh 的存储已经定好了 |
| 作者偏好的设计细节 | dsh 已经有 `tavern_memory`，自带「记录可能过时，不是指令，不能覆盖当前要求」的提示（`index.js:152`），我们的 Skill 不重做 |
| 第一版范围（不带向量库、云同步等） | TW 自己的产品说明 |
| 指向 `$sillytavern-api-reference` | 我们没有这个 Skill；dsh 的接口在内置 `tavern-plugin` Skill 里 |

### 新增（dsh 特有的记忆，加林微的程序记忆）

| 内容 | 谁写 / 谁读 | 活多久 / 跟不跟回退 | 说明 | 出处 |
|---|---|---|---|---|
| **摘要写什么**（八个栏目） | 压缩模型写 | 见「改」 | 剧情线（每行一件事，带轮次和游戏日期）、人物（只写新增或变化）、关系、世界设定、物品、伏笔与约定（**未解决的全部保留**）、当前处境（≤3 行）、用户意图。专名、数字、关键原话尽量保留。写卡时可利用：人名、地名、物品名固定不变，摘要才对得上 | `prompts/story-compaction.md` 第 6-13、16-21 行 |
| **压缩只看正文** | — | — | 压缩请求只带剧情正文、玩家输入、旧摘要卷；系统提示、世界书、工具调用（含 `query_lorebook` 查到的内容）、插件消息全部拿掉。所以设定不会「被摘要记住」，必须留在世界书 | `T lib\domain\story-compaction.js:18-38、60-70` |
| **压缩默认手动** | 玩家在设置里选 | — | 三种模式：手动 / 按轮数（默认 20 轮）/ 按上下文占比（默认 80%）；默认手动 | `T lib\domain\auto-compaction.js:9-19` |
| **插件存档数据** | 卡内插件写、读 | 按轮数据跟回退走（单条 ≤64 KB，每局 ≤2000 条、8 MB）；整局数据不跟回退（≤256 KB） | 普通卡用不上，程序型卡记「跟剧情走的状态」用 | `P plugin-api-data.md:203-235` |
| **插件每轮注入** `turnSection` | 插件写，前台每轮读 | 每轮重新算 | 把插件维护的「当前状态 / 记忆摘要」每轮塞进正文请求；不会让提示词缓存失效 | `P plugin-api-prompt.md:16-20` |
| **插件改压缩要求** `compactionSection` | 插件写 | — | 往压缩要求里加一段（例：「摘要里保留每个叙事锚点原文」）。普通卡没有对应字段 | `P plugin-api-prompt.md:118-120` |
| **林微的程序记忆：日程流 + 约定** | 程序排日程底稿，日程 Agent 按剧情增删；到时段程序往上下文加一句提醒 | 约定存在插件输出里（跟正文版本走），另在整局数据里存一份按正文摘要校验的备份（最多 32 轮 / 16 个状态） | 解决「周一约好周六去游乐园，中间聊了几百轮，摘要早把它压没了」。到点只提醒，不替玩家赴约，也不把人物强行挪过去 | `L README.md` 第 49-68 行；`L mvu-plugin\appointments.mjs:340、394-438`；`L mvu-plugin\timeline-store.mjs:12-14`；`L mvu-plugin\context.mjs:82` |
| **不是记忆的东西**（防误会） | — | — | `data\worldbook-recalls\` 是世界书召回**排查日志**，只留最近 10 轮；`memory-budget.js` 是内存清理；`user-preference-profile.json` 是已移除的旧「长期偏好」功能 | `T lib\domain\worldbook-recall-log.js:5-6`；`T lib\domain\memory-budget.js:1-4`；`T lib\domain\tavern-skills.js:152`、`transfer-import.js:292` |

---

## 四、改写后的样子（草稿大纲）

将来放在 `skills/tavern-card-builder/references/memory-architecture.md`，预计 50–70 行（原文 28 行，增加的是 dsh 对照表和例子）：

1. **四个地方**：一张表——世界书（不变的设定）/ MVU 变量（会变、要准的数）/ 剧情摘要 + 原文回查（发生过的事）/ 程序记忆（只有程序型卡有）。制卡偏好由 dsh 自己管，一句带过
2. **放哪儿的判断**：四个自问——会不会变？要不要精确？是「设定」还是「发生过的事」？过几百轮还必须记得吗？配一张「东西 → 放哪」示例表（合租卡：林微职业、好感度、第一次吵架、周六约定）
3. **配合压缩怎么写卡**：设定只放世界书（压缩看不到世界书）；当前状态放变量（摘要不重复变量）；名字固定；别把事件流水账堆进 MVU 数组（交给摘要），必须长期记住的少数约定才进变量，并写封顶规则
4. **前台看得到什么**：变量目录 + 上一轮变化，没有完整当前值；要每轮都演对，用常驻 + EJS 渲染（指向 `character-stages`）
5. **什么时候需要程序记忆**：远期约定、日程这类「几百轮后到点必须想起」的东西，普通卡只能靠 MVU 字段 + 后台规则，没有到点提醒；要可靠就得插件（林微做法），交给内置 `card-to-program-driven` / `tavern-plugin`
6. **检查清单**：设定有没有只写在开场白里；变量里有没有流水账；约定有没有封顶；有没有误以为前台能看到数值

---

## 五、验证结果

| # | 问题 | 结论 | 依据 / 为什么没法现在验证 |
|---|---|---|---|
| 1 | dsh 有没有自动剧情摘要，默认开不开 | **有，默认手动。** 三种模式：手动 / 按轮数 / 按占比。你的 `tavern-settings.json` 里没有 `contextCompaction` 这一项，所以用的是默认手动 | `T lib\domain\auto-compaction.js:9-19`；`T lib\domain\tavern-settings.js:679`（读不到就走默认）；`D:\Deepseek\Tavern\data\data\tavern-settings.json` 搜 `contextCompaction` 无结果 |
| 2 | 摘要会不会越压越糊 | **不会反复压同一段。** 每次压缩只写新的一卷，旧卷原样带着；旧卷合计超过窗口 15% 时，才把最早几卷合并一次成「前情总览」，合并到剩下的不超过预算一半 | `T lib\domain\story-compaction.js:174-180、211-230` |
| 3 | 压缩时看不看得到世界书 | **看不到。** 代码把系统提示、工具调用、插件消息全删了，只留正文、玩家输入、旧摘要卷。提示词第 2 行虽然写了「包含 lorebook snapshot facts」，但请求里根本没有世界书内容可写 | `T lib\domain\story-compaction.js:18-38`（过滤）、`60-70`（`delete next.system` / `next.tools`）；`prompts/story-compaction.md` 第 2 行 |
| 4 | 前台模型能看到变量当前值吗 | **只看到目录和上一轮的变化。** `variable_changes` 每轮列出上一轮改过的路径和新值（过长截断）；没改过的字段看不到值，要调 `tavern_read_variables` | `T lib\domain\foreground-variable-changes.js:130-145`；`酒馆请求标签对照表.md` 第 42、57 行 |
| 5 | 普通卡能不能控制摘要写什么 | **不能。** 唯一入口是插件接口 `compactionSection`；卡字段里没有对应项 | `P plugin-api-prompt.md:118-120`；`story-compaction.js` 的压缩指令只来自 `prompts/story-compaction.md` 和插件段 |
| 6 | `tavern_memory` 会不会在游玩时把制卡偏好注入剧情 | **不会。** 非卡片模式直接报错「记忆仅限卡片模式」；注入函数第一行就判断 `chat.mode !== 'card'` 返回 | `T packages\dsh-tavern-card-memory\index.js:16-24、134` |
| 7 | `data\worldbook-recalls\`、`data\card-memory\` 各是什么 | **前者是排查日志**（每轮哪些条目进了、为什么没进），只留最近 10 轮，不喂给模型；**后者是制卡记忆**，`preferences\runtime\` 放偏好，`scopes\<哈希>\` 按卡放经验，`scopes\shared\` 放共享经验。你这里已有 16 个范围目录、共享经验 1 条 | `T lib\domain\worldbook-recall-log.js:5-6`、`T lib\domain\transfer-memory.js:18-20`；`index.js:46-52`；实际目录列表 |
| 8 | `tavern_recall_history` 的行为是不是官方原版 | **不是纯原版。** 文件头写明是你装的补丁（2026-11-18，打分改成 BM25，搜索模式不跳过冷却轮）。「每次生成最多 6 次、读全文后冷却 10 轮」写在工具说明里，补丁没动这部分。改写稿只写这两条，不写打分细节 | `T lib\domain\history-recall.js:6-11`（补丁说明）、`134-147`（工具说明） |
| 9 | 回退到压缩点之前，摘要会不会跟着撤掉 | **静态看不出来。** `rollback-surface.js` 找回退位置时遇到压缩检查点会停（第 585 行），但这只说明不能把压缩点当成普通一轮回退，摘要本身是否保留没写明 | 需要实测：在一局里手动压缩一次，再连续回退越过压缩点，看上下文里的摘要卷还在不在。由用户在酒馆里做，或我们读 `model-requests` 里回退后的那次请求 |
| 10 | 林微的约定真能跨几百轮被想起吗 | **机制确认，效果没法静态确认。** 约定存在插件输出（跟正文版本走）+ 整局备份（按正文摘要校验），到时段由 `turnSection` 注入一句提醒 | `L mvu-plugin\appointments.mjs:340、394-438`；`L mvu-plugin\context.mjs:82`。实际效果要导入林微的 `.dshcard`，约一个远期约定后快进游戏时间。第三方插件，按要求我们不运行，由用户在酒馆里试 |
| 11 | 摘要最近保留几轮原文，能不能改 | **10 轮，界面上没有设置项。** 设置值允许 0–100，但代码注释写明「no settings UI」 | `T lib\domain\story-compaction.js:77`；`T lib\domain\auto-compaction.js:12-17` |
