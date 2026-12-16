/**
 * WorldHarness V2 — Seamless Bilingual (EN ⇄ 中文) Localization Engine
 *
 * Provides academic-grade English & Simplified Chinese switching across:
 *  - All static HTML sections via reversible [data-i18n], [data-i18n-html], [data-i18n-title] snapshots
 *  - Real 3D WebGL Stage HUD, tier callouts, controls, and live scene.json raycast probes
 *  - Interactive Method Observe Ablation, 11-Scene Qualitative Gallery, 6-Scene Counterfactual Editing,
 *    6-Scene 3D Cutaways, Shared-Camera Part Separation Audits, and 4 SVG Convergence Charts
 */

const STORAGE_KEY = 'wh_lang';

// ============================================================================
// 1. STATIC HTML TRANSLATION DICTIONARY (ZH)
//    Original English DOM content is automatically snapshotted on init for
//    lossless round-trip switching back to 'en'.
// ============================================================================
export const STATIC_ZH = {
  // Document Title
  'doc.title': 'WorldHarness：面向视频的可编辑三维场景重建',

  // Top Navigation Bar
  'nav.brand_title': '返回首页封面',
  'nav.interactive3d': '三维交互舞台',
  'nav.overview': '研究动机',
  'nav.method': '核心方法',
  'nav.comparisons': '定性对比',
  'nav.editing': '三维编辑',
  'nav.hierarchy': '场景层次树',
  'nav.quantitative': '定量评估',
  'nav.citation': '引用格式',
  'nav.paper': '论文 PDF',

  // Full-Bleed Dynamic Hero
  'hero.title_subline': '面向视频的可编辑三维场景重建',
  'hero.subtitle': '融合度量几何锚定、层次化 <code>SE(3)</code> 建模与反事实编辑验证的可编辑三维场景重建。',
  'hero.affiliations': '<span class="affil-item"><sup>1</sup>东南大学</span><span class="affil-sep" aria-hidden="true">·</span><span class="affil-item"><sup>2</sup>Jacobi.ai</span><span class="affil-sep" aria-hidden="true">·</span><span class="affil-item"><sup>3</sup>香港科技大学（广州）</span>',
  'hero.btn_paper': '论文正文 (PDF)',
  'hero.btn_3d': '三维交互场景',
  'hero.btn_comp': '多场景对比',
  'hero.btn_bib': 'BibTeX 引用',

  'hero.m1_label': '三维射线误差 (ScanNet++)',
  'hero.m1_sub': '较直接生成降低 82.2%',
  'hero.m2_label': '激光点面距离 (P2S)',
  'hero.m2_sub': '无位姿 · 零扫描 ICP',
  'hero.m3_label': '编辑成功率 (LV-ESR)',
  'hero.m3_sub': '稠密 TSDF 为 0.0%',
  'hero.m4_label': '铰接式场景层次',
  'hero.m4_unit': '部件 / 场景',
  'hero.m4_sub': '0.0% 掩码渗漏 · 平均树深 3.17',
  'hero.scroll_cue': '探索三维交互场景',
  'hero.scroll_cue_title': '点击或向下滚动，进入三维交互舞台',

  // Interactive Real 3D Stage
  'stage.kicker': '三维交互舞台 · WorldHarness-Multi (M₂)',
  'stage.title': '真实可编辑三维重建与反事实干预',
  'stage.desc': '直接加载 <strong>WorldHarness-Multi (M₂)</strong> 真实重建资产。可切换房间、测试 <code>do(hide)</code> / <code>do(move)</code> 或分层拆解 <code>L0–L3</code> 场景树。',
  'stage.bar_label': '场景',
  'stage.sc_green': '绿意客厅',
  'stage.sc_green_meta': '256',
  'stage.sc_warm': '温馨卧室',
  'stage.sc_warm_meta': '253',
  'stage.sc_orange': '橙调办公室',
  'stage.sc_orange_meta': '187',
  'stage.style_pbr': 'PBR 网格',
  'stage.style_hybrid': '混合点云场',
  'stage.style_pc': '稠密点云',
  'stage.mode_assembled': '完整场景',
  'stage.mode_hide': '隐藏',
  'stage.mode_move': '运动',
  'stage.mode_explode': '拆解',
  'stage.leg_l0': 'L0 外壳',
  'stage.leg_l1': 'L1 柜体',
  'stage.leg_l2': 'L2–L3 部件',
  'stage.btn_cutaway_title': '切换剖切视角',
  'stage.btn_reset': '重置',
  'stage.hint': '拖拽旋转 · 滚轮缩放 · 悬停检视节点',

  // Section 1: Overview
  'ov.kicker': '研究动机与问题定义',
  'ov.title': '从静态观测保真度走向物理干预一致性',
  'ov.desc': '具身仿真、机器人操作与交互式室内设计对三维场景提出了超越静态新视角合成的核心要求：移开沙发必须露出连续无破洞的地板，搬走储物柜必须呈现完整的背墙，拉开抽屉应当显露真实的中空内腔而非粘连封闭的实心体块。',
  'ov.fig1_zoom': '点击放大查看高清图 1',
  'ov.fig1_cap': '<strong>图 1：从无位姿视频重建满足干预一致性的可编辑三维场景。</strong> <em>左：</em>稠密 TSDF 融合将前景家具与墙地粘连为不可拆分的单一网格（可动部件数为 0）；无约束直接智能体生成则在全局相机位姿上产生显著漂移，并将柜体建模为不可开启的实心体块。 <em>中：</em><strong>WorldHarness</strong> 锚定树结构一致的三维物体代理，构建三层运动学场景层次树（<code>L0</code> 封闭房间外壳、<code>L1</code> 带隔板中空柜体、<code>L2–L3</code> 铰链门、滑轨抽屉与床品软装），并通过反事实干预进行闭环审查。 <em>右：</em>重建场景原生支持物体移除、6-DoF 重新排布、铰链门旋转与抽屉推拉，且去遮挡区域几何完整无空洞。',

  'ov.p1_title': '稠密 TSDF 与辐射场方法',
  'ov.p1_tag': '0.0% LV-ESR · 0 可动部件',
  'ov.p1_li1': '<strong>单一表面粘连耦合：</strong>将家具、墙面与地面融合为不可分离的整体网格（原始 940 万 / 滤波后 30 万三角面）。',
  'ov.p1_li2': '<strong>视角烘焙与遮挡空洞：</strong>在 ScanNet++ 保留测试视角上遗留 15–20% 未覆盖射线，移除物体即撕裂出大面积空洞。',
  'ov.p1_li3': '<strong>零运动学层次结构：</strong>缺乏独立物体根节点、内部隔板或局部铰链与滑轨转轴。',

  'ov.p2_title': '无约束直接智能体生成',
  'ov.p2_tag': '68.1 cm 位姿漂移 · 4.0% LV-ESR',
  'ov.p2_li1': '<strong>度量尺度与坐标基准漂移：</strong>在无位姿视频序列上产生高达 68.11 cm（Astra）与 78.71 cm（Sol）的相机中心 Sim(3) RMSE。',
  'ov.p2_li2': '<strong>投影视线滑移退化：</strong>仅凭二维图像自审时，沿视线方向以深度偏差换取二维投影尺度对齐，导致三维精度退化。',
  'ov.p2_li3': '<strong>反事实结构盲区：</strong>将橱柜与床头柜实例化为静态视角看似合理、实则实心封死的不可动体块。',

  'ov.p3_title': 'WorldHarness（本文方法）',
  'ov.p3_tag': '5.34 cm 位姿精度 · 65.3% LV-ESR',
  'ov.p3_li1': '<strong>度量多视角几何锚定：</strong>以 5.34 cm RMSE 锁定相机位姿，并通过非对称射线投票融合零渗漏的三维节点代理。',
  'ov.p3_li2': '<strong>显式 SE(3) 层次化场景树：</strong>解耦封闭 <code>L0</code> 房间外壳、中空 <code>L1</code> 家具柜体以及 <code>L2–L3</code> 柜门、抽屉与拉手。',
  'ov.p3_li3': '<strong>反事实子树主动审查：</strong>在重建闭环中主动施加 <code>do(hide)</code> 去遮挡与 <code>do(move)</code> 运动学探针验证。',

  // Section 2: Method
  'm.kicker': '系统架构与智能体编排机制',
  'm.title': 'Observe → Build ⇄ Review 闭环重建框架',
  'm.desc': 'WorldHarness 将底层几何锚定、反事实三维验证工具与上层智能体协调策略解耦，从而严格对比有状态自审（<strong>WorldHarness-Single</strong>）与冻结三维状态下的角色分离无记忆独立审查（<strong>WorldHarness-Multi</strong>）。',
  'm.fig2_zoom': '点击放大查看高清图 2',
  'm.fig2_cap': '<strong>图 2：WorldHarness 整体架构与双智能体编排策略概览。</strong> <strong>01 Observe（观测锚定）</strong>标定度量相机与深度图，提取无父子渗漏的三维物体代理 <code>(T₀, A₀)</code>；<strong>02 Build（层次构建）</strong>将各根代理按 1-to-<em>k</em> 扩展为连续房间外壳、中空柜体与具有内蕴 BSDF 材质的局部 <code>SE(3)</code> 铰接部件；<strong>03 Review（反事实审查）</strong>对冻结检查点 <code>Sₜ</code> 执行 50/50 叠加比对、有符号深度残差与反事实 <code>do(hide)</code> / <code>do(move)</code> 干预审计，生成精准定位到节点的修复工单 <code>Qₜ</code>。',

  'm.tab1_num': '阶段 01',
  'm.tab1_title': '观测锚定与三维代理',
  'm.tab1_sub': '后代优先掩码相减与非对称射线投票',
  'm.tab2_num': '阶段 02',
  'm.tab2_title': '层次化 SE(3) 构建',
  'm.tab2_sub': 'L0 房间外壳、L1 中空柜体与 L2–L3 部件',
  'm.tab3_num': '阶段 03',
  'm.tab3_title': '反事实子树审查',
  'm.tab3_sub': 'do(hide) 去遮挡与 do(move) 运动探针',
  'm.tab4_num': '编排机制',
  'm.tab4_title': '单智能体 vs. 多智能体审查',
  'm.tab4_sub': '消除二维视线滑移引起的自审几何漂移',

  // Method Panel 1: Observe
  'm.t1_h3': '度量坐标基准锚定与树结构一致的三维代理生成',
  'm.t1_p1': '给定无位姿 RGB 关键帧序列 <code>{Iᵢ}</code>，<strong>Observe</strong> 通过 Depth Anything V3（或 COLMAP）估计共享相机内参 <code>{Kᵢ}</code>、经 SVD 正交化的相机位姿 <code>Tᵢ ∈ SE(3)</code> 以及稠密度量深度图 <code>{dᵢ}</code>。若直接将二维分割掩码反投影至三维空间，会导致严重的子对父几何污染（如枕头点云渗入床架）与边缘深度裙边伪影。',
  'm.t1_eq': 'M′ⱼ,ᵢ = M̃ⱼ,ᵢ \\ ⋃_{c ∈ desc(j)} M̃_{c,i} &nbsp;&nbsp;（后代优先掩码相减）<br>Mⱼ,ᵢ &nbsp;= M′ⱼ,ᵢ \\ ⋃_{k ≠ j} M′_{k,i} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;（跨节点互斥归属约束）',
  'm.t1_p2': '为滤除边界离群噪点、同时避免前景子物体遮挡误蚀父级支撑表面，每个归属三维点 <code>X</code> 在多视角 <code>ℓ</code> 上累积<strong>三态非对称多视角射线投票</strong>：',
  'm.t1_v1': '+1 保留：|zℓ − dℓ| ≤ τ 且 uℓ ∈ Mⱼ,ℓ',
  'm.t1_v2': '0 弃权：dℓ < zℓ − τ（前景遮挡免惩罚）',
  'm.t1_v3': '−1 剔除：dℓ > zℓ + τ（自由空间穿透违例）',
  'm.t1_px1': 'A₀：床架',
  'm.t1_px2': 'A₀：枕头',
  'm.t1_px3': 'A₀：床头柜',
  'm.t1_px4': 'A₀：沙发',
  'm.t1_abl_lbl': '图 3 交互式消融实验（49 个前景物体）— 点击切换策略',
  'm.t1_bar1': '边缘裙边噪点 ↓',
  'm.t1_bar2': '父子掩码渗漏 ↓',
  'm.t1_bar3': '有效代理保留率 ↑',

  // Method Panel 2: Build
  'm.t2_h3': '1-to-<em>k</em> 层次化 SE(3) 部件合成与内蕴材质建模',
  'm.t2_p1': '从初始拓扑与三维代理 <code>(T₀, A₀)</code> 出发，<strong>Build</strong> 实例化有向无环场景树 <code>S = Realize(P, T, A)</code>，世界位姿沿父子链递归复合，确保局部编辑精确传递至后代节点，同时严格保持非后代子树不变：',
  'm.t2_eq': 'Mⱼ^world = M_{p(j)}^world · Mⱼ , &nbsp;&nbsp; M_∅^world = I₄<br>Δdᵢ(u; Sₜ) = dᵢ^render(u; Sₜ) − dᵢ^DA3(u) &nbsp;&nbsp;（有符号度量深度残差）',
  'm.t2_p2': '不同于生成粘连单一网格，Build 将室内环境解耦为功能明确的三级层次：<strong><code>L0</code> 建筑房间外壳</strong>补全家具背后连续的墙面与地板；<strong><code>L1</code> 中空家具主体</strong>将橱柜与床头柜构建为带内部隔板的真实中空容器；<strong><code>L2–L3</code> 运动学部件</strong>通过局部 <code>SE(3)</code> 枢轴挂载铰链门、滑轨抽屉、靠垫与拉手。所有表面均采用内蕴 Principled BSDF 材质而非视角投影贴图烘焙，彻底避免移动家具后残留伪影阴影。',
  'm.t2_cap1': '规划根代理 T₀',
  'm.t2_cap2': '实例化的 1-to-k 部件树 Tₜ（L1 柜体 + L2 门/抽屉 + L3 拉手）',
  'm.t2_cap3': '内蕴 BSDF 材质',
  'm.t2_cap4': '有符号深度残差 Δdᵢ',
  'm.t2_cap5': '三维射线三角化定位',

  // Method Panel 3: Review
  'm.t3_h3': '主动式反事实子树验证机制',
  'm.t3_p1': '静态二维图像对齐无法检验橱柜背后的墙面是否缺失、抽屉内部是否中空、或柜门旋转是否发生碰撞。<strong>Review</strong> 冻结场景检查点 <code>Sₜ</code>，对目标子树 <code>T(k) = {k} ∪ desc(k)</code> 主动施加两类反事实干预算子：',
  'm.t3_eq1': 'E_hide(k) &nbsp;&nbsp;= do( hide( T(k) ) ) &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;→ 去遮挡完整性与中空内腔审计<br>E_move(k,δ) = do( move( T(k), δ ) ) &nbsp;&nbsp;→ 转轴运动、子件随动与碰撞门控',
  'm.t3_p2': '在 50/50 RGB 叠加图、有符号深度残差、重力地面支撑、有向包围盒（OBB）体积穿模检测及运动学开合测试中暴露出的缺陷会被精确定位至具体责任节点，并汇总为结构化修复工单 <code>Qₜ</code>：',
  'm.t3_eq2': 'Sₜ &nbsp;──Review 审查──▶&nbsp; Qₜ（节点级结构化修复工单） &nbsp;──Build 修复──▶&nbsp; S_{t+1}',
  'm.t3_cap1': '50/50 RGB 叠加校验',
  'm.t3_cap2': '有符号深度残差审计',
  'm.t3_cap3': 'do(hide) 去遮挡探针',
  'm.t3_cap4': 'do(move) 铰链柜门开合',
  'm.t3_cap5': 'do(move) 滑轨抽屉推拉',
  'm.t3_cap6': '验证通过的完整背景墙地',

  // Method Panel 4: Orchestration
  'm.t4_h3': '为何无记忆独立审查优于有状态单智能体自审？',
  'm.t4_p': '取自补充材料图 S4 的真实检查点审查轨迹：对比共享生成上下文的 <code>WH-Single</code> 与基于冻结三维状态独立审计的 <code>WH-Multi</code>。',
  'm.t4_btn_art': '艺术工作室 (ScanNet++)',
  'm.t4_btn_study': '自习卡座 (DL3DV)',
  'm.tr_art1_b': '顶棚吊顶结构粗糙',
  'm.tr_art2_a': 'WH-Single M₂（自审漂移）',
  'm.tr_art2_b': '凭空臆造错误灯具格栅',
  'm.tr_art3_b': '初始层次化合成',
  'm.tr_art4_a': '审查 R₁ 叠加比对',
  'm.tr_art4_b': '精准定位吊顶高度偏差',
  'm.tr_art5_a': '审查 R₁ 深度残差 Δd',
  'm.tr_art5_b': '标记搁板与横梁深度偏差',
  'm.tr_art6_a': 'WH-Multi M₂（本文）',
  'm.tr_art6_b': '2.69 cm P2S · 4.11% 射线误差',
  'm.tr_st1_b': '初始走廊墙面干净准确',
  'm.tr_st2_a': 'WH-Single M₂（自审漂移）',
  'm.tr_st2_b': '在空墙上幻觉出灰色假门',
  'm.tr_st3_b': '初始自习卡座隔间',
  'm.tr_st4_a': 'WH-Multi M₂（本文）',
  'm.tr_st4_b': '3.87% 射线误差 · 墙面洁净准确',

  // Section 3: Qualitative Gallery & Video Showcase
  'q.kicker': '保留测试视角基准评测',
  'q.title': '多场景三维重建交互式对比画廊',
  'q.desc': '浏览全部 <strong>6 个无位姿激光扫描 ScanNet++ 室内场景</strong>（仅执行单次 48 相机严格 <code>Sim(3)</code> 对齐，绝无扫描网格 ICP）与 <strong>5 个宽基线 DL3DV 场景</strong>在不同基座模型下的对比结果。拖动分屏卷帘或点击下方五联缩略图中的任意方法，即可与 <strong>WorldHarness-Multi</strong> 实时对比。',
  'q.btn_gt': '保留测试真值 GT',
  'q.btn_tsdf': '稠密 TSDF',
  'q.btn_direct': '直接生成',
  'q.btn_single': 'WH-Single',
  'q.cab_label': '保留视角三维几何与验证可编辑性指标',
  'q.tip': '提示：点击下方五联缩略图栏中的任意方法，即可将其加载至交互对比卷帘左侧。',
  'q.vid_h3': '连续相机轨迹视频级验证（DL3DV 720p）',
  'q.vid_p': '左右同步播放对比：左侧为原始宽基线实拍视频，右侧为可编辑三维重建场景沿连续相机轨迹的路径追踪渲染。',
  'q.vid_sc1': '自习卡座',
  'q.vid_sc2': '艺术展廊',
  'q.vid_left_lbl': '输入多视角视频序列',
  'q.vid_left_sub': '原始实拍采集',
  'q.vid_right_lbl': 'WorldHarness 可编辑三维场景渲染',
  'q.vid_right_sub': '内蕴 BSDF · 显式网格层次树',

  // Section 4: Editing & Hierarchy
  'e.kicker': '物理与反事实三维操控',
  'e.title': '多视角一致的三维场景编辑展示',
  'e.desc': '基于冻结的 <code>WorldHarness-Multi</code> 重建资产，子树级三维编辑原生支持无空洞物体移除（干净去遮挡）、带子部件随动的 6-DoF 重新排布、内蕴 BSDF 材质重设，并在宽基线新视角下保持严格的三维几何与阴影一致性。',

  'h.kicker': '组合式场景树与运动学部件',
  'h.title': '256 节点资产解耦与部件级铰接交互',
  'h.desc': '在 ScanNet++ 与 DL3DV 多场景间切换组装俯视剖切图与分层拆解运动学场景树，并在共享相机位姿下审计柜门与抽屉的部件级分离质量。',
  'h.cut_title': '三维房间剖切视图 vs. 分层拆解场景树',
  'h.cut_btn1': '组装剖切',
  'h.cut_btn2': '分层拆解树',
  'h.sub_title': '多层级部件子树与独立解耦三维资产',
  'h.sub_desc': '中空带隔板的 ScanNet++ 玻璃展示柜（柜体 + 4 扇玻璃门 + 抽屉 + 内部器皿）与 13 靠垫 DL3DV 组合转角沙发。',
  'h.sub_cap1': '15 部件玻璃展示柜 (SN++)',
  'h.sub_cap2': '13 靠垫组合沙发 (DL3DV)',
  'h.quad_lbl': '独立解耦导出的单体三维资产（绿意客厅 · 256 节点）',
  'h.quad1': '玻璃展示柜',
  'h.quad2': '转角沙发',
  'h.quad3': '餐桌椅组',
  'h.quad4': '大理石茶几',
  'h.aud_title': '共享相机位姿下的部件分离审计',
  'h.aud_desc': '即使输入完全相同的精确相机位姿，直接生成与 WH-Single 仍会将柜门与抽屉粘连为封闭实心块；WH-Multi 则准确恢复出可开合的中空铰接子树。',

  // Section 5: Quantitative Benchmarks
  'quant.kicker': '实证基准评测 · 243 个检查点',
  'quant.title': '定量实验结果与闭环收敛分析',
  'quant.desc': '涵盖 36 组无位姿 ScanNet++ 重建（108 个检查点）与 45 组位姿条件 DL3DV 重建（135 个检查点），横跨三个模型能力梯度（<code>GPT-6-Astra</code>、<code>GPT-6.1-Sol</code> 与轻量级 <code>GPT-6-Luna</code>）。',
  'quant.leg_direct': '直接生成 Direct Synthesis',
  'quant.leg_single': '单智能体 WorldHarness-Single',
  'quant.leg_multi': '多智能体 WorldHarness-Multi（本文）',
  'quant.scope_macro': '宏平均 (Macro-Mean)',

  'quant.c1_h4': '(a) 无位姿 ScanNet++ 激光几何收敛曲线',
  'quant.c2_h4': '(b) 二维–三维自审背离漂移 (DL3DV · Astra)',
  'quant.c2_sp': 'Single 的 PSNR 上升但三维误差恶化',
  'quant.c3_h4': '(c) 严格三维锚定阈值 τ_IoU 下的编辑成功率',
  'quant.c3_sp': '36 组 ScanNet++ M₂ 运行',
  'quant.c4_h4': '(d) 反事实审查缺陷消解统计',
  'quant.c4_sp': 'R₁ → R₂（27 组 WH-Multi 运行）',

  'quant.tbl_title': '论文完整定量基准数据表',
  'quant.tab_t1': '表 1 · ScanNet++ 无位姿重建',
  'quant.tab_t2': '表 2 · DL3DV 跨模型尺度评测',
  'quant.tab_t3': '表 3 · 五类干预编辑成功率',
  'quant.tab_t4': '表 S5 · COLMAP 与 DA3 前端对比',

  // Table Headers & Notes
  'tbl.cfg': '实验配置',
  'tbl.cam_sim3': '相机 Sim(3) 对齐',
  'tbl.heldout_views': '保留测试视角渲染',
  'tbl.laser_geom': '激光扫描三维几何精度',
  'tbl.laser_edit': '激光验证编辑',
  'tbl.backbone': '基座模型',
  'tbl.method_orch': '重建方法 / 编排策略',
  'tbl.method': '重建方法',
  'tbl.orch': '编排策略',
  'tbl.frontend': '几何标定前端',
  'tbl.view': '视角感知',
  'tbl.dl3dv_geom': '三维场景几何精度 (%)',
  'tbl.hier_edit': '层次结构与可编辑性',
  'tbl.none': '无（纯几何）',
  'tbl.raw_tsdf': '原始 DA3 + TSDF (940万面)‡',
  'tbl.flt_tsdf': '滤波 DA3 + TSDF (30万面)‡',
  'tbl.dense_tsdf': '稠密 DA3 + TSDF',
  'tbl.dense_tsdf_short': '稠密 TSDF',
  'tbl.unposed_direct': '无位姿直接生成 (M₂)',
  'tbl.direct': '直接生成 (Direct Synthesis)',
  'tbl.wh_single_m2': 'WorldHarness-Single (M₂)',
  'tbl.wh_multi_m0': 'WorldHarness-Multi (M₀, 审查前)',
  'tbl.wh_multi_m2_ours': 'WorldHarness-Multi (M₂, 本文)',
  'tbl.wh_multi_ours': 'WorldHarness-Multi (本文)',
  'tbl.move': '平移 Move (%) ↑',
  'tbl.rotate': '旋转 Rotate (%) ↑',
  'tbl.scale': '缩放 Scale (%) ↑',
  'tbl.hide': '移除 Hide (%) ↑',
  'tbl.mat': '材质 Material (%) ↑',
  'tbl.all_vesr': '总计 V-ESR (%) ↑',
  'tbl.colmap_sfm': 'COLMAP SfM + 对齐深度',
  'tbl.da3_joint': 'Depth Anything V3（DA3 联合标定）',
  'tbl.da3_default': 'Depth Anything V3（DA3 默认前端）',

  'quant.t1_note': '表 1（论文正文）：在 6 个无位姿激光扫描 ScanNet++ 室内场景上的宏平均结果（共 36 次完整重建、108 个检查点）。‡表示不可编辑的顶点烘焙训练视角 RGB。',
  'quant.t2_note': '表 2（论文正文）：45 组位姿条件 DL3DV 跨模型尺度重建结果，直接在原生相机坐标系下对照 5,772 个保留视角三角化三维点评测。',
  'quant.t3_note': '表 3（论文正文）：在 25 个预注册 DL3DV 目标物体上按干预类型细分的最终检查点 M₂ 验证编辑成功率（需同时满足场景树拓扑不变性、三维掩码 IoU ≥ 0.35、去遮挡完整度 ≥ 90% 且零碰撞穿模）。',
  'quant.t4_note': '表 S5（附录 D）：在卧室展厅与挑高客厅上的受控无位姿标定前端对比（GPT-6.1-Sol）。角色分离的 WH-Multi 在 COLMAP 与 DA3 两种前端下均将三维射线误差稳定控制在 7.7% 以下。',

  // Citation & Footer
  'cit.kicker': '学术引用',
  'cit.title': 'BibTeX 引用格式',
  'foot.p1': '<strong>WorldHarness：面向视频的可编辑三维场景重建</strong> · 东南大学 · Jacobi.ai · 香港科技大学（广州）',
  'foot.p2': '在 <a href="https://kaldir.vc.in.tum.de/scannetpp/" target="_blank" rel="noopener">ScanNet++</a> 与 <a href="https://dl3dv-10k.github.io/DL3DV-10K/" target="_blank" rel="noopener">DL3DV-10K</a> 室内多视角视频基准上进行评估。',
};

