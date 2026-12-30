# SchoolRide Track

A modern school bus tracking and student transport safety web application built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**.

## Project Structure

```text
Source-Code/
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── app/                  # App context, global state, and shell layout
    ├── components/
    │   ├── layout/           # Sidebar & TopBar
    │   ├── map/              # Leaflet fleet map and SVG dashboard preview
    │   └── ui/               # Reusable Badge, Button, Card, Modal, StatCard
    ├── data/                 # Realistic mock fleet, routes, students, drivers & alerts
    ├── features/
    │   ├── alerts/           # Alert center & parent broadcast modal
    │   ├── auth/             # Sign-in form and password recovery UI
    │   ├── admin/            # School-wide fleet, staff, student and trip summary
    │   ├── dashboard/        # KPI overview, live map preview & weekly chart
    │   ├── drivers/          # Driver profiles, bus management, route assignment & trip controls
    │   ├── landing/          # Responsive public landing page and demo entry
    │   ├── live-tracking/    # Full live map with telemetry inspector & speed controls
    │   ├── parent/           # Parent trip dashboard, ETA, stop distance and boarding/drop-off confirmations
    │   ├── routes/           # Route schedule, stop management & pickup/drop-off times
    │   ├── settings/         # Campus profile, thresholds & simulation preferences
    │   └── students/         # Student management, random QR passes & boarding/drop-off verification
    ├── hooks/                # useLiveSimulation & useLocalStorage
    ├── types/                # Shared TypeScript interfaces
    └── utils/                # Status styling, ETA formatting & SVG path math
```

Student QR passes use unique 128-bit browser-generated tokens and contain no student profile data. Parent attendance, bus-delay, and driver SOS alerts update live across open app tabs. The demo persists alerts locally; production deployments should verify QR scans and deliver notifications through an authenticated server.

## Scripts

```bash
npm install
npm run dev
npm run typecheck
npm run build
npm run preview
```

The full fleet view and parent ride dashboard use React Leaflet with OpenStreetMap tiles.
Bus positions follow the built-in demo simulation; route coordinates are illustrative and
should be replaced with campus-verified map coordinates and a production GPS feed before launch.
