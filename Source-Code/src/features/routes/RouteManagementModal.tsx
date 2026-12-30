import { useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  MapPin,
  Pencil,
  Plus,
  Route,
  Trash2,
} from 'lucide-react';
import { SCHOOL_CAMPUS } from '@/data/mockData';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import type { Bus, BusRoute, RouteStop, Student } from '@/types';

interface RouteManagementModalProps {
  routes: BusRoute[];
  buses: Bus[];
  students: Student[];
  onSave: (route: BusRoute, originalId?: string) => boolean;
  onDelete: (routeId: string) => boolean;
  onClose: () => void;
  onRouteSaved?: (routeId: string) => void;
}

interface StopDraft {
  id: string;
  name: string;
  address: string;
  pickupTime: string;
  dropOffTime: string;
}

function nextRouteCode(routes: BusRoute[]): string {
  const maxCode = routes.reduce((max, route) => {
    const number = /^RT-(\d+)$/i.exec(route.code)?.[1];
    return number ? Math.max(max, Number(number)) : max;
  }, 0);
  return `RT-${String(maxCode + 1).padStart(2, '0')}`;
}

function nextRouteId(routes: BusRoute[]): string {
  let suffix = 1;
  while (routes.some((route) => route.id === `route-admin-${suffix}`)) suffix += 1;
  return `route-admin-${suffix}`;
}

function toTimeInput(value?: string): string {
  if (!value) return '';
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i.exec(value.trim());
  if (!match) return '';
  let hour = Number(match[1]);
  const minute = match[2];
  const meridiem = match[3]?.toUpperCase();
  if (meridiem === 'PM' && hour < 12) hour += 12;
  if (meridiem === 'AM' && hour === 12) hour = 0;
  if (hour < 0 || hour > 23 || Number(minute) > 59) return '';
  return `${String(hour).padStart(2, '0')}:${minute}`;
}

