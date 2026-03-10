import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, User, Phone, MapPin, CreditCard, FileText, ShoppingBag, Banknote, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
import TransactionModal from '../components/TransactionModal';

interface CustomerProfileProps {
    customerId: string;
    onBack: () => void;
}

export function CustomerProfile({ customerId, onBack }: CustomerProfileProps) {
    const { user } = useAuth();
    const [customer, setCustomer] = useState<any>(null);
    const [transactions, setTransactions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showSettleModal, setShowSettleModal] = useState(false);

    const fetchProfile = async () => {
        if (!user) return;
        try {
            const token = await user.getIdToken();
            // Fetch customer details
            const custRes = await fetch(`http://localhost:4578/api/customers`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (custRes.ok) {
                const customers = await custRes.json();
                const found = customers.find((c: any) => c.id === customerId);
                if (found) setCustomer(found);
            }

            // Fetch transactions for this customer
            const txRes = await fetch(`http://localhost:4578/api/transactions`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (txRes.ok) {
                const allTx = await txRes.json();
                const myTx = allTx.filter((t: any) => t.customerId === customerId);
                setTransactions(myTx);
            }
        } catch (err) {
            console.error("Profile fetch error", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, [customerId, user]);

    // Listen for global data-refresh events
    useEffect(() => {
        const handler = () => fetchProfile();
        window.addEventListener('data-refresh', handler);
        return () => window.removeEventListener('data-refresh', handler);
    }, [customerId, user]);

    if (loading) {
        return <div className="p-10 text-white font-bold text-xl">Loading profile...</div>;
    }

    if (!customer) {
        return <div className="p-10 text-rose-500 font-bold text-xl">Customer not found</div>;
    }

    const totalSale = transactions
        .filter(tx => tx.type !== 'SETTLEMENT')
        .reduce((acc, tx) => acc + (tx.finalCost || tx.totalAmount || 0), 0);
    const debt = customer.balance || 0;

    return (
        <div className="flex flex-col space-y-6 animate-fade-in pb-12 w-full h-full">
            {/* Header */}
            <div className="flex items-center space-x-4 mb-4">
                <button
                    onClick={onBack}
                    className="p-3 bg-dark-400 rounded-full border border-white/10 hover:bg-white/10 transition-colors text-white"
                >
                    <ArrowLeft size={24} />
                </button>
                <div className="flex flex-col">
                    <h1 className="text-3xl font-black text-white tracking-tight glow-text">{customer.name}'s Profile</h1>
                    <p className="text-brand-400 font-bold mt-1 text-sm uppercase tracking-widest">Customer Details & History</p>
                </div>
            </div>

            {/* Profile Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-panel p-6 rounded-3xl border border-white/10 flex items-center space-x-6">
                    <div className="w-16 h-16 rounded-full bg-brand-500/10 text-brand-400 flex items-center justify-center font-black text-3xl">
                        {customer.name.charAt(0)}
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-white">{customer.name}</h2>
                        <p className="text-slate-400 font-bold text-sm tracking-wider uppercase">Member since {new Date(customer.created_at).getFullYear()}</p>
                    </div>
                </div>

                <div className="glass-panel p-6 rounded-3xl border border-white/10 flex flex-col justify-center">
                    <span className="text-slate-500 font-black text-[10px] uppercase tracking-[0.2em] mb-1">Total Purchased</span>
                    <span className="text-3xl font-black text-brand-400">₹{totalSale.toLocaleString()}</span>
                </div>

                <div className="glass-panel p-6 rounded-3xl border border-rose-500/20 bg-rose-500/5 flex flex-col justify-center relative group">
                    <span className="text-rose-500/70 font-black text-[10px] uppercase tracking-[0.2em] mb-1">Current Due Amount (Debt)</span>
                    <span className="text-3xl font-black text-rose-500">₹{debt.toLocaleString()}</span>

                    {debt > 0 && (
                        <button
                            onClick={() => setShowSettleModal(true)}
                            className="absolute right-6 top-1/2 -translate-y-1/2 flex items-center bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white font-black px-4 py-2 rounded-xl transition-all border border-rose-500/20 hover:shadow-[0_0_20px_rgba(244,63,94,0.4)] text-[10px] uppercase tracking-widest"
                        >
                            Settle Balance
                        </button>
                    )}
                </div>
            </div>

            {/* Main Content Split */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-4">

                {/* Left Col: Customer Info */}
                <div className="col-span-1 space-y-6">
                    <div className="glass-panel p-6 rounded-3xl border border-white/10">
                        <h3 className="text-lg font-black text-white mb-6 uppercase tracking-wider flex items-center">
                            <User className="mr-3 text-brand-400" size={20} /> Contact Details
                        </h3>

                        <div className="space-y-5">
                            <div>
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Primary Phone</span>
                                <div className="flex items-center text-white font-bold text-lg">
                                    <Phone size={16} className="text-slate-400 mr-2" /> {customer.phone || 'N/A'}
                                </div>
                            </div>

                            <div>
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Alternate Phone</span>
                                <div className="flex items-center text-white font-bold text-lg">
                                    <Phone size={16} className="text-slate-400 mr-2" /> {customer.alternatePhone || 'N/A'}
                                </div>
                            </div>

                            <div>
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Aadhaar Number</span>
                                <div className="flex items-center text-white font-bold">
                                    <CreditCard size={16} className="text-slate-400 mr-2" /> {customer.aadhaar || 'N/A'}
                                </div>
                            </div>

                            <div>
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Address</span>
                                <div className="flex items-start text-white font-bold">
                                    <MapPin size={16} className="text-slate-400 mr-2 mt-1" /> {customer.address || 'N/A'}
                                </div>
                            </div>

                            <div>
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Additional Notes</span>
                                <div className="flex items-start text-white font-bold bg-dark-400 p-3 rounded-xl border border-white/5">
                                    <FileText size={16} className="text-slate-400 mr-2 mt-1" />
                                    <span className="text-sm">{customer.notes || 'No extra notes.'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Col: Transaction History */}
                <div className="col-span-1 lg:col-span-2 space-y-6">
                    <div className="glass-panel p-6 rounded-3xl border border-white/10 h-full">
                        <h3 className="text-lg font-black text-white mb-6 uppercase tracking-wider flex items-center">
                            <ShoppingBag className="mr-3 text-brand-400" size={20} /> Purchase Details
                        </h3>

                        {transactions.length === 0 ? (
                            <div className="flex flex-col items-center justify-center p-12 text-slate-500">
                                <Banknote size={48} className="mb-4 opacity-20" />
                                <p className="uppercase tracking-widest font-black text-xs">No bills generated yet</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {transactions.map((tx, idx) => (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        key={tx.id}
                                        className={`border rounded-2xl p-5 transition-colors ${tx.type === 'SETTLEMENT'
                                                ? 'bg-emerald-500/5 border-emerald-500/20 hover:border-emerald-500/40'
                                                : 'bg-dark-400/50 border-white/5 hover:bg-dark-300'
                                            }`}
                                    >
                                        {/* Header: Date + Type Badge + Amount */}
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex items-center text-sm font-bold text-slate-300">
                                                    <Calendar size={14} className="mr-2 text-brand-400" />
                                                    {new Date(tx.date).toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                                {tx.type === 'SETTLEMENT' ? (
                                                    <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 rounded-lg text-[9px] font-black uppercase tracking-widest border border-emerald-500/20">
                                                        Settlement
                                                    </span>
                                                ) : (
                                                    <span className="px-2.5 py-1 bg-brand-500/10 text-brand-400 rounded-lg text-[9px] font-black uppercase tracking-widest border border-brand-500/20">
                                                        Sale
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-right">
                                                {tx.type === 'SETTLEMENT' ? (
                                                    <>
                                                        <div className="text-xl font-black text-emerald-400">₹{(tx.amountPaid || 0).toLocaleString()}</div>
                                                        <div className="text-[10px] font-black text-emerald-400/70 uppercase tracking-widest mt-1">Debt Paid</div>
                                                    </>
                                                ) : (
                                                    <>
                                                        <div className="text-xl font-black text-white">₹{(tx.finalCost || tx.totalAmount || 0).toLocaleString()}</div>
                                                        {(tx.dueAmount || 0) > 0 ? (
                                                            <div className="text-xs font-black text-rose-500 bg-rose-500/10 px-2 py-0.5 rounded uppercase mt-1 inline-block">Due: ₹{tx.dueAmount.toLocaleString()}</div>
                                                        ) : (
                                                            <div className="text-xs font-black text-brand-400 bg-brand-400/10 px-2 py-0.5 rounded uppercase mt-1 inline-block">Fully Paid</div>
                                                        )}
                                                    </>
                                                )}
                                            </div>
                                        </div>

                                        {/* Body: Conditional based on type */}
                                        {tx.type === 'SETTLEMENT' ? (
                                            <div className="border-t border-emerald-500/10 pt-4 flex items-center justify-between">
                                                <div className="flex items-center gap-6 text-sm">
                                                    <div>
                                                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-0.5">Amount Received</span>
                                                        <span className="font-black text-emerald-400 text-lg">₹{(tx.amountPaid || 0).toLocaleString()}</span>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-0.5">Payment Towards Debt</span>
                                                    <span className="font-bold text-slate-400 text-sm">Balance reduced by ₹{(tx.amountPaid || 0).toLocaleString()}</span>
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                {/* Items */}
                                                {tx.items && tx.items.length > 0 && (
                                                    <div className="border-t border-white/5 pt-4">
                                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Items Purchased</p>
                                                        <div className="flex flex-wrap gap-2">
                                                            {tx.items.map((item: any, i: number) => (
                                                                <span key={i} className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs font-bold text-slate-300">
                                                                    {item.quantity}x {item.product_name || 'Item'} @ ₹{item.rate}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Cost Breakdown */}
                                                <div className="border-t border-white/5 pt-3 mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
                                                    <div>
                                                        <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest block">Subtotal</span>
                                                        <span className="font-black text-white text-sm">₹{(tx.subtotal || 0).toLocaleString()}</span>
                                                    </div>
                                                    {(tx.transportCost || 0) > 0 && (
                                                        <div>
                                                            <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest block">Transport</span>
                                                            <span className="font-black text-slate-300 text-sm">₹{tx.transportCost.toLocaleString()}</span>
                                                        </div>
                                                    )}
                                                    <div>
                                                        <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest block">Paid</span>
                                                        <span className="font-black text-emerald-400 text-sm">₹{(tx.amountPaid || 0).toLocaleString()}</span>
                                                    </div>
                                                    {(tx.dueAmount || 0) > 0 && (
                                                        <div>
                                                            <span className="text-[9px] font-black text-rose-500 uppercase tracking-widest block">Due</span>
                                                            <span className="font-black text-rose-500 text-sm">₹{tx.dueAmount.toLocaleString()}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </>
                                        )}
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

            </div>

            <TransactionModal
                isOpen={showSettleModal}
                onClose={() => setShowSettleModal(false)}
                initialCustomer={customer}
                initialType="SETTLEMENT"
                onSuccess={() => {
                    setShowSettleModal(false);
                    fetchProfile();
                }}
            />
        </div>
    );
}
