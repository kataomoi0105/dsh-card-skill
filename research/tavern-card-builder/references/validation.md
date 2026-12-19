# validation 评估稿（整卡验收与交付报告）

> B 类 · 原文：upstream/tavern-card-builder/references/validation.md（71 行，英文）

## 一页看懂
- **这是做什么的**：做完（或改完）一张卡以后，如实交代「验证到哪一步了」，不说笼统的「通过」。
- **它怎么做到的**：按交付范围查，标六种状态；静态链路、导出 JSON/PNG、真 SillyTavern 导入都查一遍，最后给一张交付报告表。
- **在 dsh 里差在哪**：dsh 没有 `tw_card.py` 和 CDN 那层；`tavern_validate_card` 只做静态格式校验，不跑脚本和 MVU 结算；真玩只能请用户在游玩区开新局。
- **建议怎么改**：搬「按范围查、可选未用不算缺」「四级验证」「交付报告表」「多开场逐个开一局」；删导出和 CDN 部分。四级：已保存格式通过、对照过游玩记录、游玩区玩过、作者认可。
- **要你决定的**：
  1. 四级的叫法和顺序这样定可以吗？
  2. 第 2 级「对照游玩记录」要用户先玩过才能做，要不要保留？

---

> 状态：草稿，等用户 review
> 原文：`upstream/tavern-card-builder/references/validation.md`（71 行，英文）

---

## 一、原文在做什么

做完一张卡（或一部分）以后怎么验收、怎么跟作者交代。核心是两点：一是**按这次要交的范围查**，没要的可选功能不算缺；二是**不说笼统的「通过 / 不通过」**，而是给每一项标上「到底验证到哪一步」，最后用一张表交代每块的状态、影响、下一步和还没测的部分。

| 节 | 在说什么 |
|---|---|
| 0. 范围与状态标签 | 按交付范围查（整卡 / 一片世界书 / 一个人物 / 一段开场）。六种状态：已核实、需修改、必需但缺、可选未用、没给材料、源码过了但没在真酒馆跑过。中文文字按「自然中文审查」去掉套话。 |
| 1. 静态链路检查 | 「静态」= 只看文件不运行。查：开场和世界书都在、卡类型和经典字段、世界书蓝绿灯（ST 的常驻 / 关键词触发）设置、MVU 变量每个字段有读者有写者、人物与玩家边界。 |
| 2. CoT 检查 | CoT（让模型先想再写的思考步骤）不依赖 MVU、只补卡专属的部分、思考过程不漏进正文。 |
| 3. 导出文件检查 | 用 `tw_card.py` 导出 JSON / PNG，核对和源文件一致、脚本正则都在、未知扩展字段没丢。 |
| 4. 真 ST 运行检查 | 在真 SillyTavern 里：干净账号导入 PNG、每个开场都开一次、MVU 随口提到不变 / 该变时变一次 / 刷新后还在、CDN 镜像回退。离线 HTML 不算过这一关。 |
| 5. 交付报告 | 一张表：哪块 / 状态和证据 / 对游玩的影响 / 最小修复 / 还剩什么没测。静态检查、导出、真机观察、依赖、作者签收分开列。 |

---

## 二、逐个功能评估