// ============================================================================
// 2. DYNAMIC WIDGET & DATA TRANSLATIONS (ZH)
// ============================================================================
export const SCENE_NAMES_ZH = {
  green_living: '绿意客厅',
  warm_bedroom: '温馨卧室',
  orange_office: '橙调办公室',
  art_studio: '艺术工作室',
  wood_living_kitchen: '原木餐厨客厅',
  wood_kitchen: '原木餐厨客厅',
  window_study: '临窗书房',
  company_lounge: '企业休息厅',
  home_living: '挑高客厅',
  bedroom: '卧室展厅',
  study: '自习卡座',
  study_carrels: '自习卡座',
  gallery: '艺术展廊',
  exhibition_gallery: '艺术展廊',
};

export const OBSERVE_ABLATION_ZH = {
  unseg: {
    label: '(a) 无分割稠密 TSDF',
    short: '无分割 TSDF',
    badge: '粘连单一表面 · 0 个可分离节点',
    desc: '在缺乏树结构归属约束的情况下直接融合原始 DA3 深度图，会将枕头、床品、床头柜与墙面粘连为不可编辑的单一表面网格，并伴随严重轮廓深度裙边。',
  },
  no_voting: {
    label: '(b) 仅掩码反投影（无投票）',
    short: '无射线投票',
    badge: '27.1% 裙边噪点 · 5.6% 父子掩码渗漏',
    desc: '直接反投影单视角 SAM 3 掩码而不做多视角射线投票，会将前景边界像素投射到背景墙面上，并导致子物体枕头渗入父级床架。',
  },
  symmetric: {
    label: '(c) 对称射线投票',
    short: '对称射线投票',
    badge: '误蚀被遮挡父级支撑面（保留率降至 85.8%）',
    desc: '将前景遮挡物一律视作反对票会侵蚀被子物体遮挡的合法父级支撑表面，使代理保留率跌至 85.8%，同时仍残留 5.6% 父子渗漏。',
  },
  no_desc: {
    label: '(d) 非对称投票（无后代优先）',
    short: '无后代优先',
    badge: '保留支撑面 (97.3%) · 仍存 5.6% 子件渗漏',
    desc: '允许前景遮挡物弃权（投 0 票）可保护隐藏父级几何并抑制深度裙边（15.2%），但扁平掩码竞争仍会使子部件点云渗入父节点。',
  },
  full: {
    label: '(e) 完整 Observe（后代优先 + 非对称投票）',
    short: '完整 Observe（本文）',
    badge: '0.0% 掩码渗漏 · 97.3% 代理保留率 · 洁净代理 A₀',
    desc: '自底向上的后代优先掩码相减（M′ = M \\ desc(j)）配合三态非对称多视角射线投票（+1 一致保留、0 前景遮挡弃权、−1 自由空间剔除），在完整保留被遮挡支撑面的同时实现零父子渗漏。',
  },
};

