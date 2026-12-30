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
  sendBroadcastAlert: (title: string, message: string, routeCode?: string) => void;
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

  const updateStudentStatus = (studentId: string, status: StudentStatus) => {
    const statusTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    const statusDate = getLocalDateString();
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

  const sendBroadcastAlert = (title: string, message: string, routeCode?: string) => {
    const newAlert: TrackAlert = {
      id: `al-${Date.now()}`,
      title,
      message,
      severity: 'info',
      category: 'geofence',
      routeCode: routeCode || 'ALL',
      timestamp: 'Just now',
      read: false,
      resolved: false,
    };
    setAlerts((prev) => [newAlert, ...prev]);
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
