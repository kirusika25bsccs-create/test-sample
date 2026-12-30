import { useState, type FormEvent } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import type { Bus, Driver } from '@/types';

interface DriverFormModalProps {
  drivers: Driver[];
  buses: Bus[];
  driver?: Driver;
  onClose: () => void;
  onSave: (driver: Driver, originalId?: string) => boolean;
}

function nextDriverId(drivers: Driver[]): string {
  const maxId = drivers.reduce((max, driver) => {
    const number = /^drv-(\d+)$/i.exec(driver.id)?.[1];
    return number ? Math.max(max, Number(number)) : max;
  }, 0);
  return `drv-${maxId + 1}`;
}

export function DriverFormModal({
  drivers,
  buses,
  driver,
  onClose,
  onSave,
}: DriverFormModalProps) {
  const [values, setValues] = useState({
    id: driver?.id ?? nextDriverId(drivers),
    name: driver?.name ?? '',
    phone: driver?.phone ?? '',
    email: driver?.email ?? '',
    licenseNumber: driver?.licenseNumber ?? '',
    yearsExperience: String(driver?.yearsExperience ?? 0),
    status: driver?.status ?? 'off-duty',
    certifications: driver?.certifications.join(', ') ?? '',
    assignedBusId: driver?.assignedBusId ?? '',
  });
  const [error, setError] = useState('');
  const selectedBus = buses.find((bus) => bus.id === values.assignedBusId);
  const currentBusDriver = selectedBus
    ? drivers.find((item) => item.id === selectedBus.driverId)
    : undefined;

  const updateValue = (field: keyof typeof values, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setError('');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = values.name.trim();
    const yearsExperience = Number(values.yearsExperience);
    if (!name || !Number.isInteger(yearsExperience) || yearsExperience < 0) {
      setError('Enter the driver name and a valid whole number of experience years.');
      return;
    }

    const initials = name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase();
    const record: Driver = {
      id: values.id,
      name,
      initials,
      phone: values.phone.trim(),
      email: values.email.trim(),
      licenseNumber: values.licenseNumber.trim(),
      yearsExperience,
      rating: driver?.rating ?? 5,
      status: values.status as Driver['status'],
      assignedBusId: values.assignedBusId,
      certifications: values.certifications
        .split(',')
        .map((certification) => certification.trim())
        .filter(Boolean),
    };

    if (
      !record.phone ||
      !record.email ||
      !record.licenseNumber ||
      !onSave(record, driver?.id)
    ) {
      setError('Enter the required contact and license details, and use a unique email and license number.');
      return;
    }
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={driver ? 'Edit driver profile' : 'Add driver profile'}
      subtitle="Manage driver contact details, license information, and bus assignment."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="max-h-[70vh] space-y-5 overflow-y-auto">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="driver-id" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Driver ID
            </label>
            <input
              id="driver-id"
              readOnly
              value={values.id}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-navy-950"
            />
          </div>
          <div>
            <label
              htmlFor="driver-name"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Full name
            </label>
            <input
              id="driver-name"
              required
              autoComplete="name"
              value={values.name}
              onChange={(event) => updateValue('name', event.target.value)}
              placeholder="Driver full name"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none placeholder:text-slate-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            />
          </div>
          <div>
            <label
              htmlFor="driver-phone"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Contact number
            </label>
            <input
              id="driver-phone"
              required
              type="tel"
              autoComplete="tel"
              value={values.phone}
              onChange={(event) => updateValue('phone', event.target.value)}
              placeholder="+1 (555) 000-0000"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none placeholder:text-slate-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            />
          </div>
          <div>
            <label
              htmlFor="driver-email"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Email address
            </label>
            <input
              id="driver-email"
              required
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={(event) => updateValue('email', event.target.value)}
              placeholder="driver@school.edu"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none placeholder:text-slate-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            />
          </div>
          <div>
            <label
              htmlFor="driver-license"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              License number
            </label>
            <input
              id="driver-license"
              required
              value={values.licenseNumber}
              onChange={(event) => updateValue('licenseNumber', event.target.value)}
              placeholder="CDL license number"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none placeholder:text-slate-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            />
          </div>
          <div>
            <label
              htmlFor="driver-experience"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Years of experience
            </label>
            <input
              id="driver-experience"
              required
              type="number"
              min={0}
              step={1}
              value={values.yearsExperience}
              onChange={(event) => updateValue('yearsExperience', event.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            />
          </div>
          <div>
            <label
              htmlFor="driver-status"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Availability
            </label>
            <select
              id="driver-status"
              value={values.status}
              onChange={(event) =>
                updateValue('status', event.target.value as Driver['status'])
              }
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            >
              <option value="active">On shift</option>
              <option value="off-duty">Off duty</option>
              <option value="on-break">On break</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="driver-bus"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Assigned bus
            </label>
            <select
              id="driver-bus"
              value={values.assignedBusId}
              onChange={(event) => updateValue('assignedBusId', event.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            >
              <option value="">Unassigned</option>
              {buses.map((bus) => (
                <option key={bus.id} value={bus.id}>
                  {bus.number} · {bus.plateNumber}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label
              htmlFor="driver-certifications"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              License certifications
            </label>
            <input
              id="driver-certifications"
              value={values.certifications}
              onChange={(event) => updateValue('certifications', event.target.value)}
              placeholder="First Aid, Defensive Driving, CPR"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none placeholder:text-slate-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            />
            <p className="mt-1 text-[11px] text-slate-500">Separate certifications with commas.</p>
          </div>
        </div>

        {selectedBus && currentBusDriver && currentBusDriver.id !== driver?.id && (
          <div className="flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              Assigning {selectedBus.number} moves it from {currentBusDriver.name} to this driver.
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
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {driver ? 'Save changes' : 'Add driver'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
