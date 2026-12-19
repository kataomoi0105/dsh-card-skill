# assets/templates/worldbook-design.md（世界书设计工作表）
> B 类 · 原文：upstream/tavern-card-builder/assets/templates/worldbook-design.md（124 行，英文）

## 一页看懂
- **这是做什么的**：设计世界书时的工作表：先定规模（小 / 中 / 大），再画「内容地图」（每条管什么），逐条写正文和配置，最后列检查用例。它不是可导入的 JSON。
- **它怎么做到的**：范围与已有来源 → 规模决定 → 内容地图 → 「谁知道多少」认知表 → 每条的正文与配置（启用、常驻 / 关键词、扫描深度 2、双向关递归、位置与顺序、概率 / sticky / cooldown）→ 收件人表（前台 / 后台）→ 世界到状态的交接表 → 检查与交接。
- **在 dsh 里差在哪**：内容地图、认知表、规模决定、检查用例都跟平台无关，可直接用。「配置」一整块是 ST 的世界书字段：蓝 / 绿灯、`scan_depth`、递归、`D0` 深度、sticky、cooldown、delay、groups。dsh 里这些要么没有一一对应（用 `channel`：auto / prefix / tail），要么由宿主定死（扫描深度默认 2、递归默认关）。收件人表在 dsh 里变成「`[mvu_update]` 只给后台、`[mvu_code]` 都不收、其余常驻两边都收」。
- **建议怎么改**：保留内容地图、认知表、检查用例；「配置」块缩成 dsh 的几项（标题「类别·名称」、是否常驻、关键词、是否动态条目 / 是否含 EJS、收件人前缀）；删规模「小 / 中 / 大」里关于蓝绿灯加载计划的部分；整张压到 80 行内。
- **要你决定的**：
  1. 「规模决定」那一步（小 / 中 / 大，先问玩家）要不要保留？它是个好习惯，但会多问一轮；建议保留，但只在世界设定较多时问。
  2. 原文第 70、80 行指向 `lorebook-and-prompts.md` 的「新卡起始布局与排序示例」，快照里的原文没有这一节；dsh 版不需要，直接删，可以吗？

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 规模决定 | 小 / 中 / 大，向玩家解释后选 | 无对应；`create-card` 只说「设定较多时才建世界书」 | 可保留，当作方法 | `create-card/SKILL.md:16` |
| 内容地图 | 每条的职责、依赖、正文来源 | 条目标题「类别·名称」；资料多时加常驻「资料索引」条目 | 加一行「标题 / 是否常驻」 | `create-card/references/worldbook-entries.md`（写法一、七） |
| 认知差异表 | 谁知道多少、哪里理解错 | 同样适用，写进人物或规则条目正文 | 照用 | 见 lorebook-and-prompts 稿 |
| 启用状态 | `enabled` | 条目是否启用 | 对应 | `worldbook-entries.md:30`（回查时两本书都要在当前对话中启用） |
| 蓝灯 / 绿灯 | constant / keyword | 常驻（`constant`）纯文字条目每轮发；非常驻靠 `query_lorebook` 自查或关键词注入（最多 5 条） | 术语换掉 | _dsh-facts「世界书」 |
| 扫描深度 2、双向关递归 | 作者逐条写明 | 宿主默认：深度 2、递归关；开场白不参与扫描 | 不用逐条写 | `worldbook-activation.js:30-38,185-200`（见 lorebook-and-prompts 稿验证 4、5） |
| 位置、顺序、深度、角色 | position / order / depth | `channel`（auto / prefix / tail）；order 排同组先后；`position=4` 不完整实现 | 没有一一对应 | `worldbook-channel.js`、`worldbook-prompt-order.js`、`worldbook-placement.js`（同上） |
| 概率 / sticky / cooldown / delay / groups | 默认不用 | dsh 没有对应项（见 _dsh-facts：sticky/cooldown 没有一一对应） | 整行删 | _dsh-facts「世界书」 |
| 收件人 | 同代 / 额外更新模型 | 常驻条目前后台都收；`[mvu_update]` 只后台；`[mvu_code]` 不进提示词；前缀要在标题最前 | 换成三类前缀 | `worldbook-mvu-entry.js`（见 lorebook-and-prompts 稿验证 1） |
| 世界到状态交接 | 条目条件读取状态路径 | 常驻 + EJS：`getvar('stat_data.路径')`；缺值写明默认 | 照用，换写法 | _dsh-facts「MVU」 |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 条目有没有 sticky / cooldown | 没有一一对应；自动注入的「冷却」是宿主内部机制（注入过的条目留在历史里，压缩、回退、内容变了才解除），作者不可设置 | `worldbook-auto-injection.js`（见 lorebook-and-prompts 稿验证 6） |
| 这张表在 dsh 里谁来填 | 卡片工作台的 Agent 用 `tavern_lorebook` 写条目；工作表是 Agent 的思考辅助，不落盘 | `create-card/SKILL.md:27` |
| 工作表写成 Skill 里的 Markdown 模板，Agent 会不会真照着填 | 现在没法验证。需要 Skill 装好后，让它为一张 3 人以上的卡设计世界书，看它有没有先出内容地图再写条目。由用户操作，蒂亚读会话记录 | 需要已装好的 Skill + 一次真实会话 |
