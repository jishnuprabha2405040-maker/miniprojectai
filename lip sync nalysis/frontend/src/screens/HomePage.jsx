import React from 'react';
import { Mic, BarChart2, LogOut, Settings2, Sparkles, Zap } from 'lucide-react';
import Dashboard from '../components/Dashboard';

const LANGUAGES = [
  { code: 'en', label: 'English (US)' },
  { code: 'en-IN', label: 'English (India)' },
  { code: 'hi', label: 'Hindi (हिंदी)' },
  { code: 'ta', label: 'Tamil (தமிழ்)' },
  { code: 'te', label: 'Telugu (తెలుగు)' },
  { code: 'ml', label: 'Malayalam (മലയാളம்)' },
  { code: 'kn', label: 'Kannada (கನ್ನಡ)' },
  { code: 'bn', label: 'Bengali (বাংলা)' },
  { code: 'mr', label: 'Marathi (மராठी)' },
  { code: 'gu', label: 'Gujarati (ગુજરાતી)' },
  { code: 'pa', label: 'Punjabi (ਪੰਜਾਬੀ)' },
];

const HomePage = ({ user, language, isConnected, onLanguageChange, onSwitchTab, onLogout }) => {
  return (
    <div className="min-h-screen fade-in text-[#1E3A8A]">
      <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-black gradient-text">Hello, {user?.name || 'Learner'}!</h1>
          <p className="text-[#1D4ED8] mt-1 font-bold max-w-xl text-base">
            Your AI voice coach is active. Let's sharpen your pronunciation today.
          </p>
        </div>

        <div className="flex flex-wrap gap-4 items-center">
          <div className={`px-3 py-1.5 rounded-xl text-[10px] font-bold shadow-sm border ${
              isConnected ? 'bg-white text-green-600 border-green-100' : 'bg-white text-blue-500 border-blue-100'
            }`}>
            <span className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-blue-500'} animate-pulse`} />
              {isConnected ? 'LIVE CONNECTED' : 'OFFLINE'}
            </span>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-white/60 backdrop-blur-md border border-white px-3 py-1.5 shadow-sm">
            <Settings2 size={18} className="text-[#2563EB]" />
            <select
              value={language}
              onChange={(e) => onLanguageChange(e.target.value)}
              className="bg-transparent text-sm font-bold text-[#1E3A8A] outline-none cursor-pointer"
            >
              {LANGUAGES.map((item) => (
                <option key={item.code} value={item.code} className="text-slate-900 bg-white">
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => onLogout()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-blue-500 font-bold shadow-md hover:bg-blue-50 transition-all border border-blue-100 text-sm"
          >
            <LogOut size={16} /> Exit
          </button>
        </div>
      </header>

      <section className="mb-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="col-span-2">
            <div className="glass p-6 shadow-xl border-white relative overflow-hidden">
               <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Zap size={80} className="text-[#3B82F6]" />
               </div>
              <div className="flex items-start justify-between gap-6 mb-8 relative z-10">
                <div>
                  <h2 className="text-xl font-black text-[#1E3A8A]">Training Progress</h2>
                  <p className="text-xs text-[#1E40AF] font-bold mt-1">
                    Daily streaks and performance stability index.
                  </p>
                </div>
                <div className="inline-flex items-center gap-2 rounded-xl bg-white/80 px-3 py-1.5 text-xs font-bold text-[#2563EB] shadow-md border border-blue-100">
                  <Sparkles size={16} /> GOING STRONG
                </div>
              </div>
              <div className="relative z-10">
                <Dashboard />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="glass p-6 shadow-xl border-white">
              <h2 className="text-lg font-black text-[#1E3A8A] mb-4">Quick Actions</h2>
              <div className="grid gap-3">
                <button
                  onClick={() => onSwitchTab('practice')}
                  className="w-full btn-primary text-lg"
                >
                  <span className="flex items-center justify-center gap-3">
                    <Mic size={20} /> Start Practice
                  </span>
                </button>
                <button
                  onClick={() => onSwitchTab('results')}
                  className="w-full rounded-xl border-2 border-[#BFDBFE] bg-white px-4 py-3 text-base font-bold text-[#2563EB] shadow-lg hover:bg-[#EFF6FF] transition-all"
                >
                  <span className="flex items-center justify-center gap-3">
                    <BarChart2 size={20} /> Coaching Report
                  </span>
                </button>
              </div>
            </div>

            <div className="glass p-8 shadow-2xl border-white bg-gradient-to-br from-white/40 to-white/10">
              <h2 className="text-lg font-extrabold text-[#1E3A8A] mb-4">Pro Tips</h2>
              <ul className="space-y-4">
                <li className="flex gap-3 text-sm font-bold text-[#1D4ED8]">
                   <span className="text-blue-500">✨</span>
                   Good lighting improves lip tracking accuracy.
                </li>
                <li className="flex gap-3 text-sm font-bold text-[#1D4ED8]">
                   <span className="text-blue-500">✨</span>
                   Speak clearly in a quiet environment.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <footer className="text-[#60A5FA] font-bold text-sm py-8 text-center bg-white/20 rounded-t-3xl backdrop-blur-sm border-t border-white/30">
        AI-Powered Communication Coach · 2026 Edition
      </footer>
    </div>
  );
};

export default HomePage;
