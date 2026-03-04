import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Login } from './pages/Login';
import { Layout } from './components/Layout';
import { motion } from 'framer-motion';

function AppContent() {
    const { user, loading, businessData } = useAuth();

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

    // If not logged in or missing subscription, show login page
    if (!user || !businessData) {
        return <Login />;
    }

    // Return the main system layout when authenticated
    return <Layout />;
}

export default function App() {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
}
