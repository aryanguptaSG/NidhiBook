import React, { useState, useEffect } from 'react';
import { Plus, Search, Package, Edit2, Trash2, Tag, IndianRupee, Hash } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Modal } from '../components/Modal';

export function Products() {
    const { user, businessData } = useAuth();
    const [products, setProducts] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<any | null>(null);
    const [formData, setFormData] = useState({
        sku: '',
        name: '',
        category: '',
        price: 0
    });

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
                sku: product.sku,
                name: product.name,
                category: product.category,
                price: product.price
            });
        } else {
            setEditingProduct(null);
            setFormData({ sku: '', name: '', category: '', price: 0 });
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

    const filtered = products.filter(p =>
        p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.sku?.toLowerCase().includes(searchTerm.toLowerCase())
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
                                <th className="py-5 pl-8">Item Name</th>
                                <th className="py-5">Category</th>
                                <th className="py-5 text-right">Selling Price</th>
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
                                            <div className="flex flex-col">
                                                <span className="font-bold text-white tracking-tight">{p.name}</span>
                                                <span className="text-[9px] font-mono text-slate-500 uppercase">{p.sku}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-5">
                                        <span className="px-3 py-1 bg-dark-300 border border-white/5 rounded-full text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                            {p.category}
                                        </span>
                                    </td>
                                    <td className="py-5 text-right font-black text-white text-lg">₹{p.price.toLocaleString()}</td>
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

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingProduct ? 'Update Item' : 'Register New Item'}
            >
                <form onSubmit={handleSave} className="space-y-6">
                    <div className="space-y-4">
                        <div className="relative group">
                            <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={18} />
                            <input
                                required
                                type="text"
                                placeholder="Item SKU / Barcode"
                                value={formData.sku}
                                onChange={e => setFormData({ ...formData, sku: e.target.value })}
                                className="w-full pl-12 pr-4 py-4 bg-dark-300/50 border border-white/10 rounded-2xl focus:outline-none focus:border-brand-500/50 transition-all font-bold text-sm text-white placeholder-slate-600"
                            />
                        </div>
                        <div className="relative group">
                            <Package className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={18} />
                            <input
                                required
                                type="text"
                                placeholder="Product Name"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                className="w-full pl-12 pr-4 py-4 bg-dark-300/50 border border-white/10 rounded-2xl focus:outline-none focus:border-brand-500/50 transition-all font-bold text-sm text-white placeholder-slate-600"
                            />
                        </div>
                        <div className="relative group">
                            <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={18} />
                            <input
                                required
                                type="text"
                                placeholder="Category (e.g. Pipes, Fittings)"
                                value={formData.category}
                                onChange={e => setFormData({ ...formData, category: e.target.value })}
                                className="w-full pl-12 pr-4 py-4 bg-dark-300/50 border border-white/10 rounded-2xl focus:outline-none focus:border-brand-500/50 transition-all font-bold text-sm text-white placeholder-slate-600"
                            />
                        </div>
                        <div className="relative group">
                            <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={18} />
                            <input
                                required
                                type="number"
                                placeholder="Selling Price (₹)"
                                value={formData.price}
                                onChange={e => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                                className="w-full pl-12 pr-4 py-4 bg-dark-300/50 border border-white/10 rounded-2xl focus:outline-none focus:border-brand-500/50 transition-all font-bold text-sm text-white placeholder-slate-600"
                            />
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
                            className="flex-[2] bg-brand-500 text-dark-300 px-6 py-4 rounded-2xl font-black hover:bg-brand-400 transition-all shadow-xl uppercase text-xs tracking-widest"
                        >
                            {editingProduct ? 'Save Changes' : 'Add to Inventory'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
