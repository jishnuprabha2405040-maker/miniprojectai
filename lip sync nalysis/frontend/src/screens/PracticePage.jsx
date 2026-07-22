import React, { useState } from 'react';
import Recorder from '../components/Recorder';
import ChallengeMode from '../components/ChallengeMode';
import { Sparkles, Mic, Target, Radio, ChevronRight, Volume2 } from 'lucide-react';
import { AI_WORDS } from '../utils/aiWords';

const PracticePage = ({
  mode,
  setMode,
  targetText,
  setTargetText,
  onAudioData,
  onLipData,
  onStop,
  onStart,
  transcript,
  score,
  language,
}) => {
  const [showTips, setShowTips] = useState(true);
  const [aiAccentLabel, setAiAccentLabel] = useState("");

  const getAIRecommendation = () => {
    let langKey = Object.keys(AI_WORDS).find(k => language && language.startsWith(k));
    if (!langKey) langKey = 'en-US';
    
    let accentMapping = {
      'en-US': 'American Accent',
      'en-GB': 'British Accent',
      'en-AU': 'Australian Accent',
      'en-IN': 'Indian Accent'
    };
    setAiAccentLabel(accentMapping[langKey] || 'American Accent');
    
    const words = AI_WORDS[langKey];
    const randomWord = words[Math.floor(Math.random() * words.length)];
    
    if (mode === 'sentence') {
      const templates = [
        `Could you pass me the ${randomWord}, please?`,
        `I never thought about ${randomWord} that way before.`,
        `Have you ever seen a ${randomWord} around here?`,
        `Let's make sure we bring the ${randomWord} tomorrow.`,
        `I really need to figure out this ${randomWord} issue.`,
        `She completely forgot about the ${randomWord}.`,
        `The most important part is the ${randomWord}.`
      ];
      const randomSentence = templates[Math.floor(Math.random() * templates.length)];
      setTargetText(randomSentence);
    } else {
      setTargetText(randomWord);
    }
  };

  const playTTS = (text) => {
    if (!('speechSynthesis' in window) || !text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language || 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  const hasTranscript = transcript && transcript.trim().length > 0
    && transcript !== '...' && transcript !== 'No speech detected yet.';

  return (
    <div className="min-h-screen space-y-8 fade-in text-[#1E3A8A]">

      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black gradient-text tracking-tighter">AI Training Center</h1>
          <p className="text-xs mt-1 text-[#1D4ED8] font-bold">
            Master your accent with real-time lip-sync and voice tracking.
          </p>
        </div>
        <div className="flex items-center gap-2 glass rounded-full px-4 py-2 text-xs font-black text-[#1E3A8A] shadow-lg border-white">
          <Radio size={16} className="animate-pulse text-[#2563EB]" />
          ACCENT AI CONNECTED
        </div>
      </div>

      {/* ── Mode Selector ── */}
      <div className="glass rounded-2xl p-5 border-white shadow-xl">
        <div className="flex flex-col gap-4">
          <div className="flex flex-1 flex-col gap-1">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-[#2563EB]" />
              <h2 className="text-lg font-black text-[#1E3A8A]">Select Training Mode</h2>
            </div>
          </div>
          <div className="flex flex-wrap gap-4">
            {[
              { id: 'word', label: 'Single Word', icon: Target },
              { id: 'sentence', label: 'Sentence', icon: Radio },
              { id: 'free', label: 'Live Transcript', icon: Mic },
              { id: 'challenge', label: 'Challenge', icon: Sparkles },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`px-5 py-3 rounded-full text-xs font-black transition-all flex items-center gap-2 ${
                  mode === m.id
                    ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.3)] scale-105'
                    : 'bg-white/40 text-[#1E40AF] hover:bg-white/60'
                }`}
              >
                <m.icon size={16} />
                {m.label}
              </button>
            ))}
          </div>

          {(mode === 'word' || mode === 'sentence') && (
            <div className="slide-up">
              <div className="flex justify-between items-center mb-3 ml-1">
                <label className="block text-xs font-black uppercase tracking-wider text-[#1E40AF]">
                  Enter your target {mode}:
                </label>
                <div className="flex gap-2">
                   <button onClick={getAIRecommendation} className="px-3 py-1.5 bg-blue-100 text-[#2563EB] rounded-lg text-[10px] font-black uppercase shadow-sm flex items-center gap-1.5 hover:bg-blue-200 transition-all">
                      <Sparkles size={12}/> AI Suggest
                   </button>
                   <button onClick={() => playTTS(targetText)} disabled={!targetText} className="px-3 py-1.5 bg-emerald-100 text-emerald-700 rounded-lg text-[10px] font-black uppercase shadow-sm flex items-center gap-1.5 hover:bg-emerald-200 transition-all disabled:opacity-50">
                      <Volume2 size={12}/> Listen Correctly
                   </button>
                </div>
              </div>
              <input
                type="text"
                value={targetText}
                onChange={(e) => { setTargetText(e.target.value); setAiAccentLabel(""); }}
                placeholder={mode === 'word' ? "Ex: Biscuits" : "Ex: I love cookies"}
                className="w-full bg-white/50 border-2 border-white rounded-2xl px-6 py-4 text-lg font-black text-[#1E3A8A] focus:outline-none focus:border-blue-400 transition-all placeholder:text-blue-300 shadow-inner"
              />
              {aiAccentLabel && targetText && (
                 <div className="mt-3 text-[10px] font-black uppercase text-[#2563EB] bg-blue-100/50 w-fit px-4 py-1.5 rounded-full border border-blue-200 shadow-sm flex items-center gap-2 slide-up">
                   🎯 International Target: {aiAccentLabel}
                 </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Main Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Camera + Live Transcript */}
        <div className="lg:col-span-2 space-y-6">

          {/* Recorder */}
          <div className="glass rounded-2xl p-5 border-white shadow-xl relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <Mic size={60} className="text-[#2563EB]" />
             </div>
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-lg font-black text-[#1E3A8A]">Visual Coaching</h2>
                <p className="text-[10px] mt-0.5 text-[#1D4ED8] font-bold opacity-80">
                  Align your lips with the AI reference sensors.
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-black bg-white/60 text-[#2563EB] border border-[#BFDBFE] shadow-md">
                <Radio size={12} className="animate-pulse" /> SENSOR ACTIVE
              </div>
            </div>

            {mode === 'challenge' && (
              <ChallengeMode 
                onTargetChange={setTargetText} 
                transcript={transcript} 
                score={score} 
              />
            )}

            <Recorder onAudioData={onAudioData} onLipData={onLipData} onStop={onStop} onStart={onStart} />
          </div>

          {/* Live Transcript Panel */}
          <div className="glass rounded-2xl p-5 border-white shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="live-dot" style={{width: '10px', height: '10px'}} />
                <h2 className="text-lg font-black text-[#1E3A8A]">Live AI Transcript</h2>
              </div>
              {score !== null && score !== undefined && score > 0 && (
                <div className="rounded-full px-5 py-2 text-xs font-black bg-white text-[#2563EB] border border-[#BFDBFE] shadow-lg">
                  ACCURACY: {score}%
                </div>
              )}
            </div>

            <div className="rounded-2xl min-h-[100px] flex items-start"
                 style={{
                   background: 'rgba(255, 255, 255, 0.45)',
                   border: '2px solid rgba(255, 255, 255, 0.8)',
                   padding: '20px',
                   boxShadow: 'inset 0 4px 20px rgba(0,0,0,0.03)'
                 }}>
              {hasTranscript ? (
                <p className="text-xl leading-relaxed text-[#1E3A8A] font-black">{transcript}</p>
              ) : (
                <p className="text-sm italic font-bold text-[#1D4ED8] opacity-60">
                  Ready for input. Start speaking...
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar: Tips */}
        <div className="space-y-6">
          <div className="glass rounded-3xl p-8 border-white shadow-xl bg-gradient-to-br from-white/40 to-white/10">
            <h2 className="text-xl font-black text-[#1E3A8A] mb-6">Mastery Steps</h2>
            <ul className="space-y-5">
              {[
                { step: '1', text: 'Pick a target word or phrase.' },
                { step: '2', text: 'Round your lips for vowels.' },
                { step: '3', text: 'Match the regional accent.' },
              ].map(({ step, text }) => (
                <li key={step} className="flex items-start gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl text-sm font-black bg-[#2563EB] text-white shadow-lg">
                    {step}
                  </span>
                  <p className="text-sm text-[#1D4ED8] font-bold leading-relaxed">{text}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass rounded-3xl p-8 border-white shadow-xl bg-gradient-to-br from-white/40 to-white/10">
             <div className="flex items-center gap-3 mb-5">
               <Sparkles size={20} className="text-[#2563EB]" />
               <h2 className="text-xl font-black text-[#1E3A8A]">AI Intelligence</h2>
             </div>
             <p className="text-xs font-bold text-[#1D4ED8] leading-relaxed mb-4">
                The models are now optimized for regional phonemes (USA, UK, AU, RU).
             </p>
             <div className="p-4 rounded-2xl bg-white/40 border border-white text-[10px] font-black uppercase text-[#2563EB] tracking-widest text-center">
                Low Latency Activated
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PracticePage;
