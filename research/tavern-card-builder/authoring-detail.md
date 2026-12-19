# authoring-detail.md（制卡细则与参考索引）
> B 类 · 原文：upstream/tavern-card-builder/authoring-detail.md（56 行，英文）

## 一页看懂
- **这是做什么的**：SKILL.md 的「二级目录」。写清新卡默认配置、制作顺序，并列出每份参考资料管什么、什么时候该交给别的 Skill。
- **它怎么做到的**：第 1 节讲新卡默认（开场 + 世界书必备、六个经典字段留空、单人蓝灯 / 多人总览蓝灯 + 档案绿灯、套件锁校验和）；第 2 节讲顺序（先世界书 → 变量合同 → 开场 → `tw_card.py export`）；第 3 节是参考索引；第 4 节是跨 Skill 分工表。
- **在 dsh 里差在哪**：第 1、2 节的默认值和命令几乎都是 ST / TW 专属（经典字段留空与 dsh 的建卡流程相反；`schema.js`、`@D0/@D1/@D2` 深度、套件、`tw_card.py` 都不存在）。第 3 节索引的写法可以照搬，只是要跟着实际保留下来的文件调整。第 4 节的 8 个 TW 兄弟 Skill 在 dsh 里换成内置 Skill。
- **建议怎么改**：第 1、2 节按 dsh 重写（默认：开场 + 按需建世界书；顺序：人物与世界 → 世界书 → MVU → 开场 → 校验）；第 3 节索引保留，每条一句话，链接指向本仓库实际存在的 `references/` 文件；第 4 节换成 dsh 内置 Skill 分工表。
- **要你决定的**：
  1. 新卡默认「经典字段留空、全写世界书」整条去掉，采用 dsh 的「直接填描述 / 性格 / 场景」，可以吗？（`create-card` 就是这样做的，建议去掉。）
  2. 索引里 C 类那几份（card-types、regex、authoring-workflow）因为不会建，索引里直接不列，可以吗？

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 新卡必备项 | 至少一个开场 + 有内容的世界书 | 缺开场只给 warning；世界书「设定较多时才建」 | 不强制世界书 | `card-validation.js:54`；`create-card/SKILL.md:16` |
| 经典六字段留空 | 全写 `worldbook/<group>/*.md` | `tavern_update_card` 的 `fields` 填描述、性格、场景、开场、示例对话、玩法说明、标签 | 做法相反，按 dsh | `create-card/SKILL.md:26` |
| 单人 / 多人激活 | 蓝灯 / 绿灯，`scan_depth = 2`，双向关递归 | 常驻、关键词注入（最多 5 条）、模型自查；扫描深度默认 2、递归默认关，不用作者设置 | 术语换掉，原则（单人常驻、多人总览常驻）保留 | _dsh-facts「世界书」；见 lorebook-and-prompts 稿 |
| 套件锁校验和 | `kits/` + SHA-256 | 无；MVU 内置 | 删 | `AGENTS.md` |
| 变量合同 | `[InitVar]`、`变量列表`、`[mvu_update]` 规则、输出格式、`schema.js` | `<initvar>`、`[initvar]` 兜底、`[mvu_update]`；无 schema.js | 少两项，其余换名 | _dsh-facts「MVU」；见 variable-systems 稿 |
| 制作顺序 | 世界书 → 变量 → 开场 → export | `create-card` 流程：创建 → 世界书 → MVU → 美化 → 校验 → 报告 | 顺序可保留「先写世界书，字段名跟着玩法走」 | `create-card/SKILL.md:24-32` |
| 参考索引 | 14 条，分人物 / 世界 / 传统卡三组 | 按实际保留的文件列 | 去掉不建的文件 | `AGENTS.md`「结构照原版」 |
| 跨 Skill 分工 | 8 个 TW 兄弟 Skill | 内置：`create-card`、`edit-card`、`card-to-mvu`、`polish-card`、`debug-card`、`create-dsh-card`、`tavern-plugin` | 整表重写 | _dsh-facts「内置 Skill」 |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| 内置 Skill 清单是否如上 | 是，12 个：card-to-mvu、card-to-program-driven、create-card、create-dsh-card、create-skill、create-writing-skill、debug-card、edit-card、polish-card、script-play、stage、tavern-plugin | 列了 `app\presets\tavern\skills\` 目录 |
| 用户 Skill 能不能链接自己的 `references/` | 可以，内置 Skill 就是 `[文字](references/x.md)` 加 `tavern_read_skill_reference` 读取 | `create-card/SKILL.md:27`；`card-to-mvu/SKILL.md:8` |
| 参考文件之间互相链接在装进 dsh 后能不能点开 | 现在没法验证。需要 Skill 装好后，在工作台里让 Agent 通过 `tavern_read_skill_reference` 读一份带相对链接的文件，看它能否继续读链接指向的文件。由用户装好后让蒂亚读会话记录 | 需要已装好的 Skill |
