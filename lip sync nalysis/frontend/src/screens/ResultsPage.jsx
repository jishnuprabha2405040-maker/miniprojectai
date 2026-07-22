import React, { useMemo } from 'react';
import { Mic, Activity, Globe, Sparkles, Award, TrendingUp, Info, CheckCircle, XCircle, AlertTriangle, Zap, Share2, MessageCircle, Mail as MailIcon, ThumbsUp, ThumbsDown, FileDown } from 'lucide-react';

/* ---- helpers ---- */
const scoreColor = (s) => {
  if (!s || s === 0) return 'text-slate-500';
  if (s >= 80) return 'text-green-700';
  if (s >= 50) return 'text-amber-700';
  return 'text-rose-700';
};

const pronunciationIcon = (status) => {
  if (!status) return <AlertTriangle size={16} className="text-amber-600" />;
  const s = status.toLowerCase();
  if (s.includes('precision') || s.includes('excellent') || s.includes('native')) return <CheckCircle size={16} className="text-green-600" />;
  if (s.includes('articulation') || s.includes('good')) return <CheckCircle size={16} className="text-blue-600" />;
  return <AlertTriangle size={16} className="text-amber-600" />;
};

const accentLabel = (accent) => {
  if (!accent || accent.includes('Wait') || accent.includes('Scanning') || accent.includes('Unknown')) return null;
  return { text: accent, tip: 'Your rhythm and pitch are being tracked relative to the target accent.', color: 'text-emerald-800' };
};

