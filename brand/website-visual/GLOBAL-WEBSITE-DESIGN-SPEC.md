# MiYoo 全线产品官网全局设计规范（Global Website Design Spec）

> 适用范围：`miyoox.com`（`apps/miyoox-home`）、`design.miyoox.com`（`apps/docsite`）、`canvas.miyoox.com`（`miyoo-canvas/apps/site`）以及后续所有新产品线官网（米由相册、米由妙记、米由工具箱等）
> 唯一真源：`packages/miyoo-design/design-truth.json` · 通用组件入口：`@zhoujieh/miyoo-design/site` + `@zhoujieh/miyoo-design/site.css` · 动态图标入口：`@zhoujieh/miyoo-design/icons`

## 1. 色彩配比与克制原则（96%+ 中性基底 / ≤2% 鸢尾紫聚焦）

- **96%+ 黑白灰中性基底**：浅色以纯白/纸白与中性细线（`1px` Hairline）为主；深色以深墨黑与低对比细线为主，容器嵌套 ≤ 1 层，尽量不用投影
- **鸢尾紫聚焦强调（≤2% 面积）**：仅用于主按钮、焦点环、当前激活指示器、声调短撇与关键状态点，禁止大面积铺底或手写近似色
  - 浅色主强调色：`#764FD1`（Iris 500，文字强调/链接用 `#522E9E`）
  - 暗色主强调色：`#B091E2`（Iris 300）
- **禁止未声明绿徽章**：营销标签、版本胶囊、Beta 标记统一使用中性/软紫变体，禁止在未声明语义的情况下使用绿色 `#22c55e` / `#10b981` / `--color-success-*`

## 2. 字阶与数字字体规范

- **标题与正文**：`'Plus Jakarta Sans', 'Inter', 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', -apple-system, BlinkMacSystemFont, sans-serif`
- **代码、命令、版本号与数据指标**：`'Google Sans Code', 'JetBrains Mono', 'SF Mono', Menlo, Consolas, monospace`，数字统一启用 `font-variant-numeric: tabular-nums`
- **字阶建议**：Hero H1 `clamp(2.25rem, 5.2vw, 4.25rem)` / H2 `clamp(1.5rem, 3vw, 2.5rem)` / 正文 `15px–16px` / 辅助与页脚 `12px–13px`

## 3. 通透毛玻璃悬浮顶栏（`SiteGlassHeader`）

对齐 `miyoox.com` 视觉基准，严禁实色僵硬横条：

- 外层容器禁止设置 `isolation: isolate` 或 `will-change: transform/opacity`（避免生成 Backdrop Root 阻断背景采样）
- 羽化毛玻璃伪元素 `::before` 向下延伸 `24px`：
  - `backdrop-filter: blur(22px) saturate(180%)`（同步提供 `-webkit-` 前缀）
  - 渐变透明遮罩 `mask-image: linear-gradient(to bottom, #000 0%, #000 58%, rgba(0, 0, 0, 0.58) 76%, rgba(0, 0, 0, 0.16) 90%, transparent 100%)`
- 桌面端展示单行导航与工具按钮（语言切换 / 明暗主题切换）；窄屏（`<= 768px`）自动收敛为汉堡菜单 + 动态展开抽屉

## 4. 统一页脚与双备案安全区红线（`SiteFooter`）

- 矩阵链接采用响应式网格，桌面多列对齐、窄屏自动折列
- 中国大陆上线站点页脚必须完整保留双备案与警徽图标：
  - ICP 备案：`湘ICP备2026024787号-2`（链接至 `https://beian.miit.gov.cn/`）
  - 公安网安备：`湘公网安备43072602000277号` + `mps-beian.png`（链接至 `https://beian.mps.gov.cn/#/query/webSearch?code=43072602000277`）
- 底部强制预留 iOS 安全区：`padding-bottom: calc(28px + env(safe-area-inset-bottom, 0px))`

## 5. 文案与品牌声标红线

- **全站中文文案段末禁中文句号**：任何按钮、标题、副标题、提示语、单句/段末严禁出现中文句号「。」（句子中间允许使用）
- **单声标原则（`MiYoó` vs `MiYoo`）**：
  - 图形符号（Mark）`oó` 携带唯一声调短撇；英文横排 Lockup 字标保持纯净 `MiYoo`
  - 严禁出现双声标资产 `lockup-en-*-accented*`，严禁在根 `miyoo-lockup-en.svg` 内保留 `id="accent-acute"`
  - 中英文界面独立切换各自语言 Lockup，不混排叠放

## 6. 动态微动效图标体系（`@zhoujieh/miyoo-design/icons`）

- 全站图标尽可能使用动态微动效（主题日月形变、语言切换、外链箭头微斜移、复制→打勾形变、菜单汉堡↔叉号、播放↔暂停、终端光标、状态圆点脉动），除非确实无交互/无状态变化必要
- 所有动效统一遵循 `prefers-reduced-motion: reduce` 自动降级（`useReducedMotion()` → `duration: 0` 或静态纯透明度过渡）

## 7. 通用更新日志规范（`SiteChangelogView`）

- 各产品线官网直接读取本仓根 `CHANGELOG.md`（Keep a Changelog 标准 `## [x.y.z] - YYYY-MM-DD` / `### Added` 等分段）
- 通过 `parseChangelogMarkdown()` 解析为结构化时间线渲染
- 发版门禁调用 `checkSiteChangelogSync({ pkgVersion, changelogMarkdown, siteVersion })` 校验站点展示版本、根 `package.json` 与 `CHANGELOG.md` 首条版本严格一致

## 8. 移动端响应式与防溢出规范

- **标准断点**：`375px`（小屏基准）、`390px`（主流移动端）、`768px`（平板）、`1024px`（窄桌面）、`1280px`（桌面基准）
- **网格防撑爆**：所有 CSS Grid 列定义强制使用 `minmax(0, 1fr)`，严禁裸写 `1fr` 导致内部长文本/代码撑破视口
- **弹性子项收缩**：Flex/Grid 子项默认允许 `min-width: 0`
- **长命令与代码块（`SiteCommandBox`）**：必须设置 `max-width: 100%; min-width: 0; overflow-x: auto;`，避免安装命令在 375px/390px 下触发页面级横向滚动
- **跨站自动验收**：使用 `scripts/verify-site-responsive.mjs` 在 `375px / 390px / 768px / 1280px` 断言 `scrollWidth <= clientWidth`、主标题与主 CTA 无右缘裁切、0 `console.error` 与 0 `pageerror`

## 9. 跨仓品牌真源门禁

消费 `@zhoujieh/miyoo-design` 的所有产品仓可直接执行随包命令 `npx miyoo-brand-check`（或调用 `@zhoujieh/miyoo-design/brand-check`），一次覆盖：

1. 禁用旧资产（`*.v0.svg/ico/png/webp`）与 `design-truth.json` SHA-256 哈希核验
2. 品牌主色防手写漂移（拦截偏离 `#764FD1` / `#B091E2` / `#522E9E` 的近似紫色硬编码）
3. 单声标 `MiYoó` vs `MiYoo` 规则
4. 全站中文文案段末禁中文句号
5. 禁未声明绿徽章
