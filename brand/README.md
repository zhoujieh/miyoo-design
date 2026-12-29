# MiYoo｜米由 · 品牌规范与全场景资产库

本目录（`brand/`）是 **米由（MiYoo）** 母品牌定位、视觉识别规范与全场景品牌资产的**唯一归档源**（已合并原 `docs/brand/` 全部有效规则与散落在 `apps/docsite/public/` 的既有品牌资产基线），与设计系统代码包（`packages/miyoo-design/`）及网站运行时静态目录（`apps/miyoox-home/public/`、`apps/docsite/public/`）解耦维护。

所有设计与研发阶段推进统一通过 **GitHub Milestones + Issues** 管理（分支与上游同步规则见 [docs/git-and-upstream-governance.md](../docs/git-and-upstream-governance.md)）；`brand/` 内部严格按**应用场景与资产类型**归档，不使用阶段编号命名目录。仅经最终视觉验收确认的正式资产，才会同步覆盖至线上静态目录或交付下游产品仓库。

## 一、品牌定位与核心理念

### 全线产品中英文定名表（单一真源 SSOT）

| 角色 / 仓库                     | 正式中文名       | 正式英文名                                        | 域名 / 技术标识                                |
| ------------------------------- | ---------------- | ------------------------------------------------- | ---------------------------------------------- |
| 母品牌                          | **米由**         | **MiYoo**（视觉字标 `MiYoó`）                     | `miyoox.com` / `miyoox.com/brand`              |
| 画布工作台（`miyoo-canvas`）    | **米由设计**     | **MiYoo Canvas**                                  | `canvas.miyoox.com` / `zhoujieh/miyoo-canvas`  |
| 设计系统（`miyoo-design`）      | **米由设计系统** | **MiYoo Design System**（包/简写 `MiYoo Design`） | `design.miyoox.com` / `@zhoujieh/miyoo-design` |
| 相册产品（`miyoo-album`）       | **米由相册**     | **MiYoo Album**                                   | `zhoujieh/miyoo-album`（私有）                 |
| 家庭管理 Agent（`miyoo-memo`）  | **米由妙记**     | **MiYoo Memo**                                    | `zhoujieh/miyoo-memo`（私有）                  |
| macOS 工具箱（`miyoo-toolhub`） | **米由工具箱**   | **MiYoo ToolHub**                                 | 独立桌面工具箱                                 |

### 对外口径两条硬纪律

1. **中英文严格分开、严禁混拼**：严禁在同一界面标题或标签中混拼中英文名称（如严禁出现 `米由相册 · MiYoo Album`、`MiYoo Memo · 米由妙记`）；中文界面仅用正式中文名，英文界面仅用正式英文名。
2. **严禁出现个人姓名**：对外官网、文档站与品牌传播文案中严禁出现个人姓名，统一以「米由 / MiYoo」品牌口吻表达。

### 品牌定位与视觉边界

- **品牌属性**：独立设计品牌与产品载体，覆盖设计工具、开源设计系统与真实日常产品，而非单一组件库或吉祥物项目。
- **能力方向**：视觉识别、数字产品体验、设计系统及可复用设计资产。
- **品牌气质与性格**：理性、现代、克制、精确、适度亲和；整体性格**「专业而有趣」**——Logo 与字标承担专业、稳定的正式识别，插画与 IP 承担亲和、情绪与互动表达。
- **一句话定位**：
  - 中文：`从细微日常生发秩序，让「我」与「你」更顺手地相连`
  - 英文：`From quiet craft to shared order — built for me and you.`
