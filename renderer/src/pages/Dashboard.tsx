import React, { useEffect, useState } from 'react';
import { IndianRupee, TrendingUp, Users } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

export function Dashboard() {
    const { user, businessData } = useAuth();
    const [data, setData] = useState({ totalSales: 0, totalDebt: 0, topDebtors: [], monthlyRevenue: [] });

    useEffect(() => {
        const fetchDashboard = async () => {
            if (!user) return;
            try {
                const token = await user.getIdToken();
                const res = await fetch('http://localhost:4578/api/dashboard', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.ok) {
                    const json = await res.json();
                    setData(json);
                }
            } catch (err) {
                console.error("Dashboard fetch error", err);
            }
        };
        fetchDashboard();
    }, [user]);

    const stats = [
        { label: 'Total Sales', value: `₹${data.totalSales.toLocaleString()}`, icon: TrendingUp, color: 'text-brand-400', glow: 'shadow-brand-500/20' },
        { label: 'Money to Collect', value: `₹${data.totalDebt.toLocaleString()}`, icon: IndianRupee, color: 'text-rose-500', glow: 'shadow-rose-500/20' },
        { label: 'Total Customers', value: data.topDebtors.length.toString(), icon: Users, color: 'text-blue-400', glow: 'shadow-blue-500/20' },
    ];

    return (
        <div className="space-y-6 animate-fade-in pb-6">
            <header className="flex flex-col">
                <h1 className="text-3xl font-black text-white tracking-tighter uppercase glow-text">Business Summary</h1>
                <p className="text-slate-500 font-bold mt-1 text-[10px] uppercase tracking-[0.4em]">
                    Real-time Activity / {businessData?.businessName || 'Business Owner'}
                </p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {stats.map((stat, i) => (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        key={stat.label}
                        className="glass-panel p-6 rounded-3xl border border-white/5 relative overflow-hidden group hover:border-white/10 transition-all shadow-2xl"
                    >
                        <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-white/5 to-transparent blur-3xl rounded-full -mr-16 -mt-16`}></div>
                        <div className="flex justify-between items-start relative z-10">
                            <div className="space-y-2">
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{stat.label}</p>
                                <h3 className={`text-3xl font-black tracking-tighter ${stat.color} glow-text`}>{stat.value}</h3>
                            </div>
                            <div className={`p-3 rounded-2xl bg-white/5 border border-white/10 ${stat.color} shadow-lg ${stat.glow}`}>
                                <stat.icon size={20} strokeWidth={2.5} />
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="glass-panel p-6 rounded-3xl border border-white/5 shadow-2xl overflow-hidden relative"
                >
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-xl font-black text-white tracking-tight uppercase">Revenue Chart</h3>
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Cash Inflow Analytics</p>
                        </div>
                        <div className="px-4 py-2 bg-brand-500/10 border border-brand-500/20 rounded-xl">
                            <span className="text-[10px] font-black text-brand-400 uppercase tracking-widest animate-pulse">Live</span>
                        </div>
                    </div>
                    <div className="h-[220px] w-full mt-2">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data.monthlyRevenue}>
                                <defs>
                                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="name" stroke="#475569" fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} />
                                <YAxis stroke="#475569" fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} />
                                <Tooltip
                                    contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', fontWeight: 'bold' }}
                                    itemStyle={{ color: '#14b8a6' }}
                                />
                                <Area type="monotone" dataKey="revenue" stroke="#14b8a6" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="glass-panel p-6 rounded-3xl border border-white/5 shadow-2xl relative overflow-hidden"
                >
                    <h3 className="text-xl font-black text-white tracking-tight mb-6 uppercase">Direct Action</h3>
                    <div className="space-y-3">
                        {data.topDebtors.length > 0 ? data.topDebtors.slice(0, 3).map((debtor: any, i) => (
                            <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:border-white/10 transition-all cursor-pointer group">
                                <div className="flex items-center space-x-3">
                                    <div className="w-10 h-10 rounded-xl bg-dark-300 flex items-center justify-center font-black text-brand-400 border border-white/5 group-hover:bg-brand-500 group-hover:text-dark-300 transition-all">
                                        {debtor.name.charAt(0)}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="font-bold text-white text-xs">{debtor.name}</span>
                                        <span className="text-[8px] font-black text-slate-500 uppercase tracking-tighter">High Balance</span>
                                    </div>
                                </div>
                                <span className="font-black text-rose-500 text-base">₹{debtor.total_debt.toLocaleString()}</span>
                            </div>
                        )) : (
                            <div className="h-[300px] flex flex-col items-center justify-center text-slate-600 opacity-40">
                                <TrendingUp size={48} className="mb-4" />
                                <p className="font-black uppercase tracking-[0.2em] text-[10px]">Zero Market Exposure</p>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
