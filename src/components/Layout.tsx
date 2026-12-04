import { useMemo, useState, type ReactNode, type SVGProps } from 'react';
import { localDate } from '../circles/dates';
import { planById } from '../circles/plans';
import { nextDay, readOn } from '../circles/progress';
import { navigate } from '../router';
import { useStore } from '../store';
import type { ThemeChoice } from '../types';
import {
  AnimatedSidebar,
  AnimatedSidebarClose,
  AnimatedSidebarContent,
  AnimatedSidebarFooter,
  AnimatedSidebarGroup,
  AnimatedSidebarGroupLabel,
  AnimatedSidebarHeader,
  AnimatedSidebarMenu,
  AnimatedSidebarMenuButton,
  AnimatedSidebarMenuItem,
  AnimatedSidebarMenuSub,
  AnimatedSidebarMenuSubButton,
  AnimatedSidebarMenuSubItem,
  AnimatedSidebarProvider,
  AnimatedSidebarTrigger,
  useAnimatedSidebar,
} from './motion/AnimatedSidebar';
import { Avatar, TraditionTag } from './Avatar';
import { Composer } from './Composer';
import { FollowButton } from './FollowButton';
import { BellIcon, CirclesIcon, CloseIcon, DawnIcon, HomeIcon, JournalIcon, Logo, LogoutIcon, MenuIcon, MoonIcon, SearchIcon, SidebarIcon, SunIcon, UserIcon } from './Icons';
import { Modal } from './Modal';

export function Wordmark() {
  return (
    <span className="wordmark">
      <Logo />
      Selah
    </span>
  );
}

