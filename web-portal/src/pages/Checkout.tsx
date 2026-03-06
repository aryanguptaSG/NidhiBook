import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { setDoc, doc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { ShieldCheck, CreditCard, Key } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Checkout() {
    const { state } = useLocation();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    if (!state?.uid) {
        navigate('/register');
        return null;
    }

    const { uid, businessName, logoUrl, email } = state;

    const handleDummyPayment = async () => {
        setLoading(true);
        try {
            // Capture User IP
            let registeredIp = 'unknown';
            try {
                const ipRes = await fetch('https://api64.ipify.org?format=json');
                const ipData = await ipRes.json();
                registeredIp = ipData.ip;
            } catch (e) {
                console.warn('Failed to capture IP, continuing anyway...');
            }

            // Calculate expiry (1 year from now)
            const expiryDate = new Date();
            expiryDate.setFullYear(expiryDate.getFullYear() + 1);

            // Save the business subscription directly to Firestore
            await setDoc(doc(db, 'businesses', uid), {
                uid,
                businessName,
                logoUrl: logoUrl || '',
                ownerEmail: email,
                subscriptionStatus: 'active',
                registeredIp,
                expiryDate: expiryDate.toISOString(),
                createdAt: new Date().toISOString()
            });

            navigate('/success');
        } catch (err: any) {
            console.error('Failed to save subscription details:', err);
            alert('Payment simulation failed: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-dark-300 overflow-hidden relative flex items-center justify-center p-4">
            {/* Background Effects */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1000px] h-[500px] opacity-30 pointer-events-none">
                <div className="absolute inset-0 bg-gradient-to-b from-brand-600/20 via-transparent to-transparent blur-[120px] rounded-full"></div>
            </div>
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] opacity-30 pointer-events-none"></div>

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-md w-full glass-panel rounded-3xl overflow-hidden relative z-10"
            >
                <div className="bg-dark-200/50 p-8 border-b border-white/5 text-center">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-brand-500/10 text-brand-400 mb-4 shadow-[0_0_15px_rgba(20,184,166,0.15)]">
                        <Key size={24} />
                    </div>
                    <h2 className="text-xl font-bold text-white mb-2">Acquire License Key</h2>
                    <div className="text-4xl font-black text-white glow-text mb-1">₹4,999<span className="text-lg text-slate-500 font-medium">/yr</span></div>
                    <p className="text-brand-400 font-medium text-sm">NidhiBook Pro Offline Edition</p>
                </div>

                <div className="p-8">
                    <div className="bg-dark-200/30 border border-white/5 rounded-xl p-4 mb-8">
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-2">Registered Node</p>
                        <p className="font-bold text-white text-lg">{businessName}</p>
                        <p className="text-sm font-medium text-slate-400">{email}</p>
                    </div>

                    <button
                        disabled={loading}
                        onClick={handleDummyPayment}
                        className="w-full bg-brand-500 text-dark-300 font-extrabold py-4 rounded-xl hover:bg-brand-400 transition-all shadow-[0_0_20px_rgba(20,184,166,0.3)] hover:shadow-[0_0_30px_rgba(20,184,166,0.5)] flex items-center justify-center disabled:opacity-70 group outline-none"
                    >
                        {loading ? 'Processing Cryptographic Validation...' : (
                            <>
                                <CreditCard size={20} className="mr-2 group-hover:scale-110 transition-transform" />
                                Simulate Secure Payment
                            </>
                        )}
                    </button>

                    <div className="mt-6 flex items-center justify-center text-sm font-bold text-slate-500">
                        <ShieldCheck size={16} className="text-brand-500 mr-2" />
                        Air-gapped Simulation — Zero charge
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
