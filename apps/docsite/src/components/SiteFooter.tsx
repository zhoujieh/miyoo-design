// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {BrandWordmark} from './BrandMark';

import * as stylex from '@stylexjs/stylex';
import Image from 'next/image';
import {HoverCard} from '@astryxdesign/core/HoverCard';
import {Text} from '@astryxdesign/core/Text';
import {Link} from '@astryxdesign/core/Link';
import {Button} from '@astryxdesign/core/Button';
import {HStack, VStack} from '@astryxdesign/core/Layout';
import {Grid, GridSpan} from '@astryxdesign/core/Grid';
import {Divider} from '@astryxdesign/core/Divider';
import {Section} from '@astryxdesign/core/Section';
import {useLocale} from './LocaleProvider';
import {getBrandCopy} from '../lib/miyooBrand';
import {GitHubLogo, XLogo, WeChatLogo, XiaohongshuLogo} from './logos';

const MOBILE = '@media (max-width: 768px)';
const MIIT_BEIAN_URL = 'https://beian.miit.gov.cn/';
const ICP_NUMBER = '湘ICP备2026024787号-2';
const MPS_CODE = '43072602000277';
const MPS_NUMBER = `湘公网安备${MPS_CODE}号`;
const MPS_BEIAN_URL = `${'https://beian.mps.gov.cn/'}#/query/webSearch?code=${MPS_CODE}`;

const styles = stylex.create({
  filingInline: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 5,
  },
  filingBadge: {
    width: 14,
    height: 15,
    display: 'block',
    flexShrink: 0,
  },
  siteFooter: {
    // Match the section rhythm above (responsive); fall back off the home page.
    paddingTop:
      'var(--astryx-marketing-section-gap, calc(var(--spacing-12) * 2))',
  },
  astryxLogo: {
    height: 18,
    width: 'auto',
    display: 'block',
    color: 'var(--color-icon-secondary)',
  },
  qrCode: {
    display: 'block',
    width: 'min(258px, calc(100vw - var(--spacing-12)))',
    maxWidth: '100%',
    height: 'auto',
  },
  socialIcon: {
    width: 16,
    height: 16,
    display: 'block',
  },
  metaOpenSourceLogo: {
    height: 14,
    width: 'auto',
    display: 'block',
    color: 'var(--color-icon-secondary)',
  },
  // Keeps the wrapped link list to a readable measure once it stacks; on
  // desktop the links sit in their own grid column and must not be clamped.
  mobileFooterLinks: {
    maxWidth: {default: 'none', [MOBILE]: 320},
  },
  // The footer is one markup at every width — the layout swaps in CSS, not in
  // JS. It used to branch on `useAppShellMobile().isMobile`, which is a
  // `useMediaQuery` whose server snapshot is always `false`: the prerendered
  // HTML therefore carried the DESKTOP grid at every width, so on a phone the
  // wordmark, the link list and the social buttons all painted on top of each
  // other in ~80px columns until hydration replaced them. A media query has
  // the right answer on the very first paint.
  //
  // Every override below RESTATES its desktop value in `default` rather than
  // leaving it `null`. `xstyle` merges after the component's own styles and a
  // `null` there *unsets* the property, so `{default: null, …}` would strip
  // VStack's gap and Grid's `display: grid` at desktop width.
  stack: {
    // VStack gap={4}
    gap: {default: 'var(--spacing-4)', [MOBILE]: 'var(--spacing-6)'},
  },
  // `grid-template-columns` (from Grid) and `grid-column` (from GridSpan) are
  // inert under `display: flex`, and `flex-direction` is inert under
  // `display: grid`, so switching `display` alone turns the row into a
  // centered column.
  row: {
    display: {default: 'grid', [MOBILE]: 'flex'},
    flexDirection: 'column',
    alignItems: 'center',
  },
  navRow: {
    gap: {default: 'normal', [MOBILE]: 'var(--spacing-6)'},
  },
  legalRow: {
    gap: {default: 'normal', [MOBILE]: 'var(--spacing-2)'},
  },
  legalLinksRow: {
    justifyContent: {default: 'flex-start', [MOBILE]: 'center'},
  },
  navLinks: {
    // HStack gap={4}
    gap: {default: 'var(--spacing-4)', [MOBILE]: 'var(--spacing-3)'},
  },
  copyright: {
    // Text justify="end"
    textAlign: {default: 'end', [MOBILE]: 'center'},
  },
  social: {
    // Must stay `nowrap` on desktop: the social buttons sit in a `1fr` grid
    // track, and a track only grows past its share to fit its MIN-CONTENT — a
    // wrappable row has a one-icon min-content, so the track would stay at
    // 1/5 of the row and the icons would wrap onto a second line.
    flexWrap: {default: 'nowrap', [MOBILE]: 'wrap'},
  },
});

const FOOTER_LINKS: ReadonlyArray<{
  label: string;
  href: string;
  as?: 'a';
  external?: boolean;
}> = [
  {label: 'Docs', href: '/docs/getting-started'},
  {label: 'Components', href: '/components'},
  {label: 'Templates', href: '/templates'},
  {label: 'Themes', href: '/themes'},
  {label: 'Playground', href: '/playground'},
  {
    label: 'Brand',
    href: 'https://miyoox.com/brand',
    as: 'a',
    external: true,
  },
  // These are separately built static apps under public/, not Next routes.
  // Force a document navigation so the app router doesn't prefetch an RSC
  // payload for paths that only serve static HTML.
  {label: 'Storybook', href: '/storybook/', as: 'a'},
  {label: 'Sandbox', href: '/sandbox/', as: 'a'},
];

