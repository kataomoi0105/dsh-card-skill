# variable-systems 研究稿（变量系统）

> B 类 · 原文：upstream/tavern-card-builder/references/variable-systems.md（122 行，英文）

## 一页看懂
- **这是做什么的**：卡要记「会变的东西」（好感度、地点、时间）时，变量怎么设计、谁来改、怎么不改乱。
- **它怎么做到的**：先定顶层大块再拆字段；用四条目套件（初值、变量列表、更新规则、输出格式）加 Zod 校验和 `mvu-runtime` 加载脚本；更新规则写成「什么时候改、什么时候不改」。
- **在 dsh 里差在哪**：dsh 的 MVU 是原生的：开场末尾写 `<initvar>`，更新规则放 `[mvu_update]` 条目，取值范围用 `$meta.limits`；没有 Zod、没有套件、没有 CDN、没有 `[mvu_plot]`；数组不能限长度；前台默认看不到变量当前值。
- **建议怎么改**：保留设计方法（先大块后细字段、字段合同、更新规则写法、谁写谁读），机制全部换成 dsh 说法，细节指向内置 `card-to-mvu`。
- **要你决定的**：
  1. 规则类的卡（骰子、检定）要不要在 Skill 里推荐 `dsh.rules`？安装版缺这份格式说明，只能指向代码。
  2. 事件、约定这类数组的封顶只能靠后台模型守（没有程序兜底），接受这个说法吗？

---

> 状态：草稿，等用户 review（Sonnet 起草，Claude 核对并补了验证第 3、5 条）
> 原文：TavernWeave `skills/tavern-card-builder/references/variable-systems.md`（122 行，英文）
> 参考：flizzywine/dshcard-linwei（林微 v2.0）的 `README.md`、`MVU-PROTOTYPE.md`、`mvu-plugin/controller.mjs`
> dsh-tavern 机制依据：内置 `card-to-mvu/SKILL.md`、`card-to-mvu/references/mvu-format.md`
> 名词：**MVU** 是「让卡带一份会变的数字 / 状态」的做法：前台模型写剧情，后台模型根据剧情改变量，面板读变量显示。**变量**就是这份状态里的一个个字段（好感度、地点、时间……）。

---

## 一、这份资料要解决什么

一张卡要记住「会变的东西」时，变量怎么设计、谁来改、怎么不改乱。

- 一上来就铺几十个字段：后台模型每轮都要维护，容易漏、容易乱改。
- 规则写得含糊（「好感度合理调整」）：聊两句就刷满，或者数值一到就自动升关系。
- 同一个值存两份：两边对不上。

---

## 二、原文长什么样（逐节大白话）

| 节 | 原文在说什么 |
|---|---|
| 1. 卡类型与套件 | 卡分三类：纯文字 / MVU（用 Zod 校验）/ 混合。新变量卡一律装 `mvu-runtime`（MVU 加载脚本）和 `mvu-regex`（清理历史变量块的正则），再三选一处理聊天里露出来的变量补丁：折叠（`mvu-fold`）、隐藏（`mvu-hide`）、自制面板。状态栏每张卡自己做。 |
| 2. 自顶向下 | 先跟作者确认**顶层大块和顶层键**（例：世界 / 玩家 / 角色 / 剧情），确认后再拆子字段。每个子字段问四件事：游玩中会变吗？谁读它？什么事实触发更新、什么时候保持不变？能不能从别的字段推出来？静态人设留在世界书，剧情后果写进「事件」文字摘要，不给每个 NPC 建「是否知道秘密」布尔值。 |
| 3. 字段合同 | 每个字段要写清路径、类型、完整枚举、初值。空 `{}` / `[]` 看不出里面长什么样，要在 `schema.js` 里补完整结构。未知字符串写「未明确」，未知数字 / 布尔写 `null`。 |
| 4. 四条标准条目 | 固定四条世界书：`[InitVar]` 初值（不启用，唯一来源）、`变量列表`（当前变量放进提示词，@D2）、`[mvu_update]变量更新规则`（@D1）、`[mvu_update]变量输出格式`（@D0，四种操作 replace / delta / insert / remove，禁 move）。另有三条一致性规则：初值只有一个来源；备选开场场景不同时，在该开场末尾补一段覆写补丁；用 `state-cases.json` 测边界状态，不在格式条目里堆示范补丁。 |
| 5. 更新规则写法 | 只在本轮已经发生的事实上改**叶子字段**：地点用层级字符串当「在场」的唯一依据；已有角色只改变化的那几项，不整对象覆盖；永久能力和临时状态分开；好感度类数值和「关系阶段」分开，数值按具体行为小幅增减，**阶段只在真正的剧情节点才升，不按数值阈值自动升**。附一张「弱规则 vs 可执行规则」对照表（聊天刷分、把计划当结果、整对象覆盖）。 |
| 6. 校验与路由 | 导出前检查初值能过 schema、路径在各处一致。带前缀的条目只发给对应模型：无前缀的两边都收；`[mvu_update]` 只给后台；`[mvu_plot]` 只给剧情模型；一条不能带两个前缀。 |
| 7. CoT 与脚本边界 | 自定义思维链和 MVU 互相独立。需要理解剧情的判断放 MVU 更新，确定性公式放脚本，每个字段只有一个写入者。 |
| 8. 状态投影与只读 | 地点、在场、战斗状态等只由 MVU 更新写；世界书 EJS、人物阶段、状态栏都只**读**，别在世界书里扫聊天正文猜状态。 |
| 9. 维护与评审 | 事件、约定这类会变长的记录要定期摘要归档；schema 迁移要可重复执行；附五个评审案例。 |