export const QUALITATIVE_ZH = {
  green_living: {
    datasetBadge: 'ScanNet++ · 无位姿',
    protocol: '48 帧无位姿 RGB 关键帧 · 严格 Sim(3) 对齐 · 256 个场景节点',
    highlight: '精确恢复带内部隔板的 15 部件玻璃展示柜、墙面装饰画与阳台门窗曝光；直接生成基线则产生 56.4 cm 位姿漂移。',
  },
  warm_bedroom: {
    datasetBadge: 'ScanNet++ · 无位姿',
    protocol: '48 帧无位姿 RGB 关键帧 · 2.25 cm 相机位姿 RMSE · 激光真值评测',
    highlight: '以 2.01 cm 激光点面精度完整重建嵌入式步入衣帽间、双洗手台镜柜与卫浴搁架，且无 TSDF 表面空洞。',
  },
  orange_office: {
    datasetBadge: 'ScanNet++ · 无位姿',
    protocol: '48 帧无位姿 RGB 关键帧 · 玻璃隔断办公室 · 88.0% LV-ESR',
    highlight: 'WH-Multi 完整找回了挂墙大衣、玻璃白板、储物架与转椅等被 WH-Single 在自审过程中遗漏的关键物体。',
  },
  art_studio: {
    datasetBadge: 'ScanNet++ · 无位姿',
    protocol: '48 帧无位姿 RGB 关键帧 · 双连通艺术工作室 · 88.0% LV-ESR',
    highlight: '独立 R₁ 深度残差审计将顶棚吊顶与橙色搁板修正至 2.69 cm P2S 精度，同时避免了 WH-Single 臆造顶棚灯栅。',
  },
  wood_living_kitchen: {
    datasetBadge: 'ScanNet++ · 无位姿',
    protocol: '48 帧无位姿 RGB 关键帧 · 开放式餐厨客厅 · 256 个节点',
    highlight: '在宽基线无位姿视角下完整保持开放式厨房橱柜、转角沙发软垫与墙面悬挂几何的一致性。',
  },
  window_study: {
    datasetBadge: 'ScanNet++ · 无位姿',
    protocol: '48 帧无位姿 RGB 关键帧 · 1.95 cm 最佳激光表面误差',
    highlight: '在保留测试视角上达到 1.95 cm 平均激光点面精度与 93.3% 的 P2S@5cm 召回率。',
  },
  company_lounge: {
    datasetBadge: 'DL3DV · 宽基线',
    protocol: '原生相机坐标系评测 · 1,354 个三角化三维点 · 189 个节点',
    highlight: '准确重建条纹模块化休闲沙发、背景会议椅与玻璃双开门，彻底消除 TSDF 顶棚撕裂伪影。',
  },
  home_living: {
    datasetBadge: 'DL3DV · 宽基线',
    protocol: '原生相机坐标系评测 · 864 个三角化三维点 · 13 靠垫组合沙发',
    highlight: '将整场景三维射线误差从 18.15%（直接生成）和 16.21%（WH-Single）大幅降至 5.27%，并将 L 型沙发解耦为 13 个独立靠垫。',
  },
  bedroom: {
    datasetBadge: 'DL3DV · 宽基线',
    protocol: '原生相机坐标系评测 · 2,221 个三角化三维点 · 铰接餐边柜',
    highlight: '论文图 1 核心展示场景：合成带铰链门与滑轨抽屉的中空隔板餐边柜、可分离床头枕及家具下方完整的地面。',
  },
  study: {
    datasetBadge: 'DL3DV · 宽基线',
    protocol: '原生相机坐标系评测 · 769 个三角化三维点 · 176 个节点',
    highlight: '以 0.80% P2S 高精度重建模块化自习卡座、悬挑书桌与软包椅，并阻止了 WH-Single 在走廊空墙上幻觉出假门。',
  },
  gallery: {
    datasetBadge: 'DL3DV · 宽基线',
    protocol: '原生相机坐标系评测 · 564 个三角化三维点 · 200 个节点',
    highlight: '精细分离中央展台底座、独立陶瓷器皿、墙面画作、轨道射灯与双开门，实现 76.0% 验证可编辑成功率。',
  },
};

