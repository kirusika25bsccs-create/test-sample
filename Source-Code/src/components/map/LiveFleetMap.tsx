import { SCHOOL_CAMPUS } from '@/data/mockData';
import type { Bus, BusRoute } from '@/types';
import { getPointAlongPath, pathToSvgPoints } from '@/utils/format';

interface LiveFleetMapProps {
  buses: Bus[];
  routes: BusRoute[];
  selectedBusId: string;
  onSelectBus: (busId: string) => void;
  routeFilterId?: string;
  showLabels?: boolean;
  compact?: boolean;
}

export function LiveFleetMap({
  buses,
  routes,
  selectedBusId,
  onSelectBus,
  routeFilterId = 'all',
  showLabels = true,
  compact = false,
}: LiveFleetMapProps) {
  const visibleRoutes =
    routeFilterId === 'all' ? routes : routes.filter((r) => r.id === routeFilterId);

  const visibleBuses = buses.filter(
    (b) =>
      b.status !== 'maintenance' &&
      (routeFilterId === 'all' || b.routeId === routeFilterId)
  );

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-[#edf2f7] ${
        compact ? 'h-[310px] sm:h-[360px]' : 'h-[430px] sm:h-[520px] lg:h-[560px]'
      }`}
    >
      <svg
        viewBox="0 0 1000 600"
        className="h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="Live school bus tracking map"
      >
        <defs>
          <pattern id="cityGrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#dbe3ec" strokeWidth="1" />
          </pattern>
          <filter id="markerShadow" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#0f172a" floodOpacity="0.22" />
          </filter>
        </defs>

        {/* Base map canvas */}
        <rect width="1000" height="600" fill="#f1f5f9" />
        <rect width="1000" height="600" fill="url(#cityGrid)" />

        {/* Stylized green parks & river */}
        <path
          d="M -20 420 Q 180 390, 320 470 T 720 530 T 1040 460 L 1040 620 L -20 620 Z"
          fill="#e2e8f0"
          opacity="0.45"
        />
        <rect x="60" y="60" width="150" height="105" rx="22" fill="#dcfce7" opacity="0.8" />
        <rect x="740" y="340" width="180" height="130" rx="28" fill="#dcfce7" opacity="0.72" />
        <circle cx="355" cy="465" r="56" fill="#dcfce7" opacity="0.75" />
        <path
          d="M 850 -10 C 805 110, 880 185, 960 260 C 995 295, 1015 320, 1030 350"
          fill="none"
          stroke="#bae6fd"
          strokeWidth="34"
          strokeLinecap="round"
        />

        {/* Major arterial roads */}
        <g stroke="#ffffff" strokeWidth="12" strokeLinecap="round" opacity="0.9">
          <line x1="0" y1="290" x2="1000" y2="290" />
          <line x1="500" y1="0" x2="500" y2="600" />
          <line x1="0" y1="165" x2="1000" y2="165" strokeWidth="7" />
          <line x1="0" y1="425" x2="1000" y2="425" strokeWidth="7" />
          <line x1="245" y1="0" x2="245" y2="600" strokeWidth="7" />
          <line x1="675" y1="0" x2="675" y2="600" strokeWidth="7" />
        </g>

        {/* Subtle district labels */}
        <g className="select-none" fill="#94a3b8" fontSize="11" fontWeight="600" letterSpacing="1.5">
          <text x="82" y="122">CEDAR PARK</text>
          <text x="772" y="408">ELMWOOD</text>
          <text x="315" y="470">MEADOW</text>
          <text x="860" y="185" fill="#38bdf8">HARBOR</text>
        </g>

        {/* Route polylines */}
        {visibleRoutes.map((route) => {
          const isSelectedRoute =
            buses.find((b) => b.id === selectedBusId)?.routeId === route.id;
          return (
            <g key={route.id}>
              <polyline
                points={pathToSvgPoints(route.path)}
                fill="none"
                stroke="#ffffff"
                strokeWidth={isSelectedRoute ? 9 : 7}
                strokeLinejoin="round"
                strokeLinecap="round"
                opacity="0.95"
              />
              <polyline
                points={pathToSvgPoints(route.path)}
                fill="none"
                stroke={route.color}
                strokeWidth={isSelectedRoute ? 4.5 : 3}
                strokeLinejoin="round"
                strokeLinecap="round"
                strokeDasharray={isSelectedRoute ? undefined : '8 6'}
                opacity={isSelectedRoute ? 0.95 : 0.65}
              />
            </g>
          );
        })}

        {/* Stop markers */}
        {visibleRoutes.map((route) =>
          route.stops
            .filter((s) => s.name !== SCHOOL_CAMPUS.name)
            .map((stop) => (
              <g key={stop.id} transform={`translate(${stop.position.x}, ${stop.position.y})`}>
                <circle
                  r={stop.status === 'delayed' ? 7 : 6}
                  fill="#ffffff"
                  stroke={stop.status === 'delayed' ? '#f59e0b' : route.color}
                  strokeWidth="3"
                />
                {showLabels && !compact && (
                  <g transform="translate(0, -14)">
                    <rect
                      x={-54}
                      y={-15}
                      width="108"
                      height="18"
                      rx="6"
                      fill="#ffffff"
                      opacity="0.92"
                      stroke="#e2e8f0"
                    />
                    <text
                      textAnchor="middle"
                      y="-2"
                      fontSize="9.5"
                      fontWeight="600"
                      fill="#334155"
                    >
                      {stop.name.length > 17 ? `${stop.name.slice(0, 16)}…` : stop.name}
                    </text>
                  </g>
                )}
              </g>
            ))
        )}

        {/* School Campus hub */}
        <g transform={`translate(${SCHOOL_CAMPUS.position.x}, ${SCHOOL_CAMPUS.position.y})`}>
          <circle r="28" fill="#f59e0b" opacity="0.16" />
          <circle r="19" fill="#0f172a" stroke="#ffffff" strokeWidth="3.5" filter="url(#markerShadow)" />
          <text textAnchor="middle" y="4" fontSize="13" fontWeight="800" fill="#fbbf24">
            S
          </text>
          <g transform="translate(0, 34)">
            <rect
              x="-72"
              y="-12"
              width="144"
              height="20"
              rx="10"
              fill="#0f172a"
              opacity="0.94"
            />
            <text textAnchor="middle" y="2" fontSize="10" fontWeight="600" fill="#ffffff">
              Oakridge Academy
            </text>
          </g>
        </g>

        {/* Live Bus markers */}
        {visibleBuses.map((bus) => {
          const route = routes.find((r) => r.id === bus.routeId);
          if (!route) return null;
          const pos = getPointAlongPath(route.path, bus.routeProgress);
          const isSelected = bus.id === selectedBusId;
          const markerColor =
            bus.status === 'delayed'
              ? '#f59e0b'
              : bus.status === 'boarding'
                ? '#0284c7'
                : '#10b981';

          return (
            <g
              key={bus.id}
              transform={`translate(${pos.x}, ${pos.y})`}
              onClick={() => onSelectBus(bus.id)}
              className="cursor-pointer"
              style={{ transition: 'transform 1.6s linear' }}
            >
              {/* Animated ping ring */}
              <circle
                r={isSelected ? 18 : 14}
                fill={markerColor}
                opacity="0.35"
                className="bus-ping"
              />

              {/* Outer ring when selected */}
              {isSelected && (
                <circle r="21" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeDasharray="4 3" />
              )}

              {/* Marker body */}
              <circle
                r={isSelected ? 15 : 13}
                fill={markerColor}
                stroke="#ffffff"
                strokeWidth="3"
                filter="url(#markerShadow)"
              />

              {/* Bus number short label inside marker */}
              <text
                textAnchor="middle"
                y="3.5"
                fontSize={isSelected ? '8.5' : '7.5'}
                fontWeight="800"
                fill="#ffffff"
              >
                {bus.number.replace('Bus #', '')}
              </text>

              {/* Floating pill badge */}
              {showLabels && (
                <g transform="translate(0, -27)">
                  <rect
                    x="-40"
                    y="-12"
                    width="80"
                    height="19"
                    rx="9.5"
                    fill={isSelected ? '#0f172a' : '#ffffff'}
                    stroke={isSelected ? '#0f172a' : '#cbd5e1'}
                    strokeWidth="1"
                    filter="url(#markerShadow)"
                  />
                  <text
                    textAnchor="middle"
                    y="1"
                    fontSize="9.5"
                    fontWeight="700"
                    fill={isSelected ? '#fbbf24' : '#0f172a'}
                  >
                    {bus.number} · {bus.etaNextStopMin}m
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Map legend overlay */}
      <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200/90 bg-white/95 px-3 py-1.5 text-[11px] font-medium text-slate-600 shadow-sm backdrop-blur-sm">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-500" /> On Time
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-sky-500" /> Boarding
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-amber-500" /> Delayed
        </span>
        <span className="flex items-center gap-1.5">
          <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-slate-900 text-[8px] font-bold text-brand-400">
            S
          </span>
          Campus
        </span>
      </div>
    </div>
  );
}