---

## 三、对照：原文 → dsh-tavern 版

### 保留（写法，跟平台无关）

| 原文 | 处理 |
|---|---|
| 第 2 节：先定顶层大块，确认后再拆子字段；四个自问 | 原样保留，这是「制卡前跟用户聊」的方法 |
| 静态设定留世界书，剧情后果写文字摘要 | 保留 |
| 第 3 节：枚举写全、未知值用明确空值 | 保留；dsh 的对应写法见 `mvu-format.md` 第 1 节「未知就写明确的空值」、第 5 节 `values` |
| 第 5 节：只在已发生的事实上改、只改叶子字段、整对象不覆盖 | 保留。dsh 的 `[mvu_update]` 也是「只根据已发生的事实结算」（`card-to-mvu/SKILL.md`） |
| 数值和阶段分开，阶段不按阈值自动升 | 保留，与`character-stages`的升阶两道门配套 |
| 弱规则 / 可执行规则对照表 | 保留，换成 dsh 例子 |
| 第 8 节：状态只由变量更新写，其他地方只读 | 保留 |
| 第 9 节：长记录要摘要封顶 | 保留写法；怎么封顶要靠 `maxStep`、`limits`（见下）或规则里写清，不照抄 ST 做法 |

### 改（机制换成 dsh-tavern 的）

