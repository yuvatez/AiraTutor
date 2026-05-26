import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, 
  Tooltip, CartesianGrid 
} from 'recharts';
import { 
  BarChart3, Clock, Flame, Award, BookOpen, Trash2, 
  ExternalLink, Key, Eye, EyeOff, Settings, AlertTriangle, 
  Moon, Sun 
} from 'lucide-react';
import { usePractice } from '../context/PracticeContext';
import toast from 'react-hot-toast';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { 
    sessions, apiKey, isDarkMode, setApiKey, clearHistory, deleteSession, toggleTheme 
  } = usePractice();

  // Settings states
  const [tempKey, setTempKey] = useState(apiKey);
  const [showKey, setShowKey] = useState(false);
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  // Sync tempKey when apiKey loads
  React.useEffect(() => {
    setTempKey(apiKey);
  }, [apiKey]);

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    setApiKey(tempKey);
    toast.success('Gemini API key saved securely in-browser.');
  };

  const handleClearKey = () => {
    setApiKey('');
    setTempKey('');
    toast.success('API key cleared.');
  };

  const handleClearAllHistory = () => {
    clearHistory();
    setShowConfirmClear(false);
    toast.success('Practice history cleared successfully.');
  };

  // 1. Math Analytics Calculations
  const totalSessions = sessions.length;
  
  const avgScore = totalSessions > 0
    ? Math.round(sessions.reduce((acc, s) => acc + s.feedback.overallScore, 0) / totalSessions)
    : 0;

  const avgWPM = totalSessions > 0
    ? Math.round(sessions.reduce((acc, s) => acc + s.feedback.wpm, 0) / totalSessions)
    : 0;

  const totalTimeSeconds = sessions.reduce((acc, s) => acc + s.duration, 0);
  const totalTimeMinutes = Math.round(totalTimeSeconds / 60 * 10) / 10;

  // 2. Prepare Chart Data (Chronological: oldest first)
  const chartData = [...sessions]
    .reverse()
    .map((s) => ({
      name: s.date.split(',')[0], // Just use the month/day portion
      Score: s.feedback.overallScore,
      Pace: s.feedback.wpm,
      Vocabulary: s.feedback.vocabularyScore,
    }));

  return (
    <div className="min-h-[calc(100vh-76px)] px-4 py-8 max-w-7xl mx-auto w-full relative">
      <div className="absolute top-20 left-10 w-[300px] h-[300px] purple-glow rounded-full -z-10 animate-float" />
      <div className="absolute bottom-20 right-10 w-[300px] h-[300px] cyan-glow rounded-full -z-10" />

      {/* Welcome banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl md:text-5xl font-bold font-display text-white tracking-tight">Practice Dashboard</h1>
          <p className="text-slate-400 text-sm md:text-base mt-1">Track your vocabulary gains, speaking cadence, and overall fluency.</p>
        </div>
        
        <button
          onClick={() => navigate('/topics')}
          className="px-5 py-3 bg-gradient-to-r from-brand-purple to-brand-pink text-white font-medium rounded-xl flex items-center gap-2 shadow-lg shadow-brand-purple/20 transition-all hover:shadow-brand-purple/40 hover:-translate-y-0.5 w-fit"
        >
          <span>Start Practice Room</span>
          <Flame className="w-4 h-4" />
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
        
        {/* Total Sessions */}
        <div className="glass-panel p-5 rounded-2xl border-white/5 relative overflow-hidden flex flex-col justify-between h-36">
          <div className="absolute right-3 top-3 w-10 h-10 rounded-xl bg-brand-purple/10 border border-brand-purple/10 flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-brand-purple" />
          </div>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Total Sessions</span>
          <h3 className="text-3xl md:text-4xl font-bold font-display text-white tracking-tighter mt-4">{totalSessions}</h3>
          <span className="text-[10px] text-slate-500 mt-2 block">Completed exercises</span>
        </div>

        {/* Avg Score */}
        <div className="glass-panel p-5 rounded-2xl border-white/5 relative overflow-hidden flex flex-col justify-between h-36">
          <div className="absolute right-3 top-3 w-10 h-10 rounded-xl bg-brand-pink/10 border border-brand-pink/10 flex items-center justify-center">
            <Award className="w-5 h-5 text-brand-pink" />
          </div>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Average Score</span>
          <h3 className="text-3xl md:text-4xl font-bold font-display text-white tracking-tighter mt-4">{avgScore}%</h3>
          <span className="text-[10px] text-slate-500 mt-2 block">Standard assessment grade</span>
        </div>

        {/* Avg WPM */}
        <div className="glass-panel p-5 rounded-2xl border-white/5 relative overflow-hidden flex flex-col justify-between h-36">
          <div className="absolute right-3 top-3 w-10 h-10 rounded-xl bg-brand-cyan/10 border border-brand-cyan/10 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-brand-cyan" />
          </div>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Avg Speaking Pace</span>
          <h3 className="text-3xl md:text-4xl font-bold font-display text-white tracking-tighter mt-4">{avgWPM} <span className="text-lg text-slate-400">WPM</span></h3>
          <span className="text-[10px] text-slate-500 mt-2 block">Target: 110 - 150 WPM</span>
        </div>

        {/* Total Time */}
        <div className="glass-panel p-5 rounded-2xl border-white/5 relative overflow-hidden flex flex-col justify-between h-36">
          <div className="absolute right-3 top-3 w-10 h-10 rounded-xl bg-green-500/10 border border-green-500/10 flex items-center justify-center">
            <Clock className="w-5 h-5 text-green-400" />
          </div>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Speaking Duration</span>
          <h3 className="text-3xl md:text-4xl font-bold font-display text-white tracking-tighter mt-4">{totalTimeMinutes} <span className="text-lg text-slate-400">m</span></h3>
          <span className="text-[10px] text-slate-500 mt-2 block">Aggregated practice runtime</span>
        </div>

      </div>

      {/* Chart Section */}
      {totalSessions > 1 ? (
        <div className="glass-panel p-6 rounded-3xl border-white/10 mb-8">
          <h3 className="text-md font-bold font-display text-white mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-brand-purple" />
            Speaking Progress Curve
          </h3>
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" fontSize={11} />
                <YAxis stroke="rgba(255,255,255,0.3)" domain={[0, 100]} fontSize={11} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(3, 0, 20, 0.95)', 
                    border: '1px solid rgba(255,255,255,0.1)', 
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px'
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="Score" 
                  stroke="#8B5CF6" 
                  strokeWidth={2.5}
                  fillOpacity={1} 
                  fill="url(#colorScore)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : totalSessions === 1 ? (
        <div className="glass-panel p-6 rounded-3xl border-white/10 mb-8 text-center py-10">
          <Award className="w-10 h-10 text-brand-purple mx-auto mb-2 animate-bounce" />
          <p className="text-sm text-slate-400">Complete another practice run to visualize your progress trajectory chart!</p>
        </div>
      ) : null}

      {/* Main Grid: History and Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Cols: Practice History */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border-white/10 flex flex-col min-h-[400px]">
          <h3 className="text-md font-bold font-display text-white mb-4 flex items-center gap-2 border-b border-white/5 pb-3">
            <Clock className="w-5 h-5 text-brand-cyan" />
            Speaking Practice History
          </h3>

          <div className="flex-grow space-y-4">
            {sessions.length > 0 ? (
              sessions.map((sess) => (
                <div 
                  key={sess.id}
                  className="glass-card p-4 rounded-xl border border-white/5 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-brand-purple/20 transition-all"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-semibold bg-white/5 border border-white/10 px-2 py-0.5 rounded text-slate-400">
                        {sess.category}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {sess.date}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-slate-200 line-clamp-1">"{sess.topic}"</p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 border-white/5 pt-2 sm:pt-0">
                    <div className="text-right sm:text-right">
                      <span className="text-xs text-slate-500 block">Overall</span>
                      <span className="text-sm font-bold text-brand-pink">{sess.feedback.overallScore}%</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => navigate(`/feedback/${sess.id}`)}
                        className="px-3.5 py-1.5 bg-white/5 hover:bg-white/10 text-white rounded-lg border border-white/5 text-xs font-semibold flex items-center gap-1 transition"
                      >
                        <span>Details</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>

                      <button
                        onClick={() => {
                          if (confirm('Are you sure you want to delete this session?')) {
                            deleteSession(sess.id);
                            toast.success('Session deleted.');
                          }
                        }}
                        className="p-1.5 text-slate-500 hover:text-red-400 rounded-lg transition"
                        title="Delete log"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-24">
                <Flame className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <h4 className="text-base font-bold text-white mb-1">No Practice Sessions Yet</h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto mb-6">
                  Begin your language journey. Practice speaking, and your AI tutor evaluation history logs will record here.
                </p>
                <button
                  onClick={() => navigate('/topics')}
                  className="px-5 py-2.5 bg-brand-purple text-white text-xs font-semibold rounded-lg shadow shadow-brand-purple/20"
                >
                  Browse Topics
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: AI Settings Control Panel */}
        <div className="glass-panel p-6 rounded-3xl border-white/10 h-fit flex flex-col justify-between space-y-6">
          <div>
            <h3 className="text-md font-bold font-display text-white mb-2 flex items-center gap-2">
              <Settings className="w-5 h-5 text-brand-pink" />
              Tutor Preferences
            </h3>
            <p className="text-xs text-slate-400">
              Configure system parameters and securely connect Google Gemini.
            </p>
          </div>

          {/* Key Config */}
          <form onSubmit={handleSaveKey} className="space-y-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-brand-purple" />
                Gemini API Key
              </label>
              <div className="relative">
                <input
                  type={showKey ? 'text' : 'password'}
                  placeholder="AIzaSy..."
                  value={tempKey}
                  onChange={(e) => setTempKey(e.target.value)}
                  className="w-full py-2 pl-3.5 pr-10 text-xs glass-input font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2 bg-brand-purple text-white text-xs font-bold rounded-xl flex-1 hover:bg-purple-600 transition"
              >
                Save Key
              </button>
              {apiKey && (
                <button
                  type="button"
                  onClick={handleClearKey}
                  className="px-3 py-2 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl text-xs border border-white/5 transition"
                >
                  Reset
                </button>
              )}
            </div>
            
            <p className="text-[10px] text-slate-500 leading-normal">
              🔑 Key is stored solely in local Web Storage (`localStorage`) inside your browser and is called directly to the Google AI API.
            </p>
          </form>

          {/* Extra Settings */}
          <div className="border-t border-white/5 pt-5 space-y-4">
            {/* Theme Toggle */}
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-300 font-semibold">Tutor Visual Aesthetic</span>
              <button
                onClick={toggleTheme}
                className="px-3.5 py-1.5 rounded-lg border border-white/5 bg-white/5 hover:bg-white/10 text-white flex items-center gap-1.5 transition"
              >
                {isDarkMode ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    <span>Light Mode</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Dark Mode</span>
                  </>
                )}
              </button>
            </div>

            {/* Database Management */}
            <div className="border-t border-white/5 pt-4">
              <span className="text-xs font-semibold text-slate-300 block mb-3">Logs database</span>
              
              {!showConfirmClear ? (
                <button
                  onClick={() => setShowConfirmClear(true)}
                  className="w-full px-3 py-2 rounded-lg border border-red-500/10 hover:border-red-500/30 bg-red-950/5 hover:bg-red-950/15 text-red-400 hover:text-red-300 text-xs font-semibold transition"
                >
                  Clear Practice History
                </button>
              ) : (
                <div className="bg-red-950/10 border border-red-500/20 rounded-xl p-3 space-y-3.5">
                  <div className="flex gap-2 text-red-400 text-xs leading-normal">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span><strong>Confirm Deletion:</strong> This removes all evaluated speech logs and progress charts. This action is final.</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleClearAllHistory}
                      className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white text-[11px] font-bold rounded-lg transition flex-1"
                    >
                      Yes, Clear All
                    </button>
                    <button
                      onClick={() => setShowConfirmClear(false)}
                      className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-slate-300 text-[11px] font-semibold border border-white/5 rounded-lg transition"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
