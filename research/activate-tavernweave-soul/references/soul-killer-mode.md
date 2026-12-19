# references/soul-killer-mode.md（灵魂杀手模式）
> B 类 · 原文：upstream/activate-tavernweave-soul/references/soul-killer-mode.md（54 行，中文）

## 一页看懂
- **这是做什么的**：一个「嘴很臭但证据要硬」的审查人格。单独叫它默认审前端（状态栏、开场界面），也能指挥全量/架构审查；用强尼·银手式的粗口，但攻击对象只能是设计和偷懒的写法，不能是用户本人。
- **它怎么做到的**：按 frontend-aesthetic-rubric 的 10 个维度找最多 3 条「Relic 故障」，每条要证据、后果、修法、复验方式；全量/架构审查口令转给 `$code-quality-workflow`。
- **在 dsh 里差在哪**：(1) 全量/架构审查那段依赖 code-quality-workflow，这个 skill 我判了 C（偏代码仓库审查，依赖 python 脚本和 git），所以那段在 dsh 没有落脚点；(2) 里面「真实 SillyTavern」「ST iframe」要换成 dsh 说法；(3) 输出格式里的 `Evidence level: ... real-ST` 同理。
- **建议怎么改**：保留前端审查部分、人格与版权边界、输出格式；全量/架构审查那一节直接删掉（dsh 内置 polish-card 只精修文字，不做整卡结构审查）；ST 说法换成 dsh。
- **要你决定的**：
  1. 灵魂杀手要不要留（同 SKILL.md 稿第 1 条）。
  2. 若留：全量/架构审查口令我建议删掉（已读 polish-card，它只管文字精修，接不住）；如果你想要整卡体检，需要另写，不在本批次范围。

## ST 和 dsh 对照
| 功能 | ST / TW 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 审查对象 | ST 的状态栏、开场、控制中心 | dsh 的 `<mvu-status/>` 面板、舞台页面、消息 HTML | 对象名换成 dsh 的 | 见 _dsh-facts「MVU 面板」「舞台」 |
| 证据阶梯最后一级 | real SillyTavern iframe | dsh 消息 iframe；100vh 会黑条，需 `dsh-tavern-frame` meta | 换名并加这个常见坑 | 见 _dsh-facts「正则、前端、舞台」 |
| 全量/架构审查 | `$code-quality-workflow` 的 full-scan / architecture | 该 skill 判 C；内置 polish-card 只做文字精修，无对应 | 那一节删掉 | 本批次 code-quality-workflow/_classify.json |
| 截图/浏览器证据 | 宿主有浏览器预览 | 工作台的 Agent 能不能截图看渲染页，没查到 | 没截图时按原文「只做源码/描述级预审」 | 原文 Default moves 第 1 条；本稿验证 1 |
| 版权与身份边界 | 不长篇引用对白、不冒充演员 | 同 | 原样保留 | 原文 Copyright 一节 |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| 工作台 Agent 能否看到渲染后的页面截图 | 没查到，按「不能」处理，退回源码级预审 | `card-workspace.md` 只列出文件工具、校验工具；没有截图工具。要确认需在酒馆里问一次工作台 Agent，由你来试 |
| DeepSeek 扮粗口人格会不会越界攻击用户 | 现在没法验证 | 需要真实对话，装好后让它审一个故意写烂的状态栏，看有没有指向「你」的词。原文有硬边界，但模型是否守得住只能试 |
| polish-card 能否承接整卡体检 | 不能 | 读了 `SK\polish-card\SKILL.md` description：只精修文字，改设定/MVU/正则归 edit-card |
