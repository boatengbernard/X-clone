// Adapted from beui.dev/components/motion/expandable-control.
// Tailwind classes are replaced with plain CSS classes (see "Expandable
// control" in index.css) so it uses Selah's tokens without adding Tailwind.

import {
  AnimatePresence,
  type HTMLMotionProps,
  motion,
  type Transition,
  useReducedMotion,
  type Variants,
} from 'motion/react';
import { type MouseEvent, type ReactNode, useCallback, useRef, useState } from 'react';

const cn = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(' ');

// Matches the Motion Patterns "Layout continuity" recipe so the surface
// keeps its identity while its footprint changes.
const CONTINUITY_SPRING: Transition = {
  type: 'spring',
  stiffness: 220,
  damping: 17,
  mass: 0.85,
};

const CONTINUITY_LABEL: Variants = {
  hidden: { opacity: 0, filter: 'blur(4px)' },
  visible: { opacity: 1, filter: 'blur(0px)' },
  exit: { opacity: 0, filter: 'blur(4px)' },
};

type ExpandableStateProps = {
  /** Whether the hidden part is revealed, for controlled use. */
  expanded?: boolean;
  /** The initial expanded state when uncontrolled. Default: false */
  defaultExpanded?: boolean;
  /** Called with the new state when the control expands or collapses. */
  onExpandedChange?: (expanded: boolean) => void;
};

export interface ExpandableButtonProps
  extends Omit<HTMLMotionProps<'button'>, 'children'>,
    ExpandableStateProps {
  /** Icon always shown in the collapsed button. */
  icon: ReactNode;
  /** Text revealed beside the icon when expanded. A string also names the button. */
  label: ReactNode;
  /** Always-visible content after the label, such as a count. */
  trailing?: ReactNode;
}

export interface ExpandableChipProps extends ExpandableStateProps {
  /** Chip text; pressing it toggles the action. */
  label: ReactNode;
  /** Icon for the action button revealed when expanded. */
  actionIcon: ReactNode;
  /** Accessible name for the action button. */
  actionLabel: string;
  /** Called when the revealed action button is pressed. */
  onAction?: () => void;
  /** Collapse and return focus to the chip after the action runs. Default: true */
  collapseOnAction?: boolean;
  /** Disable both the chip and its action. */
  disabled?: boolean;
  /** Classes added to the chip's outer surface. */
  className?: string;
  /** Classes added to the label button. */
  labelClassName?: string;
  /** Classes added to the action button. */
  actionClassName?: string;
}

function useExpandableState({ expanded, defaultExpanded = false, onExpandedChange }: ExpandableStateProps) {
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
  const isControlled = expanded !== undefined;
  const currentExpanded = expanded ?? internalExpanded;

  const setExpanded = useCallback(
    (nextExpanded: boolean) => {
      if (!isControlled) setInternalExpanded(nextExpanded);
      onExpandedChange?.(nextExpanded);
    },
    [isControlled, onExpandedChange],
  );

  return [currentExpanded, setExpanded] as const;
}

export function ExpandableButton({
  icon,
  label,
  trailing,
  expanded,
  defaultExpanded,
  onExpandedChange,
  className,
  onClick,
  disabled,
  type = 'button',
  'aria-label': ariaLabel,
  ...props
}: ExpandableButtonProps) {
  const reduce = useReducedMotion();
  const [isExpanded, setExpanded] = useExpandableState({ expanded, defaultExpanded, onExpandedChange });

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented) setExpanded(!isExpanded);
  };

  const transition = reduce ? { duration: 0 } : CONTINUITY_SPRING;

  return (
    <motion.span layout transition={transition} className="xc-wrap">
      <motion.button
        {...props}
        layout
        type={type}
        aria-label={ariaLabel ?? (typeof label === 'string' ? label : undefined)}
        // A toggle (aria-pressed passed in) reports pressed state, not expanded.
        aria-expanded={props['aria-pressed'] === undefined ? isExpanded : undefined}
        disabled={disabled}
        className={cn('xc-button', className)}
        style={{ ...props.style, borderRadius: 9999 }}
        onClick={handleClick}
        whileTap={reduce || disabled ? undefined : { scale: 0.97 }}
        transition={transition}
      >
        <motion.span layout="position" className="xc-icon" aria-hidden="true" transition={transition}>
          {icon}
        </motion.span>
        <AnimatePresence mode="popLayout" initial={false}>
          {isExpanded ? (
            <motion.span
              key="label"
              layout
              variants={CONTINUITY_LABEL}
              initial={reduce ? { opacity: 0 } : 'hidden'}
              animate={reduce ? { opacity: 1 } : 'visible'}
              exit={reduce ? { opacity: 0 } : 'exit'}
              transition={transition}
              className="xc-label"
              aria-hidden="true"
            >
              {label}
            </motion.span>
          ) : null}
        </AnimatePresence>
        {trailing != null && (
          <motion.span layout="position" className="xc-trailing" aria-hidden="true" transition={transition}>
            {trailing}
          </motion.span>
        )}
      </motion.button>
    </motion.span>
  );
}

export function ExpandableChip({
  label,
  actionIcon,
  actionLabel,
  onAction,
  collapseOnAction = true,
  expanded,
  defaultExpanded,
  onExpandedChange,
  disabled,
  className,
  labelClassName,
  actionClassName,
}: ExpandableChipProps) {
  const reduce = useReducedMotion();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [isExpanded, setExpanded] = useExpandableState({ expanded, defaultExpanded, onExpandedChange });

  const handleAction = () => {
    onAction?.();
    if (collapseOnAction) {
      setExpanded(false);
      triggerRef.current?.focus();
    }
  };

  const transition = reduce ? { duration: 0 } : CONTINUITY_SPRING;

  return (
    <motion.span layout transition={transition} className="xc-wrap">
      <motion.div layout className={cn('xc-chip', className)} style={{ borderRadius: 9999 }} transition={transition}>
        <motion.button
          layout="position"
          ref={triggerRef}
          type="button"
          aria-expanded={isExpanded}
          disabled={disabled}
          className={cn('xc-chip-label', isExpanded && 'expanded', labelClassName)}
          onClick={() => setExpanded(!isExpanded)}
          transition={transition}
        >
          {label}
        </motion.button>
        <motion.span
          variants={CONTINUITY_LABEL}
          className={cn('xc-chip-slot', isExpanded && 'expanded')}
          aria-hidden={!isExpanded}
          initial={false}
          animate={reduce ? { opacity: isExpanded ? 1 : 0 } : isExpanded ? 'visible' : 'hidden'}
          transition={transition}
        >
          <motion.button
            type="button"
            aria-label={actionLabel}
            disabled={disabled || !isExpanded}
            className={cn('xc-chip-action', disabled && 'disabled', actionClassName)}
            onClick={handleAction}
            whileTap={reduce || disabled ? undefined : { scale: 0.97 }}
            transition={transition}
          >
            <span aria-hidden="true">{actionIcon}</span>
          </motion.button>
        </motion.span>
      </motion.div>
    </motion.span>
  );
}
