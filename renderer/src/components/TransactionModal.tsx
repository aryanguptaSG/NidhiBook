import React, { useState, useEffect, useMemo } from 'react';
import { Search, User, Package, Trash2, IndianRupee, Truck, UserPlus, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import FullScreenModal from './FullScreenModal';

interface TransactionItem {
    productId: string;
    productName: string;
    productSku: string;
    quantity: number;
    weightPerUnit: number;
    rate: number;
    discount: number;
}

interface TransactionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
    /** Pre-selected customer object { id, name, balance, phone, ... } */
    initialCustomer?: any | null;
    /** Pre-selected mode */
    initialType?: 'SALE' | 'SETTLEMENT';
}

export default function TransactionModal({ isOpen, onClose, onSuccess, initialCustomer = null, initialType = 'SALE' }: TransactionModalProps) {
    const { user } = useAuth();

    // Data
    const [customers, setCustomers] = useState<any[]>([]);
    const [products, setProducts] = useState<any[]>([]);

    // Form State
    const [transactionType, setTransactionType] = useState<'SALE' | 'SETTLEMENT'>(initialType);
    const [selectedCustomer, setSelectedCustomer] = useState<any | null>(initialCustomer);
    const [customerSearch, setCustomerSearch] = useState('');
    const [productSearch, setProductSearch] = useState('');
    const [selectedItems, setSelectedItems] = useState<TransactionItem[]>([]);
    const [costs, setCosts] = useState({
        globalDiscount: 0,
        transport: 0,
        labour: 0,
        commissionPercent: 0,
        other: 0,
        amountPaid: 0
    });
    const [transportDetails, setTransportDetails] = useState({ source: '', destination: '' });

    // When props change (e.g. modal reopened with new customer), sync internal state
    useEffect(() => {
        if (isOpen) {
            setTransactionType(initialType);
            setSelectedCustomer(initialCustomer);
        }
    }, [isOpen, initialCustomer, initialType]);

    // Fetch customers and products when modal opens
    useEffect(() => {
        if (!isOpen || !user) return;
        const fetchData = async () => {
            try {
                const token = await user.getIdToken();
                const headers = { Authorization: `Bearer ${token}` };
                const [custRes, prodRes] = await Promise.all([
                    fetch('http://localhost:4578/api/customers', { headers }),
                    fetch('http://localhost:4578/api/products', { headers })
                ]);
                if (custRes.ok) setCustomers(await custRes.json());
                if (prodRes.ok) setProducts(await prodRes.json());
            } catch (err) { console.error("Modal data fetch error", err); }
        };
        fetchData();
    }, [isOpen, user]);

    // ============ SALE calculations ============
    const subtotal = useMemo(() =>
        selectedItems.reduce((acc, item) => acc + (item.quantity * item.rate) - item.discount, 0)
        , [selectedItems]);

    const totalWeight = useMemo(() =>
        selectedItems.reduce((acc, item) => acc + (item.quantity * (item.weightPerUnit || 0)), 0)
        , [selectedItems]);

    const grossTotal = useMemo(() =>
        subtotal + costs.transport + costs.labour + costs.other
        , [subtotal, costs]);

    const commissionAmount = useMemo(() =>
        grossTotal * (costs.commissionPercent / 100)
        , [grossTotal, costs.commissionPercent]);

    const finalCost = useMemo(() =>
        grossTotal - costs.globalDiscount
        , [grossTotal, costs.globalDiscount]);

    // ============ SETTLEMENT calculations ============
    const customerDebt = selectedCustomer?.balance || 0;
    const settlementRemaining = useMemo(() =>
        Math.max(0, customerDebt - costs.amountPaid)
        , [customerDebt, costs.amountPaid]);

    // Due amount depends on mode
    const dueAmount = useMemo(() => {
        if (transactionType === 'SETTLEMENT') return settlementRemaining;
        return Math.max(0, finalCost - costs.amountPaid);
    }, [transactionType, finalCost, costs.amountPaid, settlementRemaining]);

    const handleAddItem = (p: any) => {
        const existing = selectedItems.find(item => item.productId === p.id);
        if (existing) {
            setSelectedItems(selectedItems.map(item =>
                item.productId === p.id ? { ...item, quantity: item.quantity + 1 } : item
            ));
        } else {
            setSelectedItems([...selectedItems, {
                productId: p.id,
                productName: p.name,
                productSku: p.sku,
                quantity: 1,
                weightPerUnit: p.weightPerUnit || 0,
                rate: p.pricePerUnit || p.price || 0,
                discount: 0
            }]);
        }
        setProductSearch('');
    };

    const handleRemoveItem = (id: string) => {
        setSelectedItems(selectedItems.filter(item => item.productId !== id));
    };

    const resetForm = () => {
        setSelectedCustomer(null);
        setSelectedItems([]);
        setCosts({ globalDiscount: 0, transport: 0, labour: 0, commissionPercent: 0, other: 0, amountPaid: 0 });
        setTransportDetails({ source: '', destination: '' });
        setCustomerSearch('');
        setProductSearch('');
        setTransactionType('SALE');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !selectedCustomer) return;
        if (transactionType === 'SALE' && selectedItems.length === 0) return;
        if (transactionType === 'SETTLEMENT' && (!costs.amountPaid || costs.amountPaid <= 0)) return;

        try {
            const token = await user.getIdToken();
            const res = await fetch('http://localhost:4578/api/transactions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    customer_id: selectedCustomer.id,
                    type: transactionType,
                    items: transactionType === 'SETTLEMENT' ? [] : selectedItems.map(i => ({
                        product_id: i.productId,
                        quantity: i.quantity,
                        weight: i.quantity * i.weightPerUnit,
                        rate: i.rate,
                        discount: i.discount
                    })),
                    totalWeight: transactionType === 'SETTLEMENT' ? 0 : totalWeight,
                    subtotal: transactionType === 'SETTLEMENT' ? 0 : subtotal,
                    totalDiscount: transactionType === 'SETTLEMENT' ? 0 : costs.globalDiscount,
                    transportSource: transactionType === 'SETTLEMENT' ? null : transportDetails.source,
                    transportDestination: transactionType === 'SETTLEMENT' ? null : transportDetails.destination,
                    transportCost: transactionType === 'SETTLEMENT' ? 0 : costs.transport,
                    labourCost: transactionType === 'SETTLEMENT' ? 0 : costs.labour,
                    commissionPercentage: transactionType === 'SETTLEMENT' ? 0 : costs.commissionPercent,
                    commissionAmount: transactionType === 'SETTLEMENT' ? 0 : commissionAmount,
                    otherCost: transactionType === 'SETTLEMENT' ? 0 : costs.other,
                    additions: 0,
                    finalCost: transactionType === 'SETTLEMENT' ? 0 : finalCost,
                    amountPaid: costs.amountPaid,
                    dueAmount: transactionType === 'SETTLEMENT' ? 0 : dueAmount
                })
            });

            if (res.ok) {
                resetForm();
                onClose();
                // Broadcast global data refresh so ALL pages stay in sync
                window.dispatchEvent(new CustomEvent('data-refresh'));
                onSuccess?.();
            }
        } catch (err) {
            console.error("Save transaction error", err);
        }
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    return (
        <FullScreenModal
            isOpen={isOpen}
            onClose={handleClose}
            title={transactionType === 'SETTLEMENT' ? 'Settle Balance' : 'Create New Bill'}
        >
            <form onSubmit={handleSubmit} className="space-y-8 pb-12">
                {/* Customer Selection */}
                <div className="space-y-3">
                    <label className="text-[10px] font-black text-brand-400 uppercase tracking-widest ml-1 border-b border-white/10 pb-2 flex w-full">Customer Selection</label>
                    {!selectedCustomer ? (
                        <div className="relative group max-w-2xl">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={18} />
                            <input
                                type="text"
                                placeholder="Search registered customers..."
                                value={customerSearch}
                                onChange={e => setCustomerSearch(e.target.value)}
                                className="w-full pl-12 pr-4 py-4 bg-dark-300/50 border border-white/10 rounded-2xl focus:outline-none focus:border-brand-500/50 transition-all font-bold text-sm text-white placeholder-slate-600 shadow-inner"
                            />
                            {customerSearch && (
                                <div className="absolute top-full left-0 right-0 mt-2 bg-dark-200 border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden max-h-48 overflow-y-auto custom-scrollbar">
                                    {customers.filter(c => c.name.toLowerCase().includes(customerSearch.toLowerCase())).map(c => (
                                        <div
                                            key={c.id}
                                            onClick={() => { setSelectedCustomer(c); setCustomerSearch(''); }}
                                            className="p-4 hover:bg-brand-500 hover:text-dark-300 cursor-pointer transition-all flex justify-between items-center group"
                                        >
                                            <span className="font-black text-sm">{c.name}</span>
                                            <span className="text-[10px] opacity-50 font-mono group-hover:opacity-100">{c.phone}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex justify-between items-center bg-brand-500/10 border border-brand-500/30 p-5 rounded-3xl group max-w-2xl shadow-lg">
                            <div className="flex items-center space-x-4">
                                <div className="w-12 h-12 rounded-xl bg-brand-500 text-dark-300 flex items-center justify-center font-black shadow-inner">
                                    <User size={24} />
                                </div>
                                <div>
                                    <p className="font-black text-white text-lg leading-none">{selectedCustomer.name}</p>
                                    <p className="text-[10px] font-bold text-brand-400 mt-1.5 uppercase tracking-widest">Current Balance: ₹{(selectedCustomer.balance || 0).toLocaleString()}</p>
                                </div>
                            </div>
                            {!initialCustomer && (
                                <button type="button" onClick={() => setSelectedCustomer(null)} className="p-3 bg-white/5 rounded-xl text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 transition-all border border-transparent hover:border-rose-500/30">
                                    <Trash2 size={18} />
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* Transaction Mode Toggle */}
                <div className="flex space-x-2 bg-dark-300 p-2 rounded-2xl border border-white/5 w-full max-w-sm">
                    <button
                        type="button"
                        onClick={() => setTransactionType('SALE')}
                        className={`flex-1 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${transactionType === 'SALE' ? 'bg-brand-500 text-dark-300 shadow-md' : 'text-slate-500 hover:text-white'}`}
                    >
                        Product Sale
                    </button>
                    <button
                        type="button"
                        onClick={() => setTransactionType('SETTLEMENT')}
                        className={`flex-1 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${transactionType === 'SETTLEMENT' ? 'bg-rose-500 text-white shadow-[0_0_15px_rgba(244,63,94,0.4)]' : 'text-slate-500 hover:text-rose-500'}`}
                    >
                        Settle Balance
                    </button>
                </div>

                {/* ===== SALE MODE: Items + Costs ===== */}
                {transactionType === 'SALE' && (
                    <>
                        {/* Item Selection */}
                        <div className="space-y-4">
                            <label className="text-[10px] font-black text-brand-400 uppercase tracking-widest ml-1 border-b border-white/10 pb-2 flex w-full">Inventory Items</label>
                            <div className="relative group max-w-2xl">
                                <Package className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search & add product to bill..."
                                    value={productSearch}
                                    onChange={e => setProductSearch(e.target.value)}
                                    className="w-full pl-12 pr-4 py-4 bg-dark-300/50 border border-white/10 rounded-2xl focus:outline-none focus:border-brand-500/50 transition-all font-bold text-sm text-white placeholder-slate-600 shadow-inner"
                                />
                                {productSearch && (
                                    <div className="absolute top-full left-0 right-0 mt-2 bg-dark-200 border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden max-h-48 overflow-y-auto custom-scrollbar">
                                        {products.filter(p => p.name.toLowerCase().includes(productSearch.toLowerCase()) || p.sku.toLowerCase().includes(productSearch.toLowerCase())).map(p => (
                                            <div
                                                key={p.id}
                                                onClick={() => handleAddItem(p)}
                                                className="p-4 hover:bg-brand-400 hover:text-dark-300 cursor-pointer transition-all flex justify-between items-center group"
                                            >
                                                <div className="flex flex-col">
                                                    <span className="font-black text-sm">{p.name}</span>
                                                    <span className="text-[9px] opacity-50 font-mono group-hover:opacity-100 uppercase mt-0.5">{p.weightPerUnit} kg/unit | SKU: {p.sku}</span>
                                                </div>
                                                <span className="font-black text-sm">₹{p.pricePerUnit} / unit</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Selected Items List */}
                            <div className="space-y-3 mt-4">
                                {selectedItems.map((item) => (
                                    <motion.div
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        key={item.productId}
                                        className="bg-dark-300/50 border border-white/5 p-4 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4 group hover:border-white/10 transition-colors"
                                    >
                                        <div className="flex-1 flex flex-col">
                                            <p className="font-black text-white text-base">{item.productName}</p>
                                            <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mt-1">
                                                {item.productSku} • {item.weightPerUnit} kg/unit
                                            </p>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-3">
                                            <div className="flex flex-col space-y-1">
                                                <span className="text-[8px] text-slate-500 uppercase tracking-widest font-bold">Qty</span>
                                                <input type="number" value={item.quantity}
                                                    onChange={e => { const val = parseFloat(e.target.value) || 0; setSelectedItems(selectedItems.map(si => si.productId === item.productId ? { ...si, quantity: val } : si)); }}
                                                    className="w-16 bg-dark-300 border border-white/10 text-center font-black text-white text-xs py-2 rounded-xl focus:outline-none focus:border-brand-500/50" />
                                            </div>
                                            <div className="flex flex-col space-y-1">
                                                <span className="text-[8px] text-slate-500 uppercase tracking-widest font-bold">Rate (₹)</span>
                                                <input type="number" value={item.rate}
                                                    onChange={e => { const val = parseFloat(e.target.value) || 0; setSelectedItems(selectedItems.map(si => si.productId === item.productId ? { ...si, rate: val } : si)); }}
                                                    className="w-20 bg-dark-300 border border-white/10 text-center font-black text-white text-xs py-2 rounded-xl focus:outline-none focus:border-brand-500/50" />
                                            </div>
                                            <div className="flex flex-col space-y-1">
                                                <span className="text-[8px] text-rose-500 uppercase tracking-widest font-bold">Disc (₹)</span>
                                                <input type="number" value={item.discount}
                                                    onChange={e => { const val = parseFloat(e.target.value) || 0; setSelectedItems(selectedItems.map(si => si.productId === item.productId ? { ...si, discount: val } : si)); }}
                                                    className="w-20 bg-dark-300 border border-rose-500/20 text-center font-black text-rose-500 text-xs py-2 rounded-xl focus:outline-none focus:border-rose-500/50" />
                                            </div>
                                            <div className="flex flex-col space-y-1 px-4 text-right min-w-[100px]">
                                                <span className="text-[8px] text-slate-500 uppercase tracking-widest font-bold">Item Total</span>
                                                <p className="font-black text-brand-400 text-lg">₹{(item.quantity * item.rate - item.discount).toLocaleString()}</p>
                                            </div>
                                            <button type="button" onClick={() => handleRemoveItem(item.productId)} className="p-2 border border-white/5 rounded-xl text-slate-600 bg-white/5 hover:text-white hover:bg-rose-500 transition-all self-end mb-[2px]">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>

                        {/* Billing Structure */}
                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 pt-6 border-t border-white/10">
                            {/* Costs and Logistics */}
                            <div className="space-y-6">
                                <label className="text-[10px] font-black text-brand-400 uppercase tracking-widest ml-1 border-b border-white/10 pb-2 flex w-full">Variables & Deductions</label>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Global Discount (₹)</span>
                                        <div className="relative group">
                                            <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-rose-500 transition-colors" size={16} />
                                            <input type="number" value={costs.globalDiscount || ''}
                                                onChange={e => setCosts({ ...costs, globalDiscount: parseFloat(e.target.value) || 0 })}
                                                className="w-full pl-12 pr-4 py-3 bg-dark-300 border border-rose-500/20 text-rose-500 rounded-xl focus:outline-none focus:border-rose-500/50 transition-all font-black text-sm" />
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Labour Charge (₹)</span>
                                        <div className="relative group">
                                            <UserPlus className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={16} />
                                            <input type="number" value={costs.labour || ''}
                                                onChange={e => setCosts({ ...costs, labour: parseFloat(e.target.value) || 0 })}
                                                className="w-full pl-12 pr-4 py-3 bg-dark-300 border border-white/10 rounded-xl focus:outline-none focus:border-brand-500/50 transition-all font-black text-sm text-white" />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4 bg-dark-300 border border-white/5 rounded-3xl p-6 relative overflow-hidden group hover:border-white/10 transition-all">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-brand-500/5 to-transparent blur-3xl rounded-full"></div>
                                    <div className="relative z-10 space-y-4">
                                        <span className="text-[10px] font-black text-brand-400 uppercase tracking-widest">Transport & Logistics</span>
                                        <div className="grid grid-cols-2 gap-4">
                                            <input type="text" placeholder="From (Source)" value={transportDetails.source}
                                                onChange={e => setTransportDetails({ ...transportDetails, source: e.target.value })}
                                                className="w-full px-4 py-3 bg-dark-200 border border-white/5 rounded-xl focus:outline-none focus:border-brand-500/30 transition-all font-bold text-xs text-white placeholder-slate-600" />
                                            <input type="text" placeholder="To (Destination)" value={transportDetails.destination}
                                                onChange={e => setTransportDetails({ ...transportDetails, destination: e.target.value })}
                                                className="w-full px-4 py-3 bg-dark-200 border border-white/5 rounded-xl focus:outline-none focus:border-brand-500/30 transition-all font-bold text-xs text-white placeholder-slate-600" />
                                        </div>
                                        <div className="relative group">
                                            <Truck className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={16} />
                                            <input type="number" placeholder="Transport Cost (₹)" value={costs.transport || ''}
                                                onChange={e => setCosts({ ...costs, transport: parseFloat(e.target.value) || 0 })}
                                                className="w-full pl-12 pr-4 py-3 bg-dark-200 border border-white/5 rounded-xl focus:outline-none focus:border-brand-500/30 transition-all font-black text-sm text-white placeholder-slate-600" />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Other Costs (₹)</span>
                                    <input type="number" value={costs.other || ''}
                                        onChange={e => setCosts({ ...costs, other: parseFloat(e.target.value) || 0 })}
                                        className="w-full px-4 py-3 bg-dark-300 border border-white/10 rounded-xl focus:outline-none focus:border-brand-500/50 transition-all font-black text-sm text-white" />
                                </div>

                                <div className="space-y-1">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Commission Percentage (%)</span>
                                    <input type="number" step="0.01" value={costs.commissionPercent || ''}
                                        onChange={e => setCosts({ ...costs, commissionPercent: parseFloat(e.target.value) || 0 })}
                                        className="w-full px-4 py-3 bg-brand-500/5 border border-brand-500/20 text-brand-400 rounded-xl focus:outline-none focus:border-brand-500/50 transition-all font-black text-sm" />
                                </div>
                            </div>

                            {/* Ledger Summary */}
                            <div className="space-y-6">
                                <label className="text-[10px] font-black text-brand-400 uppercase tracking-widest ml-1 border-b border-white/10 pb-2 flex w-full">Live Ledger Summary</label>
                                <div className="bg-gradient-to-b from-dark-300 to-dark-200 rounded-3xl p-8 border border-white/5 shadow-2xl flex flex-col justify-center space-y-4">
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="font-bold text-slate-400">Total Items Subtotal</span>
                                        <span className="font-black text-white text-base">₹{subtotal.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="font-bold text-slate-400">Transport + Labour + Others</span>
                                        <span className="font-black text-slate-300 text-base">+ ₹{(costs.transport + costs.labour + costs.other).toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm border-t border-white/5 pt-4">
                                        <span className="font-bold text-slate-400 uppercase text-[10px] tracking-widest">Gross Total</span>
                                        <span className="font-black text-white text-lg">₹{grossTotal.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="font-bold text-rose-500 text-xs uppercase tracking-widest">Global Discount on Total</span>
                                        <span className="font-black text-rose-500 text-base">- ₹{costs.globalDiscount.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm text-brand-400 bg-brand-500/10 p-3 rounded-xl border border-brand-500/20">
                                        <span className="font-bold text-xs uppercase tracking-widest">Commission Tracker ({costs.commissionPercent}%)</span>
                                        <span className="font-black text-base">₹{commissionAmount.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between items-end border-t border-white/10 pt-6 mt-2 relative">
                                        <div className="absolute top-0 right-0 w-full h-1/2 bg-gradient-to-b from-brand-500/10 to-transparent -mt-6"></div>
                                        <div className="flex flex-col relative z-10">
                                            <span className="text-[12px] font-black text-brand-400 uppercase tracking-[0.2em] mb-1">Final Cost Amount</span>
                                            <span className="text-[10px] text-slate-500 font-bold">Total Weight: {totalWeight} kg</span>
                                        </div>
                                        <span className="text-4xl font-black text-white leading-none tracking-tighter relative z-10 glow-text drop-shadow-[0_0_15px_rgba(20,184,166,0.3)]">
                                            ₹{finalCost.toLocaleString()}
                                        </span>
                                    </div>
                                </div>

                                {/* Payment Section for SALE */}
                                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-3xl p-6">
                                    <h4 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-4">Payment & Settlement</h4>
                                    <div className="grid grid-cols-2 gap-6 items-end">
                                        <div className="space-y-2">
                                            <span className="text-xs font-bold text-white uppercase tracking-wider block">Amount Paid (₹)</span>
                                            <input type="number" value={costs.amountPaid || ''}
                                                onChange={e => setCosts({ ...costs, amountPaid: parseFloat(e.target.value) || 0 })}
                                                className="w-full px-4 py-4 bg-dark-300 border border-emerald-500/30 rounded-2xl focus:outline-none focus:border-emerald-500 transition-all font-black text-xl text-emerald-400" />
                                        </div>
                                        <div className="flex flex-col items-end pb-2">
                                            <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-1">Balance Due</span>
                                            <span className={`text-2xl font-black tracking-tighter ${dueAmount > 0 ? 'text-rose-500' : 'text-slate-500'}`}>
                                                ₹{dueAmount.toLocaleString()}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {/* ===== SETTLEMENT MODE: Debt Overview + Payment ===== */}
                {transactionType === 'SETTLEMENT' && (
                    <div className="max-w-2xl mx-auto space-y-6">
                        {/* Debt Overview Card */}
                        <div className="bg-dark-300 border border-rose-500/20 rounded-3xl p-8 space-y-6">
                            <h4 className="text-[10px] font-black text-rose-500 uppercase tracking-widest">Outstanding Debt</h4>
                            <div className="flex justify-between items-end">
                                <div className="flex flex-col">
                                    <span className="text-slate-500 font-bold text-xs uppercase tracking-widest">Customer</span>
                                    <span className="text-white font-black text-2xl mt-1">{selectedCustomer?.name || '—'}</span>
                                </div>
                                <div className="flex flex-col items-end">
                                    <span className="text-[10px] font-black text-rose-500/70 uppercase tracking-widest">Total Debt</span>
                                    <span className="text-4xl font-black text-rose-500 tracking-tighter glow-text">
                                        ₹{customerDebt.toLocaleString()}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Payment Input */}
                        <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-3xl p-8 space-y-6">
                            <h4 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Record Amount Received</h4>
                            <div className="space-y-2">
                                <span className="text-xs font-bold text-white uppercase tracking-wider block">Amount Paying Now (₹)</span>
                                <input
                                    type="number"
                                    value={costs.amountPaid || ''}
                                    onChange={e => setCosts({ ...costs, amountPaid: parseFloat(e.target.value) || 0 })}
                                    placeholder="Enter amount..."
                                    className="w-full px-6 py-5 bg-dark-300 border border-emerald-500/30 rounded-2xl focus:outline-none focus:border-emerald-500 transition-all font-black text-3xl text-emerald-400 placeholder-slate-600"
                                />
                            </div>
                        </div>

                        {/* Remaining Due */}
                        <div className={`rounded-3xl p-8 border ${settlementRemaining > 0 ? 'bg-rose-500/5 border-rose-500/20' : 'bg-emerald-500/5 border-emerald-500/20'}`}>
                            <div className="flex justify-between items-center">
                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Remaining Due After Payment</span>
                                <span className={`text-3xl font-black tracking-tighter ${settlementRemaining > 0 ? 'text-rose-500' : 'text-emerald-400'}`}>
                                    ₹{settlementRemaining.toLocaleString()}
                                </span>
                            </div>
                            {settlementRemaining === 0 && costs.amountPaid > 0 && (
                                <p className="text-emerald-400 text-xs font-bold mt-3 uppercase tracking-widest">✓ Full settlement — debt will be cleared</p>
                            )}
                        </div>
                    </div>
                )}

                {/* Footer Actions */}
                <div className="pt-8 border-t border-white/5 flex justify-end space-x-4">
                    <button
                        type="button"
                        onClick={handleClose}
                        className="px-8 py-5 rounded-2xl font-black text-slate-400 hover:text-white hover:bg-white/5 transition-all uppercase text-xs tracking-widest border border-white/5"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={!selectedCustomer || (transactionType === 'SALE' && selectedItems.length === 0) || (transactionType === 'SETTLEMENT' && (!costs.amountPaid || costs.amountPaid <= 0))}
                        className="bg-brand-500 disabled:bg-slate-800 disabled:text-slate-600 disabled:shadow-none text-dark-300 px-10 py-5 rounded-2xl font-black hover:bg-brand-400 transition-all shadow-[0_0_30px_rgba(20,184,166,0.2)] uppercase text-xs tracking-[0.2em]"
                    >
                        {transactionType === 'SETTLEMENT' ? 'Record Settlement' : 'Finalize Bill & Save'}
                    </button>
                </div>
            </form>
        </FullScreenModal>
    );
}
