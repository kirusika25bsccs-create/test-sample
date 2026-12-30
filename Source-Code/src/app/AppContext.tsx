import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  INITIAL_ALERTS,
  INITIAL_BUSES,
  INITIAL_DRIVERS,
  INITIAL_ROUTES,
  INITIAL_SETTINGS,
  INITIAL_STUDENTS,
} from '@/data/mockData';
import { useLiveSimulation } from '@/hooks/useLiveSimulation';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { getLocalDateString } from '@/utils/format';
import type {
  AppSettings,
  Bus,
  BusRoute,
  Driver,
  AlertCategory,
  AlertSeverity,
  NavTab,
  Student,
  StudentStatus,
  TripSession,
  TripStatus,
  TrackAlert,
} from '@/types';

interface AppContextValue {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  buses: Bus[];
  routes: BusRoute[];
  drivers: Driver[];
  students: Student[];
  tripSessions: Record<string, TripSession>;
  alerts: TrackAlert[];
  settings: AppSettings;
  selectedBusId: string;
  setSelectedBusId: (id: string) => void;
  isSimPlaying: boolean;
  setIsSimPlaying: React.Dispatch<React.SetStateAction<boolean>>;
  unreadAlertsCount: number;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  updateStudentStatus: (studentId: string, status: StudentStatus) => void;
  saveStudent: (student: Student, originalId?: string) => boolean;
  deleteStudent: (studentId: string) => boolean;
  transitionTripStatus: (busId: string, nextStatus: TripStatus) => boolean;
  markAlertRead: (alertId: string) => void;
  resolveAlert: (alertId: string) => void;
  markAllAlertsRead: () => void;
  sendBroadcastAlert: (
    title: string,
    message: string,
    routeCode?: string,
    category?: AlertCategory
  ) => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
  resetDemoData: () => void;
  openBusOnMap: (busId: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [buses, setBuses] = useState<Bus[]>(INITIAL_BUSES);
  const [routes] = useState<BusRoute[]>(INITIAL_ROUTES);
  const [drivers] = useState<Driver[]>(INITIAL_DRIVERS);
  const [students, setStudents] = useLocalStorage<Student[]>(
    'schoolride_students_v1',
    INITIAL_STUDENTS
  );
  const [tripSessions, setTripSessions] = useLocalStorage<Record<string, TripSession>>(
    'schoolride_trip_sessions_v1',
    {}
  );
  const [alerts, setAlerts] = useLocalStorage<TrackAlert[]>('schoolride_alerts_v1', INITIAL_ALERTS);
  const [settings, setSettings] = useLocalStorage<AppSettings>(
    'schoolride_settings_v1',
    INITIAL_SETTINGS
  );
  const [selectedBusId, setSelectedBusId] = useState<string>(INITIAL_BUSES[0].id);
  const [isSimPlaying, setIsSimPlaying] = useState<boolean>(true);
  const [globalSearch, setGlobalSearch] = useState<string>('');

  useLiveSimulation({
    isPlaying: isSimPlaying,
    speedMultiplier: settings.simulationSpeed,
    routes,
    setBuses,
    tripSessions,
  });

  const unreadAlertsCount = useMemo(
    () => alerts.filter((a) => !a.read && !a.resolved).length,
    [alerts]
  );

  const createAlert = (
    title: string,
    message: string,
    category: AlertCategory,
    routeCode?: string,
    busId?: string
  ) => {
    const severity: AlertSeverity =
      category === 'emergency'
        ? 'critical'
        : category === 'delay' || category === 'route-change'
          ? 'warning'
          : 'info';
    const newAlert: TrackAlert = {
      id: `al-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title,
      message,
      severity,
      category,
      routeCode,
      busId,
      timestamp: 'Just now',
      read: false,
      resolved: false,
    };
    setAlerts((prev) => [newAlert, ...prev].slice(0, 100));
  };

  const updateStudentStatus = (studentId: string, status: StudentStatus) => {
    const student = students.find((item) => item.id === studentId);
    if (!student || student.status === status) return;

    const statusTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    const statusDate = getLocalDateString();
    const bus = buses.find((item) => item.id === student.busId);
    const route = routes.find((item) => item.id === student.routeId);
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              status,
              boardedAt:
                status === 'boarded'
                  ? statusTime
                  : s.boardedAt,
              boardedOn: status === 'boarded' ? statusDate : s.boardedOn,
              droppedOffAt: status === 'dropped-off' ? statusTime : undefined,
              droppedOffOn: status === 'dropped-off' ? statusDate : undefined,
            }
          : s
      )
    );

    if (status === 'boarded' || status === 'dropped-off') {
      const eventLabel = status === 'boarded' ? 'boarded' : 'was dropped off';
      createAlert(
        `${student.name} ${eventLabel}`,
        `${student.name} ${eventLabel} at ${statusTime}${status === 'boarded' ? ` at ${student.stopName}` : ` at ${route?.name ?? 'the assigned route'}`}.${bus ? ` ${bus.number}.` : ''}`,
        'attendance',
        route?.code,
        bus?.id
      );
    }
  };

  const saveStudent = (student: Student, originalId?: string): boolean => {
    const normalizedId = student.id.trim().toLowerCase();
    const existingStudent = originalId
      ? students.find((item) => item.id === originalId)
      : undefined;
    const duplicateId = students.some(
      (item) => item.id !== originalId && item.id.toLowerCase() === normalizedId
    );
    if (!normalizedId || duplicateId || (originalId && !existingStudent)) return false;

    setStudents((prev) =>
      originalId
        ? prev.map((item) => (item.id === originalId ? student : item))
        : [...prev, student]
    );
    return true;
  };

  const deleteStudent = (studentId: string): boolean => {
    if (!students.some((student) => student.id === studentId)) return false;
    setStudents((prev) => prev.filter((student) => student.id !== studentId));
    return true;
  };

  const transitionTripStatus = (busId: string, nextStatus: TripStatus): boolean => {
    if (!buses.some((bus) => bus.id === busId)) return false;

    const tripDate = getLocalDateString();
    const storedSession = tripSessions[busId];
    const currentSession: TripSession =
      storedSession?.tripDate === tripDate
        ? storedSession
        : { status: 'not-started', tripDate };
    const allowed =
      (currentSession.status === 'not-started' && nextStatus === 'in-progress') ||
      (currentSession.status === 'in-progress' &&
        (nextStatus === 'paused' || nextStatus === 'completed')) ||
      (currentSession.status === 'paused' &&
        (nextStatus === 'in-progress' || nextStatus === 'completed'));
    if (!allowed) return false;

    const updatedAt = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    setTripSessions((prev) => {
      const storedPreviousSession = prev[busId];
      const previousSession: TripSession =
        storedPreviousSession?.tripDate === tripDate
          ? storedPreviousSession
          : { status: 'not-started', tripDate };
      return {
        ...prev,
        [busId]: {
          ...previousSession,
          status: nextStatus,
          tripDate,
          startedAt:
            nextStatus === 'in-progress' && !previousSession.startedAt
              ? updatedAt
              : previousSession.startedAt,
          completedAt: nextStatus === 'completed' ? updatedAt : previousSession.completedAt,
          lastUpdatedAt: updatedAt,
        },
      };
    });
    return true;
  };

  const markAlertRead = (alertId: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === alertId ? { ...a, read: true } : a)));
  };

  const resolveAlert = (alertId: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, read: true, resolved: true } : a))
    );
  };

  const markAllAlertsRead = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
  };

  const sendBroadcastAlert = (
    title: string,
    message: string,
    routeCode?: string,
    category: AlertCategory = 'geofence'
  ) => {
    createAlert(title, message, category, routeCode || 'ALL');
  };

  const updateSettings = (partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  };

  const resetDemoData = () => {
    setBuses(INITIAL_BUSES);
    setStudents(INITIAL_STUDENTS);
    setTripSessions({});
    setAlerts(INITIAL_ALERTS);
    setSettings(INITIAL_SETTINGS);
    setSelectedBusId(INITIAL_BUSES[0].id);
  };

  const openBusOnMap = (busId: string) => {
    setSelectedBusId(busId);
    setActiveTab('live-tracking');
  };

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        buses,
        routes,
        drivers,
        students,
        tripSessions,
        alerts,
        settings,
        selectedBusId,
        setSelectedBusId,
        isSimPlaying,
        setIsSimPlaying,
        unreadAlertsCount,
        globalSearch,
        setGlobalSearch,
        updateStudentStatus,
        saveStudent,
        deleteStudent,
        transitionTripStatus,
        markAlertRead,
        resolveAlert,
        markAllAlertsRead,
        sendBroadcastAlert,
        updateSettings,
        resetDemoData,
        openBusOnMap,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
