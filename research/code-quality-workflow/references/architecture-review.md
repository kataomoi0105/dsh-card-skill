# references/architecture-review.md（架构审查：软件与角色卡）
> B 类 · 原文：upstream/code-quality-workflow/references/architecture-review.md（28 行，英文）

## 一页看懂
- **这是做什么的**：一份「怎么体检一整个项目」的清单。软件部分看模块职责和重复数据源；角色卡部分看设定、世界书、提示词路由、变量、脚本和前端之间有没有自相矛盾。
- **它怎么做到的**：先找创作权威（用户确认过的设定），顺着真实存在的系统逐个查：设定与世界书边界、条目触发与提示词预算、变量初始化与更新、脚本/正则职责、素材与装配产物；找矛盾、找重复写入、找「没法测」的核心行为。
- **在 dsh 里差在哪**：「角色卡」那一节的思路很贴做卡，而且是 code-quality-workflow 整个 skill 里唯一对做卡有用的部分。但它的细节是 ST 视角：MVU 套件、蓝灯绿灯、PNG 装配、`$sillytavern-*` 工具。dsh 的对应物是原生 MVU（`[initvar]`/`[mvu_update]`）、常驻/非常驻条目、`tavern_validate_card`（只做静态校验）、舞台页面。
- **建议怎么改**：软件那一节（整节）不搬；卡那一节搬成一份「整卡体检清单」，把每条检查换成 dsh 的说法。属于「再写一个体检 Skill」的素材，不是原样可用。
- **要你决定的**：
  1. 要不要把这份清单做成 dsh 里的一个体检入口？目前内置 Skill 里没有整卡结构审查（polish-card 只精修文字，debug-card 是排错），这是个空位。
  2. 若要做：放在本 skill 里，还是并进 tavern-card-builder 的 `card-types-and-runtime-dependencies`？（原则上不并，按原结构留在原名文件里）

## ST 和 dsh 对照
| 检查项 | ST / TW | dsh | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 条目边界与触发 | 世界书蓝灯绿灯、position/order | 常驻 / 非常驻 / 关键词最多自动注入 5 条；通道 auto/prefix/tail | 词汇全换；还要查「纯资料条目含 `{{user}}` 是否被当动态」 | 见 _dsh-facts「世界书」 |
| 提示词预算 | 常驻条目总长度 | 注入预算 8192，每轮最多查 20 次 | 换数字 | 见 _dsh-facts |
| 变量 schema/初始化/更新 | MVU 套件，`schema.js` | 原生：`<initvar>`、`[mvu_update]`，`$meta.limits`，没有数组长度限制，空数组要 `["$__META_EXTENSIBLE__$"]` | 机制不同，清单要按 dsh 重列 | 见 _dsh-facts「MVU」 |
| 前端投影 | 状态栏与变量是否各管各的 | `Mvu.getMvuData(...)`；`mvuVisibility` 只影响面板 | 原则一致（别另存一份状态），写法换 | 见 _dsh-facts |
| 校验手段 | tw_card.py | `tavern_validate_card`，只做静态检查，不跑脚本与 MVU 结算 | 清单要明说「静态通过不等于能玩」 | `TP\prompts\card-workspace.md:9-10` |
| 「不要求模型私有推理作证据」 | 同 | DeepSeek 思考不进下一轮历史 | 原则一致 | 见 _dsh-facts「提示词与模型」 |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| 内置 Skill 里有没有整卡架构审查 | 没有 | 已读 polish-card 的 description（只精修文字）；debug-card 按名称是排错，未读全文，需定稿前确认 |
| 清单里的 dsh 项目是否完整 | 只覆盖 _dsh-facts 已列的机制 | 其余机制（dsh.rules 规则卡、舞台页）未逐项核对，由定稿者按需补 |
| 软件那一节（模块职责、依赖方向）对做卡是否有用 | 对做卡用处小 | 讲的是代码仓库；卡本身不是软件项目，除非用户做了插件 |
