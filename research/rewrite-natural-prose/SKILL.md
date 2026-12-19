# SKILL.md（文本精修 · 去 AI 味与自然表达 · 入口）
> B 类 · 原文：upstream/rewrite-natural-prose/SKILL.md（46 行，中文）

## 一页看懂
- **这是做什么的**：把带 AI 腔的文字（套话、先否后肯、段尾升华、碎短句）改成自然的中文，同时不动事实、数值、代码和宏。
- **它怎么做到的**：三档改写幅度（轻润色 / 结构改写 / 深度重写）；一张「模式状态表」：单次改写 vs `开启持续洗稿模式` vs `退出`，还能把一段规则**写进 AGENTS.md / CLAUDE.md** 让它长期生效（靠 `manage-rewrite-policy.mjs` 脚本和 `rewrite-policy.md` 模板）；规则正文在 `references/` 里。
- **在 dsh 里差在哪**：第 1 节（三档幅度、审美边界）和 references 里的规则全部平台无关，直接能用。第 2 节「持续/持久化模式」依赖宿主的指令文件和一个 node 脚本，dsh 用户 Skill 只能打包 Markdown（`create-skill/SKILL.md:29`），没有这个脚本，也没有「工作区/客户端指令文件」。另外开头的 `consult-tavernweave-library` 两段（TW 共用沟通规则、插件运行）在 dsh 里没有。
- **建议怎么改**：保留第 1 节和单次改写；删 `consult-tavernweave-library` 两段和写磁盘的几行；「持续模式」改成「用户说开启后，本次对话里后续的文字输出都按规则精修；说退出即停」（只留会话内的 on/off，不写文件）。同时在开头一句话指明跟内置 `polish-card` 的分工（见下）。
- **要你决定的**：
  1. 要不要在 dsh 里做「持久」版？想要长期生效，办法是把 `assets/rewrite-policy.md` 那段规则放进**预设**里（`tavern_update_preset`），而不是 Skill。建议先不做，等你用单次版觉得有必要。
  2. 触发词是否保留「洗稿」？dsh 的 polish-card 说法是「精修、润色、去人机味」。建议两套词都留在 description 里。

## 与内置 polish-card 的分工
| | polish-card（内置） | rewrite-natural-prose（本 Skill） |
|---|---|---|
| 对象 | 卡里的开场白、示例对话、描述、性格、世界书条目，直接读卡、改完保存 | 任何你贴出来的中文文本（正文、说明、计划），不碰卡文件 |
| 做法 | 先联想范本笔调，再按审稿标准逐处改 | 按去八股清单删改，GPT / Gemini 两份特化清单 |
| 重叠 | 「先否后肯」「递增数数排比」「骨骼/医学名词」「话音刚落」「段尾等待收尾」等条目两边都有 | 同左，且 `model-checklists.md` 更细 |

结论：目的相近但入口不同，不冲突。polish-card 管「改卡并保存」，本 Skill 管「给一段字就改一版」；清单可以互相借用。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 单次改写、三档幅度 | Skill 直接做 | 同，纯方法 | 原样保留 | — |
| 持续模式（会话内 on/off） | 状态 `inherit/on/off` | 用户 Skill 无持久状态，但对话内可以执行 | 保留简化版 | `create-skill/SKILL.md:29` |
| 持久模式写入 AGENTS.md | `manage-rewrite-policy.mjs` | 无脚本，用户 Skill 只能打包 Markdown | 删；想长期生效改放预设 | `create-skill/SKILL.md:29`；工具 `tavern_update_preset`（_dsh-facts） |
| `consult-tavernweave-library` 引用 | 共用沟通与插件规则 | 无 | 删两段 | upstream SKILL.md 第 9–16 行 |
| 对 DeepSeek 的特化 | 只有 GPT / Gemini 清单 | 前台默认模型是 DeepSeek | 清单仍通用，但没有 DeepSeek 专项；见验证 | _dsh-facts「是什么」；记忆「DeepSeek 一要求 show 就堆三连动作」 |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| 与 polish-card 有无重叠 | 有，清单条目约一半重合，但入口不同，可共存 | 对照 `SK\polish-card\references\review-standards.md` 与本 Skill `natural-chinese-review.md` |
| dsh 用户 Skill 能带脚本吗 | 不能，只打包 Markdown | `SK\create-skill\SKILL.md:29` |
| 去 AI 味清单对 DeepSeek 的覆盖度 | 没验证。需要拿一段 DeepSeek 生成的正文，让 Skill 跑一遍，看漏掉哪些腔调；这得有样本，由用户提供一段后我来跑 | 无样本，无法现场验 |
