import { useState } from 'react';
import { AppProvider } from '@/app/AppContext';
import { useApp } from '@/app/AppContext';
import { AppShell } from '@/app/AppShell';
import { LandingPage } from '@/features/landing/LandingPage';
import type { NavTab } from '@/types';

function AppContent() {
  const [hasEnteredApp, setHasEnteredApp] = useState(false);
  const { setActiveTab } = useApp();

  const enterDashboard = (tab: NavTab = 'dashboard') => {
    setActiveTab(tab);
    setHasEnteredApp(true);
  };

  return (
    hasEnteredApp ? <AppShell /> : <LandingPage onEnterDashboard={enterDashboard} />
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
