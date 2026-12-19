# references/media-manifest-contract.md（素材清单约定）
> B 类 · 原文：upstream/sillytavern-media-live2d-runtime/references/media-manifest-contract.md（48 行，英文）

## 一页看懂
- **这是做什么的**：给卡用到的每个素材记一份"身份证"：稳定 id、种类、来源、预加载级别、生命周期（跟着卡/聊天/消息），并规定音频通道和 Live2D 的声明项。
- **它怎么做到的**：不要求单独的 manifest 文件，而是把这些信息写在卡的脚本、界面配置或设计笔记里。
- **在 dsh 里差在哪**：dsh 的素材包本来就有清单和稳定 id（条目有 `id`、`kind`、`media` hash、触发词），文件由素材库导出并保证"文件与清单一致、内容哈希一致"；预加载级别、生命周期、`fallbackAssetId` 这些字段没有对应物，后备由舞台内置。
- **建议怎么改**：只保留"id 稳定且唯一、来源路径安全、记录授权与大小"三点，用 dsh 素材包的字段重写；音频通道（bgm/ambient、四种循环模式、音量 0–100）和 Live2D 的 `provider/runtimeGlobal/versionProbe` 声明整段删除，换成指向 `stage` 的 `asset-music-sound.md`、`asset-live2d-spine.md`。
- **要你决定的**：无，按建议改。

## ST 和 dsh 对照
| 功能 | ST 怎么做 | dsh 怎么做 | 差在哪 / 怎么办 | 依据 |
|---|---|---|---|---|
| 素材稳定 id | 要求唯一 | 素材条目有 `id`（如 `rain-theme`），读写用 `expectedRevision` 防冲突 | 已内置 | `SK\stage\references\asset-music-sound.md` |
| 种类 | audio/image/video/live2d-… | music / sfx / ambient / figures / backgrounds / cg 等条目种类，Live2D 挂在人物服装里 | 种类划分不同 | `SK\stage\references\assets.md` 目录；`asset-live2d-spine.md` |
| 来源路径 | 相对路径或 HTTPS，可附 SHA-256 | 上传得 `hash`，条目 `media` 引用 hash；包清单带内容哈希 | dsh 用内容哈希引用，不用远程 URL | `SK\create-dsh-card\references\format-and-stage.md:13,71` |
| 预加载 eager/lazy/on-demand | 声明 | 无对应字段（未找到） | 删除 | 见 SKILL 稿验证结果 |
| 生命周期 card/chat/message | 声明 | 素材随"绑定到卡的包"存在；音乐场景由导演每轮选，可用 `setScene` 持久换景 | 概念不同 | `SK\stage\references\page-contract.md:106` |
| 音频通道、循环模式、音量 | `bgm`/`ambient`；repeat_one/repeat_all/shuffle/play_one_and_stop；0–100 | 音乐可设 `volume`（0–1）、循环点 `loopStart/loopEnd`；环境音默认循环；没有"播放列表模式" | 字段和范围都不同，不能照抄 | `asset-music-sound.md`「字段要点」 |
| Live2D 声明 provider/runtimeGlobal | 要自己探测扩展 | 用户在界面安装运行库；卡只写服装里的模型引用和 `emotionMap` | 卡作者不用管运行库 | `asset-live2d-spine.md` |
| 保留未知元数据键 | 要求 | 改素材条目用 `patch`，数组整体替换前先读出现有内容 | 同一原则 | `asset-live2d-spine.md` 第 2 步 |

## 验证结果
| 问题 | 结论 | 依据 / 为什么现在没法验证 |
|---|---|---|
| dsh 素材包是否保证文件和清单一致？ | 是：内容文件、manifest.files 与 contentHash 必须由同一份最终内容生成 | `SK\create-dsh-card\references\format-and-stage.md:71` |
| 素材条目的完整 kind 清单 | 需以工具为准 | `tavern_assets_read` 的 `schema` 动作能列字段；这里没有调用（只能在工作台里调用），由建这类卡时当场读 |
