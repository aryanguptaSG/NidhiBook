import React, { useEffect, useState } from 'react';
import { IndianRupee, TrendingUp, Users } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useAuth } from '../context/AuthContext';

export function Dashboard() {
    const { user } = useAuth();
    const [data, setData] = useState({ totalSales: 0, totalDebt: 0, topDebtors: [], monthlyRevenue: [] });

    useEffect(() => {
        const fetchDashboard = async () => {
            if (!user) return;
            try {
                const token = await user.getIdToken();
                const res = await fetch('http://localhost:4578/api/transactions/summary', {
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

    return (
        <div className="p-8 space-y-6 h-full overflow-y-auto animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4 hover:shadow-md transition-shadow">
                    <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
                        <TrendingUp size={28} strokeWidth={2.5} />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Total Sales</p>
                        <h3 className="text-3xl font-black text-dark-200">₹{(data.totalSales || 0).toLocaleString()}</h3>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4 hover:shadow-md transition-shadow">
                    <div className="w-14 h-14 bg-rose-100 text-rose-600 rounded-xl flex items-center justify-center">
                        <IndianRupee size={28} strokeWidth={2.5} />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Market Debt</p>
                        <h3 className="text-3xl font-black text-dark-200">₹{(data.totalDebt || 0).toLocaleString()}</h3>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4 hover:shadow-md transition-shadow">
                    <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
                        <Users size={28} strokeWidth={2.5} />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Top Debtors</p>
                        <h3 className="text-3xl font-black text-dark-200">{data.topDebtors.length} Flagged</h3>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <h3 className="text-xl font-bold text-dark-100 mb-6 flex items-center">
                        <span className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center mr-3">
                            <Users size={18} />
                        </span>
                        High Priority Collections
                    </h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="text-sm font-bold text-slate-400 border-b-2 border-slate-100 uppercase tracking-wider">
                                    <th className="pb-4 pl-4">Customer Name</th>
                                    <th className="pb-4 text-right pr-4">Outstanding Balance</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.topDebtors.map((d: any) => (
                                    <tr key={d.id} className="border-b last:border-0 border-slate-50 hover:bg-slate-50 transition-colors group">
                                        <td className="py-5 pl-4 font-semibold text-dark-100">{d.name}</td>
                                        <td className="py-5 pr-4 text-right font-black text-rose-600 group-hover:text-rose-700">₹{d.balance.toLocaleString()}</td>
                                    </tr>
                                ))}
                                {data.topDebtors.length === 0 && (
                                    <tr><td colSpan={2} className="py-5 text-center text-slate-500">No active debts found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <h3 className="text-xl font-bold text-dark-100 mb-6">Monthly Revenue</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data.monthlyRevenue} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value}`} />
                                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                <Area type="monotone" dataKey="total" stroke="#10b981" fillOpacity={1} fill="url(#colorTotal)" strokeWidth={3} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}
