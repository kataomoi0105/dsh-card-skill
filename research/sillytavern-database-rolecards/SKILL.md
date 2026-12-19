# SKILL.md（数据库型角色卡）
> B 类 · 原文：upstream/sillytavern-database-rolecards/SKILL.md（50 行，英文）

## 一页看懂
- **这是做什么的**：有些卡像一个小数据库应用（多张"表"：角色表、物品表、任务表……），这个 Skill 教你怎么设计这些表的结构、给每条记录稳定的主键、做存档迁移，并让状态栏/控制中心这些读数据的界面保持同步。
- **它怎么做到的**：数据放在 MVU 的每层楼 `stat_data` 里，用 Zod（一种写"字段该长什么样"的代码）写在 `scripts/schema.js`；初值放 `[InitVar]`，测试用例放 `state-cases.json`；读写靠酒馆助手的 `Mvu.getMvuData` 等接口。
- **在 dsh 里差在哪**：目的完全成立，dsh 的原生 MVU 也是"每层楼一份变量快照"。差在机制：没有 Zod 与 schema.js，字段范围改用 `$meta.limits`；初值写在开场末尾的 `<initvar>`；存档迁移有专门的 `stateMigrations` 声明；界面读数据用 `Mvu.getMvuData` 这一套保留了。
- **建议怎么改**：重写成 dsh 版"表格型卡设计指南"：保留三条原则（先定顶层分块、记录用稳定主键、每个字段只有一个写入者），把 Zod 部分换成 dsh 的 `$meta`/`<initvar>`/迁移声明，把"真机验收清单"换成 dsh 的（见 floor-and-ui-binding 稿）。"同层存储（same-floor）实验路线"整段删除。
- **要你决定的**：
  1. 表格型卡在 dsh 里"程序算数"和"模型写变量"哪个为主？dsh 有规则引擎 `dsh.rules`（`tavern_check`，程序算、写变量），适合背包/数值多的卡；两种写入者并存时要明确谁管哪个字段。
  2. 是否做成独立 Skill，还是并进 `card-to-mvu` / `card-to-program-driven` 的参考资料？

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 字段结构定义 | Zod schema.js，`z.object` / `z.record` | 开场 `<initvar>` JSON 即结构；范围用 `$meta.limits`（maxStep/min/max/cap/integer/meter/clamp/values） | 没有跨字段 `.refine`；复杂不变量要靠规则引擎或更新规则文字 | 见 _dsh-facts「MVU」；`TP\lib\domain\mvu-limits.js` |
| 动态表（按 id 的字典） | `z.record` | 对象写 `"$meta":{"extensible":true}`，空数组写 `["$__META_EXTENSIBLE__$"]`，否则后台加不进新元素 | 这是 dsh 特有的坑，要写进指南 | 见 _dsh-facts |
| 数组长度限制 | 可用 Zod 限制 | 没有数组长度限制 | 想限长要改用对象字典 | `TP\lib\domain\mvu-limits.js` |
| 迁移 | 自己写 migrate 函数，要求幂等 | `extensions.dsh_tavern.stateMigrations`：move/convert/remove/map/meter/add，按 id 只跑一次，不推断删除 | 机制更简单也更安全，但数组内字段重排和任意脚本转换不支持 | `SK\debug-card\references\live-update.md` |
| 破坏性变更要作者确认 | 要求 | `remove` 只在用户明确不要字段时用 | 原则一致 | 同上 |
| 同层存储路线 | 标 `DBR-C8-UNVERIFIED` | dsh 里没有这个概念 | 删除 | 无 |
| 外部 SQL / 数据库服务 | 禁止 | 同样不需要；dsh 的"数据库"就是变量树 | 不变 | 无 |
| `$build-work-library`、`$sillytavern-embedded-ui` 等交叉引用 | TW 内部 Skill | 不存在 | 换成 `card-to-mvu`、`create-card` | 见 _dsh-facts |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 的 MVU 变量是按楼层存快照吗？ | 是：迁移会作用于"历史回合、候选 swipe、回退检查点、撤销数据"的所有 MVU 快照 | `SK\debug-card\references\live-update.md`（迁移段） |
| dsh 有 Zod 吗？ | 没有，且明确不用 Zod schema.js | 见 _dsh-facts「MVU」 |
| 表格卡在 dsh 里跑多大数据量算合理？ | 没数据 | 需要真卡压测（比如 200 条记录的字典）看后台提交是否稳定，要用户有这类卡时再做 |
