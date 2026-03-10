import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Dashboard } from '../pages/Dashboard';
import { Customers } from '../pages/Customers';
import { Products } from '../pages/Products';
import { Transactions } from '../pages/Transactions';
import { LogOut } from 'lucide-react';

export function Layout() {
    const [currentTab, setCurrentTab] = useState('dashboard');
    const { businessData, logout } = useAuth();

    React.useEffect(() => {
        const handleNavigate = (e: any) => {
            if (e.detail && typeof e.detail === 'string') {
                setCurrentTab(e.detail);
            }
        };
        window.addEventListener('app-navigate', handleNavigate);
        return () => window.removeEventListener('app-navigate', handleNavigate);
    }, []);

    const renderContent = () => {
        switch (currentTab) {
            case 'dashboard': return <Dashboard key="dashboard" />;
            case 'customers': return <Customers key="customers" />;
            case 'products': return <Products key="products" />;
            case 'transactions': return <Transactions key="transactions" />;
            default: return <Dashboard key="dashboard" />;
        }
    };

    return (
        <div className="flex min-h-screen bg-dark-300 w-full overflow-hidden text-slate-200">
            <Sidebar currentTab={currentTab} setTab={setCurrentTab} businessData={businessData} />

            <main className="flex-1 flex flex-col overflow-hidden relative">
                {/* Background glow effects */}
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-500/5 blur-[120px] rounded-full pointer-events-none"></div>

                <header className="h-20 glass-panel border-b border-white/5 flex items-center justify-between px-8 z-20">
                    <div className="flex items-center">
                        <h2 className="text-2xl font-black text-white capitalize tracking-tight glow-text">{currentTab}</h2>
                    </div>

                    <div className="flex items-center space-x-6">
                        <div className="hidden md:flex flex-col items-end">
                            <div className="flex items-center text-[10px] font-black uppercase tracking-[0.2em] text-brand-400 mb-0.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-brand-500 mr-2 animate-pulse shadow-[0_0_8px_rgba(20,184,166,0.8)]"></span>
                                Securely Protected
                            </div>
                            <div className="text-xs font-bold text-slate-500">
                                Your data is safe
                            </div>
                        </div>

                        <button
                            onClick={() => logout()}
                            className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:text-rose-500 transition-all flex items-center justify-center group"
                            title="Sign Out"
                        >
                            <LogOut size={20} />
                        </button>
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto relative p-8">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentTab}
                            initial={{ opacity: 0, y: 10, filter: 'blur(8px)' }}
                            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                            exit={{ opacity: 0, y: -10, filter: 'blur(8px)' }}
                            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                            className="h-full"
                        >
                            {renderContent()}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </main>
        </div>
    );
}
