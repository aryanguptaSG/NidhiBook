import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Lock, User, ShieldCheck } from 'lucide-react';

export function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isLoggingIn, setIsLoggingIn] = useState(false);
    const { login } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoggingIn(true);
        try {
            await login(email, password);
        } catch (err: any) {
            setError(err.message || "Login failed");
        } finally {
            setIsLoggingIn(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-dark-300 p-4 relative overflow-hidden font-sans">
            {/* Background elements */}
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(20,184,166,0.05),transparent)] pointer-events-none"></div>

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-lg relative z-10"
            >
                <div className="text-center mb-10 space-y-2">
                    <motion.div
                        initial={{ y: -20 }}
                        animate={{ y: 0 }}
                        className="inline-flex items-center justify-center w-20 h-20 bg-brand-500 rounded-[2rem] shadow-[0_0_40px_rgba(20,184,166,0.3)] mb-6 rotate-12"
                    >
                        <ShieldCheck size={40} className="text-dark-300" strokeWidth={2.5} />
                    </motion.div>
                    <h1 className="text-4xl font-black text-white tracking-widest uppercase glow-text">Please Log In</h1>
                    <p className="text-slate-500 font-bold tracking-[0.3em] text-[10px] uppercase">Your records are private</p>
                </div>

                <div className="glass-panel p-10 rounded-[3rem] shadow-2xl border border-white/5 relative overflow-hidden bg-white/5">
                    <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-4">Email</label>
                                <div className="relative group">
                                    <User className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={20} />
                                    <input
                                        type="email"
                                        placeholder="Enter your email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full bg-dark-300/50 border border-white/10 rounded-2xl py-4 pl-14 pr-4 text-white focus:outline-none focus:border-brand-500/50 transition-all placeholder-slate-600 font-bold"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-4">Password</label>
                                <div className="relative group">
                                    <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors" size={20} />
                                    <input
                                        type="password"
                                        placeholder="Enter your password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full bg-dark-300/50 border border-white/10 rounded-2xl py-4 pl-14 pr-4 text-white focus:outline-none focus:border-brand-500/50 transition-all placeholder-slate-600 font-bold"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        {error && (
                            <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="bg-rose-500/10 border border-rose-500/20 p-4 rounded-xl text-center"
                            >
                                <p className="text-rose-400 text-[10px] font-bold uppercase tracking-widest leading-relaxed">Login failed: Check your details</p>
                            </motion.div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoggingIn}
                            className="w-full bg-brand-500 text-dark-300 py-5 rounded-2xl font-black text-sm uppercase tracking-[0.2em] hover:bg-brand-400 active:scale-[0.98] transition-all disabled:opacity-50 shadow-[0_0_20px_rgba(20,184,166,0.3)]"
                        >
                            {isLoggingIn ? 'Logging In...' : 'Sign In'}
                        </button>
                    </form>
                </div>

                <div className="mt-8 text-center">
                    <p className="text-slate-500 font-bold text-[10px] uppercase tracking-widest">
                        Protected by <span className="text-brand-500">Hardware-Grade Encryption</span>
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
