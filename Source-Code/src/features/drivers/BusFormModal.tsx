import { useState, type FormEvent } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import type { Bus, BusRoute, Driver, Student } from '@/types';

interface BusFormModalProps {
  buses: Bus[];
  drivers: Driver[];
  routes: BusRoute[];
  students: Student[];
  bus?: Bus;
  onClose: () => void;
  onSave: (bus: Bus, originalId?: string) => boolean;
}

function nextFleetNumber(buses: Bus[]): number {
  return (
    buses.reduce((max, item) => {
      const number = /(\d+)/.exec(item.number)?.[1];
      return number ? Math.max(max, Number(number)) : max;
    }, 0) + 1
  );
}

function nextBusId(buses: Bus[]): string {
  const maxId = buses.reduce((max, item) => {
    const number = /^bus-(\d+)$/i.exec(item.id)?.[1];
    return number ? Math.max(max, Number(number)) : max;
  }, 0);
  return `bus-${maxId + 1}`;
}

export function BusFormModal({
  buses,
  drivers,
  routes,
  students,
  bus,
  onClose,
  onSave,
}: BusFormModalProps) {
  const initialRoute = routes.find((route) => route.id === bus?.routeId) ?? routes[0];
  const [values, setValues] = useState({
    number: bus?.number ?? `Bus #${nextFleetNumber(buses)}`,
    plateNumber: bus?.plateNumber ?? '',
    model: bus?.model ?? '',
    capacity: String(bus?.capacity ?? 40),
    driverId: bus?.driverId ?? '',
    routeId: initialRoute?.id ?? '',
  });
  const [error, setError] = useState('');
  const selectedRoute = routes.find((route) => route.id === values.routeId);
  const routeChangeMovesStudents =
    Boolean(bus && bus.routeId !== values.routeId) &&
    students.some((student) => student.busId === bus?.id);

  const updateValue = (field: keyof typeof values, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setError('');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const capacity = Number(values.capacity);
    if (!selectedRoute || !Number.isInteger(capacity) || capacity < (bus?.occupied ?? 0)) {
      setError('Choose a route and enter a whole-number capacity at least as large as current occupancy.');
      return;
    }

    const firstStop = selectedRoute.stops[0];
    const record: Bus = {
      id: bus?.id ?? nextBusId(buses),
      number: values.number.trim(),
      plateNumber: values.plateNumber.trim(),
      model: values.model.trim(),
      capacity,
      occupied: bus?.occupied ?? 0,
      status: bus?.status ?? 'idle',
      routeId: selectedRoute.id,
      driverId: values.driverId,
      speedKmh: bus?.speedKmh ?? 0,
      heading: bus?.heading ?? 0,
      fuelPercent: bus?.fuelPercent ?? 100,
      routeProgress: bus && bus.routeId === selectedRoute.id ? bus.routeProgress : 0,
      delayMinutes: bus?.delayMinutes ?? 0,
      nextStopName:
        bus && bus.routeId === selectedRoute.id
          ? bus.nextStopName
          : (firstStop?.name ?? 'Route not configured'),
      etaNextStopMin: bus && bus.routeId === selectedRoute.id ? bus.etaNextStopMin : 0,
      lastUpdated: bus?.lastUpdated ?? 'Not started',
      mileageKm: bus?.mileageKm ?? 0,
      lastServiceDate: bus?.lastServiceDate ?? 'Not recorded',
    };

    if (!record.number || !record.plateNumber || !record.model || !onSave(record, bus?.id)) {
      setError('Check that the bus number and registration are unique and all fields are complete.');
      return;
    }
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={bus ? 'Edit bus details' : 'Register a bus'}
      subtitle="Set the vehicle registration, capacity, driver, and route assignment."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="max-h-[70vh] space-y-5 overflow-y-auto">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="bus-number" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Fleet number
            </label>
            <input
              id="bus-number"
              required
              value={values.number}
              onChange={(event) => updateValue('number', event.target.value)}
              placeholder="Bus #503"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none placeholder:text-slate-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            />
          </div>
          <div>
            <label
              htmlFor="bus-registration"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Registration number
            </label>
            <input
              id="bus-registration"
              required
              value={values.plateNumber}
              onChange={(event) => updateValue('plateNumber', event.target.value)}
              placeholder="e.g. SCH-5031"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none placeholder:text-slate-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            />
          </div>
          <div>
            <label htmlFor="bus-model" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Make / model
            </label>
            <input
              id="bus-model"
              required
              value={values.model}
              onChange={(event) => updateValue('model', event.target.value)}
              placeholder="e.g. Blue Bird Vision"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none placeholder:text-slate-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            />
          </div>
          <div>
            <label htmlFor="bus-capacity" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Student capacity
            </label>
            <input
              id="bus-capacity"
              required
              type="number"
              min={Math.max(1, bus?.occupied ?? 1)}
              step={1}
              value={values.capacity}
              onChange={(event) => updateValue('capacity', event.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            />
            {bus && (
              <p className="mt-1 text-[11px] text-slate-500">
                Current occupancy: {bus.occupied}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="bus-driver" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Assigned driver
            </label>
            <select
              id="bus-driver"
              value={values.driverId}
              onChange={(event) => updateValue('driverId', event.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            >
              <option value="">Unassigned</option>
              {drivers.map((driver) => {
                const currentBus = buses.find((item) => item.id === driver.assignedBusId);
                return (
                  <option key={driver.id} value={driver.id}>
                    {driver.name} · {driver.phone}
                    {currentBus && currentBus.id !== bus?.id ? ` · currently ${currentBus.number}` : ''}
                  </option>
                );
              })}
            </select>
            {values.driverId && (
              <p className="mt-1 text-[11px] text-slate-500">
                {drivers.find((driver) => driver.id === values.driverId)?.email}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="bus-route" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Assigned route
            </label>
            <select
              id="bus-route"
              required
              value={values.routeId}
              onChange={(event) => updateValue('routeId', event.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            >
              {routes.map((route) => (
                <option key={route.id} value={route.id}>
                  {route.code} · {route.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {routeChangeMovesStudents && (
          <div className="flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              Changing this route will update assigned students to a stop with the same name when
              available, or the new route’s first pickup stop.
            </p>
          </div>
        )}

        {error && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {bus ? 'Save changes' : 'Register bus'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
