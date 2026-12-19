# SKILL.md（2.5D 交互地图与楼层平面图）
> B 类 · 原文：upstream/tw-25d-map-builder/SKILL.md（54 行，英文）

## 一页看懂
- **这是做什么的**：给卡做一张玩家能点、能探索的地图：用图像模型出一张斜俯视的 2.5D 地图（还能变白天/黄昏/夜晚、把建筑抠出来、画楼内各层平面图），再配上迷雾、视野、已发现地点、头像坐标。
- **它怎么做到的**：流程分三段：先选图像来源（首选 Gemini Nano Banana 3，缺工具就交出提示词），再按「24 小时光照与建筑分层」「制作与工具」「探索与坐标」三份参考做；配套有一批 Python 脚本（对齐、抠图、校验比例）和 `.mjs` 前端模块（光照、迷雾、建筑层、楼层），外加一个港口示例 manifest。
- **在 dsh 里差在哪**：「做什么样的地图、怎么给图像模型写提示词」是平台无关的，价值在于写法；但 dsh 的用户 Skill **只能打包 Markdown**，脚本和 `.mjs` 模块带不进去，原文有一半步骤是「运行 xxx.py」「导入 tw_map_*.mjs」。前端载体也不同：dsh 里这类地图要么做成舞台页面（`dsh_tavern.pages`），要么做成正文 iframe 里的 HTML，坐标和探索记录要决定存在 MVU 变量还是页面小存储。
- **建议怎么改**：只保留「先想玩家要什么、锁定母图和坐标规则、用提示词配方、逐楼逐层做」的工作方法，脚本命令和模块 import 全部删掉，改成「让 Agent 直接写这张卡需要的那几十行 JS」；探索（迷雾/视野/已发现）的规则保留成文字约定，存档位置改成 dsh 的。其余 4 份参考的处置见 `_classify.json`：`prompts.md` 直接改好，`lighting-and-layers.md`、`production.md`、`exploration.md` 暂缓（C）。
- **要你决定的**：
  1. 要不要做「地图」这条线？它依赖图像模型出图、成本和精力都不小，对多数文字向的卡用处有限。我倾向先放着，只把 `prompts.md`（画图提示词）当素材留用。
  2. 如果要做：地图放舞台页面（只舞台模式可见，有 `DshCardPage.asset()` 取素材包图片，有 `store` 存状态），还是放正文里的 HTML（所有模式可见，图要走素材包 `DshCardAssets.asset`）？这决定后面怎么改写。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 出图工具 | 用宿主里的图像模型（Gemini Nano Banana 3 优先） | dsh 工作台是否带图像生成未确认；卡的图片靠素材包上传 | 原文「没有工具就交出提示词」这条原样适用，写成「Agent 给出提示词，用户自己出图再导入」 | 见验证结果第 1 条 |
| 辅助脚本（对齐、抠图、校验比例） | `python -B scripts/*.py` | Skill 只能装 Markdown，没有这些脚本 | 删掉；需要对齐时让用户在外部工具里做，或者只保留「要检查什么」的文字清单 | `SK\create-skill\SKILL.md:29` |
| 前端模块（光照/迷雾/建筑层/楼层） | `tw_map_*.mjs`，宿主渲染 | 没有；要写进卡的 HTML | 不搬模块，只留规则文字（视野只含已知同伴、迷雾不泄露未知地点等）让 Agent 自己写 | 无对应物 |
| 地图放哪 | 嵌入式界面 + 卡 pipeline | 舞台页面（最多 8 个，`size:'full'` 可铺满，`closeControl:'page'` 自己管返回）或正文 iframe | 要用户选；两者素材取法不同 | `page-contract.md`「声明」 |
| 地图素材（母图、白天/夜晚帧、建筑裁切） | 本地目录，manifest 指路径 | 素材包，`asset({kind,id,variant,size})` 取 blob URL | 「变体」恰好对应白天/黄昏/夜晚；`size` 只能 256/512/1024，大图要分块 | `page-contract.md` DshCardPage 表 |
| 玩家位置与探索记录 | 宿主的状态写入者 | MVU 变量（路径+值）或舞台页 `store`（每值 ≤4 KiB，每范围 ≤32 键） | 探索记录大，放不进 `store` 单值；只能进 MVU 或拆小。要用户在做时拍板 | `page-contract.md`「页面小存储」；_dsh-facts |
| 「点选预览不改剧情」 | 选择只影响 UI | 展示页不写变量；发消息用 `triggerSlash('/send …\|/trigger')` | 规则可保留 | `page-contract.md`「Helper」 |
| 提示词配方、风格表、楼层 U 型楼梯等 | `prompts.md`、`production.md` | 无需改 | 平台无关，直接留用 | A 类稿 `skills/tw-25d-map-builder/references/prompts.md` |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 工作台有没有图像生成工具 | 没有。工作台工具文件只有卡编辑、读卡、校验、世界书、预设、脚本、Skill 等，没有出图；上传图片用 `tavern_media_upload`（舞台参考里出现）。按「Agent 只写提示词，用户在别处出图再上传」处理 | 列出 `TP\lib\tools\` 全部 13 个文件，并 grep `generate_image` 无命中 |
| 用户 Skill 能不能带脚本 | 不能，只能打包 Markdown | `SK\create-skill\SKILL.md:29`（_dsh-facts） |
| 舞台页能装下多大的图 | 取图 `size` 只有 256/512/1024（显示宽度，宿主按像素密度取缩略图）；2304×5376 这样的整图不适合一次取，需要分块或只取缩略图再叠高清块 | `page-contract.md` DshCardPage 表 `asset(ref)` 行 |
| 原文引用的 `consult-tavernweave-library`、`sillytavern-card-pipeline`、`sillytavern-runtime-debug` | 都不在 dsh 版里，对应链接要删 | AGENTS.md「结构照原版」 |
| `assets/examples/harbor.json` 和 `templates/*.mjs` 在 upstream 里吗 | 不在（upstream 只有 .md），本批只分类 .md | 目录列表 |
