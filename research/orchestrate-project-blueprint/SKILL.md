# SKILL.md（脑暴模式 · 许愿工坊与项目蓝图编排）
> B 类 · 原文：upstream/orchestrate-project-blueprint/SKILL.md（58 行，中文）

## 一页看懂
- **这是做什么的**：把一个模糊的想法（做卡、做前端、做软件）压成「总设计案 + 第一版合同 + 蓝图 + 续接文件 NEXT.md」，防止做着做着越做越大。顺带有一个「提示词规格」小功能：把要求或样例整理成可检查的提示词。
- **它怎么做到的**：用户说「脑暴模式」触发；先问 1～2 个关键问题，把决定记进四本账（已确认 / 提案 / 待定 / 否决）；再冻结第一版（核心骨架、首个可玩版、后续方向、暂存池）；最后按项目大小选三档蓝图，并靠 `NEXT.md` 记录「现在做到哪、下一道门是什么」。
- **在 dsh 里差在哪**：骨架是通用的，dsh 也能用；但正文绑了很多 TavernWeave（TW）专属的东西：`$tavern-card-builder`、`$sillytavern-embedded-ui`、`$sillytavern-runtime-debug` 这些兄弟 skill，「Soul 三席联席」人设，`tw-progress-*` 进度画板脚本，`consult-tavernweave-library` 资料库路由。其中进度画板要跑 `project-board.mjs`（只读不能运行的第三方脚本），dsh 里没有。
- **建议怎么改**：保留五步法和第一版合同，把兄弟 skill 的名字换成 dsh 内置的（`create-card`、`edit-card`、`card-to-mvu`、`stage`、`debug-card`，见 _dsh-facts）；删掉进度画板、Soul 联席两段；普通做卡直接转交 `create-card`，保持原文「小任务不套蓝图」的原则。
- **要你决定的**：
  1. 要不要保留「脑暴模式」这个触发口令和整套四态账本？做卡本来就有 `create-card` 的流程，脑暴模式是否多余。
  2. Soul 三席联席（阿瞳 / MTTT.sir / 强尼·银手）留不留？这是 TW 作者的人设，和你的克劳蒂亚人设重叠。我建议不留。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 建卡转交 | `$tavern-card-builder` | 内置 `create-card`，工作台里 Agent 用 `tavern_update_card` 等工具 | 名字换掉；这是 dsh 仓库里改写后的同名 skill 还是内置的，由你定 | 见 _dsh-facts「内置 Skill」 |
| 内嵌界面 | `$sillytavern-embedded-ui` | 消息 iframe 页面 + 舞台页 `stage` skill | 换成 `stage` | _dsh-facts「正则、前端、舞台」 |
| 真机验证 | `$sillytavern-runtime-debug` | `debug-card`；`tavern_validate_card` 只做静态校验 | 「真机门」在 dsh 要用户实际开一局才算，工具不跑脚本 | _dsh-facts「工作台工具」 |
| 酒馆运行知识 | `sillytavern-runtime-foundations.md` | 无对应文件 | 删掉这句 | 仓库 skills 目录无此文件（已查 ls） |
| 进度画板 | `tw-progress-scope/state` + `project-board.mjs` | 无 | 整段删（见 progress-board.md 的 C 分类） | upstream progress-board.md:12 |
| Soul 联席 | `$activate-tavernweave-soul` | 无 | 删或改成克劳蒂亚自己的审稿口吻 | upstream SKILL.md:41-45 |
| 指令链 | 读 `AGENTS.override.md` / `AGENTS.md` | dsh 卡片工作台没有项目指令文件 | 对工作台不适用；在本仓库开发时才用得上 | 见 _dsh-facts（未见此机制） |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| 工作台能不能写 `NEXT.md` 这类文件 | 不确定 | 工作台工具只有改卡、世界书、预设、校验等（_dsh-facts）；没看到写任意文件的工具。需要用户在工作台实测，或改成把蓝图写进卡的备注/世界书条目 |
| 兄弟 skill 在 dsh 仓库是否都有 | 部分有 | `skills/` 下已有 tavern-card-builder、sillytavern-embedded-ui 等 TW 副本；改名与否待你定 |
| 提示词规格功能是否独立可用 | 是 | 已拆成 references/prompt-spec-contract.md，归 A 类，不依赖进度画板 |
