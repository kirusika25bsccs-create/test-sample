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
    │   ├── map/              # Interactive SVG LiveFleetMap
    │   └── ui/               # Reusable Badge, Button, Card, Modal, StatCard
    ├── data/                 # Realistic mock fleet, routes, students, drivers & alerts
    ├── features/
    │   ├── alerts/           # Alert center & parent broadcast modal
    │   ├── auth/             # Sign-in form and password recovery UI
    │   ├── dashboard/        # KPI overview, live map preview & weekly chart
    │   ├── drivers/          # Driver directory & fleet vehicle table
    │   ├── landing/          # Responsive public landing page and demo entry
    │   ├── live-tracking/    # Full live map with telemetry inspector & speed controls
    │   ├── parent/           # Parent ride dashboard with child, bus, driver and ETA
    │   ├── routes/           # Route selector & stop-by-stop timeline
    │   ├── settings/         # Campus profile, thresholds & simulation preferences
    │   └── students/         # Student boarding tracker, pickup codes & parent details
    ├── hooks/                # useLiveSimulation & useLocalStorage
    ├── types/                # Shared TypeScript interfaces
    └── utils/                # Status styling, ETA formatting & SVG path math
```

## Scripts

```bash
npm install
npm run dev
npm run typecheck
npm run build
npm run preview
```
