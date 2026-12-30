import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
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
import { ensureUniqueSecureStudentQrCodes, isSecureStudentQrCode } from '@/utils/studentQr';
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
  qrCodeError: string;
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
  setBusDelay: (busId: string, delayMinutes: number | null) => boolean;
  sendEmergencySos: (busId: string, driverId: string) => boolean;
  saveRoute: (route: BusRoute, originalId?: string) => boolean;
  deleteRoute: (routeId: string) => boolean;
  saveStudent: (student: Student, originalId?: string) => boolean;
  deleteStudent: (studentId: string) => boolean;
  saveBus: (bus: Bus, originalId?: string) => boolean;
  deleteBus: (busId: string) => boolean;
  saveDriver: (driver: Driver, originalId?: string) => boolean;
  deleteDriver: (driverId: string) => boolean;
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
  const [buses, setBuses] = useLocalStorage<Bus[]>('schoolride_buses_v1', INITIAL_BUSES);
  const [routes, setRoutes] = useLocalStorage<BusRoute[]>(
    'schoolride_routes_v1',
    INITIAL_ROUTES
  );
  const [driverProfiles, setDriverProfiles] = useLocalStorage<Driver[]>(
    'schoolride_drivers_v1',
    INITIAL_DRIVERS
  );
  const drivers = useMemo(
    () => driverProfiles.map((driver) => ({
        ...driver,
        assignedBusId: buses.find((bus) => bus.driverId === driver.id)?.id ?? '',
      })),
    [driverProfiles, buses]
  );
  const [students, setStudents] = useLocalStorage<Student[]>(
    'schoolride_students_v1',
    INITIAL_STUDENTS
  );
  const [qrCodeError, setQrCodeError] = useState('');
  const [tripSessions, setTripSessions] = useLocalStorage<Record<string, TripSession>>(
    'schoolride_trip_sessions_v1',
    {}
  );
  const [alerts, setAlerts] = useLocalStorage<TrackAlert[]>(
    'schoolride_alerts_v1',
    INITIAL_ALERTS,
    true
  );
  const [settings, setSettings] = useLocalStorage<AppSettings>(
    'schoolride_settings_v1',
    INITIAL_SETTINGS
  );
  const [selectedBusId, setSelectedBusId] = useState<string>(INITIAL_BUSES[0].id);
  const [isSimPlaying, setIsSimPlaying] = useState<boolean>(true);
  const [globalSearch, setGlobalSearch] = useState<string>('');

  useEffect(() => {
    try {
      const securedStudents = ensureUniqueSecureStudentQrCodes(students);
      if (securedStudents !== students) setStudents(securedStudents);
      setQrCodeError('');
    } catch (error) {
      setQrCodeError(
        error instanceof Error ? error.message : 'Secure student QR codes could not be generated.'
      );
    }
  }, [setStudents, students]);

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
    busId?: string,
    metadata?: Pick<TrackAlert, 'studentId' | 'recipientEmail' | 'delayMinutes'>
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
      ...metadata,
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
        bus?.id,
        { studentId: student.id, recipientEmail: student.parentEmail }
      );
    }
  };

  const setBusDelay = (busId: string, delayMinutes: number | null): boolean => {
    const bus = buses.find((item) => item.id === busId);
    if (
      !bus ||
      bus.status === 'maintenance' ||
      (delayMinutes !== null && bus.status !== 'on-time' && bus.status !== 'delayed') ||
      (delayMinutes === null && bus.status !== 'delayed') ||
      (delayMinutes !== null && (!Number.isFinite(delayMinutes) || delayMinutes < 1))
    ) {
      return false;
    }

    const nextDelayMinutes = delayMinutes === null ? 0 : Math.ceil(delayMinutes);
    const nextStatus = delayMinutes === null ? 'on-time' : 'delayed';
    if (bus.status === nextStatus && bus.delayMinutes === nextDelayMinutes) return false;

    setBuses((prev) =>
      prev.map((item) =>
        item.id === busId
          ? { ...item, status: nextStatus, delayMinutes: nextDelayMinutes }
          : item
      )
    );

    if (delayMinutes !== null) {
      const route = routes.find((item) => item.id === bus.routeId);
      createAlert(
        bus.status === 'delayed' ? `${bus.number} delay updated` : `${bus.number} delayed`,
        `${bus.number} is running ${nextDelayMinutes} minutes behind schedule. Next stop: ${bus.nextStopName}.`,
        'delay',
        route?.code,
        bus.id,
        { delayMinutes: nextDelayMinutes }
      );
    } else {
      setAlerts((prev) =>
        prev.map((alert) =>
          alert.busId === bus.id && alert.category === 'delay' && !alert.resolved
            ? { ...alert, read: true, resolved: true }
            : alert
        )
      );
    }

    return true;
  };

  const sendEmergencySos = (busId: string, driverId: string): boolean => {
    const bus = buses.find((item) => item.id === busId);
    const driver = drivers.find((item) => item.id === driverId);
    const route = bus ? routes.find((item) => item.id === bus.routeId) : undefined;
    const hasActiveSos = alerts.some(
      (alert) => alert.category === 'emergency' && alert.busId === busId && !alert.resolved
    );
    if (!bus || !driver || !route || bus.driverId !== driver.id || hasActiveSos) return false;

    createAlert(
      `Emergency SOS — ${bus.number}`,
      `${driver.name} sent an emergency SOS for ${bus.number} on ${route.code}. Last known location: ${bus.nextStopName} (${Math.round(bus.routeProgress * 100)}% along the route).`,
      'emergency',
      route.code,
      bus.id
    );
    return true;
  };

  const saveRoute = (route: BusRoute, originalId?: string): boolean => {
    const normalizedCode = route.code.trim().toLowerCase();
    const existingRoute = originalId ? routes.find((item) => item.id === originalId) : undefined;
    const hasDuplicateCode = routes.some(
      (item) => item.id !== originalId && item.code.trim().toLowerCase() === normalizedCode
    );
    const stopIds = route.stops.map((stop) => stop.id);
    const stopIdsAreUnique = new Set(stopIds).size === stopIds.length;
    if (
      !route.id.trim() ||
      !normalizedCode ||
      !route.name.trim() ||
      !Number.isFinite(route.distanceKm) ||
      route.distanceKm <= 0 ||
      !Number.isInteger(route.estimatedDurationMin) ||
      route.estimatedDurationMin <= 0 ||
      route.stops.length === 0 ||
      !stopIdsAreUnique ||
      route.stops.some(
        (stop) =>
          !stop.id.trim() ||
          !stop.name.trim() ||
          !stop.address.trim() ||
          !(stop.pickupTime?.trim() || stop.dropOffTime?.trim() || stop.scheduledTime.trim())
      ) ||
      hasDuplicateCode ||
      (originalId && !existingRoute) ||
      (!originalId && routes.some((item) => item.id === route.id))
    ) {
      return false;
    }

    const normalizedRoute: BusRoute = {
      ...route,
      code: route.code.trim(),
      name: route.name.trim(),
      stops: route.stops.map((stop) => ({
        ...stop,
        name: stop.name.trim(),
        address: stop.address.trim(),
        scheduledTime:
          stop.pickupTime?.trim() || stop.scheduledTime.trim() || stop.dropOffTime?.trim() || 'Not scheduled',
        pickupTime: stop.pickupTime?.trim() || undefined,
        dropOffTime: stop.dropOffTime?.trim() || undefined,
      })),
    };
    const stopsChanged =
      !existingRoute ||
      existingRoute.stops.length !== normalizedRoute.stops.length ||
      existingRoute.stops.some((stop, index) => {
        const nextStop = normalizedRoute.stops[index];
        return (
          !nextStop ||
          stop.id !== nextStop.id ||
          stop.name !== nextStop.name ||
          stop.address !== nextStop.address
        );
      });

    setRoutes((prev) =>
      originalId
        ? prev.map((item) => (item.id === originalId ? normalizedRoute : item))
        : [...prev, normalizedRoute]
    );
    if (stopsChanged) {
      const firstPickupStop =
        normalizedRoute.stops.find(
          (stop) => stop.name.toLowerCase() !== settings.schoolName.toLowerCase()
        ) ?? normalizedRoute.stops[0];
      setStudents((prev) =>
        prev.map((student) => {
          if (student.routeId !== normalizedRoute.id) return student;
          const matchingStop =
            normalizedRoute.stops.find((stop) => stop.id === student.stopId) ??
            normalizedRoute.stops.find(
              (stop) => stop.name.toLowerCase() === student.stopName.toLowerCase()
            );
          const stop = matchingStop ?? firstPickupStop;
          return {
            ...student,
            routeId: normalizedRoute.id,
            stopId: stop.id,
            stopName: stop.name,
          };
        })
      );
      setBuses((prev) =>
        prev.map((bus) =>
          bus.routeId === normalizedRoute.id
            ? {
                ...bus,
                routeProgress: 0,
                heading: 0,
                nextStopName: normalizedRoute.stops[0].name,
                etaNextStopMin: 0,
              }
            : bus
        )
      );
    }
    return true;
  };

  const deleteRoute = (routeId: string): boolean => {
    if (
      routes.length <= 1 ||
      !routes.some((route) => route.id === routeId) ||
      buses.some((bus) => bus.routeId === routeId) ||
      students.some((student) => student.routeId === routeId)
    ) {
      return false;
    }
    setRoutes((prev) => prev.filter((route) => route.id !== routeId));
    return true;
  };

  const saveStudent = (student: Student, originalId?: string): boolean => {
    const normalizedId = student.id.trim().toLowerCase();
    const normalizedPickupCode = student.pickupCode.trim().toUpperCase();
    const existingStudent = originalId
      ? students.find((item) => item.id === originalId)
      : undefined;
    const duplicateId = students.some(
      (item) => item.id !== originalId && item.id.toLowerCase() === normalizedId
    );
    const duplicatePickupCode = students.some(
      (item) =>
        item.id !== originalId &&
        item.pickupCode.trim().toUpperCase() === normalizedPickupCode
    );
    if (
      !normalizedId ||
      duplicateId ||
      qrCodeError ||
      !isSecureStudentQrCode(normalizedPickupCode) ||
      duplicatePickupCode ||
      (originalId && !existingStudent)
    ) {
      return false;
    }

    const securedStudent = { ...student, pickupCode: normalizedPickupCode };

    setStudents((prev) =>
      originalId
        ? prev.map((item) => (item.id === originalId ? securedStudent : item))
        : [...prev, securedStudent]
    );
    return true;
  };

  const deleteStudent = (studentId: string): boolean => {
    if (!students.some((student) => student.id === studentId)) return false;
    setStudents((prev) => prev.filter((student) => student.id !== studentId));
    return true;
  };

  const saveBus = (bus: Bus, originalId?: string): boolean => {
    const normalizedNumber = bus.number.trim().toLowerCase();
    const normalizedPlate = bus.plateNumber.trim().toLowerCase();
    const existingBus = originalId ? buses.find((item) => item.id === originalId) : undefined;
    const route = routes.find((item) => item.id === bus.routeId);
    const hasDuplicateNumber = buses.some(
      (item) => item.id !== originalId && item.number.trim().toLowerCase() === normalizedNumber
    );
    const hasDuplicatePlate = buses.some(
      (item) =>
        item.id !== originalId && item.plateNumber.trim().toLowerCase() === normalizedPlate
    );
    if (
      !bus.id.trim() ||
      !normalizedNumber ||
      !normalizedPlate ||
      !bus.model.trim() ||
      !Number.isInteger(bus.capacity) ||
      bus.capacity < Math.max(1, existingBus?.occupied ?? bus.occupied) ||
      hasDuplicateNumber ||
      hasDuplicatePlate ||
      (originalId && !existingBus) ||
      (!originalId && buses.some((item) => item.id === bus.id)) ||
      !route ||
      (bus.driverId && !drivers.some((driver) => driver.id === bus.driverId))
    ) {
      return false;
    }

    const routeChanged = Boolean(existingBus && existingBus.routeId !== bus.routeId);
    const updatedBus: Bus = {
      ...existingBus,
      ...bus,
      number: bus.number.trim(),
      plateNumber: bus.plateNumber.trim(),
      model: bus.model.trim(),
      occupied: existingBus?.occupied ?? bus.occupied,
      status: existingBus?.status ?? bus.status,
      routeProgress: routeChanged ? 0 : (existingBus?.routeProgress ?? bus.routeProgress),
      speedKmh: existingBus?.speedKmh ?? bus.speedKmh,
      heading: routeChanged ? 0 : (existingBus?.heading ?? bus.heading),
      fuelPercent: existingBus?.fuelPercent ?? bus.fuelPercent,
      delayMinutes: existingBus?.delayMinutes ?? bus.delayMinutes,
      nextStopName: routeChanged
        ? (route.stops[0]?.name ?? bus.nextStopName)
        : (existingBus?.nextStopName ?? bus.nextStopName),
      etaNextStopMin: routeChanged ? 0 : (existingBus?.etaNextStopMin ?? bus.etaNextStopMin),
      lastUpdated: existingBus?.lastUpdated ?? bus.lastUpdated,
      mileageKm: existingBus?.mileageKm ?? bus.mileageKm,
      lastServiceDate: existingBus?.lastServiceDate ?? bus.lastServiceDate,
    };

    setBuses((prev) => {
      const saved = originalId
        ? prev.map((item) => (item.id === originalId ? updatedBus : item))
        : [...prev, updatedBus];
      return updatedBus.driverId
        ? saved.map((item) =>
            item.id !== updatedBus.id && item.driverId === updatedBus.driverId
              ? { ...item, driverId: '' }
              : item
          )
        : saved;
    });

    if (routeChanged) {
      const firstPickupStop =
        route.stops.find(
          (stop) => stop.name.toLowerCase() !== settings.schoolName.toLowerCase()
        ) ?? route.stops[0];
      if (firstPickupStop) {
        setStudents((prev) =>
          prev.map((student) => {
            if (student.busId !== updatedBus.id) return student;
            const matchingStop = route.stops.find(
              (stop) => stop.name.toLowerCase() === student.stopName.toLowerCase()
            );
            const stop = matchingStop ?? firstPickupStop;
            return {
              ...student,
              routeId: route.id,
              stopId: stop.id,
              stopName: stop.name,
            };
          })
        );
      }
    }
    return true;
  };

  const deleteBus = (busId: string): boolean => {
    const bus = buses.find((item) => item.id === busId);
    const trip = tripSessions[busId];
    const tripIsActive =
      trip?.tripDate === getLocalDateString() &&
      (trip.status === 'in-progress' || trip.status === 'paused');
    if (
      !bus ||
      buses.length <= 1 ||
      students.some((student) => student.busId === busId) ||
      tripIsActive
    ) {
      return false;
    }

    setBuses((prev) => prev.filter((item) => item.id !== busId));
    setTripSessions((prev) => {
      const next = { ...prev };
      delete next[busId];
      return next;
    });
    setSelectedBusId((current) =>
      current === busId ? (buses.find((item) => item.id !== busId)?.id ?? '') : current
    );
    return true;
  };

  const saveDriver = (driver: Driver, originalId?: string): boolean => {
    const normalizedEmail = driver.email.trim().toLowerCase();
    const normalizedLicense = driver.licenseNumber.trim().toLowerCase();
    const existingDriver = originalId
      ? driverProfiles.find((item) => item.id === originalId)
      : undefined;
    const assignedBus = driver.assignedBusId
      ? buses.find((bus) => bus.id === driver.assignedBusId)
      : undefined;
    const hasDuplicateEmail = driverProfiles.some(
      (item) => item.id !== originalId && item.email.trim().toLowerCase() === normalizedEmail
    );
    const hasDuplicateLicense = driverProfiles.some(
      (item) =>
        item.id !== originalId && item.licenseNumber.trim().toLowerCase() === normalizedLicense
    );
    if (
      !driver.id.trim() ||
      !driver.name.trim() ||
      !driver.phone.trim() ||
      !normalizedEmail ||
      !normalizedLicense ||
      !Number.isInteger(driver.yearsExperience) ||
      driver.yearsExperience < 0 ||
      !Number.isFinite(driver.rating) ||
      hasDuplicateEmail ||
      hasDuplicateLicense ||
      (originalId && !existingDriver) ||
      (!originalId && driverProfiles.some((item) => item.id === driver.id)) ||
      (driver.assignedBusId && !assignedBus)
    ) {
      return false;
    }

    const nameParts = driver.name.trim().split(/\s+/);
    const updatedDriver: Driver = {
      ...driver,
      name: driver.name.trim(),
      initials: nameParts
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase(),
      phone: driver.phone.trim(),
      email: driver.email.trim(),
      licenseNumber: driver.licenseNumber.trim(),
      certifications: driver.certifications.map((certification) => certification.trim()).filter(Boolean),
      assignedBusId: assignedBus?.id ?? '',
    };

    setDriverProfiles((prev) =>
      originalId
        ? prev.map((item) => (item.id === originalId ? updatedDriver : item))
        : [...prev, updatedDriver]
    );
    setBuses((prev) =>
      prev.map((bus) => {
        if (bus.id === updatedDriver.assignedBusId) {
          return { ...bus, driverId: updatedDriver.id };
        }
        return bus.driverId === updatedDriver.id ? { ...bus, driverId: '' } : bus;
      })
    );
    return true;
  };

  const deleteDriver = (driverId: string): boolean => {
    if (!driverProfiles.some((driver) => driver.id === driverId)) return false;
    const assignedBus = buses.find((bus) => bus.driverId === driverId);
    const trip = assignedBus ? tripSessions[assignedBus.id] : undefined;
    const tripIsActive =
      trip?.tripDate === getLocalDateString() &&
      (trip.status === 'in-progress' || trip.status === 'paused');
    if (
      assignedBus &&
      (students.some((student) => student.busId === assignedBus.id) || tripIsActive)
    ) {
      return false;
    }

    setDriverProfiles((prev) => prev.filter((driver) => driver.id !== driverId));
    setBuses((prev) =>
      prev.map((bus) => (bus.driverId === driverId ? { ...bus, driverId: '' } : bus))
    );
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
    let resetStudents: Student[];
    try {
      resetStudents = ensureUniqueSecureStudentQrCodes(INITIAL_STUDENTS);
    } catch (error) {
      setQrCodeError(
        error instanceof Error ? error.message : 'Secure student QR codes could not be generated.'
      );
      return;
    }

    setBuses(INITIAL_BUSES);
    setRoutes(INITIAL_ROUTES);
    setDriverProfiles(INITIAL_DRIVERS);
    setStudents(resetStudents);
    setQrCodeError('');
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
        qrCodeError,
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
        setBusDelay,
        sendEmergencySos,
        saveRoute,
        deleteRoute,
        saveStudent,
        deleteStudent,
        saveBus,
        deleteBus,
        saveDriver,
        deleteDriver,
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
