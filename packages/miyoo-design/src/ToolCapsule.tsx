// Copyright (c) MiYoo.

import type {ReactNode} from 'react';

export interface ToolCapsuleGroup {
  id: string;
  label: string;
  actions: ReactNode;
}

export interface ToolCapsuleProps {
  className?: string;
  groups: ReadonlyArray<ToolCapsuleGroup>;
}

const joinClasses = (base: string, extra?: string) =>
  extra ? `${base} ${extra}` : base;

/** Grouped floating toolbar capsule organizing tool actions into labeled ARIA groups. */
export function ToolCapsule({className, groups}: ToolCapsuleProps) {
  return (
    <div className={joinClasses('ui-tool-capsule', className)}>
      {groups.map(({id, label, actions}) => (
        <div key={id} role="group" aria-label={label}>
          {actions}
        </div>
      ))}
    </div>
  );
}
