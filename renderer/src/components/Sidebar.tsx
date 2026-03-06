import React from 'react';
import { Home, Users, Package, FileText, Settings } from 'lucide-react';
import { motion } from 'framer-motion';

export function Sidebar({ currentTab, setTab, businessData }: { currentTab: string, setTab: (t: string) => void, businessData: any }) {
    const tabs = [
        { id: 'dashboard', label: 'Summary', icon: Home },
        { id: 'customers', label: 'Customers', icon: Users },
        { id: 'products', label: 'Items', icon: Package },
        { id: 'transactions', label: 'History', icon: FileText },
    ];

    return (
        <div className="w-64 bg-dark-200 text-white min-h-screen flex flex-col border-r border-white/5 z-30 relative shadow-[10px_0_30px_rgba(0,0,0,0.5)]">
            <div className="p-8 flex items-center space-x-3 group cursor-pointer">
                <div className="w-10 h-10 rounded-xl bg-brand-500 shadow-[0_0_20px_rgba(20,184,166,0.4)] flex items-center justify-center transition-transform group-hover:scale-110 overflow-hidden">
                    {businessData?.logoUrl ? (
                        <img src={businessData.logoUrl} alt="Logo" className="w-full h-full object-cover" />
                    ) : (
                        <span className="text-dark-300 font-black text-xl uppercase">{businessData?.businessName?.charAt(0) || 'N'}</span>
                    )}
                </div>
                <div className="flex flex-col overflow-hidden">
                    <span className="font-black text-lg tracking-tighter leading-none text-white truncate uppercase">
                        {businessData?.businessName || 'NIDHIBOOK'}
                    </span>
                    <span className="text-[10px] font-bold text-brand-500/80 tracking-widest mt-1 uppercase">Manager</span>
                </div>
            </div>

            <nav className="flex-1 px-4 space-y-2 mt-4">
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = currentTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setTab(tab.id)}
                            className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl transition-all relative overflow-hidden group ${isActive ? 'text-white' : 'text-slate-400 hover:text-white'}`}
                        >
                            {isActive && (
                                <motion.div
                                    layoutId="active-tab"
                                    className="absolute inset-0 bg-gradient-to-r from-brand-600/20 to-transparent border-l-2 border-brand-500"
                                    initial={false}
                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                />
                            )}
                            <Icon size={20} className={`relative z-10 transition-transform ${isActive ? 'text-brand-400' : 'group-hover:scale-110'}`} />
                            <span className={`font-bold text-sm relative z-10 tracking-wide ${isActive ? 'opacity-100' : 'opacity-70 group-hover:opacity-100'}`}>
                                {tab.label}
                            </span>
                        </button>
                    );
                })}
            </nav>

            <div className="p-6 border-t border-white/5">
                <button className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-slate-500 hover:text-white hover:bg-white/5 transition-all group">
                    <Settings size={18} className="group-hover:rotate-90 transition-transform duration-500" />
                    <span className="font-bold text-xs uppercase tracking-widest">Settings</span>
                </button>
            </div>
        </div>
    );
}
