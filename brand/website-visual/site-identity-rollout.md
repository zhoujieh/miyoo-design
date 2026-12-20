# MiYoo Design · 官网品牌视觉重构与国际化交付规范

本文档由原 `docs/brand/site-identity-rollout.md` 合并升级至 `brand/website-visual/`，衔接 [品牌主规范](../README.md)，约束 `apps/docsite/` 显示层品牌表达、国际化边界与去 Meta/Astryx 视觉重构范围（不改写底层 `@astryxdesign/*` 组件 API）。

## 一、品牌身份与双语展示规则

1. **站点与品牌命名区分**
   - 中文网站展示名称：**米由设计**；英文网站展示名称：**MiYoo Design**。
   - 独立工作室品牌英文名称为 **MiYoo**（视觉字标为 **`MiYóo`**），与设计系统展示名称按场景区分使用。
   - 中文与英文界面分别展示各自语言版本的品牌名称与图文组合标（`.miyoo-brand-lockup-zh` / `.miyoo-brand-lockup-en`），不将中英文并排或叠排锁定为同一套字标。
2. **独立品牌叙事边界**
   - 网站界面只展示与宣传 MiYoo 自有的主题（`miyoo`、`canvas`）、组件实践、页面模板与设计方法论。
   - 对外界面不使用「基于 Astryx」等附属宣传标语，不借用 Meta / Astryx 的团队经历、应用数量或社区成果。
3. **双语品牌文案源（`apps/docsite/src/lib/miyooBrand.ts`）**
   - 品牌核心文案统一在 `src/lib/miyooBrand.ts` 中同步维护 `zh-CN` 与 `en` 两套完整表达。
   - 汉化任务不得套用「英文专有名词原样保留」规则覆盖「米由设计 / MiYoo Design」品牌名称。

## 二、上游资料与技术真实性边界

1. **上游历史内容剔除范围**
   - 原 Astryx 的历史博客、品牌宣传文章、原社区推广链接和原发布历史，**一律不进入 MiYoo 的导航栏目、搜索索引、站点地图、RSS 或汉化覆盖率统计**。
   - 不得为了凑齐字面「全站汉化」去翻译不属于 MiYoo 的上游历史宣传内容。
2. **技术接口与许可证归属保持真实**
   - 代码示例中的 `@astryxdesign/*` 包名、CLI 命令、TypeScript 导入路径与真实文件结构保持原样，严禁臆造重命名。
   - 上游 `MIT LICENSE`（`LICENSE.astryx`）、`UPSTREAM.md`、`MIYOO-NOTICE.md` 完整保留；必要的第三方许可与技术来源统一集中在 `/legal`（版权与第三方许可页）如实说明，不作为首页或页脚营销口号。

## 三、现存散落上游视觉残留清单（待 Milestone 2 替换）

经仓库审计，`apps/docsite/` 内仍存在以下上游 Meta Astryx 视觉残留与待清理项，统一纳入 **Milestone 2：`Website Visual Refactor v1.0`** 逐项替换：

1. **网站壳层默认主题（`apps/docsite/src/astryxTheme.ts` & `src/constants.ts`）**
   - 当前仍使用上游 `#F8F4ED` 底色、`#225BFF`（`BRAND_BLUE`）电光蓝、`Figtree` 字体与 `32px` 大胶囊圆角，需切换为米由母品牌视觉语言（梅墨黑 `#302833`、暖米宣纸白 `#F7F3EE`、烟紫品牌强调色与克制几何圆角层级）。
   - `src/constants.ts` 中残留的 `DISCORD_URL`、`FACEBOOK_URL`、`INSTAGRAM_URL`、`THREADS_URL`、`X_URL`（均指向 `astryxdesign`）需清理或收敛为米由真实官方渠道（GitHub `zhoujieh/miyoo-design` 与官方微信二维码）。
   - `src/lib/miyooBrand.ts` 顶部过时注释（`"The independent brand's visual mark is not yet approved"`）需随正式字标上线同步更新。
2. **静态宣传配图残留（`apps/docsite/public/`）**
   - 上游品牌宣传图：`feature-brand.png`（含上游 `"Brown / BUTTER"` 华夫饼视觉）、`images/Astryx-Banner.png`、`hero-bg.png`。
   - 上游六主题轮播预览图：`theme-butter-preview.png`、`theme-gothic-preview.png`、`theme-matcha-preview.png`、`theme-neutral-preview.png`、`theme-stone-preview.png`、`theme-y2k-preview.png` 及 `images/theme-*-picker*.png`、`images/{butter,gothic,matcha,stone,y2k}/`。
   - 首页发现与功能配图：`discover-card-1..4.png`（及 `landing/discover-card-1..4.webp`）、`feature-bug.png`、`feature-cli.png`、`feature-components.png`、`feature-docs.png`、`feature-measured-and-tested.png`、`feature-templates.png`、`Foundations*.png`、`Libraries*.png`。
3. **新增品牌资源中心页（`/brand`）与丝滑动效架构**
   - 基于 `brand/` 定稿资产上线 `/brand` 在线品牌规范与矢量资源下载中心（标识组合、色板一键复制、对内产品微插画与对外胶囊 IP 展示、正确/错误示例及 SVG/PNG 资源包下载）。
   - 引入克制、跟手的丝滑动效体系（`Motion` + `Lenis`，复杂滚动叙事按需配合 `GSAP ScrollTrigger`），并通过 `AST-094` `check:motion-roles` 与 `prefers-reduced-motion` 无障碍校验。

## 四、网站交付最小验收清单

1. 首页、导航、页脚、Playground、`/brand` 资源页、移动端与 OpenGraph 分享元信息一致呈现 MiYoo 品牌身份与最新定稿视觉资产。
2. 中英文切换时品牌名称、对应语言组合标与文案同步切换，无失效翻译键或旧 Astryx 营销文案残留。
3. 原博客、上游社区外链与上游发布历史不被任何导航入口、搜索、RSS 或站点地图曝光。
4. 组件目录、自有双主题（`miyoo` / `canvas`）、Templates、Playground 与搜索功能完整可用，代码示例真实可运行。
5. `LICENSE`、`LICENSE.astryx`、`UPSTREAM.md`、`MIYOO-NOTICE.md` 完整保留，`/legal` 页面归属说明清晰准确。
6. 部署门禁保持 `git.deploymentEnabled: false`，构建与全套检查通过后仅在明确授权时执行线上发布。