| 功能 | dsh 有没有对应 | 依据 | 结论 | 理由 |
|---|---|---|---|---|
| 按交付范围查，可选功能没用不算缺（「可选未用」「没给材料」两种标签） | 部分有：精修只审点名的部分；没有「可选未用不算缺」的明文 | `polish-card/SKILL.md:14`；`create-card/SKILL.md:16`（世界书「设定较多时才建」） | 搬 | 人物审稿时最常见的误报就是「没写阶段 / 没写变量」。一句话规则，跟平台无关。 |
| **分级：格式通过 / 离线测过 / 真酒馆玩过 / 作者认可**（用户关心） | 部分有，而且散在多处：① 格式通过 = `tavern_validate_card`；② 「离线测过」dsh 没有离线跑卡工具，最接近的是「对照已保存的游玩记录」；③ 真玩过 = 请用户在游玩区开新局；④ 作者认可只在「修复经验」记录里有，卡本身没有签收状态 | ① `tavern-plugin/lib/domain/card-validation.js:7,69`、`prompts/card-workspace.md:10-11`；② `debug-card/SKILL.md:45`（静态规则检查 / 对照已保存记录 / 真实游玩）；③ `create-card/SKILL.md:32`、`card-to-mvu/SKILL.md:31`、`stage/references/card-convert.md:41`（没看过游玩页只说「已保存」）、`debug-card/references/live-update.md:45`（「资源已修改，待应用验证」）；④ `tavern-plugin/lib/tools/card-reading.js:54`（status 枚举 `unverified / static-validated / runtime-verified / user-confirmed`） | 搬（改写） | dsh 的四级其实都有，只是分散在不同 Skill，且只管「格式 / 脚本 / MVU」。人物内容（口吻、阶段、边界）没有统一说法。我们只统一**人物写作交付时的措辞**，不造新机制。第二级在 dsh 改叫「对照过游玩记录」，不叫「离线测过」。 |
| 交付报告表（哪块 / 状态与证据 / 影响 / 最小修复 / 剩余缺口） | 部分有：debug-card 的报告要求「原因、修改、验证结果、剩余限制」；create-card 只报路径、开场、功能、校验结果 | `debug-card/SKILL.md:45,49`；`create-card/SKILL.md:32` | 搬 | 人物审稿、改人物后的交代需要这张表；跟分级一起放。 |
| 每个开场都实际开一局看 | 部分有：MVU 要求每个开场写初值并静态核对；真机只说「请用户开新局」，没要求逐个开场 | `card-to-mvu/SKILL.md:22,29,31` | 部分搬 | 只搬「多个开场时逐个开一局，看人物出场口吻和处境对不对」这一句，进分级的第三级。 |
| 核心完整：开场 + 有内容的世界书必须都有 | 不同：dsh 缺开场只给 warning；世界书「设定较多时才建」，不是必需 | `card-validation.js:54`；`create-card/SKILL.md:16` | 不搬 | TW 要求世界书是因为它把经典字段全清空；dsh 的流程是写进描述 / 性格字段，规则不适用。 |
| 卡类型、经典字段、世界书蓝绿灯 / scan_depth | 机制不同 | `create-card/references/worldbook-entries.md:7-12`（常驻每轮发 / 关键词最多注入 5 条 / 其余靠模型 `query_lorebook` 查） | 不搬 | 见 card-types、lorebook-and-prompts 两份评估。 |
| 变量链路：每个字段有读者、初值单一来源、单一写者 | 有（MVU 机制归内置） | `card-to-mvu/SKILL.md:22-23`；`tavern-plugin/lib/domain/mvu-card-check.js`（validate 时调用，`card-validation.js:61-64`） | 不搬 | 归 variable-systems（B 类，已在 review）。 |
| 人物与玩家边界检查 | 我们自己的 A 类资料已覆盖 | `borrowed/tavernweave/character-design.md`、`player-profile-and-agency.md`、`character-review-and-correction.md`；`research/character-stages.md` | 不另搬 | 已借入，不重复。 |
| CoT 检查 | — | — | 不在本稿处理 | 归 cot-design-and-authoring 那份评估。 |
| 导出 JSON / PNG 一致、未知扩展保留 | 有：dsh 卡就是 JSON 文件，保存时跑同一套扩展检查 | `card-validation.js:43-46`（`validateCardExtension`，注释「a card this passes is one a save accepts」） | 不搬 | 平台机制。 |
| 真 ST 检查：PNG 导入同意、CDN 双镜像、F5 后 MVU 还在 | 不适用：dsh 的 MVU 由宿主自带，会剥掉卡里的 MVU CDN 加载语句 | `tavern-plugin/lib/domain/tavern-helper-scripts.js:21-25,41-43` | 不搬 | ST 专属。 |
| 中文自然度审查 | 有 | `polish-card/SKILL.md:38-44`、`polish-card/references/review-standards.md` | 不搬 | 交给 polish-card。 |

---

## 三、结论

**挑几条搬（4 条，其中 1 条部分搬）**：范围规则、人物交付四级、交付报告表、逐个开场开一局。

放处：**保留原文件名** `skills/tavern-card-builder/references/validation.md`，只写上面要搬的条目；原文里指向其他资料的链接照原样保留。建议四级写成：

| 级 | 叫法 | 什么算达到 | 谁做 |
|---|---|---|---|
| 1 | 已保存，格式通过 | 存卡回执或 `tavern_validate_card` 无 error | Agent |
| 2 | 对照过游玩记录 | 读了用户已有的游玩记录，人物表现与设定逐条对照 | Agent（要用户先玩过） |
| 3 | 游玩区玩过 | 用户用保存后的卡开新局；多个开场逐个开 | 用户 |
| 4 | 作者认可 | 用户在对话里明确说「这样可以」 | 用户 |

每级都要写依据；没到的级如实写「还没到，差什么」。

---

## 四、验证结果

| 判断 | 怎么确认的 |
|---|---|
| dsh 静态校验不跑脚本和 MVU | 读了 `card-validation.js` 全文（78 行），第 7 行注释和第 69 行固定 warning |
| dsh 已有「三种验证」的说法 | 读 `debug-card/SKILL.md:45` 原文 |
| dsh 有 `user-confirmed` 等四级，但只用于修复经验 | 在 `tavern-plugin/lib`、`packages`、`prompts`、`presets` 下 grep `user-confirmed|runtime-verified`，只命中 `lib/tools/card-reading.js` 和 `packages/dsh-tavern-card-memory/index.js` 两个文件（前端打包文件 client.js 除外）；card-reading.js:42 的工具说明写明是「改卡偏好与错误修复经验」 |
| dsh 没有「可选未用不算缺」的明文 | 在内置 skills 下 grep「可选|未用|不算缺」，命中的都是字段或参数「可选」的说明，没有讲审查范围的；只有 polish-card:14 的「只审那一部分」 |
| dsh 不要求每个开场都实机开一局 | grep「每个开场」，命中都在 card-to-mvu / edit-card / card-convert，内容全是写 `<initvar>`，没有逐个实机开局的要求 |
| dsh 剥掉 MVU CDN 加载 | 读 `tavern-helper-scripts.js:15-50` |

本稿没有无法验证的条目。
