import { useState } from 'react';
import { SonoraHomePage } from './components/home/SonoraHomePage';
import { AuthPage } from './components/auth/AuthPage';

function App() {
  const [currentView, setCurrentView] = useState<'home' | 'auth'>('home');

  if (currentView === 'auth') {
    return <AuthPage onBack={() => setCurrentView('home')} />;
  }

  return <SonoraHomePage onOpenAuth={() => setCurrentView('auth')} />;
}

export default App;
