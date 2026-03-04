import React, { useState, useEffect } from 'react';
import { Plus, Search, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

export function Customers() {
    const [searchTerm, setSearchTerm] = useState('');

    const { user } = useAuth();
    const [customers, setCustomers] = useState<any[]>([]);

    useEffect(() => {
        const fetchCustomers = async () => {
            if (!user) return;
            try {
                const token = await user.getIdToken();
                const res = await fetch('http://localhost:4578/api/customers', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.ok) {
                    const json = await res.json();
                    setCustomers(json);
                }
            } catch (err) {
                console.error("Customers fetch error", err);
            }
        };
        fetchCustomers();
    }, [user]);

    const filtered = customers.filter(c =>
        c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.phone?.includes(searchTerm)
    );

    return (
        <div className="p-8 h-full flex flex-col animate-fade-in">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-extrabold text-dark-200">Customers</h1>
                    <p className="text-slate-500 font-medium mt-1">Manage client records securely entirely offline.</p>
                </div>
                <button className="bg-brand-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-brand-700 transition flex items-center shadow-lg hover:shadow-brand-500/30">
                    <Plus size={20} className="mr-2" /> Add Customer
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 flex-1 flex flex-col overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center bg-slate-50/50">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search by name, phone, or Aadhaar..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-medium"
                        />
                    </div>
                </div>

                <div className="overflow-auto flex-1 p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {filtered.map((c) => (
                            <motion.div
                                whileHover={{ scale: 1.02 }}
                                key={c.id}
                                className="border border-slate-200 rounded-xl p-5 hover:border-brand-300 hover:shadow-md transition-all cursor-pointer bg-white group"
                            >
                                <div className="flex items-center space-x-4 mb-4">
                                    <div className="w-12 h-12 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center font-bold text-lg group-hover:bg-brand-500 group-hover:text-white transition-colors">
                                        {c.name.charAt(0)}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-dark-100 text-lg">{c.name}</h3>
                                        <p className="text-sm font-medium text-slate-500">{c.phone}</p>
                                    </div>
                                </div>
                                <div className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-100">
                                    <span className="text-sm font-semibold text-slate-600">Balance</span>
                                    <span className={`font-black ${c.balance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                                        ₹{c.balance.toLocaleString()}
                                    </span>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
