import React from 'react';
import { ShieldAlert, Globe, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export default function DeviceBlocked() {
    return (
        <div className="min-h-screen bg-dark-300 flex items-center justify-center p-6 relative overflow-hidden">
            {/* Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-rose-500/10 blur-[120px] rounded-full"></div>

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-md w-full glass-panel rounded-[2.5rem] p-10 text-center relative z-10 border border-rose-500/20 shadow-2xl"
            >
                <div className="inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-rose-500/10 text-rose-500 mb-8 border border-rose-500/20 shadow-[0_0_40px_rgba(244,63,94,0.2)]">
                    <ShieldAlert size={48} strokeWidth={2.5} />
                </div>

                <h1 className="text-3xl font-black text-white mb-4 tracking-tight uppercase glow-text">Access Restricted</h1>
                <p className="text-slate-400 font-medium mb-10 leading-relaxed text-sm">
                    This installation of NidhiBook is locked to the original subscription system.
                    <span className="block mt-2 text-rose-400/80 font-bold uppercase tracking-widest text-[10px]">Security Protocol: IP-Mismatch Detected</span>
                </p>

                <div className="bg-dark-200/50 rounded-2xl p-6 border border-white/5 space-y-4 mb-8">
                    <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-slate-500 uppercase tracking-widest">Device Node</span>
                        <span className="text-white">SB-772-X</span>
                    </div>
                    <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-slate-500 uppercase tracking-widest">Network Status</span>
                        <span className="text-rose-500 flex items-center"><Globe size={12} className="mr-1" /> Unauthorized IP</span>
                    </div>
                </div>

                <button
                    onClick={() => window.location.href = 'https://nidhibook.com/support'}
                    className="w-full flex items-center justify-center space-x-2 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-slate-300 font-bold transition-all text-sm group"
                >
                    <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                    <span>Contact Support Terminal</span>
                </button>
            </motion.div>
        </div>
    );
}
