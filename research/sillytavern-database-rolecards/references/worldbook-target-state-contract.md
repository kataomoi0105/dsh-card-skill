# references/worldbook-target-state-contract.md（世界书目标与状态消费者合同）
> B 类 · 原文：upstream/sillytavern-database-rolecards/references/worldbook-target-state-contract.md（52 行，中文）

## 一页看懂
- **这是做什么的**：世界书里的内容常常被"别名"引用（"旧桥""石桥"其实是同一座桥），读取它们的脚本又依赖变量里的"阶段/章节"。这篇教你：名字不是身份，要有"别名→稳定 ID→条目"的映射；缺失、错位、歧义要分开报；变量里"未开始"这类占位值不是正常状态；重 roll、编辑、回退后要核对读到的是不是选中的那一条。
- **它怎么做到的**：靠一张映射表 + 五种目标状态（本书可定位 / 外部已核对 / 外部待核对 / 类别或别名不符 / 缺失歧义）+ 字段账本逐点对齐；具体接口交给 E03、E07 两个 TW 内部检查技能。
- **在 dsh 里差在哪**：道理通用，而且 dsh 的世界书写法规范本来就有同类要求（别名写进正文、加常驻"资料索引"，因为搜索只认原字）。不同的是：dsh 条目靠 `query_lorebook`（read/search/list）按名字找，没有 UID/书身份体系；E03/E07 不存在。
- **建议怎么改**：把"名字不是身份、按类别区分、缺失要分开说"并进 dsh 的世界书写法指南；占位值与"写入未确认就别继续"的原则并进 MVU 指南；E03/E07 引用全部删掉。
- **要你决定的**：无，按建议改。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 别名映射到唯一条目 | 别名→实体 ID→书身份+UID | 标题写「类别·名称」，别名写进正文；资料多时加常驻「资料索引」 | dsh 用写法约定代替映射表 | `SK\create-card\references\worldbook-entries.md`；见 _dsh-facts |
| 按名字读取 | 名称 API，精确/模糊行为要核验 | `query_lorebook` 的 read / search / list；搜索只认原字 | 别名不在标题里就搜不到 | 见 _dsh-facts「世界书」 |
| 缺失 vs 空正文 vs 读取失败要分开 | 要求 | `query_lorebook` 读动态条目拿到的是最近一次渲染的快照，可能过时 | 多一种"过时"要说明 | 见 _dsh-facts |
| 占位哨兵（如"待初始化"） | 项目声明的哨兵，默认值不能修复 | MVU 里同样；`<initvar>` 默认值只补缺失 | 一致 | 见 _dsh-facts「MVU」 |
| 写入未确认就继续生成 | 禁止 | 后台提交由 `mvu_submit_update` 回执确认；下一轮前台看不到值，需调 `tavern_read_variables` | 原则可用，动作要换 | 见 _dsh-facts |
| 重 roll/编辑/回退后校验 | 看选中消息、swipe | 迁移作用于候选 swipe 和回退检查点；验收含"回退后数值正确" | 一致 | `SK\debug-card\references\live-update.md` |
| E03/E07 引用 | TW 内部技能 | 不存在 | 删除 | 无 |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 里同名条目、别名撞车会怎样？ | 搜索只认标题原字，别名不写进正文就找不到 | 见 _dsh-facts「世界书」写法规范 |
| 动态条目的快照问题 | 成立，`query_lorebook` 可能读到旧渲染 | 见 _dsh-facts（`TP\lib\domain\worldbook-entry-classification.js`） |
| 桥梁隔离夹具的反向检查在 dsh 里怎么复现？ | 没法静态验证 | 需要建一张含别名与阶段变量的小卡，在游玩区走几轮；原文自己也说这些是"设计检查，不是宿主实测" |
