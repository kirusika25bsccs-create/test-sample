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
  TrackAlert,
} from '@/types';

interface AppContextValue {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  buses: Bus[];
  routes: BusRoute[];
  drivers: Driver[];
  students: Student[];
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
