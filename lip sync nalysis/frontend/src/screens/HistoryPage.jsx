import React, { useEffect, useState } from 'react';
import { Calendar, Clock, Trophy, ChevronRight, Activity, RefreshCw, TrendingUp } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const HistoryPage = () => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [sortOrder, setSortOrder] = useState('newest'); // newest | oldest | highest

    const fetchHistory = () => {
        setLoading(true);
        setError(null);
        fetch(`${API_BASE}/api/progress`)
            .then(res => {
                if (!res.ok) throw new Error(`Server error: ${res.status}`);
                return res.json();
            })
            .then(data => {
                // Backend stores abbreviated keys: s=score, m=mode, f=feedback, t=timestamp, l=language
                const raw = data.history || [];
                const normalized = raw.map((entry) => ({
                    score: entry.score ?? entry.s ?? 0,
                    mode: entry.mode ?? entry.m ?? 'free',
                    feedback: Array.isArray(entry.feedback)
                        ? entry.feedback
                        : Array.isArray(entry.f)
                        ? entry.f
                        : [entry.feedback ?? entry.f ?? 'Session analyzed successfully'],
                    date: entry.date
                        ? new Date(entry.date)
                        : entry.t
                        ? new Date(entry.t * 1000)   // Unix timestamp (seconds)
                        : new Date(),
                    language: entry.language ?? entry.l ?? 'en-US',
                    transcript: entry.transcript ?? entry.tr ?? '',
                }));
                setHistory(normalized);
                setLoading(false);
            })
            .catch(err => {
                console.error("Failed to load history", err);
                setError("Could not connect to the backend. Make sure the server is running.");
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchHistory();
    }, []);

    const sorted = [...history].sort((a, b) => {
        if (sortOrder === 'newest') return b.date - a.date;
        if (sortOrder === 'oldest') return a.date - b.date;
        if (sortOrder === 'highest') return b.score - a.score;
        return 0;
    });

    const avgScore = history.length
        ? Math.round(history.reduce((sum, e) => sum + e.score, 0) / history.length)
        : 0;

    const getGrade = (score) => {
        if (score >= 90) return { label: 'S', color: '#F59E0B' };
        if (score >= 80) return { label: 'A', color: '#22C55E' };
        if (score >= 65) return { label: 'B', color: '#2563EB' };
        return { label: 'C', color: '#94A3B8' };
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#2563EB]"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="glass p-16 flex flex-col items-center justify-center text-center border-red-200 space-y-4">
                <div className="h-16 w-16 rounded-full bg-red-50 flex items-center justify-center">
                    <Activity size={32} className="text-red-400" />
                </div>
                <h3 className="text-xl font-black text-red-500">Connection Error</h3>
                <p className="text-sm text-[#1D4ED8] max-w-sm">{error}</p>
                <button
                    onClick={fetchHistory}
                    className="flex items-center gap-2 px-5 py-2 rounded-full bg-[#2563EB] text-white text-sm font-bold shadow hover:bg-blue-700 transition"
                >
                    <RefreshCw size={14} /> Retry
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-8 fade-in text-[#1E3A8A]">
            {/* Header */}
            <div className="flex flex-col md:flex-row items-baseline justify-between gap-4">
                <div>
                    <h2 className="text-4xl font-black gradient-text">Practice History</h2>
                    <p className="text-sm font-bold text-[#1D4ED8] mt-1">
                        Review your journey and improvements
                    </p>
                </div>
                <button
                    onClick={fetchHistory}
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/60 border border-blue-100 text-xs font-bold text-[#2563EB] shadow hover:bg-white transition"
                >
                    <RefreshCw size={13} /> Refresh
                </button>
            </div>

            {/* Stats Summary */}
            {history.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="glass p-5 border-white text-center">
                        <div className="text-3xl font-black text-[#2563EB]">{history.length}</div>
                        <div className="text-xs font-black uppercase text-[#1D4ED8] opacity-60 mt-1">Total Sessions</div>
                    </div>
                    <div className="glass p-5 border-white text-center">
                        <div className="text-3xl font-black text-[#2563EB]">{avgScore}%</div>
                        <div className="text-xs font-black uppercase text-[#1D4ED8] opacity-60 mt-1">Avg Precision</div>
                    </div>
                    <div className="glass p-5 border-white text-center col-span-2 md:col-span-1">
                        <div className="text-3xl font-black text-[#2563EB]">
                            {history.filter(e => e.score >= 80).length}
                        </div>
                        <div className="text-xs font-black uppercase text-[#1D4ED8] opacity-60 mt-1">High-Score Sessions</div>
                    </div>
                </div>
            )}

            {history.length === 0 ? (
                <div className="glass p-20 flex flex-col items-center justify-center text-center border-white">
                    <div className="h-20 w-20 rounded-full bg-blue-50 flex items-center justify-center mb-6">
                        <Activity size={40} className="text-[#2563EB] opacity-50" />
                    </div>
                    <h3 className="text-2xl font-black text-[#1E3A8A]">No History Yet</h3>
                    <p className="text-[#1D4ED8] font-bold max-w-sm mt-2">
                        Start your first practice session to see your progress tracked here!
                    </p>
                </div>
            ) : (
                <>
                    {/* Sort Controls */}
                    <div className="flex gap-2 flex-wrap">
                        {[
                            { value: 'newest', label: '📅 Newest' },
                            { value: 'oldest', label: '🕰 Oldest' },
                            { value: 'highest', label: '🏆 Highest Score' },
                        ].map(opt => (
                            <button
                                key={opt.value}
                                onClick={() => setSortOrder(opt.value)}
                                className={`px-4 py-1.5 rounded-full text-xs font-black uppercase border transition ${
                                    sortOrder === opt.value
                                        ? 'bg-[#2563EB] text-white border-[#2563EB] shadow'
                                        : 'bg-white/50 text-[#1D4ED8] border-blue-100 hover:bg-white'
                                }`}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>

                    <div className="grid gap-4">
                        {sorted.map((entry, index) => {
                            const grade = getGrade(entry.score);
                            return (
                                <div
                                    key={index}
                                    className="glass p-6 border-white shadow-xl hover:shadow-2xl transition-all group flex flex-col md:flex-row items-center gap-6"
                                >
                                    {/* Date Circle */}
                                    <div className="flex flex-col items-center justify-center h-20 w-20 rounded-3xl bg-white shadow-lg border border-blue-50 shrink-0">
                                        <span className="text-xs font-black text-[#2563EB] uppercase">
                                            {entry.date.toLocaleString('default', { month: 'short' })}
                                        </span>
                                        <span className="text-2xl font-black text-[#1E3A8A]">
                                            {entry.date.getDate()}
                                        </span>
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 space-y-2 text-center md:text-left">
                                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                                            <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                                                entry.mode === 'challenge'
                                                    ? 'bg-indigo-50 text-indigo-600 border-indigo-100'
                                                    : 'bg-blue-50 text-blue-600 border-blue-100'
                                            }`}>
                                                {entry.mode} Mode
                                            </span>
                                            <div className="flex items-center gap-2 text-xs font-bold text-[#1D4ED8] opacity-60">
                                                <Clock size={14} />
                                                {entry.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                            {entry.language && entry.language !== 'en-US' && (
                                                <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase bg-purple-50 text-purple-600 border border-purple-100">
                                                    {entry.language}
                                                </span>
                                            )}
                                        </div>

                                            {entry.transcript && (
                                                <div className="bg-blue-50/50 rounded-xl p-3 border border-blue-50/50 my-2">
                                                    <p className="text-xs font-black uppercase text-[#2563EB] opacity-60 mb-1 tracking-widest">Speech Recorded</p>
                                                    <p className="text-sm font-black text-[#1E3A8A] leading-relaxed italic">"{entry.transcript}"</p>
                                                </div>
                                            )}

                                            <div className="flex flex-col gap-1">
                                                {entry.feedback && entry.feedback.length > 0 ? (
                                                    entry.feedback.slice(0, 3).map((tip, i) => (
                                                        <p key={i} className="text-sm font-bold text-[#1E3A8A] leading-snug">
                                                            <ChevronRight size={14} className="inline mr-1 text-[#2563EB]" />
                                                            {tip}
                                                        </p>
                                                    ))
                                                ) : (
                                                    <p className="text-sm italic text-[#1D4ED8] opacity-60">Session analyzed successfully</p>
                                                )}
                                            </div>
                                    </div>

                                    {/* Score + Grade */}
                                    <div className="flex flex-col items-center gap-1 min-w-[100px]">
                                        <div
                                            className="text-lg font-black px-3 py-1 rounded-full mb-1"
                                            style={{ background: grade.color + '20', color: grade.color }}
                                        >
                                            Grade {grade.label}
                                        </div>
                                        <div className="text-3xl font-black text-[#2563EB]">{entry.score}%</div>
                                        <div className="w-16 h-1.5 bg-blue-100 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-[#2563EB]"
                                                style={{ width: `${entry.score}%` }}
                                            />
                                        </div>
                                        <span className="text-[10px] font-black uppercase text-[#1D4ED8] opacity-50">Precision</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </>
            )}
        </div>
    );
};

export default HistoryPage;
