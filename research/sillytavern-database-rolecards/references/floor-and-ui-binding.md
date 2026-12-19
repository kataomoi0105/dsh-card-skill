# references/floor-and-ui-binding.md（楼层存储与界面绑定）
> B 类 · 原文：upstream/sillytavern-database-rolecards/references/floor-and-ui-binding.md（63 行，英文）

## 一页看懂
- **这是做什么的**：规定变量存在"每层楼"里，状态栏、控制中心、脚本、提示词怎么读它；每个字段只许一个写入者；并列出一张真机验收表（新聊天初始化、编辑、重 roll、切聊天、重载、迁移……）。
- **它怎么做到的**：用 `Mvu.getMvuData({type:'message', message_id})` 读，用更新函数写，监听 `MESSAGE_UPDATED / SWIPED / EDITED / DELETED` 和 MVU 更新事件来刷新界面。
- **在 dsh 里差在哪**：思路一致，接口名有一部分相同（面板读 `Mvu.getMvuData({type:'message',message_id:'latest'}).stat_data`，用 `eventOn(Mvu.events.VARIABLE_UPDATE_ENDED, fn)` 刷新），但 dsh 有两个关键不同：前台模型默认看不到变量当前值；写入者有三种（后台 `mvu_submit_update`、规则引擎 `tavern_check`、迁移声明），"单一写入者"要按这三种重新定义。
- **建议怎么改**：保留"读写归属表 + 只读消费者不得写 + 验收清单"，把接口与事件名换成 dsh 的，加一节"前台怎么拿到变量"（常驻 + EJS 或 `tavern_read_variables`）；验收清单换成 dsh 的几项（新开局、下一轮结算、回退、swipe、应用变化到当前游戏）。
- **要你决定的**：
  1. 规则类卡里"后台模型"和"规则引擎"同时有权写变量时，默认谁优先？建议写成：程序算的字段（数值、背包）只归规则引擎，剧情类字段归后台。
  2. 验收清单用哪几项当 dsh 的标准？建议直接取下表第 6 行的那几项。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 读当前楼变量 | `Mvu.getMvuData({type:'message', message_id})` | 面板里 `Mvu.getMvuData({type:'message',message_id:'latest'}).stat_data` | 基本相同，用 `'latest'` | 见 _dsh-facts「MVU」`SK\card-to-mvu\references\mvu-format.md` |
| 刷新时机 | MESSAGE_* 事件 + MVU 更新事件 | `eventOn(Mvu.events.VARIABLE_UPDATE_ENDED, fn)` | 事件名不同，以 MVU 事件为主 | 同上 |
| 提示词读变量（`@D2` 投影） | 世界书里 `{{format_message_variable::stat_data}}` | 前台默认不给变量值，只给路径目录；想每轮送进提示词用"常驻 + EJS"的 `getvar('stat_data.路径')` | 重要差别，必须写进指南 | 见 _dsh-facts；`TP\lib\domain\session-variable-directory.js:13` |
| 写变量 | 酒馆助手脚本或模型输出 JSONPatch | 后台 `mvu_submit_update`（路径相对 `stat_data`）；规则卡由 `tavern_check` 程序写 | 写入者三种；脚本直接写是否可行没有证据，建议不用 | 见 _dsh-facts |
| 只读消费者不得写 | 状态栏、世界书 EJS 只读 | 同样；EJS 展示时预览写入被隔离 | 一致 | `SK\debug-card\references\live-update.md` |
| 初始化与迁移写入要有边界 | 新聊天门禁、版本跳变 | 开局写 `<initvar>`；迁移用声明，只跑一次，不重新执行开场初始化 | dsh 已内置边界 | 同上 |
| 隐藏数值（迷雾、趋势） | 无 | `mvuVisibility` 的 masked/trend/tiered 只影响面板，不进提示词 | dsh 特有，可作为界面消费者的一种 | 见 _dsh-facts |
| 真机验收 8 项 | 新聊天、后续楼更新、编辑、swipe、切聊天、重载、两界面一致、旧存档迁移 | dsh 验收："原 chat 不变、已有正文不变、当前数值延续、新状态栏出现、刷新不重复触发 EJS 副作用、新一轮结算成功、回退后数值正确" | 取 dsh 自己那份即可 | `live-update.md`「验收」 |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 面板读变量的接口对不对？ | 对，有明文 | `SK\card-to-mvu\references\mvu-format.md`（_dsh-facts 已引用） |
| MESSAGE_SWIPED 之类事件在 dsh 的面板里可用吗？ | 没有证据 | 需要在一张卡里写个监听打印日志，在游玩区 swipe 一次；建议以 MVU 事件为准，不依赖 |
| 前台默认看不到变量值 | 成立 | `TP\lib\domain\session-variable-directory.js:13` |
