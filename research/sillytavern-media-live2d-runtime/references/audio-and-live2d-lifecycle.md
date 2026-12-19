# references/audio-and-live2d-lifecycle.md（音频与 Live2D 生命周期）
> B 类 · 原文：upstream/sillytavern-media-live2d-runtime/references/audio-and-live2d-lifecycle.md（51 行，英文）

## 一页看懂
- **这是做什么的**：规定"有申请就要有释放"：放音乐、加载 Live2D、监听事件、计时器、WebGL 画布，都要成对写好清理；换聊天、重新渲染多次都要安全（幂等）；还给了一张真机验收表。
- **它怎么做到的**：用酒馆事件（`CHAT_CHANGED`、`MESSAGE_SWIPED`、`PAGEHIDE` 等）和 Tavern Helper 音频函数（`playAudio` / `pauseAudio` / `setAudioSettings`）在卡脚本里手动配对。
- **在 dsh 里差在哪**：用舞台的素材和内置播放器时，生命周期由舞台管，卡作者没有可写的"清理钩子"；只有卡自带的页面（舞台整页 HTML、消息里的 HTML）里自己写的监听、计时器、画布才需要自己配对清理。
- **建议怎么改**：并入"卡页面的写法规矩"：页面里自己创建的监听器、计时器、observer、canvas 要在页面卸载时清理，重渲染要幂等（这条原则通用）；音频/Live2D 事件名、`playAudio` 全部删，指向 `stage`。
- **要你决定的**：无，按建议改。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 放/停音乐 | `playAudio` / `pauseAudio` | 导演每轮选 BGM；进入 showOn 页（标题页、开场页）时配音停在原处，BGM 与环境音不受影响 | 播放由舞台控制，不由卡脚本控制 | `SK\stage\references\page-contract.md:166` |
| 页面里的声音 | 脚本直接放 | `sound(name)`、`data-dsh-sound`、`sound({kind:'sfx',id})` | 走舞台播放器，跟随音量与静音 | `page-contract.md:117-118,140` |
| Live2D 加载/释放/动作/表情 | `load-live2d` / `dispose-live2d` / `set-live2d-motion` | 素材 `emotionMap`（每个差分对应表情/动作），舞台负责显示 | 卡作者只配映射 | `asset-live2d-spine.md` |
| 事件（CHAT_CHANGED、MESSAGE_SWIPED…） | 酒馆事件 | MVU 面板用 `VARIABLE_UPDATE_ENDED`；舞台面板用 `render({capabilities, stage})`，卸载后不再收通知 | 事件体系不同 | `page-contract.md:237`；见 _dsh-facts |
| 页面隔离与卸载 | iframe + `pagehide` | 覆盖层里的 iframe，`sandbox="allow-scripts"`；面板卸载后不能用旧引用推进 | 清理照样要写，但时机由 dsh 的面板生命周期给 | `page-contract.md:212-238` |
| 重渲染幂等 | 要求 | 刷新不能重复触发 EJS 副作用（验收项） | 一致 | `SK\debug-card\references\live-update.md`「验收」 |
| 真机验收表 6 项 | 含 MIME/CORS/autoplay/WebGL 丢失 | 实际可做的：切换聊天后无残留声音、舞台退出后模型/声音消失、没装 Live2D 运行库时退到静态图 | 简化为可操作的 3 项 | `asset-live2d-spine.md`「运行库」 |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| 舞台退出时 BGM、环境音会停吗？ | 文档只说"showOn 页打开时 BGM 和环境音不受影响"，退出行为没写 | 需要实际进出舞台听一次；这需要用户在游玩区操作，我无法在这里验证 |
| 卡 HTML 里自建的计时器在消息被删后会不会继续跑？ | 没有证据 | 需要一张测试卡（页面里 `setInterval` 打日志）删消息后看控制台，可由用户用 `debug-card` 的 evidence 流程做 |