function toDisplayTime(value: string): string {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  if (!match) return '';
  const hour = Number(match[1]);
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${match[2]} ${hour < 12 ? 'AM' : 'PM'}`;
}

function emptyStopDraft(index: number): StopDraft {
  return {
    id: `draft-${Date.now()}-${index}`,
    name: '',
    address: '',
    pickupTime: '',
    dropOffTime: '',
  };
}

function RouteEditor({
  routes,
  students,
  route,
  onCancel,
  onSave,
}: {
  routes: BusRoute[];
  students: Student[];
  route?: BusRoute;
  onCancel: () => void;
  onSave: (route: BusRoute, originalId?: string) => boolean;
}) {
  const [values, setValues] = useState({
    id: route?.id ?? nextRouteId(routes),
    code: route?.code ?? nextRouteCode(routes),
    name: route?.name ?? '',
    shift: route?.shift ?? 'Morning',
    distanceKm: String(route?.distanceKm ?? 10),
    estimatedDurationMin: String(route?.estimatedDurationMin ?? 30),
    color: route?.color ?? '#2563eb',
    stops:
      route?.stops.map((stop) => ({
        id: stop.id,
        name: stop.name,
        address: stop.address,
        pickupTime: toTimeInput(stop.pickupTime ?? stop.scheduledTime),
        dropOffTime: toTimeInput(stop.dropOffTime),
      })) ?? [emptyStopDraft(0)],
  });
  const [error, setError] = useState('');
  const assignedStudents = students.filter((student) => student.routeId === route?.id);
  const routeStopsWillChange =
    Boolean(route) &&
    (route?.stops.length !== values.stops.length ||
      values.stops.some((stop, index) => {
        const existingStop = route?.stops[index];
        return (
          !existingStop ||
          existingStop.id !== stop.id ||
          existingStop.name !== stop.name.trim() ||
          existingStop.address !== stop.address.trim()
        );
      }));

  const updateRouteValue = (
    field: 'code' | 'name' | 'shift' | 'distanceKm' | 'estimatedDurationMin' | 'color',
    value: string
  ) => {
    setValues((current) => ({ ...current, [field]: value }));
    setError('');
  };

  const updateStop = (index: number, field: keyof Omit<StopDraft, 'id'>, value: string) => {
    setValues((current) => ({
      ...current,
      stops: current.stops.map((stop, stopIndex) =>
        stopIndex === index ? { ...stop, [field]: value } : stop
      ),
    }));
    setError('');
  };

  const moveStop = (index: number, offset: -1 | 1) => {
    const nextIndex = index + offset;
    if (nextIndex < 0 || nextIndex >= values.stops.length) return;
    setValues((current) => {
      const stops = [...current.stops];
      [stops[index], stops[nextIndex]] = [stops[nextIndex], stops[index]];
      return { ...current, stops };
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const distanceKm = Number(values.distanceKm);
    const estimatedDurationMin = Number(values.estimatedDurationMin);
    if (
      !values.stops.length ||
      !Number.isFinite(distanceKm) ||
      distanceKm <= 0 ||
      !Number.isInteger(estimatedDurationMin) ||
      estimatedDurationMin <= 0 ||
      values.stops.some(
        (stop) =>
          !stop.name.trim() ||
          !stop.address.trim() ||
          (!stop.pickupTime && !stop.dropOffTime)
      )
    ) {
      setError(
        'Add at least one complete stop, set a pickup or drop-off time for each stop, and enter valid route measurements.'
      );
      return;
    }

    const stops: RouteStop[] = values.stops.map((stop, index) => {
      const existingStop = route?.stops.find((item) => item.id === stop.id);
      const pickupTime = toDisplayTime(stop.pickupTime);
      const dropOffTime = toDisplayTime(stop.dropOffTime);
      const position =
        existingStop?.position ??
        ({
          x: Math.round(100 + ((index + 1) / (values.stops.length + 1)) * 800),
          y: index % 2 === 0 ? 120 : 470,
        } as const);
      return {
        id: existingStop?.id ?? `${values.id}-stop-${Date.now()}-${index}`,
        name: stop.name.trim(),
        address: stop.address.trim(),
        position,
        scheduledTime: pickupTime || dropOffTime,
        pickupTime: pickupTime || undefined,
        dropOffTime: dropOffTime || undefined,
        etaMinutes: existingStop?.etaMinutes ?? index * 3,
        studentCount: existingStop?.studentCount ?? 0,
        status: existingStop?.status ?? (index === 0 ? 'next' : 'upcoming'),
      };
    });
    const stopOrderChanged =
      !route ||
      route.stops.length !== stops.length ||
      route.stops.some((stop, index) => stop.id !== stops[index]?.id);
    const path = stopOrderChanged
      ? [...stops.map((stop) => stop.position), SCHOOL_CAMPUS.position]
      : route.path;
    const record: BusRoute = {
      id: values.id,
      code: values.code.trim(),
      name: values.name.trim(),
      color: values.color,
      shift: values.shift as BusRoute['shift'],
      distanceKm,
      estimatedDurationMin,
      path,
      stops,
    };

    if (!record.code || !record.name || !onSave(record, route?.id)) {
      setError('That route code is already in use or the route details are invalid.');
      return;
    }
    onCancel();
  };

  return (
    <form onSubmit={handleSubmit} className="max-h-[70vh] space-y-5 overflow-y-auto pr-1">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label htmlFor="route-code" className="mb-1.5 block text-xs font-semibold text-slate-700">
            Route code
          </label>
          <input
            id="route-code"
            required
            value={values.code}
            onChange={(event) => updateRouteValue('code', event.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="route-name" className="mb-1.5 block text-xs font-semibold text-slate-700">
            Route name
          </label>
          <input
            id="route-name"
            required
            value={values.name}
            onChange={(event) => updateRouteValue('name', event.target.value)}
            placeholder="e.g. North Ridge Loop"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none placeholder:text-slate-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
          />
        </div>
        <div>
          <label htmlFor="route-shift" className="mb-1.5 block text-xs font-semibold text-slate-700">
            Shift
          </label>
          <select
            id="route-shift"
            value={values.shift}
            onChange={(event) => updateRouteValue('shift', event.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
          >
            <option value="Morning">Morning</option>
            <option value="Afternoon">Afternoon</option>
          </select>
        </div>
        <div>
          <label
            htmlFor="route-distance"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Distance (km)
          </label>
          <input
            id="route-distance"
            required
            type="number"
            min="0.1"
            step="0.1"
            value={values.distanceKm}
            onChange={(event) => updateRouteValue('distanceKm', event.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
          />
        </div>
        <div>
          <label
            htmlFor="route-duration"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Estimated duration (min)
          </label>
          <input
            id="route-duration"
            required
            type="number"
            min={1}
            step={1}
            value={values.estimatedDurationMin}
            onChange={(event) => updateRouteValue('estimatedDurationMin', event.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
          />
        </div>
        <div>
          <label htmlFor="route-color" className="mb-1.5 block text-xs font-semibold text-slate-700">
            Route color
          </label>
          <input
            id="route-color"
            type="color"
            value={values.color}
            onChange={(event) => updateRouteValue('color', event.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-white p-1.5"
          />
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Stops and schedule</h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Each stop needs at least a pickup or drop-off time. Stops follow this order.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              setValues((current) => ({
                ...current,
                stops: [...current.stops, emptyStopDraft(current.stops.length)],
              }))
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Add stop
          </Button>
        </div>

        {values.stops.map((stop, index) => (
          <div key={stop.id} className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-brand-600" />
                Stop {index + 1}
              </span>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="px-2"
                  aria-label={`Move stop ${index + 1} up`}
                  disabled={index === 0}
                  onClick={() => moveStop(index, -1)}
                >
                  <ArrowUp className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="px-2"
                  aria-label={`Move stop ${index + 1} down`}
                  disabled={index === values.stops.length - 1}
                  onClick={() => moveStop(index, 1)}
                >
                  <ArrowDown className="h-4 w-4" />
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  className="px-2"
                  aria-label={`Remove stop ${index + 1}`}
                  onClick={() =>
                    setValues((current) => ({
                      ...current,
                      stops: current.stops.filter((_, stopIndex) => stopIndex !== index),
                    }))
                  }
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label
                  htmlFor={`stop-name-${index}`}
                  className="mb-1 block text-[11px] font-semibold text-slate-600"
                >
                  Stop name
                </label>
                <input
                  id={`stop-name-${index}`}
                  required
                  value={stop.name}
                  onChange={(event) => updateStop(index, 'name', event.target.value)}
                  placeholder="Stop name"
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs outline-none focus:border-brand-400"
                />
              </div>
              <div>
                <label
                  htmlFor={`stop-address-${index}`}
                  className="mb-1 block text-[11px] font-semibold text-slate-600"
                >
                  Address
                </label>
                <input
                  id={`stop-address-${index}`}
                  required
                  value={stop.address}
                  onChange={(event) => updateStop(index, 'address', event.target.value)}
                  placeholder="Street address"
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs outline-none focus:border-brand-400"
                />
              </div>
              <div>
                <label
                  htmlFor={`stop-pickup-${index}`}
                  className="mb-1 block text-[11px] font-semibold text-slate-600"
                >
                  Pickup time
                </label>
                <input
                  id={`stop-pickup-${index}`}
                  type="time"
                  value={stop.pickupTime}
                  onChange={(event) => updateStop(index, 'pickupTime', event.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs outline-none focus:border-brand-400"
                />
              </div>
              <div>
                <label
                  htmlFor={`stop-dropoff-${index}`}
                  className="mb-1 block text-[11px] font-semibold text-slate-600"
                >
                  Drop-off time
                </label>
                <input
                  id={`stop-dropoff-${index}`}
                  type="time"
                  value={stop.dropOffTime}
                  onChange={(event) => updateStop(index, 'dropOffTime', event.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs outline-none focus:border-brand-400"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {assignedStudents.length > 0 && routeStopsWillChange && (
        <div className="flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Saving these stop changes updates {assignedStudents.length} assigned student
            {assignedStudents.length === 1 ? '' : 's'} to the matching stop. Students whose stop is
            removed will move to the route’s first pickup stop.
          </p>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
        >
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          {route ? 'Save route' : 'Create route'}
        </Button>
      </div>
    </form>
  );
}

export function RouteManagementModal({
  routes,
  buses,
  students,
  onSave,
  onDelete,
  onClose,
  onRouteSaved,
}: RouteManagementModalProps) {
  const [mode, setMode] = useState<'list' | 'form' | 'delete'>('list');
  const [editingRoute, setEditingRoute] = useState<BusRoute | undefined>();
  const [deleteTarget, setDeleteTarget] = useState<BusRoute | null>(null);
  const [deleteError, setDeleteError] = useState('');

  const openNewRoute = () => {
    setEditingRoute(undefined);
    setMode('form');
  };

  const openEditRoute = (route: BusRoute) => {
    setEditingRoute(route);
    setMode('form');
  };

  const saveAndCloseEditor = (route: BusRoute, originalId?: string): boolean => {
    if (!onSave(route, originalId)) return false;
    setMode('list');
    onRouteSaved?.(route.id);
    return true;
  };

  const openDeleteConfirm = (route: BusRoute) => {
    setDeleteTarget(route);
    setDeleteError('');
    setMode('delete');
  };

  const deleteAndReturn = () => {
    if (!deleteTarget || !onDelete(deleteTarget.id)) {
      setDeleteError('This route is in use or could not be found. Reassign its buses and students first.');
      return;
    }
    setDeleteTarget(null);
    setMode('list');
  };

  const title =
    mode === 'form'
      ? editingRoute
        ? 'Edit route'
        : 'Create route'
      : mode === 'delete'
        ? 'Delete route?'
        : 'Manage bus routes';

  return (
    <Modal
      open
      onClose={onClose}
      title={title}
      subtitle={
        mode === 'form'
          ? 'Update route details, stop order, and pickup/drop-off schedules.'
          : mode === 'delete'
            ? 'Routes assigned to buses or students cannot be deleted.'
            : 'Create, edit, and remove route schedules and stops.'
      }
      maxWidth="lg"
    >
      {mode === 'form' && (
        <RouteEditor
          key={editingRoute?.id ?? 'new-route'}
          routes={routes}
          students={students}
          route={editingRoute}
          onCancel={() => setMode('list')}
          onSave={saveAndCloseEditor}
        />
      )}

      {mode === 'list' && (
        <div className="max-h-[65vh] space-y-3 overflow-y-auto pr-1">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-3">
            <p className="text-xs leading-5 text-slate-600">
              Route schedules are shared by buses, student pickup assignments, and trip views.
            </p>
            <Button variant="primary" size="sm" onClick={openNewRoute}>
              <Plus className="h-4 w-4" />
              Create route
            </Button>
          </div>
          {routes.map((route) => {
            const assignedBusCount = buses.filter((bus) => bus.routeId === route.id).length;
            const assignedStudentCount = students.filter(
              (student) => student.routeId === route.id
            ).length;
            const canDelete =
              routes.length > 1 && assignedBusCount === 0 && assignedStudentCount === 0;
            return (
              <div
                key={route.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 p-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
                    style={{ backgroundColor: route.color }}
                    aria-hidden="true"
                  >
                    <Route className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {route.code} · {route.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {route.stops.length} stops · {route.shift} · {assignedBusCount} buses ·{' '}
                      {assignedStudentCount} students
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="px-2"
                    aria-label={`Edit ${route.code} ${route.name}`}
                    title="Edit route"
                    onClick={() => openEditRoute(route)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    className="px-2"
                    aria-label={`Delete ${route.code} ${route.name}`}
                    title={
                      canDelete
                        ? 'Delete route'
                        : 'Reassign buses and students before deleting this route'
                    }
                    disabled={!canDelete}
                    onClick={() => openDeleteConfirm(route)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
          <div className="flex justify-end border-t border-slate-100 pt-3">
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      )}

      {mode === 'delete' && deleteTarget && (
        <div className="space-y-4">
          <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
            Delete <span className="font-semibold">{deleteTarget.code} · {deleteTarget.name}</span>?
            This will remove its stops and schedule.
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
                setDeleteTarget(null);
                setMode('list');
              }}
            >
              Cancel
            </Button>
            <Button variant="danger" onClick={deleteAndReturn}>
              Delete route
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
