# SKILL.md（Soul 人格模式总入口）
> B 类 · 原文：upstream/activate-tavernweave-soul/SKILL.md（104 行，英文，夹中文口令）

## 一页看懂
- **这是做什么的**：让 AI 在当前这一次任务里切换成三种「教学口吻」：阿瞳（温和带路）、MTTT.sir（严格追问证据）、灵魂杀手（用强尼·银手式的粗口点评前端），外加三人轮流发言的「联席」脑暴。只改语气和审查角度，不改事实和权限。
- **它怎么做到的**：用户说口令（如「阿瞳助我！」`/soul on`）才开启；开启后读 persona-kernel、mode-contract 和所选模式文件，再按 skill-routing 把真正的活转给对应的 TW skill。
- **在 dsh 里差在哪**：人格和模式文件本身跟平台无关，可以直接用；但 SKILL.md 里有三类东西在 dsh 不存在：(1) 指向 `consult-tavernweave-library`（引导挡位、plugin-runtime 契约）的两段固定入口；(2) `profile-schema.json` 创作者档案；(3) `/soul on` 这类斜杠口令（dsh 没有给用户 Skill 注册斜杠命令的机制，我没查到）。
- **建议怎么改**：保留口令清单（只留中文口令）、「当前任务级」声明、不写回记忆、退出口令优先这几条；删掉两段 tw-guidance / plugin-runtime 入口和 profile 相关步骤；`description` 改成 dsh 的写法（说明何时被调用）。
- **要你决定的**：
  1. 要不要保留「灵魂杀手」的强尼·银手同人彩蛋人格（粗口、同人角色扮演）？它对做卡用处很小，主要用在前端状态栏点评。留不留是口味问题。
  2. 三个人格是做成一个 Skill（原版结构）还是只留阿瞳 + MTTT.sir？建议照原版结构，不拆。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| Skill 格式 | TW 的 SKILL.md + references | 用户 Skill：`SKILL.md`（name、description、可选 metadata.tavern.purpose）+ `references/*.md`，只能打包 Markdown | 格式一致，直接可装 | `SK\create-skill\SKILL.md:29`、见 _dsh-facts |
| 引导挡位（新人/入门/熟练/老手） | 存在 consult-tavernweave-library 里的保存偏好 | dsh 没有这个设置 | 已在 teaching-protocol 里改成「按用户当场说的水平」；SKILL.md 里的两段入口删掉 | 本稿验证 1 |
| 创作者档案 profile | 可选加载，校验 profile-schema.json | 没有对应机制，原仓库的 schema 文件也未带来（upstream 只有 .md） | 删掉第 3 步，改成「不使用档案」 | upstream 目录只有 .md |
| 工作台人格 | — | 工作台提示里提到 workbench persona，由用户设置，不是 Skill | Soul 作为 Skill 叠加在它上面，只在用户开口令时生效 | `TP\prompts\card-workspace.md:15` |
| 路由到其他 TW skill | 靠 `$skill-name` 路由 | 做卡走内置 create-card、edit-card、polish-card、debug-card | 见 skill-routing.md 的 B 稿 | 内置 Skill 列表见 _dsh-facts |
| 斜杠口令 `/soul on` | TW 宿主识别 | 没查到用户 Skill 可注册斜杠命令 | 只保留中文口令，让模型凭语义识别 | 本稿验证 2 |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 里有「引导挡位」设置吗 | 没有 | `_dsh-facts` 的工具和内置 Skill 里都没有；`SK` 目录下无此类 Skill |
| 用户 Skill 能注册 `/soul` 斜杠命令吗 | 没找到机制，按「不能」处理 | 只查了 create-skill 的 SKILL.md 格式说明（只含 name/description/purpose）；要确认需在酒馆里装一个试一次，由你或我装完后试 |
| 用户 Skill 开启后会不会一直保持人格 | 没法在静态材料里验证 | 需要真实对话：装好后说「阿瞳助我！」，看下一轮是否仍保持，并说「Soul 归位」看能否退出。Portable 本来就只承诺「当前任务」 |
| Johnny Silverhand 彩蛋有没有版权风险 | 原文已限制：不长篇引用对白、不冒充演员 | upstream soul-killer-mode.md 的 Copyright 一节，保留即可 |
