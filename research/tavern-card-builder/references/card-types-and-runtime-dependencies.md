# card-types-and-runtime-dependencies 评估稿（卡类型与运行依赖）

> 状态：草稿，等用户 review
> 原文：`upstream/tavern-card-builder/references/card-types-and-runtime-dependencies.md`（95 行，英文）

---

## 一、原文在做什么

给 SillyTavern 卡分类、列依赖。分类：纯文字卡 `text`、带 Zod 校验的 MVU 卡 `mvu_zod`（Zod 是一种 JS 数据格式校验库）、两套状态系统并存的 `hybrid`，再加一串能力标记（正则、酒馆助手脚本、远程加载、内嵌界面、EJS 模板等）。依赖分六类：宿主要装的扩展、卡里必须带的、运行时从 CDN（公共文件加速站）下载的、地区备用加载器、可选增强、只在作者电脑上用的开发工具。最后交付时跟作者说清类型、依赖、首次导入要点哪些同意框。

| 节 | 在说什么 |
|---|---|
| 1. 分类看证据 | 看实际文件（spec 版本、变量初始化、正则、脚本、内嵌 HTML、EJS、CDN 导入），不看卡名。未知扩展字段原样保留。 |
| 2. 三种类型 + 能力标记 | text / mvu_zod / hybrid；部件多不等于 hybrid；单人 / 多人是另一个维度。 |
| 3. 共同核心 | 每张成品卡都要有能用的开场 + 有内容的世界书。表格列出三种卡在开场、世界书、状态、正则脚本、界面上各要什么。 |
| 4. 旧版非 Zod MVU | 老式变量卡如实标「旧 MVU，缺 Zod」，不强行升级。 |
| 5. 依赖六类 | host_required / embedded_required / remote_runtime / regional_alternative / optional / development_only，各自怎么处理。 |
| 6. 追 mvu_zod 依赖链 | schema.js → 打包的运行脚本 → CDN 上的 MVU + Zod → 酒馆助手 → 作者本地 zod。 |
| 7. 依赖台账字段 | 复杂卡记 id、角色、类别、来源、证据、回退、失败表现等十几个字段。 |
| 8. 交付摘要 | 说清类型、已验证的部件、要装的扩展和同意框、CDN 回退、开场和世界书是否就绪。 |

---

## 二、逐个功能评估

| 功能 | dsh 有没有对应 | 依据 | 结论 | 理由 |
|---|---|---|---|---|
| 分类看实际文件，不看卡名 | 有：总览 / 审计工具直接读卡的结构 | `card-to-mvu/SKILL.md:12`（`tavern_mvu_overview` 看开场、结构、世界书、正则、脚本、旧状态协议）；`card-to-program-driven/references/audit-and-architecture.md:3-9`（`tavern_audit_card` 一次返回标签、正则数量、全部世界书分类） | 不搬 | 内置已做。 |
| text / mvu_zod / hybrid 三分类 | 分法不同：dsh 是普通卡、MVU 卡、程序型卡（.dshcard）、DSH 原生 / 舞台卡；dsh 的 MVU 用 `$meta` 写取值范围，不走卡里的 Zod schema | `create-card/SKILL.md:3,10`；`card-to-program-driven/SKILL.md`；`card-to-mvu/references/mvu-format.md:109`（「取值范围」一节） | 不搬 | 分类服务于 ST 的打包和依赖，dsh 有自己的分法。 |
| 未知扩展字段原样保留 | 有：保存时跑同一套扩展检查，只改指定字段 | `domain/card-validation.js:43-46`；`edit-card/SKILL.md:14`（rawOperations 按 JSON Pointer 改） | 不搬 | 平台机制。 |
| 每张卡必须有开场 + 有内容的世界书 | 不同：缺开场只给 warning；世界书「设定较多时才建」 | `card-validation.js:54`；`create-card/SKILL.md:16` | 不搬 | TW 这么要求是因为它把经典字段清空、全部放世界书；dsh 流程不同。 |
| 多开场各自的初始状态对得上 | 有 | `card-to-mvu/SKILL.md:22`（每个开场写自己的 `<initvar>`，不借其他开场补齐） | 不搬 | 内置已做。 |
| 旧版非 Zod MVU 如实标注、不强行升级 | 不适用；dsh 有旧状态协议（如 ERA）迁移流程，且用户要求时才转 | `card-to-mvu/SKILL.md:14,16` | 不搬 | dsh 没有 Zod 这一层。 |
| 依赖六类 / 依赖链 / 依赖台账 | 宿主接管了大部分：MVU 由宿主自带，卡里加载 MVU 的 CDN 语句会被识别并剥掉；卡里其他 jsDelivr 引用由宿主锁定版本并缓存；酒馆助手脚本宿主支持，玩家可按卡静音 | `domain/tavern-helper-scripts.js:21-25,41-43`；`domain/tavern-remote-assets.js:72-73`；`lib/card-scripts.js:58-73` | 不搬 | 作者不用再管 CDN 镜像回退、地区加载器、首次导入同意。 |
| 交付摘要 | 有 | `create-card/SKILL.md:32`（报告卡片路径、开场切入点、启用功能与校验结果）；`card-to-mvu/SKILL.md:31` | 不搬 | 内置已做。 |
| 单人 / 多人是独立维度 | — | — | 不在本稿处理 | 归 lorebook-and-prompts 评估。 |

---

## 三、结论

**不搬（0 条）**。整份讲的是 ST 的卡分类和打包依赖，dsh 由宿主接管或有自己的分类。跟人物写法有关的只有「单人 / 多人」一句，已归 lorebook-and-prompts。

---

## 四、验证结果

| 判断 | 怎么确认的 |
|---|---|
| dsh 的卡类型分法 | 读 create-card、create-dsh-card、card-to-program-driven 三个 SKILL.md 的 description |
| dsh MVU 不用卡内 Zod | 读 `mvu-format.md` 第 5 节（取值范围用 `$meta.limits`）；`card-validation.js` 只调用 `mvu-card-check.js`，不加载卡里的 schema |
| 宿主剥掉 MVU CDN 加载 | 读 `tavern-helper-scripts.js:15-50` |
| 宿主锁定并缓存 jsDelivr 引用 | 读 `tavern-remote-assets.js:13-44,72-81`（注释「Resolve mutable jsDelivr GitHub references once and persist the commit pin」） |
| 脚本可按卡静音 | 读 `card-scripts.js` 全文 |
| 缺开场只是 warning | 读 `card-validation.js:54` |

本稿没有无法验证的条目。
