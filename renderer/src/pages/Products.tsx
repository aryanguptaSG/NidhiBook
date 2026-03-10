import React, { useState, useEffect } from 'react';
import { Plus, Search, Package, Edit2, Trash2, Tag, IndianRupee, Hash } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Modal } from '../components/Modal';
import FullScreenModal from '../components/FullScreenModal';

export function Products() {
    const { user, businessData } = useAuth();
    const [products, setProducts] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<any | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        weightPerUnit: '',
        pricePerUnit: ''
    });
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);


    const fetchProducts = async () => {
        if (!user) return;
        try {
            const token = await user.getIdToken();
            const res = await fetch('http://localhost:4578/api/products', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const json = await res.json();
                setProducts(json);
            }
        } catch (err) {
            console.error("Products fetch error", err);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, [user]);

    const handleOpenModal = (product?: any) => {
        if (product) {
            setEditingProduct(product);
            setFormData({
                name: product.name,
                weightPerUnit: product.weightPerUnit ? product.weightPerUnit.toString() : '',
                pricePerUnit: product.pricePerUnit ? product.pricePerUnit.toString() : (product.price ? product.price.toString() : '')
            });
        } else {
            setEditingProduct(null);
            setFormData({ name: '', weightPerUnit: '', pricePerUnit: '' });
        }
        setIsModalOpen(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;
        try {
            const token = await user.getIdToken();
            const url = editingProduct
                ? `http://localhost:4578/api/products/${editingProduct.id}`
                : 'http://localhost:4578/api/products';
            const method = editingProduct ? 'PUT' : 'POST';

            const payload = {
                name: formData.name,
                weightPerUnit: formData.weightPerUnit ? parseFloat(formData.weightPerUnit) : null,
                pricePerUnit: formData.pricePerUnit ? parseFloat(formData.pricePerUnit) : null,
            };

            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                setIsModalOpen(false);
                fetchProducts();
            } else {
                const errorData = await res.json();
                alert(errorData.error || "Failed to save product");
            }
        } catch (err) {
            console.error("Save product error", err);
        }
    };

    const handleDelete = async (id: string) => {
        if (!user || !window.confirm("Are you sure you want to delete this item?")) return;
        try {
            const token = await user.getIdToken();
            const res = await fetch(`http://localhost:4578/api/products/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) fetchProducts();
        } catch (err) {
            console.error("Delete product error", err);
        }
    };

    const sortedProducts = React.useMemo(() => {
        let sortableItems = [...products];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) {
                    return sortConfig.direction === 'asc' ? -1 : 1;
                }
                if (a[sortConfig.key] > b[sortConfig.key]) {
                    return sortConfig.direction === 'asc' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableItems;
    }, [products, sortConfig]);

    const filtered = sortedProducts.filter(p =>
        p.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex flex-col space-y-8 animate-fade-in pb-12">
            <div className="flex justify-between items-end">
                <div className="flex flex-col">
                    <h1 className="text-3xl font-black text-white tracking-tight glow-text">Items List</h1>
                    <p className="text-slate-500 font-bold mt-1 text-xs uppercase tracking-[0.3em]">Stock Inventory / {businessData?.businessName || 'Business Owner'}</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="bg-brand-500 text-dark-300 px-6 py-3 rounded-xl font-black hover:bg-brand-400 transition-all shadow-[0_0_20px_rgba(20,184,166,0.3)] flex items-center text-sm uppercase tracking-wider"
                >
                    <Plus size={18} className="mr-2" strokeWidth={3} /> Add Item
                </button>
            </div>

            <div className="glass-panel rounded-3xl flex-1 flex flex-col overflow-hidden min-h-[500px]">
                <div className="p-6 border-b border-white/5 flex items-center bg-white/5">
                    <div className="relative flex-1 max-w-md group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={20} />
                        <input
                            type="text"
                            placeholder="Find items..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-dark-300/50 border border-white/10 rounded-2xl focus:outline-none focus:border-brand-500/50 transition-all font-bold text-sm text-white placeholder-slate-600"
                        />
                    </div>
                </div>

                <div className="overflow-auto flex-1">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="text-[10px] font-black text-slate-500 border-b border-white/5 uppercase tracking-[0.2em] bg-white/5">
                                <th className="py-5 cursor-pointer hover:text-white transition-colors pl-8" onClick={() => setSortConfig({ key: 'name', direction: sortConfig?.key === 'name' && sortConfig.direction === 'asc' ? 'desc' : 'asc' })}>
                                    Product Name {sortConfig?.key === 'name' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                                </th>
                                <th className="py-5 text-right">Weight/Unit (KG)</th>
                                <th className="py-5 text-right">Price/Unit</th>
                                <th className="py-5 text-right pr-8">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((p, i) => (
                                <motion.tr
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    key={p.id}
                                    className="border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer group"
                                >
                                    <td className="py-5 pl-8">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-brand-400 group-hover:bg-brand-500 group-hover:text-dark-300 transition-all">
                                                <Package size={16} />
                                            </div>
                                            <span className="font-bold text-white tracking-tight">{p.name}</span>
                                        </div>
                                    </td>
                                    <td className="py-5 text-right font-black text-slate-300">{p.weightPerUnit ? `${p.weightPerUnit} kg` : '-'}</td>
                                    <td className="py-5 text-right font-black text-white text-lg">{p.pricePerUnit ? `₹${p.pricePerUnit.toLocaleString()}` : '-'}</td>
                                    <td className="py-5 pr-8 text-right">
                                        <div className="flex items-center justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={(e) => { e.stopPropagation(); handleOpenModal(p); }}
                                                className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-brand-400 hover:bg-brand-500/10 transition-all"
                                            >
                                                <Edit2 size={14} />
                                            </button>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); handleDelete(p.id); }}
                                                className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-all"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                    {filtered.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-20 text-slate-600">
                            <Package size={64} className="mb-4 opacity-20" />
                            <p className="font-black uppercase tracking-[0.2em] text-xs">No items in stock</p>
                        </div>
                    )}
                </div>
            </div>

            <FullScreenModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingProduct ? 'Update Item' : 'Register New Item'}
            >
                <form onSubmit={handleSave} className="space-y-6">
                    <div className="space-y-6 pt-4 pb-12">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-brand-400 uppercase tracking-widest ml-1 border-b border-white/10 pb-2 flex w-full">Product Identity</label>
                            <div className="relative group">
                                <Package className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={18} />
                                <input
                                    type="text"
                                    placeholder="Product Name"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full pl-12 pr-4 py-4 bg-dark-300/50 border border-white/10 rounded-2xl focus:outline-none focus:border-brand-500/50 transition-all font-bold text-sm text-white placeholder-slate-600"
                                />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h4 className="text-brand-400 font-bold text-xs uppercase tracking-widest mb-2 border-b border-white/10 pb-2">Pricing & Logistics</h4>
                            <div className="relative group">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-slate-500 group-focus-within:text-brand-400 transition-colors text-xs">KG</span>
                                <input
                                    type="number"
                                    step="0.01"
                                    placeholder="Weight per Unit (KG)"
                                    value={formData.weightPerUnit}
                                    onChange={e => setFormData({ ...formData, weightPerUnit: e.target.value })}
                                    className="w-full pl-12 pr-4 py-4 bg-dark-300/50 border border-white/10 rounded-2xl focus:outline-none focus:border-brand-500/50 transition-all font-bold text-sm text-white placeholder-slate-600 shadow-inner"
                                    required
                                />
                            </div>
                            <div className="relative group">
                                <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={18} />
                                <input
                                    type="number"
                                    step="0.01"
                                    placeholder="Price per Unit (₹)"
                                    value={formData.pricePerUnit}
                                    onChange={e => setFormData({ ...formData, pricePerUnit: e.target.value })}
                                    className="w-full pl-12 pr-4 py-4 bg-dark-300/50 border border-white/10 rounded-2xl focus:outline-none focus:border-brand-500/50 transition-all font-bold text-sm text-white placeholder-slate-600 shadow-inner"
                                    required
                                />
                            </div>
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
                            {editingProduct ? 'Save Changes' : 'Add to Inventory'}
                        </button>
                    </div>
                </form>
            </FullScreenModal>
        </div>
    );
}
