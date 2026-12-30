import {
  Activity,
  Bus,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ShieldCheck,
  Route as RouteIcon,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { useApp } from '@/app/AppContext';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { RouteManagementModal } from '@/features/routes/RouteManagementModal';
import { getLocalDateString } from '@/utils/format';
import type { TripStatus } from '@/types';

interface AdminDashboardProps {
  onSignOut: () => void;
}

const TRIP_STATUS_META: Record<TripStatus, { label: string; className: string; dot: string }> = {
  'not-started': {
    label: 'Not started',
    className: 'bg-slate-100 text-slate-600',
    dot: 'bg-slate-400',
  },
  'in-progress': {
    label: 'In progress',
    className: 'bg-emerald-50 text-emerald-700',
    dot: 'bg-emerald-500',
  },
  paused: {
    label: 'Paused',
    className: 'bg-amber-50 text-amber-700',
    dot: 'bg-amber-500',
  },
  completed: {
    label: 'Completed',
    className: 'bg-sky-50 text-sky-700',
    dot: 'bg-sky-500',
  },
};

function formatToday(): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());
}

export function AdminDashboard({ onSignOut }: AdminDashboardProps) {
  const {
    buses,
    drivers,
    students,
    routes,
    settings,
    tripSessions,
    saveRoute,
    deleteRoute,
  } = useApp();
  const [routeManagerOpen, setRouteManagerOpen] = useState(false);
  const today = getLocalDateString();
  const todaysSessions = Object.values(tripSessions).filter((session) => session.tripDate === today);
  const activeTrips = todaysSessions.filter(
    (session) => session.status === 'in-progress' || session.status === 'paused'
  );
  const pausedTrips = activeTrips.filter((session) => session.status === 'paused').length;
  const completedTrips = todaysSessions.filter((session) => session.status === 'completed').length;
  const inServiceBuses = buses.filter(
    (bus) => bus.status !== 'maintenance' && bus.status !== 'idle'
  ).length;
  const onShiftDrivers = drivers.filter((driver) => driver.status === 'active').length;
  const boardedStudents = students.filter((student) => student.status === 'boarded').length;

  return (
    <div className="min-h-screen bg-[#f4f8fc]">
      <header className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-navy-900 text-brand-300">
              <Bus className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-bold text-navy-950">SchoolRide</p>
              <p className="text-[11px] font-medium text-slate-500">Admin Console</p>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={onSignOut}>
            Sign out
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-[#164e78] px-5 py-7 text-white shadow-card sm:px-8 sm:py-9">
          <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-sky-400/15 blur-3xl" />
          <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-200">
                School administrator
              </p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                Campus operations overview
              </h1>
              <p className="mt-2 text-sm text-slate-300">{settings.schoolName}</p>
            </div>
            <div className="flex flex-col items-start gap-3 sm:items-end">
              <p className="flex items-center gap-2 text-sm text-slate-300">
                <CalendarDays className="h-4 w-4 text-sky-200" />
                {formatToday()}
              </p>
              <Button variant="secondary" size="sm" onClick={() => setRouteManagerOpen(true)}>
                <RouteIcon className="h-4 w-4" />
                Manage routes
              </Button>
            </div>
          </div>
        </section>

        <section aria-label="Campus totals" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard
            label="Total buses"
            value={buses.length}
            subtext={`${inServiceBuses} currently in service`}
            icon={<Bus className="h-5 w-5" />}
            accent="sky"
          />
          <StatCard
            label="Total drivers"
            value={drivers.length}
            subtext={`${onShiftDrivers} on shift`}
            icon={<ShieldCheck className="h-5 w-5" />}
            accent="slate"
          />
          <StatCard
            label="Total students"
            value={students.length}
            subtext={`${boardedStudents} boarded today`}
            icon={<Users className="h-5 w-5" />}
            accent="emerald"
          />
          <StatCard
            label="Active trips"
            value={activeTrips.length}
            subtext={pausedTrips ? `${pausedTrips} paused` : 'Currently in progress'}
            icon={<Activity className="h-5 w-5" />}
            accent="amber"
          />
          <StatCard
            label="Completed trips"
            value={completedTrips}
            subtext="Completed today"
            icon={<CheckCircle2 className="h-5 w-5" />}
            accent="emerald"
          />
        </section>

        <Card padding="none" className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
            <div>
              <h2 className="text-base font-bold text-navy-950">Today’s trip activity</h2>
              <p className="mt-1 text-xs text-slate-500">
                Current status for each assigned bus and route
              </p>
            </div>
            <Badge className="bg-slate-100 text-slate-700" dotClassName="bg-slate-500">
              {buses.length} fleet vehicles
            </Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left">
              <thead className="bg-slate-50 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Bus</th>
                  <th className="px-4 py-3">Assigned route</th>
                  <th className="px-4 py-3">Driver</th>
                  <th className="px-5 py-3">Today’s trip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {buses.map((bus) => {
                  const route = routes.find((item) => item.id === bus.routeId);
                  const driver = drivers.find((item) => item.id === bus.driverId);
                  const session = tripSessions[bus.id];
                  const tripStatus =
                    session?.tripDate === today ? session.status : 'not-started';
                  const status = TRIP_STATUS_META[tripStatus];
                  return (
                    <tr key={bus.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="text-sm font-semibold text-slate-900">{bus.number}</p>
                        <p className="mt-0.5 text-[11px] text-slate-500">{bus.plateNumber}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-xs font-semibold text-slate-800">
                          {route?.code ?? '—'}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {route?.name ?? 'No route assigned'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-700">
                        {driver?.name ?? 'Unassigned'}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge className={status.className} dotClassName={status.dot}>
                          {status.label}
                        </Badge>
                        {session?.tripDate === today && session.startedAt && (
                          <span className="ml-2 text-[11px] text-slate-500">
                            Started {session.startedAt}
                          </span>
                        )}
                        {session?.tripDate === today && session.completedAt && (
                          <span className="ml-2 text-[11px] text-slate-500">
                            Ended {session.completedAt}
                          </span>
                        )}
                        {session?.tripDate !== today && (
                          <span className="ml-2 inline-flex items-center gap-1 text-[11px] text-slate-400">
                            <Clock3 className="h-3 w-3" />
                            No trip started today
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </main>
      {routeManagerOpen && (
        <RouteManagementModal
          routes={routes}
          buses={buses}
          students={students}
          onSave={saveRoute}
          onDelete={deleteRoute}
          onClose={() => setRouteManagerOpen(false)}
        />
      )}
    </div>
  );
}