- **名称寓意与品牌故事（音 · 意 · 形）**：
  - **米由 · Me & You（音与意）**：「米」是日常细微颗粒，「由」是秩序与生发；读音里藏着「我与你」——无论创作者与 AI 协作，还是家人与日常工具，好产品都在两方之间搭一座顺手的桥。
  - **双点胶囊 · oo（形）**：并排相连的两颗圆点，代表独立的「我」与「你」同频流动，不吞并彼此，撑起理性、克制、可延展的视觉识别骨架。
  - **40° 声标 · ó（韵）**：取自「由（yóu）」的第二声上扬韵律，以首页 `OpticalLensCanvas.tsx` 光学 `oó` 为全场景唯一几何基准，落在右侧 `o` 偏上方并向右上扬起（`cx + 18.5%W`、净空 `+6.2%H`、高 `23.6%H`、`w:h:dx = 0.088:0.092:0.112`），让理性系统留有一点带温度的呼应感。**单声标焦点规则**：英文品牌文字只有在「单独存在（无图形标）」时才带 40° 声标 **`MiYoó`**；凡与图形标组合（横排、竖排、产品组合）或带产品后缀（`MiYoo Canvas / Design / Album / Memo / ToolHub`）及仓库名、包名、域名，一律使用无声标 **`MiYoo`**，避免与图形标自带 40° 声标双声标打架。
- **项目与主题边界**：
  - **米由**（`MiYoo`）是母品牌；**米由设计**（`MiYoo Canvas`）是面向 AI Coding 的多画板设计工作台；**米由设计系统**（`MiYoo Design System`）是开源设计系统与组件规范载体；**米由相册**（`miyoo-album`）与**米由妙记**（`miyoo-memo`）是独立业务产品，不因共用设计系统而自动合并或替换各自产品定位。
  - 设计系统内置 UI 主题色（如米由相册 `miyooTheme`、米由设计 `canvasTheme`）服务于产品界面语义，**不自动等同于母品牌主色**；独立子品牌（如**米由妙记** v2.0，鹅卵石聊天气泡 + 暖陶橙 `#B95B20` / 暗底 `#D97A42`）共享 40° 声标笔触与双阶字标基因，图形与主题色按产品定位独立演进。

## 二、应用场景目录结构

```text
brand/
├── README.md                              # 品牌定位、核心视觉规范、目录地图与线上同步清单（本文档）
├── manifest.json                          # 机器可读全量资产清单（同步驱动 /brand 下载表与只读 MCP 端点）
├── logos/                                 # [标识与字标场景]
│   ├── README.md                          # 全生态标识分层规范、组合矩阵与预览索引
│   ├── TYPOGRAPHY-CONSTRUCTION-SPEC.md    # 中英文字标双层刚性造字与全生态扩展规范（v1.2 定稿）
│   ├── source/miyoo-mark.svg              # 已定稿图形 Logo 矢量母版（唯一轮廓基准）
│   └── baseline/                          # 历史 v0 组合标与容器图标归档
├── motion/                                # [品牌动态识别与双坑位影片场景]
│   ├── README.md                          # Google 扁平几何动态识别规范与官网双坑位播放策略
│   └── *.mp4                              # 中英文 × 深浅色 8 条 1080p H.264 归档母带
├── foundations/                           # [基础视觉规范场景]
│   └── README.md                          # 母品牌色盘、字体层级、曲率关系与 oó 辅助图形规范
├── product-illustrations/                 # [对内产品 UI 场景]
│   └── README.md                          # 平面图形 Logo 标签微插画（空状态、加载、校验通过、温和提示等）
├── ip-and-stickers/                       # [对外品牌传播场景]
│   ├── README.md                          # 立体胶囊人偶 IP 角色设定规范与 24fps 真 3D 动态表情包清单
│   └── references/                        # 角色造型概念参考图
├── posters-and-social/                    # [传播物料与社媒场景]
│   ├── README.md                          # 传播海报母版、OpenGraph 与社交套卡规范
│   └── assets/miyoo-wechat-qr.jpg         # 官方微信公众号二维码正式素材
└── website-visual/                        # [官网视觉与交互场景]
    └── README.md                          # 官网视觉架构与品牌展陈规范
```

### 已沉淀可视化验收与规范看板（本地零依赖 HTML，双击随时查阅）