export const EDITING_ZH = {
  art_studio: {
    dataset: 'ScanNet++（无位姿）',
    nodes: '256 节点 · 88.0% LV-ESR',
    stages: [
      { title: '(a) 原始重建场景（视角 1）', note: '基于度量锚定与内蕴 Principled BSDF 材质的双连通工作室三维重建。' },
      { title: '(b) 物体移除 · do(hide)', note: '移除前景工作台、餐具与圆凳——露出下方连续无空洞的赤陶与绿色地面。' },
      { title: '(c) 重新排布与材质重设（视角 1）', note: '旋转工作台与木椅，将桌布更换为鸢尾蓝灰材质，桌面盘具与水壶随父节点同步刚体运动。' },
      { title: '(d) 宽基线新视角验证（视角 2）', note: '跨房间对向相机验证编辑后物体的三维几何一致性、地面接触支撑与真实阴影。' },
    ],
  },
  wood_kitchen: {
    dataset: 'ScanNet++（无位姿）',
    nodes: '256 节点 · 68.0% LV-ESR',
    stages: [
      { title: '(a) 原始重建场景（视角 1）', note: '包含多靠垫 L 型沙发、茶几、单人躺椅与电视柜的无位姿餐厨客厅层次树。' },
      { title: '(b) 物体移除 · do(hide)', note: '移除茶几、皮质躺椅与脚凳——显露干净连续的地毯与踢脚线房间外壳。' },
      { title: '(c) 重新排布与材质重设（视角 1）', note: '茶几连同桌面遥控器/杯垫整体旋转 90°；沙发软包与搭毯重设为长春花蓝色材质。' },
      { title: '(d) 宽基线新视角验证（视角 2）', note: '俯视跨厅宽基线视角验证编辑后各家具与地面接触的三维空间一致性。' },
    ],
  },
  study_carrels: {
    dataset: 'DL3DV（宽基线）',
    nodes: '176 节点 · 0.80% P2S',
    stages: [
      { title: '(a) 原始重建场景（视角 1）', note: '模块化木质自习隔断、白色悬挑桌面与软包学习椅。' },
      { title: '(b) 物体移除 · do(hide)', note: '移除中间卡座书桌与座椅——完整露出背侧木质隔断板与下方连续地毯。' },
      { title: '(c) 重新排布与材质重设（视角 1）', note: '学习椅向外拉出并偏转角度；隔断面板与椅面通过内蕴 BSDF 重新着色。' },
      { title: '(d) 宽基线新视角验证（视角 2）', note: '对向近景卡座相机验证悬挑桌托架、椅腿几何以及零碰撞摆放状态。' },
    ],
  },
  exhibition_gallery: {
    dataset: 'DL3DV（宽基线）',
    nodes: '200 节点 · 76.0% V-ESR',
    stages: [
      { title: '(a) 原始重建场景（视角 1）', note: '包含独立展台、雕塑陶器、轨道射灯与装裱画作的艺术展厅。' },
      { title: '(b) 物体移除 · do(hide)', note: '移除左侧展台及其上方陶瓷展品——露出连续实木地板与完整后墙。' },
      { title: '(c) 重新排布与材质重设（视角 1）', note: '展台携上方陶艺雕塑在地面平移旋转，底座重设为石板靛蓝材质。' },
      { title: '(d) 宽基线新视角验证（视角 2）', note: '横跨展厅的大基线视角确认展台三维几何、轨道光影与地面反射高度一致。' },
    ],
  },
  orange_office: {
    dataset: 'ScanNet++（无位姿）',
    nodes: '256 节点 · 88.0% LV-ESR',
    stages: [
      { title: '(a) 原始重建场景（视角 1）', note: '包含玻璃白板、储物架、办公桌与多把转椅的无位姿办公室重建。' },
      { title: '(b) 物体移除 · do(hide)', note: '移除办公转椅与储物架——显露连续办公地毯与完好无损的隔断墙面。' },
      { title: '(c) 重新排布与材质重设（视角 1）', note: '重新布置办公椅位姿并更换配色，同时完整保留桌面配件与墙面设施。' },
      { title: '(d) 宽基线新视角验证（视角 2）', note: '另一大角度宽基线视角验证操控后的多视角三维结构有效性。' },
    ],
  },
  home_living: {
    dataset: 'DL3DV（宽基线）',
    nodes: '13 靠垫沙发 · 72.0% V-ESR',
    stages: [
      { title: '(a) 原始重建场景（视角 1）', note: '含楼梯护栏、电视柜、茶几与 13 靠垫组合沙发的挑高客厅场景。' },
      { title: '(b) 物体移除 · do(hide)', note: '移除前景茶几与摆件——露出下方干净连续的木地板表面。' },
      { title: '(c) 重新排布与材质重设（视角 1）', note: '家具重新排布并通过内蕴 BSDF 调整材质反射率，无任何烘焙阴影残留。' },
      { title: '(d) 宽基线新视角验证（视角 2）', note: '跨客厅宽基线视角确认整个生活空间在编辑后的三维几何一致性。' },
    ],
  },
};

