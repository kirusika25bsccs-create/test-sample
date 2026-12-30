import type { BusStatus, MapPoint, StudentStatus, AlertSeverity } from '@/types';

export function getBusStatusMeta(status: BusStatus): {
  label: string;
  bg: string;
  text: string;
  dot: string;
  ring: string;
} {
  switch (status) {
    case 'on-time':
      return {
        label: 'On Time',
        bg: 'bg-emerald-50',
        text: 'text-emerald-700',
        dot: 'bg-emerald-500',
        ring: 'ring-emerald-200',
      };
    case 'boarding':
      return {
        label: 'Boarding',
        bg: 'bg-sky-50',
        text: 'text-sky-700',
        dot: 'bg-sky-500',
        ring: 'ring-sky-200',
      };
    case 'delayed':
      return {
        label: 'Delayed',
        bg: 'bg-amber-50',
        text: 'text-amber-700',
        dot: 'bg-amber-500',
        ring: 'ring-amber-200',
      };
    case 'maintenance':
      return {
        label: 'Maintenance',
        bg: 'bg-rose-50',
        text: 'text-rose-700',
        dot: 'bg-rose-500',
        ring: 'ring-rose-200',
      };
    case 'idle':
    default:
      return {
        label: 'Parked',
        bg: 'bg-slate-100',
        text: 'text-slate-600',
        dot: 'bg-slate-400',
        ring: 'ring-slate-200',
      };
  }
}

export function getStudentStatusMeta(status: StudentStatus): {
  label: string;
  bg: string;
  text: string;
  dot: string;
} {
  switch (status) {
    case 'boarded':
      return {
        label: 'Boarded',
        bg: 'bg-emerald-50',
        text: 'text-emerald-700',
        dot: 'bg-emerald-500',
      };
    case 'waiting':
      return {
        label: 'Waiting',
        bg: 'bg-amber-50',
        text: 'text-amber-700',
        dot: 'bg-amber-500',
      };
    case 'dropped-off':
      return {
        label: 'Dropped Off',
        bg: 'bg-sky-50',
        text: 'text-sky-700',
        dot: 'bg-sky-500',
      };
    case 'absent':
    default:
      return {
        label: 'Absent',
        bg: 'bg-slate-100',
        text: 'text-slate-600',
        dot: 'bg-slate-400',
      };
  }
}

export function getAlertSeverityMeta(severity: AlertSeverity): {
  label: string;
  bg: string;
  text: string;
  border: string;
  dot: string;
} {
  switch (severity) {
    case 'critical':
      return {
        label: 'Critical',
        bg: 'bg-rose-50',
        text: 'text-rose-700',
        border: 'border-rose-200',
        dot: 'bg-rose-500',
      };
    case 'warning':
      return {
        label: 'Warning',
        bg: 'bg-amber-50',
        text: 'text-amber-700',
        border: 'border-amber-200',
        dot: 'bg-amber-500',
      };
    case 'info':
    default:
      return {
        label: 'Info',
        bg: 'bg-sky-50',
        text: 'text-sky-700',
        border: 'border-sky-200',
        dot: 'bg-sky-500',
      };
  }
}

/**
 * Computes an interpolated point and heading angle (degrees) along a polyline path
 * for a normalized progress value in [0, 1].
 */
export function getPointAlongPath(
  path: MapPoint[],
  progress: number
): { x: number; y: number; angle: number } {
  if (path.length === 0) return { x: 0, y: 0, angle: 0 };
  if (path.length === 1) return { x: path[0].x, y: path[0].y, angle: 0 };

  const clamped = Math.max(0, Math.min(1, progress));
  const segmentLengths: number[] = [];
  let totalLength = 0;

  for (let i = 0; i < path.length - 1; i++) {
    const dx = path[i + 1].x - path[i].x;
    const dy = path[i + 1].y - path[i].y;
    const len = Math.hypot(dx, dy);
    segmentLengths.push(len);
    totalLength += len;
  }

  let targetDist = clamped * totalLength;
  for (let i = 0; i < segmentLengths.length; i++) {
    const segLen = segmentLengths[i];
    if (targetDist <= segLen || i === segmentLengths.length - 1) {
      const t = segLen === 0 ? 0 : targetDist / segLen;
      const p1 = path[i];
      const p2 = path[i + 1];
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      return {
        x: p1.x + dx * t,
        y: p1.y + dy * t,
        angle: (Math.atan2(dy, dx) * 180) / Math.PI,
      };
    }
    targetDist -= segLen;
  }

  const last = path[path.length - 1];
  return { x: last.x, y: last.y, angle: 0 };
}

export function getProgressAlongPathToPoint(path: MapPoint[], point: MapPoint): number {
  if (path.length < 2) return 0;

  const segmentLengths: number[] = [];
  let totalLength = 0;

  for (let i = 0; i < path.length - 1; i++) {
    const length = Math.hypot(path[i + 1].x - path[i].x, path[i + 1].y - path[i].y);
    segmentLengths.push(length);
    totalLength += length;
  }
  if (totalLength === 0) return 0;

  let traversedLength = 0;
  let closestProgress = 0;
  let closestDistanceSquared = Number.POSITIVE_INFINITY;

  for (let i = 0; i < segmentLengths.length; i++) {
    const start = path[i];
    const end = path[i + 1];
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const segmentLength = segmentLengths[i];
    const projection = segmentLength === 0
      ? 0
      : Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / (segmentLength * segmentLength)));
    const nearestX = start.x + projection * dx;
    const nearestY = start.y + projection * dy;
    const distanceSquared = (point.x - nearestX) ** 2 + (point.y - nearestY) ** 2;

    if (distanceSquared < closestDistanceSquared) {
      closestDistanceSquared = distanceSquared;
      closestProgress = (traversedLength + projection * segmentLength) / totalLength;
    }

    traversedLength += segmentLength;
  }

  return closestProgress;
}

export function pathToSvgPoints(path: MapPoint[]): string {
  return path.map((p) => `${p.x},${p.y}`).join(' ');
}

export function formatEta(minutes: number): string {
  if (minutes <= 0) return 'Arriving';
  if (minutes === 1) return '1 min';
  return `${minutes} mins`;
}

export function getLocalDateString(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
