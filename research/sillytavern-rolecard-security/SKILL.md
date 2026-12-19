# SillyTavern Rolecard Security / SKILL.md（人物卡安全审查）
> B 类 · 原文：upstream/sillytavern-rolecard-security/SKILL.md（90 行，英文）

## 一页看懂
- **这是做什么的**：在导入或发布一张卡之前，只读地检查卡里有没有危险东西：会执行任意代码的写法、从网上拉脚本、乱发消息给外层页面、写死的密钥、容易卡死的正则。
- **它怎么做到的**：先划边界（哪些文件、哈希、排除项），再跑 `audit-rolecard-security.mjs` 扫描并输出脱敏报告，和「已批准基线」对比；人工分诊每条发现是否真的能被不可信数据触达，最后给发布建议。全程不执行可疑代码，不泄露密钥值。
- **在 dsh 里差在哪**：扫描脚本和基线脚本没有；但「卡是一条供应链，要只读先查」的立场对 dsh 同样成立，而且 dsh 的卡能带 HTML、EJS、正则、舞台页面，甚至 `.dshcard` 里的 JS 插件，攻击面不比 ST 小。dsh 还有自己的隔离模型：受信任会话和不受信任会话（见下表），审查时要先问「这张卡会在哪种会话里跑」。
- **建议怎么改**：保留「划边界 → 只读扫描 → 分诊 → 报告」的流程；把脚本步骤改成「用 Grep 在导出的卡 JSON 里查这批模式」，给出需要查的模式清单；报告格式沿用 security-findings-contract（已放在 `skills/` 里）。「不执行、不导入、不联网、不展示密钥」这几条原样保留。
- **要你决定的**：
  1. 这份 Skill 是只给「审别人发来的卡」用，还是也给「自己做完卡的发布前自查」用？前者要强调不要导入；后者可以允许在本地测试局里验证。我倾向两者都覆盖，但开头先问用户是哪种。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 扫描脚本 | audit-rolecard-security.mjs，输出 JSON 报告 | 没有 | 改为用 Grep 对卡 JSON 查固定模式清单；人工记录用 findings-contract 格式 | 用户 Skill 只能打包 Markdown（`SK\create-skill\SKILL.md:29`） |
| 读卡内容 | 读 PNG/JSON | `tavern_read_card`（`field` / `raw` 读正则、脚本、扩展）、`tavern_lorebook` 读世界书 | 工具现成，读法写进 Skill | `debug-card/references/evidence.md`（人物卡及关联资源表） |
| 消息里的 HTML 隔离 | 宿主对消息 HTML 做净化，卡页面在 iframe | 消息和舞台页面里的 HTML 都在 iframe 里；受信任会话（`trustedCardMode`，默认开）同源、无 sandbox、可访问 `parent`；不受信任会话带 `sandbox="allow-scripts"`，读写父页面会抛错 | 审查时先看「这张卡在哪种模式」，默认就是受信任，风险高于原文假设 | `SK\stage\references\page-contract.md:214-215` |
| 远程脚本 / CDN | Git/CDN 载入 MVU、Zod 等 | dsh 的 MVU 是原生的，不从 CDN 加载；舞台页不应依赖外部网络资源 | 卡里出现 CDN 脚本本身就是可疑信号 | _dsh-facts「MVU」；`page-contract.md:221` |
| 通配符 postMessage | 扫描 `postMessage('*')` | `parent.postMessage` 在不受信任会话里仍可用 | 同样要查，来源校验写法相同 | `page-contract.md:215` |
| 插件 | 无（扩展由用户自己装） | `.dshcard` 卡包可带 JS 插件，接口在 `plugin-api.js` | dsh 独有攻击面，原文没有，需要补一节：卡包里的插件在本机运行，权限与普通插件相同，要单独审 | _dsh-facts「正则、前端、舞台」 |
| 正则 ReDoS | 查嵌套量词 | 正则引擎逐条运行 `new RegExp`，出错只记警告 | 同样适用 | `tavern-regex-engine.js:163-184` |
| 密钥 | 查疑似凭据的字面量 | 凭据在宿主的安全凭据库，卡里不应有 | 保留规则，且报告里不展示值 | `SK\tavern-plugin\references\plugin-api-game.md:698` |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 里消息 HTML 是不是在 iframe 中运行 | 是 | _dsh-facts；`page-contract.md:208`（html 与正文里的卡片 HTML 同一条路径、装进 iframe） |
| 默认会话是不是受信任 | 是，`trustedCardMode` 默认开启 | `page-contract.md:214` |
| 受信任模式下卡页能否读写父页面 | 能，同源且无 sandbox | 同上；没有实际跑一个测试卡验证，是据 Skill 文档陈述 |
| dsh 的卡包插件有没有权限边界 | 没有额外沙箱：卡内插件在本机运行代码，权限和普通插件一样，Tavern 只在插件接口层限制（只在本卡的局里生效、跨局调用被拒） | `SK\tavern-plugin\references\plugin-api.md:100-106`。所以审查含 `plugins/` 的 `.dshcard` 要当作可执行程序，Skill 里要写明 |
| 用 Grep 能不能替代扫描脚本 | 能覆盖常见模式（innerHTML、eval、`new Function`、`postMessage`、`<script src=`） | 这些都是纯文本模式；会漏掉经 JSON 转义或拼接生成的写法，这点要写进 Skill 的限制说明 |
