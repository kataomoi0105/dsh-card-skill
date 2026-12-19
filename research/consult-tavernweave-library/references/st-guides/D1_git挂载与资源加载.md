# references/st-guides/D1_git挂载与资源加载.md（git 挂载与资源加载）
> B 类 · 原文：upstream/consult-tavernweave-library/references/st-guides/D1_git挂载与资源加载.md（556 行，中文）

## 一页看懂
- **这是做什么的**：卡里的脚本想从 GitHub / npm 的 CDN（jsdelivr）加载别人写好的 JS 模块（比如 MVU、状态栏库），怎么写、怎么防断网、怎么锁版本。
- **它怎么做到的**：在 Tavern Helper 脚本里用 `import` 拉 jsdelivr 链接，配多个镜像源做后备，再把库打包进卡（离线 vendor）当最后保险；`@main` 分支有约 12 小时缓存，要锁版本号。
- **在 dsh 里差在哪**：dsh 的 MVU 是原生的，不从 CDN 加载；舞台页面的约定是「不依赖外部网络资源」，素材用 `asset()`；卡里用到的库建议直接内联。"Tavern Helper 脚本执行上下文"那一节讲的是 ST 的脚本树，dsh 对应的是 Helper 兼容层，机制不同。
- **建议怎么改**：只留「版本锁定 / 多源后备 / 离线内联」这三条通用道理，其余 ST 脚本上下文、MVU CDN 范式删掉或指向 dsh 的原生做法。
- **要你决定的**：
  1. 要不要在 dsh 版里鼓励卡引用外部 CDN？建议不鼓励：用户在马来西亚，jsdelivr 有时不稳，内联更省事。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| MVU 加载 | 脚本 `import` CDN 上的 MVU | 原生 MVU，不从 CDN 加载 | 整套 MVU 的 CDN 范式作废 | 见 _dsh-facts |
| 舞台页的外部资源 | 无限制 | 约定「不依赖外部网络资源」，小图内联 `data:`，本卡素材用 `asset()` | 改成内联 / asset | `Tavern\app\presets\tavern\skills\stage\references\page-contract.md:218` |
| 脚本运行环境 | TavernHelper 脚本树，跑在 ST 页面里 | 卡 HTML 在 iframe 里跑；受信任会话同源、不受信任带 `sandbox="allow-scripts"` | 能不能 `import` 外链取决于网络，没有专门的 CSP 拦截（开场模板例外，见下） | `page-contract.md:214-215` |
| 开场模板 | 无 | 开场模板带严格 CSP：脚本、外连全禁 | 开场页不能引任何外链 | `Tavern\app\tavern-plugin\lib\domain\opening-setup.js:23` |
| 分支缓存 / 版本锁定 | `@main` 缓存 12 小时，锁 commit | 同理（这是 jsdelivr 本身的性质） | 通用，可保留 | 原文 6.1 |

按节取舍（原文章节 -> 去留）：
- §1 机制总览、§2 jsdelivr ESM 机制：保留 URL 格式、缓存、版本锁定三点，删 ST 专属的 testingcf 子域说明。
- §3 ST 脚本执行上下文：删，换成 dsh 的 iframe 两档会话一句话。
- §4 范式代码：多源 fallback 的写法可留，MVU 加载那段删。
- §5 API 表、附录本地路径：删。
- §6 避坑：@main 缓存、无版本号漂移留；testingcf 与 Cloudflare 同源失效留一句。
- §7 悬案：删，已在下面验证。

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 的卡 iframe 能否 import 外链 | 代码里未找到针对卡 iframe 的 CSP（只有开场模板有），理论上能；是否被某些网络环境挡住取决于用户网络 | grep `lib` 里 `Content-Security-Policy` 只命中 opening-setup.js 与一处无关代码。没有真机跑过外链，需要用户在自己的网络上测一次 |
| dsh 的 Helper 脚本能否顶层 await import | 未验证 | 需要真机跑一张卡；归 script-play / debug-card 的范围，这里不展开 |
