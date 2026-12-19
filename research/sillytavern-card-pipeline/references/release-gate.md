# references/release-gate.md（改动验证与发布关卡）
> B 类 · 原文：upstream/sillytavern-card-pipeline/references/release-gate.md（144 行，英文）

## 一页看懂
- **这是做什么的**：规定"改了什么就查什么"（改世界书只查世界书，改变量要查整条字段链），以及发布前要过的一串关卡；最重要的原则是把"离线检查通过"和"真的在酒馆里跑过"分开，不混成一个"完成"。
- **它怎么做到的**：靠 `tw_card.py` 打包出 JSON + PNG，再逐项对账（版本、世界书绑定、PNG 里的载荷是否和 JSON 一致），最后人工进 ST 导入、新开聊天验证。
- **在 dsh 里差在哪**：dsh 没有 PNG 载荷嵌入和世界书绑定对账这一半（卡直接存成 JSON；交付是 `.dshcard` 卡包）；但"按改动面选检查"和"三种状态分开报"的骨架完全适用，而且 dsh 已有现成的检查工具。
- **建议怎么改**：保留"改动面→最低证据"那张表和"准备/候选/验收"三态，把里面的 ST 步骤换成 dsh 的：`tavern_validate_card`（静态格式）→ 在游玩区开新局看开场与 MVU → 用 `.dshcard` 导出后重新导入检查。PNG/ccv3 相关整段删掉。
- **要你决定的**：
  1. 发布前"重新导入 `.dshcard` 再看一遍封面和素材"要不要定成必做步骤？（`create-dsh-card` 已经这样要求，见 SKILL.md 的"交付"。）
  2. "必须人工点头才算 accepted"这条要保留吗？（建议保留，对应"当场验证"的习惯。）

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 静态格式检查 | 解析 JSON、card-spec 校验 | `tavern_validate_card`；`tavern_update_card` 等保存时自动带校验 | 只查格式，不跑正则/脚本/MVU 结算，不能当"运行成功" | `TP\prompts\card-workspace.md:10`；`TP\lib\domain\card-validation.js:69` |
| 变量改动要走整条字段链 | 初值→更新协议→读取→UI 逐项追踪 | 同样适用：`<initvar>` 初值、`[mvu_update]` 规则、`<mvu-status/>` 面板要一致；改名要写迁移声明 | 原则直接可用 | 见 _dsh-facts「MVU」；`SK\debug-card\references\live-update.md` |
| 正则/内嵌 UI 改动 | 语法、占位符约定，"真机验收待做" | 展示正则、promptOnly 正则在卡的 `regex_scripts`；消息 HTML 在 iframe 里跑，要留意 `100vh` 黑条 | 检查项换成 dsh 的 iframe 注意事项 | 见 _dsh-facts「正则、前端、舞台」 |
| 打包 JSON + PNG、PNG 载荷对账、ccv3 | `tw_card.py export` | 不适用：dsh 交付 `.dshcard` ZIP；含程序插件用 `tavern_pack_dshcard`，普通卡从人物卡库导出 | 整段删除，换成"导出后重新导入" | `SK\create-dsh-card\SKILL.md`（工作流程第 5 步、交付） |
| 世界书版本绑定、拒绝旧版本 | 逐项比对 | 世界书内置在卡里，没有"旧同名书"问题（独立绑定的世界书除外） | 大部分不需要 | `TP\lib\domain\card-validation.js:53` |
| 真机验收（导入、新聊天、开场、世界书激活、MVU 更新、正则渲染） | 在 ST 里人工做 | 在 dsh 里开新局；改完想在原存档验证用"应用变化到当前游戏" | 做法不同，三态报告不变 | `SK\debug-card\references\live-update.md` |
| 不准手改产物让审计通过 | 修源再重打包 | 同理：卡 JSON 就是源，直接改源并重新校验 | 原则成立 | 见 `card-workspace.md:10` |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| `tavern_validate_card` 能代替"离线候选关卡"吗？ | 只能代替其中"格式"一项 | 代码自己写明不跑正则、脚本、MVU（`card-validation.js:69`） |
| `.dshcard` 导出后重新导入的步骤存在吗？ | 存在，`create-dsh-card` 要求交付前重新导入 | `SK\create-dsh-card\SKILL.md` 交付节 |
| 是否有自动化的"JSON 与卡包一致性"检查？ | 只有针对程序型插件卡的：`tavern_pack_dshcard` 做语法检查、离线冒烟、10 条红线断言再打包；普通卡没有对应的自动对账，靠"导出后重新导入"人工看 | `TP\lib\tools\card-migration.js:142-143` |
