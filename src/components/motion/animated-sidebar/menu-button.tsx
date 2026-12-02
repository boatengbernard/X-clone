// Adapted from beui.dev. Tailwind classes are replaced with `.asb-btn*` classes
// in index.css, and lucide's chevron with Selah's own.
import { motion } from 'motion/react';
import type { MouseEvent, ReactNode } from 'react';
import { cn } from '../../../lib/cn';
import { SPRING_LAYOUT, SPRING_PRESS } from '../../../lib/ease';
import { ChevronRightIcon } from '../../Icons';
import { useAnimatedSidebar, useAnimatedSidebarPanel } from './context';
import { LABEL_ENTER_TRANSITION, LABEL_EXIT_TRANSITION, REDUCED_TRANSITION } from './motion';

export interface AnimatedSidebarMenuButtonProps {
  children: ReactNode;
  /** Icon shown before the label; stays visible in the collapsed rail. */
  icon?: ReactNode;
  /** Trailing content such as a count, hidden while collapsed. */
  badge?: ReactNode;
  /** Renders a link to this URL instead of a button. */
  href?: string;
  /** Marks the current page and moves the shared highlight here. Default: false */
  isActive?: boolean;
  /** Expanded state of a submenu this button toggles; also shows a chevron. */
  ariaExpanded?: boolean;
  /** Disables the item. Default: false */
  disabled?: boolean;
  /** Close the mobile drawer on select. Defaults to true unless `ariaExpanded` is set. */
  closeOnSelect?: boolean;
  /** Link target, used with `href`. */
  target?: '_blank' | '_self' | '_parent' | '_top';
  /** Link rel, used with `href`. Defaults to "noreferrer noopener" for `_blank`. */
  rel?: string;
  /** Called when the item is clicked. */
  onSelect?: () => void;
  /** Accessible name when the visible label isn't plain text. */
  label?: string;
  /** Classes added to the button or link element. */
  className?: string;
}

export function AnimatedSidebarMenuButton({
  children,
  icon,
  badge,
  href,
  isActive = false,
  ariaExpanded,
  disabled = false,
  closeOnSelect,
  target,
  rel,
  onSelect,
  label,
  className,
}: AnimatedSidebarMenuButtonProps) {
  const context = useAnimatedSidebar();
  const panel = useAnimatedSidebarPanel();
  const textLabel = label ?? (typeof children === 'string' ? children : undefined);

  const select = (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
    if (disabled) {
      event.preventDefault();
      return;
    }
    onSelect?.();
    const shouldCloseOnSelect = closeOnSelect ?? ariaExpanded === undefined;
    if (context.isMobile && shouldCloseOnSelect) context.setOpenMobile(false);
    // A submenu cannot render in the icon rail, so selecting a group from
    // there unfolds the panel that is about to hold it.
    if (ariaExpanded !== undefined && panel.collapsed && !context.isMobile) context.setOpen(true);
  };

  const content = (
    <>
      {isActive ? (
        <motion.span layoutId={context.layoutId} transition={context.reduce ? { duration: 0 } : SPRING_LAYOUT} className="asb-active-bg" />
      ) : null}
      {icon ? (
        <span aria-hidden="true" className="asb-btn-icon">
          {icon}
        </span>
      ) : null}
      <motion.span
        initial={false}
        animate={{ opacity: panel.collapsed ? 0 : 1, x: panel.collapsed ? -4 : 0 }}
        transition={context.reduce ? REDUCED_TRANSITION : panel.collapsed ? LABEL_EXIT_TRANSITION : LABEL_ENTER_TRANSITION}
        aria-hidden={panel.collapsed}
        className={cn('asb-btn-label', panel.collapsed && 'is-collapsed')}
      >
        {children}
      </motion.span>
      {badge && !panel.collapsed ? <span className="asb-btn-badge">{badge}</span> : null}
      {ariaExpanded !== undefined ? (
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{ opacity: panel.collapsed ? 0 : 1, rotate: ariaExpanded ? 90 : 0, x: panel.collapsed ? 4 : 0 }}
          transition={context.reduce ? { duration: 0 } : SPRING_LAYOUT}
          className="asb-btn-chevron"
        >
          <ChevronRightIcon />
        </motion.span>
      ) : null}
    </>
  );

  const interactiveClassName = cn('asb-btn', isActive && 'is-active', disabled && 'is-disabled', className);

  return href ? (
    <motion.a
      href={href}
      target={target}
      rel={rel ?? (target === '_blank' ? 'noreferrer noopener' : undefined)}
      aria-current={isActive ? 'page' : undefined}
      aria-expanded={ariaExpanded}
      aria-disabled={disabled || undefined}
      aria-label={panel.collapsed || label ? textLabel : undefined}
      title={panel.collapsed ? textLabel : undefined}
      tabIndex={disabled ? -1 : undefined}
      onClick={select}
      whileTap={context.reduce || disabled ? undefined : { scale: 0.98 }}
      transition={SPRING_PRESS}
      className={interactiveClassName}
    >
      {content}
    </motion.a>
  ) : (
    <motion.button
      type="button"
      disabled={disabled}
      aria-current={isActive ? 'page' : undefined}
      aria-expanded={ariaExpanded}
      aria-label={panel.collapsed || label ? textLabel : undefined}
      title={panel.collapsed ? textLabel : undefined}
      onClick={select}
      whileTap={context.reduce || disabled ? undefined : { scale: 0.98 }}
      transition={SPRING_PRESS}
      className={interactiveClassName}
    >
      {content}
    </motion.button>
  );
}
