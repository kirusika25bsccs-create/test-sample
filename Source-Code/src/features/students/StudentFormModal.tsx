import { useState, type FormEvent } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { StudentQrPass } from '@/features/students/StudentQrPass';
import type { Bus, BusRoute, Student } from '@/types';
import { createUniqueStudentQrCode, isSecureStudentQrCode } from '@/utils/studentQr';

interface StudentFormModalProps {
  buses: Bus[];
  routes: BusRoute[];
  students: Student[];
  schoolName: string;
  qrCodeError: string;
  student?: Student;
  onClose: () => void;
  onSave: (student: Student, originalId?: string) => boolean;
}

function nextStudentId(students: Student[]): string {
  const maxId = students.reduce((max, student) => {
    const number = /^stu-(\d+)$/i.exec(student.id)?.[1];
    return number ? Math.max(max, Number(number)) : max;
  }, 0);
  return `stu-${String(maxId + 1).padStart(2, '0')}`;
}

export function StudentFormModal({
  buses,
  routes,
  students,
  schoolName,
  qrCodeError,
  student,
  onClose,
  onSave,
}: StudentFormModalProps) {
  const initialBus =
    buses.find((bus) => bus.id === student?.busId) ??
    buses.find((bus) => bus.status !== 'maintenance') ??
    buses[0];
  const initialRoute = routes.find((route) => route.id === initialBus?.routeId);
  const initialPickupStop =
    initialRoute?.stops.find(
      (stop) => stop.name.toLocaleLowerCase() !== schoolName.toLocaleLowerCase()
    ) ?? initialRoute?.stops[0];
  const [values, setValues] = useState({
    id: student?.id ?? nextStudentId(students),
    name: student?.name ?? '',
    grade: student?.grade ?? '',
    homeroom: student?.homeroom ?? '',
    parentName: student?.parentName ?? '',
    parentPhone: student?.parentPhone ?? '',
    parentEmail: student?.parentEmail ?? '',
    busId: initialBus?.id ?? '',
    stopId: student?.stopId ?? initialPickupStop?.id ?? '',
  });
  const [error, setError] = useState('');
  const [qrCodeState] = useState(() => {
    const existingCodes = students
      .filter((item) => item.id !== student?.id)
      .map((item) => item.pickupCode);
    const currentCode = student?.pickupCode.trim().toUpperCase();
    if (
      currentCode &&
      isSecureStudentQrCode(currentCode) &&
      !existingCodes.some((code) => code.trim().toUpperCase() === currentCode)
    ) {
      return { code: currentCode, error: '' };
    }

    try {
      return { code: createUniqueStudentQrCode(existingCodes), error: '' };
    } catch (generationError) {
      return {
        code: '',
        error:
          generationError instanceof Error
            ? generationError.message
            : 'Secure student QR code could not be generated.',
      };
    }
  });
  const assignedBus = buses.find((bus) => bus.id === values.busId);
  const assignedRoute = routes.find((route) => route.id === assignedBus?.routeId);
  const pickupStops =
    assignedRoute?.stops.filter(
      (stop) => stop.name.toLocaleLowerCase() !== schoolName.toLocaleLowerCase()
    ) ?? [];
  const pickupCode = qrCodeState.code;
  const availableBuses = buses.filter(
    (bus) => bus.status !== 'maintenance' || bus.id === student?.busId
  );

  const updateValue = (field: keyof typeof values, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setError('');
  };

  const handleBusChange = (busId: string) => {
    const bus = buses.find((item) => item.id === busId);
    const route = routes.find((item) => item.id === bus?.routeId);
    const firstPickupStop = route?.stops.find(
      (stop) => stop.name.toLocaleLowerCase() !== schoolName.toLocaleLowerCase()
    );
    setValues((current) => ({
      ...current,
      busId,
      stopId: firstPickupStop?.id ?? '',
    }));
    setError('');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (qrCodeError || qrCodeState.error || !isSecureStudentQrCode(pickupCode)) {
      setError(qrCodeError || qrCodeState.error || 'A secure student QR code is required.');
      return;
    }

    const name = values.name.trim();
    const assignedStop = pickupStops.find((stop) => stop.id === values.stopId);
    if (!name || !assignedBus || !assignedRoute || !assignedStop) {
      setError('Choose an assigned bus and pickup stop, and complete all required fields.');
      return;
    }

    const initials = name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase();
    const record: Student = {
      id: values.id.trim(),
      name,
      initials,
      grade: values.grade.trim(),
      homeroom: values.homeroom.trim(),
      busId: assignedBus.id,
      routeId: assignedRoute.id,
      stopId: assignedStop.id,
      stopName: assignedStop.name,
      status: student?.status ?? 'waiting',
      boardedAt: student?.boardedAt,
      boardedOn: student?.boardedOn,
      droppedOffAt: student?.droppedOffAt,
      droppedOffOn: student?.droppedOffOn,
      parentName: values.parentName.trim(),
      parentPhone: values.parentPhone.trim(),
      parentEmail: values.parentEmail.trim(),
      pickupCode,
    };

    if (!onSave(record, student?.id)) {
      setError('The student ID or secure QR code is invalid or already assigned.');
      return;
    }
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={student ? 'Edit student record' : 'Add student'}
      subtitle="Manage the student profile, guardian contact, and assigned bus."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="max-h-[70vh] space-y-5 overflow-y-auto">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="student-id"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Student ID
            </label>
            <input
              id="student-id"
              required
              readOnly={Boolean(student)}
              value={values.id}
              onChange={(event) => updateValue('id', event.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100 read-only:bg-slate-50"
            />
          </div>
          <div>
            <label
              htmlFor="student-name"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Student name
            </label>
            <input
              id="student-name"
              required
              autoComplete="name"
              value={values.name}
              onChange={(event) => updateValue('name', event.target.value)}
              placeholder="Full name"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none placeholder:text-slate-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            />
          </div>
          <div>
            <label
              htmlFor="student-grade"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Class / grade
            </label>
            <input
              id="student-grade"
              required
              value={values.grade}
              onChange={(event) => updateValue('grade', event.target.value)}
              placeholder="e.g. Grade 5"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none placeholder:text-slate-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            />
          </div>
          <div>
            <label
              htmlFor="student-homeroom"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Class section
            </label>
            <input
              id="student-homeroom"
              required
              value={values.homeroom}
              onChange={(event) => updateValue('homeroom', event.target.value)}
              placeholder="e.g. 5A"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none placeholder:text-slate-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            />
          </div>
        </div>

        <fieldset className="space-y-4 rounded-2xl border border-slate-200 p-4">
          <legend className="px-1 text-xs font-bold uppercase tracking-wide text-slate-500">
            Parent / guardian contact
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="parent-name"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Parent / guardian name
              </label>
              <input
                id="parent-name"
                required
                autoComplete="name"
                value={values.parentName}
                onChange={(event) => updateValue('parentName', event.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
              />
            </div>
            <div>
              <label
                htmlFor="parent-phone"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Phone number
              </label>
              <input
                id="parent-phone"
                type="tel"
                autoComplete="tel"
                required
                value={values.parentPhone}
                onChange={(event) => updateValue('parentPhone', event.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
              />
            </div>
            <div>
              <label
                htmlFor="parent-email"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Email address
              </label>
              <input
                id="parent-email"
                type="email"
                autoComplete="email"
                required
                value={values.parentEmail}
                onChange={(event) => updateValue('parentEmail', event.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
              />
            </div>
          </div>
        </fieldset>

        <fieldset className="space-y-4 rounded-2xl border border-slate-200 p-4">
          <legend className="px-1 text-xs font-bold uppercase tracking-wide text-slate-500">
            Transport assignment
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="student-bus"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Assigned bus
              </label>
              <select
                id="student-bus"
                required
                value={values.busId}
                onChange={(event) => handleBusChange(event.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
              >
                {availableBuses.map((bus) => (
                  <option key={bus.id} value={bus.id}>
                    {bus.number} · {bus.plateNumber}
                  </option>
                ))}
                {!availableBuses.length && <option value="">No available buses</option>}
              </select>
            </div>
            <div>
              <label
                htmlFor="student-stop"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Pickup stop
              </label>
              <select
                id="student-stop"
                required
                value={values.stopId}
                onChange={(event) => updateValue('stopId', event.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-950 outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
              >
                {pickupStops.map((stop) => (
                  <option key={stop.id} value={stop.id}>
                    {stop.name}
                  </option>
                ))}
                {!pickupStops.length && <option value="">No pickup stops on this route</option>}
              </select>
            </div>
            <div className="sm:col-span-2 flex flex-col items-start gap-3 rounded-xl bg-slate-50 p-3 sm:flex-row sm:items-center">
              {pickupCode && (
                <StudentQrPass studentName={values.name || 'Student'} pickupCode={pickupCode} />
              )}
              <div>
                <span className="block text-xs font-semibold text-slate-700">Secure pickup QR</span>
                <p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">
                  This unique pass contains no student details. Scan it to verify boarding or drop-off.
                </p>
                {(qrCodeState.error || qrCodeError) && (
                  <p role="alert" className="mt-2 text-xs text-rose-700">
                    {qrCodeError || qrCodeState.error}
                  </p>
                )}
              </div>
            </div>
          </div>
        </fieldset>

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
          <Button
            type="submit"
            variant="primary"
            disabled={Boolean(qrCodeError || qrCodeState.error || !pickupCode)}
          >
            {student ? 'Save changes' : 'Add student'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
