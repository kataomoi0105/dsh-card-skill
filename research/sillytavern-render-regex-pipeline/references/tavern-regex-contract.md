# references/tavern-regex-contract.md（正则字段与标志合同）
> B 类 · 原文：upstream/sillytavern-render-regex-pipeline/references/tavern-regex-contract.md（75 行，英文）

## 一页看懂
- **这是做什么的**：一张「正则规则有哪些字段、标志怎么组合、深度怎么算、哪些字段不能随便删」的字段说明书。
- **它怎么做到的**：列出卡内驼峰字段（`findRegex`、`promptOnly` 等）和 Helper 蛇形字段，给出判定顺序和 markdownOnly / promptOnly 的四种组合表。
- **在 dsh 里差在哪**：字段名在 dsh 里基本一样，是这批资料里**最接近 A 的一份**。差别在两处：① 原文「两个都关 = raw 阶段」，dsh 引擎里是「显示层和提示词层都放行」；② dsh 多了 `substituteRegex`（宏替换模式）的处理，原文只在字段名里一笔带过。
- **建议怎么改**：保留字段表、深度规则、保留未知字段这几节；把组合表改成 dsh 的实际行为；删去「offline runner」的措辞；`placement` 补上 1/2/3/5/6 的含义。
- **要你决定的**：无，按建议改。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 卡内字段 | id、scriptName、findRegex、replaceString、trimStrings、placement、disabled、markdownOnly、promptOnly、runOnEdit、substituteRegex、minDepth、maxDepth | 读写时规范化的就是这批字段（并把 `name` / `scriptName`、`enabled` / `disabled` 都兼容） | 一致 | `regex-manager.js:42-60` |
| 标志位组合 | 两个都关 = raw；只开 markdownOnly = display；只开 promptOnly = prompt；都开 = 两者 | 只开一个：只在对应层应用；都关或都开：两层都应用 | 「两个都关」的结果不同，需要在文中改写 | `tavern-regex-engine.js:98-99` |
| placement | 版本相关数字，别凭记忆 | 集合 {1,2,3,5,6}，非法数字被丢掉 | 可直接写明 | `regex-manager.js:10, 52-54` |
| 深度 | min/max 含边界，空 = 无限 | 同；当前深度缺省按 0 | 一致 | `tavern-regex-engine.js:104-108` |
| 编辑时运行 | `runOnEdit` | 编辑场景下 `runOnEdit !== true` 就跳过 | 一致 | `tavern-regex-engine.js:100` |
| 宏替换模式 | `substituteRegex` 三态 | 模式 1/2 会在匹配前把角色名/用户名代入查找式（2 为转义），身份缺失则跳过该条 | 原文没细讲，dsh 版建议补一句 | `tavern-regex-engine.js:170-176` |
| 替换串 | 原样、空串合法 | `{{match}}` 换成 `$0`，支持 `$1`、`$<name>`，trimStrings 在捕获组上删除 | 原文只说「JavaScript 替换语义」，dsh 有这两处额外规则 | `tavern-regex-engine.js:112-145` |
| 保留未知字段、保持顺序 | 警告而不删 | 规则按列表顺序依次替换 | 一致，可原样保留 | `tavern-regex-engine.js:163` |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 字段名与 ST 卡内字段一致 | 一致 | `regex-manager.js:42-60` 读到的字段名逐个对上 |
| 两个标志都关时的行为 | 两层都应用 | 代码判定见 `tavern-regex-engine.js:98-99`；真实游玩里没有复测，改成面向用户的断言之前，请用户在正则管理界面的预览里各跑一次（预览是界面 RPC，Agent 不能直接调用，`rpc/regex.js:35`） |
| 方言转换（卡内驼峰 ↔ Helper 蛇形） | dsh 内部已做 | `tavern-helper-regex-api.js:14-20`，source 到 placement 的映射在第 6 行 |
| 原文引用的 ST 官方 engine.js 行为是否与 dsh 完全一致 | 不下结论 | 本机没有取得 ST 上游源码，且 AGENTS.md 要求不自行补充未确认的机制差异；只在上面列出的几处用 dsh 自己的代码作依据 |
