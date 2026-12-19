# dsh-card-skill

给 dsh-tavern 做人物卡用的 Skill 资料库，同时是备份仓库。写作方法借自 TavernWeave（SillyTavern 的制卡 Skill 集），之后逐步改写成 dsh-tavern 的用户 Skill。

## 目录

- `borrowed/tavernweave/`：借来的原文快照（不改动），含 `SOURCE.md` 来源说明
- `research/<skill>/`：B 类 review 稿和分类结果，目录照原版
- `skills/<skill>/`：A 类直接改好的 dsh 版，名字和结构照原版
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

双击 `board.html` 用浏览器打开，不需要服务器。首页「要你看的」列出全部 B 类稿；「全部 skill」是 24 个 skill 的总览。阅读页选中文字就能批注，右下角看这份的批注和整份意见，看完点「标记看完」，用「下一份 B」连着看。全部看完点「复制全部批注发给 Claude」。

重新生成：在仓库根目录运行 `node tools/build-board.mjs`。
