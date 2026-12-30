import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  QrCode,
  ScanLine,
  UserRoundCheck,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import type { Student, StudentStatus } from '@/types';
import { getStudentStatusMeta } from '@/utils/format';
import { isSecureStudentQrCode, readStudentQrCode } from '@/utils/studentQr';

interface NativeQrDetector {
  detect(source: HTMLVideoElement): Promise<Array<{ rawValue: string }>>;
}

interface NativeQrDetectorConstructor {
  new (options: { formats: string[] }): NativeQrDetector;
}

declare global {
  interface Window {
    BarcodeDetector?: NativeQrDetectorConstructor;
  }
}

type ScanAction = Extract<StudentStatus, 'boarded' | 'dropped-off'>;

interface QrBoardingScannerProps {
  action: ScanAction;
  students: Student[];
  qrCodeError: string;
  onClose: () => void;
  onUpdateStatus: (studentId: string, status: StudentStatus) => void;
}

function formatTripDate(dateValue?: string): string {
  if (!dateValue) return 'Date unavailable';
  const [year, month, day] = dateValue.split('-').map(Number);
  if (!year || !month || !day) return 'Date unavailable';

  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(year, month - 1, day));
}

export function QrBoardingScanner({
  action,
  students,
  qrCodeError,
  onClose,
  onUpdateStatus,
}: QrBoardingScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraMessage, setCameraMessage] = useState('');
  const [qrValue, setQrValue] = useState('');
  const [feedback, setFeedback] = useState<{ tone: 'error' | 'success'; message: string } | null>(
    null
  );
  const [verifiedStudentId, setVerifiedStudentId] = useState<string | null>(null);

  const isBoarding = action === 'boarded';
  const actionName = isBoarding ? 'boarding' : 'drop-off';
  const confirmationTitle = isBoarding ? 'Boarding confirmed' : 'Drop-off confirmed';
  const confirmButtonLabel = isBoarding ? 'Confirm boarding' : 'Confirm drop-off';

  const releaseCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  const stopCamera = useCallback(() => {
    setCameraActive(false);
    releaseCamera();
  }, [releaseCamera]);

  useEffect(() => () => releaseCamera(), [releaseCamera]);

  useEffect(() => {
    const Detector = window.BarcodeDetector;
    if (!cameraActive || !Detector) return;

    let detector: NativeQrDetector;
    try {
      detector = new Detector({ formats: ['qr_code'] });
    } catch {
      setCameraMessage('This camera does not support QR detection. Enter the pickup code manually.');
      setCameraActive(false);
      releaseCamera();
      return;
    }

    let cancelled = false;
    let timeoutId: number | undefined;
    const scanFrame = async () => {
      const video = videoRef.current;
      if (video && video.readyState >= HTMLMediaElement.HAVE_ENOUGH_DATA) {
        try {
          const result = await detector.detect(video);
          if (cancelled) return;
          const rawValue = result.find((item) => item.rawValue.trim())?.rawValue;
          if (rawValue) {
            setQrValue(rawValue);
            setFeedback(null);
            setCameraMessage('QR captured. Confirm the student details below.');
            setCameraActive(false);
            releaseCamera();
            return;
          }
        } catch {
          if (cancelled) return;
          setCameraMessage('Could not read the QR code. Adjust it in the frame or enter the code manually.');
          setCameraActive(false);
          releaseCamera();
          return;
        }
      }

      if (!cancelled) timeoutId = window.setTimeout(scanFrame, 250);
    };

    void scanFrame();
    return () => {
      cancelled = true;
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [cameraActive, releaseCamera]);

  const startCamera = async () => {
    setCameraMessage('');
    setFeedback(null);
    if (!window.BarcodeDetector) {
      setCameraMessage('Camera QR detection is not supported in this browser. Enter the pickup code manually.');
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraMessage('Camera access is unavailable here. Enter the pickup code manually.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: 'environment' } },
      });
      const video = videoRef.current;
      if (!video) {
        stream.getTracks().forEach((track) => track.stop());
        setCameraMessage('Camera preview is unavailable. Enter the pickup code manually.');
        return;
      }
      streamRef.current = stream;
      video.srcObject = stream;
      await video.play();
      setCameraActive(true);
    } catch (error) {
      releaseCamera();
      const message =
        error instanceof DOMException && error.name === 'NotAllowedError'
          ? 'Camera permission was denied. Allow camera access or enter the code manually.'
          : error instanceof DOMException && error.name === 'NotFoundError'
            ? 'No camera was found. Enter the pickup code manually.'
            : 'Could not open the camera. Enter the pickup code manually.';
      setCameraMessage(message);
    }
  };

  const handleVerify = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    setVerifiedStudentId(null);
    if (qrCodeError) {
      setFeedback({ tone: 'error', message: qrCodeError });
      return;
    }

    const normalizedCode = readStudentQrCode(qrValue);
    if (!isSecureStudentQrCode(normalizedCode)) {
      setFeedback({ tone: 'error', message: 'That is not a valid secure SchoolRide student QR code.' });
      return;
    }

    const matchingStudents = students.filter(
      (item) => item.pickupCode.trim().toUpperCase() === normalizedCode
    );
    if (matchingStudents.length > 1) {
      setFeedback({ tone: 'error', message: 'This QR code is assigned to multiple students. Ask an administrator to resolve it.' });
      return;
    }
    const student = matchingStudents[0];

    if (!student) {
      setFeedback({ tone: 'error', message: 'No student matches that QR or pickup code.' });
      return;
    }

    if (isBoarding && student.status !== 'waiting') {
      const message =
        student.status === 'boarded'
          ? `${student.name} is already marked as boarded.`
          : `${student.name} cannot board: current status is ${getStudentStatusMeta(student.status).label.toLowerCase()}.`;
      setFeedback({ tone: 'error', message });
      return;
    }

    if (!isBoarding && student.status !== 'boarded') {
      const message =
        student.status === 'dropped-off'
          ? `${student.name} is already marked as dropped off.`
          : `${student.name} must be marked boarded before drop-off can be confirmed.`;
      setFeedback({ tone: 'error', message });
      return;
    }

    onUpdateStatus(student.id, action);
    stopCamera();
    setVerifiedStudentId(student.id);
    setQrValue('');
    setFeedback({
      tone: 'success',
      message: `${student.name} verified for ${actionName}.`,
    });
  };

  const verifiedStudent = students.find((student) => student.id === verifiedStudentId);
  const verifiedTime =
    verifiedStudent &&
    (isBoarding ? verifiedStudent.boardedAt : verifiedStudent.droppedOffAt);
  const verifiedDate =
    verifiedStudent &&
    formatTripDate(isBoarding ? verifiedStudent.boardedOn : verifiedStudent.droppedOffOn);

  return (
    <Modal
      open
      onClose={onClose}
      title={`QR ${isBoarding ? 'boarding' : 'drop-off'} verification`}
      subtitle="Scan the student QR code or enter the pickup code printed on their pass."
      maxWidth="lg"
    >
      <div className="max-h-[70vh] space-y-4 overflow-y-auto">
        {qrCodeError && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
            {qrCodeError}
          </p>
        )}
        <div className="grid gap-4 md:grid-cols-[1.05fr_0.95fr]">
          <div className="relative flex min-h-48 items-center justify-center overflow-hidden rounded-2xl bg-navy-950">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              aria-label="Live QR scanner camera preview"
              className={`absolute inset-0 h-full w-full object-cover ${cameraActive ? 'block' : 'hidden'}`}
            />
            {cameraActive ? (
              <>
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="relative h-36 w-36 rounded-2xl border-2 border-sky-300 shadow-[0_0_0_999px_rgba(15,23,42,0.28)]">
                    <ScanLine className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 text-sky-200" />
                  </div>
                </div>
                <span className="absolute bottom-3 left-3 rounded-lg bg-slate-950/75 px-2.5 py-1 text-[11px] font-medium text-white">
                  Align the student QR inside the frame
                </span>
              </>
            ) : (
              <div className="px-6 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-sky-200">
                  <QrCode className="h-7 w-7" />
                </span>
                <p className="mt-3 text-sm font-semibold text-white">QR scanner ready</p>
                <p className="mt-1 text-xs text-slate-300">
                  Camera access is requested only when you start scanning.
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-center gap-3">
            {cameraActive ? (
              <Button variant="secondary" onClick={stopCamera}>
                Stop camera
              </Button>
            ) : (
              <Button variant="primary" onClick={() => void startCamera()} disabled={Boolean(qrCodeError)}>
                <Camera className="h-4 w-4" />
                Start camera scanner
              </Button>
            )}
            {cameraMessage && (
              <p role="status" className="rounded-xl bg-sky-50 px-3 py-2.5 text-xs leading-5 text-sky-900">
                {cameraMessage}
              </p>
            )}
            <p className="text-[11px] leading-5 text-slate-500">
              Camera scanning requires browser support and permission. Manual pickup-code entry is always available.
            </p>
          </div>
        </div>

        <form onSubmit={handleVerify} className="space-y-3 rounded-2xl border border-slate-200 p-4">
          <label htmlFor="student-qr-code" className="block text-sm font-semibold text-slate-800">
            Student QR / pickup code
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="student-qr-code"
              value={qrValue}
              onChange={(event) => {
                setQrValue(event.target.value);
                setFeedback(null);
                setVerifiedStudentId(null);
              }}
              autoComplete="off"
              placeholder="Example: SR1-…"
              className="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 font-mono text-sm text-navy-950 outline-none transition placeholder:font-sans placeholder:text-slate-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            />
            <Button type="submit" variant="amber" disabled={!qrValue.trim() || Boolean(qrCodeError)}>
              <UserRoundCheck className="h-4 w-4" />
              {confirmButtonLabel}
            </Button>
          </div>
          <p className="text-[11px] leading-5 text-slate-500">
            {isBoarding
              ? 'Only students currently waiting can be checked in. Duplicate scans are rejected.'
              : 'Only students already boarded can be checked out. Duplicate scans are rejected.'}
          </p>
        </form>

        {feedback && (
          <div
            role={feedback.tone === 'error' ? 'alert' : 'status'}
            className={`flex items-start gap-3 rounded-2xl border p-4 ${
              feedback.tone === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-rose-200 bg-rose-50 text-rose-900'
            }`}
          >
            {feedback.tone === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold">
                {feedback.tone === 'success' ? confirmationTitle : 'Verification failed'}
              </p>
              <p className="mt-1 text-xs leading-5">{feedback.message}</p>
              {verifiedStudent && feedback.tone === 'success' && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold">{verifiedStudent.name}</span>
                  <Badge
                    className={`${getStudentStatusMeta(verifiedStudent.status).bg} ${
                      getStudentStatusMeta(verifiedStudent.status).text
                    }`}
                  >
                    {getStudentStatusMeta(verifiedStudent.status).label}
                  </Badge>
                  <span className="w-full text-[11px] text-emerald-800">
                    Confirmed {verifiedTime ?? 'just now'} · {verifiedDate}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
