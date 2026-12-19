# references/first-card-outline.md（从一句话想法到可编辑的世界书大纲）
> B 类 · 原文：upstream/worldbook-design-and-writing/references/first-card-outline.md（117 行，英文）

## 一页看懂
- **这是做什么的**：新卡刚起步时，在聊天里先画一张「一页树状图」大纲，让作者能直接加条、删条、换条，再动笔写条目。
- **它怎么做到的**：三个规模例子（小：街角花店；中：春物；大：斗罗），每个都画 Mermaid 流程图，变量卡先列「四条状态套件」，常驻条目标蓝、关键词条目标绿；剧情篇章标「EJS 按幕控制」；还给了 `outline.py` 脚本参数，以及四条结构原则（一实体一条、总览加档案、剧情分篇、先定世界结构再定变量路径）。
- **在 dsh 里差在哪**：「先给大纲再写」「规模分小中大」「一实体一条、总览与档案有意重叠」「先定世界再定变量」都成立。不成立的：四条状态套件、`outline.py`、蓝绿灯标注、`text` / `mvu_zod` 项目类型、`@D2/@D1/@D0` 深度。
- **建议怎么改**：保留三个例子的树状结构，节点标注改成「常驻 / 关键词」；变量卡那一块改成 `<initvar>`（开场末尾）+ `[mvu_update]变量更新规则`（只给后台），不再列「变量列表 / 变量输出格式」；删 `outline.py`，只留「聊天里画文字树」；大卡加一条常驻「资料索引」；标题改成「类别·名称」。
- **要你决定的**：
  1. 大纲里要不要保留 Mermaid 图？dsh 聊天里能不能渲染 Mermaid 我没验证，建议只用缩进文字树。
  2. 小卡（花店）示例带变量，是否改成不带变量的纯文字卡当第一个例子？建议改，符合「先玩再加系统」。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 变量状态套件 | `[InitVar]`（默认禁用）+ `变量列表` + 两条 `[mvu_update]` | 开场末尾 `<initvar>` JSON（根上 `"$meta":{"strictSet":true}`），可选 `[initvar]` 条目；`[mvu_update]` 条目只给后台；无「变量列表」「输出格式」条目 | 树里只列 `[mvu_update]` 规则一条，初始变量写进开场；具体写法交内置 card-to-mvu | _dsh-facts「MVU」；`worldbook-mvu-entry.js:9` |
| 前台看变量 | `变量列表` 用宏把 `stat_data` 投影给模型 | 前台只收 `<variable_directory>`（路径+类型，无值），要值自己调 `tavern_read_variables` | 要每轮带值：常驻 + EJS 条目 | `session-variable-directory.js:13`（见 _dsh-facts） |
| 蓝灯 / 绿灯标注 | 颜色标注 | 常驻 / 关键词触发（非常驻靠自动注入最多 5 条 + `query_lorebook`） | 换词；非常驻条目标题要可被搜索 | `worldbook-entries.md:9-11` |
| 剧情篇章 EJS 控制 | 外层常驻 + 内层 EJS 读幕 | 同可行：常驻 + EJS | 保留；但不是必需，先不要 | _dsh-facts「世界书」 |
| `outline.py` | 脚本出图 | 无 | 删，用文字树 | 原文第 15、37 行 |
| 项目类型 text / mvu_zod | 打包字段 | dsh 没有 Zod；MVU 原生 | 删这套说法 | _dsh-facts「MVU」（不用 Zod schema.js） |
| 位置 `@D2/@D1/@D0` | 状态条目深度 | 通道 auto / prefix / tail；深度锚点没完整实现 | 删 | `worldbook-channel.js:1-8`；lorebook-and-prompts 研究稿 |
| 小 / 中 / 大规模与四条原则 | 先让用户选 | 想法平台无关 | 保留；原则 4 的「先定世界再定变量」与用户「先玩再加系统」一致 | 记忆：怡湾卡偏好 |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 里 `[initvar]` 与 `<initvar>` 谁为主？ | `<initvar>` 在开场末尾为主，`[initvar]` 条目是兜底 | _dsh-facts「MVU」 |
| 聊天里能不能渲染 Mermaid？ | 未验证。需要在 dsh 聊天窗口发一段 mermaid 代码块看是否出图，只能用户或我开游戏窗口试；所以建议默认用文字树，不依赖它 | 没有现成代码依据；文字树无此风险 |
| 内置 create-card 是否已有「先出大纲」步骤？ | 内置只有「设定较多时才建世界书」，没有大纲步骤 | lorebook-and-prompts 研究稿 `create-card/SKILL.md:16、26` |
| 小/中/大三个例子是否适合当 dsh 默认？ | 取决于用户口味，非事实问题 | 见「要你决定的」2 |