export const CUTAWAY_BADGE_ZH = {
  green_living: 'ScanNet++ · 256 节点 · 2.99 cm P2S',
  wood_kitchen: 'ScanNet++ · 256 节点 · 3.44 cm P2S',
  art_studio: 'ScanNet++ · 256 节点 · 2.69 cm P2S',
  study_carrels: 'DL3DV · 176 节点 · 3.87% RayErr',
  exhibition_gallery: 'DL3DV · 200 节点 · 1.62% RayErr',
  company_lounge: 'DL3DV · 189 节点 · 6.46% RayErr',
};

export const PART_AUDITS_ZH = {
  sideboard: {
    shortTitle: '卧室餐边柜',
    directTag: '粘连实心体块 · 0 扇柜门 / 0 个抽屉',
    singleTag: '浅层封闭板体 · 内部空间被封死',
    multiTag: '带隔板中空柜体 + 铰链门 + 滑轨抽屉',
  },
  kitchen: {
    shortTitle: '厨房吊柜组合',
    directTag: '微波炉与柜门完全粘连融合',
    singleTag: '布局发生漂移 · 柜体无铰链结构',
    multiTag: '精准对齐的上翻/平开吊柜门、拉手与台面家电',
  },
  nightstand: {
    shortTitle: '卧室床头柜',
    directTag: '0 个抽屉 · 静态实心方盒代理',
    singleTag: '抽屉面板粘连封死 · 无法拉出',
    multiTag: '可独立拉出的滑轨抽屉 + 随动拉手旋钮',
  },
};

