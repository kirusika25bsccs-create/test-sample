import { useState } from 'react';
import { AppProvider } from '@/app/AppContext';
import { useApp } from '@/app/AppContext';
import { AppShell } from '@/app/AppShell';
import { LoginPage } from '@/features/auth/LoginPage';
import { LandingPage } from '@/features/landing/LandingPage';
import { ParentDashboard } from '@/features/parent/ParentDashboard';
import type { LoginRole } from '@/features/auth/LoginPage';
import type { NavTab } from '@/types';

function AppContent() {
  const [screen, setScreen] = useState<'landing' | 'login' | 'app' | 'parent'>('landing');
  const [parentEmail, setParentEmail] = useState('');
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

    enterDashboard();
  };

  if (screen === 'app') return <AppShell />;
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
