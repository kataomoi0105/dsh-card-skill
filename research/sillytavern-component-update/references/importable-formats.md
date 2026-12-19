# references/importable-formats.md（可导入的组件格式）
> B 类 · 原文：upstream/sillytavern-component-update/references/importable-formats.md（73 行，英文）

## 一页看懂
- **这是做什么的**：写清楚"角色卡里的正则"和"酒馆助手（Tavern Helper）脚本/文件夹"的 JSON 长什么样，哪些字段必须有，ID 不能重复。
- **它怎么做到的**：按 ST 角色卡扩展里的字段列表（正则 `RegexScriptData`，脚本 `type/id/name/content/button/data…`）逐项列出。
- **在 dsh 里差在哪**：形状大体通用——dsh 读卡时识别的脚本字段（id、name、type、enabled、content、data、info、button）与这里一致，而且还兼容旧的写法；正则同样放在 `extensions.regex_scripts`。正则的 placement 数字也沿用 ST 编号（见验证结果）。
- **建议怎么改**：作为"格式速查"保留，改成 dsh 说法：路径是 `data.extensions.regex_scripts` 与 `data.extensions.tavern_helper.scripts`；删去"API 方言（snake_case）"那段和对 `$sillytavern-api-reference` 的引用。
- **要你决定的**：无，按建议改。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 角色卡正则 | `extensions.regex_scripts`，字段 id/scriptName/findRegex/replaceString/placement/markdownOnly/promptOnly… | 同一位置；分"展示正则"和"promptOnly 正则" | 基本一致，写法照 `create-card` | `SK\create-card\SKILL.md`；见 _dsh-facts「正则」 |
| 酒馆助手脚本 | `extensions.tavern_helper.scripts[]`，含 button/data/export_with | 读卡时认 `tavern_helper.scripts`，字段 id/name/type/enabled/content/data/info/button；也兼容旧的 `tavernhelper_scripts` 等老位置 | 一致，且 dsh 向前兼容 | `TP\lib\domain\card-extension-reading.js:84-110,179` |
| 文件夹（folder 里套脚本） | `type:"folder"` + `scripts` | 读取时 folder 作为一个条目原样保留（`type` 字段照抄），没有把子脚本拆平 | 能保存与回读，是否在运行时展开子脚本这里没有证据，不下结论 | `card-extension-reading.js:84-110` |
| ID 全批唯一 | 要求 | 读取时没有 id 的会自动补 `helper-N`；是否查重没看到 | 建议写进守则，由人/工具保证 | `card-extension-reading.js:92` |
| `</script>` 不能出现在脚本内容 | 导入端限制 | dsh 的消息 HTML 在 iframe 里运行，是否有同样限制没确认 | 保留这条守则不吃亏 | 见 _dsh-facts「前端」 |
| 正则的 `disabled` 等必填布尔 | 不要偷偷补缺 | 校验器会报格式问题（具体字段规则未逐条读） | 不改 | `TP\lib\domain\card-validation.js` |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 读脚本用到哪些字段？ | id、name、type、enabled/disabled、content、data、info、button(.enabled/.buttons) | `card-extension-reading.js:90-110` |
| placement 数字在 dsh 里含义一样吗？ | 按 ST 的编号用：dsh 的正则引擎用 `Number(placement)` 去 `placement` 数组里匹配，默认查 2（ST 里 2 是 AI 输出） | `TP\lib\domain\tavern-regex-engine.js:85-94` |
| 嵌套文件夹规则？ | 没有证据显示 dsh 展开子脚本；格式守则里保留"文件夹只含脚本、ID 全批唯一"即可 | 只读了读卡函数，运行时展开逻辑不在这个文件里；要验证需用一张含文件夹脚本的卡在游玩区跑一次，由你有这类卡时试 |
