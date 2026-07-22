import React from 'react';
import { Play, Sparkles, Globe, ShieldCheck, Zap, ArrowRight } from 'lucide-react';

const FEATURE_CARDS = [
  {
    icon: <Sparkles size={20} className="text-[#2563EB]" />,
    title: 'AI Pronunciation Coach',
    description: 'Get live, word-by-word feedback on pronunciation with phonetic-level accuracy as you speak.',
    gradient: 'from-white/60 to-white/20',
    border: 'rgba(37,99,235,0.1)',
  },
  {
    icon: <Globe size={20} className="text-[#2563EB]" />,
    title: 'Global Language Support',
    description: 'Support for Hindi, Tamil, Telugu, Sanskrit, Odia & 12+ more languages — built for authentic pronunciation.',
    gradient: 'from-white/60 to-white/20',
    border: 'rgba(37,99,235,0.1)',
  },
  {
    icon: <ShieldCheck size={20} className="text-[#2563EB]" />,
    title: 'Privacy First',
    description: 'Audio is processed on your server. Nothing is stored or shared without your permission.',
    gradient: 'from-white/60 to-white/20',
    border: 'rgba(37,99,235,0.1)',
  },
];

const STATS = [
  { number: '95%', label: 'Accuracy' },
  { number: '12+', label: 'Languages' },
  { number: '<1s', label: 'Latency' },
];

const LandingPage = ({ onStart }) => {
  return (
    <div className="min-h-screen flex flex-col text-[#0F172A]">

      {/* ── Navbar ── */}
      <header className="py-4 px-6 relative z-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl flex items-center justify-center shadow-xl"
                 style={{ background: 'linear-gradient(135deg,#2563EB,#1E40AF)' }}>
              <Zap size={22} className="text-white fill-white" />
            </div>
            <div>
              <h1 className="text-xl font-black text-[#0F172A] tracking-tight">LipSync <span className="text-[#2563EB]">AI</span></h1>
              <p className="text-[10px] font-bold text-[#1E40AF]">Real-time speaking practice</p>
            </div>
          </div>
          <button
            onClick={onStart}
            className="btn-primary inline-flex items-center gap-2 rounded-2xl px-6 py-2.5 text-xs font-black shadow-lg"
          >
            <Play size={14} /> Get Started
          </button>
        </div>
      </header>

      {/* ── Hero ── */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-20 relative z-10">
        <div className="max-w-6xl w-full">
          <div className="grid gap-16 lg:grid-cols-2 items-center">

            {/* Left: Copy */}
            <div className="space-y-10">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-black shadow-md bg-white text-[#2563EB] border border-blue-100">
                <Sparkles size={14} /> AI-POWERED SPEECH ANALYSIS
              </div>

              <h2 className="text-5xl md:text-6xl font-black text-[#0F172A] leading-[1.05]">
                Speak with{' '}
                <span className="gradient-text">confidence</span>
                <br />using AI coaching
              </h2>

              <p className="text-lg max-w-xl font-bold text-[#475569] leading-relaxed">
                Record audio, track lip movement in real time, and receive detailed pronunciation
                & accent coaching. Built for Indian speakers.
              </p>

              {/* Stats row */}
              <div className="flex flex-wrap gap-10">
                {STATS.map(({ number, label }) => (
                  <div key={label}>
                    <p className="text-3xl font-black text-[#2563EB]">{number}</p>
                    <p className="text-xs font-black uppercase tracking-widest text-[#0F172A] opacity-60">{label}</p>
                  </div>
                ))}
              </div>

              {/* CTA buttons */}
              <div className="flex flex-col sm:flex-row gap-5">
                <button
                  onClick={onStart}
                  className="btn-primary inline-flex items-center gap-3 justify-center rounded-2xl px-12 py-4 text-lg font-black shadow-2xl"
                >
                  Start Practicing <ArrowRight size={20} />
                </button>
                <a
                  href="#features"
                  className="rounded-2xl border-2 border-blue-200 bg-white/40 backdrop-blur-md px-12 py-4 text-lg font-black text-[#0F172A] shadow-xl hover:bg-white/60 transition-all flex items-center justify-center gap-2"
                >
                  Learn More
                </a>
              </div>
            </div>

            {/* Right: Feature preview card */}
            <div className="relative">
               {/* Hero Glow */}
              <div className="absolute -inset-10 rounded-full blur-[100px] opacity-40 bg-[#2563EB]" />
              
              <div className="relative glass rounded-[40px] p-10 shadow-3xl border-white">
                <p className="text-xs font-black uppercase tracking-[0.2em] text-[#2563EB] mb-8">Live Demo Preview</p>
                <div className="space-y-6">
                  {FEATURE_CARDS.map((card) => (
                    <div
                      key={card.title}
                      className={`flex gap-5 items-start rounded-3xl bg-gradient-to-br ${card.gradient} p-5 transition-all hover:scale-[1.02] shadow-sm`}
                      style={{ border: `1px solid ${card.border}` }}
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white shadow-md">
                        {card.icon}
                      </div>
                      <div>
                        <h3 className="text-base font-black text-[#0F172A]">{card.title}</h3>
                        <p className="text-sm mt-1 font-bold text-[#475569] leading-snug"
                           dangerouslySetInnerHTML={{ __html: card.description }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ── Features section ── */}
      <section id="features" className="py-32 px-6 relative z-10">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-black text-[#0F172A]">What you get</h2>
            <p className="mx-auto mt-6 max-w-2xl text-lg font-bold text-[#475569]">
              A complete speaking coach in your browser — pronunciation, lip movement, accent, and grammar in one place.
            </p>
          </div>
          <div className="grid gap-10 md:grid-cols-3">
            {[
              {
                icon: '🔤', title: 'Pronunciation',
                desc: 'Word-by-word phonetic analysis with correction suggestions so you know exactly what to fix.',
              },
              {
                icon: '👄', title: 'Lip Tracking',
                desc: 'AI detects mouth openness, rounding, and timing for each phoneme as you speak.',
              },
              {
                icon: '🎵', title: 'Accent Coach',
                desc: 'Spectral analysis detects pitch patterns and gives you vocal tone tips to sound more natural.',
              },
            ].map(({ icon, title, desc }) => (
              <div key={title}
                   className="glass rounded-[32px] p-10 transition-all hover:translate-y-[-8px] shadow-2xl border-white text-center">
                <div className="mb-6 text-5xl">{icon}</div>
                <h3 className="text-xl font-black text-[#0F172A] mb-3">{title}</h3>
                <p className="text-sm font-bold text-[#475569] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="py-16 px-6 bg-white/20 backdrop-blur-xl border-t border-white/40">
        <div className="mx-auto max-w-6xl text-center">
          <p className="text-sm font-black text-[#0F172A] opacity-60">
            LipSync AI Coach · Built with React & AI Speech Analysis · 2026 Edition
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
