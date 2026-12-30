import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BellRing,
  Bus,
  Check,
  Clock3,
  MapPin,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { NavTab } from '@/types';

interface LandingPageProps {
  onEnterDashboard: (tab?: NavTab) => void;
  onOpenLogin: () => void;
}

const APP_NAV_ITEMS: { label: string; tab: NavTab }[] = [
  { label: 'Live Tracking', tab: 'live-tracking' },
  { label: 'Routes', tab: 'routes' },
  { label: 'Safety', tab: 'alerts' },
];

const FEATURES = [
  {
    icon: MapPin,
    title: 'See every route live',
    description:
      'Follow your buses on a clear live map, with route progress and the next stop always in view.',
    tone: 'bg-sky-100 text-sky-700',
  },
  {
    icon: BellRing,
    title: 'Keep families in the loop',
    description:
      'Share timely arrival updates and important route notices, so no one is left guessing.',
    tone: 'bg-indigo-50 text-indigo-700',
  },
  {
    icon: ShieldCheck,
    title: 'Put safety first',
    description:
      'Give your transport team one place to review attendance, fleet status, and alerts.',
    tone: 'bg-emerald-50 text-emerald-700',
  },
];

function SchoolBusIllustration() {
  return (
    <div className="relative mx-auto aspect-[1.13] w-full max-w-[620px] overflow-hidden rounded-[2rem] border border-sky-100 bg-gradient-to-br from-sky-50 via-white to-blue-50 shadow-[0_28px_80px_-36px_rgba(14,116,181,0.42)]">
      <div className="absolute inset-0 opacity-70" aria-hidden="true">
        <svg viewBox="0 0 640 560" className="h-full w-full" fill="none">
          <path d="M-50 150H170V280H350V96H700" stroke="#dbeafe" strokeWidth="28" />
          <path d="M-50 150H170V280H350V96H700" stroke="white" strokeWidth="3" strokeDasharray="8 12" />
          <path d="M80 560V390H250V480H510V330H680" stroke="#e0f2fe" strokeWidth="24" />
          <path d="M80 560V390H250V480H510V330H680" stroke="white" strokeWidth="3" strokeDasharray="8 12" />
          <circle cx="170" cy="280" r="8" fill="#38bdf8" />
          <circle cx="350" cy="96" r="8" fill="#38bdf8" />
          <circle cx="510" cy="330" r="8" fill="#38bdf8" />
          <path d="M65 70h92M478 185h90M290 530h70" stroke="#bfdbfe" strokeWidth="2" strokeLinecap="round" />
          <path d="M95 72h2M508 187h2M320 532h2" stroke="#0284c7" strokeWidth="6" strokeLinecap="round" />
        </svg>
      </div>

      <div className="absolute left-[8%] top-[12%] flex items-center gap-2 rounded-2xl border border-white/80 bg-white/95 px-3 py-2.5 shadow-lg shadow-slate-900/5 sm:px-4">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
        </span>
        <span className="text-xs font-semibold text-navy-900 sm:text-sm">Route 08 is live</span>
      </div>

      <div className="absolute right-[7%] top-[30%] rounded-2xl border border-white/80 bg-white/95 p-3 shadow-lg shadow-slate-900/5 sm:p-4">
        <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500 sm:text-xs">
          <Clock3 className="h-3.5 w-3.5 text-brand-600" />
          Next stop arrival
        </div>
        <p className="mt-1 text-lg font-bold tracking-tight text-navy-900 sm:text-xl">4 min</p>
        <p className="text-[10px] text-slate-400 sm:text-[11px]">Oak Street & 3rd Ave</p>
      </div>

      <div className="absolute inset-x-[5%] bottom-[10%] sm:inset-x-[7%]">
        <svg
          viewBox="0 0 640 300"
          className="relative z-10 w-full drop-shadow-[0_24px_18px_rgba(15,35,65,0.18)]"
          role="img"
          aria-label="Illustration of a yellow school bus on a route map"
        >
          <ellipse cx="320" cy="260" rx="250" ry="20" fill="#dbeafe" />
          <path d="M112 98c0-15 12-27 27-27h280c20 0 38 11 48 28l34 57h29c13 0 23 10 23 23v63H92v-83c0-18 7-35 20-48Z" fill="#fbbf24" />
          <path d="M142 88h274c15 0 29 8 37 21l31 47H142V88Z" fill="#f8fafc" />
          <path d="M151 98h90v46h-90zM251 98h88v46h-88zM349 98h64c9 0 17 5 22 13l22 33h-108V98Z" fill="#bae6fd" />
          <path d="M246 98v47M344 98v48" stroke="#fbbf24" strokeWidth="8" />
          <path d="M121 167h460v48H105v-25c0-9 7-18 16-23Z" fill="#f59e0b" />
          <path d="M125 179h34v23h-34zM544 179h27v23h-27z" rx="5" fill="#fff7ed" />
          <path d="M170 181h8v15h-8zM186 181h8v15h-8zM202 181h8v15h-8z" fill="#fff7ed" />
          <path d="M266 174h113v28H266z" rx="5" fill="#10213b" />
          <text x="322" y="193" textAnchor="middle" fill="white" fontSize="12" fontWeight="700" letterSpacing="2">
            SCHOOL BUS
          </text>
          <path d="M92 207h492v25c0 12-10 22-22 22H122c-17 0-30-13-30-30v-17Z" fill="#fbbf24" />
          <circle cx="190" cy="244" r="38" fill="#10213b" />
          <circle cx="190" cy="244" r="21" fill="#dbeafe" />
          <circle cx="190" cy="244" r="8" fill="#94a3b8" />
          <circle cx="495" cy="244" r="38" fill="#10213b" />
          <circle cx="495" cy="244" r="21" fill="#dbeafe" />
          <circle cx="495" cy="244" r="8" fill="#94a3b8" />
          <path d="M100 169h14v22h-14z" rx="5" fill="#fff" />
          <path d="M583 181h8v18h-8z" rx="4" fill="#ef4444" />
          <path d="M581 211h8v12h-8z" rx="4" fill="#fef3c7" />
        </svg>
      </div>

      <div className="absolute bottom-[9%] left-[5%] z-20 flex items-center gap-2 rounded-2xl border border-white/80 bg-white/95 px-3 py-2.5 shadow-lg shadow-slate-900/5 sm:bottom-[10%] sm:left-[8%] sm:px-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-100 text-brand-700">
          <Bus className="h-4 w-4" />
        </div>
        <div>
          <p className="text-[11px] font-semibold text-navy-900 sm:text-xs">Bus #08</p>
          <p className="text-[10px] text-slate-500 sm:text-[11px]">On the way to campus</p>
        </div>
      </div>
    </div>
  );
}

