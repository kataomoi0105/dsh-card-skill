# references/worldbook-isolated-runtime-checks.md（世界书最小隔离验证）
> B 类 · 原文：upstream/sillytavern-runtime-debug/references/worldbook-isolated-runtime-checks.md（64 行，中文）

## 一页看懂
- **这是做什么的**：世界书条目写好了，怎么**证明**它真的进了发给模型的请求、条件分支按预期走、写入失败时状态没被搞坏。给出十个最小用例和一张观察记录表。
- **它怎么做到的**：用新建的隔离聊天和自写的短文，逐个用例观察「入口 → 条件 → 读取 → 输出 → 最终请求」；把「运行侧组装是否通过」和「模型回答是否合理」分成两层状态记录；静态夹具和单元测试不能当成真酒馆通过。
- **在 dsh 里差在哪**：思路完全成立，而且 dsh 的证据比 ST 更好拿：游玩记录里有 `worldbook` 层（哪些条目被自动注入、提醒、检索命中）、`request` 层（真实发给模型的内容）、`tavern` 层（preparedWorldBook、结算状态）。差别在机制：dsh 没有 ST 的「原生递归、入口、sticky」，条目是常驻 / 关键词注入（≤5 条）/ 模型 `query_lorebook` 三条路，MVU 是原生的。
- **建议怎么改**：保留「隔离、一次一个契约、预期与实测分开、模型层与运行层分开」；十个用例改成 dsh 的版本（见下）；观察记录表保留字段语义，证据来源换成 dsh 的层；删掉仓库级 node 测试和 `.json` 夹具文件的引用。
- **要你决定的**：
  1. 要不要保留「两层状态（运行 / 模型）」的记录格式？对小白用户偏重。我倾向只留一句话：「请求组装对了」和「模型回答对了」是两件事，分开说。

## ST 和 dsh 对照
| 用例（原文） | dsh 里怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|
| 原生命中 / 未命中 | 新开一局，故意让一条关键词命中、一条不命中；读 `worldbook` 层看注入、提醒、未命中 | 「未命中」要区分：没命中关键词、被预算截断、模型没调 `query_lorebook`、条目被禁用 | `debug-card/references/evidence.md`（世界书未注入） |
| 条件真 / 假 / 缺值 | 用常驻 + EJS 条目读变量；`getvar` 读到缺值时看输出 | 缺值不等于 false，仍成立；用 `tavern_read_variables` 先确认变量有没有 | _dsh-facts「MVU」 |
| 入口不可达 | 非常驻 + EJS 要关键词命中才渲染；没命中就不渲染 | 即 dsh 的「入口」是关键词命中；`query_lorebook` 读到的可能是旧快照 | _dsh-facts「世界书」 |
| 显式读取（存在 / 禁用 / 缺失） | 模型用 `query_lorebook` 的 read / search / list | 禁用条目是否能读到，没有现成结论 | 见验证结果 |
| 初始化与一致性 | `<initvar>` 开场末尾；缺值时看 `tavern` 层的 settleStatus | 路径 / 类型缺失由后台提交时报错 | _dsh-facts「MVU」 |
| 写入失败 | `mvu_submit_update` 被限制（`$meta.limits`）拒绝时，看 `tavern` 层 settleError，变量应保持原样 | 限制范围以 `$meta.limits` 为准，没有数组长度限制 | _dsh-facts「MVU」 |
| 交界重复 | 常驻条目与关键词注入互不重叠（关键词只选非常驻） | 这一类用例大部分不需要 | `worldbook-recall.js:440, 454` |
| 预算 | 注入预算 8192、≤5 条；超额的只给标题提醒 | 用例改成「放 7 条都命中，看哪 5 条被注入」 | _dsh-facts「世界书」 |
| 只读投影 | 前台看不到变量值，除非常驻 + EJS 或 `tavern_read_variables` | 「投影」在 dsh 就是 EJS 的输出 | _dsh-facts「MVU」 |
| 观察记录 | 用 JSON 记录 caseId、environment、input、expected、observed… | 记录字段可保留，来源换成各层名 | `evidence.md` |
| 重生成 / swipe / 编辑 / 回退 | 分别记录前后状态 | dsh 的 turn 有分支和候选（`candidates`、`branchId`），具体回滚行为没有现成结论 | `evidence.md`（tavern 层 candidates） |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 能不能拿到「最终请求」 | 能，`request` 层读该轮真实模型请求记录 | `debug-card/references/evidence.md`（可取得的日志和状态） |
| dsh 能不能知道哪些条目被注入 | 能，`worldbook` 层 | 同上 |
| 禁用条目能否被 `query_lorebook` 读到 | 没有现成结论 | 需要新开一局放一个禁用条目、让模型 read 一次再看 `request` / `worldbook` 层。只读证据的 Agent 做不了（debug-card 不自己发起测试），由用户在游玩页操作后再读 |
| 重生成 / 回退时 MVU 补丁会不会重复应用 | 没有现成结论 | 同上，需要真实游玩里造一次再读 `tavern` 层的 candidates / nativeCommits |
| 仓库级 node 测试能不能在 dsh 跑 | 不能，也不需要 | 用户 Skill 只能打包 Markdown（`SK\create-skill\SKILL.md:29`） |