const THEMES: { value: ThemeChoice; label: string }[] = [
  { value: 'system', label: 'Match my device' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

const SIDEBAR_KEY = 'selah-sidebar-open';

/** The viewer's last choice, or open on wide screens and the icon rail on narrower ones. */
function initialSidebarOpen() {
  try {
    const saved = localStorage.getItem(SIDEBAR_KEY);
    if (saved !== null) return saved === '1';
  } catch {
    /* storage blocked: fall back to the screen width */
  }
  return window.matchMedia('(min-width: 1261px)').matches;
}

type NavItem = { key: string; label: string; href: string; Icon: (p: SVGProps<SVGSVGElement> & { filled?: boolean }) => ReactNode; badge?: number; desktopOnly?: boolean };

export function Layout({ children, active }: { children: ReactNode; active: string }) {
  const { state, me, myNotifications } = useStore();
  const [composing, setComposing] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(initialSidebarOpen);
  const lastSeen = state.lastSeenNotifications[me.id] ?? '';
  const unread = myNotifications.filter((n) => n.createdAt > lastSeen).length;

  const nav: NavItem[] = [
    { key: 'home', label: 'Home', href: '#/home', Icon: HomeIcon },
    // On phones the Home screen links to it instead, to keep the bottom bar short.
    { key: 'today', label: 'Verse of the Day', href: '#/today', Icon: DawnIcon, desktopOnly: true },
    { key: 'explore', label: 'Explore', href: '#/explore', Icon: SearchIcon },
    { key: 'circles', label: 'Circles', href: '#/circles', Icon: CirclesIcon },
    { key: 'notifications', label: 'Notifications', href: '#/notifications', Icon: BellIcon, badge: unread },
    { key: 'journal', label: 'Journal', href: '#/journal', Icon: JournalIcon },
    { key: 'profile', label: 'Profile', href: `#/${me.handle}`, Icon: UserIcon },
  ];

  return (
    <AnimatedSidebarProvider
      className="app"
      open={sidebarOpen}
      onOpenChange={(open) => {
        setSidebarOpen(open);
        try {
          localStorage.setItem(SIDEBAR_KEY, open ? '1' : '0');
        } catch {
          /* the choice just won't be remembered */
        }
      }}
      labels={{ label: 'Primary', close: 'Close menu' }}
      style={{ '--sidebar-width': '260px', '--sidebar-width-icon': '80px', '--sidebar-width-mobile': '300px' }}
    >
      <AnimatedSidebar ariaLabel="Primary" collapsible="icon">
        <SidebarBody nav={nav} active={active} onShare={() => setComposing(true)} />
      </AnimatedSidebar>

      <main className="timeline">
        <div className="mobile-top">
          <AnimatedSidebarTrigger className="mobile-menu" aria-label="Open menu">
            <MenuIcon width={22} height={22} />
          </AnimatedSidebarTrigger>
          <Wordmark />
        </div>
        {children}
      </main>

      <RightRail />

      <nav className="bottom-nav" aria-label="Mobile">
        {nav.filter((n) => !n.desktopOnly).map(({ key, href, Icon, badge, label }) => (
          <a key={key} href={href} className={active === key ? 'active' : ''} aria-label={label}>
            <Icon filled={active === key} width={24} height={24} />
            {badge ? <span className="badge">{badge}</span> : null}
          </a>
        ))}
      </nav>
      {/* Circle posts are private, so the public share button stays off the Circles screens. */}
      {active !== 'circles' && (
        <button className="fab" aria-label="Share something" onClick={() => setComposing(true)}>
          +
        </button>
      )}

      {composing && (
        <Modal onClose={() => setComposing(false)}>
          <Composer autoFocus onPosted={() => setComposing(false)} />
        </Modal>
      )}
    </AnimatedSidebarProvider>
  );
}

/** What the sidebar holds, as the desktop panel or icon rail, and as the mobile drawer. */
function SidebarBody({ nav, active, onShare }: { nav: NavItem[]; active: string; onShare: () => void }) {
  const { state, me, dispatch } = useStore();
  const { isMobile, open, setOpenMobile } = useAnimatedSidebar();
  const collapsed = !isMobile && !open;
  const [themeOpen, setThemeOpen] = useState(false);
  const ThemeIcon = state.theme === 'dark' ? MoonIcon : SunIcon;

  return (
    <>
      <AnimatedSidebarHeader className="sb-head">
        <a href="#/home" className="logo" aria-label="Selah home" onClick={() => setOpenMobile(false)}>
          <Wordmark />
        </a>
        {isMobile ? (
          <AnimatedSidebarClose>
            <CloseIcon width={22} height={22} />
          </AnimatedSidebarClose>
        ) : (
          <AnimatedSidebarTrigger aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={`${collapsed ? 'Expand' : 'Collapse'} sidebar (Ctrl+B)`}>
            <SidebarIcon width={22} height={22} />
          </AnimatedSidebarTrigger>
        )}
      </AnimatedSidebarHeader>

      <AnimatedSidebarContent>
        <AnimatedSidebarGroup>
          <AnimatedSidebarMenu>
            {nav.map(({ key, label, href, Icon, badge }) => (
              <AnimatedSidebarMenuItem key={key}>
                <AnimatedSidebarMenuButton
                  href={href}
                  isActive={active === key}
                  label={badge ? `${label}, ${badge} new` : undefined}
                  icon={
                    <span className="nav-icon">
                      <Icon filled={active === key} width={24} height={24} />
                      {badge ? <span className="badge">{badge}</span> : null}
                    </span>
                  }
                >
                  {label}
                </AnimatedSidebarMenuButton>
              </AnimatedSidebarMenuItem>
            ))}
          </AnimatedSidebarMenu>
        </AnimatedSidebarGroup>

        <AnimatedSidebarGroup>
          <AnimatedSidebarGroupLabel>Settings</AnimatedSidebarGroupLabel>
          <AnimatedSidebarMenu>
            <AnimatedSidebarMenuItem key="theme">
              <AnimatedSidebarMenuButton
                icon={<ThemeIcon width={24} height={24} />}
                ariaExpanded={themeOpen}
                // From the icon rail the panel opens to hold the choices, so open them too.
                onSelect={() => setThemeOpen((was) => (collapsed ? true : !was))}
              >
                Theme
              </AnimatedSidebarMenuButton>
              <AnimatedSidebarMenuSub open={themeOpen} aria-label="Theme">
                {THEMES.map((t) => (
                  <AnimatedSidebarMenuSubItem key={t.value}>
                    <AnimatedSidebarMenuSubButton
                      pressed={state.theme === t.value}
                      closeOnSelect={false}
                      onSelect={() => dispatch({ type: 'setTheme', theme: t.value })}
                    >
                      {t.label}
                    </AnimatedSidebarMenuSubButton>
                  </AnimatedSidebarMenuSubItem>
                ))}
              </AnimatedSidebarMenuSub>
            </AnimatedSidebarMenuItem>
          </AnimatedSidebarMenu>
        </AnimatedSidebarGroup>
      </AnimatedSidebarContent>

      <AnimatedSidebarFooter className="sb-foot">
        <button
          className="btn btn-primary sb-share"
          aria-label={collapsed ? 'Share' : undefined}
          title={collapsed ? 'Share' : undefined}
          onClick={() => {
            setOpenMobile(false);
            onShare();
          }}
        >
          <span className="sb-share-plus" aria-hidden="true">+</span>
          <span className="sb-share-label">Share</span>
        </button>
        {/* Your account, with Log out right beside your name. */}
        <div className="sb-me">
          <a href={`#/${me.handle}`} className="sb-account" aria-label={collapsed ? `${me.name}, your profile` : undefined} onClick={() => setOpenMobile(false)}>
            <Avatar user={me} link={false} />
            <div className="account-text">
              <strong>{me.name}</strong>
              <span className="muted small">@{me.handle}</span>
            </div>
          </a>
          <button type="button" className="asb-trigger sb-logout" aria-label="Log out" title="Log out" onClick={() => dispatch({ type: 'logout' })}>
            <LogoutIcon width={20} height={20} />
          </button>
        </div>
      </AnimatedSidebarFooter>
    </>
  );
}

function CircleCard() {
  const { myCircle } = useStore();
  if (!myCircle)
    return (
      <section className="card circle-card">
        <h2>Reading Circles</h2>
        <p className="small muted">Read a few minutes a day with 6–8 people on the same plan. Grace days, not broken streaks.</p>
        <a className="btn btn-outline btn-sm" href="#/circles">Find a circle</a>
      </section>
    );
  return (
    <section className="card circle-card">
      <h2>{myCircle.circle.name}</h2>
      <CircleTodayLine />
      <a className="btn btn-outline btn-sm" href="#/circles">Open circle</a>
    </section>
  );
}

function CircleTodayLine() {
  const { me, myCircle } = useStore();
  const m = myCircle?.members.find((x) => x.user.id === me.id)?.membership;
  const plan = m && planById(m.planId);
  if (!m || !plan) return null;
  if (m.finishedOn) return <p className="small muted">You finished {plan.title}. Choose what to read next.</p>;
  const day = nextDay(m.reads, plan.days.length);
  const read = readOn(m.reads, localDate());
  return (
    <p className="small muted">
      {read ? 'Done for today ✓ ' : ''}
      {day ? `${read ? 'Next' : 'Today'}: Day ${day}, ${plan.days[day - 1].ref}` : ''} · {m.reads.length} of {plan.days.length} read
    </p>
  );
}

function RightRail() {
  const { state, me } = useStore();
  const [q, setQ] = useState('');

  const verses = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of Object.values(state.posts)) if (p.verse) counts.set(p.verse, (counts.get(p.verse) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [state.posts]);

  // Suggest people from traditions other than your own first.
  const suggestions = Object.values(state.users)
    .filter((u) => u.id !== me.id && !me.following.includes(u.id))
    .sort((a, b) => Number(a.tradition === me.tradition) - Number(b.tradition === me.tradition))
    .slice(0, 3);

  return (
    <aside className="rail">
      <form
        className="search"
        onSubmit={(e) => {
          e.preventDefault();
          navigate(`/explore?q=${encodeURIComponent(q)}`);
        }}
      >
        <SearchIcon width={18} height={18} />
        <input id="rail-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search Selah" aria-label="Search Selah" />
      </form>

      <CircleCard />

      {verses.length > 0 && (
        <section className="card">
          <h2>Passages people are reading</h2>
          {verses.map(([verse, n]) => (
            <a key={verse} className="trend" href={`#/explore?q=${encodeURIComponent(verse)}`}>
              <strong className="verse">{verse}</strong>
              <span className="muted small">
                {n} devotion{n === 1 ? '' : 's'}
              </span>
            </a>
          ))}
        </section>
      )}

      {suggestions.length > 0 && (
        <section className="card">
          <h2>Hear another tradition</h2>
          {suggestions.map((u) => (
            <div key={u.id} className="who">
              <Avatar user={u} />
              <div className="who-text">
                <a href={`#/${u.handle}`} className="user-name">
                  {u.name}
                </a>
                <TraditionTag user={u} />
              </div>
              <FollowButton userId={u.id} />
            </div>
          ))}
        </section>
      )}

      <section className="card formula">
        <h2>How Gathered is ranked</h2>
        <p className="small muted">
          Newer posts first. Devotions and prayer requests get a lift, and so do conversations where several traditions are talking. There are no ads and no paid
          placement. Every post says why it is there.
        </p>
      </section>
      <footer className="muted small rail-footer">Selah · No ads · Built in faith</footer>
    </aside>
  );
}