- **中英文字标双层造字母尺与全生态扩展规范（v1.2 定稿）**：[brand/logos/previews/c1-typography-extension-spec.html](logos/previews/c1-typography-extension-spec.html)（配套高清总览图：[c1-typography-extension-sheet.png](logos/previews/c1-typography-extension-sheet.png)，文字规范：[TYPOGRAPHY-CONSTRUCTION-SPEC.md](logos/TYPOGRAPHY-CONSTRUCTION-SPEC.md)）
- **品牌动态识别演变舞台与官网双坑位分镜规范（已验收定稿）**：[brand/logos/previews/brand-kinetic-identity-spec.html](logos/previews/brand-kinetic-identity-spec.html)（配套 8 帧分镜总览图：[brand-kinetic-identity-sheet.png](logos/previews/brand-kinetic-identity-sheet.png)）
- **标识母版分层与封闭容器 `+7%` 光学上提规范（已验收定稿）**：[brand/logos/previews/container-optical-calibration.html](logos/previews/container-optical-calibration.html)（配套高清长图：[container-optical-calibration-sheet.png](logos/previews/container-optical-calibration-sheet.png)）
- **定制中英文品牌字标与 12 类基础场景组合规范（已验收定稿）**：[brand/logos/previews/logotypes-and-lockups-spec.html](logos/previews/logotypes-and-lockups-spec.html)（配套高清总览图：[logotypes-and-lockups-sheet.png](logos/previews/logotypes-and-lockups-sheet.png)）
- **母品牌基础视觉规范与超级图形（已验收定稿 · Iris Balanced）**：[brand/foundations/previews/foundations-spec.html](foundations/previews/foundations-spec.html)（配套高清色卡长图：[foundations-spec-sheet.png](foundations/previews/foundations-spec-sheet.png)）
- **对内产品 AI 形象与空状态微动效规范（已验收定稿 · Motion 弹簧版）**：[brand/product-illustrations/previews/product-illustrations-spec.html](product-illustrations/previews/product-illustrations-spec.html)（配套高清总览图：[product-illustrations-spec-sheet.png](product-illustrations/previews/product-illustrations-spec-sheet.png)）
- **对外立体 IP 与真 3D 24fps 动态表情包规范（已验收定稿）**：[brand/ip-and-stickers/previews/ip-and-stickers-spec.html](ip-and-stickers/previews/ip-and-stickers-spec.html)
- **对外传播海报、OpenGraph 与双主题社媒套卡规范（已验收定稿）**：[brand/posters-and-social/previews/posters-and-social-spec.html](posters-and-social/previews/posters-and-social-spec.html)
- **官网视觉重构原型与 `/brand` 资源中心蓝图**：[brand/website-visual/previews/website-visual-prototype.html](website-visual/previews/website-visual-prototype.html)
- **历史字体选型与 C1/C2 深化对比档案**：[font-styles-comparison.html](logos/previews/font-styles-comparison.html)、[c1-vs-c2-refinement.html](logos/previews/c1-vs-c2-refinement.html)

## 三、核心视觉规范与设计红线

### 1. 图形、字标与 IP 的曲率及角色层级

- **核心层级法则**：**「图形可以略圆润，文字仍需专业、利落；IP 可以更圆润。三者无需机械使用同一圆角。」**
- **中英文独立组合原则**：中文与英文分别建立标识组合（独立图形、独立中文字标、独立英文字标、图形+中文、图形+英文），**不做「中文 + 英文」或「图形 + 中文 + 英文」的锁定并排/叠排标准组合**。

### 2. 已定稿图形 Logo 与容器光学上提规则（`brand/logos/`）

- **图形母版轮廓锁定**：`brand/logos/source/miyoo-mark.svg` 为已定稿图形标识，保持其倾斜双孔胶囊主体与右上悬浮二声调短撇的造型轮廓不变。
- **封闭容器内整体光学上提（定稿基准 `+7%`）**：图形 `94.15%` 的墨色质量集中在下方约 70% 的胶囊主体。凡进入封闭容器（App Icon、圆形头像、圆角徽章、Favicon 底板），统一以胶囊主体视觉质量重心为基准，将完整图形整体向上提拉容器高度的 **`+7%`**（圆形头像同步微收安全边距至 `20.5%` 并左移 `0.8%` 避让圆弧顶角）。

