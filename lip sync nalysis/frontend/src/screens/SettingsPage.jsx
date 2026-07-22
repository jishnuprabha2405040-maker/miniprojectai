import React, { useState } from 'react';
import { Globe, Wifi, Shield, User, Bell, ChevronRight, Sparkles, Mic2, Volume2, Fingerprint, Eye } from 'lucide-react';

const LANGUAGES = [
  { code: 'en-US', label: 'English (United States)' },
  { code: 'en-GB', label: 'English (United Kingdom)' },
  { code: 'en-AU', label: 'English (Australia)' },
  { code: 'ru-RU', label: 'Russian (Русский)' },
  { code: 'en-IN', label: 'English (India)' },
];

const SettingsPage = ({ language, onLanguageChange, isConnected, user }) => {
  const [activeSubTab, setActiveSubTab] = useState('general');

  return (
    <div className="space-y-8 fade-in text-[#1E3A8A]">
      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row items-baseline justify-between gap-4">
        <div>
          <h2 className="text-4xl font-black gradient-text">Control Center</h2>
          <p className="text-sm font-bold text-[#1D4ED8] mt-1">Configure your AI coaching experience</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Sidebar Mini-Nav */}
        <div className="lg:col-span-1 space-y-2">
           {[
              { id: 'general', label: 'General', icon: Globe },
              { id: 'audio', label: 'Audio & Voice', icon: Mic2 },
              { id: 'privacy', label: 'Security', icon: Shield },
              { id: 'notifications', label: 'Alerts', icon: Bell },
           ].map(item => (
              <button 
                key={item.id}
                onClick={() => setActiveSubTab(item.id)}
                className={`w-full flex items-center gap-3 px-6 py-4 rounded-3xl font-black transition-all ${
                  activeSubTab === item.id 
                  ? 'bg-gradient-to-r from-[#2563EB] to-[#1E40AF] text-white shadow-xl translate-x-1' 
                  : 'bg-white/40 text-[#1E40AF] hover:bg-white/60'
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </button>
           ))}
        </div>

        {/* Dynamic Content Area */}
        <div className="lg:col-span-3 space-y-6">
          
          {activeSubTab === 'general' && (
            <div className="space-y-6 slide-up">
              {/* Language Section */}
              <div className="glass p-8 border-white shadow-2xl relative overflow-hidden group">
                 <div className="flex items-center gap-4 mb-8">
                    <div className="h-12 w-12 rounded-2xl bg-white/60 flex items-center justify-center shadow-md border border-blue-100">
                       <Globe size={24} className="text-[#2563EB]" />
                    </div>
                    <div>
                       <h3 className="text-xl font-black text-[#1E3A8A]">Primary Accent & Region</h3>
                       <p className="text-xs font-bold text-[#1D4ED8]">Respects regional vocabulary variations (e.g., biscuits vs cookies)</p>
                    </div>
                 </div>
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {LANGUAGES.map((lang) => (
                       <button
                          key={lang.code}
                          onClick={() => onLanguageChange(lang.code)}
                          className={`flex items-center justify-between px-6 py-4 rounded-3xl border-2 transition-all font-black text-xs ${
                             language === lang.code
                             ? 'border-[#2563EB] bg-white text-[#2563EB] shadow-blue-100 shadow-xl'
                             : 'border-white bg-white/40 text-[#1E3A8A] hover:border-blue-200 hover:bg-white/60'
                          }`}
                       >
                          {lang.label}
                          {language === lang.code && <div className="h-3 w-3 rounded-full bg-[#2563EB]" />}
                       </button>
                    ))}
                 </div>
              </div>

              {/* Training Preferences */}
              <div className="glass p-8 border-white shadow-2xl">
                 <div className="flex items-center gap-4 mb-6">
                    <div className="h-12 w-12 rounded-2xl bg-white/60 flex items-center justify-center shadow-md border border-blue-100">
                       <Sparkles size={24} className="text-[#2563EB]" />
                    </div>
                    <div>
                       <h3 className="text-xl font-black text-[#1E3A8A]">Adaptive Learning Profile</h3>
                    </div>
                 </div>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
                    <div className="space-y-4">
                       <label className="text-sm font-black text-[#1E3A8A]">Learning Goal</label>
                       <select className="w-full bg-white/40 border-2 border-white rounded-3xl px-6 py-4 font-bold focus:outline-none focus:border-blue-200">
                          <option>Improve Fluency</option>
                          <option>Reduce Native Accent</option>
                          <option>Public Speaking Prep</option>
                          <option>Vocabulary Expansion</option>
                       </select>
                    </div>
                    <div className="space-y-4">
                       <label className="text-sm font-black text-[#1E3A8A]">Feedback Detail</label>
                       <div className="flex gap-2">
                          {['Concise', 'Detailed'].map(v => (
                             <button key={v} className={`flex-1 py-3 rounded-2xl font-black transition-all border-2 ${v === 'Concise' ? 'border-[#2563EB] bg-white' : 'border-white bg-white/20'}`}>
                                {v}
                             </button>
                          ))}
                       </div>
                    </div>
                 </div>
              </div>

              {/* Status Section */}
              <div className="glass p-8 border-white shadow-2xl">
                 <div className="flex items-center gap-4 mb-6">
                    <div className="h-12 w-12 rounded-2xl bg-white/60 flex items-center justify-center shadow-md border border-blue-100">
                       <Wifi size={24} className="text-[#2563EB]" />
                    </div>
                    <div>
                       <h3 className="text-xl font-black text-[#1E3A8A]">Cloud Connection</h3>
                    </div>
                 </div>
                 <div className="flex items-center gap-6 p-6 rounded-3xl bg-white/40 border-2 border-white shadow-inner">
                    <div className={`h-16 w-16 rounded-full flex items-center justify-center ${isConnected ? 'bg-green-100' : 'bg-blue-100'}`}>
                       <Wifi size={32} className={`${isConnected ? 'text-green-600' : 'text-blue-600'} ${isConnected ? 'animate-pulse' : ''}`} />
                    </div>
                    <div className="flex-1">
                       <p className="text-lg font-black text-[#1E3A8A]">{isConnected ? 'Server Connected' : 'Lost Connection'}</p>
                       <p className="text-sm font-bold text-[#1D4ED8] opacity-70">Real-time analysis is active via low-latency secure socket.</p>
                    </div>
                 </div>
              </div>
            </div>
          )}

          {activeSubTab === 'audio' && (
             <div className="space-y-6 slide-up">
                <div className="glass p-8 border-white shadow-2xl">
                   <div className="flex items-center gap-4 mb-8">
                     <div className="h-12 w-12 rounded-2xl bg-white/60 flex items-center justify-center shadow-md border border-blue-100">
                        <Volume2 size={24} className="text-[#2563EB]" />
                     </div>
                     <h3 className="text-xl font-black text-[#1E3A8A]">Voice Feedback</h3>
                   </div>
                   <div className="space-y-8">
                      <div className="space-y-4">
                         <div className="flex justify-between font-black text-sm">
                            <span>Auto-Spoken Tips</span>
                            <span className="text-[#2563EB]">Enabled</span>
                         </div>
                         <div className="h-3 w-full bg-white/40 rounded-full border border-white">
                            <div className="h-full w-[80%] bg-gradient-to-r from-[#2563EB] to-[#1E40AF] rounded-full shadow-[0_0_15px_rgba(37,99,235,0.3)]" />
                         </div>
                      </div>
                      <div className="flex items-center justify-between p-6 rounded-3xl bg-white/40 border border-white">
                         <div className="flex items-center gap-4">
                            <Volume2 className="text-[#2563EB]" />
                            <span className="font-bold">Mouth Shape Guidance</span>
                         </div>
                         <div className="w-14 h-8 bg-[#2563EB] rounded-full p-1 cursor-pointer">
                            <div className="w-6 h-6 bg-white rounded-full ml-auto shadow-md" />
                         </div>
                      </div>
                   </div>
                </div>
             </div>
          )}

          {activeSubTab === 'privacy' && (
             <div className="space-y-6 slide-up">
                <div className="glass p-8 border-white shadow-2xl">
                   <div className="flex items-center gap-4 mb-8">
                     <div className="h-12 w-12 rounded-2xl bg-white/60 flex items-center justify-center shadow-md border border-blue-100">
                        <Shield size={24} className="text-[#2563EB]" />
                     </div>
                     <h3 className="text-xl font-black text-[#1E3A8A]">Privacy Controls</h3>
                   </div>
                   <div className="grid gap-4">
                      {[
                        { icon: Fingerprint, label: 'Biometric Analysis', state: 'Active' },
                        { icon: Eye, label: 'Sensitive Data Masking', state: 'Enabled' },
                      ].map(item => (
                         <div key={item.label} className="flex items-center justify-between p-6 rounded-3xl bg-white/40 border border-white shadow-sm">
                            <div className="flex items-center gap-4 font-bold">
                               <item.icon className="text-[#2563EB]" />
                               {item.label}
                            </div>
                            <span className="text-xs font-black bg-blue-100 text-[#2563EB] px-4 py-1.5 rounded-full border border-blue-200">
                               {item.state}
                            </span>
                         </div>
                      ))}
                   </div>
                </div>
             </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default SettingsPage;
