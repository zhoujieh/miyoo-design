// Copyright (c) MiYoo.

import {
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

export interface SegmentedOption {
  value: string;
  label: string;
  icon?: ReactNode;
}

export type SegmentedShape = 'rounded' | 'pill';

export interface SegmentedProps {
  label: string;
  options: ReadonlyArray<SegmentedOption>;
  value: string;
  onChange: (value: string) => void;
  isDisabled?: boolean;
  layout?: string;
  shape?: SegmentedShape;
  className?: string;
  renderIcon?: (icon: ReactNode, option: SegmentedOption) => ReactNode;
}

const joinClasses = (base: string, extra?: string) =>
  extra ? `${base} ${extra}` : base;

/** Compact radiogroup segmented switch with CSS-variable thumb tracking and arrow-key navigation. */
export function Segmented({
  label,
  options,
  value,
  onChange,
  isDisabled,
  layout,
  shape = 'rounded',
  className,
  renderIcon,
}: SegmentedProps) {
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.findIndex(option => option.value === value);

  useLayoutEffect(() => {
    const container = ref.current;
    if (!container) {
      return;
    }
    const syncThumb = () => {
      const buttons = container.querySelectorAll<HTMLButtonElement>(
        'button[role="radio"]',
      );
      const active = selected >= 0 ? buttons[selected] : null;
      if (!active || active.offsetWidth <= 0) {
        container.style.removeProperty('--segment-thumb-offset');
        container.style.removeProperty('--segment-thumb-width');
        return;
      }
      const computed = getComputedStyle(container);
      const padStart =
        parseFloat(
          computed.paddingInlineStart || computed.paddingLeft || '0',
        ) || 0;
      container.style.setProperty(
        '--segment-thumb-offset',
        `${active.offsetLeft - padStart}px`,
      );
      container.style.setProperty(
        '--segment-thumb-width',
        `${active.offsetWidth}px`,
      );
    };
    syncThumb();
    if (typeof ResizeObserver === 'undefined') {
      return;
    }
    const observer = new ResizeObserver(syncThumb);
    observer.observe(container);
    for (const button of container.querySelectorAll('button[role="radio"]')) {
      observer.observe(button);
    }
    return () => observer.disconnect();
  }, [selected, options]);

  const select = (index: number) => {
    onChange(options[index].value);
    ref.current?.querySelectorAll('button')[index]?.focus();
  };

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const container = ref.current;
    if (!container) {
      return;
    }
    const index = [...container.querySelectorAll('button')].indexOf(
      event.target as HTMLButtonElement,
    );
    const length = options.length;
    const next = {
      ArrowLeft: (index + length - 1) % length,
      ArrowRight: (index + 1) % length,
      ArrowUp: (index + length - 1) % length,
      ArrowDown: (index + 1) % length,
      Home: 0,
      End: length - 1,
    }[event.key];
    if (index < 0 || next === undefined || isDisabled) {
      return;
    }
    event.preventDefault();
    select(next);
  }

  const style: CSSProperties & {
    '--segment-count': number;
    '--segment-selected': number;
  } = {
    '--segment-count': options.length,
    '--segment-selected': selected,
  };

  return (
    <div
      ref={ref}
      className={joinClasses('ui-segmented', className)}
      role="radiogroup"
      aria-label={label}
      data-layout={layout}
      data-shape={shape}
      style={style}
      onKeyDown={onKeyDown}>
      <span
        className="ui-segment-thumb"
        aria-hidden="true"
        hidden={selected < 0}
      />
      {options.map((item, index) => {
        const {value: option, label: optionLabel, icon} = item;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={selected === index}
            aria-label={optionLabel}
            data-value={option}
            disabled={isDisabled}
            tabIndex={
              selected === index || (selected === -1 && index === 0) ? 0 : -1
            }
            onClick={() => onChange(option)}>
            {icon ? (renderIcon ? renderIcon(icon, item) : icon) : optionLabel}
          </button>
        );
      })}
    </div>
  );
}
