// Copyright (c) MiYoo.

import {describe, it, expect, vi, afterEach} from 'vitest';
import {
  render,
  screen,
  fireEvent,
  act,
} from '../../../../internal/test-utils/src/index';
import {MotionConfig} from 'motion/react';
import {FloatingPortal} from '../FloatingPortal';
import {HoverPopoverSurface} from '../HoverPopoverSurface';
import {CrispIcon} from '../CrispIcon';
import {Segmented} from '../Segmented';
import {SearchInput} from '../SearchInput';
import {MorphSurface} from '../motion/MorphSurface';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('FloatingPortal', () => {
  it('mounts floating content into document.body by default', () => {
    const {container} = render(
      <div data-testid="clipped-ancestor" style={{overflow: 'hidden'}}>
        <FloatingPortal>
          <div data-testid="portal-content">overlay</div>
        </FloatingPortal>
      </div>,
    );

    const content = screen.getByTestId('portal-content');
    expect(container.contains(content)).toBe(false);
    expect(document.body.contains(content)).toBe(true);
  });

  it('mounts into an explicit container and supports inline disabled mode', () => {
    const customTarget = document.createElement('div');
    customTarget.setAttribute('data-testid', 'custom-target');
    document.body.appendChild(customTarget);

    try {
      const {container, rerender} = render(
        <FloatingPortal container={customTarget}>
          <span data-testid="portal-node">custom</span>
        </FloatingPortal>,
      );
      expect(customTarget.contains(screen.getByTestId('portal-node'))).toBe(
        true,
      );

      rerender(
        <FloatingPortal disabled>
          <span data-testid="portal-node">inline</span>
        </FloatingPortal>,
      );
      expect(container.contains(screen.getByTestId('portal-node'))).toBe(true);
    } finally {
      customTarget.remove();
    }
  });
});

describe('HoverPopoverSurface & useHoverBridge', () => {
  it('keeps panel open when pointer moves from trigger into panel during closeDelay', () => {
    vi.useFakeTimers();

    render(
      <HoverPopoverSurface
        trigger={<button type="button">Trigger</button>}
        closeDelay={150}
        bridgeGap={8}
        data-testid="hover-panel">
        <div>Panel Content</div>
      </HoverPopoverSurface>,
    );

    const trigger = screen.getByRole('button', {name: 'Trigger'});
    fireEvent.mouseEnter(trigger);
    const panel = screen.getByTestId('hover-panel');
    expect(panel).toBeInTheDocument();
    expect(panel.querySelector('[data-hover-bridge]')).not.toBeNull();

    fireEvent.mouseLeave(trigger);
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(screen.getByTestId('hover-panel')).toBeInTheDocument();

    // Entering the panel cancels the pending close timer.
    fireEvent.mouseEnter(panel);
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByTestId('hover-panel')).toBeInTheDocument();

    // Leaving the panel closes after the safety window.
    fireEvent.mouseLeave(panel);
    act(() => {
      vi.advanceTimersByTime(150);
    });
    expect(screen.queryByTestId('hover-panel')).toBeNull();
  });

  it('supports mounting the hover panel through portalContainer', () => {
    const portalRoot = document.createElement('div');
    document.body.appendChild(portalRoot);

    try {
      const {container} = render(
        <HoverPopoverSurface
          defaultOpen
          portalContainer={portalRoot}
          trigger={<button type="button">Open</button>}
          data-testid="portaled-hover-panel">
          <span>Menu</span>
        </HoverPopoverSurface>,
      );

      const panel = screen.getByTestId('portaled-hover-panel');
      expect(container.contains(panel)).toBe(false);
      expect(portalRoot.contains(panel)).toBe(true);
    } finally {
      portalRoot.remove();
    }
  });
});

