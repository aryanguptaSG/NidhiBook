import React, { useEffect, useState } from 'react';
import { IndianRupee, TrendingUp, Users, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { CustomerProfile } from './CustomerProfile';
import TransactionModal from '../components/TransactionModal';

export function Dashboard() {
    const { user, businessData } = useAuth();
    const [data, setData] = useState({ totalSales: 0, totalPaid: 0, totalDebt: 0, topDebtors: [], topPurchasers: [] });
    const [selectedCustomer, setSelectedCustomer] = useState<string | null>(null);
    const [showTransactionModal, setShowTransactionModal] = useState(false);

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

    useEffect(() => {
        fetchDashboard();
    }, [user]);

    // Listen for global data-refresh events (fired after any transaction save)
    useEffect(() => {
        const handler = () => fetchDashboard();
        window.addEventListener('data-refresh', handler);
        return () => window.removeEventListener('data-refresh', handler);
    }, [user]);

    const stats = [
        { label: 'Total Sales', value: `₹${data.totalSales.toLocaleString()}`, icon: TrendingUp, color: 'text-brand-400', glow: 'shadow-brand-500/20' },
        { label: 'Total Paid', value: `₹${data.totalPaid.toLocaleString()}`, icon: IndianRupee, color: 'text-blue-400', glow: 'shadow-blue-500/20' },
        { label: 'Total Due (Debt)', value: `₹${data.totalDebt.toLocaleString()}`, icon: Users, color: 'text-rose-500', glow: 'shadow-rose-500/20' },
    ];

    if (selectedCustomer) {
        return <CustomerProfile customerId={selectedCustomer} onBack={() => setSelectedCustomer(null)} />;
    }

    return (
        <div className="space-y-6 animate-fade-in pb-6">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-col">
                    <h1 className="text-3xl font-black text-white tracking-tighter uppercase glow-text">Business Summary</h1>
                    <p className="text-slate-500 font-bold mt-1 text-[10px] uppercase tracking-[0.4em]">
                        Real-time Activity / {businessData?.businessName || 'Business Owner'}
                    </p>
                </div>
                <button
                    onClick={() => setShowTransactionModal(true)}
                    className="flex items-center space-x-2 bg-brand-500 hover:bg-brand-400 text-dark-300 font-black px-6 py-3 rounded-2xl transition-all shadow-[0_0_20px_rgba(20,184,166,0.2)] hover:shadow-[0_0_30px_rgba(20,184,166,0.4)]"
                >
                    <Plus size={20} strokeWidth={3} />
                    <span>RECORD TRANSACTION</span>
                </button>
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
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="glass-panel p-6 rounded-3xl border border-white/5 shadow-2xl relative overflow-hidden"
                >
                    <h3 className="text-xl font-black text-white tracking-tight mb-4 uppercase flex items-center">
                        Top Debtors <span className="ml-3 px-2 py-1 bg-rose-500/10 text-rose-500 rounded text-[10px] tracking-widest">Alert</span>
                    </h3>
                    <div className="space-y-3">
                        {data.topDebtors.length > 0 ? data.topDebtors.slice(0, 3).map((debtor: any, i) => (
                            <div key={i} onClick={() => setSelectedCustomer(debtor.id)} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:border-white/10 transition-all cursor-pointer group">
                                <div className="flex items-center space-x-3">
                                    <div className="w-10 h-10 rounded-xl bg-dark-300 flex items-center justify-center font-black text-rose-500 border border-white/5 transition-all">
                                        {debtor.name.charAt(0)}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="font-bold text-white text-xs">{debtor.name}</span>
                                        <span className="text-[8px] font-black text-slate-500 uppercase tracking-tighter">Due Amount</span>
                                    </div>
                                </div>
                                <span className="font-black text-rose-500 text-base">₹{debtor.total_debt.toLocaleString()}</span>
                            </div>
                        )) : (
                            <div className="p-8 flex flex-col items-center justify-center text-slate-600 opacity-40">
                                <p className="font-black uppercase tracking-[0.2em] text-[10px]">No Pending Dues</p>
                            </div>
                        )}
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="glass-panel p-6 rounded-3xl border border-white/5 shadow-2xl relative overflow-hidden"
                >
                    <h3 className="text-xl font-black text-white tracking-tight mb-4 uppercase flex items-center">
                        Top Purchasers <span className="ml-3 px-2 py-1 bg-brand-500/10 text-brand-400 rounded text-[10px] tracking-widest">Valuable</span>
                    </h3>
                    <div className="space-y-3">
                        {data.topPurchasers.length > 0 ? data.topPurchasers.slice(0, 3).map((purchaser: any, i) => (
                            <div key={i} onClick={() => setSelectedCustomer(purchaser.id)} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:border-white/10 transition-all cursor-pointer group">
                                <div className="flex items-center space-x-3">
                                    <div className="w-10 h-10 rounded-xl bg-dark-300 flex items-center justify-center font-black text-brand-400 border border-white/5 transition-all">
                                        {purchaser.name.charAt(0)}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="font-bold text-white text-xs">{purchaser.name}</span>
                                        <span className="text-[8px] font-black text-slate-500 uppercase tracking-tighter">Total Spent</span>
                                    </div>
                                </div>
                                <span className="font-black text-brand-400 text-base">₹{(purchaser.totalPurchased || 0).toLocaleString()}</span>
                            </div>
                        )) : (
                            <div className="p-8 flex flex-col items-center justify-center text-slate-600 opacity-40">
                                <p className="font-black uppercase tracking-[0.2em] text-[10px]">No Sales Yet</p>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>

            <TransactionModal
                isOpen={showTransactionModal}
                onClose={() => setShowTransactionModal(false)}
                onSuccess={() => setShowTransactionModal(false)}
            />
        </div>
    );
}
