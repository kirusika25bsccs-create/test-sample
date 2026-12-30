import { useState } from 'react';
import {
  Bus,
  BadgeCheck,
  BusFront,
  BellRing,
  CalendarDays,
  Check,
  CircleDashed,
  ChevronDown,
  Clock3,
  MapPin,
  MapPinned,
  Phone,
  ShieldCheck,
  Timer,
  UserRound,
} from 'lucide-react';
import { useApp } from '@/app/AppContext';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { LeafletFleetMap } from '@/components/map/LeafletFleetMap';
import {
  formatEta,
  getBusStatusMeta,
  getAlertSeverityMeta,
  getLocalDateString,
  getProgressAlongPathToPoint,
  getStudentStatusMeta,
} from '@/utils/format';

function formatTripDate(dateValue: string): string {
  const [year, month, day] = dateValue.split('-').map(Number);
  if (!year || !month || !day) return 'Date not recorded';

  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(year, month - 1, day));
}

interface ParentDashboardProps {
  parentEmail: string;
  onSignOut: () => void;
}

export function ParentDashboard({ parentEmail, onSignOut }: ParentDashboardProps) {
  const { students, buses, routes, drivers, settings, alerts } = useApp();
  const linkedStudents = students.filter(
    (student) => student.parentEmail.toLowerCase() === parentEmail.toLowerCase()
  );
  const [selectedStudentId, setSelectedStudentId] = useState(linkedStudents[0]?.id ?? '');
  const student = linkedStudents.find((item) => item.id === selectedStudentId);

  if (!student) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f4f8fc] px-4 py-10">
        <Card className="w-full max-w-lg text-center" padding="lg">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-brand-700">
            <UserRound className="h-6 w-6" />
          </div>
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-navy-950">
            No linked student found
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            We couldn’t find a student profile linked to this email. Please check with your school
            administrator.
          </p>
          <button
            onClick={onSignOut}
            className="mt-6 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            Return to home
          </button>
        </Card>
      </main>
    );
  }

  const bus = buses.find((item) => item.id === student.busId);
  const route = routes.find((item) => item.id === student.routeId);
  const driver = bus ? drivers.find((item) => item.id === bus.driverId) : undefined;
  const latestBusDelayAlert = alerts.find(
    (alert) => alert.category === 'delay' && alert.busId === student.busId
  );
  const campusStop = route?.stops.find(
    (stop) => stop.name.toLowerCase() === settings.schoolName.toLowerCase()
  );
  const studentStatus = getStudentStatusMeta(student.status);
  const busStatus = bus
    ? getBusStatusMeta(
        latestBusDelayAlert
          ? latestBusDelayAlert.resolved
            ? 'on-time'
            : 'delayed'
          : bus.status
      )
    : undefined;
  const delayMinutes = latestBusDelayAlert
    ? latestBusDelayAlert.resolved
      ? 0
      : (latestBusDelayAlert.delayMinutes ?? bus?.delayMinutes ?? 0)
    : bus?.status === 'delayed'
      ? bus.delayMinutes
      : 0;
  const pickupStop = route?.stops.find((stop) => stop.id === student.stopId);
  const estimatedArrivalStop =
    student.status === 'waiting' ? pickupStop : student.status === 'boarded' ? campusStop : undefined;
  const currentProgress = bus?.routeProgress ?? 0;
  const arrivalProgress =
    route && estimatedArrivalStop
      ? getProgressAlongPathToPoint(route.path, estimatedArrivalStop.position)
      : undefined;
  const arrivalDistanceKm =
    route && arrivalProgress !== undefined
      ? Math.max(0, arrivalProgress - currentProgress) * route.distanceKm
      : undefined;
  const arrivalMinutes =
    bus && arrivalDistanceKm !== undefined && bus.speedKmh > 0
      ? Math.max(1, Math.ceil((arrivalDistanceKm / bus.speedKmh) * 60) + bus.delayMinutes)
      : undefined;
  const pickupProgress =
    route && pickupStop
      ? getProgressAlongPathToPoint(route.path, pickupStop.position)
      : undefined;
  const distanceFromPickupKm =
    bus && route && pickupProgress !== undefined
      ? Math.abs(currentProgress - pickupProgress) * route.distanceKm
      : undefined;
  const busPastPickupStop =
    pickupProgress !== undefined && currentProgress > pickupProgress;
  const arrivalLabel =
    student.status === 'waiting'
      ? busPastPickupStop
        ? 'Stop passed'
        : arrivalMinutes !== undefined
          ? formatEta(arrivalMinutes)
          : 'Unavailable'
      : student.status === 'boarded'
        ? arrivalMinutes !== undefined
          ? formatEta(arrivalMinutes)
          : 'Unavailable'
        : student.status === 'dropped-off'
          ? 'Arrived'
          : 'Not riding';
  const boardingConfirmed =
    (student.status === 'boarded' || student.status === 'dropped-off') &&
    Boolean(student.boardedAt);
  const dropOffConfirmed =
    student.status === 'dropped-off' && Boolean(student.droppedOffAt);
  const tripDate = formatTripDate(getLocalDateString());
  const boardingDate = boardingConfirmed
    ? student.boardedOn
      ? formatTripDate(student.boardedOn)
      : 'Date not recorded'
    : tripDate;
  const dropOffDate = dropOffConfirmed
    ? student.droppedOffOn
      ? formatTripDate(student.droppedOffOn)
      : 'Date not recorded'
    : tripDate;
  const tripStatusLabel =
    student.status === 'dropped-off'
      ? 'Trip completed'
      : student.status === 'absent'
        ? 'Not riding'
        : 'Live trip';
  const routeNotifications = alerts
    .filter(
      (alert) => {
        if (alert.resolved) return false;
        if (alert.studentId) {
          return (
            alert.studentId === student.id &&
            (!alert.recipientEmail ||
              alert.recipientEmail.toLowerCase() === parentEmail.toLowerCase())
          );
        }
        if (alert.category === 'attendance') return false;

        return (
          alert.busId
            ? alert.busId === student.busId
            : alert.routeCode === 'ALL' || Boolean(route && alert.routeCode === route.code)
        );
      }
    )
    .slice(0, 4);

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
              <p className="text-[11px] font-medium text-slate-500">Parent Portal</p>
            </div>
          </div>
          <button
            onClick={onSignOut}
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 sm:text-sm"
          >
            Sign out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-[#164e78] px-5 py-7 text-white shadow-card sm:px-8 sm:py-9">
          <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-sky-400/15 blur-3xl" />
          <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-200">
                Parent dashboard
              </p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                Good morning, {student.parentName.split(' ')[0]}
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">
                Here’s the latest for {student.name}’s ride to {settings.schoolName}.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {linkedStudents.length > 1 && (
                <label className="relative">
                  <span className="sr-only">Choose a child</span>
                  <select
                    value={student.id}
                    onChange={(event) => setSelectedStudentId(event.target.value)}
                    className="h-10 appearance-none rounded-xl border border-white/20 bg-white/10 pl-3 pr-9 text-sm font-medium text-white outline-none focus:ring-2 focus:ring-sky-300"
                  >
                    {linkedStudents.map((item) => (
                      <option key={item.id} value={item.id} className="text-navy-900">
                        {item.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-100" />
                </label>
              )}
              <Badge className={`${studentStatus.bg} ${studentStatus.text}`} dotClassName={studentStatus.dot}>
                {studentStatus.label}
              </Badge>
            </div>
          </div>
        </section>

        <section aria-label="Trip summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <Card className="relative overflow-hidden border-sky-100 bg-gradient-to-br from-white to-sky-50/80">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Estimated arrival
                </p>
                <p className="mt-3 text-2xl font-extrabold tracking-tight text-navy-950">
                  {arrivalLabel}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {student.status === 'waiting'
                    ? `At ${student.stopName}`
                    : student.status === 'boarded'
                      ? `At ${settings.schoolName}`
                      : 'Today’s trip'}
                </p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-100 text-brand-700">
                <Timer className="h-5 w-5" />
              </span>
            </div>
            {bus && estimatedArrivalStop && (
              <p className="mt-4 border-t border-sky-100 pt-3 text-[11px] leading-5 text-slate-500">
                Estimate based on simulated route progress, bus speed, and delay.
              </p>
            )}
          </Card>

          <Card className="relative overflow-hidden border-indigo-100 bg-gradient-to-br from-white to-indigo-50/60">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Distance from pickup
                </p>
                <p className="mt-3 text-2xl font-extrabold tracking-tight text-navy-950 tabular-nums">
                  {distanceFromPickupKm !== undefined ? `${distanceFromPickupKm.toFixed(1)} km` : 'Unavailable'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {busPastPickupStop ? 'Bus is past the pickup stop' : `From ${student.stopName}`}
                </p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
                <MapPinned className="h-5 w-5" />
              </span>
            </div>
            <p className="mt-4 border-t border-indigo-100 pt-3 text-[11px] leading-5 text-slate-500">
              Distance follows the assigned route, not a straight-line estimate.
            </p>
          </Card>

          <Card className="relative overflow-hidden border-emerald-100 bg-gradient-to-br from-white to-emerald-50/60 sm:col-span-2 xl:col-span-1">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Current bus status
                </p>
                <p className="mt-3 text-2xl font-extrabold tracking-tight text-navy-950">
                  {busStatus?.label ?? 'Unavailable'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {bus?.number ?? 'No bus assigned'}
                  {delayMinutes > 0
                    ? ` · ${delayMinutes} min behind`
                    : bus?.speedKmh
                      ? ` · ${bus.speedKmh} km/h`
                      : ''}
                </p>
              </div>
              <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
                busStatus ? `${busStatus.bg} ${busStatus.text}` : 'bg-slate-100 text-slate-500'
              }`}>
                <BusFront className="h-5 w-5" />
              </span>
            </div>
            <div className="mt-4 flex items-center gap-2 border-t border-emerald-100 pt-3 text-[11px] text-slate-500">
              <span className={`h-2 w-2 rounded-full ${busStatus?.dot ?? 'bg-slate-400'}`} />
              {bus?.lastUpdated ? `Updated ${bus.lastUpdated}` : 'No live update available'}
            </div>
          </Card>
        </section>

        <section aria-label="Boarding and drop-off confirmations" className="grid gap-4 lg:grid-cols-2">
          <Card className="border-emerald-100 bg-gradient-to-br from-white to-emerald-50/60">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <Bus className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-navy-950">Boarding confirmation</h2>
                  <p className="mt-0.5 text-xs text-slate-500">{student.name}</p>
                </div>
              </div>
              <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                boardingConfirmed
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}>
                {boardingConfirmed ? <BadgeCheck className="h-3.5 w-3.5" /> : <CircleDashed className="h-3.5 w-3.5" />}
                {boardingConfirmed ? 'Verified' : 'Pending'}
              </span>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-emerald-100 pt-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Boarded at</p>
                <p className="mt-1 text-lg font-bold tabular-nums text-navy-950">
                  {boardingConfirmed ? student.boardedAt : 'Not recorded'}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Trip date</p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900">
                  <CalendarDays className="h-3.5 w-3.5 text-emerald-700" />
                  {boardingDate}
                </p>
              </div>
            </div>
            <p className="mt-3 text-[11px] text-slate-500">
              {boardingConfirmed
                ? `Boarding check-in recorded for ${student.name}.`
                : 'Boarding has not been confirmed by the trip roster.'}
            </p>
          </Card>

          <Card className="border-sky-100 bg-gradient-to-br from-white to-sky-50/70">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-100 text-brand-700">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-navy-950">Drop-off confirmation</h2>
                  <p className="mt-0.5 text-xs text-slate-500">{student.name}</p>
                </div>
              </div>
              <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                dropOffConfirmed
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-100 text-slate-600'
              }`}>
                {dropOffConfirmed ? <BadgeCheck className="h-3.5 w-3.5" /> : <CircleDashed className="h-3.5 w-3.5" />}
                {dropOffConfirmed ? 'Verified' : 'Pending'}
              </span>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-sky-100 pt-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Dropped off at</p>
                <p className="mt-1 text-lg font-bold tabular-nums text-navy-950">
                  {dropOffConfirmed ? student.droppedOffAt : 'Not recorded'}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Trip date</p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900">
                  <CalendarDays className="h-3.5 w-3.5 text-brand-700" />
                  {dropOffDate}
                </p>
              </div>
            </div>
            <p className="mt-3 text-[11px] text-slate-500">
              {dropOffConfirmed
                ? `Drop-off check-in recorded for ${student.name}.`
                : 'Drop-off confirmation will appear when recorded by the trip roster.'}
            </p>
          </Card>
        </section>

        <Card padding="none" className="overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-brand-700">
                <BellRing className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-navy-950">Live trip notifications</h2>
                <p className="mt-0.5 text-xs text-slate-500">Updates for {student.name}</p>
              </div>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500">
              {routeNotifications.length} updates
            </span>
          </div>
          {routeNotifications.length > 0 ? (
            <div
              aria-live="polite"
              aria-relevant="additions text"
              className="divide-y divide-slate-100"
            >
              {routeNotifications.map((alert) => {
                const severity = getAlertSeverityMeta(alert.severity);
                return (
                  <div key={alert.id} className="flex items-start gap-3 px-5 py-4 sm:px-6">
                    <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${severity.bg} ${severity.text}`}>
                      <BellRing className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-navy-900">{alert.title}</p>
                        <Badge className={`${severity.bg} ${severity.text}`}>{severity.label}</Badge>
                      </div>
                      <p className="mt-1 text-xs leading-5 text-slate-600">{alert.message}</p>
                      <p className="mt-1.5 text-[10px] text-slate-400">
                        {alert.timestamp} · {alert.category.replace('-', ' ')}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="px-5 py-7 text-center">
              <p className="text-sm font-semibold text-navy-900">No new route updates</p>
              <p className="mt-1 text-xs text-slate-500">Important trip notifications will appear here.</p>
            </div>
          )}
        </Card>

        <section className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
          <Card className="overflow-hidden" padding="none">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-base font-bold text-navy-950">Today’s ride</h2>
                <p className="mt-0.5 text-xs text-slate-500">{route?.code} · {route?.name}</p>
              </div>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                student.status === 'absent'
                  ? 'bg-slate-100 text-slate-600'
                  : 'bg-emerald-50 text-emerald-700'
              }`}>
                <span className={`h-2 w-2 rounded-full ${
                  student.status === 'absent' ? 'bg-slate-400' : 'bg-emerald-500'
                }`} />
                {tripStatusLabel}
              </span>
            </div>

            <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
              <div className="rounded-2xl bg-sky-50/80 p-5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <Clock3 className="h-4 w-4 text-brand-700" />
                  {student.status === 'boarded' || student.status === 'waiting'
                    ? 'Next stop arrival'
                    : 'Trip status'}
                </div>
                <p className="mt-3 text-3xl font-extrabold tracking-tight text-navy-950">
                  {student.status === 'dropped-off'
                    ? 'Arrived'
                    : student.status === 'absent'
                      ? 'Not riding'
                      : bus
                        ? formatEta(bus.etaNextStopMin)
                        : 'Unavailable'}
                </p>
                <p className="mt-1 text-sm font-medium text-slate-600">
                  {student.status === 'dropped-off'
                    ? 'Drop-off confirmed'
                    : student.status === 'absent'
                      ? 'No trip recorded today'
                      : bus?.nextStopName ?? 'Route information unavailable'}
                </p>
                <div className="mt-5 flex items-center gap-2 border-t border-sky-100 pt-4 text-xs text-slate-500">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-700" />
                  {student.status === 'boarded'
                    ? `Scheduled school arrival: ${
                        campusStop?.dropOffTime ??
                        campusStop?.pickupTime ??
                        campusStop?.scheduledTime ??
                        'See route schedule'
                      }`
                    : student.status === 'waiting'
                      ? `Pickup: ${student.stopName}`
                      : student.status === 'dropped-off'
                        ? `Drop-off confirmed at ${student.droppedOffAt ?? 'time unavailable'}`
                        : 'No active trip'}
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-slate-100 bg-white p-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Boarding status
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${studentStatus.bg} ${studentStatus.text}`}>
                      {student.status === 'boarded' ? <Check className="h-5 w-5" /> : <CalendarDays className="h-5 w-5" />}
                    </span>
                    <div>
                      <p className="font-bold text-navy-950">{studentStatus.label}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {student.status === 'boarded' && student.boardedAt
                          ? `Checked in at ${student.boardedAt}`
                          : student.status === 'dropped-off' && student.droppedOffAt
                            ? `Drop-off confirmed at ${student.droppedOffAt}`
                            : student.status === 'waiting'
                              ? `Pickup at ${student.stopName}`
                              : 'Absent today'}
                      </p>
                    </div>
                  </div>
                </div>
                {route && (
                  <div className="mt-6">
                    <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-slate-500">
                      <span>Route progress</span>
                      <span>{Math.round((bus?.routeProgress ?? 0) * 100)}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-brand-500 transition-all"
                        style={{ width: `${Math.round((bus?.routeProgress ?? 0) * 100)}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Card>

          <Card padding="none" className="overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
              <h2 className="text-base font-bold text-navy-950">Child profile</h2>
              <p className="mt-0.5 text-xs text-slate-500">Student and route details</p>
            </div>
            <div className="p-5 sm:p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-lg font-bold text-brand-800">
                  {student.initials}
                </div>
                <div className="min-w-0">
                  <h3 className="truncate text-lg font-bold text-navy-950">{student.name}</h3>
                  <p className="mt-0.5 text-sm text-slate-500">{student.grade} · Homeroom {student.homeroom}</p>
                </div>
              </div>

              <div className="mt-6 space-y-4 border-t border-slate-100 pt-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-brand-700">
                    <Bus className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Assigned bus</p>
                    <p className="mt-0.5 text-sm font-semibold text-navy-900">{bus?.number ?? 'Not assigned'}</p>
                  </div>
                  <span className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-600">
                    {route?.code ?? '—'}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                    <UserRound className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Driver</p>
                    <p className="mt-0.5 truncate text-sm font-semibold text-navy-900">{driver?.name ?? 'Driver unavailable'}</p>
                    {driver?.phone && <p className="mt-0.5 text-xs text-slate-500">{driver.phone}</p>}
                  </div>
                  {driver?.phone && (
                    <a
                      href={`tel:${driver.phone}`}
                      aria-label={`Call driver ${driver.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                    >
                      <Phone className="h-4 w-4" />
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Pickup stop</p>
                    <p className="mt-0.5 truncate text-sm font-semibold text-navy-900">{student.stopName}</p>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </section>

        {bus && route && (
          <section className="space-y-3">
            <div className="px-1">
              <h2 className="text-base font-bold text-navy-950">Live route map</h2>
              <p className="mt-1 text-xs text-slate-500">
                Follow {bus.number}, the pickup stop, and the school campus.
              </p>
            </div>
            <LeafletFleetMap
              buses={[bus]}
              routes={[route]}
              schoolName={settings.schoolName}
              selectedBusId={bus.id}
              highlightedStopId={student.stopId}
              height={340}
            />
          </section>
        )}

        <Card padding="none" className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
            <div>
              <h2 className="text-base font-bold text-navy-950">Your route</h2>
              <p className="mt-0.5 text-xs text-slate-500">Stops along {route?.name ?? 'the assigned route'}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Student updates are shared with your school
            </span>
          </div>
          <div className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-4 sm:p-6">
            {(route?.stops ?? []).map((stop, index) => {
              const isStudentStop = stop.id === student.stopId;
              const isCampus = stop.name.toLowerCase() === settings.schoolName.toLowerCase();
              const isCompleted = stop.status === 'completed';

              return (
                <div
                  key={stop.id}
                  className={`relative rounded-2xl border p-4 ${
                    isStudentStop
                      ? 'border-brand-300 bg-brand-50/70'
                      : isCampus
                        ? 'border-emerald-200 bg-emerald-50/50'
                        : 'border-slate-100 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                      isCompleted ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {isCompleted ? <Check className="h-3.5 w-3.5" /> : index + 1}
                    </span>
                    {isStudentStop && (
                      <span className="rounded-full bg-brand-100 px-2 py-1 text-[10px] font-bold text-brand-800">
                        Your stop
                      </span>
                    )}
                    {isCampus && (
                      <span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-800">
                        School
                      </span>
                    )}
                  </div>
                  <p className="mt-3 line-clamp-2 text-sm font-semibold text-navy-900">{stop.name}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Pickup {stop.pickupTime ?? stop.scheduledTime}
                    {stop.dropOffTime ? ` · Drop-off ${stop.dropOffTime}` : ''}
                  </p>
                </div>
              );
            })}
          </div>
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-3 px-1 pb-2 text-xs text-slate-500">
          <span>Route status refreshes with the live trip feed.</span>
          <span>For schedule changes, contact your school transport office.</span>
        </div>
      </main>
    </div>
  );
}
