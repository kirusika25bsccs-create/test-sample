import {
  AlertTriangle,
  ArrowRight,
  Bus as BusIcon,
  CheckCircle2,
  Clock,
  Navigation,
  Users,
} from 'lucide-react';
import { useApp } from '@/app/AppContext';
import { LiveFleetMap } from '@/components/map/LiveFleetMap';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { WEEKLY_TRIP_SUMMARY } from '@/data/mockData';
import { formatEta, getAlertSeverityMeta, getBusStatusMeta } from '@/utils/format';

export function DashboardView() {
  const {
    buses,
    routes,
    drivers,
    students,
    alerts,
    selectedBusId,
    setSelectedBusId,
    setActiveTab,
    openBusOnMap,
    resolveAlert,
  } = useApp();

  const activeBuses = buses.filter((b) => b.status !== 'maintenance' && b.status !== 'idle');
  const delayedCount = buses.filter((b) => b.status === 'delayed').length;
  const boardedCount = students.filter((s) => s.status === 'boarded').length;
  const totalStudentsOnBuses = activeBuses.reduce((sum, b) => sum + b.occupied, 0);
  const onTimeRate = Math.round(
    ((activeBuses.length - delayedCount) / Math.max(1, activeBuses.length)) * 100
  );
  const activeAlerts = alerts.filter((a) => !a.resolved).slice(0, 3);

  return (
    <div className="space-y-6">
      {/* KPI row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active Buses"
          value={`${activeBuses.length} / ${buses.length}`}
          subtext={`${delayedCount > 0 ? `${delayedCount} running behind` : 'All corridors clear'}`}
          icon={<BusIcon className="h-5 w-5" />}
          accent="amber"
          trend="Morning Shift"
        />
        <StatCard
          label="Students Onboard"
          value={totalStudentsOnBuses}
          subtext={`${boardedCount} checked in on roster`}
          icon={<Users className="h-5 w-5" />}
          accent="emerald"
          trend="92% checked"
        />
        <StatCard
          label="On-Time Rate"
          value={`${onTimeRate}%`}
          subtext="Rolling 5-day average: 95%"
          icon={<Clock className="h-5 w-5" />}
          accent="sky"
          trend="+2.4%"
        />
        <StatCard
          label="Open Alerts"
          value={alerts.filter((a) => !a.resolved).length}
          subtext="Requires dispatch attention"
          icon={<AlertTriangle className="h-5 w-5" />}
          accent={delayedCount > 0 ? 'rose' : 'slate'}
        />
      </div>

      {/* Main grid: Live Map Preview + Active Buses */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2" padding="md">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Live Fleet Overview</h2>
              <p className="text-xs text-slate-500">
                Click any bus marker to inspect route progress and live ETA
              </p>
            </div>
            <Button variant="primary" size="sm" onClick={() => setActiveTab('live-tracking')}>
              Full Live Map
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
          <LiveFleetMap
            buses={buses}
            routes={routes}
            selectedBusId={selectedBusId}
            onSelectBus={setSelectedBusId}
            compact
            showLabels
          />
        </Card>

        {/* Active fleet list */}
        <Card padding="none" className="flex flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Active Fleet</h2>
              <p className="text-xs text-slate-500">{activeBuses.length} buses currently en route</p>
            </div>
            <button
              onClick={() => setActiveTab('drivers')}
              className="text-xs font-semibold text-brand-700 hover:text-brand-600"
            >
              View all
            </button>
          </div>
          <div className="divide-y divide-slate-100 overflow-y-auto">
            {buses.map((bus) => {
              const status = getBusStatusMeta(bus.status);
              const route = routes.find((r) => r.id === bus.routeId);
              const driver = drivers.find((d) => d.id === bus.driverId);
              const isSelected = bus.id === selectedBusId;

              return (
                <button
                  key={bus.id}
                  onClick={() => openBusOnMap(bus.id)}
                  className={`flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-slate-50 ${
                    isSelected ? 'bg-brand-50/50' : ''
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">{bus.number}</span>
                      <Badge className={`${status.bg} ${status.text}`} dotClassName={status.dot}>
                        {status.label}
                      </Badge>
                    </div>
                    <p className="mt-1 truncate text-xs text-slate-500">
                      {route?.code} · {driver?.name}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-slate-400">
                      <Navigation className="h-3 w-3 shrink-0" />
                      Next: {bus.nextStopName}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-bold text-slate-900 tabular-nums">
                      {bus.status === 'maintenance' ? '—' : formatEta(bus.etaNextStopMin)}
                    </p>
                    <p className="text-[11px] text-slate-400 tabular-nums">
                      {bus.occupied}/{bus.capacity} seats
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Bottom grid: Alerts + Weekly On-Time Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent alerts */}
        <Card padding="none" className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent Safety & Delay Alerts</h2>
              <p className="text-xs text-slate-500">Unresolved items requiring review</p>
            </div>
            <button
              onClick={() => setActiveTab('alerts')}
              className="text-xs font-semibold text-brand-700 hover:text-brand-600"
            >
              Alert Center
            </button>
          </div>
          {activeAlerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
              <CheckCircle2 className="h-8 w-8 text-emerald-500" />
              <p className="mt-2 text-sm font-semibold text-slate-900">All clear!</p>
              <p className="text-xs text-slate-500">No unresolved alerts on the morning shift.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {activeAlerts.map((alert) => {
                const sev = getAlertSeverityMeta(alert.severity);
                return (
                  <div key={alert.id} className="flex items-start gap-3 px-5 py-4">
                    <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${sev.dot}`} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-slate-900">{alert.title}</p>
                        {alert.routeCode && (
                          <Badge className="bg-slate-100 text-slate-600">{alert.routeCode}</Badge>
                        )}
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">{alert.message}</p>
                      <div className="mt-2 flex items-center gap-3">
                        <span className="text-[11px] text-slate-400">{alert.timestamp}</span>
                        <button
                          onClick={() => resolveAlert(alert.id)}
                          className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-600"
                        >
                          Mark resolved
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Weekly performance bar chart */}
        <Card padding="md">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Weekly On-Time Performance</h2>
              <p className="text-xs text-slate-500">Percentage of trips arriving within 5 mins</p>
            </div>
            <Badge className="bg-emerald-50 text-emerald-700" dotClassName="bg-emerald-500">
              95.2% avg
            </Badge>
          </div>
          <div className="flex h-44 items-end justify-between gap-3 pt-4">
            {WEEKLY_TRIP_SUMMARY.map((point) => (
              <div key={point.day} className="flex flex-1 flex-col items-center gap-2">
                <span className="text-xs font-bold text-slate-700 tabular-nums">
                  {point.onTimePercent}%
                </span>
                <div className="relative flex h-32 w-full max-w-12 items-end overflow-hidden rounded-xl bg-slate-100">
                  <div
                    className={`w-full rounded-xl transition-all duration-500 ${
                      point.onTimePercent >= 95 ? 'bg-brand-500' : 'bg-slate-800'
                    }`}
                    style={{ height: `${point.onTimePercent}%` }}
                  />
                </div>
                <div className="text-center">
                  <p className="text-xs font-semibold text-slate-700">{point.day}</p>
                  <p className="text-[10px] text-slate-400 tabular-nums">
                    {point.studentsCarried} riders
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
