import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Filter, FileText, Search, User, Package, Trash2, ChevronDown, ChevronUp, IndianRupee, Truck, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Modal } from '../components/Modal';

interface TransactionItem {
    productId: string;
    productName: string;
    productSku: string;
    quantity: number;
    rate: number;
    discount: number;
}

export function Transactions() {
    const { user, businessData } = useAuth();
    const [transactions, setTransactions] = useState<any[]>([]);
    const [customers, setCustomers] = useState<any[]>([]);
    const [products, setProducts] = useState<any[]>([]);

    // UI State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [expandedRow, setExpandedRow] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' }>({ key: 'date', direction: 'desc' });

    // Form State
    const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);
    const [customerSearch, setCustomerSearch] = useState('');
    const [productSearch, setProductSearch] = useState('');
    const [selectedItems, setSelectedItems] = useState<TransactionItem[]>([]);
    const [costs, setCosts] = useState({
        discount: 0,
        transport: 0,
        labour: 0
    });

    const fetchData = async () => {
        if (!user) return;
        try {
            const token = await user.getIdToken();
            const headers = { Authorization: `Bearer ${token}` };

            const [txRes, custRes, prodRes] = await Promise.all([
                fetch('http://localhost:4578/api/transactions', { headers }),
                fetch('http://localhost:4578/api/customers', { headers }),
                fetch('http://localhost:4578/api/products', { headers })
            ]);

            if (txRes.ok) setTransactions(await txRes.json());
            if (custRes.ok) setCustomers(await custRes.json());
            if (prodRes.ok) setProducts(await prodRes.json());
        } catch (err) {
            console.error("Data fetch error", err);
        }
    };

    useEffect(() => {
        fetchData();
    }, [user]);

    const subtotal = useMemo(() =>
        selectedItems.reduce((acc, item) => acc + (item.quantity * item.rate) - item.discount, 0)
        , [selectedItems]);

    const grandTotal = useMemo(() =>
        subtotal - costs.discount + costs.transport + costs.labour
        , [subtotal, costs]);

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
                rate: p.price || 0,
                discount: 0
            }]);
        }
        setProductSearch('');
    };

    const handleRemoveItem = (id: string) => {
        setSelectedItems(selectedItems.filter(item => item.productId !== id));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !selectedCustomer || selectedItems.length === 0) return;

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
                    items: selectedItems.map(i => ({
                        product_id: i.productId,
                        quantity: i.quantity,
                        rate: i.rate,
                        per_product_discount: i.discount
                    })),
                    subtotal,
                    discount: costs.discount,
                    transport_cost: costs.transport,
                    labour_cost: costs.labour,
                    total_amount: grandTotal
                })
            });

            if (res.ok) {
                setIsModalOpen(false);
                resetForm();
                fetchData();
            }
        } catch (err) {
            console.error("Save transaction error", err);
        }
    };

    const resetForm = () => {
        setSelectedCustomer(null);
        setSelectedItems([]);
        setCosts({ discount: 0, transport: 0, labour: 0 });
        setCustomerSearch('');
        setProductSearch('');
    };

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
                                <th className="py-5 text-right">Costs</th>
                                <th className="py-5 text-right cursor-pointer hover:text-white transition-colors pr-8" onClick={() => setSortConfig({ key: 'total_amount', direction: sortConfig.direction === 'asc' ? 'desc' : 'asc' })}>
                                    Grand Total {sortConfig.key === 'total_amount' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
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
                                        className={`border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer group ${expandedRow === t.id ? 'bg-white/5' : ''}`}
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
                                        <td className="py-5 font-bold text-white tracking-tight">{t.customer_name}</td>
                                        <td className="py-5 text-right font-mono text-[10px] text-slate-500">
                                            Disc: ₹{t.discount} | Tr: ₹{t.transport_cost}
                                        </td>
                                        <td className="py-5 pr-8 text-right">
                                            <span className="font-black text-white text-lg">₹{t.total_amount.toLocaleString()}</span>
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
                                                                <div className="flex justify-between text-rose-500">
                                                                    <span className="font-bold">Total Discount</span>
                                                                    <span className="font-black">-₹{t.discount?.toLocaleString()}</span>
                                                                </div>
                                                                <div className="flex justify-between text-slate-300">
                                                                    <span className="font-bold">Transport & Labour</span>
                                                                    <span className="font-black">+₹{(t.transport_cost + t.labour_cost).toLocaleString()}</span>
                                                                </div>
                                                                <div className="flex justify-between border-t border-white/10 pt-2 mt-2">
                                                                    <span className="text-brand-400 font-black uppercase text-xs">Final Settlement</span>
                                                                    <span className="text-white font-black text-xl">₹{t.total_amount?.toLocaleString()}</span>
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

            <Modal
                isOpen={isModalOpen}
                onClose={() => { setIsModalOpen(false); resetForm(); }}
                title="Create New Bill"
            >
                <form onSubmit={handleSubmit} className="space-y-6 max-h-[70vh] overflow-auto pr-2 custom-scrollbar">
                    {/* Customer Selection */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Customer Selection</label>
                        {!selectedCustomer ? (
                            <div className="relative group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search registered customers..."
                                    value={customerSearch}
                                    onChange={e => setCustomerSearch(e.target.value)}
                                    className="w-full pl-12 pr-4 py-4 bg-dark-300/50 border border-white/10 rounded-2xl focus:outline-none focus:border-brand-500/50 transition-all font-bold text-sm text-white placeholder-slate-600"
                                />
                                {customerSearch && (
                                    <div className="absolute top-full left-0 right-0 mt-2 bg-dark-200 border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden max-h-48 overflow-y-auto">
                                        {customers.filter(c => c.name.toLowerCase().includes(customerSearch.toLowerCase())).map(c => (
                                            <div
                                                key={c.id}
                                                onClick={() => setSelectedCustomer(c)}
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
                            <div className="flex justify-between items-center bg-brand-500/10 border border-brand-500/30 p-4 rounded-2xl group">
                                <div className="flex items-center space-x-3">
                                    <div className="w-10 h-10 rounded-xl bg-brand-500 text-dark-300 flex items-center justify-center font-black">
                                        <User size={20} />
                                    </div>
                                    <div>
                                        <p className="font-black text-white leading-none">{selectedCustomer.name}</p>
                                        <p className="text-[10px] font-bold text-brand-400 mt-1 uppercase tracking-tighter">Current Balance: ₹{selectedCustomer.balance.toLocaleString()}</p>
                                    </div>
                                </div>
                                <button onClick={() => setSelectedCustomer(null)} className="p-2 text-slate-500 hover:text-rose-500 transition-colors">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Item Selection */}
                    <div className="space-y-4 pt-4 border-t border-white/5">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Inventory Items</label>
                        <div className="relative group">
                            <Package className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={18} />
                            <input
                                type="text"
                                placeholder="Add product to bill..."
                                value={productSearch}
                                onChange={e => setProductSearch(e.target.value)}
                                className="w-full pl-12 pr-4 py-4 bg-dark-300/50 border border-white/10 rounded-2xl focus:outline-none focus:border-brand-500/50 transition-all font-bold text-sm text-white placeholder-slate-600"
                            />
                            {productSearch && (
                                <div className="absolute top-full left-0 right-0 mt-2 bg-dark-200 border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden max-h-48 overflow-y-auto">
                                    {products.filter(p => p.name.toLowerCase().includes(productSearch.toLowerCase()) || p.sku.toLowerCase().includes(productSearch.toLowerCase())).map(p => (
                                        <div
                                            key={p.id}
                                            onClick={() => handleAddItem(p)}
                                            className="p-4 hover:bg-brand-400 hover:text-dark-300 cursor-pointer transition-all flex justify-between items-center group"
                                        >
                                            <div className="flex flex-col">
                                                <span className="font-black text-sm">{p.name}</span>
                                                <span className="text-[9px] opacity-50 font-mono group-hover:opacity-100 uppercase">{p.sku}</span>
                                            </div>
                                            <span className="font-black text-sm">₹{p.price}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Selected Items List */}
                        <div className="space-y-3">
                            {selectedItems.map((item, idx) => (
                                <motion.div
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    key={item.productId}
                                    className="bg-white/5 border border-white/5 p-4 rounded-2xl flex items-center justify-between"
                                >
                                    <div className="flex-1">
                                        <p className="font-bold text-white text-sm">{item.productName}</p>
                                        <p className="text-[10px] text-slate-500 font-mono uppercase">{item.productSku}</p>
                                    </div>
                                    <div className="flex items-center space-x-4">
                                        <div className="flex items-center bg-dark-300 rounded-lg border border-white/10 p-1">
                                            <input
                                                type="number"
                                                value={item.quantity}
                                                onChange={e => {
                                                    const val = parseFloat(e.target.value) || 0;
                                                    setSelectedItems(selectedItems.map(si => si.productId === item.productId ? { ...si, quantity: val } : si));
                                                }}
                                                className="w-12 bg-transparent text-center font-black text-white text-xs focus:outline-none"
                                            />
                                        </div>
                                        <div className="w-24 text-right">
                                            <p className="font-black text-white">₹{(item.quantity * item.rate).toLocaleString()}</p>
                                        </div>
                                        <button onClick={() => handleRemoveItem(item.productId)} className="text-slate-600 hover:text-rose-500 transition-colors">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    {/* Summary & Additional Costs */}
                    <div className="grid grid-cols-2 gap-4 pt-6 border-t border-white/5 bg-white/5 -mx-8 px-8 pb-8">
                        <div className="space-y-3">
                            <div className="relative group">
                                <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-rose-500 transition-colors" size={14} />
                                <input
                                    type="number"
                                    placeholder="Discount (₹)"
                                    value={costs.discount || ''}
                                    onChange={e => setCosts({ ...costs, discount: parseFloat(e.target.value) || 0 })}
                                    className="w-full pl-10 pr-4 py-3 bg-dark-300 border border-white/10 rounded-xl focus:outline-none focus:border-rose-500/50 transition-all font-bold text-xs text-white placeholder-slate-600"
                                />
                            </div>
                            <div className="relative group">
                                <Truck className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={14} />
                                <input
                                    type="number"
                                    placeholder="Transport (₹)"
                                    value={costs.transport || ''}
                                    onChange={e => setCosts({ ...costs, transport: parseFloat(e.target.value) || 0 })}
                                    className="w-full pl-10 pr-4 py-3 bg-dark-300 border border-white/10 rounded-xl focus:outline-none focus:border-brand-500/50 transition-all font-bold text-xs text-white placeholder-slate-600"
                                />
                            </div>
                            <div className="relative group">
                                <UserPlus className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={14} />
                                <input
                                    type="number"
                                    placeholder="Labour (₹)"
                                    value={costs.labour || ''}
                                    onChange={e => setCosts({ ...costs, labour: parseFloat(e.target.value) || 0 })}
                                    className="w-full pl-10 pr-4 py-3 bg-dark-300 border border-white/10 rounded-xl focus:outline-none focus:border-brand-500/50 transition-all font-bold text-xs text-white placeholder-slate-600"
                                />
                            </div>
                        </div>
                        <div className="bg-dark-300 rounded-2xl p-6 border border-white/10 flex flex-col justify-center">
                            <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">
                                <span>Subtotal</span>
                                <span>₹{subtotal.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-end border-t border-white/5 pt-3">
                                <span className="text-[10px] font-black text-brand-400 uppercase tracking-[0.2em] mb-1">Grand Total</span>
                                <span className="text-2xl font-black text-white leading-none tracking-tighter">₹{grandTotal.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={!selectedCustomer || selectedItems.length === 0}
                        className="w-full bg-brand-500 disabled:bg-slate-800 disabled:text-slate-600 text-dark-300 py-5 rounded-2xl font-black hover:bg-brand-400 transition-all shadow-xl uppercase text-xs tracking-[0.2em] mt-4"
                    >
                        Generate Final Bill & Update Ledger
                    </button>
                </form>
            </Modal>
        </div>
    );
}