export function LandingPage({ onEnterDashboard, onOpenLogin }: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const enterDashboard = (tab: NavTab = 'dashboard') => {
    setMobileMenuOpen(false);
    onEnterDashboard(tab);
  };

  return (
    <div className="min-h-screen overflow-hidden bg-white text-navy-900">
      <header className="relative z-20 border-b border-slate-100 bg-white/90 backdrop-blur-xl">
        <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8" aria-label="Main navigation">
          <a href="#home" className="flex items-center gap-2.5" aria-label="SchoolRide Track home">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-navy-900 text-brand-300 shadow-md shadow-navy-900/15">
              <Bus className="h-5 w-5" />
            </span>
            <span className="leading-tight">
              <span className="block text-[15px] font-extrabold tracking-tight text-navy-900">SchoolRide</span>
              <span className="block text-[10px] font-semibold tracking-[0.12em] text-brand-700 uppercase">Track & Safety</span>
            </span>
          </a>

          <div className="hidden items-center gap-7 md:flex">
            <a href="#home" className="text-sm font-medium text-slate-600 transition hover:text-brand-700">Home</a>
            {APP_NAV_ITEMS.map(({ label, tab }) => (
              <button
                key={tab}
                onClick={() => enterDashboard(tab)}
                className="text-sm font-medium text-slate-600 transition hover:text-brand-700"
              >
                {label}
              </button>
            ))}
            <a href="#about" className="text-sm font-medium text-slate-600 transition hover:text-brand-700">About</a>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenLogin();
              }}
              className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700"
            >
              Login
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="rounded-xl border border-slate-200 p-2 text-navy-800 md:hidden"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>

        {mobileMenuOpen && (
          <div className="border-t border-slate-100 bg-white px-5 py-4 shadow-lg md:hidden">
            <div className="mx-auto flex max-w-7xl flex-col gap-1">
              <a onClick={() => setMobileMenuOpen(false)} href="#home" className="rounded-xl px-3 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50">Home</a>
              {APP_NAV_ITEMS.map(({ label, tab }) => (
                <button
                  key={tab}
                  onClick={() => enterDashboard(tab)}
                  className="rounded-xl px-3 py-3 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  {label}
                </button>
              ))}
              <a onClick={() => setMobileMenuOpen(false)} href="#about" className="rounded-xl px-3 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50">About</a>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenLogin();
                }}
                className="mt-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white"
              >
                Login
              </button>
            </div>
          </div>
        )}
      </header>

      <main>
        <section id="home" className="relative isolate">
          <div className="absolute inset-x-0 top-0 -z-10 h-[680px] bg-[radial-gradient(ellipse_at_68%_18%,rgba(186,230,253,0.4),transparent_48%),linear-gradient(180deg,#f8fcff_0%,#ffffff_90%)]" />
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-14 sm:px-8 sm:pb-24 sm:pt-20 lg:grid-cols-[0.92fr_1.08fr] lg:gap-8 lg:pb-28 lg:pt-24">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-100 bg-white/80 px-3.5 py-2 text-xs font-semibold text-brand-700 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                A clearer view of every school day
              </div>
              <h1 className="mt-6 text-[2.8rem] font-extrabold leading-[1.06] tracking-[-0.045em] text-navy-950 sm:text-6xl lg:text-[4.25rem]">
                The school run,
                <span className="mt-1 block text-brand-600">all in one place.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                Give your transport team a live view of the fleet and give families a little more peace of mind, every mile of the way.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={() => enterDashboard()}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-600 px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-brand-600/20 transition hover:-translate-y-0.5 hover:bg-brand-700 focus:outline-none focus:ring-4 focus:ring-brand-200"
                >
                  Explore the live dashboard <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href="#features"
                  className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-bold text-navy-800 shadow-sm transition hover:border-sky-200 hover:bg-sky-50/60"
                >
                  Discover the platform
                </a>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-emerald-500" /> Made for school transport teams</span>
                <span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-emerald-500" /> Clear updates for families</span>
              </div>
            </div>

            <div className="relative lg:pl-4">
              <div className="absolute -left-7 top-16 hidden h-24 w-24 rounded-full bg-sky-200/50 blur-2xl lg:block" />
              <SchoolBusIllustration />
            </div>
          </div>
        </section>

        <section id="features" className="border-t border-slate-100 bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">One connected experience</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-navy-950 sm:text-4xl">Everything moving together</h2>
              <p className="mt-4 text-base leading-7 text-slate-600">
                The details that matter to dispatch, school staff, and families—brought into one easy-to-follow view.
              </p>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, description, tone }) => (
                <article key={title} className="group rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_8px_28px_-20px_rgba(16,33,59,0.3)] transition duration-200 hover:-translate-y-1 hover:border-sky-200 hover:shadow-[0_18px_42px_-24px_rgba(14,116,181,0.32)] sm:p-7">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tone}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-6 text-lg font-bold tracking-tight text-navy-900">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
                  <a href="#how-it-works" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 transition group-hover:gap-2.5">
                    Learn more <ArrowRight className="h-4 w-4" />
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="about" className="bg-navy-950 py-20 text-white sm:py-24">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-300">A better day for everyone</p>
              <h2 className="mt-4 max-w-xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                Less uncertainty on the road. More confidence at school.
              </h2>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-300">
                SchoolRide Track connects the people behind every pickup and drop-off with shared, timely information.
              </p>
              <button onClick={() => onEnterDashboard()} className="mt-8 inline-flex items-center gap-2 rounded-xl bg-brand-400 px-5 py-3 text-sm font-bold text-navy-950 transition hover:bg-brand-300">
                See how it works <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            <div id="how-it-works" className="grid gap-3">
              {[
                ['A live picture for dispatch', 'Check route progress, vehicle status, and the next stop at a glance.'],
                ['A smoother pickup routine', 'Help families know what to expect as the bus makes its way to them.'],
                ['One team, better informed', 'Keep coordinators and school staff working from the same operational view.'],
              ].map(([title, description], index) => (
                <div key={title} className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-400/15 text-sm font-bold text-brand-300">0{index + 1}</span>
                  <div>
                    <h3 className="font-bold text-white">{title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-slate-300">{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-100 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-7 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-center gap-2 font-bold text-navy-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-navy-900 text-brand-300"><Bus className="h-4 w-4" /></span>
            SchoolRide Track
          </div>
          <p className="text-xs text-slate-500">A more connected school journey starts here.</p>
          <button onClick={onOpenLogin} className="inline-flex items-center gap-1.5 self-start font-semibold text-brand-700 hover:text-brand-800 sm:self-auto">
            Log in <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </footer>
    </div>
  );
}
