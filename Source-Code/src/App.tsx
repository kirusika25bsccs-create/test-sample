import { useState } from 'react';
import { AppProvider } from '@/app/AppContext';
import { useApp } from '@/app/AppContext';
import { AppShell } from '@/app/AppShell';
import { LoginPage } from '@/features/auth/LoginPage';
import { LandingPage } from '@/features/landing/LandingPage';
import type { NavTab } from '@/types';

function AppContent() {
  const [screen, setScreen] = useState<'landing' | 'login' | 'app'>('landing');
  const { setActiveTab } = useApp();

  const enterDashboard = (tab: NavTab = 'dashboard') => {
    setActiveTab(tab);
    setScreen('app');
  };

  if (screen === 'app') return <AppShell />;
  if (screen === 'login') {
    return (
      <LoginPage
        onBackToHome={() => setScreen('landing')}
        onLogin={() => enterDashboard()}
      />
    );
  }

  return (
    <LandingPage
      onEnterDashboard={enterDashboard}
      onOpenLogin={() => setScreen('login')}
    />
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
