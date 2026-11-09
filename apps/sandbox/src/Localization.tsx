// Copyright (c) MiYoo.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {PreviewLocaleProvider} from '../../docsite/src/components/PreviewLocaleProvider';
import {useLocalizedPreview} from '../../docsite/src/components/LocalizedPreview';
import {useLocale} from '../../docsite/src/components/LocaleContext';
export {useLocale as useSandboxLocale} from '../../docsite/src/components/LocaleContext';

const PageReadyContext = createContext(() => {});

/** Runs inside the page's Suspense boundary, after its server markup hydrates. */
export function SandboxPageReady() {
  const onReady = useContext(PageReadyContext);
  useEffect(onReady, [onReady]);
  return null;
}

function TranslatedRoot({
  children,
  ready,
}: {
  children: ReactNode;
  ready: boolean;
}) {
  const localize = useLocalizedPreview<HTMLElement>();
  const {t} = useLocale();
  useEffect(
    () => (ready ? localize(document.getElementById('root')) : undefined),
    [localize, ready],
  );
  useEffect(() => {
    if (ready) {
      document.title = t('Astryx Sandbox');
    }
  }, [t, ready]);
  return <>{children}</>;
}

export function SandboxLocalization({
  children,
  waitForPage = false,
}: {
  children: ReactNode;
  waitForPage?: boolean;
}) {
  const [ready, setReady] = useState(!waitForPage);
  const onReady = useCallback(() => setReady(true), []);
  return (
    <PageReadyContext value={onReady}>
      <PreviewLocaleProvider ready={ready}>
        <TranslatedRoot ready={ready}>{children}</TranslatedRoot>
      </PreviewLocaleProvider>
    </PageReadyContext>
  );
}
