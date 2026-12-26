# MiYoo｜米由 · 品牌规范与全场景资产库

本目录（`brand/`）是 **米由（MiYoo）** 母品牌定位、视觉识别规范与全场景品牌资产的**唯一归档源**（已合并原 `docs/brand/` 全部有效规则与散落在 `apps/docsite/public/` 的既有品牌资产基线），与设计系统代码包（`packages/miyoo-design/`）及网站运行时静态目录（`apps/docsite/public/`）解耦维护。

所有设计与研发阶段推进统一通过 **GitHub Milestones + Issues** 管理（分支与上游同步规则见 [docs/git-and-upstream-governance.md](../docs/git-and-upstream-governance.md)）；`brand/` 内部严格按**应用场景与资产类型**归档，不使用阶段编号命名目录。仅经最终视觉验收确认的正式资产，才会同步覆盖至 `apps/docsite/public/` 或交付下游产品仓库。

## 一、品牌定位与核心理念

### 全线产品中英文定名表（单一真源 SSOT）

| 角色 / 仓库                    | 正式中文名       | 正式英文名                                        | 域名 / 技术标识                                |
| ------------------------------ | ---------------- | ------------------------------------------------- | ---------------------------------------------- |
| 母品牌                         | **米由**         | **MiYoo**（视觉字标 `MiYoó`）                     | `miyoox.com` / `miyoox.com/brand`              |
| 画布工作台（`miyoo-canvas`）   | **米由设计**     | **MiYoo Canvas**                                  | `canvas.miyoox.com` / `zhoujieh/miyoo-canvas`  |
| 设计系统（`miyoo-design`）     | **米由设计系统** | **MiYoo Design System**（包/简写 `MiYoo Design`） | `design.miyoox.com` / `@zhoujieh/miyoo-design` |
| 相册产品（`miyoo-album`）      | **米由相册**     | **MiYoo Album**                                   | `zhoujieh/miyoo-album`（私有）                 |
| 家庭管理 Agent（`miyoo-memo`） | **米由妙记**     | **MiYoo Memo**                                    | `zhoujieh/miyoo-memo`（私有）                  |

### 对外口径两条硬纪律

1. **中英文严格分开、严禁混拼**：严禁在同一界面标题或标签中混拼中英文名称（如严禁出现 `米由相册 · MiYoo Album`、`MiYoo Memo · 米由妙记`）；中文界面仅用正式中文名，英文界面仅用正式英文名。
2. **严禁出现个人姓名**：对外官网、文档站与品牌传播文案中严禁出现个人姓名，统一以「米由 / MiYoo」品牌口吻表达。

### 品牌定位与视觉边界

- **品牌属性**：独立设计品牌与产品载体，覆盖设计工具、开源设计系统与真实日常产品，而非单一组件库或吉祥物项目。
- **能力方向**：视觉识别、数字产品体验、设计系统及可复用设计资产。
- **品牌气质与性格**：理性、现代、克制、精确、适度亲和；整体性格**「专业而有趣」**——Logo 与字标承担专业、稳定的正式识别，插画与 IP 承担亲和、情绪与互动表达。
- **名称寓意**：
  - **`yoo`**：关联连续、循环与连接，体现曲线形态的连续关系与字形节奏。
  - **「由」**：关联来源、结构、秩序与生长，体现内外组织与结构延展。
  - **`yóo` 声调表达**：呼应中文「由（yóu）」的第二声读音，传递亲近、有性格的情感细节。品牌视觉字标可采用 **`MiYoó`** / **`MiYóo`**，而正式技术标识、仓库名、包名与域名统一保持 **`MiYoo`** 不变。声调是读音与情感细节，不作为强行给图形或角色添加突兀尖角/上扬造型的指令。
- **项目与主题边界**：
  - **米由**（`MiYoo`）是母品牌；**米由设计**（`MiYoo Canvas`）是面向 AI Coding 的多画板设计工作台；**米由设计系统**（`MiYoo Design System`）是开源设计系统与组件规范载体；**米由相册**（`miyoo-album`）与**米由妙记**（`miyoo-memo`）是独立业务产品，不因共用设计系统而自动合并或替换各自产品定位。
  - 设计系统内置 UI 主题色（如米由相册 `miyooTheme`、米由设计 `canvasTheme`）服务于产品界面语义，**不自动等同于母品牌主色**。

