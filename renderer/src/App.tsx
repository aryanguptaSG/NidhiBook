import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Login } from './pages/Login';
import DeviceBlocked from './pages/DeviceBlocked';
import { Layout } from './components/Layout';
import { motion } from 'framer-motion';
import { Lock } from 'lucide-react';

function AppContent() {
    const { user, loading, businessData, isBlocked, logout } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-dark-300">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center"
                >
                    <div className="w-16 h-16 border-4 border-brand-500/20 border-t-brand-500 rounded-full animate-spin mx-auto mb-6 shadow-[0_0_20px_rgba(20,184,166,0.2)]"></div>
                    <p className="text-white font-black uppercase tracking-[0.3em] text-[10px] glow-text">Establishing Secure Uplink / Decrypting Node</p>
                </motion.div>
            </div>
        );
    }

    // If device is blocked due to IP mismatch
    if (isBlocked) {
        return <DeviceBlocked />;
    }

    // If not logged in, show login page
    if (!user) {
        return <Login />;
    }

    // If logged in but missing subscription mapping in Firestore
    if (!businessData) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-dark-300 p-4 font-sans text-slate-200">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="max-w-md w-full glass-panel p-10 rounded-[2.5rem] shadow-2xl text-center border border-rose-500/20"
                >
                    <div className="w-20 h-20 bg-rose-500/20 text-rose-500 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-rose-500/30 shadow-[0_0_30px_rgba(244,63,94,0.1)]">
                        <Lock size={36} strokeWidth={2.5} />
                    </div>
                    <h2 className="text-3xl font-black text-white mb-4 tracking-tighter uppercase glow-text">Node Access Denied</h2>
                    <p className="text-slate-500 mb-10 font-bold text-xs uppercase tracking-widest leading-relaxed">
                        Credentials Validated. <br />
                        <span className="text-rose-500/80">Active Provisioning Not Detected.</span> <br />
                        Please verify node subscription via administrative portal.
                    </p>
                    <div className="space-y-4">
                        <button
                            onClick={() => logout()}
                            className="w-full bg-white/5 border border-white/10 text-slate-300 font-black py-4 rounded-2xl hover:bg-white/10 hover:text-white transition-all text-[10px] uppercase tracking-[0.2em]"
                        >
                            De-authorize Agent
                        </button>
                    </div>
                </motion.div>
            </div>
        );
    }

    // Return the main system layout when authenticated and subscribed
    return <Layout />;
}

export default function App() {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
}
