export type NavTab =
  | 'dashboard'
  | 'live-tracking'
  | 'routes'
  | 'students'
  | 'alerts'
  | 'drivers'
  | 'settings';

export type BusStatus = 'on-time' | 'delayed' | 'boarding' | 'idle' | 'maintenance';

export type TripStatus = 'not-started' | 'in-progress' | 'paused' | 'completed';

export type StudentStatus = 'boarded' | 'waiting' | 'dropped-off' | 'absent';

export type AlertSeverity = 'info' | 'warning' | 'critical';

export type AlertCategory =
  | 'delay'
  | 'route-change'
  | 'emergency'
  | 'safety'
  | 'geofence'
  | 'maintenance'
  | 'attendance';

export interface MapPoint {
  x: number; // 0 - 1000 SVG coordinate space
  y: number; // 0 - 600 SVG coordinate space
}

export interface RouteStop {
  id: string;
  name: string;
  address: string;
  position: MapPoint;
  scheduledTime: string;
  pickupTime?: string;
  dropOffTime?: string;
  etaMinutes: number;
  studentCount: number;
  status: 'completed' | 'next' | 'upcoming' | 'delayed';
}

export interface BusRoute {
  id: string;
  code: string;
  name: string;
  color: string;
  shift: 'Morning' | 'Afternoon';
  distanceKm: number;
  estimatedDurationMin: number;
  path: MapPoint[];
  stops: RouteStop[];
}

export interface Driver {
  id: string;
  name: string;
  initials: string;
  phone: string;
  email: string;
  licenseNumber: string;
  yearsExperience: number;
  rating: number;
  status: 'active' | 'off-duty' | 'on-break';
  assignedBusId: string;
  certifications: string[];
}

export interface Bus {
  id: string;
  number: string;
  plateNumber: string;
  model: string;
  capacity: number;
  occupied: number;
  status: BusStatus;
  routeId: string;
  driverId: string;
  speedKmh: number;
  heading: number;
  fuelPercent: number;
  routeProgress: number; // 0 to 1 along route path
  delayMinutes: number;
  nextStopName: string;
  etaNextStopMin: number;
  lastUpdated: string;
  mileageKm: number;
  lastServiceDate: string;
}

export interface TripSession {
  status: TripStatus;
  tripDate: string;
  startedAt?: string;
  completedAt?: string;
  lastUpdatedAt?: string;
}

export interface Student {
  id: string;
  name: string;
  initials: string;
  grade: string;
  homeroom: string;
  busId: string;
  routeId: string;
  stopId: string;
  stopName: string;
  status: StudentStatus;
  boardedAt?: string;
  boardedOn?: string;
  droppedOffAt?: string;
  droppedOffOn?: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  pickupCode: string;
}

export interface TrackAlert {
  id: string;
  title: string;
  message: string;
  severity: AlertSeverity;
  category: AlertCategory;
  busId?: string;
  routeCode?: string;
  studentId?: string;
  recipientEmail?: string;
  delayMinutes?: number;
  timestamp: string;
  read: boolean;
  resolved: boolean;
}

export interface AppSettings {
  schoolName: string;
  campusAddress: string;
  delayThresholdMin: number;
  speedLimitKmh: number;
  autoRefreshSec: number;
  geofenceAlerts: boolean;
  parentSmsNotifications: boolean;
  soundAlerts: boolean;
  simulationSpeed: 1 | 2 | 4;
}

export interface TripSummaryPoint {
  day: string;
  onTimePercent: number;
  studentsCarried: number;
}
