import React, { useState } from 'react';
import { Zap, ArrowRight, User, Mail, Globe, Sparkles } from 'lucide-react';

const LANGUAGES = [
  { code: 'en', label: 'English (US)' },
  { code: 'en-IN', label: 'English (India)' },
  { code: 'hi', label: 'Hindi (हिंदी)' },
  { code: 'ta', label: 'Tamil (தமிழ்)' },
  { code: 'te', label: 'Telugu (తెలుగు)' },
  { code: 'ml', label: 'Malayalam (മലയാളം)' },
  { code: 'kn', label: 'Kannada (ಕನ್ನಡ)' },
  { code: 'bn', label: 'Bengali (বাংলা)' },
  { code: 'mr', label: 'Marathi (मराठी)' },
  { code: 'gu', label: 'Gujarati (ગુજરાતી)' },
  { code: 'pa', label: 'Punjabi (ਪੰਜਾਬੀ)' },
  { code: 'or', label: 'Odia (ଓଡ଼ିଆ)' },
  { code: 'sa', label: 'Sanskrit (संस्कृतम्)' },
];

const LoginPage = ({ onLogin, defaultLanguage }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [language, setLanguage] = useState(defaultLanguage || 'en');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onLogin({ name: name.trim(), email: email.trim(), language });
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12 fade-in relative overflow-hidden">
      
      {/* Decorative background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-[#2563EB] opacity-10 blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-[#1E40AF] opacity-10 blur-[120px]" />

      <div className="w-full max-w-5xl flex flex-col md:flex-row glass rounded-[40px] shadow-3xl border-white overflow-hidden relative z-10">
        
        {/* Left Side: Branding/Visual */}
        <div className="md:w-1/2 bg-gradient-to-br from-[#2563EB] to-[#1E40AF] p-10 text-white flex flex-col justify-between relative overflow-hidden">
          {/* Internal Glow */}
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent)]" />
          
          <div className="relative z-10">
            <div className="h-14 w-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-2xl mb-8 border border-white/30">
              <Zap size={28} className="text-white fill-white" />
            </div>
            <h2 className="text-3xl lg:text-4xl font-black leading-tight mb-4">
              Unlock Your <br />
              <span className="text-blue-200">Voice Potential</span>
            </h2>
            <p className="text-blue-100/80 text-base font-bold">
              Join thousands of learners mastering their pronunciation with real-time AI coaching.
            </p>
          </div>

          <div className="relative z-10 space-y-6 pt-12">
            <div className="flex items-center gap-4 bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/10">
               <div className="h-10 w-10 rounded-xl bg-blue-400/20 flex items-center justify-center">
                  <Sparkles size={20} className="text-blue-300" />
               </div>
               <div>
                  <p className="text-xs font-black uppercase tracking-widest text-blue-100">AI Enabled</p>
                  <p className="text-sm font-bold">Spectral Voice Analysis</p>
               </div>
            </div>
            <div className="flex items-center gap-4 bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/10">
               <div className="h-10 w-10 rounded-xl bg-blue-400/20 flex items-center justify-center">
                  <Globe size={20} className="text-blue-300" />
               </div>
               <div>
                  <p className="text-xs font-black uppercase tracking-widest text-blue-100">Global Reach</p>
                  <p className="text-sm font-bold">12+ Global Languages</p>
               </div>
            </div>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="md:w-1/2 bg-white/95 p-10 lg:p-14 flex flex-col justify-center">
          <div className="mb-8 text-center md:text-left">
            <h3 className="text-2xl font-black text-[#0F172A] mb-2">Create Profile</h3>
            <p className="text-[#1E40AF] font-bold text-sm">Enter your details to start practicing.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-[0.2em] text-[#2563EB] ml-1">Learning Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#94A3B8]">
                  <User size={18} />
                </div>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full rounded-2xl border-2 border-slate-50 bg-[#F8FAFC] pl-12 pr-5 py-4 text-[#0F172A] font-bold outline-none focus:border-[#2563EB] focus:ring-4 focus:ring-blue-50 transition-all placeholder-[#94A3B8]"
                  placeholder="What should we call you?"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-[0.2em] text-[#2563EB] ml-1">Email (Secure Cloud)</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#94A3B8]">
                  <Mail size={18} />
                </div>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full rounded-2xl border-2 border-slate-50 bg-[#F8FAFC] pl-12 pr-5 py-4 text-[#0F172A] font-bold outline-none focus:border-[#2563EB] focus:ring-4 focus:ring-blue-50 transition-all placeholder-[#94A3B8]"
                  placeholder="name@email.com"
                  type="email"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-[0.2em] text-[#2563EB] ml-1">Practice Language</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#94A3B8]">
                  <Globe size={18} />
                </div>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="block w-full rounded-2xl border-2 border-slate-50 bg-[#F8FAFC] pl-12 pr-10 py-4 text-[#0F172A] font-bold outline-none focus:border-[#2563EB] focus:ring-4 focus:ring-blue-50 transition-all cursor-pointer appearance-none"
                >
                  {LANGUAGES.map((item) => (
                    <option key={item.code} value={item.code} className="text-slate-900 bg-white">
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full btn-primary py-5 rounded-2xl shadow-xl flex items-center justify-center gap-3 group"
            >
              <span className="text-xl">Setup Coach Profile</span>
              <ArrowRight size={22} className="group-hover:translate-x-2 transition-transform" />
            </button>
          </form>

          <p className="mt-8 text-center text-xs font-bold text-[#475569] uppercase tracking-widest">
             Speech Data is Processed Locally for Privacy
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