| 原文（SillyTavern） | dsh-tavern 版 | 出处 |
|---|---|---|
| `schema.js` 里的 Zod 校验（类型、枚举、上下限、跨字段规则） | 范围写在初值根或某一层的 `$meta.limits`：`min` / `max` / `values` / `integer` / `maxStep` / `meter` / `clamp` | `mvu-format.md` 第 5 节 |
| 四条标准世界书条目 + 深度 @D0 / @D1 / @D2 | 两条：`[initvar]状态初值`（不启用，可选兜底）+ `[mvu_update]状态更新规则`（常驻，只交给后台）。没有「变量列表」条目、没有深度排序。输出格式（`mvu_submit_update`）由 DSH 提供，条目末尾只加一句固定提示 | `mvu-format.md` 第 2 节 |
| `[InitVar]` 在世界书里，不带外层 `stat_data` | 初值主要写在每个开场末尾的 `<initvar>` JSON，根上加 `"$meta": {"strictSet": true}` | `mvu-format.md` 第 1 节 |
| 空数组 `[]` 要在 schema 里补结构 | dsh 的坑不同：`[]` 或 `{}` 默认**不可扩展**，后台加不进元素。要写 `["$__META_EXTENSIBLE__$"]` 或 `"$meta": {"extensible": true}` | `mvu-format.md` 第 1 节 |
| 变量操作：replace / delta / insert / remove | 后台用 `mvu_submit_update` 提交，路径相对于 `stat_data`，无变化提交空 `operations`；增量用 `delta` | `mvu-format.md` 第 2、5 节 |
| 备选开场：末尾补覆写补丁 | 每个开场各写一份 `<initvar>`，字段结构一致、值按各自场景填，不借用别的开场 | `mvu-format.md` 第 1 节 |
| 单独对话里的 `[mvu_plot]` / `[mvu_update]` 路由 | dsh 里 `[mvu_update]` 只给后台、不进前台正文，这点相同。`[mvu_plot]` 前缀在 dsh 代码里**查不到**（只在搬来的 ST 版 MVU 打包文件里），不写进改写稿（见「五、验证结果」第 1 条） | `mvu-format.md` 第 2 节 |
| 状态栏：自己用 embedded-ui 做 | `tavern_apply_mvu` 可生成标准面板，或在 `panel.html` 给完整 HTML；用 `Mvu.getMvuData(...)` 读变量；开场写 `<mvu-status/>` | `mvu-format.md` 第 3 节 |
| 变量补丁在聊天里显示 / 隐藏三选一 | dsh 后台提交，前台不输出变量补丁；用 `<mvu-status/>` 入口 + 一条隐藏历史入口的正则，不需要折叠 / 隐藏套件 | `mvu-format.md` 第 3 节 |
| 数值不想让玩家看到 | 新增做法：`mvuVisibility`，`masked` / `trend` / `tiered` 三档。只影响面板和回执，不进提示词 | `mvu-format.md` 第 4 节 |
| 公式、掷骰、阶段换算「放脚本」 | 规则类的卡用 `data.extensions["dsh.rules"]`（`dsh-rules` v2），正文模型用 `tavern_check` 提交，程序算好直接写变量；归规则管的变量范围只写在规则里 | `mvu-format.md` 第 5 节「规则类的卡」 |
| 做新卡 / 转 MVU 的流程 | 交给内置 `card-to-mvu`：`tavern_mvu_overview` 看来源 → `tavern_apply_mvu` 装配 → `tavern_validate_card` 校验；转换已有卡先 `tavern_copy_card` | `card-to-mvu/SKILL.md` |

### 删

| 原文 | 理由 / 由谁接手 |
|---|---|
| 第 1 节：`mvu-runtime` / `mvu-regex` / `mvu-fold` / `mvu-hide` 套件 | dsh 的 MVU 是原生的，由 `tavern_apply_mvu` 装配 |
| `schema.js`、`createSchema(z)`、Zod `.refine` 写法 | 用 `$meta.limits`；卡检查由 `tavern_validate_card` 做 |
| `tw_card.py`、`manifest.json`、`state-cases.json`、磁盘文件名约定 | 工具链不同，由内置 Skill 负责保存和校验 |
| `@D0 / @D1 / @D2` 深度、`position=4` | 没有对应机制 |
| Tavern Helper 脚本、`$sillytavern-embedded-ui`、`$sillytavern-api-reference` 链接 | 我们没有这些 Skill；状态页交给内置 `stage`（`card-to-mvu/SKILL.md` 提到用户要状态页时加载它） |
| 第 1 节 text / mvu_zod / hybrid 三分法、第 7 节 CoT 边界 | TW 自己的分类和另一套 Skill，对 dsh 写卡没用 |
| 《斗罗大陆》的完整字段树和长枚举字符串 | 例子太长，换成短例子（侦探、合租） |
| 五个评审案例里涉及 `mvu-runtime` 等套件的几条 | 套件不存在；留「空数组要标可扩展」「备选开场初值一致」两条 |

### 新增（借自林微：程序型 MVU）

核心想法（`README.md`）：**把世界模拟交给程序，LLM 只更新少数几个变量。** 三种办法：①程序按变量依赖关系自动推算；②程序直接处理玩家在界面上的操作；③给 LLM 工具，由程序执行。

