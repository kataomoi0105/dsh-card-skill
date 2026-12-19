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

## 进度看板

- `status.json` 是进度的唯一来源：每份资料的状态（borrowed / review / writing / next / todo / evaluate / done / skip）、研究稿路径、备注。研究稿写完或状态变了，就改这里，再运行 `node tools/build-board.mjs` 重新生成 `board.html`。
- 研究稿放 `research/<原文件名>.md`，用 TW 原文的英文名；第五节是「验证结果」，每条要么有依据，要么写清为什么没法验证。
- `upstream/` 是 TW 原文快照，不要改。

## 结构照原版（2026-12-19 用户定）

- 最终 Skill 名字保留 **`tavern-card-builder`**，放 `skills/tavern-card-builder/`，目录和文件名跟原版一一对应：`SKILL.md`、`authoring-detail.md`、`references/<原文件名>.md`、`assets/templates/<原文件名>.md`。
- A/B/C 只是处理方式的标签，不改变结构。不把一份资料并进另一份，也不新建原版没有的文件；要补的内容写进对应的原文件名里。结论是「不搬」的文件就不建。
- 原文里资料之间互相引用的链接照原样保留，这样改写版和原版能逐文件对照。
- 研究稿也照这个结构放：`research/tavern-card-builder/references/<原文件名>.md`。
