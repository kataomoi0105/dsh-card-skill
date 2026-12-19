# SKILL.md（入口：制卡总入口与分流）
> B 类 · 原文：upstream/tavern-card-builder/SKILL.md（65 行，英文）

## 一页看懂
- **这是做什么的**：整个 Skill 的入口。告诉 Agent 遇到「新建卡 / 改旧卡 / 按游玩记录诊断」时先做什么，并把专项活分给别的 Skill。
- **它怎么做到的**：先读 TW 的 ST 运行原理引导；再按四种工作流（新建、检查旧卡、诊断、互动地图）走；用四个维度（活动规模、人物召回、核心焦点、跨轮状态）做规划；最后靠 `tw_card.py` 初始化项目、装 `mvu-fold` / `mvu-hide` 套件、导出 JSON/PNG。
- **在 dsh 里差在哪**：原文约六成是 TW 工具链（`tw_card.py`、`$sillytavern-card-pipeline`、`$worldbook-design-and-writing` 等 8 个兄弟 Skill、蓝灯绿灯、`scan_depth`、`<UpdateVariable>` 三选一显示）。dsh 里保存、校验、MVU、舞台由内置 Skill 接手，剩下的是「人物怎么写」的方法和分流。
- **建议怎么改**：frontmatter 保留 `name: tavern-card-builder`，description 改写为 dsh 版；正文留「按目的分流 + 四维度规划（换成 dsh 说法）+ 授权边界 + 参考索引」，把工具步骤改成「交给 create-card / edit-card / card-to-mvu / polish-card / debug-card」。
- **要你决定的**：
  1. 入口里要不要保留「按游玩记录诊断（五层检查）」这条？它对人物演歪很有用，但第 5 层讲的是 ST 导入提示，需要换成 dsh 版的层次（建议换成：开场钩子、熟悉距离与说话样例、条目有没有送到模型、更新规则、前台是否看得到变量）。
  2. ST-UniPhone 那段推荐（作者自己的扩展）整段删掉，可以吗？建议删，dsh 用不上。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 平台原理引导 | 先读 `sillytavern-runtime-foundations.md`，讲预设与卡分工、六个经典字段留空、蓝灯 / 绿灯 / `scan_depth = 2` | 内置 Skill 自带说明；常驻 / 注入最多 5 条 / `query_lorebook` 自查；`create-card` 直接填描述、性格、场景、开场、示例对话 | 引导内容整段换掉；「卡不替代预设」这条原则保留 | 见 _dsh-facts「世界书」；`create-card/SKILL.md:26` |
| 新建卡流程 | 单轮提案（世界书大纲 + 变量块 + 三选一显示）→ `tw_card.py init` | 提取已给信息、只问会改结果的缺项，展示摘要后用 `tavern_update_card` 创建 | 工具不同，「先给一页提案再动手」的思路一致 | `create-card/SKILL.md:8,18,26` |
| 检查 / 改旧卡 | `tw_card.py inspect` → `unpack` | `tavern_read_card` 检索、`tavern_mvu_overview`、`tavern_audit_card`；改前 `tavern_copy_card` | 换工具名；原则相同（只读、先留底） | `edit-card/SKILL.md:12`；`card-to-mvu/SKILL.md:12,16` |
| 游玩记录诊断（五层） | 开场 → 熟悉距离 → 绿灯召回 → 变量触发 / 保持 → ST 首次导入提示 | 可读 `model-requests` 看每轮实际发了什么 | 第 3、5 层换成 dsh 版；对照请求记录是 dsh 独有的好办法 | `debug-card/SKILL.md:45`；_dsh-facts「证据去哪找」 |
| 四个规划维度 | 活动规模、人物召回（蓝 / 绿）、核心焦点、跨轮状态（text / mvu） | 前三个照用；「召回」改成常驻 / 自查；「状态」改成普通卡 / MVU / 规则卡 / 程序型 | 表里的蓝绿灯说法要换 | 见 lorebook-and-prompts、variable-systems 两份稿 |
| `<UpdateVariable>` 显示三选一 | `mvu-fold` / `mvu-hide` / 自制面板 | dsh 前台写剧情、后台提交变量，开场写 `<mvu-status/>`，面板用展示正则；`mvuVisibility` 管面板里哪些数字可见 | 三选一整段不成立 | `card-to-mvu/references/mvu-format.md:22,46-48,102` |
| 套件 / 导出 | `tw_card.py init/add-kit/export` | `tavern_apply_mvu`、`tavern_validate_card`；卡包是 `.dshcard` | 整段删，交给内置 Skill | `AGENTS.md`「与 SillyTavern 的已知差异」 |
| 互动地图交给 `$tw-25d-map-builder` | 兄弟 Skill | 没有对应 Skill | 删这一条 | 本仓库 `skills/` 下无此 Skill |
| 授权边界 | 完成大纲不等于允许打包、覆盖、发布、装扩展 | 原地更新、删卡都要用户单独同意 | 原则一致，保留 | `stage/references/card-convert.md:34,37`（见 creative-authority 稿） |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 用户 Skill 的 frontmatter 要什么 | `name`、`description`，可选 `metadata.tavern.purpose`；只能打包 Markdown | `AGENTS.md`；`create-skill/SKILL.md:29`（见 _dsh-facts） |
| Skill 里能不能指向内置 Skill | 可以，内置 Skill 之间就是这样互相指路（如 `create-card` 选 MVU 时加载 `card-to-mvu`） | `create-card/SKILL.md:10,28` |
| dsh 有没有 `<UpdateVariable>` 要藏的问题 | 内置 Skill 的 MVU 说明里没有这个标签（只在插件 API 文档里作为「别切断的标记」出现一次），变量由后台 `mvu_submit_update` 提交 | 在内置 skills 下 grep `UpdateVariable`，仅命中 `tavern-plugin/references/plugin-api.md:207`；见 _dsh-facts「MVU」 |
| 新 SKILL.md 的 description 能不能让 Agent 自动选中它 | 现在没法验证。要等 SKILL.md 写好、装进 `Tavern\data\data\skills\tavern-card-builder\`，在卡片工作台里说「帮我给人物加一段关系变化」，看 Agent 是否加载它。由用户操作，蒂亚读会话记录 | 需要：已装好的 Skill + 一次真实会话 |