| 设计 | 林微怎么做 | 普通卡能借思路吗 | 要带 JS 插件吗 |
|---|---|---|---|
| **程序推算变量** | 时间：LLM 只提交「本轮经过分钟」，程序累加、过午夜 +1 天，再推出日期、星期、时段、人物是否在场，依赖关系写成有向无环图（DAG，意思是「谁算谁」画成单向箭头，不会绕圈）。生理周期也由累计天数推出 | 思路能借：规则里只让后台写一个「经过分钟」，其余写成「由 X 推出」的描述，但推算要靠模型，会出错 | **要**：自动推算靠 `registerMvuController` 的 `derived`（`deps` 声明依赖）和 `tick`（`controller.mjs`） |
| **`[mvu_code]` 托管** | 可按规则算的变量完全交给程序；世界书里的 `[mvu_code]` 条目由源码自动生成，只读，不发给 LLM，不占上下文 | 不能。普通卡没有只读托管条目 | **要**（README、`MVU-PROTOTYPE.md` 第 3 节） |
| **变量权属三类** | 仅程序（后台 LLM 看不见）/ 共同管理（LLM 提议、程序调制，例：好感度 LLM 提 -8~+8，程序按阶段上限封顶）/ 仅 LLM。写在 `classification`（`codeOnly` / `coManaged`） | 能借分类思路：设计变量时标「谁改」；dsh 内置的 `dsh.rules` + `tavern_check` 是不带自写插件的类似做法，但林微的 `modulate` 不等同 | 分类和调制要插件；`dsh.rules` 不用 |
| **玩家界面操作由程序处理** | 购物：玩家在面板选商品，以小卡片放进输入框，发送时程序算价、扣款、记订单、到货入库；LLM 只收到只读订单信息 | 面板按钮写入输入框这一步，dsh 本身就有（`triggerSlash('/setinput ...')`，`mvu-format.md` 第 3 节），不需要插件；扣款记账要程序 | 记账、库存要插件 |
| **给 LLM 工具让程序执行** | 手机微信：写正文的 LLM 调用「发微信」工具，程序从正文里按顺序抽出微信显示在手机里，手机列表是正文的投影，回退剧情时微信自动跟着没了 | 不能直接借。dsh 的 `tavern_check` 是同类（前台提交动作、程序算数）；自定义工具要插件 | 自定义工具要插件 |
| **按阶段开关判定条目** | 三个剧情任务各写成一条 `[mvu_update]`，默认 `enabled: false`，程序用 `registerWorldbookGate` 每轮只开当前阶段那条，完成就关；每轮后台最多判一项（README 两节、`MVU-PROTOTYPE.md` 3.2、`resolveLinweiWorldbookGate({ stage, statData })`） | 能借拆法：任务拆成独立条目，写清「何时才判」；但手动开关做不到每轮自动 | **要** |
| **程序开关前台条目** | 四个阶段边界、生理期体感、地点各一条纯中文条目，程序按状态开关；作者自述是为了「打开世界书一眼看出哪些在生效」，用 EJS 也能做到 | 能借：用常驻 + EJS 达到同样效果（见`character-stages`） | 要插件才有「程序开启 / 待命」 |
| **日程由程序 + 独立 Agent** | 程序排好日程底稿，日程 Agent 按剧情增删，到时段只往上下文加一句提醒，不强行移动人物 | 不借，范围太大 | 要 |

---

## 四、改写后的样子（草稿大纲）

将来放在 `skills/tavern-card-builder/references/variable-systems.md`，预计 70–90 行（原文 122 行）：

1. **先聊大块**：顶层大块和顶层键先跟用户确认，再拆子字段；四个自问
2. **字段合同**：路径、类型、枚举、初值；未知值写法；`$meta.limits` 简表（指向 `card-to-mvu` 的 `mvu-format.md`）
3. **更新规则怎么写**：已发生事实、叶子字段、整对象不覆盖、数值与阶段分开；弱规则 / 可执行规则表
4. **短例子**：合租卡，三个顶层块（日常环境 / 角色状态 / 事件），含 `<initvar>` 片段和一条 `[mvu_update]` 规则
5. **谁来改谁来读**：变量只由更新写，别处只读；`mvuVisibility` 让玩家看不到数字
6. **要不要交给程序**：规则类用 `dsh.rules`；程序型（林微）的三种办法与必须带插件的部分，附判断表（普通卡 / 规则卡 / 程序卡）
7. **检查清单**：备选开场初值一致、数组可扩展、路径各处一致、事件有封顶

