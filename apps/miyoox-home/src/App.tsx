// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

import * as stylex from '@stylexjs/stylex';
import {AppShell} from '@astryxdesign/core/AppShell';
import {TopNav, TopNavHeading, TopNavItem} from '@astryxdesign/core/TopNav';
import {NavIcon} from '@astryxdesign/core/NavIcon';
import {VStack, HStack} from '@astryxdesign/core/Layout';
import {Grid} from '@astryxdesign/core/Grid';
import {Card} from '@astryxdesign/core/Card';
import {Section} from '@astryxdesign/core/Section';
import {Divider} from '@astryxdesign/core/Divider';
import {Badge} from '@astryxdesign/core/Badge';
import {Heading, Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {Link} from '@astryxdesign/core/Link';
import {Icon} from '@astryxdesign/core/Icon';
import {rtlStyles} from '@astryxdesign/core/utils';
import {
  ArrowRightIcon,
  CodeIcon,
  ExternalLinkIcon,
  GridViewIcon,
  SwatchIcon,
} from '@astryxdesign/template-icons';

const CANVAS_DEMO_URL = 'https://canvas.miyoox.com/miyoo-demo/';
const CANVAS_REPO_URL = 'https://github.com/zhoujieh/miyoo-ux-canvas';
const DESIGN_REPO_URL = 'https://github.com/zhoujieh/miyoo-design';
const MIIT_BEIAN_URL = 'https://beian.miit.gov.cn/';
const ICP_NUMBER = '湘ICP备2026024787号-2';

const EXTERNAL_LINK_PROPS = {
  target: '_blank',
  rel: 'noopener noreferrer',
} as const;

const styles = stylex.create({
  contentMax: {
    maxWidth: 1040,
    marginInline: 'auto',
    width: '100%',
  },
  heroInner: {
    maxWidth: 680,
    marginInline: 'auto',
    paddingBlockStart: 48,
    paddingBlockEnd: 16,
  },
  brandMark: {
    width: 20,
    height: 20,
    display: 'block',
  },
  heroLockup: {
    height: 44,
    width: 'auto',
    maxWidth: '100%',
    display: 'block',
  },
  cardLockup: {
    height: 28,
    width: 'auto',
    maxWidth: '100%',
    display: 'block',
  },
  footer: {
    width: '100%',
    paddingBlockStart: 8,
    paddingBlockEnd: 24,
  },
  footerRow: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
});

export default function App() {
  return (
    <AppShell
      variant="surface"
      contentPadding={6}
      topNav={
        <TopNav
          label="MiYoo 门户导航"
          heading={
            <TopNavHeading
              heading="MiYoo"
              logo={
                <NavIcon
                  icon={
                    <img
                      src="/favicon-adaptive-mark.svg"
                      alt="MiYoo"
                      {...stylex.props(styles.brandMark)}
                    />
                  }
                />
              }
              headingHref="/"
            />
          }
          centerContent={
            <>
              <TopNavItem
                label="画布评审"
                href={CANVAS_DEMO_URL}
                {...EXTERNAL_LINK_PROPS}
              />
              <TopNavItem
                label="设计系统"
                href={DESIGN_REPO_URL}
                {...EXTERNAL_LINK_PROPS}
              />
              <TopNavItem
                label="GitHub"
                href={CANVAS_REPO_URL}
                {...EXTERNAL_LINK_PROPS}
              />
            </>
          }
          endContent={
            <Button
              label="进入评审台"
              variant="primary"
              size="sm"
              href={CANVAS_DEMO_URL}
              {...EXTERNAL_LINK_PROPS}
              endContent={
                <Icon
                  icon={ExternalLinkIcon}
                  size="sm"
                  color="inherit"
                  xstyle={rtlStyles.mirror}
                />
              }
            />
          }
        />
      }>
      <VStack gap={10} xstyle={styles.contentMax}>
        {/* 居中 Hero 区块：复用 centered-hero 模板结构 */}
        <Section variant="transparent" padding={0}>
          <VStack gap={6} hAlign="center" xstyle={styles.heroInner}>
            <img
              src="/miyoo-lockup-zh.v0.svg"
              alt="MiYoo 米由"
              {...stylex.props(styles.heroLockup)}
            />
            <VStack gap={3} hAlign="center">
              <Badge label="Apache-2.0 开源" variant="neutral" />
              <Heading
                level={1}
                type="display-2"
                justify="center"
                textWrap="balance">
                画布协作评审与开源设计系统
              </Heading>
              <Text
                type="body"
                color="secondary"
                justify="center"
                textWrap="balance">
                MiYoo（米由）个人开源项目总门户，以简洁克制的界面语言与本地优先的协作体验，串联原型评审与共享设计资产。
              </Text>
            </VStack>
            <HStack gap={3} wrap="wrap">
              <Button
                label="打开 UX Canvas 评审台"
                variant="primary"
                href={CANVAS_DEMO_URL}
                {...EXTERNAL_LINK_PROPS}
                endContent={
                  <Icon
                    icon={ArrowRightIcon}
                    size="sm"
                    color="inherit"
                    xstyle={rtlStyles.mirror}
                  />
                }
              />
              <Button
                label="查看 GitHub 仓库"
                variant="secondary"
                href={CANVAS_REPO_URL}
                {...EXTERNAL_LINK_PROPS}
                icon={<Icon icon={CodeIcon} size="sm" color="inherit" />}
              />
            </HStack>
          </VStack>
        </Section>

        <Divider />

        {/* 生态入口卡片区：复用 gallery-hero 网格结构 */}
        <Section variant="transparent" padding={0}>
          <VStack gap={5}>
            <VStack gap={1}>
              <Heading level={2}>开源项目生态</Heading>
              <Text type="body" color="secondary">
                全部核心项目按 Apache-2.0 协议开放源码，当前开放以下公开入口。
              </Text>
            </VStack>

            <Grid columns={{minWidth: 280, repeat: 'fit'}} gap={4}>
              <Card variant="default" padding={6}>
                <VStack gap={4}>
                  <HStack gap={2} vAlign="center" hAlign="between">
                    <HStack gap={2} vAlign="center">
                      <Icon icon={GridViewIcon} size="md" color="secondary" />
                      <Heading level={3}>MiYoo UX Canvas</Heading>
                    </HStack>
                    <Badge label="在线体验" variant="success" />
                  </HStack>
                  <Text type="body" color="secondary">
                    面向设计与开发的画布协作评审台，支持多画板并排预览、状态对照与评审流转。
                  </Text>
                  <HStack gap={3} wrap="wrap">
                    <Button
                      label="进入公网评审台"
                      variant="primary"
                      size="sm"
                      href={CANVAS_DEMO_URL}
                      {...EXTERNAL_LINK_PROPS}
                      endContent={
                        <Icon
                          icon={ExternalLinkIcon}
                          size="sm"
                          color="inherit"
                        />
                      }
                    />
                    <Button
                      label="GitHub 源码"
                      variant="secondary"
                      size="sm"
                      href={CANVAS_REPO_URL}
                      {...EXTERNAL_LINK_PROPS}
                    />
                  </HStack>
                </VStack>
              </Card>

              <Card variant="default" padding={6}>
                <VStack gap={4}>
                  <HStack gap={2} vAlign="center" hAlign="between">
                    <HStack gap={2} vAlign="center">
                      <Icon icon={SwatchIcon} size="md" color="secondary" />
                      <Heading level={3}>MiYoo Design</Heading>
                    </HStack>
                    <Badge label="建设中" variant="neutral" />
                  </HStack>
                  <img
                    src="/miyoo-lockup-en.v0.svg"
                    alt="MiYoo Design"
                    {...stylex.props(styles.cardLockup)}
                  />
                  <Text type="body" color="secondary">
                    基于 Astryx 扩展的开源设计系统与主题规范；在线文档站点
                    design.miyoox.com 建设中，当前可通过开源仓库查阅源码与资产。
                  </Text>
                  <HStack gap={3} wrap="wrap">
                    <Button
                      label="开源仓库"
                      variant="secondary"
                      size="sm"
                      href={DESIGN_REPO_URL}
                      {...EXTERNAL_LINK_PROPS}
                      endContent={
                        <Icon
                          icon={ExternalLinkIcon}
                          size="sm"
                          color="inherit"
                        />
                      }
                    />
                  </HStack>
                </VStack>
              </Card>
            </Grid>
          </VStack>
        </Section>

        <Divider />

        {/* 合规页脚 */}
        <footer {...stylex.props(styles.footer)}>
          <div {...stylex.props(styles.footerRow)}>
            <Text type="supporting" color="secondary">
              © 2026 MiYoo（米由） · 基于 Apache-2.0 协议开源
            </Text>
            <HStack gap={4} vAlign="center" wrap="wrap">
              <Link
                href={MIIT_BEIAN_URL}
                target="_blank"
                rel="noopener noreferrer"
                color="secondary"
                size="sm">
                {ICP_NUMBER}
              </Link>
              {/* 公安联网备案号挂接位：待备案核准后填入真实编号与跳转链接 */}
            </HStack>
          </div>
        </footer>
      </VStack>
    </AppShell>
  );
}