const SOCIAL_LINKS = [
  {label: 'GitHub', href: 'https://github.com/zhoujieh', Icon: GitHubLogo},
  {label: 'X', href: 'https://x.com/Nickolas_Jee', Icon: XLogo},
  {
    label: '小红书',
    href: 'https://xhslink.cn/o/AVqwQrfswZL',
    Icon: XiaohongshuLogo,
  },
] as const;

function NavLinks() {
  const {t} = useLocale();
  return (
    <>
      {FOOTER_LINKS.map(item => (
        <Link
          key={item.label}
          href={item.href}
          as={item.as}
          target={item.external ? '_blank' : undefined}
          rel={item.external ? 'noopener noreferrer' : undefined}
          type="supporting"
          color="secondary"
          isStandalone>
          {t(item.label)}
        </Link>
      ))}
    </>
  );
}

function WeChatButton() {
  const {t} = useLocale();
  return (
    <HoverCard
      label={t('WeChat official account')}
      touchTrigger="tap"
      focusTrigger="always"
      content={
        <VStack gap={2}>
          <Text type="supporting" weight="bold">
            {t('WeChat official account')}
          </Text>
          <Image
            src="/images/miyoo-wechat-qr.jpg"
            alt={t('WeChat account QR code')}
            width={430}
            height={430}
            unoptimized
            {...stylex.props(styles.qrCode)}
          />
          <Text type="supporting" color="secondary">
            {t('Scan in WeChat to follow the account')}
          </Text>
        </VStack>
      }>
      <Button
        label={t('WeChat official account')}
        variant="secondary"
        isIconOnly
        icon={
          <WeChatLogo aria-hidden="true" {...stylex.props(styles.socialIcon)} />
        }
      />
    </HoverCard>
  );
}

function SocialButtons() {
  return (
    <>
      {SOCIAL_LINKS.slice(0, 2).map(social => (
        <SocialLink key={social.label} {...social} />
      ))}
      <WeChatButton />
      <SocialLink {...SOCIAL_LINKS[2]} />
    </>
  );
}

function SocialLink({label, href, Icon}: (typeof SOCIAL_LINKS)[number]) {
  return (
    <Button
      label={label}
      tooltip={label}
      variant="secondary"
      isIconOnly
      icon={<Icon aria-hidden="true" {...stylex.props(styles.socialIcon)} />}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    />
  );
}

function LegalLinks() {
  const {locale} = useLocale();
  return (
    <>
      <Link href="/legal" type="supporting" color="secondary" isStandalone>
        {getBrandCopy(locale).legalNav}
      </Link>
      <Link
        as="a"
        href={MIIT_BEIAN_URL}
        target="_blank"
        rel="noopener noreferrer"
        type="supporting"
        color="secondary"
        isStandalone>
        {ICP_NUMBER}
      </Link>
      <Link
        as="a"
        href={MPS_BEIAN_URL}
        target="_blank"
        rel="noreferrer"
        type="supporting"
        color="secondary"
        isStandalone>
        <span {...stylex.props(styles.filingInline)}>
          <Image
            src="/images/mps-beian.png"
            alt=""
            width={14}
            height={15}
            unoptimized
            aria-hidden="true"
            {...stylex.props(styles.filingBadge)}
          />
          <span>{MPS_NUMBER}</span>
        </span>
      </Link>
    </>
  );
}

export function SiteFooter({year}: {year: number}) {
  const {locale, t} = useLocale();
  const brandName = getBrandCopy(locale).siteName;
  // The regex compliance check requires the year to immediately follow the
  // copyright mark — `©{year}`, no separating space. See PR description.
  const copyright = `©${year} ${brandName}`;

  const brandLink = (
    <Link href="/" label={brandName}>
      <Text weight="bold">
        <BrandWordmark locale={locale} />
      </Text>
    </Link>
  );

  return (
    <Section role="contentinfo" padding={6} xstyle={styles.siteFooter}>
      <VStack gap={4} xstyle={styles.stack}>
        <Grid columns={5} align="center" xstyle={[styles.row, styles.navRow]}>
          {brandLink}
          <GridSpan columns={3}>
            <HStack
              gap={4}
              wrap="wrap"
              align="center"
              hAlign="center"
              xstyle={[styles.navLinks, styles.mobileFooterLinks]}>
              <NavLinks />
            </HStack>
          </GridSpan>
          <nav aria-label={t('MiYoo social channels')}>
            <HStack gap={2} align="center" justify="end" xstyle={styles.social}>
              <SocialButtons />
            </HStack>
          </nav>
        </Grid>

        <Divider />

        <Grid columns={2} align="center" xstyle={[styles.row, styles.legalRow]}>
          <HStack
            gap={4}
            wrap="wrap"
            align="center"
            width="100%"
            xstyle={styles.legalLinksRow}>
            <LegalLinks />
          </HStack>
          <Text
            type="supporting"
            color="secondary"
            justify="end"
            xstyle={styles.copyright}>
            {copyright}
          </Text>
        </Grid>
      </VStack>
    </Section>
  );
}
