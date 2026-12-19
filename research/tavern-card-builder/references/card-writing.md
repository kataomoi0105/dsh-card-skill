# card-writing 评估稿（卡片字段、小件与发布简介）

> B 类 · 原文：upstream/tavern-card-builder/references/card-writing.md（74 行，英文）

## 一页看懂
- **这是做什么的**：卡片「写字」的杂项规矩：小件（道具、场景小品、关系变化）怎么直接写、示例对话、设定文风、发布简介。
- **它怎么做到的**：新卡把六个经典字段留空、全写进世界书；小件不跑整套访谈；简介只写做好并验证过的。
- **在 dsh 里差在哪**：dsh 的 `create-card` 直接填描述、性格、场景、开场、示例对话，世界书「设定较多时才建」，所以「字段留空」的做法跟内置流程冲突。
- **建议怎么改**：只留 4 条：小件重点表、示例对话不预写后面的剧情、发布简介只写做好的（规划中的标规划）、条目里不放开发备注；删「字段留空」。
- **要你决定的**：无，按建议改。

---

> 状态：草稿，等用户 review
> 原文：`upstream/tavern-card-builder/references/card-writing.md`（74 行，英文）

---

## 一、原文在做什么

卡片里「写字」的杂项规矩：新卡把六个经典字段留空、全写进世界书；开场怎么写；只要一件道具、一个场景小品、一段关系变化时直接写，不跑整套访谈；示例对话放进人物档案；CoT 和正文分开；设定文字的默认文风；发布时标题和简介只写已经做好、验证过的东西。

| 节 | 在说什么 |
|---|---|
| 1. 经典字段 | 新卡把 description、personality、scenario、mes_example、system_prompt、post_history_instructions 六个字段留空，人物和规则写进绑定的世界书；改旧卡时已有内容不动。 |
| 2. 开场 | 交代地点、视角、玩家能做什么；多个开场处境不同但设定一致；MVU 卡核对每个开场的初始状态。 |
| 3. 卡内小件 | 道具 / 场景小品 / 事件 / 关系小记，各有重点（见下表），直接写，不造没要求的子系统。对话里的草稿和真正写进文件分开。 |
| 4. 示例对话 | 人物的说话样例放进世界书的人物档案，不放 `mes_example`；示范口吻，不预写后面的剧情结果。 |
| 5. CoT vs 正文 | 角色心声是正文，不是系统思考；思考步骤、打分不漏进正文；卡专属 CoT 只补增量。 |
| 6. 默认文风 | 设定和规则写得简洁、客观、自然；一条讲一件事；条目里不放开发日志、TODO、装饰性 Markdown；不算 token 预算。 |
| 7. 标题与发布简介 | 标题 → 能玩的前提 → 准确的标签和宿主要求；规划中的功能写「规划中」；只有设计稿时标「设计预览」。写简介不等于发布。 |

原文第 3 节的小件重点表：

| 小件 | 写什么 |
|---|---|
| 道具 | 区别于同类的细节、使用条件 |
| 场景小品 | 当下氛围、马上能互动的点 |
| 事件 | 触发条件、后果、玩家的选择 |
| 关系小记 | 现在的关系位置、这次要写的变化 |

---

## 二、逐个功能评估

| 功能 | dsh 有没有对应 | 依据 | 结论 | 理由 |
|---|---|---|---|---|
| 小件直接写 + 四类小件的重点表 | 部分有：create-card 只问会改变结果的缺项、不为凑问题清单追问；但它交付的是整张卡，没有「只写一个小件」的入口和重点表 | `create-card/SKILL.md:8` | 搬 | 做人物时最常见的请求就是「给她加一件随身物」「写一段关系变化」。表很短，跟平台无关。 |
| 示例对话示范口吻，不预写后面的剧情结果 | 部分有：精修审示例对话的口吻、重复、套路，但没有「不预写剧情」 | `polish-card/SKILL.md:36` | 部分搬 | 只搬「不预写剧情结果」一句。放哪个字段按 dsh 来（dsh 建卡就是写 `mes_example`，`create-card/SKILL.md:26`），不搬「放进世界书档案」。 |
| 发布简介只写已做好的，规划中的标规划 | 没有：内置 skills 里没有写卡简介 / 宣传文案的规矩；分享卡只讲导出 ZIP 带哪些包 | `stage/references/sharing.md:1-24` | 搬 | 对分享卡有用，而且跟 validation 的四级正好配套（简介里说「已实测」要有第 3 级的依据）。 |
| 条目里不放开发备注、TODO | 部分有：worldbook-entries 反例里有「空的包装条目」，没有 TODO / 开发日志 | `create-card/references/worldbook-entries.md:89` | 部分搬 | 一句话，并入写世界书时的提醒。 |
| 新卡经典字段留空、全放世界书 | 相反：dsh 建卡直接填描述、性格、场景、开场、示例对话 | `create-card/SKILL.md:26` | 不搬 | 跟内置流程冲突。 |
| 开场写法、多开场各不相同、各开场初始状态 | 有 | `polish-card/SKILL.md:33-34`；`create-card/SKILL.md:26`；`card-to-mvu/SKILL.md:22`；A 类 `borrowed/tavernweave/opening-strategies.md` | 不搬 | 已覆盖。 |
| 示例放世界书人物档案、6–8 句样例 | 我们 A 类已有说话样例写法 | `borrowed/tavernweave/character-design.md:26-27` | 不搬 | 已借入。 |
| CoT 与正文分开 | — | — | 不在本稿处理 | 归 cot-design-and-authoring 评估。 |
| 设定文字简洁、客观、自然；一条一件事 | 有 | `polish-card/SKILL.md:38-44`（设定文字按资料审，不按小说文笔）；`polish-card/references/review-standards.md`；`create-card/references/worldbook-entries.md:19`（一条讲一件事） | 不搬 | 交给 polish-card 和内置世界书写法。 |
| 蓝灯总览与绿灯档案允许重叠、不算 token | ST 专属 | `create-card/references/worldbook-entries.md:7-12`（dsh 是常驻 / 注入 / 模型自查） | 不搬 | 机制不同。 |

---

## 三、结论

**挑几条搬（4 条，其中 2 条部分搬）**：小件重点表、示例不预写剧情、发布简介如实、条目不放开发备注。

放处：**保留原文件名** `skills/tavern-card-builder/references/card-writing.md`，只写上面要搬的条目；原文里指向其他资料的链接照原样保留。

---

## 四、验证结果

| 判断 | 怎么确认的 |
|---|---|
| dsh 建卡填经典字段 | 读 `create-card/SKILL.md:26` 原文 |
| dsh 没有小件入口 | 读 create-card、edit-card 全文；edit-card 是「局部修改已有的卡」，没有写新小件的重点 |
| dsh 没有简介 / 宣传文案规矩 | 在内置 skills 下 grep「简介|宣传|creator_notes|玩法说明」：命中的是 create-card:26（填玩法说明）、card-to-program-driven 审计返回「简介摘要」、create-skill 的 Skill 简介，都不是写卡简介的规矩；读 sharing.md:1-24 只讲导出 |
| polish-card 审示例对话但没有「不预写剧情」 | 读 `polish-card/SKILL.md:36` 原文 |
| 世界书反例里没有 TODO | 读 `worldbook-entries.md` 全文；grep 内置 skills「TODO|更新日志|开发备注|changelog」无命中 |

本稿没有无法验证的条目。
