import { Bell, Menu, Pause, Play, Search } from 'lucide-react';
import { useApp } from '@/app/AppContext';
import type { NavTab } from '@/types';

const TAB_TITLES: Record<NavTab, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Overview Dashboard',
    subtitle: 'Real-time school bus operations & morning shift summary',
  },
  'live-tracking': {
    title: 'Live Fleet Tracking',
    subtitle: 'Interactive GPS route monitor with live bus telemetry',
  },
  routes: {
    title: 'Routes & Stops',
    subtitle: 'Schedule adherence, stop ETAs, and corridor coverage',
  },
  students: {
    title: 'Student Boarding',
    subtitle: 'Attendance check-ins, pickup codes, and parent contacts',
  },
  alerts: {
    title: 'Safety & Alerts',
    subtitle: 'Active delays, geofence check-ins, and parent broadcasts',
  },
  drivers: {
    title: 'Drivers & Fleet',
    subtitle: 'Operator directory, certifications, and vehicle status',
  },
  settings: {
    title: 'System Settings',
    subtitle: 'Dispatch thresholds, notifications, and simulation controls',
  },
};

interface TopBarProps {
  onOpenMobileNav: () => void;
}

export function TopBar({ onOpenMobileNav }: TopBarProps) {
  const {
    activeTab,
    setActiveTab,
    unreadAlertsCount,
    isSimPlaying,
    setIsSimPlaying,
    globalSearch,
    setGlobalSearch,
  } = useApp();

  const meta = TAB_TITLES[activeTab];

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onOpenMobileNav}
          className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-base font-bold tracking-tight text-slate-900 sm:text-lg">
            {meta.title}
          </h1>
          <p className="hidden truncate text-xs text-slate-500 sm:block">{meta.subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Quick search */}
        <div className="relative hidden md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Search bus, route, student..."
            className="w-56 rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-400/20 lg:w-64"
          />
        </div>

        {/* Live feed toggle */}
        <button
          onClick={() => setIsSimPlaying((p) => !p)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
          title={isSimPlaying ? 'Pause live GPS feed' : 'Resume live GPS feed'}
        >
          {isSimPlaying ? (
            <>
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse-slow" />
              <span className="hidden sm:inline">Live</span>
              <Pause className="h-3.5 w-3.5 text-slate-500" />
            </>
          ) : (
            <>
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              <span className="hidden sm:inline">Paused</span>
              <Play className="h-3.5 w-3.5 text-slate-500" />
            </>
          )}
        </button>

        {/* Alerts shortcut */}
        <button
          onClick={() => setActiveTab('alerts')}
          className="relative rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
          aria-label="Open alerts"
        >
          <Bell className="h-4 w-4" />
          {unreadAlertsCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white tabular-nums">
              {unreadAlertsCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
