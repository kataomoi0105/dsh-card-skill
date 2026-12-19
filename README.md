# dsh-card-skill

给 dsh-tavern 做人物卡用的 Skill 资料库，同时是备份仓库。写作方法借自 TavernWeave（SillyTavern 的制卡 Skill 集），之后逐步改写成 dsh-tavern 的用户 Skill。

## 目录

- `borrowed/tavernweave/`：借来的原文快照（不改动），含 `SOURCE.md` 来源说明
- `research/tavern-card-builder/`：B/C 类资料的研究稿，目录照原版
- `skills/tavern-card-builder/`：改写好的 dsh-tavern 用户 Skill，名字和结构照原版
- `LICENSE-TavernWeave.md`：TavernWeave 的许可证原文
- `AGENTS.md`：给 AI 助手看的说明

## 资料分类

**A 类（已借入 `borrowed/`）**：通用写作方法。
character-design、player-profile-and-agency、character-review-and-correction、material-provenance、worldbuilding-design、opening-strategies，加上 templates/character-design.md 模板。

**B 类（待逐个研究）**：思路可用，但机制要换成 dsh-tavern 的。
character-stages、variable-systems、lorebook-and-prompts、world-mechanics-and-scenarios、memory-architecture、cot-design-and-authoring。

**C 类（SillyTavern 专用，按功能逐个评估要不要搬）**：
card-types-and-runtime-dependencies、regex-and-runtime-requirements、retrofit-and-text-cards、validation、creative-authority、card-writing、authoring-workflow，以及 tw_card.py 打包流程。

## 许可说明

借入内容遵循 PolyForm Noncommercial 1.0.0，见 `LICENSE-TavernWeave.md`。本仓库仅限非商业使用。

## review 看板

双击 `board.html` 用浏览器打开，不需要服务器。左边按 A/B/C 类列出全部资料，右边可以左右对照「研究稿」和「TW 原文」，底下写批注（存在本机浏览器），写完点「复制全部批注」贴给 Claude。

进度改在 `status.json`，然后在仓库根目录运行 `node tools/build-board.mjs` 重新生成看板。`upstream/` 是 TW 原文快照，供看板对照用。
