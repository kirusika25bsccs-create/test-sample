import { useEffect } from 'react';
import type { Bus, BusRoute, TripSession } from '@/types';
import { getLocalDateString, getPointAlongPath } from '@/utils/format';

interface UseLiveSimulationOptions {
  isPlaying: boolean;
  speedMultiplier: number;
  routes: BusRoute[];
  setBuses: React.Dispatch<React.SetStateAction<Bus[]>>;
  tripSessions: Record<string, TripSession>;
}

export function useLiveSimulation({
  isPlaying,
  speedMultiplier,
  routes,
  setBuses,
  tripSessions,
}: UseLiveSimulationOptions) {
  useEffect(() => {
    if (!isPlaying) return;

    const interval = window.setInterval(() => {
      setBuses((prevBuses) =>
        prevBuses.map((bus) => {
          const tripSession = tripSessions[bus.id];
          const tripStatus =
            tripSession?.tripDate === getLocalDateString() ? tripSession.status : undefined;
          if (
            bus.status === 'maintenance' ||
            bus.status === 'idle' ||
            tripStatus === 'paused' ||
            tripStatus === 'completed'
          ) {
            return bus;
          }

          const route = routes.find((r) => r.id === bus.routeId);
          if (!route) return bus;

          const baseStep = bus.status === 'delayed' ? 0.008 : bus.status === 'boarding' ? 0.006 : 0.014;
          let nextProgress = bus.routeProgress + baseStep * speedMultiplier;
          if (nextProgress >= 0.99) {
            nextProgress = 0.06;
          }

          const pos = getPointAlongPath(route.path, nextProgress);

          // Determine upcoming stop from progress
          const stopFraction = (nextProgress * (route.stops.length - 1)) % route.stops.length;
          const nextStopIndex = Math.min(route.stops.length - 1, Math.ceil(stopFraction));
          const nextStop = route.stops[nextStopIndex];
          const remainingToStop = Math.max(0.05, nextStopIndex - stopFraction);
          const etaMinutes = Math.max(
            1,
            Math.round(remainingToStop * 8) + (bus.status === 'delayed' ? bus.delayMinutes : 0)
          );

          const speedJitter = Math.round((Math.random() - 0.5) * 4);
          const baseSpeed = bus.status === 'delayed' ? 22 : bus.status === 'boarding' ? 16 : 38;
          const speedKmh = Math.max(8, Math.min(54, baseSpeed + speedJitter));

          return {
            ...bus,
            routeProgress: Number(nextProgress.toFixed(4)),
            heading: Math.round(pos.angle),
            speedKmh,
            nextStopName: nextStop.name,
            etaNextStopMin: etaMinutes,
            lastUpdated: 'Just now',
          };
        })
      );
    }, 1800);

    return () => window.clearInterval(interval);
  }, [isPlaying, speedMultiplier, routes, setBuses, tripSessions]);
}
