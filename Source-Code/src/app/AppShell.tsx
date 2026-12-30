import { useState } from 'react';
import { useApp } from '@/app/AppContext';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { AlertsView } from '@/features/alerts/AlertsView';
import { DashboardView } from '@/features/dashboard/DashboardView';
import { DriversView } from '@/features/drivers/DriversView';
import { LiveTrackingView } from '@/features/live-tracking/LiveTrackingView';
import { RoutesView } from '@/features/routes/RoutesView';
import { SettingsView } from '@/features/settings/SettingsView';
import { StudentsView } from '@/features/students/StudentsView';

export function AppShell() {
  const { activeTab } = useApp();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'live-tracking':
        return <LiveTrackingView />;
      case 'routes':
        return <RoutesView />;
      case 'students':
        return <StudentsView />;
      case 'alerts':
        return <AlertsView />;
      case 'drivers':
        return <DriversView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#f4f8fc]">
      <Sidebar mobileOpen={mobileNavOpen} onCloseMobile={() => setMobileNavOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar onOpenMobileNav={() => setMobileNavOpen(true)} />
        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">{renderContent()}</div>
        </main>
      </div>
    </div>
  );
}
