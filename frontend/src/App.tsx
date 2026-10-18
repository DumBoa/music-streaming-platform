import { useState } from 'react';
import { SonoraHomePage } from './components/home/SonoraHomePage';
import { AuthPage } from './components/auth/AuthPage';

function App() {
  const [currentView, setCurrentView] = useState<'home' | 'auth'>('home');

  if (currentView === 'auth') {
    return (
      <div className="relative">
        {/* Quick Back to Lobby Button */}
        <div className="absolute top-4 left-4 z-50">
          <button
            onClick={() => setCurrentView('home')}
            className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 text-white text-xs font-mono transition-all flex items-center gap-1.5"
          >
            ← Quay lại Sảnh nghe nhạc (Sonora)
          </button>
        </div>
        <AuthPage />
      </div>
    );
  }

  return <SonoraHomePage onOpenAuth={() => setCurrentView('auth')} />;
}

export default App;
