import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { motion, AnimatePresence } from 'framer-motion';
import { Dashboard } from '../pages/Dashboard';
import { Customers } from '../pages/Customers';
import { Products } from '../pages/Products';
import { Transactions } from '../pages/Transactions';

export function Layout() {
    const [currentTab, setCurrentTab] = useState('dashboard');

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
        <div className="flex min-h-screen bg-brand-50 w-full overflow-hidden">
            <Sidebar currentTab={currentTab} setTab={setCurrentTab} />

            <main className="flex-1 flex flex-col overflow-y-auto relative">
                <header className="h-20 bg-white/80 backdrop-blur-md border-b border-brand-100 flex items-center justify-between px-8 shadow-sm">
                    <h2 className="text-2xl font-bold text-dark-100 capitalize">{currentTab}</h2>
                    <div className="flex items-center space-x-4">
                        <div className="px-4 py-1.5 bg-emerald-100 text-emerald-800 rounded-full text-sm font-semibold flex items-center shadow-sm">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse"></div>
                            Active Subscription
                        </div>
                        <div className="w-10 h-10 bg-brand-100 text-brand-700 rounded-full flex items-center justify-center font-bold text-lg shadow-inner">
                            A
                        </div>
                    </div>
                </header>

                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="flex-1 relative"
                    >
                        {renderContent()}
                    </motion.div>
                </AnimatePresence>
            </main>
        </div>
    );
}
