import { useState } from 'react';
import { AppProvider } from '@/app/AppContext';
import { useApp } from '@/app/AppContext';
import { AppShell } from '@/app/AppShell';
import { AdminDashboard } from '@/features/admin/AdminDashboard';
import { LoginPage } from '@/features/auth/LoginPage';
import { LandingPage } from '@/features/landing/LandingPage';
import { ParentDashboard } from '@/features/parent/ParentDashboard';
import { DriverDashboard } from '@/features/drivers/DriverDashboard';
import type { LoginRole } from '@/features/auth/LoginPage';
import type { NavTab } from '@/types';

function AppContent() {
  const [screen, setScreen] = useState<
    'landing' | 'login' | 'app' | 'parent' | 'driver' | 'admin'
  >('landing');
  const [parentEmail, setParentEmail] = useState('');
  const [driverEmail, setDriverEmail] = useState('');
  const { setActiveTab } = useApp();

  const enterDashboard = (tab: NavTab = 'dashboard') => {
    setActiveTab(tab);
    setScreen('app');
  };

  const handleLogin = (role: LoginRole, email: string) => {
    if (role === 'parent') {
      setParentEmail(email);
      setScreen('parent');
      return;
    }

    if (role === 'driver') {
      setDriverEmail(email);
      setScreen('driver');
      return;
    }

    if (role === 'school-admin') {
      setScreen('admin');
      return;
    }

    enterDashboard();
  };

  if (screen === 'app') return <AppShell />;
  if (screen === 'admin') {
    return <AdminDashboard onSignOut={() => setScreen('landing')} />;
  }
  if (screen === 'driver') {
    return <DriverDashboard driverEmail={driverEmail} onSignOut={() => setScreen('landing')} />;
  }
  if (screen === 'parent') {
    return <ParentDashboard parentEmail={parentEmail} onSignOut={() => setScreen('landing')} />;
  }
  if (screen === 'login') {
    return (
      <LoginPage
        onBackToHome={() => setScreen('landing')}
        onLogin={handleLogin}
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
