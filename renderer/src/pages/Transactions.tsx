import React, { useState, useEffect } from 'react';
import { Plus, Filter } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Transactions() {
    const { user } = useAuth();
    const [transactions, setTransactions] = useState<any[]>([]);

    useEffect(() => {
        const fetchTransactions = async () => {
            if (!user) return;
            try {
                const token = await user.getIdToken();
                const res = await fetch('http://localhost:4578/api/transactions', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.ok) {
                    const json = await res.json();
                    setTransactions(json);
                }
            } catch (err) {
                console.error("Transactions fetch error", err);
            }
        };
        fetchTransactions();
    }, [user]);

    return (
        <div className="p-8 h-full flex flex-col animate-fade-in">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-extrabold text-dark-200">Transactions</h1>
                    <p className="text-slate-500 font-medium mt-1">Invoice generation and ledgers.</p>
                </div>
                <div className="flex space-x-3">
                    <button className="bg-white border border-slate-200 text-slate-700 px-4 py-2.5 rounded-xl font-bold hover:bg-slate-50 transition flex items-center shadow-sm">
                        <Filter size={18} className="mr-2" /> Filter
                    </button>
                    <button className="bg-brand-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-brand-700 transition flex items-center shadow-lg hover:shadow-brand-500/30">
                        <Plus size={20} className="mr-2" /> New Transaction
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 flex-1 flex flex-col overflow-hidden">
                <div className="overflow-auto flex-1">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="text-xs font-bold text-slate-400 border-b border-slate-200 uppercase tracking-wider bg-slate-50/50">
                                <th className="py-4 pl-6">Date</th>
                                <th className="py-4">Customer</th>
                                <th className="py-4 text-right">Invoice Total</th>
                                <th className="py-4 text-right pr-6">Credited to Balance</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.map((t) => (
                                <tr key={t.id} className="border-b border-slate-100 hover:bg-brand-50/30 transition-colors cursor-pointer">
                                    <td className="py-4 pl-6 font-medium text-slate-500">{new Date(t.date).toLocaleDateString()}</td>
                                    <td className="py-4 font-bold text-dark-100">{t.customer}</td>
                                    <td className="py-4 text-right font-black text-dark-200">₹{t.amount.toLocaleString()}</td>
                                    <td className="py-4 pr-6 text-right font-bold text-rose-600">₹{t.balance_added.toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
