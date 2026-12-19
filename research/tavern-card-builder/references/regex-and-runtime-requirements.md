# regex-and-runtime-requirements 评估稿（正则、脚本与运行要求）

> 状态：草稿，等用户 review
> 原文：`upstream/tavern-card-builder/references/regex-and-runtime-requirements.md`（41 行，英文）

---

## 一、原文在做什么

给卡加正则（按规则自动替换文字的小工具）、酒馆助手脚本、额外模型之前，要先写清楚的「合同」：正则在哪一步生效、流式输出（模型边写边显示）中途和写完后各是什么样、跑两次结果一样（幂等）、匹配不上时不出错；脚本什么时候启动和清理、能读写什么、防重复注册、CDN 卡住时怎么提示；依赖按上一份资料的六类归档；额外模型或外部 API 要写清隐私、费用、超时、回退，卡里不准放 API 密钥。

| 节 | 在说什么 |
|---|---|
| 1. 卡内正则 | 改正则前先定：作用于哪段文字、哪个阶段（发给模型 / 显示）、替换成什么、作用多少层消息、流式中途和完成后的表现、执行顺序和幂等、匹配不上时的回退。不准用正则掩盖坏掉的 MVU 或漏出来的提示词。 |
| 2. 酒馆助手脚本 | 每个脚本写清：触发事件、切换聊天时的清理、读写范围（只读面板不写状态）、防重复注册、CDN 超时提示。写 API 前查 ST API 参考。 |
| 3. 打包与依赖 | 卡里必需的正则 / 脚本缺了就不准导出；CDN 导入写明镜像回退；地区加载器保留并只启用一个；卡里写 `enabled: true` 不等于玩家浏览器真跑了。 |
| 4. 额外模型 / API | 当成独立子系统：写清隐私、费用、超时、取消、回退；不在卡里放密钥。 |

---

## 二、逐个功能评估

| 功能 | dsh 有没有对应 | 依据 | 结论 | 理由 |
|---|---|---|---|---|
| 正则作用阶段：发给模型 / 显示、层数 | 有，字段与 ST 相同（placement、promptOnly、markdownOnly、minDepth / maxDepth、runOnEdit） | `domain/tavern-regex-engine.js:91-110`；用法见 `create-card/SKILL.md:29`、`card-to-mvu/references/mvu-format.md:42-48` | 不搬 | 机制归内置 Skill。 |
| 正则在流式中途的表现 | 没查到明文（见第四节） | — | 不搬 | 属于显示机制，不是人物写法；有问题走 debug-card。 |
| 不用正则掩盖坏掉的 MVU / 漏出的提示词 | 精神相同：不改卡掩盖宿主故障；状态栏用 promptOnly 正则清历史是正式做法，不算掩盖 | `debug-card/SKILL.md:15,37` | 不搬 | 属于排错原则，归 debug-card。 |
| 脚本生命周期、防重复注册、切聊天清理 | 有：插件 API 讲了重复注册报错、卸载后移除；切回后监听器缺失列为 debug-card 排查项 | `tavern-plugin/references/plugin-api.md:208`；`tavern-plugin/references/plugin-api-ui.md:436`；`debug-card/SKILL.md:57` | 不搬 | 归 tavern-plugin / debug-card。 |
| 依赖打包、CDN 镜像回退、地区加载器 | 宿主接管 | `domain/tavern-helper-scripts.js:21-25,41-43`（剥掉 MVU CDN 加载）；`domain/tavern-remote-assets.js:72-73`（锁定并缓存 jsDelivr） | 不搬 | 见 card-types 评估。 |
| `enabled: true` 不等于真的跑了 | 有同样意思 | `domain/card-validation.js:69`（格式通过不代表运行成功）；`prompts/card-workspace.md:11` | 不搬 | 已有。 |
| 额外模型：写清费用、超时、回退 | 有：MVU 后台结算由宿主做，建卡时告诉用户会增加后台调用；舞台的判断模型写明按轮计费、是全局设置 | `create-card/SKILL.md:18`；`stage/references/directing-judge.md:19,37` | 不搬 | 已有。 |
| 卡里不放 API 密钥 | 有：密钥用 DSH credentials，不进代码和设置；导出 ZIP 不含密钥 | `tavern-plugin/SKILL.md:14`；`tavern-plugin/references/plugin-api-data.md:252`；`stage/references/sharing.md:24` | 不搬 | 已有。 |

---

## 三、结论

**不搬（0 条）**。整份是正则、脚本、依赖的机制合同，按仓库 `AGENTS.md` 的分工归内置 Skill（create-card、card-to-mvu、tavern-plugin、debug-card），dsh 都已有对应或由宿主接管。tavern-card-builder（dsh 版） 不碰正则和脚本。

---

## 四、验证结果

| 判断 | 怎么确认的 |
|---|---|
| dsh 正则字段与 ST 相同 | 读 `tavern-regex-engine.js:85-110` 的 `enabledFor` |
| 脚本生命周期在插件文档里 | grep 内置 skills「重复注册|监听器」，命中 plugin-api.md:208、plugin-api-ui.md:436、debug-card:57 |
| 宿主接管 CDN | 读 `tavern-helper-scripts.js:15-50`、`tavern-remote-assets.js:13-81` |
| 密钥不进卡 | 读 tavern-plugin/SKILL.md:14、plugin-api-data.md:252、sharing.md:24 |
| **dsh 展示正则在流式中途怎么跑** | **没法确认**。内置 skills 没有讲；在 `tavern-regex-display.js`、`reply-presentation.js` 里 grep `stream|partial|pending` 无命中，相关逻辑可能在前端打包文件 `client.js`（压缩过，读不了）。不影响本稿结论（不搬）。要确认需要：一张带展示正则的卡，用户在游玩区看一轮流式输出，截图或用 debug-card 读该轮的 display 记录对照。由用户操作，蒂亚读记录。 |