export const REAL_STAGE_HUD_ZH = {
  green_living: {
    assembled: {
      level: 'WorldHarness-Multi M₂ · 256 节点',
      path: 'green_living / SE(3) 场景树',
      joint: 'L0 外壳 · L1 中空柜体 · L2–L3 铰链门与抽屉',
      note: '',
    },
    hide: {
      level: 'do(hide) 去遮挡',
      path: 'hide({sofa, table, rug, console, ...})',
      joint: '显露连续石板砖地面与完整背墙',
      note: '',
    },
    move: {
      level: 'do(move) 铰接运动',
      path: 'move(cabinet.doors, drawers, fridge)',
      joint: '铰链 (±74°) · 抽屉 (0.34m) · 子件随动',
      note: '',
    },
    explode: {
      level: '场景层次树 · L0–L3',
      path: 'L0 外壳 → L1 柜体 → L2–L3 部件',
      joint: '256 个独立网格 · 父子引导线',
      note: '',
    },
  },
  warm_bedroom: {
    assembled: {
      level: 'WorldHarness-Multi M₂ · 253 节点',
      path: 'warm_bedroom / 套房场景树',
      joint: '卧室 · 梳妆区 · 卫浴 · 步入衣帽间',
      note: '',
    },
    hide: {
      level: 'do(hide) 去遮挡',
      path: 'hide({bed, nightstands, lamps, rugs})',
      joint: '显露满铺连续地毯与完整床头墙',
      note: '',
    },
    move: {
      level: 'do(move) 铰接运动',
      path: 'move(drawers, closet_drawers, bath_door)',
      joint: '滑轨抽屉 + 随动拉手 · 铰链卫浴门',
      note: '',
    },
    explode: {
      level: '场景层次树 · L0–L3',
      path: 'L0 外壳 → L1 主框架 → L2–L3 部件',
      joint: '253 个独立网格 · 3 层装配树',
      note: '',
    },
  },
  orange_office: {
    assembled: {
      level: 'WorldHarness-Multi M₂ · 190 节点',
      path: 'orange_office / 办公场景树',
      joint: '办公桌 · 沙发 · 三抽柜 · 5 层深度树',
      note: '',
    },
    hide: {
      level: 'do(hide) 去遮挡',
      path: 'hide({desk, chairs, sofa, cabinet})',
      joint: '显露连续地毯与完整隔断墙体',
      note: '',
    },
    move: {
      level: 'do(move) 铰接运动',
      path: 'move(drawers, rear_glass_door, chairs)',
      joint: '3 层抽屉 · 玻璃铰链门 · 访客椅重排',
      note: '',
    },
    explode: {
      level: '场景层次树 · L0–L3',
      path: 'L0 外壳 → L1 主框架 → L2–L3 部件',
      joint: '190 个独立网格 · 最深 5 层',
      note: '',
    },
  },
};

