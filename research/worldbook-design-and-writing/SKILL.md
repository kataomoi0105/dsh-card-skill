# SKILL.md（世界书设计与写作 · 入口）
> B 类 · 原文：upstream/worldbook-design-and-writing/SKILL.md（53 行，英文）

## 一页看懂
- **这是做什么的**：单独设计、拆分、审查、写世界书的入口页。核心思路：先想清「模型在这个场景要做什么判断」，再选最简单的加载方式；一条一个主题，不做 token 预算。
- **它怎么做到的**：用 ST 的「蓝灯（常驻）/ 绿灯（关键词）」分档，扫描深度固定 2、递归两向关，变量卡先列「四条状态套件」（`[InitVar]`、`变量列表`、`[mvu_update]变量更新规则`、`[mvu_update]变量输出格式`），中大型卡跑 `outline.py` 出结构图，落盘用 `worldbook/<组>/*.md` + `manifest.json`，再交给 `consult-tavernweave-library`、`sillytavern-*` 等一堆别的 Skill 把关。
- **在 dsh 里差在哪**：「一条一个主题、先想判断再选加载」「写法契约」这些想法照样成立；但蓝绿灯、四条套件、`outline.py`、manifest、所有指向 `sillytavern-*` / `consult-tavernweave-library` 的链接在 dsh 里都不存在，所有权表里一半以上的「负责人」没有对应物。
- **建议怎么改**：保留工作流第 1、2 步和「按任务找文件」的骨架；蓝/绿改说「常驻 / 关键词触发」；变量卡一句改成 dsh 的 `<initvar>` + `[mvu_update]`，细节交给内置 `card-to-mvu`；`outline.py` 改成「在聊天里直接画文字树」；所有权表只留 dsh 里真有的（内置 create-card / edit-card / card-to-mvu / polish-card）；落盘交给 `tavern_lorebook`。
- **要你决定的**：
  1. 这个 Skill 要不要保留「独立改世界书」的入口，还是并进 `tavern-card-builder`？建议保留（原版就是分开的，结构照原版）。
  2. 所有权表里不存在的 Skill（`build-work-library` 等）直接删行，还是留着当「以后可能做」的占位？建议删。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 常驻 / 关键词 | 蓝灯 constant / 绿灯 keyword | 常驻纯文字条目每轮进系统提示；非常驻由前台 `query_lorebook` 查，关键词命中的静态条目最多自动注入 5 条 | 概念对得上，说法换掉；要补「标题写成类别·名称」让模型查得到 | `create-card/references/worldbook-entries.md:7-12`；见 _dsh-facts「世界书」 |
| 扫描深度 2、递归关 | 条目/整本里逐项设 | 读 `scan_depth`，默认 2；`recursive_scanning` 只有设为 true 才开，默认关 | 原文建议值正好是 dsh 默认，不用写进规则 | `worldbook-activation.js:30-36` |
| 开场白里的人物 | 扫描窗口含开场 | 扫关键词时**不扫开场白**（`greeting` 被过滤） | 开场就出场的人，第一轮靠常驻总览/档案，不能指望关键词 | `worldbook-activation.js:185-200` |
| 四条状态套件 | `[InitVar]` + `变量列表` + 两条 `[mvu_update]` | `<initvar>` 写在开场末尾（`[initvar]` 条目可兜底）+ `[mvu_update]` 条目（只给后台）；前台只收 `<variable_directory>`，没有「变量输出格式」条目 | 套件结构不同，别照搬四条；每轮要看当前值就用常驻 + EJS | 见 _dsh-facts「MVU」；`worldbook-mvu-entry.js:9` |
| 位置 / 排序 / sticky / cooldown | position、depth、order、粘性、冷却 | 通道 `auto` / `prefix` / `tail`；dsh 自带 10 轮冷却，不读 ST 的 sticky | 「保留已验证的 order」只对导入的旧卡有意义，新卡别谈 | `worldbook-channel.js:1-8`；`worldbook-activation.js:318` |
| 大纲脚本 | `python outline.py` | 无 | 删，改成「聊天里直接画文字树」（原文本来就有这条退路） | 原文 SKILL.md 第 22 行 |
| 落盘 | `worldbook/<组>/*.md` + `manifest.json` | `tavern_lorebook`（action: update，字段 comment/content/primaryKeys/enabled/constant/channel/order） | 删 manifest 说法 | 内置 `edit-card/SKILL.md:15、17`（引自 lorebook-and-prompts 研究稿） |
| 所有权表 | 指向 8 个别的 Skill | 内置只有 create-card / edit-card / card-to-mvu / polish-card / debug-card | 只留真有的，且重写「负责什么」 | 见 _dsh-facts「是什么」 |
| 与 tavern-card-builder 的分工 | 整卡 vs 单独世界书 | 同；`lorebook-and-prompts` 的 dsh 结论见 research/tavern-card-builder/references/lorebook-and-prompts.md | 两边重叠的「核心角色激活」只在一处写全，另一处链接过去 | 同上研究稿「保留」表 |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 默认 scan_depth 是 2、递归默认关？ | 是 | `worldbook-activation.js:33、35`（`integer(raw.scan_depth, 2)`、`recursive_scanning === true`） |
| 开场白是否参与关键词扫描？ | 否 | `worldbook-activation.js:198`「Greetings often contain setup menus…」过滤 greeting |
| `[mvu_update]` 前缀的识别位置 | 标题最前面（可带编号）才算 | `worldbook-mvu-entry.js:9` 正则 `^\s*(?:\d+[a-z]?[_\s.-]*)?\[mvu_update\]` |
| dsh 有没有 `变量输出格式` / `变量列表` 这类条目的对应？ | 没有。已在 card-to-mvu 全目录搜过「输出格式」「变量列表」，无结果 | `SK\card-to-mvu` 下 grep 空；前台改看 `<variable_directory>`（见 _dsh-facts「MVU」） |
