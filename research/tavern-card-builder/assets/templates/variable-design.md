# assets/templates/variable-design.md（变量设计记录表）
> B 类 · 原文：upstream/tavern-card-builder/assets/templates/variable-design.md（130 行，英文）

## 一页看懂
- **这是做什么的**：一张写变量时用的「工作表」：只给确实要跨轮记住的状态用，逐项想清楚路径、类型、谁读谁写、初值、更新规则、怎么迁移。它不是代码，也不是世界书条目。
- **它怎么做到的**：分 A–E 五块：A 实际运行环境（MVU / Zod 版本、加载器）；B 先定顶层大块再逐字段问「必要吗」；C 单字段的结构、读写方、初始化、更新规则、生命周期；D 各文件之间的一致性对照（初始化、Zod schema、规则、条目、脚本、开场）；E 证据分级与交接。
- **在 dsh 里差在哪**：思路成立，尤其 B（先大块、逐字段问必要性）和 C（谁写谁读、未知值怎么写、更新规则写「触发 / 保持」）。ST 专属部分：A 里的 Zod 版本与加载器、D 里的 Zod schema 和 registration 列、`mvu_zod` / `hybrid` 类型、「same-generation / extra update-model」两种生成模式。dsh 的 MVU 是原生的，取值范围用 `$meta.limits`，前台默认看不到变量值。
- **建议怎么改**：保留 B、C、E 的结构，A 改成「dsh 里这张卡用不用 MVU / 规则卡 / 程序型」，D 的 Zod 列换成 `$meta` 与 `<initvar>`，增加一列「前台能不能看到」。控制在 80–90 行内，用中文，去掉英文长句。
- **要你决定的**：
  1. 这张表给不给用户看？建议给 Agent 内部用，只把 B 的结果（顶层大块和字段清单）用大白话展示给用户确认。
  2. 「前台看不到当前值」要不要单独成一栏？建议要，因为这是 dsh 最容易误会的点。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 卡类型（`text` / `mvu_zod` / `hybrid`） | 三选一 | 普通卡、MVU 卡、规则卡（`dsh.rules`）、程序型卡（`.dshcard` + 插件） | 分法不同 | `create-card/SKILL.md:3,10`；_dsh-facts「MVU」 |
| Zod 版本与注册 | 要写清 provider / version / loader | 无 Zod；MVU 由宿主自带，卡里加载 MVU 的 CDN 语句会被识别并剥掉 | A 栏这几行删 | `tavern-helper-scripts.js:21-25,41-43`（见 card-types 稿） |
| 顶层大块先定 | 先和作者定，再拆叶子 | 同样；`card-to-mvu` 先列路径、类型、初值与更新依据 | 照用 | `card-to-mvu/SKILL.md:12` |
| 字段必要性表 | 候选字段、读者、写者、能否由现有状态推出 | 同样适用，且更重要：每个字段都是后台每轮要维护的 | 照用 | 见 variable-systems 稿 |
| 初始化 | 共享默认、固定开场分支、自由开局、旧存档迁移 | 每个开场末尾写自己的 `<initvar>`；`[initvar]` 条目兜底 | 「旧存档迁移」多数用不到 | `card-to-mvu/SKILL.md:22` |
| 空集合 / 可扩展 | 写清元素形状 | 空数组要写 `["$__META_EXTENSIBLE__$"]`，可扩展对象写 `"$meta":{"extensible":true}`，否则后台加不进元素 | 新增必填提醒 | _dsh-facts「MVU」 |
| 范围与封顶 | Zod 约束 | `$meta.limits`（maxStep、min、max、cap、integer、meter、clamp、values），没有数组长度 | 数组封顶只能写在 `[mvu_update]` | `mvu-limits.js:30-59` |
| 模型可写 / 只读 / 仅代码 | 看实际机制 | 后台 `mvu_submit_update` 写；规则卡的变量由程序写，后台写入不作数 | 对应 | _dsh-facts「MVU」 |
| 生成模式 | 同代生成 / 额外更新模型 | 固定「前台写剧情、后台更新变量」 | 整块删 | 同上 |
| 谁读 | 条目、脚本、UI | 面板（`Mvu.getMvuData`）、常驻 + EJS（`getvar`）、`tavern_read_variables` | 新增「前台默认看不到」 | `session-variable-directory.js:13` |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 空数组不写扩展标记会怎样 | 按 _dsh-facts 的结论，后台加不进元素；这条是已查明事实，不是本稿新验证 | 见 _dsh-facts「MVU」 |
| 这张表的 D 栏「各文件一致」在 dsh 能不能自动查 | 部分能：`tavern_validate_card` 会调用 MVU 卡检查，但只做静态格式校验，不跑 MVU 结算 | `card-validation.js:61-64`；`prompts/card-workspace.md`（见 _dsh-facts） |
| 后台模型遵守「保持条件」的程度 | 现在没法验证。这是模型行为，代码查不出。需要一张带数值的卡玩十几轮，对照存档变量，由用户玩，蒂亚读 | 需要真实游玩的存档 |