### 3. 定制中英文品牌字标规范（v2.0 Google 双阶双色 · `brand/logos/TYPOGRAPHY-CONSTRUCTION-SPEC.md`）

- **均衡视觉占比（`0.64H–0.67H`）与 `cy = 132.5` 重心锁定**：横排图文统一以图形总高 `59.4%`（`cy = 132.5`）对齐字标光学重心，图文净空 `0.26H`；竖排居中净空 `0.25H`。
- **中文字标（思源黑体 CN · `scripts/generate-brand-wordmarks.swift`）**：
  - 母品牌「米由」取 Medium (500) 精确插值 30% 至 Bold (700)（约 `~560`），保持锐利直角零圆角，削平「由」底多余突脚，`0.95×` 轻修身、`-22u` 紧字距。
  - 产品后缀（`设计系统 / 设计 / 相册 / 妙记 / 工具箱`）采用 Google 双阶双色（G1）：降阶 `Regular (400)` + 削平封闭框突脚 + `0.24em` 呼吸间距，浅色 `#5E5368`、深色 `#B8AEBF`、单黑 `#000000`。
- **英文字标（Plus Jakarta Sans Bold 700 · Google 双阶双色 G1）**：
  - `MiYoo / MiYoó / MiYóo` 统一 `Bold (700)`，叠加精密字距 `i-Y -12u / Y-o -30u / o-o -24u`；仅母品牌 `MiYoó / MiYóo` 保留复刻 `SG-02` 上下水平边的平行四边形鸢尾紫声标（比例 `86:102:116`，`#764FD1` / `#B091E2` / `#000000`）。
  - 带业务后缀产品组合一律采用无声标 `MiYoo` + `Regular (400)` 双阶双色后缀（`Design / Design System / Canvas / Album / Memo / ToolHub`）。

### 4. 对内平面标签微插画 vs. 对外胶囊人偶 IP 双轨分流

- **对内产品情感化元素（`brand/product-illustrations/`）**：采用无四肢二维五阶灰梅（`G1–G5`）微插画，服务产品界面内的空状态、加载、门禁通过与温和提示。
- **对外品牌形象与表情包（`brand/ip-and-stickers/`）**：采用 Blender Cycles 24fps 真 3D 立体胶囊精灵，用于对外品牌传播与社媒动态贴纸。

### 5. MiYoo 全线官网统一色彩与强调规范（`miyoox.com` / `design.miyoox.com` / `canvas.miyoox.com` 共守）

全线官网统一执行 **「黑白灰基底（极微弱冷灰紫偏向）+ 品牌主色仅作特别强调」** 纪律，三站共守、长期执行：

1. **96%+ 统一黑白灰基底（允许 1–2% 极微弱冷灰紫偏向）**：页面底色、交替区块、卡片表面、边框、文字与常规悬停/选中态一律采用高纯度中性黑白灰（可带极克制的微紫灰韵，肉眼呈现利落高级的黑白灰，绝不发紫）。
   - 浅色参考：`#F8F8FA` / `#F2F1F5` / `#EFEFF3` / `#E8E7EC` / `#FFFFFF`，主墨 `#141318`、次墨 `#52505A`、弱墨 `#706E79`，发丝线 `#E4E3E9`；深色交替带 `#111115` / `#0D0D11`。
   - 深色参考：`#0A0A0D` / `#121217` / `#0D0D11` / `#111116`，表面层级 `#18181E` / `#1F1F26` / `#272730`，主墨 `#F5F5F7`、次墨 `#A3A2AC`、弱墨 `#787782`。