## 二、应用场景目录结构

```text
brand/
├── README.md                       # 品牌定位、核心视觉规范、目录地图与线上同步清单（本文档）
├── logos/                          # [标识与字标场景]
│   ├── README.md                   # 标识分层规范、比例参数与基线对比说明
│   ├── source/miyoo-mark.svg       # 已定稿图形 Logo 矢量母版（唯一轮廓基准）
│   └── baseline/                   # 线上既有 v0 组合标与容器图标归档（待光学上提与字标重设计替换）
├── foundations/                    # [基础视觉规范场景]
│   └── README.md                   # 母品牌色盘、字体层级、曲率关系与辅助超级图形规范
├── product-illustrations/          # [对内产品 UI 场景]
│   └── README.md                   # 平面图形 Logo 标签微插画（空状态、加载、校验通过、异常提示等情感化组件元素）
├── ip-and-stickers/                # [对外品牌传播场景]
│   ├── README.md                   # 立体胶囊人偶 IP 角色设定规范与社交动态表情包清单
│   └── references/                 # 已确认方向的角色造型概念参考图
├── posters-and-social/             # [传播物料与社媒场景]
│   ├── README.md                   # 传播海报母版与社交分享卡规范
│   ├── assets/miyoo-wechat-qr.jpg  # 官方微信公众号二维码正式素材
│   └── baseline/                   # 线上既有 v0 OpenGraph 社交分享图基线
└── website-visual/                 # [官网视觉与交互场景]
    └── site-identity-rollout.md    # 官网品牌去 Meta 化边界、国际化规则与待替换上游素材清单
```

### 已沉淀可视化验收与规范看板（本地零依赖 HTML，双击随时查阅）

每个阶段定稿验收的可视化对比与规范页面均以**零外部依赖单文件 HTML** 永久沉淀在对应场景目录下，离线可直接用浏览器打开查看矢量细节与实寸比例：

- **标识母版分层与封闭容器 `+7%` 光学上提规范（已验收定稿）**：[brand/logos/previews/container-optical-calibration.html](logos/previews/container-optical-calibration.html)（配套高清长图：[container-optical-calibration-sheet.png](logos/previews/container-optical-calibration-sheet.png)）
- **定制中英文品牌字标与 12 类全场景组合规范（已验收定稿）**：[brand/logos/previews/logotypes-and-lockups-spec.html](logos/previews/logotypes-and-lockups-spec.html)（配套高清总览图：[logotypes-and-lockups-sheet.png](logos/previews/logotypes-and-lockups-sheet.png)）
- **母品牌基础视觉规范与超级图形（已验收定稿 · Iris Balanced）**：[brand/foundations/previews/foundations-spec.html](foundations/previews/foundations-spec.html)（配套高清色卡长图：[foundations-spec-sheet.png](foundations/previews/foundations-spec-sheet.png)）
- **对内产品 AI 形象与空状态微动效规范（已验收定稿 · Motion 弹簧版）**：[brand/product-illustrations/previews/product-illustrations-spec.html](product-illustrations/previews/product-illustrations-spec.html)（配套高清总览图：[product-illustrations-spec-sheet.png](product-illustrations/previews/product-illustrations-spec-sheet.png)）
- **对外立体 IP 与真 3D 24fps 动态表情包规范（已验收定稿 · 系列 B 真 3D + 系列 A 保留）**：[brand/ip-and-stickers/previews/ip-and-stickers-spec.html](ip-and-stickers/previews/ip-and-stickers-spec.html)
- **对外传播海报、OpenGraph 与双主题社媒套卡规范（已验收定稿 · Milestone 1 收官）**：[brand/posters-and-social/previews/posters-and-social-spec.html](posters-and-social/previews/posters-and-social-spec.html)
- **官网视觉重构原型与 `/brand` 资源中心蓝图（已确认方向 · 对标 Softfocus 柔焦切口与前沿动效）**：[brand/website-visual/previews/website-visual-prototype.html](website-visual/previews/website-visual-prototype.html)（含首页精简实验稿：[homepage-redesign-demo.html](website-visual/previews/homepage-redesign-demo.html)）
- **品牌定制字体三套风格方向选型对比（已锁定方案 C 摩登宋黑）**：[brand/logos/previews/font-styles-comparison.html](logos/previews/font-styles-comparison.html)（配套高清对比图：[font-styles-comparison-sheet.png](logos/previews/font-styles-comparison-sheet.png)）
- **方案 C（摩登人文宋黑）两版细节深化拍板对比（C1 雕版骨力 vs C2 柔弧流韵）**：[brand/logos/previews/c1-vs-c2-refinement.html](logos/previews/c1-vs-c2-refinement.html)（配套高清对比图：[c1-vs-c2-refinement-sheet.png](logos/previews/c1-vs-c2-refinement-sheet.png)）

