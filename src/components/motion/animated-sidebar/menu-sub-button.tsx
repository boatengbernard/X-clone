// Adapted from beui.dev. Tailwind classes are replaced with `.asb-sub-btn*` classes in index.css.
import { motion } from 'motion/react';
import type { MouseEvent, ReactNode } from 'react';
import { cn } from '../../../lib/cn';
import { SPRING_PRESS } from '../../../lib/ease';
import { useAnimatedSidebar } from './context';

export interface AnimatedSidebarMenuSubButtonProps {
  children: ReactNode;
  /** Leading icon. Defaults to a small dot. */
  icon?: ReactNode;
  /** Renders a link to this URL instead of a button. */
  href?: string;
  /** Marks the row as the current page. Default: false */
  isActive?: boolean;
  /** Dims the row and blocks selection. Default: false */
  disabled?: boolean;
  /** Closes the mobile sidebar after selecting. Default: true */
  closeOnSelect?: boolean;
  /** Link target, used with `href`. */
  target?: '_blank' | '_self' | '_parent' | '_top';
  /** Link rel, used with `href`. Defaults to "noreferrer noopener" for "_blank". */
  rel?: string;
  /** Called when the row is clicked and not disabled. */
  onSelect?: () => void;
  /** Use `aria-pressed` for a choice among options instead of `aria-current="page"`. */
  pressed?: boolean;
  /** Classes added to the button or link. */
  className?: string;
}

export function AnimatedSidebarMenuSubButton({
  children,
  icon,
  href,
  isActive = false,
  disabled = false,
  closeOnSelect = true,
  target,
  rel,
  onSelect,
  pressed,
  className,
}: AnimatedSidebarMenuSubButtonProps) {
  const context = useAnimatedSidebar();

  const select = (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
    if (disabled) {
      event.preventDefault();
      return;
    }
    onSelect?.();
    if (context.isMobile && closeOnSelect) context.setOpenMobile(false);
  };

  const content = (
    <>
      <span aria-hidden="true" className="asb-sub-icon">
        {icon ?? <span className="asb-dot" />}
      </span>
      <span className="asb-sub-label">{children}</span>
    </>
  );

  const interactiveClassName = cn('asb-sub-btn', (isActive || pressed) && 'is-active', disabled && 'is-disabled', className);

  return href ? (
    <motion.a
      href={href}
      target={target}
      rel={rel ?? (target === '_blank' ? 'noreferrer noopener' : undefined)}
      aria-current={isActive ? 'page' : undefined}
      aria-disabled={disabled || undefined}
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
      aria-pressed={pressed}
      onClick={select}
      whileTap={context.reduce || disabled ? undefined : { scale: 0.98 }}
      transition={SPRING_PRESS}
      className={interactiveClassName}
    >
      {content}
    </motion.button>
  );
}
