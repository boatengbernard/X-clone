import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement> & { filled?: boolean };

/**
 * Solid icon set. Shapes are filled with the current text colour.
 * Icons that switch state (`filled`) render as a soft solid when off and a full solid when on.
 * Cut-outs use even-odd fills so they show whatever is behind the icon.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const solid = ({ filled: _f, ...props }: P, toggle = false, on = false) => ({
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'currentColor',
  fillOpacity: toggle && !on ? 0.25 : 1,
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  ...props,
});

/** Bold line glyphs (arrows, marks) that have no area to fill. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const bold = ({ filled: _f, ...props }: P) => ({
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  ...props,
});

const EO = { fillRule: 'evenodd' as const, clipRule: 'evenodd' as const, stroke: 'none' };
const NOFILL = { fill: 'none', fillOpacity: 1 };

export const Logo = (p: P) => (
  <svg width={14} height={20} viewBox="0 0 12 17" aria-hidden="true" {...p}>
    <rect x="4.5" y="0" width="3" height="17" rx="1" fill="currentColor" />
    <rect x="0" y="5" width="12" height="3" rx="1" fill="currentColor" />
  </svg>
);
export const HomeIcon = ({ filled, ...p }: P) => (
  <svg {...solid(p, true, !!filled)}>
    <path d="M12 2.8 2.9 10.5a.8.8 0 0 0 .5 1.4H5V20a1.5 1.5 0 0 0 1.5 1.5h3V15h5v6.5h3A1.5 1.5 0 0 0 19 20v-8.1h1.6a.8.8 0 0 0 .5-1.4z" />
  </svg>
);
export const CirclesIcon = ({ filled, ...p }: P) => (
  <svg {...solid(p, false)}>
    <path {...NOFILL} strokeWidth={1.8} d="M9.8 8.6 7.6 13.4M14.2 8.6l2.2 4.8M9 17.5h6" />
    <circle cx="12" cy="6.5" r="3" fillOpacity={filled ? 1 : 0.3} />
    <circle cx="6" cy="16.5" r="3" fillOpacity={filled ? 1 : 0.3} />
    <circle cx="18" cy="16.5" r="3" fillOpacity={filled ? 1 : 0.3} />
  </svg>
);
export const SearchIcon = ({ filled, ...p }: P) => (
  <svg {...bold(p)} strokeWidth={filled ? 3.4 : 3}>
    <circle cx="10.5" cy="10.5" r="6.2" />
    <path d="M20 20l-4.6-4.6" />
  </svg>
);
export const BellIcon = ({ filled, ...p }: P) => (
  <svg {...solid(p, true, !!filled)}>
    <path d="M12 2.8a6.2 6.2 0 0 0-6.2 6.2c0 6.2-2.8 7.4-2.8 7.4h18s-2.8-1.2-2.8-7.4A6.2 6.2 0 0 0 12 2.8z" />
    <path fillOpacity={1} d="M9.8 19h4.4a2.2 2.2 0 0 1-4.4 0z" />
  </svg>
);
export const BookmarkIcon = ({ filled, ...p }: P) => (
  <svg {...solid(p, true, !!filled)}>
    <path d="M6.5 3h11a.5.5 0 0 1 .5.5V21l-6-4-6 4V3.5a.5.5 0 0 1 .5-.5z" />
  </svg>
);
export const UserIcon = ({ filled, ...p }: P) => (
  <svg {...solid(p, true, !!filled)}>
    <circle cx="12" cy="8" r="4.3" />
    <path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5z" />
  </svg>
);
export const ReplyIcon = (p: P) => (
  <svg {...solid(p)} width={18} height={18}>
    <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.3-4.8A8 8 0 1 1 21 12z" />
  </svg>
);
export const RepostIcon = (p: P) => (
  <svg {...bold(p)} width={18} height={18} strokeWidth={2.4}>
    <path d="M17 2.5l4 4-4 4M3 11.5v-2a3 3 0 0 1 3-3h15M7 21.5l-4-4 4-4M21 12.5v2a3 3 0 0 1-3 3H3" />
  </svg>
);
export const HeartIcon = ({ filled, ...p }: P) => (
  <svg {...solid(p, true, !!filled)} width={18} height={18}>
    <path d="M12 21s-8.5-5.4-8.5-11.3A4.7 4.7 0 0 1 12 7.2a4.7 4.7 0 0 1 8.5 2.5C20.5 15.6 12 21 12 21z" />
  </svg>
);
export const ChartIcon = (p: P) => (
  <svg {...solid(p)} width={18} height={18}>
    <rect x="3" y="10" width="4.5" height="11" rx="1.3" />
    <rect x="9.75" y="3" width="4.5" height="18" rx="1.3" />
    <rect x="16.5" y="13.5" width="4.5" height="7.5" rx="1.3" />
  </svg>
);
export const ShareIcon = (p: P) => (
  <svg {...solid(p)} width={18} height={18}>
    <path d="M12 2.5l5.6 5.6h-4.1v7h-3v-7H6.4z" />
    <path d="M4 14h2.5v4.5h11V14H20v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" />
  </svg>
);
export const BackIcon = (p: P) => (
  <svg {...bold(p)} width={20} height={20}>
    <path d="M19 12H5M11 5l-7 7 7 7" />
  </svg>
);
export const MoonIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
  </svg>
);
export const SunIcon = (p: P) => (
  <svg {...solid(p)}>
    <circle cx="12" cy="12" r="4.8" />
    <path {...NOFILL} strokeWidth={2.2} d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
export const FeatherIcon = (p: P) => (
  <svg {...solid(p)}>
    <path d="M20 4c-8 0-14 6-14 14v2h2c8 0 14-6 14-14V4z" />
    <path {...NOFILL} strokeWidth={2.2} d="M3.5 20.5L10 14" />
  </svg>
);
export const CalendarIcon = (p: P) => (
  <svg {...solid(p)} width={16} height={16}>
    <path {...EO} d="M5.5 5h13A2.5 2.5 0 0 1 21 7.5v11a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5v-11A2.5 2.5 0 0 1 5.5 5zM3 9.4h18v1.4H3z" />
    <path {...NOFILL} strokeWidth={2.4} d="M8 2.8v3.4M16 2.8v3.4" />
  </svg>
);
export const PinIcon = (p: P) => (
  <svg {...solid(p)} width={16} height={16}>
    <path {...EO} d="M12 21.5s-7.5-6.2-7.5-12a7.5 7.5 0 0 1 15 0c0 5.8-7.5 12-7.5 12zM12 6.8a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4z" />
  </svg>
);
export const LinkIcon = (p: P) => (
  <svg {...bold(p)} width={16} height={16}>
    <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
  </svg>
);
export const TrashIcon = (p: P) => (
  <svg {...solid(p)} width={18} height={18}>
    <path d="M9 3h6l.9 1.8H20.5v2.2h-17V4.8h4.6z" />
    <path d="M5.5 8.6h13l-1 11.2a1.6 1.6 0 0 1-1.6 1.5H8.1a1.6 1.6 0 0 1-1.6-1.5z" />
  </svg>
);
export const VerifiedBadge = (p: P) => (
  <svg width={17} height={17} viewBox="0 0 24 24" aria-label="Verified" {...p}>
    <path
      fill="var(--accent)"
      d="M12 1.5l2.6 1.9 3.2-.1 1 3 2.6 1.9-1 3.1 1 3.1-2.6 1.9-1 3-3.2-.1L12 22.5l-2.6-1.9-3.2.1-1-3L2.6 15.8l1-3.1-1-3.1 2.6-1.9 1-3 3.2.1z"
    />
    <path d="M8 12.2l2.7 2.7L16.3 9" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const AmenIcon = ({ filled, ...p }: P) => (
  <svg {...solid(p, true, !!filled)} width={18} height={18}>
    <path d="M12 21l-1-9.5c-.2-1.6.4-4.5 1-6.5.6 2 1.2 4.9 1 6.5z" />
    <path {...NOFILL} strokeWidth={2.2} d="M11 11.5L7 7.5c-.8-.8-2-.8-2.6.1-.5.7-.3 1.6.3 2.2L9 14.5 9.5 21M13 11.5l4-4c.8-.8 2-.8 2.6.1.5.7.3 1.6-.3 2.2L15 14.5 14.5 21" />
  </svg>
);
export const CandleIcon = ({ filled, ...p }: P) => (
  <svg {...solid(p, true, !!filled)} width={18} height={18}>
    <path d="M12 2.5c1.7 1.9 2.2 3.2 2.2 4.3a2.2 2.2 0 0 1-4.4 0c0-1.1.5-2.4 2.2-4.3z" />
    <rect x="8" y="11" width="8" height="10.5" rx="1.5" />
  </svg>
);
export const FlagIcon = (p: P) => (
  <svg {...solid(p)} width={18} height={18}>
    <rect x="4" y="3" width="2" height="18.5" rx="1" />
    <path d="M7 4h10.5l-2.2 4.3 2.2 4.3H7z" />
  </svg>
);
export const LogoutIcon = (p: P) => (
  <svg {...bold(p)} strokeWidth={2.4}>
    <path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l-5-5 5-5M5 12h11" />
  </svg>
);
export const PlayIcon = (p: P) => (
  <svg {...solid(p)} width={16} height={16} strokeWidth={2.2}>
    <path d="M7 4.5v15l12-7.5z" />
  </svg>
);
/** Keep: a Bible with a ribbon marker. */
export const KeepIcon = ({ filled, ...p }: P) => (
  <svg {...solid(p, true, !!filled)} width={18} height={18}>
    <path {...EO} d="M7 3h12v15H7a2 2 0 0 0-2 1.5V5a2 2 0 0 1 2-2zM10.5 3v7l1.75-1.3L14 10V3z" />
    <path {...NOFILL} strokeWidth={2.2} d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19" />
  </svg>
);
/** Pass it on: an open hand offering something forward. */
export const PassIcon = (p: P) => (
  <svg {...bold(p)} width={18} height={18} strokeWidth={2.2}>
    <path d="M3 15h3c1.5 0 2.5-1.5 4-1.5h4a1.6 1.6 0 0 1 0 3.2h-3" />
    <path d="M14 16.7l4.6-2.9a1.6 1.6 0 0 1 2 2.4l-4.8 4a4 4 0 0 1-2.6.8H3" />
    <path d="M15 3.5l2.5 2.5L15 8.5M8 6h9.5" />
  </svg>
);
export const JournalIcon = ({ filled, ...p }: P) => (
  <svg {...solid(p, true, !!filled)}>
    <path {...EO} d="M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8.8 4.5v15h1.4v-15zM12.5 8v1.4H16V8zM12.5 12v1.4H16V12z" />
  </svg>
);
export const MoreIcon = (p: P) => (
  <svg {...solid(p)} width={18} height={18}>
    <circle cx="5" cy="12" r="2.2" />
    <circle cx="12" cy="12" r="2.2" />
    <circle cx="19" cy="12" r="2.2" />
  </svg>
);
export const ImageIcon = (p: P) => (
  <svg {...solid(p)} width={18} height={18}>
    <path {...EO} d="M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8.5 7.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6zM4.5 18.5l4.5-5 3 3 2.5-2.5 4.5 4.5z" />
  </svg>
);
export const SendIcon = (p: P) => (
  <svg {...solid(p)} width={18} height={18}>
    <circle cx="8.5" cy="8" r="4.3" />
    <path d="M2 21c0-3.5 2.8-6 6.5-6s6.5 2.5 6.5 6z" />
    <path {...NOFILL} strokeWidth={2.2} d="M19.5 12.5v7M16 16h7" />
  </svg>
);
export const MicIcon = (p: P) => (
  <svg {...solid(p)} width={16} height={16}>
    <rect x="8.5" y="2.5" width="7" height="12" rx="3.5" />
    <path {...NOFILL} strokeWidth={2.2} d="M5 11a7 7 0 0 0 14 0M12 18v3" />
  </svg>
);
export const CheckIcon = (p: P) => (
  <svg {...bold(p)} width={16} height={16} strokeWidth={3}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);