## 三、核心视觉规范与设计红线

### 1. 图形、字标与 IP 的曲率及角色层级

- **核心层级法则**：**「图形可以略圆润，文字仍需专业、利落；IP 可以更圆润。三者无需机械使用同一圆角。」**
- **中英文独立组合原则**：中文与英文分别建立标识组合（独立图形、独立中文字标、独立英文字标、图形+中文、图形+英文），**不做「中文 + 英文」或「图形 + 中文 + 英文」的锁定并排/叠排标准组合**。规范文档中可分别陈列独立语言版本；普通正文说明文字不受此限制。

### 2. 已定稿图形 Logo 与容器光学上提规则（`brand/logos/`）

- **图形母版轮廓锁定**：`brand/logos/source/miyoo-mark.svg` 为已定稿图形标识，保持其倾斜双孔胶囊主体与右上悬浮二声调短撇的造型轮廓不变，仅做语义化图层拆分与标准化颜色变体。
- **封闭容器内整体光学上提（定稿基准 `+7%`）**：
  - 定稿图形右上角包含悬浮的 `yóo` 二声调短撇（约占外框上部 30% 高度），主要墨色质量（`94.15%`）集中在下方约 70% 的胶囊主体。
  - 凡进入封闭容器（App Icon、圆形头像、圆角徽章、Favicon 底板），**严禁按完整几何外框（Bounding Box）机械居中**；统一以胶囊主体视觉质量重心为基准，将完整图形整体向上提拉容器高度的 **`+7%`**（圆形头像同步微收安全边距至 `20.5%` 并左移 `0.8%` 避让圆弧顶角），消除视觉下坠与左上留白空洞。

### 3. 定制中英文品牌字标与组合占比规则（`brand/logos/`）

- **均衡视觉占比（`0.64H–0.70H`）**：图文组合须以图形标「胶囊主体」视觉重心对齐字标中宫重心。字高控制在图形标总高的 **`0.64H–0.70H`** 均衡区间——既纠正线上 v0 基线（`~0.89H`）文字过大压迫图形的问题，也避免过度缩小（如 `0.52H`）导致小尺寸拘谨失衡。
- **英文字标（`MiYóo`）设计准则**：
  - 保留正式大小写节奏，现代、克制的几何／中性无衬线结构，笔画转折与端部干净利落。
  - **严禁采用过度圆润、胶囊式端头、泡泡字或幼态字形**；重点协调 `M`、`Y` 骨架张力与双 `o` 节奏。
  - **声标位置铁律**：第二声调标记**只能位于第一个 `o` 上方（`MiYóo`）**以呼应「由（yóu）」，或在特定极简组合中仅由左侧图形标右上角独立承载；**严禁错标在 `Mi` 的字母 `i` 上**。
- **中文字标（`米由设计`）设计准则**：
  - 采用现代黑体骨架，重心稳定、中宫舒展、笔锋克制利落，与英文字标共享一致的笔画粗细权重与工作室气质；不使用软萌圆体、书法体或繁琐装饰，更不得拿通用黑体简单加粗描边充当定制字标。
- **纯净矢量交付标准**：所有定稿字标与图形必须为手工精修的纯净三次贝塞尔可编辑 SVG 路径（轮廓化交付、不依赖外部字体安装、不嵌入位图冒充矢量、零自动描边碎点畸变），并完成 `16px`、`24px`、`32px`、`64px` 及浅/深背景反白识别度检查。

### 4. 对内平面标签微插画 vs. 对外胶囊人偶 IP 双轨分流

