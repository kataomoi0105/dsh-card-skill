# SKILL.md（作品资料库：小说考据、联网文图与二创检索）
> B 类 · 原文：upstream/build-work-library/SKILL.md（41 行，中文）

## 一页看懂
- **这是做什么的**：做同人/二创卡时，把原作小说、网页、参考图整理成「可查、可回查原文」的资料，并分清哪些是原作设定、哪些是同人、剧透到哪一章为止。
- **它怎么做到的**：用一个 Python 脚本 `work_library.py` 管来源登记、引文校验、建索引、导出 SQLite，长篇按批次、记 token 用量、分派子代理；轻量情况（只核对两三个角色）直接查一手出处出一页核验摘要即可。
- **在 dsh 里差在哪**：目的完全成立，而且 dsh 已有自己的做法：内置 create-card 的「设定需要回查出处时」一节，用「主书 + 参考资料书」，主书事实旁写 `〔出处：资料·第一章·段02〕`，游玩时用 `query_lorebook` 回查。我们不需要 JSONL/SQLite/批次账本。工作台 Agent 有文件读写和 shell 工具，但脚本和 Python 是否可用没验证。
- **建议怎么改**：只保留方法层：第 1 节的「轻量 vs 长篇」分流，第 2 节的溯源标签、引文冻结、剧透阶段隔离；第 3 节整段（脚本命令）换成「落成参考资料书条目，按 create-card 的出处写法」，并指向内置 create-card 与我们的 tavern-card-builder。
- **要你决定的**：
  1. 长篇建库要不要保留「小样本先行 + 批次推进」的思路（只留文字原则，不留脚本）？我建议留一句「先小样本、实测再扩」，其余删。
  2. 引文冻结（摘录 + 偏移 + 哈希）在 dsh 做不到偏移和哈希，只能写「照抄原句并注明篇章段号」。你是否接受这个降级？

## ST 和 dsh 对照
| 功能 | ST / TW 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 存资料 | `records/*.md` + `index/records.jsonl` + SQLite | 参考资料书：静态条目，标题带篇章段号，正文注明出处，通常不勾常驻 | 换成世界书条目 | `SK\create-card\references\worldbook-entries.md:26-28` |
| 回查出处 | 脚本检索、引文校验 | 主书写 `〔出处：…〕`，游玩时 `query_lorebook {"action":"read","query":…}` | dsh 内置，不需要脚本 | 同上 |
| 离线检查引用 | `work_library.py` | 源码仓库里的 `node bin/check-worldbook-citations.mjs`，装好的版本里没有 | 不依赖 | 同上 :30-34 |
| 剧透阶段隔离 | 条目带 phase 字段 | 没有 phase 字段；用「按阶段分条」+ 标题写阶段；人物事件按阶段分条 | 靠写法 | 同上 :26 |
| 子代理分工、token 计量 | 批次账本、usage | dsh 没有对应机制 | 整段删 | 见 _dsh-facts（无相关工具） |
| 交接下游 | `$tavern-card-builder` / `$sillytavern-database-rolecards` / blueprint | 内置 create-card；我们的 tavern-card-builder | 换名字，database-rolecards 无对应删掉 | 见 _dsh-facts |
| 工作台脚本 | — | `card-workspace.md` 说「Shell tools start in the resource workspace」，所以有 shell；Python 是否装了没查 | 不依赖 | `TP\prompts\card-workspace.md:6` |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| 工作台 Agent 能读写资料目录里的文件吗 | 能 | `card-workspace.md:1-6`：资源根目录 + 读写需要绝对路径 |
| 工作台里有 Python 可用吗 | 没法在静态材料里验证 | 要在工作台让 Agent 跑一次 `python --version`；由你来试。结论不影响建议（建议本来就不依赖脚本） |
| 内置 `script-play` 与本 Skill 的关系 | 没有直接重叠：script-play 是游玩时的剧本引导 | grep script-play/SKILL.md 无「出处/回查/参考资料」命中；与回查出处相关的只有 create-card 的 worldbook-entries.md |
| 联网采集在工作台能用吗 | 没查到联网工具，按「不能」处理，原文已写「没有联网工具时登记缺口」 | `card-workspace.md` 与 `lib/tools` 里没搜到 web_search 类关键词；要确认需在工作台问 Agent |
