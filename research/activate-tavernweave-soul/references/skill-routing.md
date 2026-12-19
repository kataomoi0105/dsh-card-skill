# references/skill-routing.md（Soul 的路由表）
> B 类 · 原文：upstream/activate-tavernweave-soul/references/skill-routing.md（30 行，英文）

## 一页看懂
- **这是做什么的**：一张「用户想干什么 -> 该交给哪个 TW skill」的对照表，让人格模式只管语气，真正的活转给专门的 skill。
- **它怎么做到的**：表里写 `$tavern-card-builder`、`$sillytavern-embedded-ui`、`$code-quality-workflow` 等名字；最后还指向 TW 发行包里的 `route-map.json`。
- **在 dsh 里差在哪**：表里 24 行里大半是 ST 专属的 skill（API 参考、组件、渲染正则管线、扩展、运行时调试、打包），dsh 没有这些名字。做卡对应的是内置 create-card / edit-card / card-to-mvu / polish-card / debug-card / stage 等。`route-map.json` 在 upstream 里也没有带过来。
- **建议怎么改**：整张表按 dsh 重写成「想做什么 -> 用哪个内置 Skill」，行数缩到 8 行左右；保留最后两段「Soul 不拥有项目权威、不替代专门 Skill」的原则。
- **要你决定的**：
  1. 路由表里要不要写上本仓库的 `tavern-card-builder`、`build-work-library`（它们装好之后才存在）？建议写，但各 Skill 定稿前先留空位。

## ST 和 dsh 对照
| 用户意图 | TW 路由 | dsh 路由（建议） | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 新建角色卡、世界书 | `$tavern-card-builder` | 内置 create-card（我们的 tavern-card-builder 只补写作方法） | 换名字 | `AGENTS.md` 第 9 行、见 _dsh-facts |
| 改已有卡 | tavern-card-builder 接手卡路径 | 内置 edit-card | 换名字 | 见 _dsh-facts |
| 变量/MVU | tavern-card-builder | 内置 card-to-mvu | 换名字 | 见 _dsh-facts |
| 状态栏、开场界面 | `$sillytavern-embedded-ui` | 内置 stage（舞台页面）或 card-to-mvu 的面板部分 | 机制不同，要看 SK 对应 SKILL.md | 见 _dsh-facts「正则、前端、舞台」 |
| 真实宿主报错 | `$sillytavern-runtime-debug` | 内置 debug-card | 换名字 | 见 _dsh-facts |
| 打包发布 | `$sillytavern-card-pipeline`（tw_card.py） | `tavern_validate_card` + `.dshcard` | 流程完全不同 | AGENTS.md「用 tavern_validate_card」 |
| 全量/架构审查 | `$code-quality-workflow` | 本批次判 C（见 code-quality-workflow 分类）；内置 polish-card 只精修文字，不审整卡结构；排错用 debug-card | dsh 没有整卡架构审查的对应 Skill，灵魂杀手的全量/架构口令应删掉 | 本稿验证 1 |
| 脑暴、蓝图 | `$orchestrate-project-blueprint` | 取决于该 skill 另一批次的结论 | 联席模式依赖它 | 本稿验证 2 |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| 内置 polish-card 能否承接「全量/架构审查」 | 不能：它只做文字精修 | 读了 `SK\polish-card\SKILL.md` 的 description：「精修人物卡里的文字……改设定内容、改 MVU 或正则使用 edit-card」 |
| orchestrate-project-blueprint 在 dsh 版里会不会存在 | 本批次看不到 | 该 skill 由别的批次分类，`research/` 目录下目前只有 tavern-card-builder 的结果；等对方 `_classify.json` 出来再定 |
| 最后一句指向的 `route-map.json` | dsh 版不存在，删掉该句 | upstream 目录只有 .md，且 consult-tavernweave-library 的归属另有批次 |