---

## 五、验证结果

路径前缀 `T` = `D:\Deepseek\Tavern\app\tavern-plugin\lib\`。

| # | 问题 | 结论 | 依据 / 为什么没法现在验证 |
|---|---|---|---|
| 1 | `[mvu_plot]` 在 dsh-tavern 存不存在 | **dsh 自己的代码里没有。** 只出现在内置的第三方 MVU 打包文件里（那是搬来的 ST 版 MVU，不是 dsh 的路由）。dsh 只认 `[mvu_update]`（只给后台）和 `[mvu_code]`（只读、不进任何提示词）。所以改写稿不写 `[mvu_plot]` | `T domain\worldbook-mvu-entry.js:1-15`；`T vendor\magvarupdate\host-build\artifact\bundle.js:2`；`T` 下其余 `domain` 文件搜不到 |
| 2 | 数组 / 记录能不能限制长度 | **不能。** `$meta.limits` 的规则只认 `maxStep`、`min`、`max`、`cap`、`integer`、`meter`、`clamp`、`values`，没有长度类。事件、约定封顶只能在 `[mvu_update]` 里写「超过 N 条合并最早的」，由后台模型执行，没有程序兜底 | `T domain\mvu-limits.js:30-59` |
| 3 | `dsh.rules` 完整写法 | **装好的酒馆里没有这份 README。** `mod-dice.md` 指向的 `tavern-plugin\mods\dice\README.md` 不存在，安装包只带了代码（`rules-engine.js`、`check-engine.js` 等）。已确认的部分：格式 `dsh-rules` v2，前台只有 `tavern_check` 一个裁定工具，只能用卡声明的动作；规则管的变量由程序写，后台写这些路径不作数。本稿只需要知道「规则卡交给 `dsh.rules`」，不需要完整格式 | `mod-dice.md:12-15`；`D:\Deepseek\Tavern\app\tavern-plugin\mods\dice\` 目录列表。完整格式要等写规则卡那节时再看，去 dsh-tavern 上游仓库的 `mods/dice/README.md` 读，或者直接读 `rules-engine.js` |
| 4 | 林微的 `registerMvuController` / `registerWorldbookGate` 在当前 dsh 版本可不可用 | **接口存在。** 控制器可带 `classification`、`derived`（依赖图）、`modulate`、`tick`、`foregroundHidden` / `foregroundVisible` 等；世界书门控接受一个函数。依赖图节点支持 `deps` 和 `foregroundVisible`。能不能让林微那张卡完整跑起来没法静态确认 | `T plugin-api.js:867-966`（控制器）、`T plugin-api.js:2255-2264`（门控）、`T domain\mvu-derived-graph.js:41-121`。要实际导入 `.dshcard` 在酒馆里开新局跑一轮，由用户在酒馆里做 |
| 5 | 前台模型靠什么看到当前变量 | **前台默认看不到当前数值。** 它只收到一份 `<variable_directory>`：开局初始化后拍一次的「路径 + 类型」目录，**不带值**，也可能不全。要看当前值，前台模型得自己调用 `tavern_read_variables` 工具去读。所以「数值到了就演得不一样」不能指望前台自己去查：要让当前状态每轮都进提示词，得用常驻 + EJS 把值渲染进条目（见`character-stages`），或者交给程序插件 | `T domain\session-variable-directory.js:13`（目录说明原文）；你酒馆里《命定之诗》的真实前台请求 `model-requests\chat-mx0l7bs3-7s0k2l\mx1dzv7c-….json` 里就是这个 `<variable_directory>` 块。另外 `foregroundHidden` 等开关（`T plugin-api.js:874-957`）用来让插件再藏掉一部分路径 |
| 6 | 普通卡里「后台只发一个经过分钟、让模型推算日期星期」靠不靠谱 | **没有依据，不能下结论。** 这是模型算术能力问题，代码里查不出来。林微的做法是交给程序算，这正是它要带插件的原因 | 需要拿真卡跑十几轮，含跨午夜、快进数天，对照实际日期星期；由用户在酒馆里玩，我们再看存档变量 |