/* ---- Score Dashboard ---- */
const ScoreDashboard = ({ score, grade, audioScore, lipScore }) => (
  <div className="flex flex-col md:flex-row items-center justify-between w-full h-full gap-6">
     <div className="flex flex-col items-start gap-1 flex-1">
         <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-[#1E40AF] opacity-80 mb-1 bg-blue-100/50 px-2 py-0.5 rounded-full">Mastery Grade</h3>
         <div className="text-5xl md:text-6xl font-black gradient-text tracking-tighter drop-shadow-xl leading-none">{grade || '-'}</div>
         <p className="text-xl font-black text-[#2563EB] tracking-tight mt-1">{score || 0}<span className="text-xs opacity-50 ml-1">/100</span></p>
     </div>
     
     <div className="flex flex-col gap-5 flex-1 w-full md:border-l-2 md:border-white/60 md:pl-6">
        <div className="space-y-1.5">
          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-[#1E40AF]"><span>Clarity Match</span><span className="text-[#2563EB]">{audioScore || 0}%</span></div>
          <div className="h-2 w-full bg-blue-100/50 rounded-xl overflow-hidden shadow-inner border border-white/40">
            <div className="h-full bg-gradient-to-r from-[#2563EB] to-blue-400 rounded-xl transition-all duration-1000" style={{width: `${audioScore||0}%`}}></div>
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-[#1E40AF]"><span>Lip Accuracy</span><span className="text-[#1E40AF]">{lipScore || 0}%</span></div>
          <div className="h-2 w-full bg-blue-100/50 rounded-xl overflow-hidden shadow-inner border border-white/40">
            <div className="h-full bg-gradient-to-r from-[#1E40AF] to-blue-600 rounded-xl transition-all duration-1000" style={{width: `${lipScore||0}%`}}></div>
          </div>
        </div>
     </div>
  </div>
);

/* ==================  ResultsPage  ================== */
const ResultsPage = ({ pronunciation, lipStatus, accent, feedback, transcript, score, audioScore, lipScore, grade, user }) => {
  const accentInfo = useMemo(() => accentLabel(accent), [accent]);
  const hasFeedback = feedback && feedback.length > 0;
  const hasTranscript = transcript && transcript.trim().length > 0 && transcript !== 'No speech detected yet.';

  const downloadTranscript = () => {
    const element = document.createElement("a");
    const file = new Blob([`Transcript: ${transcript}\nScore: ${score}%\nGrade: ${grade}\nFeedback: ${feedback.join(', ')}`], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `practice_session_${Date.now()}.txt`;
    document.body.appendChild(element);
    element.click();
  };

  const shareResults = (platform) => {
    const text = `I just finished my AI Speaking session! 🎙️ Score: ${score}%. Join me on Antigravity LipSync!`;
    const encodedText = encodeURIComponent(text);
    if (platform === 'whatsapp') window.open(`https://wa.me/?text=${encodedText}`, '_blank');
    else if (platform === 'email') window.location.href = `mailto:?subject=Speaking Results&body=${encodedText}`;
  };

  return (
    <div className="min-h-screen space-y-6 fade-in text-[#1E3A8A] pb-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black gradient-text tracking-tight">Performance Analysis</h1>
          <p className="text-xs mt-1 font-bold text-[#1D4ED8] opacity-80">AI Feedback & Comprehensive Session Breakdown</p>
        </div>
        <button 
          onClick={downloadTranscript}
          className="flex items-center gap-2 glass rounded-full px-5 py-2 text-xs font-black shadow-md hover:bg-white/60 transition-all border-white text-[#2563EB]"
        >
          <FileDown size={14} /> EXPORT REPORT
        </button>
      </div>

      {/* Top Metrics Row */}
      <div className="flex flex-col lg:flex-row gap-6">
         {/* Score Dashboard */}
         <div className="glass rounded-2xl p-5 flex-1 border-white shadow-lg relative overflow-hidden bg-gradient-to-tr from-white/70 to-blue-50/70">
            <div className="absolute -top-6 -right-6 opacity-5 blur-sm rotate-12 scale-110 pointer-events-none"><Award size={120} /></div>
            <ScoreDashboard score={score} grade={grade} audioScore={audioScore} lipScore={lipScore} />
         </div>

         {/* Accuracy & Accent Stack */}
         <div className="flex flex-col gap-6 w-full lg:w-1/3">
           <div className="glass rounded-2xl p-4 border-white shadow-md flex-1 relative overflow-hidden hover:-translate-y-0.5 transition-transform">
               <div className="flex justify-between items-center mb-4 relative z-10">
                 <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-100 to-white text-[#2563EB] flex items-center justify-center shadow-inner"><Mic size={16} /></div>
                 <div className="p-1.5 bg-white/50 rounded-full shadow-sm border border-white">{pronunciationIcon(pronunciation)}</div>
               </div>
               <h2 className="text-[9px] font-black uppercase tracking-widest text-[#1E40AF] relative z-10 mb-1">Articulation Status</h2>
               <p className={`text-xl font-black relative z-10 tracking-tight leading-none ${scoreColor(score)}`}>{pronunciation || 'Analyzing...'}</p>
           </div>

           <div className="glass rounded-2xl p-4 border-white shadow-md flex-1 bg-gradient-to-bl from-white/40 to-[#EFF6FF] relative overflow-hidden hover:-translate-y-0.5 transition-transform">
               <div className="absolute -bottom-6 -right-6 opacity-10 blur-[1px] transform -rotate-12"><Globe size={100} className="text-[#2563EB]" /></div>
               <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#1E40AF] text-white flex items-center justify-center mb-4 relative z-10 shadow-md shadow-blue-500/20"><Globe size={16} /></div>
               <h2 className="text-[9px] font-black uppercase tracking-widest text-[#1E40AF] relative z-10 mb-1">Detected Linguistics</h2>
               <p className="text-xl font-black text-[#1E3A8A] relative z-10 tracking-tight leading-none">{accent || 'Tracking...'}</p>
           </div>
         </div>
      </div>

      {/* Transcript & Feedback Row */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Transcript Log */}
        <div className="lg:col-span-2 space-y-6">
          <div className="h-full glass rounded-[2rem] p-6 border-white shadow-md">
            <div className="flex items-center gap-3 mb-4">
               <div className="h-8 w-8 bg-blue-100 text-[#2563EB] rounded-lg flex items-center justify-center"><Activity size={16} className="animate-pulse" /></div>
               <h2 className="font-black text-[#1E3A8A] text-base tracking-tight">Recorded Transcript</h2>
            </div>
            <div className="rounded-[1.5rem] bg-white/50 border-2 border-blue-50 p-5 min-h-[150px] shadow-inner text-base font-black leading-relaxed text-[#1E40AF] italic">
              {hasTranscript ? `"${transcript}"` : "No words recorded yet."}
            </div>
          </div>
        </div>

        {/* Redesigned Feedback Section */}
        <div className="lg:col-span-3">
          <div className="h-full glass rounded-[2rem] p-6 border-white shadow-md bg-gradient-to-b from-white/80 to-transparent">
            <div className="flex items-start justify-between mb-6">
               <div className="flex items-center gap-3">
                 <div className="h-10 w-10 bg-[#2563EB] text-white rounded-lg shadow-md shadow-blue-500/30 flex items-center justify-center"><Sparkles size={16} /></div>
                 <div>
                    <h2 className="font-black text-[#1E3A8A] text-xl tracking-tight">Expert AI Coaching</h2>
                    <p className="text-[9px] font-black uppercase text-[#1D4ED8] opacity-70 tracking-widest mt-0.5">Single-Line Strategic Breakdown</p>
                 </div>
               </div>
            </div>
            
            {!hasFeedback ? (
               <div className="text-center py-12 opacity-40 font-black tracking-widest text-[#1E40AF] border-2 border-dashed border-blue-200 rounded-2xl text-sm">NO FEEDBACK GENERATED FOR THIS SESSION</div>
            ) : (
               <div className="space-y-4">
                 {feedback.map((item, i) => (
                    <div key={i} className="relative p-5 rounded-2xl bg-white border border-blue-100 shadow-lg shadow-blue-900/5 group hover:border-[#2563EB] transition-colors">
                       <div className="flex gap-4 items-start">
                          <div className="h-8 w-8 shrink-0 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563EB]">
                            <MessageCircle size={14} />
                          </div>
                          <p className="text-base font-black text-[#1E3A8A] leading-relaxed pt-1 flex-1 pr-12">{item}</p>
                       </div>
                       
                       <div className="absolute top-5 right-5 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center hover:bg-[#2563EB] hover:text-white transition-all text-[#2563EB]"><ThumbsUp size={12} /></button>
                         <button className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all text-slate-400"><ThumbsDown size={12} /></button>
                       </div>
                    </div>
                 ))}
               </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer Share Action */}
      <div className="glass p-6 rounded-[2rem] border-white shadow-lg bg-gradient-to-r from-blue-50 to-white flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
           <h2 className="text-xl font-black text-[#1E3A8A] tracking-tighter">Share Your Linguistic Milestone</h2>
           <p className="text-[10px] font-bold text-[#1E40AF] mt-0.5 opacity-70">Prove your accent accuracy globally.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => shareResults('whatsapp')} className="px-5 py-2.5 rounded-xl bg-[#25D366] text-white font-black shadow-md shadow-green-500/20 hover:-translate-y-0.5 transition-transform tracking-widest text-[9px] uppercase">WhatsApp</button>
          <button onClick={() => shareResults('email')} className="px-5 py-2.5 rounded-xl bg-[#1E40AF] text-white font-black shadow-md shadow-blue-900/20 hover:-translate-y-0.5 transition-transform tracking-widest text-[9px] uppercase">Email Link</button>
        </div>
      </div>
    </div>
  );
};

export default ResultsPage;
