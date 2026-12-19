# references/planning-and-loading.md（规划范围与加载方式）
> B 类 · 原文：upstream/worldbook-design-and-writing/references/planning-and-loading.md（95 行，英文）

## 一页看懂
- **这是做什么的**：决定世界书每条放什么、分几条、用哪种加载方式（每轮都发 / 提到名字才发 / 按状态才发）。
- **它怎么做到的**：先问「模型这个场景要做什么判断」，一条一个实体，规则和它的例外放同一条；然后用决策树选：每轮要 → 蓝灯常驻；名字在最近 2 条消息里 → 绿灯关键词；看变量状态 → 在条目里用只读 EJS（模板语法，能按变量值切换文字）或再加一个「控制器」条目去读别的条目；还规定关键词扫描深度 2、递归关、状态只由 MVU 写、EJS 只读 `stat_data`、不算 token 预算。
- **在 dsh 里差在哪**：第 1、2、5 节的「想法」（小/中/大规模、一条一件事、规则带例外、谁知道什么、状态优先于闲聊提及）完全适用。但第 3、4、6 节的**机制**换了：dsh 没有蓝绿灯，不常驻的条目靠「自动注入最多 5 条 + 模型自己 `query_lorebook`」；没有「控制器 + 显式读别的条目」这套；开场白不参与关键词；EJS 条目非常驻时要关键词命中才渲染；`query_lorebook` 读到的是旧快照。
- **建议怎么改**：第 1、2、5 节几乎原样留（蓝绿换词）；第 3、4、6 节重写成 dsh 版决策树：每轮要 → 常驻（要带当前状态就 常驻 + EJS）；平时查着用 → 非常驻 + 好标题 + 常驻资料索引；会变的人物档案 → 常驻 + EJS。删「控制器 / 显式目标读取 / typed target」整段。
- **要你决定的**：
  1. 第 5 节「状态优先于闲聊提及」的八行案例表：保留当检查清单（建议保留，改成 `stat_data` 说法），还是删掉嫌太长？
  2. 决策树里要不要推荐「常驻 + EJS 当动态档案」？它每轮都渲染、会占提示词；建议只对确实随阶段变的人物这么用，其余走非常驻 + 索引。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 蓝灯常驻 | `constant: true` | 常驻纯文字条目每轮原文进系统提示（前后台都收） | 能对上，改说法 | `worldbook-entries.md:9`；_dsh-facts「世界书」 |
| 绿灯关键词 | 最近 2 条消息里命中才发 | 命中的非常驻静态条目按相关性自动注入最多 5 条（预算 8192）；其余只给标题提醒，前台 `query_lorebook` 自查 | 多了「模型自己查」这条路，所以标题要写「类别·名称」、别名写进正文、资料多时加常驻索引 | `worldbook-entries.md:10-11、18-24`；_dsh-facts |
| 扫描深度 2 / 递归关 | 要求显式设 | 默认就是 2 和关 | 不用写成必须设置 | `worldbook-activation.js:33、35` |
| 开场出场的人 | 靠关键词 | 开场白不参与扫描 | 开场里的人要常驻或进总览 | `worldbook-activation.js:185-200` |
| 只读 EJS 分支 | 条目内按 `stat_data` 切 | 内置引擎，`getvar('stat_data.路径')`；非常驻 + EJS 要关键词命中才渲染并占名额；常驻 + EJS 每次请求渲染 | 「外层没扫到里面不执行」在 dsh 同样成立；动态条目用 `query_lorebook` 读到的是快照 | _dsh-facts「世界书」「MVU」；`worldbook-entry-classification.js:69-72` |
| 控制器 + 显式目标读取、typed target | 一条控制器决定读哪几条 | 没有同名机制；插件 API 有 `registerWorldbookGate` 但只给插件用 | 整段删；长篇互斥内容用「常驻 + EJS 按阶段输出」 | _dsh-facts「正则、前端、舞台」 |
| 「MVU 写状态，EJS 只读」 | 同 | 同：后台 `mvu_submit_update` 写，EJS 读 | 原样保留 | _dsh-facts「MVU」 |
| 概率 / 粘性 / 冷却 | 新卡默认不用 | dsh 自带 10 轮冷却（防重复注入），不读 ST 的 sticky | 删「保留 sticky」之类 | `worldbook-activation.js:248、318` |
| 配对写 `worldbook/*.md` + manifest | 外部打包流程 | `tavern_lorebook` 逐条改，保存自带校验 | 删第 7 节打包段，改指内置 edit-card | `edit-card/SKILL.md:15、17` |
| 小/中/大规模 | 先让用户选 | 想法成立，不依赖平台 | 保留 | — |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| 「扫描深度 2」在 dsh 生效吗？ | 生效，且是默认值 | `worldbook-activation.js:33` |
| 递归默认关？ | 是 | `worldbook-activation.js:35` |
| 开场白是否进扫描？ | 否 | `worldbook-activation.js:198`（过滤 `greeting`） |
| 每轮最多自动注入 5 条、预算 8192？ | 以 _dsh-facts 与 `worldbook-entries.md:10` 为准（5 条）；8192 引自 _dsh-facts，本稿未再读代码 | 该数字已被前序核对过，不另验 |
| dsh 有没有「控制器」类机制？ | 工作台工具和内置 Skill 里没有；`registerWorldbookGate` 仅插件用 | _dsh-facts「正则、前端、舞台」 |
| 「常驻 + EJS」每轮渲染会不会拖慢 / 占预算？ | 会占提示词长度；渲染成本没测 | 需要真实游玩请求记录对比，谁来做：用户跑一局，我抽 `model-requests` 看长度 |
