# references/st-guides/E4_表情立绘与Live2D.md（表情立绘与 Live2D）
> B 类 · 原文：upstream/consult-tavernweave-library/references/st-guides/E4_表情立绘与Live2D.md（866 行，中文）

## 一页看懂
- **这是做什么的**：让角色立绘随情绪变化：静态图片差分、服装切换、Live2D 骨骼动画、VRM 3D 模型。
- **它怎么做到的**：把图片按「角色名/情绪.png」放进文件夹；用分类模型（本地 BERT 或主模型）给每条回复打情绪标签，再按标签找图；Live2D、VRM 是另外装的扩展。
- **在 dsh 里差在哪**：立绘住在「素材包」里的人物下（名字 + 别名在正文里被认出），服装和差分是人物的字段；情绪由「导演」选，不需要分类模型；Live2D / Spine 可以导入。VRM 没查到。文件夹命名、28 个标签、ZIP 上传规范都是 ST 的。
- **建议怎么改**：留设计思想（差分按情绪、服装按场合、没图时降级为显示名字）；操作细节全指向 `stage`；ST 的文件命名、分类器、Extras、VRM 删掉。
- **要你决定的**：无，按建议改。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 立绘放哪 | `characters/<角色名>/<标签>.png` | 素材包里的人物（figure），用 `{packId, figureId}` 标识 | 换成素材包说法 | `stage\references\asset-figures.md` |
| 情绪差分 | 28 个固定标签 | 差分声明在人物 `emotions` 上（自己起 id 和名字），服装用 `defaultEmotion` | 标签表删，换成自定义 | `asset-figures.md`「常见修改」 |
| 情绪判断 | 分类器 | 导演模型每轮选演出（开舞台后每轮额外跑两次） | 不用配分类器 | 见 _dsh-facts「舞台」 |
| 服装 | `/costume` 命令 | 人物 `outfits`，各自有触发词；开场穿哪套在开场画面里设 | 换说法 | `asset-figures.md`、`setup-openings.md` |
| 召回 | 无 | 人物灯：constant 蓝灯（每轮）、keyword 绿灯（提到名字才上场） | dsh 独有，需补一句 | `asset-figures.md`「人物灯」 |
| 没有立绘图 | 不显示 | 气泡里只显示名字，没有头像 | 可保留降级思路 | `asset-figures.md` |
| Live2D / Spine | 独立扩展 | 「添加文件 → 导入模型」，见专篇 | 指路 | `stage\references\asset-live2d-spine.md` |
| VRM 3D | 独立扩展 | 没查到 | 先不写 | 见下 |
| 批量上传 | ZIP 平铺 | 包的「安装与导出」、`tavern_media_upload` | 换说法 | `asset-transfer.md` |

按节取舍（原文章节 -> 去留）：
- §1-§9 架构、文件命名、28 标签、分类 Prompt、extension_settings：删（ST 专属）。
- §10 STscript、§15 服务端 API：删。
- §11 服装切换：留思想，换成 outfits 与触发词。
- §12 Live2D：指路 asset-live2d-spine.md。§13 VRM：没查到，删。
- §16 expressions-plus、§17 talkinghead：删。§18 避坑：大小写、ZIP 平铺等是 ST 的，删。

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 支持 VRM 吗 | 没查到 | grep 内置 Skill 全目录，没有 "vrm" 字样；stage 只写了 Live2D 和 Spine。结论：文档层面不支持，真机是否能偷偷导入没试过 |
| 自定义情绪是否有数量上限 | 以工具返回为准 | `asset-figure-fields.md:5` 写明字段上限以 `tavern_assets_read schema {kind:'figures'}` 返回为准；差分 label 为 1–6 字（同文件:26） |
