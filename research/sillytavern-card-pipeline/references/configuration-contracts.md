# references/configuration-contracts.md（配置合同：谁说了算）
> B 类 · 原文：upstream/sillytavern-card-pipeline/references/configuration-contracts.md（194 行，英文）

## 一页看懂
- **这是做什么的**：一张卡有很多份"事实"（版本号、依赖、世界书绑定、变量字段），这篇规定每件事只能有一个"说了算"的文件（Profile / Manifest / Plan / Contract），并列出打包前必须核对的清单。
- **它怎么做到的**：TavernWeave 把卡拆成项目目录（`card.json`、`worldbook/manifest.json`、`kits/`），再用 `tw_card.py` 打包成 JSON/PNG；所以才需要这些"账本文件"互相对账，还要分类运行时依赖（宿主要装的、卡自带的、远程加载的）。
- **在 dsh 里差在哪**：dsh 的卡就是一份 `cards/xxx.json`，直接用 `tavern_update_card` 改、保存时自动校验（`TP\lib\tools\card-editing.js:21`）；没有 Profile/Manifest/Plan 这套项目文件，也没有 Zod、CDN 加载的 MVU、"酒馆助手要不要装"的问题（MVU 是原生的，见 _dsh-facts）。大部分条文因此不适用。
- **建议怎么改**：不整篇搬。只抽三条思想进 dsh 版（放进"交付前自检"类的 Skill）：①每个事实只认一个来源，改了要同步其余位置（例：开场里的 `<initvar>` 初值、`[mvu_update]` 规则、状态栏三处要一致）；②卡类型和依赖要"检测而不是想当然"；③成品卡必须有可用开场和实质内容的世界书。
- **要你决定的**：
  1. 要不要把"成品卡必须有开场 + 非空世界书"做成 dsh 版的交付硬标准？（现在 dsh 只对空开场给一个提醒，见下表。纯文字小卡可能本来就不需要世界书。）
  2. 这三条思想放进哪个 Skill（新写一个"交付自检"，还是并入 `polish-card` 的思路）？

## ST 和 dsh 对照
| 功能 | ST（TavernWeave）怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 单一来源 | `card.json` + `worldbook/manifest.json` + 无头 `.md` 分文件维护，打包时合并 | 一张卡 JSON；改动走 `tavern_update_card` / `tavern_lorebook`，保存后自动校验 | 没有"源文件 vs 产物"两层，不需要 Profile/Manifest/Plan | `TP\lib\tools\card-editing.js:21`；`TP\prompts\card-workspace.md:10` |
| 卡类型 | `text` / `mvu_zod` / `hybrid`，旧 `mvu` 只读兼容 | 原生 MVU：开场 `<initvar>` + `[mvu_update]`；没有 Zod schema.js | 类型表不适用；"别拿改名当迁移"这条教训仍成立 | 见 _dsh-facts「MVU（原生）」 |
| 运行时依赖分类（host_required / embedded_required / remote_runtime…） | 要列清单，区分酒馆助手、CDN 的 MVU 包、地区镜像 | MVU 与 EJS 引擎内置，不从 CDN 加载；正则、helper 脚本随卡存在 `regex_scripts` / `tavern_helper` | 绝大多数类别消失；只剩"卡里的 helper 脚本是否随卡带上" | 见 _dsh-facts；`TP\lib\domain\card-extension-reading.js:84-90` |
| 开场与世界书必须实质存在 | 打包前核对 | `tavern_validate_card` 对空开场只给 warning，没看到对空世界书的检查 | dsh 校验更松；是否收紧是取舍 | `TP\lib\domain\card-validation.js:54`、`:69` |
| 世界书与卡的版本绑定（名字带大版本号，防止 ST 跳过同名书导入） | 绑定字段 + `v<主版本>` 命名 | 世界书条目直接内置在卡里（`character_book`），随卡一起保存 | 同名书被跳过的问题基本不存在 | `TP\lib\domain\card-validation.js:53-56` |
| 经典字段留空、内容放世界书 | 新卡默认如此 | dsh 的 `create-card` 另有自己的写法规范 | 取向不同，不照搬 | 见 _dsh-facts「世界书」 |
| 计划（Plan）：声明式、可预览的批量改动 | dry-run 列出写入集合 | 没有对应物；`tavern_replace` 类批量替换带 `expectedCount` 防误改 | 机制不同，思想（先预览、数量对不上就不写）可借 | `TP\lib\tools\card-editing.js:93-100` |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 校验会不会拦"空世界书"？ | 不会，只提醒空开场 | 读了 `card-validation.js` 的 53-69 行，未见世界书为空的检查 |
| dsh 有没有 manifest/profile 之类项目文件？ | 没有 | 内置 Skill 目录与 `TP\lib\tools\` 里都没有；卡是单 JSON |
| 把"必须有世界书"设为硬标准是否合适？ | 属取舍，不是事实问题 | 需要用户按卡类型决定，见上面第 1 条 |
