// Adapted from beui.dev/components/motion/avatar-group. Behaviour is
// unchanged; Tailwind classes are replaced with `.ag-*` classes in index.css.
// Two Selah additions on a member: `color` (each person's avatar colour behind
// their initials) and `href` (the avatar links to their profile, which also
// makes it reachable by keyboard, so its name tooltip is too).
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { type ComponentPropsWithRef, type PointerEvent, useState } from 'react';
import { cn } from '../../lib/cn';
import { EASE_OUT, SPRING_LAYOUT, SPRING_PRESS } from '../../lib/ease';
import { useHoverCapable } from '../../lib/hooks/use-hover-capable';
import { formatNumber, useLocale, useMessages } from '../../lib/i18n';
import { Tooltip, TooltipProvider } from './Tooltip';

export interface AvatarGroupMember {
  /** Unique key for the avatar in the list. */
  id: string;
  /** Shown in the tooltip, used as alt text and for the initials. */
  name: string;
  /** Image URL. Without one, or if it fails to load, initials show. */
  src?: string;
  /** Background behind the initials. Default: the card colour with muted text. */
  color?: string;
  /** Makes the avatar a link, e.g. to the person's profile. */
  href?: string;
}

const SIZES = {
  sm: { box: 'ag-sm', px: 28 },
  md: { box: 'ag-md', px: 36 },
  lg: { box: 'ag-lg', px: 44 },
} as const;

type AvatarSize = keyof typeof SIZES;

/** English defaults. Override per instance with `labels`, or app-wide with `LocaleProvider`. */
const avatarGroupMessages = {
  label: 'Members',
  showFewer: 'Show fewer members',
  showMore: 'Show everyone ({count} more)',
};

export type AvatarGroupMessages = typeof avatarGroupMessages;

function initials(name: string) {
  // Initials come from the name itself, not a note after it like "(you)" or ", finished".
  const parts = name.split(/[(,]/)[0].trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] ?? '?').slice(0, 2);
  return letters.toUpperCase();
}

export interface GroupAvatarProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** Person's name, used for alt text and the initials fallback. */
  name: string;
  /** Image URL. Initials show when missing or when it fails to load. */
  src?: string;
  /** Background behind the initials. */
  color?: string;
  /** Avatar size: 28, 36 or 44 px. Default: "md" */
  size?: AvatarSize;
}

/** One avatar: the image, or initials when there is no image or it fails. */
export function GroupAvatar({ name, src, color, size = 'md', className, style, ...props }: GroupAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const showImage = src && failedSrc !== src;
  return (
    <span
      {...props}
      className={cn('ag-avatar', color && 'colored', SIZES[size].box, className)}
      style={color ? { ...style, background: color } : style}
    >
      {showImage ? (
        <img src={src} alt={name} draggable={false} onError={() => setFailedSrc(src)} className="ag-img" />
      ) : (
        <>
          <span aria-hidden="true">{initials(name)}</span>
          <span className="sr-only">{name}</span>
        </>
      )}
    </span>
  );
}

export interface AvatarGroupProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** People to show, each with a name and optional image. */
  members: AvatarGroupMember[];
  /** Avatars shown before the rest collapse into a +N count. */
  max?: number;
  /** Avatar size: 28, 36 or 44 px. Default: "md" */
  size?: AvatarSize;
  /** Whether every member is shown. Pair with `onExpandedChange`. */
  expanded?: boolean;
  /** Whether every member starts shown when uncontrolled. Default: false */
  defaultExpanded?: boolean;
  /** Called with the next state when the +N count expands or collapses. */
  onExpandedChange?: (expanded: boolean) => void;
  /** Accessible name for the list, such as "Project members". */
  label?: string;
  /** Override any built-in string. `{count}` fills `showMore`. */
  labels?: Partial<AvatarGroupMessages>;
}

/**
 * Overlapping avatars that fan apart on hover, lift the one under the pointer
 * with its name, and expand from a +N count to show everyone.
 */
