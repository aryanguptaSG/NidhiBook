import { Link } from 'react-router-dom';
import { Shield, WifiOff, Database, ChevronRight, Lock, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Landing() {
    return (
        <div className="min-h-screen bg-slate-50 overflow-hidden">
            {/* Navigation */}
            <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md border-b border-slate-100 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-brand-500/30">
                            <Database size={24} />
                        </div>
                        <span className="text-2xl font-black text-dark-200 tracking-tight">NidhiBook</span>
                    </div>
                    <div>
                        <Link
                            to="/register"
                            className="bg-dark-200 text-white px-6 py-2.5 rounded-full font-bold hover:bg-brand-600 transition-colors shadow-lg hover:shadow-brand-500/20"
                        >
                            Get Started
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <div className="pt-32 pb-20 lg:pt-48 lg:pb-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                <div className="text-center max-w-4xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <span className="inline-flex items-center space-x-2 bg-emerald-100 text-emerald-700 px-4 py-1.5 rounded-full text-sm font-bold mb-8">
                            <Lock size={16} />
                            <span>100% Secure & Offline</span>
                        </span>

                        <h1 className="text-5xl md:text-7xl font-extrabold text-dark-200 tracking-tight leading-tight mb-8">
                            The Fintech-Grade <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-emerald-500">
                                Business Ledger.
                            </span>
                        </h1>

                        <p className="text-xl md:text-2xl text-slate-500 font-medium mb-12 max-w-2xl mx-auto leading-relaxed">
                            Take absolute control of your business data. Install locally, sync instantly, and run your daily operations without ever touching the cloud.
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
                            <Link
                                to="/register"
                                className="w-full sm:w-auto bg-brand-600 text-white text-lg font-bold px-8 py-4 rounded-2xl hover:bg-brand-700 transition-all shadow-xl hover:shadow-brand-500/40 flex items-center justify-center group"
                            >
                                Start Your Trial
                                <ChevronRight className="ml-2 group-hover:translate-x-1 transition-transform" />
                            </Link>
                            <a
                                href="#features"
                                className="w-full sm:w-auto bg-white text-slate-700 border-2 border-slate-200 text-lg font-bold px-8 py-4 rounded-2xl hover:border-slate-300 hover:bg-slate-50 transition-colors flex items-center justify-center"
                            >
                                View Features
                            </a>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Features Section */}
            <div id="features" className="bg-white py-24 sm:py-32 border-t border-slate-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-20">
                        <h2 className="text-3xl md:text-5xl font-extrabold text-dark-200 mb-6">Why NidhiBook?</h2>
                        <p className="text-xl text-slate-500 font-medium max-w-2xl mx-auto">
                            Built from scratch to solve the massive privacy vulnerabilities in modern cloud ledgers.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                        {/* Feature 1 */}
                        <motion.div
                            whileHover={{ y: -5 }}
                            className="bg-slate-50 p-8 rounded-3xl border border-slate-100"
                        >
                            <div className="w-14 h-14 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mb-6">
                                <WifiOff size={28} />
                            </div>
                            <h3 className="text-2xl font-bold text-dark-100 mb-4">True Offline-First</h3>
                            <p className="text-slate-600 leading-relaxed font-medium">
                                Operates entirely on your local machine. No loading screens, no server drops. Your Express API and SQLite DB run seamlessly via the Electron client.
                            </p>
                        </motion.div>

                        {/* Feature 2 */}
                        <motion.div
                            whileHover={{ y: -5 }}
                            className="bg-slate-50 p-8 rounded-3xl border border-slate-100"
                        >
                            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mb-6">
                                <Shield size={28} />
                            </div>
                            <h3 className="text-2xl font-bold text-dark-100 mb-4">AES-256 Encryption</h3>
                            <p className="text-slate-600 leading-relaxed font-medium">
                                NidhiBook employs enterprise-grade AES-256-GCM encryption for all transactions, tied organically to your OS Secure Enclave.
                            </p>
                        </motion.div>

                        {/* Feature 3 */}
                        <motion.div
                            whileHover={{ y: -5 }}
                            className="bg-slate-50 p-8 rounded-3xl border border-slate-100"
                        >
                            <div className="w-14 h-14 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center mb-6">
                                <CheckCircle2 size={28} />
                            </div>
                            <h3 className="text-2xl font-bold text-dark-100 mb-4">Zero Knowledge</h3>
                            <p className="text-slate-600 leading-relaxed font-medium">
                                Our cloud servers only exist to verify your subscription license format. Your actual financial operational data never leaves your hard drive.
                            </p>
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* CTA Section */}
            <div className="bg-dark-200 py-24 sm:py-32">
                <div className="max-w-4xl mx-auto px-4 text-center">
                    <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-8">Ready to secure your ledger?</h2>
                    <p className="text-xl text-slate-400 font-medium mb-12">
                        Get NidhiBook Pro for Windows, macOS, or Linux.
                    </p>
                    <Link
                        to="/register"
                        className="inline-flex bg-brand-500 text-white text-xl font-bold px-10 py-5 rounded-full hover:bg-brand-400 transition-colors shadow-2xl hover:shadow-brand-500/50 items-center justify-center"
                    >
                        Create Business Account
                    </Link>
                </div>
            </div>

            {/* Footer */}
            <footer className="bg-dark-200 border-t border-slate-800 text-center py-8">
                <p className="text-slate-500 font-medium">© 2026 NidhiBook Desktop Systems. All rights secured.</p>
            </footer>
        </div>
    );
}
