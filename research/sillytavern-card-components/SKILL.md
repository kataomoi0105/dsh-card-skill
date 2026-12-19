# SKILL.md（卡片拆解与组件登记库）
> B 类 · 原文：upstream/sillytavern-card-components/SKILL.md（166 行，英文）

## 一页看懂
- **这是做什么的**：把别人的卡（JSON 或 PNG）安全地拆成一份份可审查的零件（世界书、MVU、正则、脚本、开场、前端页面），再用一份机器可读的「登记表」管理这些零件，按「配方」组合回卡，并证明拆了再拼起来没丢东西。
- **它怎么做到的**：原卡先复制进一次性沙盒、记哈希、只读；解码 PNG 里的 `chara`/`ccv3` 数据；每个零件记来源指针和哈希；登记表写依赖/冲突/运行时依赖；配方只选零件；组合后再拆一遍对比；成熟了才升格进共享库。
- **在 dsh 里差在哪**：「原卡只读、拆在副本里、记来源和哈希、拆完拼回去要对得上、不动已发布版本」这些原则非常适合，和你工作区 `拆卡\` 的规矩一致。但「登记表 + 配方 + 构建脚本 + 共享组件库」整套要有一个构建工具和源码仓库来跑，dsh 的用户 Skill 只有 Markdown，没有这套工具；dsh 工作台自己有读卡/复制卡（`tavern_read_card`、`tavern_copy_card`）和 `.dshcard` 导出。
- **建议怎么改**：保留「划边界、安全拆、同步字段链、验证拆装一致、只升格成熟件」的方法；删掉依赖 `tw_card.py`、manifest、sandbox 脚本的步骤，改成用工作台工具读卡、在 `拆卡\` 副本里拆；「运行时依赖分类」（host_required / embedded_required 等）里的 ST 项换成 dsh 的（Helper、MVU、舞台、插件）。
- **要你决定的**：
  1. 登记库/配方这一半（`component-model.md`）要不要？它适合你长期复用同一批零件（比如多张卡共用一套状态栏）。我把它放 C 类，等你有第二张卡想复用零件时再做；现阶段只留「拆卡方法」这一半。
  2. 拆卡 Skill 是不是该直接对应你已有的 `workspace\拆卡\` 目录约定（原卡 / 拆出 / 笔记.md），而不是 TW 的 snapshot/decoded/components/roundtrip 四层？我倾向对应你的约定，更简单。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 读卡 | 外部提取脚本，输出到沙盒 | `tavern_read_card`（`field`/`raw`/`search`）；卡结构是 `{kind, version, raw:{spec, data}, meta}` | 不用外部脚本，原卡不会被改 | `SK\edit-card\SKILL.md:12,16` |
| PNG 卡 | 自己解 PNG chunk（`chara`、`ccv3`） | 应用已能导入 PNG 卡（读取 tEXt/ccv3） | 手动解 PNG 的步骤可删，除非要在应用外检查 | 见验证 1 |
| 副本与改动 | 沙盒目录 | `tavern_copy_card` 复制卡；工作区 `拆卡\<卡名>\{原卡,拆出,笔记.md}` | 对应你的现有约定 | `workspace\拆卡\README.md`；`TP\prompts\card-workspace.md` |
| 来源指针与哈希 | 每个零件记 JSON pointer + 哈希 | 无现成工具；JSON pointer 在 `rawOperations` 里天然就是路径，如 `/data/extensions/dsh_tavern/pages` | 指针可以沿用；哈希要手动或让用户用系统工具 | `page-contract.md`「写入」 |
| 变量字段链 | 初值→schema→更新规则→输出→上下文→变量组→前端读者→示例 | 初值（开场 `<initvar>`）→`[mvu_update]` 规则→`$meta` 范围→`regex_scripts` 里的面板→（可选）舞台页；没有 schema 和变量组层 | 链条变短，且每个开场都要改 | `mvu-format.md`；`SK\edit-card\SKILL.md:23` |
| 运行时依赖分类 | host_required：Tavern Helper、ST-Prompt-Template 等；remote_runtime：CDN | Helper 内置兼容；MVU 原生不走 CDN；EJS 内置；插件靠 `.dshcard` 卡包 | 分类名可以留，内容全换；「CDN/国内镜像」这一类基本不需要 | _dsh-facts「MVU」「插件」 |
| 校验 | 脚本校验 + 实机 | `tavern_validate_card`（静态） | 「验证拆装一致」改成「拆前拆后各跑一次校验 + 对比 JSON」 | `TP\prompts\card-workspace.md` |
| 共享库升格 | 登记表 + 配方 + 构建 | 无 | 暂不做，见要决定 1 | — |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 应用能否导入 PNG 卡 | 能，代码里有对 `tEXt`/`ccv3` 的处理 | grep `TP\lib\client.js`、`domain\card-files.js` 等命中 `tEXt\|ccv3` |
| dsh 有没有导出「拆开」的零件文件的工具 | 没有现成的；零件拆分是你手工放进 `拆卡\拆出\` | `workspace\拆卡\README.md` 描述的是手工流程；工作台工具清单中没有「拆分导出」 |
| 拆装往返「语义一致」怎么比 | 没有现成工具。可行办法：读出 `raw` JSON，拆前后各存一份，用文本对比工具比；要自动化需要写脚本，那是工作区脚本，不是 Skill 的一部分 | 用户 Skill 只能带 Markdown（`SK\create-skill\SKILL.md:29`） |
| 原文的 `sillytavern-card-pipeline`（不要用本 Skill 做打包）在 dsh 里对应谁 | 打包/导出由内置 Skill 与应用功能负责（`create-dsh-card` 提到「导出卡包」） | `SK\create-dsh-card\SKILL.md:36` |
