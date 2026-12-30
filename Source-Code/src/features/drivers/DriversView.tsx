import { Award, Bus as BusIcon, Fuel, Mail, MapPin, Phone, Star, Wrench } from 'lucide-react';
import { useApp } from '@/app/AppContext';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { getBusStatusMeta } from '@/utils/format';

export function DriversView() {
  const { drivers, buses, routes, openBusOnMap } = useApp();

  return (
    <div className="space-y-6">
      {/* Drivers grid */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Certified Drivers ({drivers.length})
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {drivers.map((driver) => {
            const bus = buses.find((b) => b.id === driver.assignedBusId);
            const route = bus ? routes.find((r) => r.id === bus.routeId) : undefined;
            const statusCls =
              driver.status === 'active'
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-slate-100 text-slate-600';
            const dotCls = driver.status === 'active' ? 'bg-emerald-500' : 'bg-slate-400';

            return (
              <Card key={driver.id} padding="md" className="flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-sm font-bold text-brand-400">
                        {driver.initials}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">{driver.name}</h3>
                        <p className="text-xs text-slate-500">
                          {driver.yearsExperience} yrs experience · {driver.licenseNumber}
                        </p>
                      </div>
                    </div>
                    <Badge className={statusCls} dotClassName={dotCls}>
                      {driver.status === 'active' ? 'On Shift' : 'Off Duty'}
                    </Badge>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {driver.certifications.map((cert) => (
                      <span
                        key={cert}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                      >
                        <Award className="h-3 w-3 text-brand-600" />
                        {cert}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-slate-500">
                        <BusIcon className="h-3.5 w-3.5" /> Assigned Bus
                      </span>
                      <span className="font-semibold text-slate-900">
                        {bus?.number ?? '—'} {route ? `(${route.code})` : ''}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-slate-500">
                        <Star className="h-3.5 w-3.5 text-brand-500" /> Safety Rating
                      </span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {driver.rating.toFixed(1)} / 5.0
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                  <a
                    href={`tel:${driver.phone}`}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Phone className="h-3.5 w-3.5" /> Call
                  </a>
                  <a
                    href={`mailto:${driver.email}`}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Mail className="h-3.5 w-3.5" /> Email
                  </a>
                  {bus && bus.status !== 'maintenance' && (
                    <Button variant="primary" size="sm" onClick={() => openBusOnMap(bus.id)}>
                      <MapPin className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Fleet Vehicles table */}
      <section>
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-500">
          Fleet Vehicles ({buses.length})
        </h2>
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Vehicle</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Capacity</th>
                  <th className="px-4 py-3">Fuel / Charge</th>
                  <th className="px-4 py-3">Mileage</th>
                  <th className="px-5 py-3">Last Service</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {buses.map((bus) => {
                  const status = getBusStatusMeta(bus.status);
                  return (
                    <tr key={bus.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">{bus.number}</p>
                        <p className="text-xs text-slate-500">
                          {bus.model} · {bus.plateNumber}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge className={`${status.bg} ${status.text}`} dotClassName={status.dot}>
                          {status.label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-semibold text-slate-700 tabular-nums">
                        {bus.occupied} / {bus.capacity}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <Fuel className="h-3.5 w-3.5 text-slate-400" />
                          <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full ${
                                bus.fuelPercent < 50 ? 'bg-amber-500' : 'bg-emerald-500'
                              }`}
                              style={{ width: `${bus.fuelPercent}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-slate-700 tabular-nums">
                            {bus.fuelPercent}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600 tabular-nums">
                        {bus.mileageKm.toLocaleString()} km
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                          <Wrench className="h-3.5 w-3.5 text-slate-400" />
                          {bus.lastServiceDate}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </section>
    </div>
  );
}