export function AvatarGroup({
  members,
  max = 4,
  size = 'md',
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  label,
  labels,
  className,
  ...props
}: AvatarGroupProps) {
  const t = useMessages('avatarGroup', avatarGroupMessages, labels);
  const { locale } = useLocale();
  const reduce = useReducedMotion();
  const canHover = useHoverCapable();
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
  const isExpanded = expanded ?? internalExpanded;
  // Index of the avatar under a mouse pointer; the +N button counts as the last slot.
  const [hovered, setHovered] = useState<number | null>(null);

  const limit = Math.max(1, max);
  const overflow = Math.max(0, members.length - limit);
  const visible = isExpanded ? members : members.slice(0, limit);
  const px = SIZES[size].px;
  // Avatars overlap by a third of their width. Hovering one parts the row
  // around it: everything before slides back, everything after slides on,
  // so the hovered avatar shows in full while the group stays in place.
  const overlap = Math.round(px / 3);
  const push = Math.round(overlap * 0.75);
  const parting = !reduce && canHover && hovered !== null;
  const offset = (index: number) => (!parting || index === hovered ? 0 : index < (hovered ?? 0) ? -push : push);
  const hoverHandlers = (index: number) => ({
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType === 'mouse') setHovered(index);
    },
  });

  const toggle = () => {
    const next = !isExpanded;
    if (expanded === undefined) setInternalExpanded(next);
    onExpandedChange?.(next);
  };

  return (
    <TooltipProvider skipDelay={400}>
      <div
        {...props}
        onPointerLeave={(event) => {
          props.onPointerLeave?.(event);
          setHovered(null);
        }}
        className={cn('ag', className)}
      >
        <ul aria-label={label ?? t('label')} className="ag-list">
          <AnimatePresence initial={false} mode="popLayout">
            {visible.map((member, index) => {
              const lift = {
                x: offset(index),
                y: parting && hovered === index ? -3 : 0,
                scale: parting && hovered === index ? 1.06 : 1,
              };
              const avatar = <GroupAvatar name={member.name} src={member.src} color={member.color} size={size} />;
              return (
                <motion.li
                  key={member.id}
                  layout={reduce ? false : 'position'}
                  initial={{ opacity: 0, scale: reduce ? 1 : 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: reduce ? 1 : 0.6, transition: { duration: 0.14, ease: EASE_OUT } }}
                  transition={{ layout: SPRING_LAYOUT, scale: SPRING_LAYOUT, opacity: { duration: 0.18, ease: EASE_OUT } }}
                  // Later avatars sit on top, except the hovered one.
                  style={{
                    marginLeft: index === 0 ? 0 : -overlap,
                    zIndex: parting && hovered === index ? visible.length + 1 : index,
                    position: 'relative',
                  }}
                >
                  <Tooltip content={member.name} side="top">
                    {member.href ? (
                      <motion.a href={member.href} className="ag-slot ag-link" {...hoverHandlers(index)} animate={lift} transition={SPRING_LAYOUT}>
                        {avatar}
                      </motion.a>
                    ) : (
                      <motion.span className="ag-slot" {...hoverHandlers(index)} animate={lift} transition={SPRING_LAYOUT}>
                        {avatar}
                      </motion.span>
                    )}
                  </Tooltip>
                </motion.li>
              );
            })}
            {overflow > 0 ? (
              <motion.li
                key="overflow"
                layout={reduce ? false : 'position'}
                transition={{ layout: SPRING_LAYOUT }}
                style={{ marginLeft: -overlap, zIndex: visible.length, position: 'relative' }}
              >
                <motion.span className="ag-slot" {...hoverHandlers(visible.length)} animate={{ x: offset(visible.length) }} transition={SPRING_LAYOUT}>
                  <motion.button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-label={isExpanded ? t('showFewer') : t('showMore', { count: overflow })}
                    onClick={toggle}
                    whileTap={reduce ? undefined : { scale: 0.92 }}
                    transition={SPRING_PRESS}
                    className={cn('ag-more', SIZES[size].box)}
                  >
                    <AnimatePresence initial={false} mode="popLayout">
                      <motion.span
                        key={isExpanded ? 'less' : 'more'}
                        aria-hidden="true"
                        initial={{ opacity: 0, y: reduce ? 0 : isExpanded ? 8 : -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: reduce ? 0 : isExpanded ? -8 : 8 }}
                        transition={{ duration: 0.16, ease: EASE_OUT }}
                      >
                        {isExpanded ? '−' : `+${formatNumber(overflow, locale)}`}
                      </motion.span>
                    </AnimatePresence>
                  </motion.button>
                </motion.span>
              </motion.li>
            ) : null}
          </AnimatePresence>
        </ul>
      </div>
    </TooltipProvider>
  );
}
