// Copyright (c) MiYoo.

import {useEffect, useRef, useState} from 'react';
import {CopyCheckIcon, TerminalIcon} from '../icons/Icons.js';

export interface SiteCommandBoxProps {
  /** Shell/install command string to display and copy. */
  command: string;
  /** Prompt prefix shown before command (empty string hides prefix). */
  prefix?: string;
  /** Accessible label for the copy button. */
  copyLabel?: string;
  /** Accessible label after copy succeeds. */
  copiedLabel?: string;
  /** Duration in ms to show the check morph state. */
  resetDelayMs?: number;
  className?: string;
}

/**
 * Overflow-safe terminal command copy box.
 * Uses internal horizontal scrolling (`min-width: 0; overflow-x: auto`) so
 * long package commands never push mobile viewports past 100vw.
 */
export function SiteCommandBox({
  command,
  prefix = '$',
  copyLabel = '复制命令',
  copiedLabel = '已复制',
  resetDelayMs = 1800,
  className,
}: SiteCommandBoxProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(command);
      }
      setCopied(true);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => setCopied(false), resetDelayMs);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className={`miyoo-site-command-box${className ? ` ${className}` : ''}`}
      data-copied={copied}>
      <div className="miyoo-site-command-scroll">
        <code className="miyoo-site-command-code">
          {prefix ? (
            <span className="miyoo-site-command-prefix" aria-hidden="true">
              {prefix === '$' ? <TerminalIcon size={14} /> : prefix}
            </span>
          ) : null}
          <span>{command}</span>
        </code>
      </div>

      <button
        type="button"
        className="miyoo-site-command-copy"
        data-copied={copied}
        aria-label={copied ? copiedLabel : copyLabel}
        title={copied ? copiedLabel : copyLabel}
        onClick={handleCopy}>
        <CopyCheckIcon copied={copied} size={14} />
        <span>{copied ? copiedLabel : copyLabel}</span>
      </button>
    </div>
  );
}
