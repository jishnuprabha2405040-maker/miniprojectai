import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, BookOpen, Volume2, Info, Flag, AlertCircle, Sparkles, MapPin, ChevronRight, HelpCircle, Download, Search, FastForward, PlayCircle, Clock, Zap } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const AccentIQ = () => {
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('India Accent');
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/api/accent-lessons`)
      .then(res => res.json())
      .then(data => {
        setLessons(data);
        const filtered = data.filter(l => l.category === 'India Accent');
        if (filtered.length > 0) setSelectedLesson(filtered[0]);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch lessons", err);
        setLoading(false);
      });
  }, []);

  const generateLesson = async () => {
    if (!searchQuery.trim()) return;
    setIsGenerating(true);
    try {
      const res = await fetch(`${API_BASE}/api/generate-lesson?word=${encodeURIComponent(searchQuery)}`);
      const newLesson = await res.json();
      if (newLesson && newLesson.input) {
        setLessons(prev => [newLesson, ...prev]);
        setSelectedLesson(newLesson);
        setActiveCategory('India Accent');
        setSearchQuery('');
      }
    } catch (e) {
      console.error(e);
    }
    setIsGenerating(false);
  };

  const categories = ['India Accent', 'Global English'];
  
  const filteredLessons = useMemo(() => {
    return lessons.filter(l => 
      l.category === activeCategory && 
      (l.input.toLowerCase().includes(searchQuery.toLowerCase()) || 
       l.region.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [lessons, activeCategory, searchQuery]);

  const playTTS = (text, type = 'correct', lang = 'en-US') => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    
    if (type === 'slow') {
      utterance.rate = 0.5;
    } else if (type === 'accented') {
      // For accented, we use the phonetic simulation from the dataset
      utterance.rate = 0.9;
    } else {
      utterance.rate = 1.0;
    }
    
    window.speechSynthesis.speak(utterance);
  };

  const exportData = (format) => {
    let dataStr = "";
    if (format === 'json') {
      dataStr = JSON.stringify(lessons, null, 2);
    } else {
      // CSV Export for ML Training
      const headers = "Input,Region,Accented_Phonetic,Correct_Phonetic,MTI_Insight\n";
      const rows = lessons.map(l => 
        `"${l.input}","${l.region}","${l.native_pronunciation.phonetic}","${l.correct_pronunciation.phonetic}","${l.native_pronunciation.mother_tongue_influence || ''}"`
      ).join('\n');
      dataStr = headers + rows;
    }
    
    const blob = new Blob([dataStr], { type: format === 'json' ? 'application/json' : 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `accentiq_ml_ready.${format}`;
    link.click();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2563EB]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-32 animate-fade-in max-w-7xl mx-auto">
      {/* ── Platform Branding ── */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white/60 p-8 rounded-[2.5rem] border border-blue-500/10 backdrop-blur-2xl shadow-sm">
        <div className="flex items-center gap-5">
           <div className="h-16 w-16 bg-gradient-to-tr from-[#2563EB] to-[#1E40AF] rounded-3xl flex items-center justify-center shadow-xl shadow-blue-500/20">
              <Zap size={32} className="text-white fill-white" />
           </div>
           <div>
              <h1 className="text-4xl font-black tracking-tighter text-[#1E3A8A]">
                Accent<span className="text-[#2563EB]">IQ</span>
              </h1>
              <p className="text-[#1E40AF]/70 font-black text-[10px] uppercase tracking-[.3em] mt-1">Industrial Pronunciation Engine</p>
           </div>
        </div>
        
        <div className="flex items-center gap-4">
           <div className="flex bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200">
             {categories.map(cat => (
               <button
                 key={cat}
                 onClick={() => {
                   setActiveCategory(cat);
                   const first = lessons.find(l => l.category === cat);
                   if (first) setSelectedLesson(first);
                 }}
                 className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                   activeCategory === cat 
                   ? 'bg-[#2563EB] text-white shadow-xl shadow-blue-500/20' 
                   : 'text-[#64748B] hover:text-[#2563EB]'
                 }`}
               >
                 {cat}
               </button>
             ))}
           </div>
           <div className="flex gap-2">
              <button 
                onClick={() => exportData('json')} 
                className="flex items-center gap-2 px-4 py-2.5 bg-white text-[#2563EB] rounded-2xl border border-blue-100 hover:bg-blue-50 text-[10px] font-black uppercase tracking-widest transition-all"
              >
                <Download size={14} /> Dataset (JSON)
              </button>
              <button 
                onClick={() => exportData('csv')} 
                className="flex items-center gap-2 px-4 py-2.5 bg-[#2563EB] text-white rounded-2xl shadow-lg shadow-blue-500/10 hover:brightness-110 text-[10px] font-black uppercase tracking-widest transition-all"
              >
                <Download size={14} /> ML Export (CSV)
              </button>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* ── Selection & Search Panel ── */}
        <div className="xl:col-span-4 space-y-6">
          <div className="bg-white/80 p-6 rounded-[2rem] border border-blue-500/5 shadow-sm">
             <div className="relative mb-6">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="text" 
                  placeholder={`Search ${activeCategory}...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-4 text-sm font-bold text-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 transition-all placeholder:text-slate-300"
                />
             </div>

             <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                {searchQuery.trim() && (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={generateLesson}
                    disabled={isGenerating}
                    className="w-full flex items-center justify-between p-5 rounded-3xl text-left transition-all bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-100 mb-4"
                  >
                    <div className="flex items-center gap-4">
                       <div className="h-12 w-12 rounded-2xl flex items-center justify-center bg-emerald-200 text-emerald-800">
                          {isGenerating ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-emerald-800"></div> : <Sparkles size={20} />}
                       </div>
                       <div>
                          <p className="text-md font-black tracking-tight text-emerald-900">Generate "{searchQuery}"</p>
                          <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600/80">AI Real-Time Generation</p>
                       </div>
                    </div>
                  </motion.button>
                )}
                {filteredLessons.map((lesson) => (
                  <motion.button
                    key={`${lesson.region}-${lesson.input}`}
                    whileHover={{ scale: 1.02, x: 5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedLesson(lesson)}
                    className={`w-full flex items-center justify-between p-5 rounded-3xl text-left transition-all ${
                      selectedLesson?.input === lesson.input && selectedLesson?.region === lesson.region
                      ? 'bg-[#2563EB] text-white shadow-2xl shadow-blue-500/30' 
                      : 'bg-white text-[#475569] border border-slate-100 hover:bg-blue-50'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                       <div className={`h-12 w-12 rounded-2xl flex items-center justify-center ${
                         selectedLesson?.input === lesson.input ? 'bg-white/20' : 'bg-blue-50 text-[#2563EB]'
                       }`}>
                          {lesson.category === 'Global English' ? <Globe size={20} /> : <MapPin size={20} />}
                       </div>
                       <div>
                          <p className={`text-md font-black tracking-tight ${selectedLesson?.input === lesson.input ? 'text-white' : 'text-[#0F172A]'}`}>{lesson.input}</p>
                          <p className={`text-[10px] font-black uppercase tracking-widest ${selectedLesson?.input === lesson.input ? 'text-white/70' : 'text-[#64748B]'}`}>{lesson.region}</p>
                       </div>
                    </div>
                  </motion.button>
                ))}
             </div>
          </div>
        </div>

        {/* ── Intelligence Display Panel ── */}
        <div className="xl:col-span-8">
          <AnimatePresence mode="wait">
            {selectedLesson ? (
              <motion.div
                key={`${selectedLesson.region}-${selectedLesson.input}`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                {/* ── Word Information Card ── */}
                <div className="bg-white rounded-[3rem] p-10 shadow-2xl shadow-blue-500/5 border border-white relative">
                   <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-10">
                      <div className="space-y-4">
                         <div className="flex items-center gap-3">
                            <span className="px-3 py-1 bg-[#2563EB] text-white text-[9px] font-black uppercase tracking-widest rounded-full">Active Entry</span>
                            <span className="text-[#64748B] font-black text-[10px] uppercase tracking-widest">{selectedLesson.region} Protocol</span>
                         </div>
                         <h1 className="text-6xl font-black text-[#0F172A] tracking-tighter leading-none">{selectedLesson.input}</h1>
                         <div className="flex items-center gap-4">
                            <p className="text-xl font-bold text-[#2563EB]">/{selectedLesson.correct_pronunciation.phonetic}/</p>
                            <div className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                            <p className="text-sm font-black text-slate-400 uppercase tracking-widest">{selectedLesson.correct_pronunciation.syllable_break}</p>
                         </div>
                      </div>

                      {/* 3-Variant TTS Controls */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full lg:w-auto">
                         <button 
                           onClick={() => playTTS(selectedLesson.variants.accented, 'accented')}
                           className="flex flex-col items-center gap-3 p-6 rounded-3xl bg-red-50 hover:bg-red-100 border border-red-100 transition-all text-red-600 shadow-sm"
                         >
                            <AlertCircle size={24} />
                            <p className="text-[10px] font-black uppercase tracking-widest">Accented</p>
                         </button>
                         <button 
                           onClick={() => playTTS(selectedLesson.variants.correct, 'correct')}
                           className="flex flex-col items-center gap-3 p-6 rounded-3xl bg-blue-600 hover:bg-[#1E40AF] transition-all text-white shadow-xl shadow-blue-500/30"
                         >
                            <PlayCircle size={24} />
                            <p className="text-[10px] font-black uppercase tracking-widest">Correct</p>
                         </button>
                         <button 
                           onClick={() => playTTS(selectedLesson.variants.correct, 'slow')}
                           className="flex flex-col items-center gap-3 p-6 rounded-3xl bg-slate-50 hover:bg-slate-100 border border-slate-100 transition-all text-slate-600 shadow-sm"
                         >
                            <Clock size={24} />
                            <p className="text-[10px] font-black uppercase tracking-widest">Slow-Mo</p>
                         </button>
                      </div>
                   </div>
                </div>

                {/* ── Detailed Analysis Grid ── */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                   <div className="md:col-span-5 bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
                      <h3 className="text-sm font-black uppercase tracking-[.2em] text-[#1E3A8A] border-b border-slate-50 pb-4 mb-6">Error Mapping</h3>
                      <div className="space-y-6">
                         <div className="space-y-3">
                            {selectedLesson.native_pronunciation.common_errors.map((error, idx) => (
                              <div key={idx} className="flex items-center gap-3 p-4 bg-red-50 rounded-2xl text-red-700 text-xs font-bold border border-red-100">
                                 <AlertCircle size={14} className="shrink-0" /> {error}
                              </div>
                            ))}
                         </div>
                         <div>
                            <p className="text-[10px] font-black uppercase text-slate-400 mb-2">Psychological Root (MTI)</p>
                            <p className="text-sm text-[#475569] leading-relaxed font-medium bg-slate-50 p-6 rounded-3xl border border-slate-100">
                               {selectedLesson.native_pronunciation.mother_tongue_influence}
                            </p>
                         </div>
                      </div>
                   </div>

                   <div className="md:col-span-7 space-y-6">
                      <div className="bg-[#2563EB] p-8 rounded-[2.5rem] text-white shadow-xl shadow-blue-500/10">
                         <h3 className="text-sm font-black uppercase tracking-[.2em] opacity-60 border-b border-white/10 pb-4 mb-6">Correction Matrix</h3>
                         <div className="grid grid-cols-2 gap-4 mb-6">
                            <div className="p-5 bg-white/10 rounded-2xl">
                               <p className="text-[9px] font-black uppercase tracking-widest opacity-60 mb-1">Stress Geometry</p>
                               <p className="text-md font-black">{selectedLesson.correct_pronunciation.stress_pattern}</p>
                            </div>
                            <div className="p-5 bg-white/10 rounded-2xl">
                               <p className="text-[9px] font-black uppercase tracking-widest opacity-60 mb-1">Structure</p>
                               <p className="text-md font-black italic">{selectedLesson.correct_pronunciation.syllable_break}</p>
                            </div>
                         </div>
                         <div className="bg-white rounded-3xl p-6 text-[#1E3A8A] flex items-start gap-4 shadow-2xl">
                            <Sparkles size={20} className="text-[#2563EB] shrink-0 mt-1" />
                            <div>
                               <p className="text-[10px] font-black uppercase text-[#2563EB]/50 mb-1">Coach Insight</p>
                               <p className="text-sm font-bold leading-relaxed">{selectedLesson.correct_pronunciation.tips}</p>
                            </div>
                         </div>
                      </div>

                      {selectedLesson.global_variants && (
                        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
                           <h3 className="text-sm font-black uppercase tracking-[.2em] text-[#1E3A8A] mb-6">Global Standard Variations</h3>
                           <div className="grid grid-cols-3 gap-4">
                              {['uk', 'australia', 'usa'].map(loc => (
                                <div key={loc} className="p-5 rounded-2xl bg-slate-50 hover:bg-blue-50 transition-all group">
                                   <div className="flex justify-between items-center mb-2">
                                      <p className="text-[9px] font-black uppercase text-[#2563EB]">{loc}</p>
                                      <Volume2 size={12} className="opacity-0 group-hover:opacity-100 text-[#2563EB] cursor-pointer" 
                                        onClick={() => playTTS(selectedLesson.global_variants[loc].word, 'correct', loc === 'usa' ? 'en-US' : 'en-GB')} />
                                   </div>
                                   <p className="text-lg font-black text-[#0F172A]">{selectedLesson.global_variants[loc].word}</p>
                                   <p className="text-[9px] font-bold text-slate-400 italic">/{selectedLesson.global_variants[loc].phonetic}/</p>
                                </div>
                              ))}
                           </div>
                        </div>
                      )}
                   </div>
                </div>

                {/* Example Engine Section */}
                {selectedLesson.example_sentences && (
                  <div className="bg-white/60 p-10 rounded-[3rem] border border-blue-500/5 backdrop-blur-md">
                     <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                           <BookOpen size={20} className="text-[#2563EB]" />
                           <h3 className="text-sm font-black uppercase tracking-widest text-[#1E3A8A]">Contextual Application</h3>
                        </div>
                        <div className="px-4 py-1.5 bg-emerald-100 text-emerald-700 text-[9px] font-black uppercase rounded-full">Neural Generation Active</div>
                     </div>
                     <div className="space-y-4">
                        {selectedLesson.example_sentences.map((ex, i) => (
                           <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 group">
                              <div className="flex justify-between items-center mb-4">
                                 <p className="text-xl font-bold text-[#0F172A]">"{ex.sentence}"</p>
                                 <button onClick={() => playTTS(ex.sentence)} className="p-3 text-[#2563EB] hover:bg-blue-50 rounded-xl transition-all">
                                    <Volume2 size={20} />
                                 </button>
                              </div>
                              <div className="flex flex-col md:flex-row gap-4">
                                 <div className="flex-1 p-4 bg-red-50/50 rounded-2xl border border-red-50">
                                    <p className="text-[9px] font-black uppercase text-red-400 mb-1">State Dialect Path</p>
                                    <p className="text-sm font-bold text-red-900/80 italic">"{ex.native_way}"</p>
                                 </div>
                                 <div className="flex-1 p-4 bg-blue-50/50 rounded-2xl border border-blue-50">
                                    <p className="text-[9px] font-black uppercase text-blue-400 mb-1">Standard IQ Path</p>
                                    <p className="text-sm font-bold text-blue-900/80 italic">"{ex.correct_way}"</p>
                                 </div>
                              </div>
                           </div>
                        ))}
                     </div>
                  </div>
                )}
              </motion.div>
            ) : (
              <div className="h-96 flex flex-col items-center justify-center opacity-20">
                 <HelpCircle size={80} className="text-[#2563EB]" />
                 <p className="mt-4 font-black uppercase tracking-widest text-[#1E3A8A]">Select Protocol Entry</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default AccentIQ;
