import React, { useEffect, useState } from 'react';
import { Flame, Trophy, Calendar } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const Dashboard = () => {
    const [stats, setStats] = useState(null);

    useEffect(() => {
        fetch(`${API_BASE}/api/progress`)
            .then(res => res.json())
            .then(data => setStats(data))
            .catch(err => console.error("Failed to load stats", err));
    }, []);

    if (!stats) return <div className="text-[#2563EB] font-bold">Loading stats...</div>;

    const chartData = stats.history.slice().reverse().map((entry, idx) => ({
        name: idx + 1,
        score: entry.score,
        date: new Date(entry.date).toLocaleDateString()
    }));

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {/* Streak Card */}
            <div className="bg-gradient-to-br from-[#2563EB] to-[#1E40AF] rounded-2xl p-5 shadow-xl text-white border-2 border-white/20 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-3 opacity-20">
                    <Flame size={60} className="fill-white stroke-none" />
                </div>
                <div className="flex items-center gap-2 mb-2 relative z-10">
                    <Flame size={20} className="fill-white stroke-none" />
                    <span className="font-black text-base uppercase tracking-wider">Day Streak</span>
                </div>
                <div className="text-4xl font-black relative z-10">{stats.streak}</div>
                <p className="text-white/90 font-bold text-xs mt-1 relative z-10">Unstoppable! 🔥</p>
            </div>

            {/* Total Sessions */}
            <div className="bg-white rounded-2xl p-5 shadow-xl text-[#1E3A8A] border-2 border-[#BFDBFE] flex flex-col justify-between">
                <div className="flex items-center gap-2 mb-2">
                    <Trophy size={20} className="text-[#2563EB]" />
                    <span className="font-black text-base uppercase tracking-wider">Total Practice</span>
                </div>
                <div>
                   <div className="text-4xl font-black text-[#2563EB]">{stats.total_sessions}</div>
                   <p className="text-[#1E40AF] font-bold text-xs mt-1">Sessions Analyzed</p>
                </div>
            </div>

            {/* Stability Index */}
            <div className="bg-white rounded-2xl p-5 shadow-xl border-2 border-[#BFDBFE] flex flex-col justify-center">
                <div className="flex items-center gap-2 mb-2">
                    <span className="font-black text-base text-[#1E3A8A] uppercase tracking-wider">Performance</span>
                </div>
                <div className="h-16 w-full mb-2">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData}>
                            <Line type="monotone" dataKey="score" stroke="#2563EB" strokeWidth={6} dot={false} />
                            <Tooltip contentStyle={{ backgroundColor: '#FFF', border: '1px solid #BFDBFE', borderRadius: '16px' }} itemStyle={{ color: '#2563EB', fontWeight: 'bold' }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
                <p className="text-[#1E40AF] text-xs font-black uppercase tracking-widest">Stability Index</p>
            </div>
        </div>
    );
};

export default Dashboard;
