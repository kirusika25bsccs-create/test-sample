import { useState } from 'react';
import { Clock, MapPin, Navigation, Route as RouteIcon, Settings2, Users } from 'lucide-react';
import { useApp } from '@/app/AppContext';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { RouteManagementModal } from '@/features/routes/RouteManagementModal';
import { formatEta, getBusStatusMeta } from '@/utils/format';

export function RoutesView() {
  const { routes, buses, drivers, students, openBusOnMap, saveRoute, deleteRoute } = useApp();
  const [selectedRouteId, setSelectedRouteId] = useState<string>(routes[0].id);
  const [routeManagerOpen, setRouteManagerOpen] = useState(false);

  const selectedRoute = routes.find((r) => r.id === selectedRouteId) ?? routes[0];
  const assignedBus = buses.find((b) => b.routeId === selectedRoute.id && b.status !== 'maintenance');
  const assignedDriver = assignedBus
    ? drivers.find((d) => d.id === assignedBus.driverId)
    : undefined;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Route selector list */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="px-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Bus Routes ({routes.length})
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setRouteManagerOpen(true)}
          >
            <Settings2 className="h-3.5 w-3.5" />
            Manage routes
          </Button>
        </div>
        {routes.map((route) => {
          const isSelected = route.id === selectedRoute.id;
          const bus = buses.find((b) => b.routeId === route.id && b.status !== 'maintenance');
          const busMeta = bus ? getBusStatusMeta(bus.status) : null;
          const totalStudents = route.stops.reduce(
            (max, s) => Math.max(max, s.studentCount),
            0
          );

          return (
            <button
              key={route.id}
              onClick={() => setSelectedRouteId(route.id)}
              className={`w-full rounded-2xl border p-4 text-left transition-all ${
                isSelected
                  ? 'border-slate-900 bg-white shadow-card ring-1 ring-slate-900'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold text-white"
                    style={{ backgroundColor: route.color }}
                  >
                    {route.code.replace('RT-', '')}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{route.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {route.code} · {route.distanceKm} km · {route.estimatedDurationMin} min
                    </p>
                  </div>
                </div>
                {busMeta && (
                  <Badge className={`${busMeta.bg} ${busMeta.text}`} dotClassName={busMeta.dot}>
                    {busMeta.label}
                  </Badge>
                )}
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {route.stops.length} stops
                </span>
                <span className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-slate-400" />
                  {totalStudents} riders
                </span>
                <span className="font-semibold text-slate-700">{bus?.number ?? 'Unassigned'}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Route detail & stop timeline */}
      <Card className="lg:col-span-2" padding="lg">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <div className="flex items-center gap-2.5">
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: selectedRoute.color }}
              />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {selectedRoute.code} · {selectedRoute.shift} Shift
              </span>
            </div>
            <h2 className="mt-1 text-xl font-bold text-slate-900">{selectedRoute.name}</h2>
            <p className="mt-1 text-xs text-slate-500">
              {selectedRoute.distanceKm} km total corridor · Est. duration{' '}
              {selectedRoute.estimatedDurationMin} mins
              {assignedDriver ? ` · Driven by ${assignedDriver.name}` : ''}
            </p>
          </div>
          {assignedBus && (
            <Button variant="primary" size="sm" onClick={() => openBusOnMap(assignedBus.id)}>
              <Navigation className="h-3.5 w-3.5" />
              Track {assignedBus.number} Live
            </Button>
          )}
        </div>

        {/* Summary pills */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3.5">
            <RouteIcon className="h-5 w-5 text-brand-600" />
            <div>
              <p className="text-[11px] font-medium text-slate-500">Total Stops</p>
              <p className="text-sm font-bold text-slate-900 tabular-nums">
                {selectedRoute.stops.length} stations
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3.5">
            <Clock className="h-5 w-5 text-sky-600" />
            <div>
              <p className="text-[11px] font-medium text-slate-500">Progress</p>
              <p className="text-sm font-bold text-slate-900 tabular-nums">
                {assignedBus ? `${Math.round(assignedBus.routeProgress * 100)}% completed` : 'Idle'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3.5">
            <Users className="h-5 w-5 text-emerald-600" />
            <div>
              <p className="text-[11px] font-medium text-slate-500">Onboard Now</p>
              <p className="text-sm font-bold text-slate-900 tabular-nums">
                {assignedBus ? `${assignedBus.occupied} / ${assignedBus.capacity} seats` : '0'}
              </p>
            </div>
          </div>
        </div>

        {/* Vertical stop timeline */}
        <div className="mt-7">
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Stop-by-Stop Schedule
          </h3>
          <div className="space-y-0">
            {selectedRoute.stops.map((stop, idx) => {
              const isLast = idx === selectedRoute.stops.length - 1;
              const dotColor =
                stop.status === 'completed'
                  ? 'bg-emerald-500 ring-emerald-100'
                  : stop.status === 'delayed'
                    ? 'bg-amber-500 ring-amber-100'
                    : stop.status === 'next'
                      ? 'bg-sky-500 ring-sky-100'
                      : 'bg-slate-300 ring-slate-100';

              const statusLabel =
                stop.status === 'completed'
                  ? { text: 'Departed', cls: 'bg-emerald-50 text-emerald-700' }
                  : stop.status === 'delayed'
                    ? { text: 'Delayed', cls: 'bg-amber-50 text-amber-700' }
                    : stop.status === 'next'
                      ? { text: 'Next Stop', cls: 'bg-sky-50 text-sky-700' }
                      : { text: 'Upcoming', cls: 'bg-slate-100 text-slate-600' };
              const pickupTime = stop.pickupTime ?? stop.scheduledTime;

              return (
                <div key={stop.id} className="relative flex gap-4 pb-6 last:pb-0">
                  {!isLast && (
                    <span
                      className="absolute left-[11px] top-6 h-[calc(100%-12px)] w-0.5 bg-slate-200"
                      aria-hidden="true"
                    />
                  )}
                  <div className="relative z-10 mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white">
                    <span className={`h-3 w-3 rounded-full ring-4 ${dotColor}`} />
                  </div>
                  <div className="flex flex-1 flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-slate-900">{stop.name}</p>
                        <Badge className={statusLabel.cls}>{statusLabel.text}</Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">{stop.address}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-slate-900 tabular-nums">
                        Pickup · {pickupTime}
                      </p>
                      {stop.dropOffTime && (
                        <p className="text-[11px] font-semibold text-slate-600 tabular-nums">
                          Drop-off · {stop.dropOffTime}
                        </p>
                      )}
                      <p className="text-[11px] text-slate-500 tabular-nums">
                        {stop.status === 'completed'
                          ? `${stop.studentCount} boarded`
                          : `ETA ${formatEta(stop.etaMinutes)} · ${stop.studentCount} riders`}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Card>
      {routeManagerOpen && (
        <RouteManagementModal
          routes={routes}
          buses={buses}
          students={students}
          onSave={saveRoute}
          onDelete={deleteRoute}
          onClose={() => setRouteManagerOpen(false)}
          onRouteSaved={setSelectedRouteId}
        />
      )}
    </div>
  );
}
