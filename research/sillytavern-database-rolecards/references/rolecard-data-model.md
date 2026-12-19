# references/rolecard-data-model.md（角色卡数据模型）
> B 类 · 原文：upstream/sillytavern-database-rolecards/references/rolecard-data-model.md（70 行，英文）

## 一页看懂
- **这是做什么的**：教你把卡里的数据分成"固定表"和"动态表"，动态表用稳定主键（不用显示名或地图坐标），空集合也要写全结构；升级卡时迁移要可重复执行、不丢未知字段、删字段要作者点头。
- **它怎么做到的**：用 Zod 的 `z.object` / `z.record` / `.refine` 描述结构，用 `state-cases.json` 里的合法/边界/非法状态当测试，迁移写成函数。
- **在 dsh 里差在哪**：设计原则全部成立，工具不同：结构由 `<initvar>` + `$meta` 表达，没有 `.refine`；空集合要用 `["$__META_EXTENSIBLE__$"]`；迁移用声明式 `stateMigrations`，系统保证只跑一次、不丢玩家进度。
- **建议怎么改**：保留"固定表/动态表/稳定主键/空集合要写全结构/迁移不丢数据"的讲法，Zod 例子全换成 dsh 的写法；"Legacy 非 Zod 卡盘点要诚实"改成"旧 ST 卡转 MVU 时，哪些字段没法静态校验要明说"。
- **要你决定的**：无，按建议改。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 固定表 | `z.object`，可拒绝未声明的键 | `<initvar>` 根上 `"$meta":{"strictSet":true}`，后台不能乱写未声明的路径 | 开关在 `$meta`，不是 schema | 见 _dsh-facts「MVU」 |
| 动态表 | `z.record`，键是稳定 id | `"$meta":{"extensible":true}` 的对象，键用稳定 id | 必须显式声明可扩展 | 见 _dsh-facts |
| 空集合怎么写全结构 | 在 schema 里写完整元素类型，`[InitVar]` 可是 `[]` | `<initvar>` 里空数组写 `["$__META_EXTENSIBLE__$"]`；元素结构要靠 `[mvu_update]` 更新规则文字说明 | dsh 里"结构说明"落在更新规则里，不在 schema 里 | 见 _dsh-facts |
| 跨字段不变量 | `.refine` / `.superRefine` + 测试 | 没有；数值范围靠 `limits`，其他靠规则引擎（`when`/`require` 会拒绝动作）或更新规则文字 | 能力更弱，别承诺 | 见 _dsh-facts「规则类的卡」 |
| state-cases.json 测试 | 对真 Zod 跑 | 没有对应；`tavern_validate_card` 只看静态格式，不跑 MVU 结算 | 要在游玩区实际玩几轮验证 | `TP\lib\domain\card-validation.js:69` |
| add/rename/delete 字段迁移 | 手写 + 前后状态用例 | `add`/`move`/`remove` 声明，新增字段给默认值，已有存档数值保留 | 直接对应；改名必须写 `move` | `SK\debug-card\references\live-update.md` |
| 迁移幂等 | 要求 `migrate(migrate(x))=migrate(x)` | 按迁移 id 只执行存档没跑过的步骤；已执行 id 的内容不能再改 | 由系统保证，不用自己证明 | 同上 |
| 破坏性变更需确认并有回滚 | 要求 | 应用前"当前数据会自动备份"这类提示是否适用 MVU 迁移没有证据 | 先按"需用户确认"写 | 无 |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| 空数组不写 `$__META_EXTENSIBLE__$` 会怎样？ | 后台加不进元素 | 见 _dsh-facts「MVU」 |
| 迁移是否真能幂等？ | 文档说明"只执行存档尚未跑过的步骤" | `live-update.md` 描述；没有实际跑存档验证，需要一份有旧存档的卡来试 |
| 存档回滚（出错后怎么退回）？ | 文档说失败时"保留上次已应用的定义与变量" | `live-update.md` 开头；更细的备份机制没查到 |
