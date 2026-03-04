import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Login } from './pages/Login';
import { Layout } from './components/Layout';
import { motion } from 'framer-motion';
import { Lock } from 'lucide-react';

function AppContent() {
    const { user, loading, businessData, logout } = useAuth();

    console.log("AppContent State:", { isLoading: loading, hasUser: !!user, hasBusiness: !!businessData });

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-brand-50">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center"
                >
                    <div className="w-16 h-16 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-dark-100 font-medium tracking-wide">Verifying Secure Environment...</p>
                </motion.div>
            </div>
        );
    }

    // If not logged in, show login page
    if (!user) {
        return <Login />;
    }

    // If logged in but missing subscription mapping in Firestore
    if (!businessData) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-brand-50 p-4 font-sans">
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-md w-full bg-white p-10 rounded-3xl shadow-2xl text-center"
                >
                    <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <Lock size={32} />
                    </div>
                    <h2 className="text-2xl font-black text-dark-200 mb-4 tracking-tight">Access Denied</h2>
                    <p className="text-slate-500 mb-8 font-medium">Your credentials are valid, but no active NidhiBook nodes areprovisioned for this account. Please verify your subscription on the web portal.</p>
                    <div className="space-y-3">
                        <button
                            onClick={() => logout()}
                            className="w-full bg-brand-600 text-white font-bold py-3.5 rounded-xl hover:bg-brand-700 transition-all active:scale-[0.98] shadow-lg shadow-brand-500/20"
                        >
                            Sign Out & Retry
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
