// Copyright (c) MiYoo.

import type {ReactNode, UIEvent} from 'react';

export interface PanelBodyProps {
  className?: string;
  children?: ReactNode;
}

const joinClasses = (base: string, extra?: string) =>
  extra ? `${base} ${extra}` : base;

/** Scrollable panel body that toggles `data-panel-scrolled` on its parent panel container. */
export function PanelBody({className, children}: PanelBodyProps) {
  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    const body = event.currentTarget;
    body.parentElement?.toggleAttribute(
      'data-panel-scrolled',
      body.scrollTop > 0,
    );
  };
  return (
    <div
      className={joinClasses('ui-panel-body', className)}
      data-design-panel-body=""
      onScroll={handleScroll}>
      {children}
    </div>
  );
}
