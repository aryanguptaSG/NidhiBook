import { CheckCircle2, Monitor, Apple, Terminal } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Success() {
    return (
        <div className="min-h-screen bg-dark-300 overflow-hidden relative flex items-center justify-center p-4">
            {/* Background Effects */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1000px] h-[500px] opacity-30 pointer-events-none">
                <div className="absolute inset-0 bg-gradient-to-b from-brand-600/20 via-transparent to-transparent blur-[120px] rounded-full"></div>
            </div>
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] opacity-30 pointer-events-none"></div>

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-2xl w-full glass-panel rounded-3xl p-10 text-center relative z-10"
            >
                <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-brand-500/10 text-brand-400 mb-8 border border-brand-500/20 shadow-[0_0_30px_rgba(20,184,166,0.2)]">
                    <CheckCircle2 size={48} strokeWidth={2.5} />
                </div>

                <h1 className="text-4xl font-extrabold text-white mb-3 tracking-tight glow-text">License Activated</h1>
                <p className="text-lg text-slate-400 font-medium mb-10 max-w-lg mx-auto">
                    Your NidhiBook business cryptographic credentials have been generated and your node is licensed for 1 year.
                </p>

                <div className="bg-dark-200/50 rounded-2xl p-8 border border-white/5">
                    <h3 className="font-bold text-white mb-6 text-lg tracking-tight">Download Executables</h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <button className="bg-dark-300 border border-white/10 hover:border-brand-500/50 hover:bg-brand-500/5 transition-colors p-4 rounded-xl flex items-center justify-center font-bold text-slate-300 hover:text-brand-400 shadow-sm outline-none group">
                            <Apple size={24} className="mr-3 text-slate-400 group-hover:text-brand-400 transition-colors" />
                            macOS (.dmg)
                        </button>

                        <button className="bg-dark-300 border border-white/10 hover:border-brand-500/50 hover:bg-brand-500/5 transition-colors p-4 rounded-xl flex items-center justify-center font-bold text-slate-300 hover:text-brand-400 shadow-sm outline-none group">
                            <Monitor size={24} className="mr-3 text-slate-400 group-hover:text-brand-400 transition-colors" />
                            Windows (.exe)
                        </button>
                    </div>

                    <div className="mt-8 flex justify-center">
                        <div className="inline-flex items-center bg-brand-500/10 border border-brand-500/20 px-4 py-2 rounded-lg text-sm font-medium text-brand-400">
                            <Terminal size={16} className="mr-2" />
                            Install locally and login using your node credentials.
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