2. **品牌主色鸢尾紫（`#764FD1` / 暗底 `#B091E2`）严格收束为「特别强调焦点」（≤ 2%）**：仅用于需要特别强调的单一焦点——首屏主 CTA 强调、品牌图形/`MiYoó`/`oó` 40° 声标点睛、关键进度/连线焦点、核心开关/滑杆激活态与极简「在线 / Live」圆点。
3. **严禁大面积铺紫**：禁止全屏紫色光晕/粒子/极光背景、禁止大块紫色卡片底板、禁止把普通导航激活胶囊、普通选项卡或普通 hover 全部染紫。

## 四、资产归档与线上双站同步映射表

| 应用场景                  | `brand/` 统一归档路径                                                                                  | 线上发布对应路径（`miyoox-home` & `docsite`）                                        | 当前状态                                                                                                                                               |
| :------------------------ | :----------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------- |
| 图形 Logo 母版            | `brand/logos/source/miyoo-mark.svg`、`brand/logos/masters/miyoo-mark-*.svg`                            | `public/miyoo-mark.svg`、`public/brand/kit/logos/miyoo-mark-*.svg`                   | **已验收定稿并同步双站**                                                                                                                               |
| 中文全生态字标与横排      | `brand/logos/{lockups-horizontal,wordmarks}/*-zh-{horizontal,system,compact,album,memo,toolhub}-*.svg` | `public/miyoo-lockup-zh.svg`、`public/brand/kit/logos/*-zh-*.svg`                    | **v2.1 已定稿并同步双站**（思源黑体 CN 双阶双色：削脚齐平「米」底基线，覆盖 `米由 / 设计系统 / 设计 / 相册 / 妙记 / 工具箱`）                          |
| 英文全生态字标与横排      | `brand/logos/{lockups-horizontal,wordmarks}/*-en-{horizontal*,canvas,system,album,memo,toolhub}-*.svg` | `public/miyoo-lockup-en.svg`、`public/brand/kit/logos/*-en-*.svg`                    | **v2.1 已定稿并同步双站**（Plus Jakarta Bold 700 双阶双色 + 首页 `oó` 统一 40° 声标：覆盖 `MiYoó / MiYoo / Design / Canvas / Album / Memo / ToolHub`） |
| 子品牌独立标识 · 米由妙记 | `brand/logos/subbrands/memo/*`                                                                         | `public/brand/kit/logos/subbrands/memo/*`                                            | **v2.0 已定稿并同步双站**（鹅卵石聊天气泡 + 暖陶橙 `#B95B20` / 暗底 `#D97A42`，含图形标、中英横排锁合、容器图标与圆形头像共 12 件）                    |
| 品牌动态识别与双坑位      | `brand/motion/*.mp4`、`brand/logos/previews/brand-kinetic-identity-spec.html`                          | `apps/miyoox-home/src/components/BrandKineticStage.tsx`、`public/brand/motion/*.mp4` | **已验收定稿并接入线上双坑位**（`/` 首页单次定格 + `/brand` 首屏无缝闭环）                                                                             |
| 容器图标套件              | `brand/logos/containers/{app-icon,avatar,favicon}/*`                                                   | `public/favicon.*`、`public/brand/kit/containers/*`                                  | **已验收定稿并同步双站**（`+7%` 光学上提）                                                                                                             |
| 社交分享图与海报          | `brand/posters-and-social/{opengraph,posters,social-cards}/*`                                          | `public/brand/kit/posters/*`、`public/brand/miyoo-social-en.png`                     | **已验收定稿并同步双站**                                                                                                                               |
| 官方渠道二维码            | `brand/posters-and-social/assets/miyoo-wechat-qr.jpg`                                                  | `apps/docsite/public/images/miyoo-wechat-qr.jpg`                                     | **正式渠道素材**                                                                                                                                       |

## 五、验收准则与维护边界

1. **视觉与小字号反白验收优先**：新增标识资产须在 `20px / 28px / 44px` 深浅双底完成清晰度校验；视觉审查不替代正式商标权利检索。
2. **代码与资产边界**：`packages/miyoo-design/` 维护设计系统主题与组件源码；`brand/` 维护品牌视觉唯一真源；未经明确验收的探索草图不得写入线上 `public/` 目录。