export const UI_TEXT = {
  en: {
    stageLoading: (title) => `Loading real ${title} (WorldHarness-Multi M₂)…`,
    stageUnavailable: 'WebGL 3D Viewer unavailable in this browser context.',
    stageCount: (nodes, ptsK) => `${nodes} Nodes · ${ptsK}k Pts`,
    cutawayOn: 'Cutaway',
    cutawayOff: 'Full Shell',
    orbitOn: 'Pause Orbit',
    orbitOff: 'Auto-Orbit',
    tourOn: 'Pause Tour',
    tourOff: 'Auto-Cycle',
    tiers: [
      { pill: 'L0', title: 'Closed Room Shell', sub: 'Continuous floor & intact walls' },
      { pill: 'L1', title: 'Hollow Carcasses', sub: 'Independent furniture roots' },
      { pill: 'L2–L3', title: 'Kinematic Parts & Props', sub: 'Hinged doors, drawers, cushions' },
    ],
    raycastTier: (t) => (t === 0
      ? 'L0 · Closed Room Shell'
      : (t === 1 ? 'L1 · Hollow Furniture Carcass' : (t === 2 ? 'L2 · Articulated Part / Prop' : 'L3 · Fine Kinematic Detail'))),
    raycastJoint: (artSpec, size, depth) => {
      if (artSpec) {
        if (artSpec.type === 'hinge') return `Revolute Hinge · ±${Math.round(Math.abs(artSpec.angle) * 57.3)}° Local SE(3) Pivot`;
        if (artSpec.type === 'slide') return 'Prismatic Track · Co-Moving Child Handles';
        return '6-DoF Rigid Rearrangeable Subtree';
      }
      return `Dimensions: ${size[0].toFixed(2)}m × ${size[1].toFixed(2)}m × ${size[2].toFixed(2)}m · Depth ${depth}`;
    },
    raycastNote: (niceId, childCount, parentNice) => (childCount > 0
      ? `${niceId} — Real scene.json root owning ${childCount} child part${childCount > 1 ? 's' : ''}. Independent editable 3D asset.`
      : `${niceId} — Real WorldHarness-Multi M₂ mesh node${parentNice ? ` mounted to ${parentNice}` : ''}.`),

    // Observe bar special values
    welded: 'Welded',
    fused100: '100% Fused',
    zeroParts: '0 Parts',

    // Qualitative gallery
    methodNames: {
      ref: 'Held-Out Test View (GT)',
      dense_tsdf: 'Dense DA3 + TSDF',
      single_basic: 'Direct Synthesis',
      single_tools: 'WorldHarness-Single',
      harness_tools: 'WorldHarness-Multi (Ours)',
    },
    stripShortRef: 'Held-Out GT',
    stripShortOurs: 'WH-Multi (Ours)',
    stripTipOurs: 'WorldHarness-Multi (Right side of slider)',
    stripTipLeft: (m) => `Click to compare ${m} on slider left`,
    backbonePrefix: 'Backbone',
    mcRightTitle: 'WorldHarness-Multi',
    gtRows: [
      ['Reference RGB', 'Withheld Test View'],
      ['Used in Training?', 'No (Held-Out)'],
      ['Mesh ICP / Test Fit?', 'None'],
      ['Evaluation', 'Path-Traced Novel View'],
    ],
    metricLabels: (isSN) => [
      '3D RayErr ↓',
      'Surface P2S ↓',
      isSN ? '3D Scan-IoU ↑' : 'Obj-mIoU ↑',
      isSN ? 'Laser LV-ESR ↑' : 'Verified V-ESR ↑',
    ],
    vidPause: 'Pause Both',
    vidPlay: 'Play Synchronized',

    // Editing & Hierarchy
    editLeftBadge: '(a) Reconstructed (View 1)',
    editStepSub0: 'Baseline View 1 state',
    editStepSubN: 'Click to inspect on slider',
    cutawayExploded: 'Exploded Acyclic Tree',
    cutawayAssembled: 'Assembled Cutaway',
    auditCols: ['Direct Synthesis', 'WorldHarness-Single', 'WorldHarness-Multi (Ours)'],

    // SVG Charts
    chart1FH: 'FH@5cm (%) ↑',
    chart1Ray: 'RayErr (%) ↓',
    chart1X: ['M₀ (Initial)', 'M₁ (After R₁)', 'M₂ (Final R₂)'],
    chart2PSNR: '2D PSNR ↑',
    chart2Ray: '3D RayErr (%) ↓',
    chart2SingleUp: 'Single: 16.17 dB (↑2D)',
    chart2Drift: '2D ray-slide drift (↑error)',
    chart2Worse: '7.73% (worse)',
    chart2Ours: 'WH-Multi: 4.49%',
    chart3Y: 'Laser LV-ESR (%) ↑',
    chart3Multi: (v) => `Multi @0.60: ${v}%`,
    chart3Single: (v) => `Single @0.60: ${v}%`,
    chart4Y: 'Defects (27 Runs) ↓',
    chart4Cats: ['Blocking', 'Missing Obj.', 'Editability', 'Segmentation'],
    chart4R1: 'Audit R₁',
    chart4R2: 'Audit R₂',

    // BibTeX Copy
    copyBib: 'Copy BibTeX',
    copiedBib: 'Copied to Clipboard',
  },

  zh: {
    stageLoading: (title) => `正在加载真实三维场景：${title} (WorldHarness-Multi M₂)…`,
    stageUnavailable: '当前浏览器环境不支持 WebGL 三维查看器。',
    stageCount: (nodes, ptsK) => `${nodes} 节点 · ${ptsK}k 点`,
    cutawayOn: '剖切视角',
    cutawayOff: '完整墙顶',
    orbitOn: '暂停环绕',
    orbitOff: '自动环绕',
    tourOn: '暂停轮播',
    tourOff: '自动轮播',
    tiers: [
      { pill: 'L0', title: '封闭房间外壳', sub: '连续地面与完整背墙' },
      { pill: 'L1', title: '中空家具柜体', sub: '独立可编辑家具根节点' },
      { pill: 'L2–L3', title: '运动学部件与陈设', sub: '铰链柜门、滑轨抽屉、软垫' },
    ],
    raycastTier: (t) => (t === 0
      ? 'L0 · 封闭房间建筑外壳'
      : (t === 1 ? 'L1 · 中空家具主体框架' : (t === 2 ? 'L2 · 铰接部件 / 陈设单品' : 'L3 · 精细运动学子件'))),
    raycastJoint: (artSpec, size, depth) => {
      if (artSpec) {
        if (artSpec.type === 'hinge') return `旋转铰链枢轴 · ±${Math.round(Math.abs(artSpec.angle) * 57.3)}° 局部 SE(3) 转轴`;
        if (artSpec.type === 'slide') return '平移滑轨副 · 子级拉手刚体随动';
        return '6-DoF 刚体可重排独立子树';
      }
      return `几何尺寸：${size[0].toFixed(2)}m × ${size[1].toFixed(2)}m × ${size[2].toFixed(2)}m · 树深第 ${depth} 层`;
    },
    raycastNote: (niceId, childCount, parentNice) => (childCount > 0
      ? `${niceId} — 真实 scene.json 父级根节点，下辖 ${childCount} 个子部件，支持独立三维操控与编辑。`
      : `${niceId} — 真实 WorldHarness-Multi M₂ 网格节点${parentNice ? `（挂载于父节点 ${parentNice}）` : ''}。`),

    // Observe bar special values
    welded: '表面粘连',
    fused100: '100% 融合粘连',
    zeroParts: '0 个部件',

    // Qualitative gallery
    methodNames: {
      ref: '保留测试视角真值 (GT)',
      dense_tsdf: '稠密 DA3 + TSDF',
      single_basic: '直接生成 (Direct)',
      single_tools: 'WorldHarness-Single',
      harness_tools: 'WorldHarness-Multi（本文）',
    },
    stripShortRef: '保留视角真值 GT',
    stripShortOurs: 'WH-Multi（本文）',
    stripTipOurs: 'WorldHarness-Multi（固定于分屏卷帘右侧）',
    stripTipLeft: (m) => `点击将「${m}」加载至分屏卷帘左侧进行对比`,
    backbonePrefix: '基座模型',
    mcRightTitle: 'WorldHarness-Multi（本文）',
    gtRows: [
      ['参考视角图像', '保留测试视角 (Withheld)'],
      ['是否参与训练/重建？', '否（严格留出）'],
      ['测试期网格 ICP？', '无'],
      ['渲染评测方式', '路径追踪新视角合成'],
    ],
    metricLabels: (isSN) => [
      '三维射线误差 RayErr ↓',
      '表面点面距 P2S ↓',
      isSN ? '三维扫描 Scan-IoU ↑' : '物体交并比 Obj-mIoU ↑',
      isSN ? '激光验证编辑 LV-ESR ↑' : '验证编辑率 V-ESR ↑',
    ],
    vidPause: '暂停同步播放',
    vidPlay: '同步播放双视频',

    // Editing & Hierarchy
    editLeftBadge: '(a) 原始重建（视角 1）',
    editStepSub0: '视角 1 初始重建基准',
    editStepSubN: '点击在分屏卷帘中对比',
    cutawayExploded: '已拆解有向无环场景树',
    cutawayAssembled: '组装俯视剖切图',
    auditCols: ['直接生成 Direct Synthesis', '单智能体 WorldHarness-Single', '多智能体 WorldHarness-Multi（本文）'],

    // SVG Charts
    chart1FH: 'FH@5cm (%) ↑',
    chart1Ray: '射线误差 RayErr (%) ↓',
    chart1X: ['M₀（初始构建）', 'M₁（R₁ 修复后）', 'M₂（R₂ 终态）'],
    chart2PSNR: '2D PSNR ↑',
    chart2Ray: '三维 RayErr (%) ↓',
    chart2SingleUp: 'Single: 16.17 dB (↑2D)',
    chart2Drift: '二维视线滑移漂移（↑三维误差恶化）',
    chart2Worse: '7.73%（恶化）',
    chart2Ours: 'WH-Multi: 4.49%',
    chart3Y: '激光验证 LV-ESR (%) ↑',
    chart3Multi: (v) => `Multi @0.60: ${v}%`,
    chart3Single: (v) => `Single @0.60: ${v}%`,
    chart4Y: '缺陷数量 (27 次运行) ↓',
    chart4Cats: ['阻断级缺陷', '缺失物体', '可编辑性缺陷', '分割污染'],
    chart4R1: '审查 R₁',
    chart4R2: '审查 R₂',

    // BibTeX Copy
    copyBib: '复制 BibTeX',
    copiedBib: '已复制到剪贴板',
  },
};

