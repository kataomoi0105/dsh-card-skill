# AGENTS.md

## 本仓库用途

给 dsh-tavern 做人物卡用的 Skill 资料库与备份。从 TavernWeave（SillyTavern 制卡 Skill 集）借写作方法，逐步改写成 dsh-tavern 的用户 Skill。

## 规则

- `borrowed/` 下是原文快照，不要直接改。改写成品放 `skills/`。
- 研究笔记放 `research/`。
- dsh-tavern 已内置 create-card / edit-card / card-to-mvu / polish-card / debug-card / create-dsh-card 等 Skill（位置：`D:\Deepseek\Tavern\app\presets\tavern\skills\`）。我们的 Skill 只补「人物怎么写」这类方法；保存、校验、MVU 机制交给内置 Skill。

## dsh-tavern 用户 Skill 格式

一个文件夹，含：
- `SKILL.md`：frontmatter 有 `name`、`description`，可选 `metadata.tavern.purpose`
- `references/*.md`

安装位置：`D:\Deepseek\Tavern\data\data\skills\<name>\`

## 与 SillyTavern 的已知差异

- dsh-tavern 的 MVU 是原生的（`[initvar]` / `[mvu_update]` 世界书条目），不从 CDN 加载。
- 游玩时世界书条目多数由模型自己搜索读取，不是只靠关键词扫描。
- 用 `tavern_validate_card` 校验，不用 `tw_card.py`。

以上是目前已知的差异，不要自行补充未经确认的机制差异。

## 进度看板与分工（2026-12-20 起）

- 范围扩大到 TW 全部 24 个 skill。原文全在 `upstream/<skill>/`（只有 .md）。
- 每份资料分 A（小修，直接改好放 `skills/<skill>/<原路径>`）、B（要斟酌，review 稿放 `research/<skill>/<原路径>`）、C（ST 专属，先放着）。分类结果在 `research/<skill>/_classify*.json`。
- 子 agent 的共用规矩：`research/_agent-brief.md`；已查明的 dsh 事实：`research/_dsh-facts.md`。
- 看板 `board.html` 和 `status.json` 都由 `node tools/build-board.mjs` 自动生成，不要手改。

## 结构照原版（2026-12-19 用户定）

- 最终 Skill 名字保留 **`tavern-card-builder`**，放 `skills/tavern-card-builder/`，目录和文件名跟原版一一对应：`SKILL.md`、`authoring-detail.md`、`references/<原文件名>.md`、`assets/templates/<原文件名>.md`。
- A/B/C 只是处理方式的标签，不改变结构。不把一份资料并进另一份，也不新建原版没有的文件；要补的内容写进对应的原文件名里。结论是「不搬」的文件就不建。
- 原文里资料之间互相引用的链接照原样保留，这样改写版和原版能逐文件对照。
- 研究稿也照这个结构放：`research/<skill>/<原路径>`。
