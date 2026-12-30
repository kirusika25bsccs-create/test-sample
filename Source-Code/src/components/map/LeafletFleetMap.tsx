import { useEffect, useMemo } from 'react';
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
} from 'react-leaflet';
import { divIcon, latLngBounds, type LatLngExpression } from 'leaflet';
import type { Bus as FleetBus, BusRoute, MapPoint } from '@/types';
import { formatEta, getBusStatusMeta, getPointAlongPath } from '@/utils/format';

interface LeafletFleetMapProps {
  buses: FleetBus[];
  routes: BusRoute[];
  schoolName: string;
  selectedBusId?: string;
  highlightedStopId?: string;
  showLabels?: boolean;
  height?: number;
  onSelectBus?: (busId: string) => void;
}

const DEMO_MAP_ORIGIN = { latitude: 39.7392, longitude: -104.9903 };
const LATITUDE_STEP = 0.00012;
const LONGITUDE_STEP = 0.00014;

function toLatLng(point: MapPoint): LatLngExpression {
  return [
    DEMO_MAP_ORIGIN.latitude + (500 - point.y) * LATITUDE_STEP,
    DEMO_MAP_ORIGIN.longitude + (point.x - 500) * LONGITUDE_STEP,
  ];
}

const BUS_ICON = divIcon({
  className: 'schoolride-leaflet-icon',
  html: '<span class="schoolride-bus-marker"><span>B</span></span>',
  iconSize: [42, 42],
  iconAnchor: [21, 21],
});

const SELECTED_BUS_ICON = divIcon({
  className: 'schoolride-leaflet-icon',
  html: '<span class="schoolride-bus-marker schoolride-bus-marker-selected"><span>B</span></span>',
  iconSize: [46, 46],
  iconAnchor: [23, 23],
});

const SCHOOL_ICON = divIcon({
  className: 'schoolride-leaflet-icon',
  html: '<span class="schoolride-school-marker">S</span>',
  iconSize: [36, 36],
  iconAnchor: [18, 18],
});

const STOP_ICON = divIcon({
  className: 'schoolride-leaflet-icon',
  html: '<span class="schoolride-stop-marker"></span>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

const HIGHLIGHTED_STOP_ICON = divIcon({
  className: 'schoolride-leaflet-icon',
  html: '<span class="schoolride-stop-marker schoolride-stop-marker-highlighted"></span>',
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

function FitRoutes({ positions }: { positions: LatLngExpression[] }) {
  const map = useMap();

  useEffect(() => {
    if (positions.length > 1) {
      map.fitBounds(latLngBounds(positions), { padding: [38, 38], maxZoom: 13 });
    }
  }, [map, positions]);

  return null;
}

export function LeafletFleetMap({
  buses,
  routes,
  schoolName,
  selectedBusId,
  highlightedStopId,
  showLabels = true,
  height = 420,
  onSelectBus,
}: LeafletFleetMapProps) {
  const routeSignature = routes.map((route) => route.id).join('|');
  const routePositions = useMemo(
    () => routes.flatMap((route) => route.path.map(toLatLng)),
    // Route geometry is static; bus positions update independently.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [routeSignature]
  );
  const schoolNameKey = schoolName.toLocaleLowerCase();
  const schoolStop = routes
    .flatMap((route) => route.stops)
    .find((stop) => stop.name.toLocaleLowerCase() === schoolNameKey);
  const schoolPosition = schoolStop
    ? toLatLng(schoolStop.position)
    : routePositions[routePositions.length - 1] ?? toLatLng({ x: 500, y: 290 });
  const allStops = routes.flatMap((route) =>
    route.stops
      .filter((stop) => stop.name.toLocaleLowerCase() !== schoolNameKey)
      .map((stop) => ({ route, stop }))
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft">
      <div className="relative">
        <MapContainer
          center={schoolPosition}
          zoom={12}
          scrollWheelZoom
          style={{ height, width: '100%' }}
          className="z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FitRoutes positions={routePositions} />

          {routes.map((route) => (
            <Polyline
              key={route.id}
              positions={route.path.map(toLatLng)}
              pathOptions={{ color: route.color, weight: 5, opacity: 0.82 }}
            >
              <Tooltip sticky>{`${route.code} · ${route.name}`}</Tooltip>
            </Polyline>
          ))}

          {allStops.map(({ route, stop }) => {
            const isHighlighted = stop.id === highlightedStopId;
            return (
              <Marker
                key={`${route.id}-${stop.id}`}
                position={toLatLng(stop.position)}
                icon={isHighlighted ? HIGHLIGHTED_STOP_ICON : STOP_ICON}
              >
                {showLabels && <Tooltip permanent direction="top">{stop.name}</Tooltip>}
                <Popup>
                  <strong>{stop.name}</strong>
                  <br />
                  {route.code} · {stop.scheduledTime}
                  {isHighlighted && <><br /><span>Your pickup stop</span></>}
                </Popup>
              </Marker>
            );
          })}

          <Marker position={schoolPosition} icon={SCHOOL_ICON}>
            {showLabels && <Tooltip permanent direction="top">{schoolName}</Tooltip>}
            <Popup>
              <strong>{schoolName}</strong>
              <br />
              School campus
            </Popup>
          </Marker>

          {buses.map((bus) => {
            const route = routes.find((item) => item.id === bus.routeId);
            if (!route) return null;

            const currentPoint = getPointAlongPath(route.path, bus.routeProgress);
            const position = toLatLng(currentPoint);
            const status = getBusStatusMeta(bus.status);
            const isSelected = bus.id === selectedBusId;

            return (
              <Marker
                key={bus.id}
                position={position}
                icon={isSelected ? SELECTED_BUS_ICON : BUS_ICON}
                eventHandlers={onSelectBus ? { click: () => onSelectBus(bus.id) } : undefined}
                zIndexOffset={isSelected ? 1000 : 0}
              >
                {showLabels && <Tooltip permanent direction="top">{bus.number}</Tooltip>}
                <Popup>
                  <strong>{bus.number}</strong>
                  <br />
                  <span>{status.label}</span>
                  <br />
                  Next stop: {bus.nextStopName}
                  <br />
                  ETA: {formatEta(bus.etaNextStopMin)}
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>

        <div className="pointer-events-none absolute bottom-3 left-3 z-[1000] flex flex-wrap gap-2 rounded-xl border border-white/80 bg-white/95 px-3 py-2 shadow-lg shadow-slate-900/10 backdrop-blur">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-slate-700 sm:text-xs">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-600 ring-2 ring-sky-100" />
            Bus
          </span>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-slate-700 sm:text-xs">
            <span className="flex h-3 w-3 items-center justify-center rounded-sm bg-navy-900 text-[8px] font-bold text-white">S</span>
            School
          </span>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-slate-700 sm:text-xs">
            <span className="h-2.5 w-2.5 rounded-full border-2 border-white bg-amber-500 shadow-sm" />
            Bus stop
          </span>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-slate-700 sm:text-xs">
            <span className="h-0.5 w-3 rounded bg-brand-600" />
            Route
          </span>
        </div>
      </div>
      <p className="border-t border-slate-100 px-4 py-2 text-[10px] text-slate-400 sm:text-[11px]">
        Map tiles © OpenStreetMap contributors · Marker locations are illustrative demo coordinates.
      </p>
    </div>
  );
}