describe('CrispIcon', () => {
  it('sizes icons with explicit square pixels and prevents transform scale', () => {
    render(
      <CrispIcon
        size={20}
        data-testid="crisp-icon"
        style={{transform: 'scale(1.5)'}}>
        <svg width="100%" height="100%" viewBox="0 0 24 24" />
      </CrispIcon>,
    );

    const icon = screen.getByTestId('crisp-icon');
    expect(icon).toHaveAttribute('data-icon-size', '20');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon.style.width).toBe('20px');
    expect(icon.style.height).toBe('20px');
    expect(icon.style.transform).toBe('none');
    expect(icon.style.getPropertyValue('--miyoo-icon-size')).toBe('20px');
  });

  it('exposes role="img" when aria-label is provided', () => {
    render(
      <CrispIcon size={16} aria-label="Search">
        <svg viewBox="0 0 24 24" />
      </CrispIcon>,
    );
    expect(screen.getByRole('img', {name: 'Search'})).toBeInTheDocument();
  });
});

describe('MorphSurface portalContainer', () => {
  it('renders into portalContainer when provided and stays inline by default', () => {
    const portalRoot = document.createElement('div');
    document.body.appendChild(portalRoot);

    try {
      const {container, rerender} = render(
        <MotionConfig reducedMotion="never">
          <MorphSurface state="compact" data-testid="morph-inline">
            <span>inline</span>
          </MorphSurface>
        </MotionConfig>,
      );
      expect(container.contains(screen.getByTestId('morph-inline'))).toBe(true);

      rerender(
        <MotionConfig reducedMotion="never">
          <MorphSurface
            state="expanded"
            portalContainer={portalRoot}
            data-testid="morph-portaled">
            <span>portaled</span>
          </MorphSurface>
        </MotionConfig>,
      );
      expect(portalRoot.contains(screen.getByTestId('morph-portaled'))).toBe(
        true,
      );
    } finally {
      portalRoot.remove();
    }
  });
});

describe('Segmented shape variants', () => {
  const options = [
    {value: 'grid', label: 'Grid'},
    {value: 'list', label: 'List'},
  ];

  it('defaults to data-shape="rounded" and supports data-shape="pill"', () => {
    const onChange = vi.fn();
    const {rerender} = render(
      <Segmented
        label="View mode"
        options={options}
        value="grid"
        onChange={onChange}
      />,
    );

    const group = screen.getByRole('radiogroup', {name: 'View mode'});
    expect(group).toHaveAttribute('data-shape', 'rounded');

    rerender(
      <Segmented
        label="View mode"
        options={options}
        value="list"
        shape="pill"
        onChange={onChange}
      />,
    );
    expect(group).toHaveAttribute('data-shape', 'pill');
    expect(screen.getByRole('radio', {name: 'List'})).toHaveAttribute(
      'aria-checked',
      'true',
    );
  });
});

describe('SearchInput', () => {
  it('applies ui-input/ui-search-input classes, default clear button, and rounded shape', () => {
    const onChange = vi.fn();
    render(
      <SearchInput
        value="canvas"
        onChange={onChange}
        placeholder="Filter..."
        controlClassName="custom-search"
      />,
    );

    const input = screen.getByRole('searchbox', {name: 'Search'});
    expect(input).toHaveAttribute('data-shape', 'rounded');
    const wrapper = input.closest('.astryx-text-input');
    expect(wrapper).not.toBeNull();
    expect(wrapper).toHaveClass('ui-input', 'ui-search-input', 'custom-search');
    expect(wrapper).not.toHaveClass('ui-search-input-pill');

    const clearBtn = screen.getByRole('button', {name: /clear/i});
    fireEvent.click(clearBtn);
    expect(onChange).toHaveBeenCalledWith('', expect.anything());
  });

  it('supports shape="pill" and custom startIcon', () => {
    render(
      <SearchInput
        label="Find board"
        value=""
        onChange={vi.fn()}
        shape="pill"
        startIcon={<span data-testid="custom-search-icon">*</span>}
      />,
    );

    const input = screen.getByRole('searchbox', {name: 'Find board'});
    expect(input).toHaveAttribute('data-shape', 'pill');
    const wrapper = input.closest('.astryx-text-input');
    expect(wrapper).toHaveClass(
      'ui-input',
      'ui-search-input',
      'ui-search-input-pill',
    );
    expect(screen.getByTestId('custom-search-icon')).toBeInTheDocument();
  });
});
