import React, { useState, useEffect, useMemo } from 'react';
import { Plus, FileText, Search, ChevronDown, ChevronUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import TransactionModal from '../components/TransactionModal';

export function Transactions() {
    const { user, businessData } = useAuth();
    const [transactions, setTransactions] = useState<any[]>([]);

    // UI State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [expandedRow, setExpandedRow] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' }>({ key: 'date', direction: 'desc' });

    const fetchTransactions = async () => {
        if (!user) return;
        try {
            const token = await user.getIdToken();
            const res = await fetch('http://localhost:4578/api/transactions', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) setTransactions(await res.json());
        } catch (err) { console.error("Fetch error", err); }
    };

    useEffect(() => { fetchTransactions(); }, [user]);

    // Listen for global data-refresh events
    useEffect(() => {
        const handler = () => fetchTransactions();
        window.addEventListener('data-refresh', handler);
        return () => window.removeEventListener('data-refresh', handler);
    }, [user]);

    const filteredTransactions = useMemo(() => {
        let result = [...transactions];
        if (searchTerm) {
            result = result.filter(t =>
                t.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                t.id.includes(searchTerm)
            );
        }
        return result.sort((a, b) => {
            const valA = a[sortConfig.key];
            const valB = b[sortConfig.key];
            if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
            if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });
    }, [transactions, searchTerm, sortConfig]);

    return (
        <div className="flex flex-col space-y-8 animate-fade-in pb-12">
            <div className="flex justify-between items-end">
                <div className="flex flex-col">
                    <h1 className="text-3xl font-black text-white tracking-tight glow-text">Recent Bills</h1>
                    <p className="text-slate-500 font-bold mt-1 text-xs uppercase tracking-[0.3em]">Full History / {businessData?.businessName || 'Business Owner'}</p>
                </div>
                <div className="flex space-x-4">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={18} />
                        <input
                            type="text"
                            placeholder="Find records..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-brand-500/50 transition-all font-bold text-xs text-white placeholder-slate-600 w-64"
                        />
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-brand-500 text-dark-300 px-6 py-3 rounded-xl font-black hover:bg-brand-400 transition-all shadow-[0_0_20px_rgba(20,184,166,0.3)] flex items-center text-sm uppercase tracking-wider"
                    >
                        <Plus size={18} className="mr-2" strokeWidth={3} /> New Entry
                    </button>
                </div>
            </div>

            <div className="glass-panel rounded-3xl flex-1 flex flex-col overflow-hidden min-h-[500px]">
                <div className="overflow-auto flex-1">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="text-[10px] font-black text-slate-500 border-b border-white/5 uppercase tracking-[0.2em] bg-white/5">
                                <th className="py-5 pl-8 cursor-pointer hover:text-white transition-colors" onClick={() => setSortConfig({ key: 'date', direction: sortConfig.direction === 'asc' ? 'desc' : 'asc' })}>
                                    Date {sortConfig.key === 'date' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                                </th>
                                <th className="py-5 cursor-pointer hover:text-white transition-colors" onClick={() => setSortConfig({ key: 'customer_name', direction: sortConfig.direction === 'asc' ? 'desc' : 'asc' })}>
                                    Customer {sortConfig.key === 'customer_name' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                                </th>
                                <th className="py-5 text-right">Metrics</th>
                                <th className="py-5 text-right cursor-pointer hover:text-white transition-colors pr-8" onClick={() => setSortConfig({ key: 'finalCost', direction: sortConfig.direction === 'asc' ? 'desc' : 'asc' })}>
                                    Final Cost {sortConfig.key === 'finalCost' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredTransactions.map((t, i) => (
                                <React.Fragment key={t.id}>
                                    <motion.tr
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.02 }}
                                        onClick={() => setExpandedRow(expandedRow === t.id ? null : t.id)}
                                        className="bg-dark-400/50 border border-white/5 rounded-2xl p-5 hover:bg-dark-300 transition-colors cursor-pointer group"
                                    >
                                        <td className="py-5 pl-8">
                                            <div className="flex items-center space-x-3">
                                                <div className="p-1 rounded bg-white/5 text-slate-500 group-hover:text-brand-400 transition-colors">
                                                    {expandedRow === t.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                                </div>
                                                <span className="font-mono text-xs font-bold text-slate-500 group-hover:text-slate-300">
                                                    {new Date(t.date).toLocaleDateString()}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="py-5 font-bold text-white tracking-tight">
                                            <div className="flex items-center">
                                                {t.customer?.name}
                                                {t.type === 'SETTLEMENT' && (
                                                    <span className="ml-3 px-2 py-0.5 bg-rose-500/10 text-rose-500 rounded text-[9px] uppercase tracking-widest border border-rose-500/20">Settlement</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="py-5 text-right font-mono text-[10px] text-slate-500 flex flex-col items-end justify-center">
                                            {t.type === 'SETTLEMENT' ? (
                                                <span className="text-emerald-400 font-bold uppercase tracking-widest">Debt Payment</span>
                                            ) : (
                                                <span>Wt: {t.totalWeight}kg | Comm: {t.commissionPercentage}%</span>
                                            )}
                                        </td>
                                        <td className="py-5 pr-8 text-right">
                                            <span className="font-black text-white text-lg">₹{(t.type === 'SETTLEMENT' ? t.amountPaid : (t.finalCost || t.total_amount || 0))?.toLocaleString()}</span>
                                            {t.dueAmount > 0 && <span className="block text-[8px] text-rose-500 font-bold uppercase tracking-widest mt-1">Due: ₹{t.dueAmount.toLocaleString()}</span>}
                                        </td>
                                    </motion.tr>
                                    <AnimatePresence>
                                        {expandedRow === t.id && (
                                            <tr>
                                                <td colSpan={4} className="bg-dark-300/30 px-8 py-6 border-b border-white/5">
                                                    <motion.div
                                                        initial={{ opacity: 0, height: 0 }}
                                                        animate={{ opacity: 1, height: 'auto' }}
                                                        exit={{ opacity: 0, height: 0 }}
                                                        className="grid grid-cols-2 gap-8"
                                                    >
                                                        <div className="space-y-4">
                                                            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-white/5 pb-2">Purchased Items</h4>
                                                            <div className="space-y-2">
                                                                {t.items?.map((item: any, idx: number) => (
                                                                    <div key={idx} className="flex justify-between items-center text-sm">
                                                                        <div className="flex flex-col">
                                                                            <span className="font-bold text-white">{item.product_name}</span>
                                                                            <span className="text-[10px] text-slate-500">{item.quantity} units @ ₹{item.rate}</span>
                                                                        </div>
                                                                        <span className="font-black text-slate-300">₹{(item.quantity * item.rate - (item.perProductDiscount || 0)).toLocaleString()}</span>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                        <div className="space-y-4">
                                                            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-white/5 pb-2">Bill Summary</h4>
                                                            <div className="space-y-2 text-sm">
                                                                <div className="flex justify-between">
                                                                    <span className="text-slate-500 font-bold">Subtotal</span>
                                                                    <span className="text-white font-bold">₹{t.subtotal?.toLocaleString()}</span>
                                                                </div>
                                                                <div className="flex justify-between text-slate-300">
                                                                    <span className="font-bold">Transport, Labour & Other</span>
                                                                    <span className="font-black">+₹{((t.transportCost || t.transport_cost || 0) + (t.labourCost || t.labour_cost || 0) + (t.otherCost || 0)).toLocaleString()}</span>
                                                                </div>
                                                                <div className="flex justify-between text-rose-500">
                                                                    <span className="font-bold">Global Discount</span>
                                                                    <span className="font-black">-₹{(t.totalDiscount || 0).toLocaleString()}</span>
                                                                </div>
                                                                <div className="flex justify-between text-brand-400">
                                                                    <span className="font-bold">Commission (Middleman Only)</span>
                                                                    <span className="font-black">₹{(t.commissionAmount || 0).toLocaleString()} ({t.commissionPercentage || 0}%)</span>
                                                                </div>
                                                                <div className="flex justify-between border-t border-white/10 pt-2 mt-2">
                                                                    <span className="text-white font-black uppercase text-xs">Final Cost</span>
                                                                    <span className="text-white font-black text-lg">₹{(t.finalCost || t.total_amount || 0).toLocaleString()}</span>
                                                                </div>
                                                                <div className="flex justify-between text-emerald-400">
                                                                    <span className="font-bold">Amount Paid</span>
                                                                    <span className="font-black">₹{(t.amountPaid || t.total_amount || 0).toLocaleString()}</span>
                                                                </div>
                                                                <div className="flex justify-between text-rose-500">
                                                                    <span className="font-bold">Balance Due</span>
                                                                    <span className="font-black">₹{(t.dueAmount || 0).toLocaleString()}</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                </td>
                                            </tr>
                                        )}
                                    </AnimatePresence>
                                </React.Fragment>
                            ))}
                        </tbody>
                    </table>
                    {filteredTransactions.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-20 text-slate-600">
                            <FileText size={64} className="mb-4 opacity-20" />
                            <p className="font-black uppercase tracking-[0.2em] text-xs">No records found</p>
                        </div>
                    )}
                </div>
            </div>

            <TransactionModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={() => {
                    setIsModalOpen(false);
                    fetchTransactions();
                }}
            />
        </div>
    );
}
