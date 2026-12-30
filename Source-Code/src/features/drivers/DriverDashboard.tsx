import {
  ArrowRight,
  AlertTriangle,
  Bus,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ExternalLink,
  MapPin,
  Navigation,
  Pause,
  Play,
  Route as RouteIcon,
  Square,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { useApp } from '@/app/AppContext';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { LeafletFleetMap } from '@/components/map/LeafletFleetMap';
import { StatCard } from '@/components/ui/StatCard';
import { getBusStatusMeta, getLocalDateString, getStudentStatusMeta } from '@/utils/format';
import type { TripSession, TripStatus } from '@/types';

interface DriverDashboardProps {
  driverEmail: string;
  onSignOut: () => void;
}

function formatToday(): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());
}

export function DriverDashboard({ driverEmail, onSignOut }: DriverDashboardProps) {
  const {
    drivers,
    buses,
    routes,
    students,
    settings,
    tripSessions,
    transitionTripStatus,
    setBusDelay,
    alerts,
    sendEmergencySos,
  } = useApp();
  const [tripActionError, setTripActionError] = useState('');
  const [delayActionError, setDelayActionError] = useState('');
  const [sosConfirmationOpen, setSosConfirmationOpen] = useState(false);
  const [sosError, setSosError] = useState('');
  const driver = drivers.find(
    (item) => item.email.toLowerCase() === driverEmail.trim().toLowerCase()
  );
  const bus = driver ? buses.find((item) => item.id === driver.assignedBusId) : undefined;
  const route = bus ? routes.find((item) => item.id === bus.routeId) : undefined;
  const hasActiveSos = Boolean(
    bus &&
      alerts.some(
        (alert) => alert.category === 'emergency' && alert.busId === bus.id && !alert.resolved
      )
  );

  if (!driver || !bus || !route) {
    const message = !driver
      ? 'No driver profile is linked to this email address.'
      : !bus
        ? 'There is no bus currently assigned to this driver profile.'
        : 'The assigned bus does not have a route configured.';

    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f4f8fc] px-4 py-10">
        <Card className="w-full max-w-lg text-center" padding="lg">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-brand-700">
            <Bus className="h-6 w-6" />
          </div>
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-navy-950">
            Driver profile unavailable
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">{message}</p>
          {!driver && (
            <p className="mt-3 text-xs leading-5 text-slate-500">
              For the demo, use a driver email from the staff roster, such as
              {' '}m.bennett@schoolride.edu.
            </p>
          )}
          <Button variant="primary" className="mt-6" onClick={onSignOut}>
            Return to home
          </Button>
        </Card>
      </main>
    );
  }

  const roster = students
    .filter((student) => student.busId === bus.id)
    .sort((first, second) => {
      const firstIndex = route.stops.findIndex((stop) => stop.id === first.stopId);
      const secondIndex = route.stops.findIndex((stop) => stop.id === second.stopId);
      return (firstIndex < 0 ? Number.MAX_SAFE_INTEGER : firstIndex) -
        (secondIndex < 0 ? Number.MAX_SAFE_INTEGER : secondIndex);
    });
  const boardedCount = roster.filter((student) => student.status === 'boarded').length;
  const waitingCount = roster.filter((student) => student.status === 'waiting').length;
  const completedStops = route.stops.filter((stop) => stop.status === 'completed').length;
  const nextStop =
    route.stops.find((stop) => stop.name === bus.nextStopName) ??
    route.stops.find((stop) => stop.status === 'next');
  const nextStopStudents = nextStop
    ? roster.filter((student) => student.stopId === nextStop.id)
    : [];
  const directionsUrl = nextStop
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
        `${nextStop.name}, ${nextStop.address}`
      )}`
    : undefined;
  const busStatus = getBusStatusMeta(bus.status);
  const schoolStop = route.stops.find(
    (stop) => stop.name.toLowerCase() === settings.schoolName.toLowerCase()
  );
  const storedTripSession = tripSessions[bus.id];
  const tripSession: TripSession =
    storedTripSession?.tripDate === getLocalDateString()
      ? storedTripSession
      : { status: 'not-started', tripDate: getLocalDateString() };
  const tripStatus = tripSession.status;
  const canControlTrip = bus.status !== 'maintenance';
  const transition = (nextStatus: TripStatus) => {
    setTripActionError('');
    if (!transitionTripStatus(bus.id, nextStatus)) {
      setTripActionError('That trip status change is no longer available. Refresh and try again.');
    }
  };
  const toggleBusDelay = () => {
    setDelayActionError('');
    const nextDelayMinutes = bus.status === 'delayed' ? null : 8;
    if (!setBusDelay(bus.id, nextDelayMinutes)) {
      setDelayActionError('The bus delay could not be updated. Refresh and try again.');
    }
  };
  const confirmEmergencySos = () => {
    setSosError('');
    if (!sendEmergencySos(bus.id, driver.id)) {
      setSosError('The SOS could not be sent. An active alert may already exist for this bus.');
      return;
    }
    setSosConfirmationOpen(false);
  };
  const tripStatusLabel = {
    'not-started': 'Ready to start',
    'in-progress': 'In progress',
    paused: 'Paused',
    completed: 'Completed',
  }[tripStatus];
  const tripStatusClass = {
    'not-started': 'bg-slate-100 text-slate-700',
    'in-progress': 'bg-emerald-50 text-emerald-700',
    paused: 'bg-amber-50 text-amber-700',
    completed: 'bg-sky-50 text-sky-700',
  }[tripStatus];
  const canStartOrResume = canControlTrip && (tripStatus === 'not-started' || tripStatus === 'paused');
  const canPause = canControlTrip && tripStatus === 'in-progress';
  const canEnd = canControlTrip && (tripStatus === 'in-progress' || tripStatus === 'paused');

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
              <p className="text-[11px] font-medium text-slate-500">Driver Portal</p>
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
          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-200">
                Today’s driver dashboard
              </p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                Good morning, {driver.name.split(' ')[0]}
              </h1>
              <p className="mt-2 flex items-center gap-2 text-sm text-slate-300">
                <CalendarDays className="h-4 w-4 text-sky-200" />
                {formatToday()} · {route.shift} shift
              </p>
            </div>
            <Badge className="w-fit bg-white/10 text-white" dotClassName="bg-emerald-400">
              {driver.status === 'active' ? 'On shift' : driver.status === 'on-break' ? 'On break' : 'Off duty'}
            </Badge>
          </div>
        </section>

        <section aria-label="Today’s trip summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Assigned bus"
            value={bus.number}
            subtext={bus.plateNumber}
            icon={<Bus className="h-5 w-5" />}
            accent="sky"
          />
          <StatCard
            label="Students onboard"
            value={`${boardedCount} / ${roster.length}`}
            subtext={`${waitingCount} waiting at stops`}
            icon={<Users className="h-5 w-5" />}
            accent="emerald"
          />
          <StatCard
            label="Next stop"
            value={nextStop?.name ?? bus.nextStopName}
            subtext={nextStop ? `Scheduled ${nextStop.scheduledTime}` : 'Check route schedule'}
            icon={<MapPin className="h-5 w-5" />}
            accent="amber"
          />
          <StatCard
            label="Route progress"
            value={`${Math.round(bus.routeProgress * 100)}%`}
            subtext={`${completedStops} of ${route.stops.length} stops completed`}
            icon={<RouteIcon className="h-5 w-5" />}
            accent="slate"
          />
        </section>

        <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <Card className="overflow-hidden p-0">
            <div className="bg-gradient-to-br from-sky-50 to-white p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Your assigned bus
                  </p>
                  <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-navy-950">
                    {bus.number}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">{bus.model}</p>
                </div>
                <Badge className={`${busStatus.bg} ${busStatus.text}`} dotClassName={busStatus.dot}>
                  {busStatus.label}
                </Badge>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white bg-white/80 p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                    Vehicle plate
                  </p>
                  <p className="mt-1 text-sm font-bold text-navy-950">{bus.plateNumber}</p>
                </div>
                <div className="rounded-2xl border border-white bg-white/80 p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                    Seats occupied
                  </p>
                  <p className="mt-1 text-sm font-bold text-navy-950">
                    {bus.occupied} / {bus.capacity}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Button
                  variant={bus.status === 'delayed' ? 'secondary' : 'amber'}
                  size="sm"
                  disabled={
                    !canControlTrip || (bus.status !== 'on-time' && bus.status !== 'delayed')
                  }
                  onClick={toggleBusDelay}
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {bus.status === 'delayed' ? 'Clear delay' : 'Report 8-minute delay'}
                </Button>
                <span className="text-[11px] text-slate-500">
                  Parents assigned to this bus are notified immediately.
                </span>
              </div>
              {delayActionError && (
                <p role="alert" className="mt-2 text-xs font-medium text-rose-700">
                  {delayActionError}
                </p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Button
                  variant="danger"
                  size="sm"
                  disabled={hasActiveSos}
                  onClick={() => {
                    setSosError('');
                    setSosConfirmationOpen(true);
                  }}
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {hasActiveSos ? 'SOS alert active' : 'Emergency SOS'}
                </Button>
                <span className="text-[11px] text-slate-500">
                  Sends an in-app critical alert to dispatch and this bus’s parents.
                </span>
              </div>
              {hasActiveSos && (
                <p role="status" className="mt-2 text-xs font-semibold text-rose-700">
                  School dispatch and registered parents have an active SOS alert.
                </p>
              )}
              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-600">Route progress</span>
                  <span className="font-bold tabular-nums text-navy-950">
                    {Math.round(bus.routeProgress * 100)}%
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Route progress"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(bus.routeProgress * 100)}
                  className="h-2.5 overflow-hidden rounded-full bg-sky-100"
                >
                  <div
                    className="h-full rounded-full bg-brand-500 transition-all"
                    style={{ width: `${Math.min(100, Math.max(0, bus.routeProgress * 100))}%` }}
                  />
                </div>
              </div>
            </div>
          </Card>

          <Card padding="none" className="overflow-hidden">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Today’s trip
                </p>
                <h2 className="mt-1 text-lg font-bold text-navy-950">{route.name}</h2>
                <p className="mt-1 text-xs text-slate-500">
                  {route.code} · {route.distanceKm} km · about {route.estimatedDurationMin} min
                </p>
              </div>
              <Badge className="bg-slate-100 text-slate-700">{route.shift} route</Badge>
            </div>
            <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Trip status
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <Badge className={tripStatusClass} dotClassName={tripStatus === 'in-progress' ? 'bg-emerald-500' : undefined}>
                      {tripStatusLabel}
                    </Badge>
                    {tripSession.startedAt && (
                      <span className="text-[11px] text-slate-500">
                        Started {tripSession.startedAt}
                      </span>
                    )}
                    {tripStatus === 'completed' && tripSession.completedAt && (
                      <span className="text-[11px] text-slate-500">
                        Ended {tripSession.completedAt}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={!canStartOrResume}
                    onClick={() => transition('in-progress')}
                  >
                    <Play className="h-3.5 w-3.5" />
                    {tripStatus === 'paused' ? 'Resume Trip' : 'Start Trip'}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={!canPause}
                    onClick={() => transition('paused')}
                  >
                    <Pause className="h-3.5 w-3.5" />
                    Pause Trip
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    disabled={!canEnd}
                    onClick={() => transition('completed')}
                  >
                    <Square className="h-3.5 w-3.5" />
                    End Trip
                  </Button>
                </div>
              </div>
              {tripStatus === 'completed' && (
                <p className="mt-2 text-xs text-slate-500">
                  This trip is complete. Its route position will remain saved for today.
                </p>
              )}
              {tripActionError && (
                <p role="alert" className="mt-2 text-xs font-medium text-rose-700">
                  {tripActionError}
                </p>
              )}
              {!canControlTrip && (
                <p className="mt-2 text-xs text-rose-700">
                  Trip controls are unavailable while this bus is in maintenance.
                </p>
              )}
            </div>
            <div className="grid gap-0 sm:grid-cols-2">
              <div className="flex items-start gap-3 border-b border-slate-100 p-5 sm:border-b-0 sm:border-r sm:px-6">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-brand-700">
                  <Clock3 className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-medium text-slate-500">Next stop ETA</p>
                  <p className="mt-1 text-lg font-bold text-navy-950">
                    {bus.etaNextStopMin <= 0
                      ? 'Arriving'
                      : `${bus.etaNextStopMin} min${bus.etaNextStopMin === 1 ? '' : 's'}`}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {nextStop?.name ?? bus.nextStopName}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-5 sm:px-6">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <CheckCircle2 className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-medium text-slate-500">School arrival</p>
                  <p className="mt-1 text-lg font-bold text-navy-950">
                    {schoolStop?.dropOffTime ??
                      schoolStop?.pickupTime ??
                      schoolStop?.scheduledTime ??
                      'See route schedule'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{settings.schoolName}</p>
                </div>
              </div>
            </div>
            <div className="border-t border-slate-100 px-5 py-3 sm:px-6">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="text-slate-500">Today’s route schedule</span>
                <span className="font-semibold text-slate-700">
                  {route.stops[0]?.pickupTime ?? route.stops[0]?.scheduledTime ?? '—'} –{' '}
                  {schoolStop?.dropOffTime ??
                    schoolStop?.pickupTime ??
                    schoolStop?.scheduledTime ??
                    '—'}
                </span>
              </div>
            </div>
          </Card>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <Card padding="none" className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-navy-950">Assigned route map</h2>
                <p className="mt-1 text-xs text-slate-500">
                  {route.code} · {route.name} · Bus position and scheduled stops
                </p>
              </div>
              <Badge className="bg-sky-50 text-sky-700" dotClassName="bg-sky-500">
                Live route
              </Badge>
            </div>
            <LeafletFleetMap
              buses={[bus]}
              routes={[route]}
              schoolName={settings.schoolName}
              selectedBusId={bus.id}
              highlightedStopId={nextStop?.id}
              showLabels
              height={340}
            />
          </Card>

          <Card className="flex flex-col justify-between border-sky-100 bg-gradient-to-br from-white to-sky-50/70">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Navigation
                  </p>
                  <h2 className="mt-2 text-xl font-bold text-navy-950">
                    {nextStop?.name ?? bus.nextStopName}
                  </h2>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-brand-700">
                  <Navigation className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-2 flex items-start gap-2 text-sm leading-5 text-slate-600">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                {nextStop?.address ?? 'Stop address unavailable'}
              </p>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white bg-white/80 p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                    ETA
                  </p>
                  <p className="mt-1 text-sm font-bold text-navy-950">
                    {bus.etaNextStopMin <= 0
                      ? 'Arriving'
                      : `${bus.etaNextStopMin} min${bus.etaNextStopMin === 1 ? '' : 's'}`}
                  </p>
                </div>
                <div className="rounded-xl border border-white bg-white/80 p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                    Scheduled
                  </p>
                  <p className="mt-1 text-sm font-bold text-navy-950">
                    {nextStop?.pickupTime ?? nextStop?.scheduledTime ?? '—'}
                  </p>
                  {nextStop?.dropOffTime && (
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Drop-off {nextStop.dropOffTime}
                    </p>
                  )}
                </div>
              </div>
              <div className="mt-4 rounded-xl border border-sky-100 bg-white/80 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Students at this stop
                </p>
                {nextStopStudents.length ? (
                  <ul className="mt-2 space-y-1.5">
                    {nextStopStudents.map((student) => (
                      <li key={student.id} className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-800">{student.name}</span>
                        <span className="text-slate-500">{student.grade}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-xs text-slate-600">
                    {nextStop?.name.toLowerCase() === settings.schoolName.toLowerCase()
                      ? 'School destination'
                      : 'No students assigned to this stop'}
                  </p>
                )}
              </div>
            </div>
            {directionsUrl ? (
              <a
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-400/50"
                aria-label={`Open directions to ${nextStop?.name} in Google Maps`}
              >
                <Navigation className="h-4 w-4" />
                Open directions
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : (
              <p className="mt-5 text-xs text-slate-500">Navigation is unavailable for this stop.</p>
            )}
          </Card>
        </section>

        <section className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <Card padding="none" className="overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 className="text-base font-bold text-navy-950">Stop-by-stop pickup order</h2>
              <p className="mt-1 text-xs text-slate-500">
                {route.code} · {route.stops.length} scheduled stops
              </p>
            </div>
            <ol className="divide-y divide-slate-100">
              {route.stops.map((stop, index) => {
                const isNext = stop.name === (nextStop?.name ?? bus.nextStopName);
                const isCompleted = stop.status === 'completed' && !isNext;
                const stopStudents = roster.filter((student) => student.stopId === stop.id);
                return (
                  <li key={stop.id} className="flex items-start gap-3 px-5 py-3.5">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                        isCompleted
                          ? 'bg-emerald-50 text-emerald-700'
                          : isNext
                            ? 'bg-sky-100 text-brand-700'
                            : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <span className="text-xs font-bold">{index + 1}</span>
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-semibold text-slate-800">{stop.name}</p>
                        {isNext && <Badge className="bg-sky-50 text-sky-700">Next stop</Badge>}
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Pickup {stop.pickupTime ?? stop.scheduledTime}
                        {stop.dropOffTime ? ` · Drop-off ${stop.dropOffTime}` : ''} · {stop.address}
                      </p>
                      {stopStudents.length ? (
                        <ul className="mt-2 space-y-1">
                            {stopStudents.map((student) => (
                              <li key={student.id} className="flex items-center gap-2 text-xs">
                                <Users className="h-3 w-3 shrink-0 text-brand-600" />
                                <span className="font-medium text-slate-700">{student.name}</span>
                                <span className="text-slate-400">{student.grade}</span>
                              </li>
                            ))}
                        </ul>
                      ) : (
                        <p className="mt-2 text-[11px] text-slate-400">
                            {stop.name.toLowerCase() === settings.schoolName.toLowerCase()
                              ? 'School destination'
                              : 'No students assigned'}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0">
                      <Badge
                        className={
                            isCompleted
                              ? 'bg-emerald-50 text-emerald-700'
                              : isNext
                                ? 'bg-sky-50 text-sky-700'
                                : stop.status === 'delayed'
                                  ? 'bg-amber-50 text-amber-700'
                                  : 'bg-slate-100 text-slate-600'
                        }
                      >
                        {isCompleted ? 'Done' : isNext ? 'Next' : stop.status === 'delayed' ? 'Delayed' : 'Upcoming'}
                      </Badge>
                    </span>
                  </li>
                );
              })}
            </ol>
          </Card>

          <Card padding="none" className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-navy-950">Today’s student roster</h2>
                <p className="mt-1 text-xs text-slate-500">
                  {roster.length} students assigned to {bus.number}
                </p>
              </div>
              <Badge className="bg-emerald-50 text-emerald-700" dotClassName="bg-emerald-500">
                {boardedCount} boarded
              </Badge>
            </div>
            {roster.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <Users className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-2 text-sm font-semibold text-slate-800">No students assigned</p>
                <p className="mt-1 text-xs text-slate-500">
                  Contact your transport coordinator if this looks incorrect.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] text-left">
                  <thead className="bg-slate-50 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Order</th>
                      <th className="px-5 py-3">Student</th>
                      <th className="px-4 py-3">Pickup stop</th>
                      <th className="px-4 py-3">Planned time</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-5 py-3">Check-in</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {roster.map((student, index) => {
                      const status = getStudentStatusMeta(student.status);
                      const checkIn =
                        student.status === 'dropped-off'
                          ? student.droppedOffAt
                          : student.boardedAt;
                      const stopIndex = route.stops.findIndex((stop) => stop.id === student.stopId);
                      const pickupStop = route.stops[stopIndex];
                      return (
                        <tr key={student.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3.5 text-xs font-bold tabular-nums text-brand-700">
                            {String(index + 1).padStart(2, '0')}
                          </td>
                          <td className="px-5 py-3.5">
                            <p className="text-sm font-semibold text-slate-900">{student.name}</p>
                            <p className="mt-0.5 text-[11px] text-slate-500">
                              {student.grade} · Room {student.homeroom}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate-600">{student.stopName}</td>
                          <td className="px-4 py-3.5 text-xs tabular-nums text-slate-600">
                            {pickupStop?.pickupTime ?? pickupStop?.scheduledTime ?? '—'}
                          </td>
                          <td className="px-4 py-3.5">
                            <Badge className={`${status.bg} ${status.text}`} dotClassName={status.dot}>
                              {status.label}
                            </Badge>
                          </td>
                          <td className="px-5 py-3.5 text-xs tabular-nums text-slate-600">
                            {checkIn ?? '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <div className="flex items-center gap-2 border-t border-slate-100 px-5 py-3 text-[11px] text-slate-500">
              <ArrowRight className="h-3.5 w-3.5 text-brand-600" />
              Student records shown for today’s assigned bus only.
            </div>
          </Card>
        </section>
      </main>
      <Modal
        open={sosConfirmationOpen}
        onClose={() => setSosConfirmationOpen(false)}
        title="Send emergency SOS?"
        subtitle="This will alert school dispatch and parents registered to this bus."
        maxWidth="sm"
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
            <p className="font-semibold">{bus.number} · {route.code}</p>
            <p className="mt-1 text-xs leading-5">
              Last known location: {bus.nextStopName} · {Math.round(bus.routeProgress * 100)}% route progress.
            </p>
            <p className="mt-2 text-xs leading-5">
              This demo sends an in-app alert only; it does not contact emergency services.
            </p>
          </div>
          {sosError && (
            <p role="alert" className="text-xs font-medium text-rose-700">
              {sosError}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setSosConfirmationOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmEmergencySos}>
              <AlertTriangle className="h-4 w-4" />
              Send SOS alert
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
