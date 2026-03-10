import React, { useState, useEffect } from 'react';
import { Plus, Search, Users, Edit2, Trash2, Phone, CreditCard, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Modal } from '../components/Modal';
import FullScreenModal from '../components/FullScreenModal';
import { CustomerProfile } from './CustomerProfile';

export function Customers() {
    const [searchTerm, setSearchTerm] = useState('');
    const { user, businessData } = useAuth();
    const [customers, setCustomers] = useState<any[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
    const [editingCustomer, setEditingCustomer] = useState<any | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        alternatePhone: '',
        aadhaar: '',
        address: '',
        notes: '',
        balance: 0
    });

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

    useEffect(() => {
        fetchCustomers();
    }, [user]);

    const handleOpenModal = (customer?: any) => {
        if (customer) {
            setEditingCustomer(customer);
            setFormData({
                name: customer.name || '',
                phone: customer.phone || '',
                alternatePhone: customer.alternatePhone || '',
                aadhaar: customer.aadhaar || '',
                address: customer.address || '',
                notes: customer.notes || '',
                balance: customer.balance || 0
            });
        } else {
            setEditingCustomer(null);
            setFormData({ name: '', phone: '', alternatePhone: '', aadhaar: '', address: '', notes: '', balance: 0 });
        }
        setIsModalOpen(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;
        try {
            const token = await user.getIdToken();
            const url = editingCustomer
                ? `http://localhost:4578/api/customers/${editingCustomer.id}`
                : 'http://localhost:4578/api/customers';
            const method = editingCustomer ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                setIsModalOpen(false);
                fetchCustomers();
            }
        } catch (err) {
            console.error("Save customer error", err);
        }
    };

    const handleDelete = async (id: string) => {
        if (!user || !window.confirm("Are you sure you want to delete this customer?")) return;
        try {
            const token = await user.getIdToken();
            const res = await fetch(`http://localhost:4578/api/customers/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) fetchCustomers();
        } catch (err) {
            console.error("Delete customer error", err);
        }
    };

    const filtered = customers.filter(c =>
        c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.phone?.includes(searchTerm)
    );

    if (selectedCustomerId) {
        return <CustomerProfile customerId={selectedCustomerId} onBack={() => setSelectedCustomerId(null)} />;
    }

    return (
        <div className="flex flex-col space-y-8 animate-fade-in pb-12">
            <div className="flex justify-between items-end">
                <div className="flex flex-col">
                    <h1 className="text-3xl font-black text-white tracking-tight glow-text">Customer List</h1>
                    <p className="text-slate-500 font-bold mt-1 text-xs uppercase tracking-[0.3em]">Total records / {businessData?.businessName || 'Business Owner'}</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="bg-brand-500 text-dark-300 px-6 py-3 rounded-xl font-black hover:bg-brand-400 transition-all shadow-[0_0_20px_rgba(20,184,166,0.3)] flex items-center text-sm uppercase tracking-wider"
                >
                    <Plus size={18} className="mr-2" strokeWidth={3} /> Add New Customer
                </button>
            </div>

            <div className="glass-panel rounded-3xl flex-1 flex flex-col overflow-hidden min-h-[500px]">
                <div className="p-6 border-b border-white/5 flex items-center bg-white/5">
                    <div className="relative flex-1 max-w-md group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={20} />
                        <input
                            type="text"
                            placeholder="Search by ID, Name, or Phone..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-dark-300/50 border border-white/10 rounded-2xl focus:outline-none focus:border-brand-500/50 transition-all font-bold text-sm text-white placeholder-slate-600"
                        />
                    </div>
                </div>

                <div className="overflow-auto flex-1 p-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {filtered.map((c, i) => (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.05 }}
                                whileHover={{ y: -5, borderColor: 'rgba(20, 184, 166, 0.3)' }}
                                key={c.id}
                                onClick={() => setSelectedCustomerId(c.id)}
                                className="glass-panel rounded-2xl p-6 border border-white/5 transition-all cursor-pointer bg-white/5 group relative overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 w-20 h-20 bg-brand-500/5 blur-3xl rounded-full"></div>

                                <div className="flex justify-between items-start mb-6">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-14 h-14 rounded-2xl bg-white/5 text-brand-400 flex items-center justify-center font-black text-xl border border-white/10 shadow-inner group-hover:bg-brand-500 group-hover:text-dark-300 transition-all duration-300 uppercase">
                                            {c.name.charAt(0)}
                                        </div>
                                        <div className="flex flex-col overflow-hidden">
                                            <h3 className="font-black text-white text-lg tracking-tight truncate">{c.name}</h3>
                                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{c.phone}</p>
                                        </div>
                                    </div>
                                    <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleOpenModal(c); }}
                                            className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-brand-400 hover:bg-brand-500/10 transition-all"
                                        >
                                            <Edit2 size={14} />
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleDelete(c.id); }}
                                            className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-all"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>

                                <div className="flex justify-between items-center bg-dark-300/50 p-4 rounded-xl border border-white/5 group-hover:border-brand-500/20 transition-all">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-black text-slate-600 uppercase tracking-tighter">Balance</span>
                                        <span className={`text-lg font-black ${c.balance > 0 ? 'text-rose-500' : 'text-brand-400'}`}>
                                            ₹{c.balance.toLocaleString()}
                                        </span>
                                    </div>
                                    <div className={`px-2 py-1 rounded text-[8px] font-black uppercase tracking-tight ${c.balance > 0 ? 'bg-rose-500/10 text-rose-500' : 'bg-brand-500/10 text-brand-400'}`}>
                                        {c.balance > 0 ? 'Due' : 'Paid'}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                    {filtered.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-20 text-slate-600">
                            <Users size={64} className="mb-4 opacity-20" />
                            <p className="font-black uppercase tracking-[0.2em] text-xs">No results found</p>
                        </div>
                    )}
                </div>
            </div>

            <FullScreenModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingCustomer ? 'Edit Customer' : 'Add New Customer'}
            >
                <form onSubmit={handleSave} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Primary Info */}
                        <div className="space-y-4">
                            <h4 className="text-brand-400 font-bold text-xs uppercase tracking-widest mb-2 border-b border-white/10 pb-2">Primary Info</h4>
                            <div className="relative group">
                                <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={18} />
                                <input
                                    required
                                    type="text"
                                    placeholder="Full Name"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full pl-12 pr-4 py-4 bg-dark-300/50 border border-white/10 rounded-2xl focus:outline-none focus:border-brand-500/50 transition-all font-bold text-sm text-white placeholder-slate-600"
                                />
                            </div>
                            <div className="relative group">
                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={18} />
                                <input
                                    required
                                    type="text"
                                    placeholder="Primary Phone Number"
                                    value={formData.phone}
                                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                    className="w-full pl-12 pr-4 py-4 bg-dark-300/50 border border-white/10 rounded-2xl focus:outline-none focus:border-brand-500/50 transition-all font-bold text-sm text-white placeholder-slate-600"
                                />
                            </div>
                            <div className="relative group">
                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={18} />
                                <input
                                    type="text"
                                    placeholder="Alternate Phone (Optional)"
                                    value={formData.alternatePhone}
                                    onChange={e => setFormData({ ...formData, alternatePhone: e.target.value })}
                                    className="w-full pl-12 pr-4 py-4 bg-dark-300/50 border border-white/10 rounded-2xl focus:outline-none focus:border-brand-500/50 transition-all font-bold text-sm text-white placeholder-slate-600"
                                />
                            </div>
                            <div className="relative group">
                                <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={18} />
                                <input
                                    type="text"
                                    placeholder="Aadhaar Number (Optional)"
                                    value={formData.aadhaar}
                                    onChange={e => setFormData({ ...formData, aadhaar: e.target.value })}
                                    className="w-full pl-12 pr-4 py-4 bg-dark-300/50 border border-white/10 rounded-2xl focus:outline-none focus:border-brand-500/50 transition-all font-bold text-sm text-white placeholder-slate-600"
                                />
                            </div>
                        </div>

                        {/* Additional Info */}
                        <div className="space-y-4">
                            <h4 className="text-brand-400 font-bold text-xs uppercase tracking-widest mb-2 border-b border-white/10 pb-2">Additional Info</h4>
                            <div className="relative group">
                                <MapPin className="absolute left-4 top-4 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={18} />
                                <textarea
                                    placeholder="Full Address"
                                    value={formData.address}
                                    rows={3}
                                    onChange={e => setFormData({ ...formData, address: e.target.value })}
                                    className="w-full pl-12 pr-4 py-4 bg-dark-300/50 border border-white/10 rounded-2xl focus:outline-none focus:border-brand-500/50 transition-all font-bold text-sm text-white placeholder-slate-600 resize-none"
                                />
                            </div>
                            <div className="relative group">
                                <MapPin className="absolute left-4 top-4 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={18} opacity={0} />
                                <textarea
                                    placeholder="Any other notes..."
                                    value={formData.notes}
                                    rows={3}
                                    onChange={e => setFormData({ ...formData, notes: e.target.value })}
                                    className="w-full pl-12 pr-4 py-4 bg-dark-300/50 border border-white/10 rounded-2xl focus:outline-none focus:border-brand-500/50 transition-all font-bold text-sm text-white placeholder-slate-600 resize-none"
                                />
                            </div>
                            {!editingCustomer && (
                                <div className="relative group">
                                    <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={18} />
                                    <input
                                        type="number"
                                        placeholder="Previous Due Amount (Opening Balance)"
                                        value={formData.balance}
                                        onChange={e => setFormData({ ...formData, balance: parseFloat(e.target.value) || 0 })}
                                        className="w-full pl-12 pr-4 py-4 bg-dark-300/50 border border-white/10 rounded-2xl focus:outline-none focus:border-brand-500/50 transition-all font-bold text-sm text-white placeholder-slate-600"
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex space-x-4 pt-4">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="flex-1 px-6 py-4 rounded-2xl font-black text-slate-400 hover:text-white hover:bg-white/5 transition-all uppercase text-xs tracking-widest border border-white/5"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="flex-[2] bg-brand-500 text-dark-300 px-6 py-4 rounded-2xl font-black hover:bg-brand-400 transition-all shadow-[0_0_30px_rgba(20,184,166,0.3)] uppercase text-[10px] tracking-widest"
                        >
                            {editingCustomer ? 'Save Changes' : 'Confirm Registration'}
                        </button>
                    </div>
                </form>
            </FullScreenModal>
        </div>
    );
}

const IndianRupee = ({ size, className }: { size: number, className: string }) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
    >
        <path d="M6 3h12M6 8h12M6 13h12M6 13c3 0 6-3 6-6M9 21l3-8" />
    </svg>
);
