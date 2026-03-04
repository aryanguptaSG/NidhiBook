import React from 'react';
import { Home, Users, Package, FileText, Settings } from 'lucide-react';
import { motion } from 'framer-motion';

export function Sidebar({ currentTab, setTab }: { currentTab: string, setTab: (t: string) => void }) {
    const tabs = [
        { id: 'dashboard', label: 'Dashboard', icon: Home },
        { id: 'customers', label: 'Customers', icon: Users },
        { id: 'products', label: 'Products', icon: Package },
        { id: 'transactions', label: 'Transactions', icon: FileText },
    ];

    return (
        <div className="w-64 bg-dark-200 text-white min-h-screen flex flex-col shadow-2xl z-10 relative">
            <div className="p-6 font-bold text-2xl tracking-wide flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-brand-500 shadow-lg flex items-center justify-center">
                    <span className="text-white text-lg">N</span>
                </div>
                <span>NidhiBook</span>
            </div>

            <nav className="flex-1 px-4 space-y-2 mt-4">
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = currentTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setTab(tab.id)}
                            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all relative ${isActive ? 'text-white' : 'text-slate-400 hover:text-white hover:bg-dark-100'
                                }`}
                        >
                            {isActive && (
                                <motion.div
                                    layoutId="active-tab"
                                    className="absolute inset-0 bg-brand-600 rounded-xl"
                                    initial={false}
                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                />
                            )}
                            <Icon size={20} className="relative z-10" />
                            <span className="font-medium relative z-10">{tab.label}</span>
                        </button>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-slate-700">
                <button className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-slate-400 hover:text-white hover:bg-dark-100 transition-all">
                    <Settings size={20} />
                    <span className="font-medium">Settings</span>
                </button>
            </div>
        </div>
    );
}
