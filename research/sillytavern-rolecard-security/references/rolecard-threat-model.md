# references/rolecard-threat-model.md（人物卡威胁模型）
> B 类 · 原文：upstream/sillytavern-rolecard-security/references/rolecard-threat-model.md（43 行，英文）

## 一页看懂
- **这是做什么的**：列出「卡里的哪些东西会跨过哪些边界」，以及要查哪几类规则、哪些情况必须拦下发布。
- **它怎么做到的**：六条信任边界（模型/用户文字、卡字段与世界书、消息 iframe 与后台脚本、父页面、远程载入与宿主扩展、开发工具），七族静态规则（DOM、执行、远程、消息、密钥、iframe、正则），再加「不执行、不导入、不联网」的非目标和发布决定。
- **在 dsh 里差在哪**：边界的类别大多对得上，但具体名词要换：没有「Tavern Helper 后台脚本」意义上的 ST 宿主扩展，却有卡包插件、舞台页面和程序型卡（dsh-rules）；iframe 分受信任与不受信任两档；MVU 不走 CDN。
- **建议怎么改**：六条边界逐条换成 dsh 的名词；七族规则保留（它们是通用的 Web 风险）；发布决定段原样保留；新增「会话信任档位」一小段。
- **要你决定的**：无，按建议改。

## ST 和 dsh 对照
| 边界 / 规则族 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 模型与用户文字进入正则/HTML | 展示正则把文字替换成 HTML | 展示正则（`markdownOnly`）同样把模型文字替换成 HTML；promptOnly 正则改写发给模型的文字 | 一致。模型输出的任意文字不能被当成可信 HTML | `SK\create-card\SKILL.md:29`；`tavern-regex-engine.js:98-99` |
| 卡字段与世界书 | 卡内字段当提示词 | 同；世界书里的 EJS / 宏会变成动态条目，被渲染执行 | 条目里出现 EJS 就等于有代码，要当脚本审 | _dsh-facts「世界书」 |
| 消息 iframe / 后台脚本 | 消息 iframe + 常驻 Helper 脚本 iframe | 消息 iframe、舞台页 iframe；受信任会话同源无 sandbox，不受信任会话 `sandbox="allow-scripts"` | 新增「会话信任档位」 | `page-contract.md:214-215` |
| 父页面 DOM 与宿主 API | 脚本可碰 `SillyTavern.getContext()` | 受信任会话可访问 `parent`；Helper 完整 | 一致，风险在受信任模式下更高 | `page-contract.md:214` |
| 远程 Git/CDN 与宿主扩展 | MVU/Zod 走 CDN | MVU 原生；页面不依赖外部网络；插件是 `.dshcard` 卡包里的 JS | 把「CDN 载入」换成「外链脚本 + 卡包插件」 | _dsh-facts「MVU」「正则、前端、舞台」 |
| 本地开发工具、发布产物 | 脚本、构建链 | 没有同类构建链；卡由 `tavern_update_card` 等工具写入 | 这条边界对 dsh 用户基本不适用，可删 | AGENTS.md |
| 七族静态规则 | TWSEC-DOM/EXEC/REMOTE/MSG/SECRET/FRAME/REGEX | 同类风险都存在；FRAME 一族要改成「检查 `trustedCardMode` 假设」 | 规则编号保留，说明改写 | 同上 |
| 发布决定 | 高危阻断、中危评审、低危可留 | 同样适用 | 原样保留 | — |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 是否有两档 iframe 信任 | 有 | `page-contract.md:214-215`（舞台页文档；说明「与正文里的卡片 HTML 相同」） |
| 世界书里的 EJS 条目是否会被执行 | 会，常驻 + EJS 每次请求渲染；非常驻 + EJS 命中才渲染 | _dsh-facts「世界书」，依据 `worldbook-entry-classification.js` |
| 宿主对消息 HTML 有没有额外净化（类似 ST 的类名加前缀） | 没查到，不下结论 | 没找到专门的净化代码，也没有真实游玩里注入测试；要确认需读 `tavern-plugin` 渲染层或在不受信任会话里放一个测试页，由之后的排查任务做 |
| 卡包插件的权限边界 | 没有额外沙箱，在本机运行，权限与普通插件相同；只受插件接口层限制 | `SK\tavern-plugin\references\plugin-api.md:106` |
