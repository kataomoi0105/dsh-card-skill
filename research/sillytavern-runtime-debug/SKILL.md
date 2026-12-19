# SillyTavern Runtime Debug / SKILL.md（真实运行环境排查）
> B 类 · 原文：upstream/sillytavern-runtime-debug/SKILL.md（299 行，英文）。对做卡有用，但约一半内容（浏览器驱动、OCE、实时重载）是 ST 专属。

## 一页看懂
- **这是做什么的**：卡「看起来写对了」不算数，要在真实酒馆里复现、取证、分层定位，最后用证据收尾。
- **它怎么做到的**：用浏览器驱动（Playwright / CDP 等）打开真酒馆，收 console、遍历 iframe、读 DOM 和样式；把故障按「导入 → 卡字段与正则 → 消息渲染 → 脚本 iframe → 全局初始化 → 变量/世界书数据 → DOM 绑定 → 布局交互」逐层排；每次只做一个动作、重复一次区分稳定故障和时序问题；用新开的聊天测，避免旧缓存遮挡；最后给一张验收矩阵。
- **在 dsh 里差在哪**：dsh 的 Agent 没有浏览器、终端，只能用 Tavern 工具读**已保存的游玩记录**（debug-card 开头写明）。「按层逐段定位」「一次一个动作」「别拿预览当证据」「区分三种验证」这套方法完全通用，且 debug-card 已经覆盖了大半；ST 专属的是浏览器驱动、Tavern Helper 实时重载、OCE 控制台、Git/CDN 加载器、Zod 注册。
- **建议怎么改**：不新建一份重复 debug-card 的 Skill。把「方法」那几节（复现原则、分层顺序、验收矩阵的列、报告格式）压缩成放进 tavern-card-builder 的一页「写完怎么自查」，并指向内置 `debug-card`；删掉驱动能力清单、实时重载链、OCE、regional loader 等段落。
- **要你决定的**：
  1. 保留成独立的一页，还是只在 SKILL.md 里加一句「出了问题交给 debug-card」就行？我倾向后者，除非你想让 Skill 在「做完卡后的自查」阶段主动给一张检查清单。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 取证方式 | 浏览器驱动实时读 DOM / console / 网络 | 读已保存记录：`tavern_read_play_chat` 的 overview / turns / input / source / display / iframe / request / worldbook / tavern / diagnostics 等层 | 不能实时操作，改成「先读证据，缺什么让用户复现再读」 | `debug-card/SKILL.md`；`references/evidence.md` |
| iframe 里的情况 | 枚举 frame、读 computed style | `iframe` 层是已采集的 DOM、控制台、网络、错误；没有记录不等于没有故障 | 说法要换成「已采集记录」 | `evidence.md`「按症状选层」 |
| 一次一个动作、重复一次 | 区分稳定故障和时序问题 | 「随机性问题报告实际观察到的次数，一次成功不证明问题消失」 | 同样成立 | `debug-card/SKILL.md`「定位原因」 |
| 用新聊天测试 | 旧 DOM、缓存会遮挡结果 | 开局选中的开场会立刻存成第 0 楼；游玩存档按快照重建 | 新开一局测依然是好建议；当前卡与游玩快照可能不一致，先核对 | _dsh-facts「正则、前端、舞台」；`debug-card/SKILL.md`「定位原因」 |
| 分层顺序 | 导入→正则→渲染→脚本→全局→数据→DOM→交互 | 输入→模型原文→Session→展示→后台状态 | 层名不同，思路一致 | `debug-card/SKILL.md`「定位原因」 |
| 实时重载（watcher + Helper） | 源码改了自动重载 iframe | 有「原存档更新与迁移」，`tavern_update_card` 后卡自动重载（有 `card-auto-reload.js`） | 机制不同，指向 debug-card 的 live-update | `debug-card/references/live-update.md`；`lib/domain/card-auto-reload.js` |
| 视口 / 高度 | 改 viewport 做窄屏测试 | iframe 高度有 content / viewport / fixed 三种声明，100vh 会出黑条 | 专门一份 frame-sizing | `debug-card/references/frame-sizing.md`；_dsh-facts |
| OCE 控制台、6 位配对码 | ST-Overclocking Engine 专属 | 没有 | 整段删（见 oce-lan-pin-debug.md 的分类 C） | — |
| MVU / Zod / Git-CDN 加载器检查 | 检查远程模块是否真的执行 | MVU 原生，无 CDN、无 Zod；检查看 `tavern` 层的 settleStatus / settleError | 整段换成 dsh 的结算检查 | `evidence.md`（tavern 层）；_dsh-facts「MVU」 |
| 验收矩阵 | 导入、依赖、新聊天、console、DOM、样式、交互、数据、生命周期、响应式、安全 | 同样的列大多能用，证据来源不同 | 保留列，换证据来源 | `debug-card/SKILL.md`「修复」（三种验证：静态规则检查、对照记录、真实游玩） |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh Agent 能不能开浏览器 | 不能（只有 Tavern 工具） | `debug-card/SKILL.md` 第一段 |
| debug-card 是否已覆盖「方法」部分 | 覆盖了归属判断、锁定现象、定位、修复、报告 | 逐节读了 `debug-card/SKILL.md`（59 行） |
| 「验收矩阵」里哪些列在 dsh 里无法由 Agent 自己验证 | 响应式、真实交互、生命周期（切聊天/滑动后监听器是否重复） | 这些在浏览器里发生，不在可读证据里；`debug-card` 的做法是如实说明边界并请用户操作后再读，Skill 里照写 |
| 原文引用的 `sillytavern-embedded-ui` 等兄弟 Skill 链接 | 保持原样 | AGENTS.md「原文里互相引用的链接照原样保留」 |
