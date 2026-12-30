import { useState } from 'react';
import {
  Clock,
  Fuel,
  Gauge,
  MapPin,
  Navigation,
  Pause,
  Phone,
  Play,
  Users,
} from 'lucide-react';
import { useApp } from '@/app/AppContext';
import { LeafletFleetMap } from '@/components/map/LeafletFleetMap';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { formatEta, getBusStatusMeta } from '@/utils/format';

export function LiveTrackingView() {
  const {
    buses,
    routes,
    drivers,
    selectedBusId,
    setSelectedBusId,
    isSimPlaying,
    setIsSimPlaying,
    settings,
    updateSettings,
    setActiveTab,
  } = useApp();

  const [routeFilterId, setRouteFilterId] = useState<string>('all');
  const [showLabels, setShowLabels] = useState<boolean>(true);

  const selectedBus = buses.find((b) => b.id === selectedBusId) ?? buses[0];
  const selectedRoute = routes.find((r) => r.id === selectedBus.routeId);
  const selectedDriver = drivers.find((d) => d.id === selectedBus.driverId);
  const statusMeta = getBusStatusMeta(selectedBus.status);

  const capacityPct = Math.round((selectedBus.occupied / Math.max(1, selectedBus.capacity)) * 100);
  const visibleRoutes = routes.filter((route) => routeFilterId === 'all' || route.id === routeFilterId);
  const visibleBuses = buses.filter(
    (bus) => routeFilterId === 'all' || bus.routeId === routeFilterId
  );

  const selectRoute = (routeId: string) => {
    setRouteFilterId(routeId);
    if (routeId !== 'all') {
      const routeBus = buses.find((bus) => bus.routeId === routeId && bus.status !== 'maintenance')
        ?? buses.find((bus) => bus.routeId === routeId);
      if (routeBus) setSelectedBusId(routeBus.id);
    }
  };

  return (
    <div className="space-y-5">
      {/* Control bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => selectRoute('all')}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
              routeFilterId === 'all'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            All Routes
          </button>
          {routes.map((route) => (
            <button
              key={route.id}
              onClick={() => selectRoute(route.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                routeFilterId === route.id
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: route.color }}
              />
              {route.code}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowLabels((v) => !v)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
              showLabels
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {showLabels ? 'Labels On' : 'Labels Off'}
          </button>

          <div className="flex items-center overflow-hidden rounded-xl border border-slate-200 bg-white text-xs font-medium">
            {([1, 2, 4] as const).map((spd) => (
              <button
                key={spd}
                onClick={() => updateSettings({ simulationSpeed: spd })}
                className={`px-2.5 py-1.5 transition-colors ${
                  settings.simulationSpeed === spd
                    ? 'bg-brand-500 font-bold text-slate-950'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>

          <Button
            variant={isSimPlaying ? 'secondary' : 'amber'}
            size="sm"
            onClick={() => setIsSimPlaying((p) => !p)}
          >
            {isSimPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" /> Pause Feed
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" /> Resume Feed
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Map + Inspector */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <LeafletFleetMap
            buses={visibleBuses}
            routes={visibleRoutes}
            schoolName={settings.schoolName}
            selectedBusId={selectedBusId}
            onSelectBus={setSelectedBusId}
            showLabels={showLabels}
          />
        </div>

        {/* Selected Bus Telemetry Drawer */}
        <Card padding="none" className="flex flex-col overflow-hidden">
          <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="text-lg font-bold text-slate-900">{selectedBus.number}</span>
                <Badge className={`${statusMeta.bg} ${statusMeta.text}`} dotClassName={statusMeta.dot}>
                  {statusMeta.label}
                </Badge>
              </div>
              <span className="text-[11px] font-medium text-slate-400">
                {selectedBus.lastUpdated}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {selectedBus.model} · Plate {selectedBus.plateNumber}
            </p>
          </div>

          <div className="flex-1 space-y-5 p-5">
            {/* Telemetry metrics */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                  <Gauge className="h-3.5 w-3.5 text-slate-400" /> Speed
                </div>
                <p className="mt-1 text-xl font-bold text-slate-900 tabular-nums">
                  {selectedBus.speedKmh}{' '}
                  <span className="text-xs font-medium text-slate-500">km/h</span>
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                  <Clock className="h-3.5 w-3.5 text-slate-400" /> Next Stop ETA
                </div>
                <p className="mt-1 text-xl font-bold text-slate-900 tabular-nums">
                  {selectedBus.status === 'maintenance'
                    ? '—'
                    : formatEta(selectedBus.etaNextStopMin)}
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                  <Users className="h-3.5 w-3.5 text-slate-400" /> Occupancy
                </div>
                <p className="mt-1 text-xl font-bold text-slate-900 tabular-nums">
                  {selectedBus.occupied}
                  <span className="text-xs font-medium text-slate-500">
                    /{selectedBus.capacity}
                  </span>
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                  <Fuel className="h-3.5 w-3.5 text-slate-400" /> Energy / Fuel
                </div>
                <p className="mt-1 text-xl font-bold text-slate-900 tabular-nums">
                  {selectedBus.fuelPercent}%
                </p>
              </div>
            </div>

            {/* Seat occupancy bar */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-600">Seat capacity used</span>
                <span className="font-semibold text-slate-900 tabular-nums">{capacityPct}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-brand-500 transition-all duration-500"
                  style={{ width: `${capacityPct}%` }}
                />
              </div>
            </div>

            {/* Next stop + Route */}
            <div className="rounded-xl border border-slate-200/80 p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Active Corridor
                </span>
                {selectedRoute && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: selectedRoute.color }}
                    />
                    {selectedRoute.code}
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {selectedRoute?.name ?? 'Unassigned'}
              </p>
              <div className="mt-2.5 flex items-center gap-2 text-xs text-slate-600">
                <Navigation className="h-3.5 w-3.5 text-brand-600" />
                <span>Next stop:</span>
                <span className="font-semibold text-slate-900">{selectedBus.nextStopName}</span>
              </div>
              <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                <span>Route progress: {Math.round(selectedBus.routeProgress * 100)}% complete</span>
              </div>
            </div>

            {/* Assigned driver */}
            {selectedDriver && (
              <div className="flex items-center justify-between rounded-xl border border-slate-200/80 p-3.5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-brand-400">
                    {selectedDriver.initials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{selectedDriver.name}</p>
                    <p className="text-xs text-slate-500">
                      {selectedDriver.yearsExperience} yrs exp · ★ {selectedDriver.rating}
                    </p>
                  </div>
                </div>
                <a
                  href={`tel:${selectedDriver.phone}`}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                  title={`Call ${selectedDriver.name}`}
                >
                  <Phone className="h-4 w-4" />
                </a>
              </div>
            )}

            <Button
              variant="secondary"
              className="w-full"
              onClick={() => setActiveTab('routes')}
            >
              Inspect Route Stop Timeline
            </Button>
          </div>
        </Card>
      </div>

      {/* Horizontal quick-switch strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {buses.map((bus) => {
          const status = getBusStatusMeta(bus.status);
          const isSelected = bus.id === selectedBusId;
          return (
            <button
              key={bus.id}
              onClick={() => setSelectedBusId(bus.id)}
              className={`rounded-2xl border p-3.5 text-left transition-all ${
                isSelected
                  ? 'border-slate-900 bg-slate-900 text-white shadow-md'
                  : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold">{bus.number}</span>
                <span className={`h-2 w-2 rounded-full ${status.dot}`} />
              </div>
              <p
                className={`mt-1 truncate text-xs ${
                  isSelected ? 'text-slate-300' : 'text-slate-500'
                }`}
              >
                {bus.nextStopName}
              </p>
              <p
                className={`mt-1.5 text-xs font-semibold tabular-nums ${
                  isSelected ? 'text-brand-400' : 'text-slate-700'
                }`}
              >
                {bus.status === 'maintenance' ? 'In Depot' : `${bus.speedKmh} km/h · ${formatEta(bus.etaNextStopMin)}`}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