export const ArrowUpIcon = (p: P) => (
  <svg {...bold(p)} width={16} height={16} strokeWidth={3}>
    <path d="M12 19V5M6 11l6-6 6 6" />
  </svg>
);
export const PauseIcon = (p: P) => (
  <svg {...solid(p)} width={16} height={16}>
    <rect x="5.5" y="4.5" width="4.5" height="15" rx="1.5" />
    <rect x="14" y="4.5" width="4.5" height="15" rx="1.5" />
  </svg>
);
export const ChevronRightIcon = (p: P) => (
  <svg {...bold(p)} width={14} height={14} strokeWidth={3}>
    <path d="M9 6l6 6-6 6" />
  </svg>
);
export const MenuIcon = (p: P) => (
  <svg {...bold(p)} strokeWidth={2.8}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);
export const CloseIcon = (p: P) => (
  <svg {...bold(p)} strokeWidth={2.8}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);
/** A panel with its left column marked: collapses or expands the sidebar. */
export const SidebarIcon = (p: P) => (
  <svg {...solid(p)}>
    <path {...EO} d="M6 4.5h12A2.5 2.5 0 0 1 20.5 7v10a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 17V7A2.5 2.5 0 0 1 6 4.5zM8.4 6v12h1.4V6z" />
  </svg>
);
/** Raised hands: an answered prayer. */
export const AnsweredIcon = ({ filled, ...p }: P) => (
  <svg {...solid(p, true, !!filled)} strokeWidth={2.2}>
    <path d="M7 21v-5.5L4.2 9.8a1.4 1.4 0 0 1 2.5-1.3L9 12V4.5a1.3 1.3 0 0 1 2.6 0V13M17 21v-5.5l2.8-5.7a1.4 1.4 0 0 0-2.5-1.3L15 12V4.5a1.3 1.3 0 0 0-2.6 0" />
  </svg>
);
/** The sun on the horizon: Verse of the Day. */
export const DawnIcon = ({ filled, ...p }: P) => (
  <svg {...solid(p)}>
    <path d="M6.5 17a5.5 5.5 0 0 1 11 0z" fillOpacity={filled ? 1 : 0.85} />
    <path {...NOFILL} strokeWidth={2.2} d="M3 17.5h18M5 21h14M12 5v3M5.6 9.6l1.8 1.8M18.4 9.6l-1.8 1.8M2.5 13.5H5M19 13.5h2.5" />
  </svg>
);
