// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * Adapted from Motion Primitives — AnimatedBackground
 * Source: https://github.com/ibelick/motion-primitives
 * License: MIT
 *
 * MiYoo adaptations:
 * - Zero Tailwind dependency (uses CSS classes & inline positioning).
 * - Preserves child event handlers (onMouseEnter, onMouseLeave, onClick) alongside highlight tracking.
 */

import {AnimatePresence, motion, type Transition} from 'motion/react';
import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactElement,
  type ReactNode,
} from 'react';

interface AnimatedChildProps {
  'data-id': string;
  className?: string;
  children?: ReactNode;
  onMouseEnter?: (event: ReactMouseEvent<HTMLElement>) => void;
  onMouseLeave?: (event: ReactMouseEvent<HTMLElement>) => void;
  onClick?: (event: ReactMouseEvent<HTMLElement>) => void;
  'data-checked'?: string;
}

export interface AnimatedBackgroundProps {
  children:
    ReactElement<AnimatedChildProps>[] | ReactElement<AnimatedChildProps>;
  defaultValue?: string | null;
  value?: string | null;
  onValueChange?: (newActiveId: string | null) => void;
  className?: string;
  transition?: Transition;
  enableHover?: boolean;
}

export function AnimatedBackground({
  children,
  defaultValue = null,
  value,
  onValueChange,
  className = '',
  transition,
  enableHover = false,
}: AnimatedBackgroundProps) {
  const [internalId, setInternalId] = useState<string | null>(defaultValue);
  const uniqueId = useId();
  const activeId = value !== undefined ? value : internalId;

  const handleSetActiveId = (id: string | null) => {
    if (value === undefined) {
      setInternalId(id);
    }
    onValueChange?.(id);
  };

  useEffect(() => {
    if (defaultValue !== undefined && value === undefined) {
      setInternalId(defaultValue);
    }
  }, [defaultValue, value]);

  return (
    <>
      {Children.map(children, (child, index) => {
        if (!isValidElement<AnimatedChildProps>(child)) {
          return child;
        }
        const id = child.props['data-id'];
        const isChecked = activeId === id;

        const interactionProps = enableHover
          ? {
              onMouseEnter: (event: ReactMouseEvent<HTMLElement>) => {
                handleSetActiveId(id);
                child.props.onMouseEnter?.(event);
              },
              onMouseLeave: (event: ReactMouseEvent<HTMLElement>) => {
                handleSetActiveId(null);
                child.props.onMouseLeave?.(event);
              },
            }
          : {
              onClick: (event: ReactMouseEvent<HTMLElement>) => {
                handleSetActiveId(id);
                child.props.onClick?.(event);
              },
            };

        const mergedClassName = child.props.className
          ? `animated-bg-item ${child.props.className}`
          : 'animated-bg-item';

        return cloneElement(
          child,
          {
            key: id ?? index,
            className: mergedClassName,
            'data-checked': isChecked ? 'true' : 'false',
            ...interactionProps,
          },
          <>
            <AnimatePresence initial={false}>
              {isChecked ? (
                <motion.div
                  layoutId={`animated-bg-${uniqueId}`}
                  className={`animated-bg-pill${className ? ` ${className}` : ''}`}
                  transition={transition}
                  initial={{opacity: defaultValue ? 1 : 0}}
                  animate={{opacity: 1}}
                  exit={{opacity: 0}}
                  aria-hidden="true"
                />
              ) : null}
            </AnimatePresence>
            <span className="animated-bg-content">{child.props.children}</span>
          </>,
        );
      })}
    </>
  );
}
