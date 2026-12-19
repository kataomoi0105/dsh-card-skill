# references/message-content-ui.md（消息内容页：信件、日记、论坛）
> B 类 · 原文：upstream/sillytavern-embedded-ui/references/message-content-ui.md（125 行，英文）

## 一页看懂
- **这是做什么的**：模型在正文里写一段固定格式的内容（一封信、一页日记、一个论坛帖），卡把它渲染成好看的页面，而不是一堆文字。
- **它怎么做到的**：三件事分开管：模型要遵守的「输出规则」（世界书条目）、把标签换成页面的「挂载/解析」（正则 + 前端脚本）、页面本身的设计。强调协议越浅越好、缺字段/没闭合/正文里出现类似标签的字都要有明确行为、不要拿旧消息补缺。
- **在 dsh 里差在哪**：「设计协议、先想清楚模型写什么」这套方法完全成立。机制上换三处：输出规则不一定非靠关键词激活（dsh 常驻条目每轮都进提示词，非常驻靠模型自己 `query_lorebook`）；挂载用卡的 `regex_scripts`，有「展示正则」和「promptOnly 正则」之分；读消息用 Helper，不是原文暗示的 ST 全局 API。
- **建议怎么改**：留下方法与表格；把「worldbook policy」链接改成指向 dsh 内置的 `create-card` 的 `worldbook-entries.md`；「Use `sillytavern-api-reference`」换成 Helper 接口（见对照表）；把「交给 runtime-debug」换成「用户在游玩里看」；补一段 iframe 尺寸声明。
- **要你决定的**：无，按建议改。（唯一可能要斟酌：dsh 里流式输出时正则怎么处理没写完的标签，见验证结果第 3 条。）

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 模型输出规则放哪 | 世界书条目，要考虑关键词激活、位置 D0、order | 常驻条目每轮原文进提示词；非常驻靠 `query_lorebook` 按需读；关键词命中的静态条目自动注入最多 5 条 | 「关键词必须在生成前就在」的提醒仍对（关键词扫描只扫已有内容）；但「不要硬写 D0/order」这一点在 dsh 没有位置/order，整句可删。输出规则最稳的做法是写成常驻条目 | _dsh-facts「世界书」；`SK\create-card\references\worldbook-entries.md` |
| 把标签变成页面 | regex 脚本 + Tavern Helper 前端 | `extensions.regex_scripts`；展示正则只改显示、promptOnly 正则只改发给模型的内容 | 原文「记录 regex 只是挂载还是也改内容、展示/提示词作用域」逐字适用，且 dsh 有明确的两种正则 | `SK\create-card\SKILL.md`；`mvu-format.md` 第 3 节的两条示例正则 |
| 在页面里读原始消息 | 经 `sillytavern-api-reference` 选 API | 同一个 Tavern Helper：`getChatMessages` / `setChatMessages` 等 | 接口名按上游 Helper 写；不需要另一个 api-reference Skill | `SK\stage\references\page-contract.md`「Helper」 |
| 点按钮发玩家消息 | 正常发送流程 | `triggerSlash('/send 文字|/trigger')`；开场页 slash 只接受这个形式 | 「按钮不等于发送、防重复提交、失败要显示」全部适用；发送写法固定 | _dsh-facts；page-contract.md「Helper」表第一行 |
| 页面载体 | 消息 iframe | 正文 iframe，用 `<meta name="dsh-tavern-frame" content=…>` 声明高度模式 | 原文「按窄容器设计」要补上这条声明，长内容用 `content`，整页应用用 `viewport` | `SK\debug-card\references\frame-sizing.md` |
| 图片资源 | 自己决定图床 | 卡绑定的素材包：正文里 `window.DshCardAssets.asset({kind,id,…})` 返回 blob URL | 「别发明 URL、给兜底」适用，多了一条合法来源：素材包 | page-contract.md 末段 |
| 未写完的流式内容 | 记录流式时页面显示什么 | 生成是整段返回后再模拟流式（Helper 的 `generate`）；正文显示时的行为取决于正则 | 见验证 3 | page-contract.md「Helper」 |
| 实机验收 | 交给 `sillytavern-runtime-debug` | 无；`tavern_validate_card` 只做静态校验 | 删掉交接，改成「列出要用户亲自玩一遍的案例」 | `TP\prompts\card-workspace.md` |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| 「关键词要在生成前就可用」在 dsh 里还对吗 | 对，但更好的做法是常驻条目 | 关键词命中靠扫描（默认深度 2，开场白不参与），见 _dsh-facts |
| 正文里 HTML 在 iframe 里能否访问 Helper | 能，和舞台页同一套 | page-contract.md「页面框和文字模式里的卡片 HTML 是同一个」 |
| 模型还没写完标签时，展示正则会怎样 | 没法在不跑游戏的情况下定论。要验证得用户开一局，让模型输出一半被截断（或停止生成）的内容，看页面是否出现半截 HTML | 需要真实运行；我这边不运行酒馆。负责人：用户在游玩里看；方法：在卡的正文里让模型故意只写开头标签 |
| 原文的 `sillytavern-api-reference`、`tavern-card-builder/lorebook-and-prompts` 链接 | 第一个不存在；第二个会对应到 `tavern-card-builder` 改写版，链接可保留 | AGENTS.md「结构照原版」 |
