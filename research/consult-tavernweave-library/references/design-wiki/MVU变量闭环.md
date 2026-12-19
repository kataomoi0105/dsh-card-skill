# references/design-wiki/MVU变量闭环.md（MVU 变量闭环）
> B 类 · 原文：upstream/consult-tavernweave-library/references/design-wiki/MVU变量闭环.md（93 行，中文）

## 一页看懂
- **这是做什么的**：让卡的状态（数值、物品、进度）不靠模型“口头记住”，而是存成变量、每轮更新、状态栏读取。
- **它怎么做到的**：ST 用 MagVarUpdate：世界书规则教模型在回复末尾吐 `<UpdateVariable><JSONPatch>`，Zod 脚本校验，从 CDN 拉 bundle，酒馆助手脚本读写，状态栏监听 `Mvu.events.VARIABLE_UPDATE_ENDED`。
- **在 dsh 里差在哪**：dsh 是原生 MVU：开场写 `<initvar>`，规则写在 `[mvu_update]`，后台模型用 `mvu_submit_update` 提交，不是前台吐补丁；不从 CDN 加载，不用 Zod schema.js；`[mvu_plot]` 没有。前台默认看不到变量值。
- **建议怎么改**：不改原文，作为“ST 对照资料”留着；另在 dsh 版指向内置 card-to-mvu。要保留的只有“变量路径 → 更新规则 → 读点缺一截就别做花活”这条思路。
- **要你决定的**：1. 这页是否直接改写成 dsh 版“变量闭环”（四步：`<initvar>` → `[mvu_update]` → 后台提交 → 面板读取）？建议改写，约 50 行。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 初始值 | `[InitVar]` 关闭条目 | 开场末尾 `<initvar>` JSON，根上 `"$meta":{"strictSet":true}`，可选 `[initvar]` 兜底 | 位置和写法不同 | 见 _dsh-facts「MVU」 |
| 谁改变量 | 前台模型在正文末尾吐 JSONPatch | 后台模型 `mvu_submit_update`，路径相对 `stat_data` | 前台不再输出更新块 | 见 _dsh-facts |
| 操作集合 | replace / delta / insert / remove | 用 `$meta.limits`：maxStep、min、max、cap、integer、meter、clamp、values，无数组长度限制 | 范围控制方式不同 | TP\lib\domain\mvu-limits.js |
| 数组/对象扩展 | Zod 约束 | 空数组写 `["$__META_EXTENSIBLE__$"]`，可扩展对象写 `"$meta":{"extensible":true}` | 不写后台加不进元素 | 见 _dsh-facts |
| 结构校验 | Zod schema.js | 不用 Zod | 整段 Zod 内容不适用 | 见 _dsh-facts |
| 读变量 | `getVariables` / `Mvu.getMvuData` | 面板同样 `Mvu.getMvuData({type:'message',message_id:'latest'}).stat_data`；模型侧调 `tavern_read_variables` 或常驻 + EJS `getvar('stat_data.路径')` | 面板写法几乎一样，模型侧不同 | 见 _dsh-facts |
| 刷新事件 | `Mvu.events.VARIABLE_UPDATE_ENDED` | 同名 `eventOn(Mvu.events.VARIABLE_UPDATE_ENDED, fn)` | 一致 | 见 _dsh-facts |
| 事件名拼写坑 `initiailized` | 必须用枚举 | 面板用的是同一套事件枚举，建议同样用枚举 | 沿用 | 见 _dsh-facts（面板事件）；拼写本身没单独核对 |
| CDN 加载 bundle | 从 jsdelivr 拉 | 不从 CDN 加载 | 删掉相关步骤 | 见 _dsh-facts |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 里 `Mvu.events.VARIABLE_INITIALIZED` 是否存在 | 存在，dsh 自己的代码在用 | TP\lib\domain\mvu-card-apply.js:140 |
| dsh 是否识别 `<UpdateVariable>` 块 | 看 ST卡适配排查流程里“更新命令不进楼层，正则找不到”的结论，说明前台正文里没有这个块 | D:\Deepseek\workspace\docs\knowledge\ST卡适配排查流程.md 第 40–46 行 |
