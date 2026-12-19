# references/sillytavern-runtime-foundations.md（酒馆运行通识：一轮对话怎么跑）
> B 类 · 原文：upstream/consult-tavernweave-library/references/sillytavern-runtime-foundations.md（42 行，中文）

## 一页看懂
- **这是做什么的**：给要规划卡、世界书、状态系统的模型一页入门：预设、角色卡、世界书、脚本各管什么，一轮纯文字对话怎么组装，什么时候才需要叠 MVU 和界面。
- **它怎么做到的**：按 ST 链路讲：第 0 楼 → 扫描蓝灯常驻 / 绿灯关键词条目 → 按 position 和 `@D` 深度拼请求 → 双轨正则渲染 → 下一轮；MVU 四条目加 Zod 脚本；脚本进酒馆助手 iframe。
- **在 dsh 里差在哪**：第 1、2 节的骨架成立（四层分工、第 0 楼、世界书只有被送进请求的才可见、正则两轨）。不成立的是细节：没有 `@D2/@D1/@D0` 深度、没有蓝灯绿灯说法、MVU 是原生后台提交（不是模型吐补丁，不用 Zod 脚本）、dsh 里还有 `query_lorebook`、前台默认看不到变量值。另外它要求“传统六字段留空”，dsh 内置 create-card 是否这么要求，没核对。
- **建议怎么改**：重写成 dsh 版（约 40 行），保留“四层分工 / 一轮怎么走 / 按需叠加 / 重生成与回退”四节骨架，把术语换成 dsh 的（常驻 / 非常驻 / 动态，channel，`<initvar>`，`mvu_submit_update`），导航段改指 dsh 内置 Skill。
- **要你决定的**：1. “传统六字段留空，内容全放世界书”这条规矩要不要带进 dsh 版？（这是创作取舍，我倾向不强制，让 create-card 自己定。）2. 是否保留 swipe / 回退一节？dsh 有轮次记账（回退、重生成、压缩靠轮次），值得写。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 常驻条目 | 蓝灯 constant，进请求 | 常驻纯文字条目每轮原文进系统提示，前后台都收 | 叫法换成“常驻” | 见 _dsh-facts「世界书」 |
| 关键词条目 | 绿灯，扫 scan_depth 条 | 非常驻静态条目：命中最多自动注入 5 条；也可 `query_lorebook` 按需查；扫描深度默认 2，递归默认关 | 多了主动查询 | 见 _dsh-facts |
| 位置 | `@D2→@D1→@D0` 深度注入 | channel：auto / prefix / tail（tail 紧贴最新消息） | 说法整套换 | worldbook-channel.js 文件头注释 |
| 开场 | 第 0 楼 `first_mes` | 开局选中的开场立刻存成第 0 楼；开场不参与关键词扫描 | 多一条“不扫描” | 见 _dsh-facts |
| 预设 | 玩家全局预设 | 预设与卡各在固定位置原样发出，没有拼 CoT 的机制 | 提示词顺序不由卡控制 | 见 _dsh-facts「提示词与模型」 |
| MVU | 四条目 + Zod，模型吐补丁 | `<initvar>`、`[mvu_update]`、后台 `mvu_submit_update`；前台默认看不到值 | 整节要重写 | 见 _dsh-facts「MVU」 |
| 提示词模板 | ST-Prompt-Template / EJS | 内置同一引擎，`getvar('stat_data.路径')` | 一致 | 见 _dsh-facts |
| 正则 | markdownOnly / promptOnly | 同，卡内 `regex_scripts` | 一致 | card-extension-reading.js:53-54 |
| 脚本弹窗确认 | 玩家首次导入要点确认 | 未查 | 不写 | 见验证结果 |
| 重生成 / 回退 | swipe、楼层绑定 | 按“轮次”记账：一轮 = 一句玩家输入 + 一段回复 | 机制不同，结论相近 | knowledge\DSH开局页兼容.md |
| 压缩 | 无此节 | 默认手动，最近 10 轮不压，压缩时看不到世界书 | dsh 特有，应补 | 见 _dsh-facts |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 是否也要玩家确认脚本 | 没有证据；dsh 有自己的脚本宿主（tavern-script-host-adapter.js），确认流程没读 | 要在 dsh 导入一张带脚本的卡观察；由你下次导卡时看一眼即可 |
| 内置 create-card 对“传统字段留空”的态度 | 未核对 | 读 SK\create-card\SKILL.md 即可；改写前由我查 |