// ============================================================================
// 3. STATE MANAGEMENT & REVERSIBLE STATIC DOM SNAPSHOTTER
// ============================================================================
let currentLang = 'en';
const listeners = new Set();
let snapshotsInitialized = false;
const textSnapshots = new Map();
const htmlSnapshots = new Map();
const titleSnapshots = new Map();
let defaultDocTitleEn = '';

function detectInitialLang() {
  try {
    const params = new URLSearchParams(window.location.search);
    const q = (params.get('lang') || '').toLowerCase();
    if (q === 'zh' || q === 'cn' || q === 'zh-cn') return 'zh';
    if (q === 'en') return 'en';
    const saved = (localStorage.getItem(STORAGE_KEY) || '').toLowerCase();
    if (saved === 'zh' || saved === 'en') return saved;
  } catch (_e) {
    // ignore storage / URL errors
  }
  return 'en';
}

function captureEnglishSnapshots() {
  if (snapshotsInitialized) return;
  snapshotsInitialized = true;
  defaultDocTitleEn = document.title;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    textSnapshots.set(el, el.textContent);
  });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    htmlSnapshots.set(el, el.innerHTML);
  });
  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    titleSnapshots.set(el, el.getAttribute('title') || '');
  });
}

function applyStaticDomLanguage(lang) {
  captureEnglishSnapshots();
  const isZh = lang === 'zh';

  document.documentElement.lang = isZh ? 'zh-CN' : 'en';
  document.documentElement.dataset.lang = lang;
  document.title = isZh ? STATIC_ZH['doc.title'] : defaultDocTitleEn;

  textSnapshots.forEach((enText, el) => {
    const key = el.getAttribute('data-i18n');
    el.textContent = (isZh && STATIC_ZH[key] !== undefined) ? STATIC_ZH[key] : enText;
  });

  htmlSnapshots.forEach((enHtml, el) => {
    const key = el.getAttribute('data-i18n-html');
    el.innerHTML = (isZh && STATIC_ZH[key] !== undefined) ? STATIC_ZH[key] : enHtml;
  });

  titleSnapshots.forEach((enTitle, el) => {
    const key = el.getAttribute('data-i18n-title');
    el.setAttribute('title', (isZh && STATIC_ZH[key] !== undefined) ? STATIC_ZH[key] : enTitle);
  });

  document.querySelectorAll('img[data-src-zh]').forEach((img) => {
    const nextSrc = isZh ? img.getAttribute('data-src-zh') : img.getAttribute('data-src-en');
    if (nextSrc && img.getAttribute('src') !== nextSrc) {
      img.setAttribute('src', nextSrc);
    }
    img.classList.toggle('is-zh-logo', isZh);
  });

  document.querySelectorAll('[data-lang-switch]').forEach((btn) => {
    const active = btn.getAttribute('data-lang-switch') === lang;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

export function getLang() {
  return currentLang;
}

export function isZh() {
  return currentLang === 'zh';
}

export function ui() {
  return UI_TEXT[currentLang] || UI_TEXT.en;
}

export function sceneName(idOrKey, fallbackEn = '') {
  if (currentLang === 'zh' && SCENE_NAMES_ZH[idOrKey]) {
    return SCENE_NAMES_ZH[idOrKey];
  }
  return fallbackEn || idOrKey;
}

export function onLangChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function setLang(nextLang, { updateUrl = true } = {}) {
  const normalized = nextLang === 'zh' ? 'zh' : 'en';
  const changed = normalized !== currentLang;
  currentLang = normalized;

  try {
    localStorage.setItem(STORAGE_KEY, currentLang);
  } catch (_e) {
    // ignore private-mode storage restrictions
  }

  if (updateUrl && window.history && window.history.replaceState) {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('lang', currentLang);
      window.history.replaceState({}, '', url.toString());
    } catch (_e) {
      // ignore URL construction issues on file:// protocol
    }
  }

  applyStaticDomLanguage(currentLang);

  if (changed || snapshotsInitialized) {
    listeners.forEach((fn) => {
      try {
        fn(currentLang);
      } catch (err) {
        console.warn('i18n listener error:', err);
      }
    });
  }
}

export function initI18n() {
  captureEnglishSnapshots();
  const initial = detectInitialLang();
  currentLang = initial;

  document.querySelectorAll('[data-lang-switch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-lang-switch');
      if (target && target !== currentLang) {
        setLang(target, { updateUrl: true });
      }
    });
  });

  applyStaticDomLanguage(currentLang);
  return currentLang;
}
