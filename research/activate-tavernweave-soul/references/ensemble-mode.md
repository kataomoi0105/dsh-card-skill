# references/ensemble-mode.md（Soul 三席联席）
> B 类 · 原文：upstream/activate-tavernweave-soul/references/ensemble-mode.md（18 行，中文）

## 一页看懂
- **这是做什么的**：脑暴时让一个 AI 轮流戴三顶帽子（阿瞳看创作和用户价值、MTTT.sir 看技术边界和证据、强尼看视觉），再由「本轮收束」合并，防止脑暴发散。
- **它怎么做到的**：规定三个席位的标签和分工，每轮最多 4 个决策，只聊当前一个方向，其余灵感进「Parking Lot」，并要求联席时同时路由到 `$orchestrate-project-blueprint`。
- **在 dsh 里差在哪**：「四态决策、方向余额、Parking Lot」这些账本词来自 orchestrate-project-blueprint，不是这个文件自带的。那个 skill 在 dsh 是否保留还没定，联席没它就缺了收束账本。
- **建议怎么改**：两种做法选一。(a) 把账本的最小版本直接写进本文件（每轮列「已定 / 待定 / 暂放」三栏），不依赖别的 skill；(b) 等 blueprint 定稿后保持原样引用。我推荐 (a)，因为这个文件只有 18 行，自带三栏账本能独立使用，也符合你「一小步一小步来」的习惯。
- **要你决定的**：
  1. 选 (a) 还是 (b)。
  2. 强尼席位在没有前端可评时，原文已写「支持阿瞳给轻量方案」，做卡场景（纯文字卡）几乎都是这种情况。要不要干脆把联席改成两席（阿瞳 + MTTT.sir）？

## ST 和 dsh 对照
| 功能 | ST / TW 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 脑暴账本 | `$orchestrate-project-blueprint` 维护四态决策与方向余额 | 没有对应机制；工作台是单 Agent 对话 | 要么自带简版账本，要么引用蓝图 skill | 见 _dsh-facts（无相关工具） |
| 「同一 Agent 三个镜头」 | 一个 Agent 用标签区分 | dsh 工作台也是单 Agent，没有多 Agent 并行脑暴机制 | 一致，无需改 | `TP\prompts\card-workspace.md` 只描述单个工作台 Agent |
| 强尼只在前端发言 | 前端指 ST 状态栏、开场页 | dsh 对应的是舞台页面、面板、开场 HTML | 说法换成 dsh 的 | 见 _dsh-facts「正则、前端、舞台」 |
| 退出口令 | 任一 Soul 退出口令关闭全部席位 | 同 | 一致 | SKILL.md B 稿 |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| 三席在 DeepSeek 上会不会串味、每席都变成一样 | 现在没法验证 | 需要真实对话测试：装好后开「脑暴模式，Soul 联席」，聊一个角色设定，看三席内容是否真有分工。由你或我在装好后试一次 |
| 每轮上限「合计 4 个决策」是否合适 | 属于口味，没有对错 | 原文数字，可以先照用，试玩觉得吵再调 |
| blueprint skill 在 dsh 是否保留 | 本批次无法确定 | 另一批次 `research/orchestrate-project-blueprint/_classify.json` 尚不存在 |
