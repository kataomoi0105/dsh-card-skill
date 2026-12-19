# references/frontend-fit.md（前端承载面适配门）
> B 类 · 原文：upstream/orchestrate-project-blueprint/references/frontend-fit.md（24 行，中文）

## 一页看懂
- **这是做什么的**：动手做界面之前先判断「值不值得做」：文字就够，还是要轻量展示、同层前端、独立前端。不推荐时要直说劝退，并给更轻的替代方案。
- **它怎么做到的**：一个 YAML 输出契约（recommended / fit / reason / fallback / driverOverride），加五条劝退信号（价值主要是文字、iframe 不稳、外壳吃掉预算、状态源不明、已有更稳的组件）。
- **在 dsh 里差在哪**：「承载面」选项要换成 dsh 真有的：消息里的 HTML（跑在 iframe）、舞台页 `dsh_tavern.pages`（最多 8 个，只在舞台模式显示，开舞台后导演模型每轮多跑两次，即额外成本）、面板（`<mvu-status/>`）。「同层 / 独立前端」是 ST 说法，dsh 没有这个分法。
- **建议怎么改**：把 recommended 枚举改成 `text-first | message-html | mvu-panel | stage-page`；劝退信号补一条「舞台模式会让导演模型每轮多算两次」，并补「页面不能联网，Tailwind/shadcn 的 CDN 用不了」。
- **要你决定的**：
  1. 舞台页的额外成本要不要写进劝退信号里。我建议写，一句话即可。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 同层前端 | 消息楼层内的 DOM/iframe | 消息里 HTML 在 iframe 跑；用 100vh 会黑条，需 `<meta name="dsh-tavern-frame" content="viewport">` | 劝退信号「同层生命周期不稳」在 dsh 变成「高度/黑条」问题 | 见 _dsh-facts「正则、前端、舞台」 |
| 独立前端 | 单独网页 | 无 | 删掉这一档 | 见 _dsh-facts |
| 舞台页 | 无 | `data.extensions.dsh_tavern.pages` 最多 8 页 | 新增一档 | 见 _dsh-facts |
| 外部资源 | 可用 CDN | 页面「不依赖外部网络资源」，小图内联 data: URI，本卡素材用 `asset()` | Tailwind CDN、shadcn、React 打包产物都要自己内联；对做卡性价比低 | page-contract.md:217 |
| 沙箱 | 视宿主 | 受信任会话同源无 sandbox；不受信任会话 `sandbox="allow-scripts"`，读写 parent 会抛错 | 前端写法要兼容两种 | page-contract.md:214-215 |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 页面能否加载 CDN 的 Tailwind | 官方契约写明不依赖外部网络，不应使用 | page-contract.md:217。真实能否联网未实测，需要用户开一局舞台页试；但即便能，契约不保证 |
| 舞台额外成本是否属实 | 属实（引自 _dsh-facts） | 见 _dsh-facts「正则、前端、舞台」：开舞台后导演模型每轮额外跑两次 |
