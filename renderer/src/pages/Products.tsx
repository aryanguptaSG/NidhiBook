import React, { useState, useEffect } from 'react';
import { Plus, Search, Package } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Products() {
    const [searchTerm, setSearchTerm] = useState('');
    const { user } = useAuth();
    const [products, setProducts] = useState<any[]>([]);

    useEffect(() => {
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
        fetchProducts();
    }, [user]);

    const filtered = products.filter(p =>
        p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.sku?.includes(searchTerm)
    );

    return (
        <div className="p-8 h-full flex flex-col animate-fade-in">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-extrabold text-dark-200">Products Inventory</h1>
                    <p className="text-slate-500 font-medium mt-1">Manage catalog and pricing.</p>
                </div>
                <button className="bg-brand-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-brand-700 transition flex items-center shadow-lg hover:shadow-brand-500/30">
                    <Plus size={20} className="mr-2" /> Add Product
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 flex-1 flex flex-col overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center bg-slate-50/50">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search by SKU or name..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-medium"
                        />
                    </div>
                </div>

                <div className="overflow-auto flex-1">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="text-xs font-bold text-slate-400 border-b border-slate-200 uppercase tracking-wider bg-slate-50/50">
                                <th className="py-4 pl-6">SKU</th>
                                <th className="py-4">Product Name</th>
                                <th className="py-4">Category</th>
                                <th className="py-4 text-right pr-6">Price</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((p) => (
                                <tr key={p.id} className="border-b border-slate-100 hover:bg-brand-50/30 transition-colors group cursor-pointer">
                                    <td className="py-4 pl-6 font-mono text-sm font-semibold text-slate-500">{p.sku}</td>
                                    <td className="py-4 font-bold text-dark-100 flex items-center space-x-3">
                                        <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-brand-100 group-hover:text-brand-600 transition-colors">
                                            <Package size={16} />
                                        </div>
                                        <span>{p.name}</span>
                                    </td>
                                    <td className="py-4 text-slate-600 font-medium">
                                        <span className="px-3 py-1 bg-slate-100 rounded-full text-xs font-bold">{p.category}</span>
                                    </td>
                                    <td className="py-4 pr-6 text-right font-black text-dark-200">₹{p.price.toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
