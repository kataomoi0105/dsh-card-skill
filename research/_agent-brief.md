# 子 agent 工作规矩（所有批次共用）

仓库：`D:\Deepseek\workspace\dsh-card-skill`。目标是把 TavernWeave（给 SillyTavern 的 24 个 skill）适配成 dsh-tavern 版，**名字、目录、文件名都照原版**。先读仓库 `AGENTS.md` 和 `research\_dsh-facts.md`（已查明的 dsh 事实，直接引用，不用重查）。

用户是编程小白，在马来西亚，中文写作；写给他看的东西要大白话，术语第一次出现时用一句话解释。用户的偏好：偏现实沙盒，不要「没做 A 就玩不到 B」锁内容；提示词用正面说法、先锚定身份，不列一串「不要」。

## 原文在哪
`upstream\<skill>\...`（只有 .md）。完整原仓库（含脚本）在 `C:\Users\User\AppData\Local\Temp\claude\s\662302072111\scratchpad\tavernweave\repo\`，是第三方代码：**只读，不运行任何脚本、npm、python、node**。

## 给你负责的每一份 .md 分类

| 类 | 意思 | 判断标准 |
|---|---|---|
| **A** | 小修就能用 | 内容主要是写法、方法、流程，跟平台无关；或者只有少量 ST 说法要换成 dsh 说法。改完不需要用户斟酌 |
| **B** | 要斟酌 | 目的在 dsh 也成立，但实现机制不一样（例如世界书蓝灯绿灯、MVU 套件、Tavern Helper 脚本、正则管线），要想清楚 dsh 里怎么做，可能有取舍需要用户拍板 |
| **C** | ST 专属，先放着 | 功能只有 ST 有、dsh 没有或完全不同（ST 扩展开发、ST 部署运维、STScript、tw_card.py 打包流程等），留到最后处理 |

拿不准 A 还是 B 时选 B。一个 skill 整体对做人物卡用处很小（例如纯编程工作流），照样分类，并在 reason 里写明「对做卡用处小」。

## 每类要交什么

**A 类 → 直接改好**，写到 `skills\<skill>\<原路径>`：
- 先原样复制原文，再做最小改动：ST 专属说法换成 dsh 的（用 `_dsh-facts.md`），删掉只对 ST 成立的句子，指向不存在的 TW 工具（如 tw_card.py）的地方改成指向 dsh 内置 Skill 或删掉。保留原语言、原结构、原文件之间的链接。不重写、不翻译。
- 文件最上面加一段：
  ```
  > dsh 版改动：<一到三行，列出改了什么>（原文：upstream/<skill>/<原路径>）
  ```
- 原文已经完全适用时也照样复制过去，改动行写「无需改动」。

**B 类 → 写 review 稿**，写到 `research\<skill>\<原路径>`（同名 .md），40–90 行，大白话，结构固定：
```
# <原路径>（中文名）
> B 类 · 原文：upstream/<skill>/<原路径>（N 行，中/英文）

## 一页看懂
- **这是做什么的**：一两句，说它要解决的问题
- **它怎么做到的**：一两句，ST 里的做法
- **在 dsh 里差在哪**：一两句，哪里不成立或要换
- **建议怎么改**：一两句
- **要你决定的**：编号列出需要用户拍板的点；没有就写「无，按建议改」

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
（每条 dsh 说法要有出处：文件名，能给行号就给；或写「见 _dsh-facts」）

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
（能查就当场查完写结论；查不了就写为什么、需要什么条件、谁来做。不留只写「待验证」的条目）
```

**C 类 → 只分类**，不写文件。

## 分类结果文件（必交）
写 `research\<skill>\_classify.json`（如果你只负责某个 skill 的一部分，任务里会给你一个带后缀的文件名，照用）。UTF-8，格式：
```json
{
  "skill": "<skill 名>",
  "purpose": "这个 skill 是做什么的（一句大白话）",
  "files": [
    { "path": "references/xxx.md", "zh": "中文短名", "class": "A", "reason": "一句话：为什么归这类", "output": "skills/<skill>/references/xxx.md" },
    { "path": "references/yyy.md", "zh": "中文短名", "class": "B", "reason": "…", "output": "research/<skill>/references/yyy.md" },
    { "path": "references/zzz.md", "zh": "中文短名", "class": "C", "reason": "…", "output": null }
  ]
}
```
`path` 相对 skill 根目录（例如 `SKILL.md`、`references/a.md`），必须覆盖你负责的**每一份** .md，一份不漏。

## 规矩
- 只写自己负责的那些输出文件，不改别的文件，不改 `status.json`、`board.html`，不 git commit。
- dsh 的说法必须有依据；没把握就归 B，在验证结果里写清。
- 完成报告：每个 skill 一行「skill 名：A x 份 / B y 份 / C z 份」，再列出 B 类里「要你决定的」最重要的 1–3 条。
