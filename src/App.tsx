import React, { useState } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { PracticeProvider, usePractice } from './context/PracticeContext';

// Pages
import { LandingPage } from './pages/LandingPage';
import { TopicSelectionPage } from './pages/TopicSelectionPage';
import { PracticeRoom } from './pages/PracticeRoom';
import { FeedbackPage } from './pages/FeedbackPage';
import { Dashboard } from './pages/Dashboard';

// Icons
import { Sparkles, BookOpen, LayoutDashboard, Settings, Key, Eye, EyeOff } from 'lucide-react';

const NavigationHeader: React.FC<{ onOpenSettings: () => void }> = ({ onOpenSettings }) => {
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-white/5 backdrop-blur-md px-6 py-4 flex items-center justify-between transition-colors">
      {/* Brand Logo */}
      <Link to="/" className="flex items-center gap-2 group">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-purple to-brand-pink flex items-center justify-center shadow-md shadow-brand-purple/20">
          <Sparkles className="w-4 h-4 text-white animate-pulse" />
        </div>
        <span className="font-display font-bold text-xl tracking-tight text-white group-hover:text-brand-cyan transition-colors">
          Aira Tutor
        </span>
      </Link>

      {/* Nav Links */}
      <nav className="hidden sm:flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/5">
        <Link
          to="/topics"
          className={`px-4 py-1.5 rounded-lg text-xs md:text-sm font-medium transition-all ${
            isActive('/topics') || isActive('/practice')
              ? 'bg-brand-purple text-white shadow shadow-brand-purple/10'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Practice Rooms
        </Link>
        <Link
          to="/dashboard"
          className={`px-4 py-1.5 rounded-lg text-xs md:text-sm font-medium transition-all ${
            isActive('/dashboard') || isActive('/feedback')
              ? 'bg-brand-purple text-white shadow shadow-brand-purple/10'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Dashboard
        </Link>
      </nav>

      {/* Actions */}
      <div className="flex items-center gap-3">
        {/* Settings button */}
        <button
          onClick={onOpenSettings}
          className="p-2 rounded-xl bg-white/5 border border-white/5 text-slate-400 hover:text-white transition"
          title="Tutor Settings"
        >
          <Settings className="w-4 h-4" />
        </button>

        {/* Small Navigation for Mobile */}
        <div className="sm:hidden flex items-center gap-1.5">
          <Link
            to="/topics"
            className={`p-2 rounded-xl transition ${
              isActive('/topics') || isActive('/practice')
                ? 'bg-brand-purple text-white'
                : 'bg-white/5 border border-white/5 text-slate-400'
            }`}
          >
            <BookOpen className="w-4 h-4" />
          </Link>
          <Link
            to="/dashboard"
            className={`p-2 rounded-xl transition ${
              isActive('/dashboard') || isActive('/feedback')
                ? 'bg-brand-purple text-white'
                : 'bg-white/5 border border-white/5 text-slate-400'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </header>
  );
};

const SettingsModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { apiKey, setApiKey } = usePractice();
  const [tempKey, setTempKey] = useState(apiKey);
  const [showKey, setShowKey] = useState(false);

  // Sync state
  React.useEffect(() => {
    setTempKey(apiKey);
  }, [apiKey]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setApiKey(tempKey);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      {/* Modal Content */}
      <div className="relative glass-panel border border-white/10 rounded-3xl p-6 md:p-8 w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <h3 className="text-lg md:text-xl font-bold font-display text-white mb-2 flex items-center gap-2">
          <Settings className="w-5 h-5 text-brand-purple animate-spin" style={{ animationDuration: '8s' }} />
          Tutor Settings
        </h3>
        <p className="text-xs text-slate-400 mb-6 font-sans">
          Manage your API integrations. Key is stored strictly inside your browser local storage.
        </p>

        <form onSubmit={handleSave} className="space-y-5">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Key className="w-4 h-4 text-brand-cyan" />
              Google Gemini API Key
            </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                placeholder="AIzaSy..."
                value={tempKey}
                onChange={(e) => setTempKey(e.target.value)}
                className="w-full py-2.5 pl-3.5 pr-10 text-xs glass-input font-mono"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed font-sans">
              Enter your Gemini API key to request real-time, personalized evaluations. If left blank, the tutor will return simulated premium feedback.
            </p>
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-white/5 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-semibold text-slate-300 hover:text-white transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-gradient-to-r from-brand-purple to-brand-pink text-white rounded-xl text-xs font-bold shadow-lg shadow-brand-purple/20 hover:shadow-brand-purple/35 transition"
            >
              Save Key
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const MainAppLayout: React.FC = () => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      <NavigationHeader onOpenSettings={() => setIsSettingsOpen(true)} />
      
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/topics" element={<TopicSelectionPage />} />
          <Route path="/practice/:category/:topic" element={<PracticeRoom />} />
          <Route path="/feedback/:sessionId" element={<FeedbackPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </main>

      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </div>
  );
};

function App() {
  return (
    <PracticeProvider>
      <Router>
        <MainAppLayout />
      </Router>
      <Toaster 
        position="top-right" 
        toastOptions={{
          style: {
            background: 'rgba(3, 0, 20, 0.95)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '12px',
            color: '#fff',
            fontSize: '13px',
            fontFamily: 'system-ui, sans-serif',
          }
        }}
      />
    </PracticeProvider>
  );
}

export default App;
