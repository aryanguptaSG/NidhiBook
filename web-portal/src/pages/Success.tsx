import { useEffect, useState } from 'react';
import { CheckCircle2, Monitor, Apple, Terminal, Download, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Success() {
    const [os, setOs] = useState<'mac' | 'win' | 'other'>('other');

    useEffect(() => {
        const platform = window.navigator.userAgent.toLowerCase();
        if (platform.includes('mac')) setOs('mac');
        else if (platform.includes('win')) setOs('win');
    }, []);

    const DownloadButton = ({ type, label, icon: Icon, isRecommended }: any) => (
        <a
            href={`/installers/NidhiBook-1.0.0.${type === 'mac' ? 'dmg' : 'exe'}`}
            download
            className="relative group w-full block"
        >
            {isRecommended && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-500 text-dark-300 text-[10px] font-black px-3 py-1 rounded-full z-20 shadow-xl uppercase tracking-widest">
                    Recommended
                </div>
            )}
            <button className={`w-full bg-dark-300 border ${isRecommended ? 'border-brand-500/50 bg-brand-500/5' : 'border-white/10'} hover:border-brand-500/50 hover:bg-brand-500/5 transition-all p-6 rounded-2xl flex flex-col items-center justify-center font-bold group outline-none cursor-pointer`}>
                <Icon size={32} className={`mb-3 ${isRecommended ? 'text-brand-400' : 'text-slate-500'} group-hover:text-brand-400 transition-colors`} />
                <span className={`${isRecommended ? 'text-brand-400' : 'text-slate-300'} group-hover:text-brand-400 transition-colors capitalize`}>
                    {label}
                </span>
                <div className="mt-2 flex items-center text-[10px] text-slate-500 font-mono uppercase tracking-tighter opacity-0 group-hover:opacity-100 transition-opacity">
                    <Download size={10} className="mr-1" /> Ready for install
                </div>
            </button>
        </a>
    );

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
                className="max-w-2xl w-full glass-panel rounded-3xl p-10 text-center relative z-10"
            >
                <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-brand-500/10 text-brand-400 mb-8 border border-brand-500/20 shadow-[0_0_30px_rgba(20,184,166,0.2)]">
                    <CheckCircle2 size={48} strokeWidth={2.5} />
                </div>

                <h1 className="text-4xl font-extrabold text-white mb-3 tracking-tight glow-text">License Activated</h1>
                <p className="text-lg text-slate-400 font-medium mb-10 max-w-lg mx-auto">
                    Your NidhiBook business credentials have been generated. Your "Sovereign Node" is locked to this system's IP for maximum security.
                </p>

                <div className="bg-dark-200/50 rounded-3xl p-8 border border-white/5">
                    <div className="mb-6">
                        <h3 className="font-bold text-white mb-2 text-lg tracking-tight uppercase tracking-[0.2em] text-xs opacity-50">Detected System</h3>
                        <div className="text-brand-400 font-mono text-sm font-bold uppercase tracking-widest bg-brand-500/10 inline-block px-4 py-1.5 rounded-full border border-brand-500/20">
                            {os === 'mac' ? 'Apple macOS' : os === 'win' ? 'Microsoft Windows' : 'Universal System'}
                        </div>
                    </div>

                    <div className="flex flex-col items-center justify-center space-y-4 max-w-sm mx-auto">
                        {os === 'mac' || os === 'other' ? (
                            <div className="w-full">
                                <DownloadButton
                                    type="mac"
                                    label="macOS (.dmg)"
                                    icon={Apple}
                                    isRecommended={os === 'mac'}
                                />
                                {os === 'mac' && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="mt-6 text-left p-5 bg-amber-500/5 border border-amber-500/20 rounded-2xl"
                                    >
                                        <div className="flex items-center text-amber-500 font-black text-[10px] uppercase tracking-[0.2em] mb-3">
                                            <ShieldAlert size={14} className="mr-2" />
                                            macOS Gatekeeper Trust
                                        </div>
                                        <p className="text-[11px] text-slate-400 leading-relaxed mb-4">
                                            As this is a private "Sovereign Node", macOS may flag it as unverified. To start your ledger:
                                        </p>
                                        <ol className="text-[11px] text-slate-300 space-y-2 font-medium list-decimal list-inside accent-amber-500">
                                            <li>Open the <span className="text-white">.dmg</span> and drag NidhiBook to Applications.</li>
                                            <li><span className="text-white font-bold">Right-Click</span> (or Control-Click) the app icon in Applications.</li>
                                            <li>Select <span className="text-brand-400 font-bold uppercase tracking-widest text-[9px]">Open</span> from the menu.</li>
                                            <li>Click <span className="text-white font-bold">Open</span> again on the security prompt.</li>
                                        </ol>

                                        <div className="mt-4 pt-4 border-t border-white/5">
                                            <div className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mb-2 flex items-center">
                                                <Terminal size={10} className="mr-2" /> Developer Trust Terminal
                                            </div>
                                            <code className="block bg-black/40 p-2.5 rounded-lg text-[10px] text-brand-400 font-mono break-all border border-white/5">
                                                xattr -cr /Applications/NidhiBook.app
                                            </code>
                                        </div>
                                    </motion.div>
                                )}
                            </div>
                        ) : null}

                        {os === 'win' || os === 'other' ? (
                            <DownloadButton
                                type="win"
                                label="Windows (.exe)"
                                icon={Monitor}
                                isRecommended={os === 'win'}
                            />
                        ) : null}

                        {os !== 'other' && (
                            <button
                                onClick={() => setOs('other')}
                                className="text-[10px] text-slate-500 hover:text-brand-400 font-bold uppercase tracking-widest transition-colors mt-2"
                            >
                                Not your OS? Show all platforms
                            </button>
                        )}
                    </div>

                    <div className="mt-10 flex justify-center">
                        <div className="inline-flex items-center bg-brand-500/10 border border-brand-500/20 px-6 py-3 rounded-xl text-xs font-black text-brand-400 uppercase tracking-widest">
                            <Terminal size={14} className="mr-3" />
                            Install locally to start your ledger
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
