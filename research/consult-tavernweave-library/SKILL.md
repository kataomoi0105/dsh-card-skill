# SKILL.md（consult-tavernweave-library 的入口：查阅库的路由）
> B 类 · 原文：upstream/consult-tavernweave-library/SKILL.md（116 行，中英混合，正文英文）

## 一页看懂
- **这是做什么的**：整个 TavernWeave 的“总图书馆入口”：先判断任务该去哪个 Skill，写文件前先过 A0 检查单，要查设计 / 动效资料时只读最小集合，再按固定格式交接。
- **它怎么做到的**：靠三样本机东西：`route-map.json` 路由表、`node scripts/query-library.mjs` 查询脚本、`assets/picker/index.html` 离线挑选器；加上 `references/st-guides/` 的指南库与 `design-wiki/` 资料库。
- **在 dsh 里差在哪**：dsh 的 Skill 只能打包 Markdown（SK\create-skill\SKILL.md:29），脚本、JSON 路由表、HTML 挑选器都带不过去；同名 `$skill-name` 的调用方式也不同。所以“用脚本查库、读收据”这半部分整个不成立；“先路由到合适的 Skill、写之前先对一遍检查单、只读相关资料、交接时说清楚证据”这半部分成立。
- **建议怎么改**：重写成一页纯 Markdown 的“资料目录”：列出随包 references 里每份资料什么时候读（指南 A0–D、design-wiki 的设计资料、沟通规则），去掉脚本和收据、去掉 TW 内部路由名，路由对象改为 dsh 内置 Skill 与本仓库已适配的 Skill。
- **要你决定的**：1. 是否保留“A0 写前检查单”这一步？它是 st-guides 里的文件，另一批 agent 在处理，要等那边结论。2. 这个 Skill 在 dsh 里是否值得独立存在，还是把 references 并入 tavern-card-builder？建议保留名字（用户要求名字结构照原版），但入口写短。

## ST 和 dsh 对照
| 功能 | ST（TW）怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 路由表 | route-map.json + query-library.mjs | 无脚本；Skill 之间靠 SKILL.md 里的文字指路 | 改成文字目录 | SK\create-skill\SKILL.md:29（见 _dsh-facts） |
| 离线挑选器 | assets/picker/index.html | 只能打包 .md，带不过去 | 删 | 同上 |
| 引导挡位 / 大白话 | references/communication-and-guidance.md | 已适配为 A 类（去掉保存脚本） | 入口里照常引用 | 本批 skills 输出 |
| 插件执行合同 | references/plugin-runtime.md | 针对 dots / Codex 云端，dsh 不适用 | 入口里整段删 | 本批分类为 C |
| 前端设计质量 | frontend-design-quality.md | 已适配为 A 类 | 保留引用 | 本批 skills 输出 |
| ST 运行通识 | sillytavern-runtime-foundations.md | 要重写（B 类） | 先指向 dsh 内置 create-card 与 card-to-mvu | 本批 research 稿 |
| A0 写前检查 | st-guides/A0_… | 另一批处理 | 等结论 | 不属本批 |
| 其它 TW Skill 名（`$tw-25d-map-builder` 等） | 路由目标 | 仓库里这些 Skill 是否都做 dsh 版并不确定 | 路由行只写已有的 | 见仓库 skills\ 目录 |
| 快照维护（snapshot-library 等） | 维护者脚本 | 不适用 | 整节删 | — |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh Skill 是否只能带 .md | 是 | SK\create-skill\SKILL.md:29，见 _dsh-facts |
| 入口里被引用的各 Skill 在 dsh 版是否存在 | 目前 skills\ 下已有：activate-tavernweave-soul、build-work-library、code-quality-workflow、orchestrate-project-blueprint、rewrite-natural-prose、sillytavern-card-pipeline、sillytavern-embedded-ui、sillytavern-rolecard-security、tavern-card-builder、tw-25d-map-builder、worldbook-design-and-writing；api-reference、database-rolecards 等还没有 | 已 ls skills\（2026-12-20）；等所有批次结束再对一次 |
