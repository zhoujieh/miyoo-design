// Copyright (c) MiYoo.

import type {ElementType, HTMLAttributes, ReactNode, Ref} from 'react';
import {PanelBody} from './PanelBody.js';

export interface PanelShellProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  className?: string;
  header?: ReactNode;
  bodyClassName?: string;
  children?: ReactNode;
  ref?: Ref<HTMLElement>;
}

const joinClasses = (base: string, extra?: string) =>
  extra ? `${base} ${extra}` : base;

/** Workbench panel container pairing a header slot with a scrollable PanelBody. */
export function PanelShell({
  as: Element = 'section',
  className,
  header,
  bodyClassName,
  children,
  ...props
}: PanelShellProps) {
  return (
    <Element
      className={joinClasses('ui-panel', className)}
      data-design-panel=""
      {...props}>
      {header}
      <PanelBody className={bodyClassName}>{children}</PanelBody>
    </Element>
  );
}
