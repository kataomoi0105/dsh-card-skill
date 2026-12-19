## 先拍板：这些会影响很多份

每条都有我的建议。**没意见就整张照建议走**，有意见的在那一条上划词批注就行。括号里是相关的稿子，点一下能跳过去。

### 做卡的基本规矩
1. **新卡的经典字段（描述、性格、场景）留空、全写进世界书吗？** TW 的规矩是留空；dsh 内置 create-card 是直接填。建议**照 dsh 直接填**，不强制留空。（[card-writing](f/tavern-card-builder/references/card-writing.md)、[authoring-detail](f/tavern-card-builder/authoring-detail.md)、[runtime-foundations](f/consult-tavernweave-library/references/sillytavern-runtime-foundations.md)）
2. **成品卡的硬标准。** 建议「至少一个能玩的开场」是硬标准；世界书不强制，纯文字小卡可以没有。（[configuration-contracts](f/sillytavern-card-pipeline/references/configuration-contracts.md)）
3. **决定记录放哪。** 建议放资源目录 `materials\<卡名>-决定记录.md`。已查到工作台能读写这类文件。（[creative-authority](f/tavern-card-builder/references/creative-authority.md)）
4. **剧情的「定幕 / 阶段」只做可选，只管怎么演，不锁能玩到什么。** 剧情图是实验功能，要开环境变量 `DSH_TAVERN_STORY_GRAPH=1`，建议**先不开**。（[world-mechanics](f/tavern-card-builder/references/world-mechanics-and-scenarios.md)、[character-stages](f/tavern-card-builder/references/character-stages.md)）

### 前端和舞台
5. **卡内前端不引用外部 CDN，库都内联。** 舞台页规定不依赖外部网络，Tailwind/shadcn 的 CDN 版不能用。建议 dsh 版一律不鼓励 CDN。（[D1](f/consult-tavernweave-library/references/st-guides/D1_git挂载与资源加载.md)、[shadcn frontend-fit](f/orchestrate-project-blueprint/references/frontend-fit.md)）
6. **悬浮球、抽屉、浮窗：你要的是宿主级的浮动界面，还是「随时能看状态」？** 前者要写插件，工作量大；后者用舞台状态页或 `<mvu-status/>` 面板就够。建议**先做后者**。（[C11](f/consult-tavernweave-library/references/st-guides/C11_悬浮球与功能入口.md)、[C12](f/consult-tavernweave-library/references/st-guides/C12_抽屉式状态栏-移动端方案.md)、[C13](f/consult-tavernweave-library/references/st-guides/C13_浮窗式状态栏.md)）
7. **声音、立绘、Live2D、配音统一走舞台（内置 stage）。** 消息 HTML 里不放 BGM，ST 的音频和 Live2D 脚本指南不搬，改成指向 stage。（[media SKILL](f/sillytavern-media-live2d-runtime/SKILL.md)、[E3](f/consult-tavernweave-library/references/st-guides/E3_音频媒体与多模态.md)、[E4](f/consult-tavernweave-library/references/st-guides/E4_表情立绘与Live2D.md)）
8. **控制中心做成舞台页，状态栏优先用 `<mvu-status/>` 面板；同层前端只当不开舞台时的备选。**（[C2](f/consult-tavernweave-library/references/st-guides/C2_前端应用-状态栏与控制中心.md)、[C5](f/consult-tavernweave-library/references/st-guides/C5_同层前端.md)）
9. **开局页按 dsh 舞台页做法写**，ST 的远程拉页面、校验和、输入框事务那几章删掉。（[C10](f/consult-tavernweave-library/references/st-guides/C10_开局页与自定义开局.md)）

### 变量和规则
10. **表格型卡有两种写入者时：程序算的数（数值、背包）只归 `dsh.rules` 规则引擎，剧情类的归后台模型。**（[database SKILL](f/sillytavern-database-rolecards/SKILL.md)）
11. **MVU 那份 ST 指南只讲原理和 ST/dsh 对照，具体写法交给内置 card-to-mvu。**（[B1](f/consult-tavernweave-library/references/st-guides/B1_变量更新规则.md)）
12. **世界书指南里 ST 独有的功能整章删掉**：sticky 定时、向量化、`@@activate`、Automation ID。位置和排序改写成 dsh 的 auto / prefix / tail 通道。（[A3](f/consult-tavernweave-library/references/st-guides/A3_世界书优化.md)）

### TW 自己的东西留不留
13. **TW 作者的人格模式**（阿瞳、MTTT.sir、强尼·银手、三席联席、脑暴口令）：跟克劳蒂亚的角色重叠。建议**不留人格，只留里面的方法**（五步脑暴、第一版合同）。（[soul SKILL](f/activate-tavernweave-soul/SKILL.md)、[blueprint SKILL](f/orchestrate-project-blueprint/SKILL.md)）
14. **持久洗稿模式不做**，只保留对话里开、对话里关。（[rewrite SKILL](f/rewrite-natural-prose/SKILL.md)）
15. **资料库只留方法**：轻量 / 长篇分流、出处标签、剧透隔离；落地换成 dsh 的「主书 + 参考资料书 + 〔出处〕」。代价是 TW 的「引文冻结」做不到，降级成照抄原句加篇章段号。（[work-library SKILL](f/build-work-library/SKILL.md)）
16. **地图线先放着**，只留出图提示词那份。dsh 工作台没有出图工具。（[map SKILL](f/tw-25d-map-builder/SKILL.md)）
17. **拆卡目录直接对应你现有的 `workspace\拆卡\`**（原卡 / 拆出 / 笔记.md），不用 TW 的四层沙盒。（[components SKILL](f/sillytavern-card-components/SKILL.md)）
18. **安全审查两种用法都做**：审别人发来的卡、自己发布前自查。注意 dsh 默认信任卡页面，带插件的卡包会直接在你电脑上运行。（[security SKILL](f/sillytavern-rolecard-security/SKILL.md)）

### 怎么写，我已经按规矩定了（不用你管）
- 跟内置 Skill 重复的（排查 → debug-card、舞台 → stage、MVU 写法 → card-to-mvu），只写一句指路，不重复写一遍。
- 结构照原版：C3 那份「通用 CSS + ST 专属」不拆成两个文件，ST 部分在文件里删掉。
- design-wiki 里讲 ST 机制的 7 份，只留思想和指路；其中「MVU 变量闭环」「酒馆宿主与 iframe 分层」两页改写成 dsh 版。
