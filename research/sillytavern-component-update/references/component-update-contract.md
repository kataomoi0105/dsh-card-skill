# references/component-update-contract.md（组件更新合同）
> B 类 · 原文：upstream/sillytavern-component-update/references/component-update-contract.md（63 行，英文）

## 一页看懂
- **这是做什么的**：只改卡里的一个小零件（一条正则、一个脚本、一本世界书）时，只交付这一个零件，不顺手重打整张卡；改动要不碰其他东西（未知字段、顺序、启用状态、按钮、ID 都原样保留）。
- **它怎么做到的**：`tw_card.py export-item` 把单个零件导成 ST 能导入的 JSON 文件；整卡打包另走 `card-pipeline`。
- **在 dsh 里差在哪**：dsh 里改零件是直接对卡文件动手：`tavern_update_card`（`rawOperations` 按 JSON Pointer 只 set/delete 指定位置）、`tavern_lorebook`、`tavern_replace_card_text`（可用 `pointers` 限定范围、`expectedCount` 防误改）。"导出单个零件 JSON 再手动导入"这一步在 dsh 工作台里没有对应工具，也基本不需要。
- **建议怎么改**：保留"最小改动 + 保留项清单"这部分（写成 dsh 版的"改零件守则"），删掉 `tw_card.py` 和 full-card/component 两种交付模式的区分；把验证步骤换成「改完用保存回执里的校验结果 + 想在原存档看效果时用『应用变化到当前游戏』」。
- **要你决定的**：
  1. 要不要在 dsh 里补一个"导出单条正则/脚本"的能力（给人分享片段用）？现在只能整卡导出 `.dshcard`。
  2. 无其他，其余按建议改。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 只改一个零件 | `export-item` 导出单件 JSON，热导入测试 | 对卡文件做最小修改，保存时自动校验 | 不产生中间文件；"不碰别处"靠指针范围保证 | `TP\lib\tools\card-editing.js:21,41-49,93-100` |
| 保留未知字段、顺序、启用状态 | 契约要求原样保留 | `rawOperations` 只改指定 JSON Pointer，其余不动 | 同一原则，天然满足 | 同上 |
| 整卡重建的交接（full-card） | 交给 card-pipeline 打包 | 没有"打包"步，卡文件即成品；交付 `.dshcard` 见 `create-dsh-card` | 这一节不适用 | `SK\create-dsh-card\SKILL.md` |
| 在原存档里试效果 | 重新导入 + 开新聊天 | 「应用变化到当前游戏」：状态栏、EJS、世界书、变量结构预检后原子应用，原存档不变 | 比 ST 更方便；改正则/状态栏时要保留 id | `SK\debug-card\references\live-update.md` |
| 改名/删字段后的存档兼容 | 契约只说"保留" | 要在同一次修改里写 `stateMigrations`，否则旧存档的值搬不过去 | dsh 版要补这条守则 | `SK\debug-card\references\live-update.md`（变量迁移声明） |
| 公开 JSON 里不放私人路径、密钥 | 要求检查 | 同样适用；`.dshcard` 导出不含语音密钥等，但卡里手写的内容会原样导出 | 原则可直接保留 | `SK\stage\references\sharing.md:24` |
| `$sillytavern-card-pipeline` 之类交叉引用 | 指向 TW 内部 Skill | 不存在 | 要改成 dsh 内置 Skill 名（`edit-card`、`debug-card`） | 见 _dsh-facts |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 有没有"导出单条正则/脚本为文件"的工具？ | 工作台工具里没有 | 看了 `TP\lib\tools\` 目录名单和 `card-editing.js`，没有相关工具；界面里有没有单条导出按钮我没法从代码判断，需要用户在卡片工作台里看一眼（约一分钟） |
| `rawOperations` 能改正则和脚本吗？ | 能（示例路径 `/data/extensions/regex_scripts/0/disabled`） | `card-editing.js:48` |
