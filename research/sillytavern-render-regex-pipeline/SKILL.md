# SillyTavern Render Regex Pipeline / SKILL.md（正则渲染流水线）
> B 类 · 原文：upstream/sillytavern-render-regex-pipeline/SKILL.md（99 行，英文）

## 一页看懂
- **这是做什么的**：改正则之前先把「这条规则会不会命中、在哪个阶段命中、替换成什么」变成可重复的测试，而不是在酒馆里碰运气。
- **它怎么做到的**：写一份 fixture（测试用例 JSON），用 TW 自带的三个 node 脚本（validate / run-fixtures / trace）离线跑，输出「输入 → 启用 → 来源 → 去向 → 深度 → 匹配 → 输出」的逐步轨迹；离线结果和真酒馆不一致时，以酒馆为准，再交给 runtime-debug 取证。
- **在 dsh 里差在哪**：三个脚本不存在，也不能在 dsh 的 Agent 里跑 node。但「先判定、再对照真实结果」的思路成立，而且 dsh 自己就有现成的对照物：正则引擎（`tavern-regex-engine.js`）、规则预览（`regex-manager.js` 的 `preview`，会返回每条规则被跳过的原因）、debug-card 的 `diagnostics` / `regex` 层。
- **建议怎么改**：保留「分清方言 → 逐级判定 → 以宿主为准」的流程骨架，把脚本调用换成人工推演 + `tavern_validate_card`（静态格式）+ 游玩记录里的 `diagnostics` 层，并指向 debug-card；删掉 fixture / 脚本相关段落。
- **要你决定的**：
  1. 这份 SKILL 是并进 `tavern-card-builder` 的「写正则」一节，还是单独留一个小 Skill？（结构规矩是不新建原版没有的文件，所以倾向保留同名文件、内容压到 40 行以内。）

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 规则存放位置 | 卡内 `regex_scripts`（驼峰）；Tavern Helper 另有蛇形 `TavernRegex` | 卡的 `data.extensions.regex_scripts`；Helper 的 regex API 在内部把两种形态互相转换 | 方言概念仍成立；写卡时只需写卡内驼峰那种 | _dsh-facts「正则」；`tavern-helper-regex-api.js:6-20` |
| 离线验证脚本 | validate / run-fixtures / trace 三个 node 脚本 | 没有 | 改成人工推演；格式问题交 `tavern_validate_card` | _dsh-facts（validate 只做静态格式校验）；AGENTS.md |
| 阶段判定顺序 | 启用 → 来源/placement → display/prompt → 深度 → 匹配 → 替换 | 引擎顺序：启用 → placement → markdownOnly/promptOnly 层 → 编辑时是否运行 → 深度 → 逐条替换 | 顺序基本一致，多出 `runOnEdit` 一关 | `tavern-regex-engine.js:91-110` |
| 「两个标志都没开」 | 原文说是第三个阶段「raw」 | dsh 引擎里两个都没开 = 显示层和提示词层都放行（只有 markdownOnly≠promptOnly 才按层过滤） | 这条和原文说法不同，写给 dsh 用户的文字要换成 dsh 的说法 | `tavern-regex-engine.js:98-99`；`regex-manager.js:187` |
| placement 数字 | 原文要求别凭记忆翻译 | dsh 认 1/2/3/5/6（用户输入、AI 输出、斜杠命令、世界书、推理） | 数字表可直接给出，不必再去查上游 | `regex-manager.js:10`；`tavern-helper-regex-api.js:6` |
| 规则合并顺序 | 全局/预设/卡三层，宿主说了算 | 全局 → 预设 → 卡片；debug-card 的 `regex` 层给完整列表 | 取证有现成入口 | `debug-card/references/evidence.md`（完整上下文层） |
| 与宿主结果对照 | 交 runtime-debug | 交 debug-card（读 `display` / `saved-display` / `diagnostics`） | 注意 `diagnostics` 按当前卡计算，不是历史记录 | `debug-card/references/evidence.md`「按症状选层」 |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 有没有 TW 那三个脚本 | 没有，也不应依赖 | 用户 Skill 只能打包 Markdown（`SK\create-skill\SKILL.md:29`） |
| 「两个标志都没开」在 dsh 是什么行为 | 显示层与提示词层都会应用 | 读了 `tavern-regex-engine.js:98-99` 和 `regex-manager.js:187`；没有在真实游玩里复测，若要改写成面向用户的规则，建议用 regex-manager 的预览各跑一次确认 |
| dsh 有没有内置规则预览 | 有（`preview`，返回命中数和跳过原因），通过界面用的 RPC `previewRegexScripts` 提供，不是 Agent 工具 | `regex-manager.js:380-410`；`rpc/regex.js:35`。所以 Skill 里不能写成「调用预览」，只能写成「请用户在正则管理界面的测试里试」 |
| 离线结果与宿主不一致时怎么办 | 以宿主为准，读 `diagnostics` | 同上 debug-card evidence.md |