- **对内产品情感化元素（`brand/product-illustrations/`）**：
  - 采用克制的**二维平面图形 Logo 标签微插画**（无手脚拟人四肢），通过双孔眼神变化、胶囊微倾角度与右上声调短撇的色彩/状态反馈，服务于产品界面内的空状态、思考加载、CI/门禁通过、温和异常提示等场景，不破坏专业工具界面的秩序，且不替代关键状态文字。
- **对外品牌形象与表情包（`brand/ip-and-stickers/`）**：
  - 采用更具饱满体积感与亲和力的**直立立体胶囊人偶 IP**（温润哑光深梅黑胶囊身体、灵动双眼、小短手与小短腿动态体态、右上悬浮声调天线，气质「聪明、淡定、略带机灵感、不幼态」），用于对外品牌内容传播、社媒互动与 8–12 款社交动态表情包；3D/软胶质感表现不强求以纯 SVG 交付。

## 四、既有散落资产归档与线上同步映射表

以下清单记录了 `brand/` 各场景资产与 `apps/docsite/public/` 运行时文件的同步状态：

| 应用场景         | `brand/` 统一归档路径                                                                                       | `apps/docsite/public/` 线上对应路径                                                           | 当前状态与后续动作                                                                                      |
| ---------------- | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| 图形 Logo 母版   | `brand/logos/source/miyoo-mark.svg`、`brand/logos/masters/miyoo-mark-{layered,plum,reverse,mono-black}.svg` | `miyoo-mark.svg`、`brand-icon.svg`、`favicon.svg`                                             | **已验收定稿并同步线上**（3 层语义拆分，轮廓像素偏差 `0/255`，`favicon.svg` 支持明暗自适应）            |
| 中文横排组合标   | `brand/logos/lockups-horizontal/lockup-zh-horizontal-*.svg`（旧版存档于 `baseline/`）                       | `miyoo-lockup-zh.svg`                                                                         | **已验收定稿并同步线上**（C1 雕版骨力人文体、零交叉单轮廓、`0.67H` + `cy=132.5` 上提）                  |
| 英文横排组合标   | `brand/logos/lockups-horizontal/lockup-en-horizontal-accented-*.svg`（旧版存档于 `baseline/`）              | `miyoo-lockup-en.svg`                                                                         | **已验收定稿并同步线上**（`图形 + MiYoó`，尾 `o` `-44.6°` 声标与图形同构、`M→i` 加宽、`cy=132.5` 上提） |
| 容器图标套件     | `brand/logos/containers/{app-icon,avatar,favicon}/*`（旧版存档于 `brand/logos/baseline/`）                  | `icon-512.png`、`icon-192.png`、`apple-touch-icon.png`、`favicon.ico`、`manifest.webmanifest` | **已验收定稿并同步线上**（统一采用 `+7%` 整体光学上提，消除视觉下坠）                                   |
| 社交分享图       | `brand/posters-and-social/opengraph/miyoo-social-{zh,en}.png`（旧版存档于 `baseline/`）                     | `miyoo-social.png`                                                                            | **已验收定稿并同步线上**（`1200×630` 新版 C1 字标 + Iris Balanced + 真 3D 角色）                        |
| 官方渠道二维码   | `brand/posters-and-social/assets/miyoo-wechat-qr.jpg`                                                       | `images/miyoo-wechat-qr.jpg`                                                                  | **正式渠道素材**（供页脚弹窗与传播海报复用，`site-footer.spec.ts` 校验依赖）                            |
| 对外胶囊 IP 参考 | `brand/ip-and-stickers/references/capsule-mascot-concept-ref.jpg`                                           | 暂无（后续新增至 `/brand` 资源页）                                                            | **已确认方向参考**（供对外立体胶囊人偶设定与动态表情包深化使用）                                        |

## 五、验收准则与维护边界

1. **视觉验收优先**：每次资产落地须检查第一眼识别度、品牌基因关联、几何/曲线品质、`16/24/32/64px` 小尺寸可用性及家族协调度；视觉审查不替代正式商标权利核查，不未经检索宣称全球唯一或可注册。
2. **代码与资产边界**：`packages/miyoo-design/` 专注维护设计系统主题、组件与模板源码；`brand/` 管理品牌视觉母版与规范；未通过用户明确验收的探索草图或中间生成物，一律不得直接写入 `apps/docsite/public/` 冒充正式发布资产。
