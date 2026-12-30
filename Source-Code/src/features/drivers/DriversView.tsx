import {
  Award,
  Bus as BusIcon,
  Fuel,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Star,
  Trash2,
  Wrench,
} from 'lucide-react';
import { useState } from 'react';
import { useApp } from '@/app/AppContext';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { BusFormModal } from '@/features/drivers/BusFormModal';
import { DriverFormModal } from '@/features/drivers/DriverFormModal';
import type { Bus, Driver, TripSession } from '@/types';
import { getBusStatusMeta, getLocalDateString } from '@/utils/format';

function hasActiveTrip(trip: TripSession | undefined): boolean {
  return (
    trip?.tripDate === getLocalDateString() &&
    (trip.status === 'in-progress' || trip.status === 'paused')
  );
}

export function DriversView() {
  const {
    drivers,
    buses,
    routes,
    students,
    tripSessions,
    openBusOnMap,
    saveBus,
    deleteBus,
    saveDriver,
    deleteDriver,
  } = useApp();
  const [driverFormOpen, setDriverFormOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<Driver | undefined>();
  const [driverToDelete, setDriverToDelete] = useState<Driver | null>(null);
  const [driverDeleteError, setDriverDeleteError] = useState('');
  const [busFormOpen, setBusFormOpen] = useState(false);
  const [editingBus, setEditingBus] = useState<Bus | undefined>();
  const [busToDelete, setBusToDelete] = useState<Bus | null>(null);
  const [deleteError, setDeleteError] = useState('');
  const closeBusForm = () => {
    setBusFormOpen(false);
    setEditingBus(undefined);
  };

  return (
    <div className="space-y-6">
      {/* Drivers grid */}
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Certified Drivers ({drivers.length})
          </h2>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setEditingDriver(undefined);
              setDriverFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add driver
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {drivers.map((driver) => {
            const bus = buses.find((b) => b.id === driver.assignedBusId);
            const route = bus ? routes.find((r) => r.id === bus.routeId) : undefined;
            const assignedStudentCount = bus
              ? students.filter((student) => student.busId === bus.id).length
              : 0;
            const canDeleteDriver =
              !bus ||
              (assignedStudentCount === 0 && !hasActiveTrip(tripSessions[bus.id]));
            const statusCls =
              driver.status === 'active'
                ? 'bg-emerald-50 text-emerald-700'
                : driver.status === 'on-break'
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-slate-100 text-slate-600';
            const dotCls =
              driver.status === 'active'
                ? 'bg-emerald-500'
                : driver.status === 'on-break'
                  ? 'bg-amber-500'
                  : 'bg-slate-400';
            const driverStatusLabel =
              driver.status === 'active'
                ? 'On Shift'
                : driver.status === 'on-break'
                  ? 'On Break'
                  : 'Off Duty';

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
                      {driverStatusLabel}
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
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-slate-500">
                        <Phone className="h-3.5 w-3.5" /> Contact
                      </span>
                      <a
                        href={`tel:${driver.phone}`}
                        className="truncate font-semibold text-slate-900 hover:text-brand-700"
                      >
                        {driver.phone}
                      </a>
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
                  <Button
                    variant="ghost"
                    size="sm"
                    className="px-2"
                    aria-label={`Edit ${driver.name}`}
                    title="Edit driver"
                    onClick={() => {
                      setEditingDriver(driver);
                      setDriverFormOpen(true);
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    className="px-2"
                    aria-label={`Delete ${driver.name}`}
                    title={
                      canDeleteDriver
                        ? 'Delete driver'
                        : 'Reassign riders and end active trips before deleting'
                    }
                    disabled={!canDeleteDriver}
                    onClick={() => {
                      setDriverDeleteError('');
                      setDriverToDelete(driver);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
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
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Fleet Vehicles ({buses.length})
          </h2>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setEditingBus(undefined);
              setBusFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Register bus
          </Button>
        </div>
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1180px] text-left text-sm">
              <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Vehicle</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Capacity</th>
                  <th className="px-4 py-3">Assigned Route</th>
                  <th className="px-4 py-3">Driver Details</th>
                  <th className="px-4 py-3">Fuel / Charge</th>
                  <th className="px-4 py-3">Mileage</th>
                  <th className="px-4 py-3">Last Service</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {buses.map((bus) => {
                  const status = getBusStatusMeta(bus.status);
                  const route = routes.find((item) => item.id === bus.routeId);
                  const driver = drivers.find((item) => item.id === bus.driverId);
                  const assignedStudentCount = students.filter(
                    (student) => student.busId === bus.id
                  ).length;
                  const trip = tripSessions[bus.id];
                  const hasActiveTrip =
                    trip?.tripDate === getLocalDateString() &&
                    (trip.status === 'in-progress' || trip.status === 'paused');
                  const canDelete =
                    buses.length > 1 && assignedStudentCount === 0 && !hasActiveTrip;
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
                        <p className="text-xs font-semibold text-slate-800">
                          {route?.code ?? 'Unassigned'}
                        </p>
                        <p className="text-xs text-slate-500">{route?.name ?? 'No route assigned'}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        {driver ? (
                          <>
                            <p className="text-xs font-semibold text-slate-800">{driver.name}</p>
                            <a
                              href={`tel:${driver.phone}`}
                              className="text-xs text-slate-500 hover:text-brand-700"
                            >
                              {driver.phone}
                            </a>
                            <p className="max-w-[200px] truncate text-xs text-slate-500" title={driver.email}>
                              {driver.email}
                            </p>
                          </>
                        ) : (
                          <span className="text-xs text-slate-500">Unassigned</span>
                        )}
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
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                          <Wrench className="h-3.5 w-3.5 text-slate-400" />
                          {bus.lastServiceDate}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="px-2"
                            aria-label={`Edit ${bus.number}`}
                            title="Edit bus"
                            onClick={() => {
                              setEditingBus(bus);
                              setBusFormOpen(true);
                            }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            className="px-2"
                            aria-label={`Delete ${bus.number}`}
                            title={
                              canDelete
                                ? 'Delete bus'
                                : assignedStudentCount
                                  ? 'Reassign students before deleting this bus'
                                  : hasActiveTrip
                                    ? 'End the active trip before deleting this bus'
                                    : 'At least one fleet vehicle must remain'
                            }
                            disabled={!canDelete}
                            onClick={() => {
                              setDeleteError('');
                              setBusToDelete(bus);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      {driverFormOpen && (
        <DriverFormModal
          drivers={drivers}
          buses={buses}
          driver={editingDriver}
          onClose={() => {
            setDriverFormOpen(false);
            setEditingDriver(undefined);
          }}
          onSave={saveDriver}
        />
      )}

      <Modal
        open={Boolean(driverToDelete)}
        onClose={() => {
          setDriverToDelete(null);
          setDriverDeleteError('');
        }}
        title="Remove driver profile?"
        subtitle="Drivers assigned to buses carrying students or on an active trip cannot be deleted."
        maxWidth="sm"
      >
        {driverToDelete && (
          <div className="space-y-4">
            <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
              Remove <span className="font-semibold">{driverToDelete.name}</span> from the driver
              directory? Their bus will become unassigned.
            </p>
            {driverDeleteError && (
              <p role="alert" className="text-xs text-rose-700">
                {driverDeleteError}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setDriverToDelete(null);
                  setDriverDeleteError('');
                }}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  if (!deleteDriver(driverToDelete.id)) {
                    setDriverDeleteError(
                      'Reassign riders or end the active trip before deleting this driver.'
                    );
                    return;
                  }
                  setDriverToDelete(null);
                }}
              >
                Delete driver
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {busFormOpen && (
        <BusFormModal
          buses={buses}
          drivers={drivers}
          routes={routes}
          students={students}
          bus={editingBus}
          onClose={closeBusForm}
          onSave={saveBus}
        />
      )}

      <Modal
        open={Boolean(busToDelete)}
        onClose={() => {
          setBusToDelete(null);
          setDeleteError('');
        }}
        title="Remove bus from fleet?"
        subtitle="Buses with assigned students or an active trip cannot be deleted."
        maxWidth="sm"
      >
        {busToDelete && (
          <div className="space-y-4">
            <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
              Remove <span className="font-semibold">{busToDelete.number}</span> (
              <span className="font-mono font-semibold">{busToDelete.plateNumber}</span>) from the
              fleet?
            </p>
            {deleteError && (
              <p role="alert" className="text-xs text-rose-700">
                {deleteError}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setBusToDelete(null);
                  setDeleteError('');
                }}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  if (!deleteBus(busToDelete.id)) {
                    setDeleteError(
                      'The bus is assigned students, has an active trip, or is the last fleet vehicle.'
                    );
                    return;
                  }
                  setBusToDelete(null);
                }}
              >
                Delete bus
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
