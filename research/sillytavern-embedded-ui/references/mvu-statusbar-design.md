# references/mvu-statusbar-design.md（MVU 状态栏设计）
> B 类 · 原文：upstream/sillytavern-embedded-ui/references/mvu-statusbar-design.md（126 行，英文）

## 一页看懂
- **这是做什么的**：把已有的游戏变量（体力、好感、物品……）做成一个只读的状态栏，让玩家一眼看懂当前状况。
- **它怎么做到的**：先问「玩家要一眼看懂什么」，再逐项核对每个显示项的变量路径、数据形状、缺失/0/false/无效值各怎么显示，刷新时不写变量、不改存档，最后选实现方式。
- **在 dsh 里差在哪**：设计方法全部成立（尤其「0 和缺失要分清」「只读」「不要为了版面造变量」）。差别在 MVU 本身：dsh 是原生 MVU，没有 Zod schema、没有 `mvu_zod`/`hybrid` 卡类型；面板由开场的 `<mvu-status/>` + 正则注入；读取接口 `Mvu.getMvuData(...)` 已经是 `stat_data`；范围用 `$meta.limits`。
- **建议怎么改**：留下全部方法；删掉「mvu_zod / hybrid / legacy / Zod / schema」的措辞，改成 dsh 的「`<initvar>` 初值 + `[mvu_update]` 规则 + `$meta`」；「Return a missing gameplay field to the builder's variable design」改成「回 `card-to-mvu` 内置 Skill 加字段」。
- **要你决定的**：
  1. dsh 有 `mvuVisibility`（masked / trend / tiered），能让面板只显示模糊值（比如好感只显示「冷淡/亲近」）。原文的「别让颜色暗示角色知情或同意」可以和它合并成一条规则。要不要写进去？我倾向写，一句话带过。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 变量从哪来 | Zod schema + MVU 脚本（CDN 加载） | 开场末尾 `<initvar>` JSON，根上 `"$meta":{"strictSet":true}`；不用 Zod、不走 CDN | 原文「读 schema / 初始化 / 已有消费者」改成读 `<initvar>`、`[mvu_update]` 条目和现有面板 | _dsh-facts「MVU（原生）」；`mvu-format.md` 第 1、2 节 |
| 读取路径 | 因 API 而异，原文提醒「别无脑加 stat_data.」 | `Mvu.getMvuData({type:'message',message_id:'latest'}).stat_data` 已经是子树，路径从变量名开始写 | 原文这条提醒正好有用 | _dsh-facts；mvu-format.md 第 3 节 |
| 面板入口 | 脚本挂载 | 开场写 `<mvu-status/>`，正则 `dsh-mvu-status-view` 把它换成面板 HTML；另一条 promptOnly 正则把标记从模型历史里去掉 | 「改开场时保留末尾 `<initvar>` 和 `<mvu-status/>`」要写进注意事项 | mvu-format.md 第 3 节；`SK\edit-card\SKILL.md:23` |
| 刷新时机 | 文档化事件 | `eventOn(Mvu.events.VARIABLE_UPDATE_ENDED, fn)`；舞台页还可用 `DshCardPage.onData`，但它只管舞台快照，不替代 MVU 事件 | 「先渲染一次、再订阅事件、没状态就显示暂无」逐字适用 | `page-contract.md`「Helper」末段 |
| 数组/列表的形状 | 看 schema | 初值里数组要放 `"$__META_EXTENSIBLE__$"` 才能增减；`[]` 会让后台追加被拒；没有数组长度限制 | 原文「空列表看不出未来元素的形状」要补一条：面板读到的数组里没有 `$__META_EXTENSIBLE__$` 标记（开局后被去掉） | mvu-format.md 第 1 节；_dsh-facts |
| 数值范围 | 看 schema 约束 | `$meta.limits`：maxStep / min / max / cap / integer / meter / clamp / values | 「进度条只在范围有意义时用」→ 范围就从这里取，不要面板里另写一套 | `TP\lib\domain\mvu-limits.js` |
| 只给面板看的模糊化 | 无统一机制 | `mvuVisibility` 的 masked / trend / tiered：只影响面板，不进提示词 | 可以直接用来做「不该让玩家看到精确值」 | _dsh-facts；mvu-format.md |
| 前台是否「看得到」变量 | 变量常随消息注入 | 前台默认看不到当前值，只有路径目录；要值得调 `tavern_read_variables` 或常驻 + EJS | 面板能显示不等于模型知道；文中「knowledge rules」要补这句 | _dsh-facts |
| 主题色 | 自定 | 宿主变量 `--dsh-theme-*` | 用变量不写死颜色 | mvu-format.md 第 3 节 |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 里「mvu_zod / hybrid 卡类型」存在吗 | 不存在，原生 MVU 只有一种 | `mvu-format.md` 通篇没有类型区分；_dsh-facts 写明不用 Zod schema.js |
| 面板里读数组会不会见到 `$__META_EXTENSIBLE__$` | 不会，开局时被去掉 | mvu-format.md 第 1 节「标记只在初值里写…面板读到的数组里没有它」 |
| 刷新是否会触发生成或初始化存档 | `getMvuData` 是读取，`VARIABLE_UPDATE_ENDED` 是后台结算完才发的事件，面板订阅它不会反过来触发后台 | mvu-format.md 第 3 节（只读 + 订阅）；但没有源码级证明「读」绝不初始化，需要用户在新卡上打开面板确认变量不变 |
| `mvuVisibility` 的具体写法 | 写在 `extensions.dsh_tavern.mvuVisibility`（经 `tavern_apply_mvu` 的 `visibility` 参数），按路径声明 `mode`（masked / trend / tiered）、`placeholder`、`tiers`、`largeDelta`，路径支持 `*` 通配；`revealWhen` 目前只保留不执行 | `SK\card-to-mvu\references\mvu-format.md:102-107` |
