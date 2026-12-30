import { useMemo, useState } from 'react';
import {
  BusFront,
  Mail,
  Pencil,
  Phone,
  Plus,
  QrCode,
  Search,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useApp } from '@/app/AppContext';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { QrBoardingScanner } from '@/features/students/QrBoardingScanner';
import { StudentFormModal } from '@/features/students/StudentFormModal';
import { StudentQrPass } from '@/features/students/StudentQrPass';
import type { Student, StudentStatus } from '@/types';
import { getStudentStatusMeta } from '@/utils/format';

const STATUS_OPTIONS: Array<{ value: StudentStatus; label: string }> = [
  { value: 'boarded', label: 'Boarded' },
  { value: 'waiting', label: 'Waiting' },
  { value: 'dropped-off', label: 'Dropped Off' },
  { value: 'absent', label: 'Absent' },
];

export function StudentsView() {
  const {
    students,
    qrCodeError,
    routes,
    buses,
    settings,
    updateStudentStatus,
    saveStudent,
    deleteStudent,
    globalSearch,
  } = useApp();
  const [localQuery, setLocalQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | StudentStatus>('all');
  const [routeFilter, setRouteFilter] = useState<string>('all');
  const [activeStudent, setActiveStudent] = useState<Student | null>(null);
  const [scanAction, setScanAction] = useState<'boarded' | 'dropped-off' | null>(null);
  const [studentFormOpen, setStudentFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | undefined>();
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [deleteError, setDeleteError] = useState('');

  const query = (localQuery || globalSearch).trim().toLowerCase();

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (routeFilter !== 'all' && s.routeId !== routeFilter) return false;
      if (!query) return true;
      return (
        s.name.toLowerCase().includes(query) ||
        s.id.toLowerCase().includes(query) ||
        s.stopName.toLowerCase().includes(query) ||
        s.parentName.toLowerCase().includes(query) ||
        s.parentPhone.toLowerCase().includes(query) ||
        s.parentEmail.toLowerCase().includes(query) ||
        buses.find((bus) => bus.id === s.busId)?.number.toLowerCase().includes(query) ||
        s.pickupCode.toLowerCase().includes(query)
      );
    });
  }, [students, buses, statusFilter, routeFilter, query]);

  const counts = useMemo(
    () => ({
      total: students.length,
      boarded: students.filter((s) => s.status === 'boarded').length,
      waiting: students.filter((s) => s.status === 'waiting').length,
      dropped: students.filter((s) => s.status === 'dropped-off').length,
      absent: students.filter((s) => s.status === 'absent').length,
    }),
    [students]
  );

  const openStudentForm = (student?: Student) => {
    setEditingStudent(student);
    setStudentFormOpen(true);
  };

  const closeStudentForm = () => {
    setStudentFormOpen(false);
    setEditingStudent(undefined);
  };

  return (
    <div className="space-y-5">
      <Card className="flex flex-col gap-4 border-sky-100 bg-gradient-to-r from-white to-sky-50/80 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-brand-700">
            <QrCode className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-navy-950">QR boarding verification</h2>
            <p className="mt-1 max-w-xl text-xs leading-5 text-slate-600">
              Scan a student pass or enter its pickup code to confirm boarding or drop-off.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" size="sm" onClick={() => setScanAction('boarded')} disabled={Boolean(qrCodeError)}>
            <BusFront className="h-4 w-4" />
            Scan Boarding QR
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setScanAction('dropped-off')} disabled={Boolean(qrCodeError)}>
            <QrCode className="h-4 w-4" />
            Scan Drop-off QR
          </Button>
        </div>
      </Card>

      {qrCodeError && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          Secure student QR codes are unavailable: {qrCodeError}
        </p>
      )}

      {/* Quick count chips */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <button
          onClick={() => setStatusFilter(statusFilter === 'boarded' ? 'all' : 'boarded')}
          className={`rounded-2xl border p-4 text-left transition-all ${
            statusFilter === 'boarded'
              ? 'border-emerald-500 bg-emerald-50'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <p className="text-xs font-medium text-slate-500">Boarded</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700 tabular-nums">{counts.boarded}</p>
        </button>
        <button
          onClick={() => setStatusFilter(statusFilter === 'waiting' ? 'all' : 'waiting')}
          className={`rounded-2xl border p-4 text-left transition-all ${
            statusFilter === 'waiting'
              ? 'border-amber-500 bg-amber-50'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <p className="text-xs font-medium text-slate-500">Waiting at Stop</p>
          <p className="mt-1 text-2xl font-bold text-amber-700 tabular-nums">{counts.waiting}</p>
        </button>
        <button
          onClick={() => setStatusFilter(statusFilter === 'dropped-off' ? 'all' : 'dropped-off')}
          className={`rounded-2xl border p-4 text-left transition-all ${
            statusFilter === 'dropped-off'
              ? 'border-sky-500 bg-sky-50'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <p className="text-xs font-medium text-slate-500">Dropped Off</p>
          <p className="mt-1 text-2xl font-bold text-sky-700 tabular-nums">{counts.dropped}</p>
        </button>
        <button
          onClick={() => setStatusFilter(statusFilter === 'absent' ? 'all' : 'absent')}
          className={`rounded-2xl border p-4 text-left transition-all ${
            statusFilter === 'absent'
              ? 'border-slate-500 bg-slate-100'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <p className="text-xs font-medium text-slate-500">Absent</p>
          <p className="mt-1 text-2xl font-bold text-slate-700 tabular-nums">{counts.absent}</p>
        </button>
      </div>

      {/* Filters & table */}
      <Card padding="none" className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder="Filter by student, stop, pickup code..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-400/20"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={routeFilter}
              onChange={(e) => setRouteFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-brand-400 focus:outline-none"
            >
              <option value="all">All Routes</option>
              {routes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.code} — {r.name}
                </option>
              ))}
            </select>
            {(statusFilter !== 'all' || routeFilter !== 'all' || localQuery) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setStatusFilter('all');
                  setRouteFilter('all');
                  setLocalQuery('');
                }}
              >
                Clear
              </Button>
            )}
            <Button variant="primary" size="sm" onClick={() => openStudentForm()}>
              <Plus className="h-4 w-4" />
              Add student
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1120px] text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Student</th>
                <th className="px-4 py-3">Route & Stop</th>
                <th className="px-4 py-3">Assigned Bus</th>
                <th className="px-4 py-3">Pickup Code</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Update Check-In</th>
                <th className="px-4 py-3">Parent Contact</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.map((student) => {
                const route = routes.find((r) => r.id === student.routeId);
                const bus = buses.find((b) => b.id === student.busId);
                const meta = getStudentStatusMeta(student.status);

                return (
                  <tr key={student.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-brand-400">
                          {student.initials}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{student.name}</p>
                          <p className="text-xs text-slate-500">
                            ID {student.id} · {student.grade} · Room {student.homeroom}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-xs font-semibold text-slate-800">
                        {route?.code} · {bus?.number}
                      </p>
                      <p className="text-xs text-slate-500">{student.stopName}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-xs font-semibold text-slate-800">
                        {bus?.number ?? 'Unassigned'}
                      </p>
                      <p className="text-xs text-slate-500">{bus?.plateNumber ?? 'No bus assigned'}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 font-mono text-xs font-semibold text-slate-700">
                        <QrCode className="h-3 w-3 text-slate-400" />
                        {student.pickupCode}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge className={`${meta.bg} ${meta.text}`} dotClassName={meta.dot}>
                        {meta.label}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={student.status}
                        onChange={(e) =>
                          updateStudentStatus(student.id, e.target.value as StudentStatus)
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-brand-400 focus:outline-none"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-xs font-semibold text-slate-800">{student.parentName}</p>
                      <a
                        href={`tel:${student.parentPhone}`}
                        className="text-xs text-slate-500 hover:text-brand-700"
                      >
                        {student.parentPhone}
                      </a>
                      <p
                        className="max-w-[180px] truncate text-xs text-slate-500"
                        title={student.parentEmail}
                      >
                        {student.parentEmail}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="px-2"
                          aria-label={`View ${student.name} parent details`}
                          title="View details"
                          onClick={() => setActiveStudent(student)}
                        >
                          <UserCheck className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="px-2"
                          aria-label={`Edit ${student.name}`}
                          title="Edit student"
                          onClick={() => openStudentForm(student)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          className="px-2"
                          aria-label={`Delete ${student.name}`}
                          title="Delete student"
                          onClick={() => {
                            setDeleteError('');
                            setStudentToDelete(student);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-6 py-10 text-center text-sm text-slate-500">
                    No students match your current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Parent Contact Modal */}
      <Modal
        open={Boolean(activeStudent)}
        onClose={() => setActiveStudent(null)}
        title={activeStudent ? activeStudent.name : ''}
        subtitle={
          activeStudent
            ? `${activeStudent.grade} · Room ${activeStudent.homeroom} · Code ${activeStudent.pickupCode}`
            : undefined
        }
      >
        {activeStudent && (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">
              <div>
                <p className="text-xs font-medium text-slate-500">Assigned Stop</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900">
                  {activeStudent.stopName}
                </p>
              </div>
              <Badge
                className={`${getStudentStatusMeta(activeStudent.status).bg} ${
                  getStudentStatusMeta(activeStudent.status).text
                }`}
                dotClassName={getStudentStatusMeta(activeStudent.status).dot}
              >
                {getStudentStatusMeta(activeStudent.status).label}
              </Badge>
            </div>

            <div className="flex flex-col items-center gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center">
              <StudentQrPass studentName={activeStudent.name} pickupCode={activeStudent.pickupCode} />
              <div className="text-center sm:text-left">
                <p className="text-sm font-bold text-navy-950">Student boarding pass</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Scan this QR for boarding or drop-off verification. The QR contains only a unique random token.
                </p>
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-200 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Primary Guardian
              </p>
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <UserCheck className="h-4 w-4 text-brand-600" />
                {activeStudent.parentName}
              </p>
              <a
                href={`tel:${activeStudent.parentPhone}`}
                className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
              >
                <Phone className="h-4 w-4 text-slate-400" />
                {activeStudent.parentPhone}
              </a>
              <a
                href={`mailto:${activeStudent.parentEmail}`}
                className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
              >
                <Mail className="h-4 w-4 text-slate-400" />
                {activeStudent.parentEmail}
              </a>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setActiveStudent(null)}>
                Close
              </Button>
              <Button
                variant="amber"
                onClick={() => {
                  updateStudentStatus(activeStudent.id, 'boarded');
                  setActiveStudent({ ...activeStudent, status: 'boarded' });
                }}
              >
                Mark Boarded
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {studentFormOpen && (
        <StudentFormModal
          buses={buses}
          routes={routes}
          students={students}
          qrCodeError={qrCodeError}
          schoolName={settings.schoolName}
          student={editingStudent}
          onClose={closeStudentForm}
          onSave={saveStudent}
        />
      )}

      <Modal
        open={Boolean(studentToDelete)}
        onClose={() => {
          setStudentToDelete(null);
          setDeleteError('');
        }}
        title="Delete student?"
        subtitle="This removes the student from the school roster and QR scan list."
        maxWidth="sm"
      >
        {studentToDelete && (
          <div className="space-y-4">
            <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
              Delete <span className="font-semibold">{studentToDelete.name}</span> (ID{' '}
              <span className="font-mono font-semibold">{studentToDelete.id}</span>)? This action
              cannot be undone.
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
                  setStudentToDelete(null);
                  setDeleteError('');
                }}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  if (!deleteStudent(studentToDelete.id)) {
                    setDeleteError(
                      'The student record could not be found. Refresh the roster and try again.'
                    );
                    return;
                  }
                  if (activeStudent?.id === studentToDelete.id) setActiveStudent(null);
                  setStudentToDelete(null);
                }}
              >
                Delete student
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {scanAction && (
        <QrBoardingScanner
          action={scanAction}
          students={students}
          qrCodeError={qrCodeError}
          onClose={() => setScanAction(null)}
          onUpdateStatus={updateStudentStatus}
        />
      )}
    </div>
  );
}
