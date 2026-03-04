import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { Building2, Mail, Lock, Link as LinkIcon, Activity } from 'lucide-react';
import { auth } from '../services/firebase';
import { motion } from 'framer-motion';

export default function Register() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        businessName: '',
        logoUrl: '',
        email: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Create Firebase Auth user
            const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);

            // Navigate to checkout passing the business details via state
            navigate('/checkout', {
                state: {
                    uid: userCredential.user.uid,
                    businessName: formData.businessName,
                    logoUrl: formData.logoUrl,
                    email: formData.email
                }
            });
        } catch (err: any) {
            setError(err.message || 'Registration failed.');
            console.error(err);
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
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="max-w-md w-full glass-panel rounded-3xl p-8 relative z-10"
            >
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-500/10 border border-brand-500/20 text-brand-400 mb-6 shadow-[0_0_15px_rgba(20,184,166,0.15)]">
                        <Activity size={32} />
                    </div>
                    <h1 className="text-3xl font-extrabold text-white tracking-tight">Provision Node</h1>
                    <p className="text-slate-400 font-medium mt-2">Initialize your local business ledger.</p>
                </div>

                {error && (
                    <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-3 rounded-xl text-sm font-medium mb-6 animate-fade-in">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-bold text-slate-300 mb-2">Node / Business Name <span className="text-brand-500">*</span></label>
                        <div className="relative">
                            <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                            <input
                                required
                                type="text"
                                className="w-full pl-10 pr-4 py-3 bg-dark-200/50 border border-white/10 rounded-xl focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/50 transition-all text-white placeholder-slate-600"
                                placeholder="XYZ Operations Node"
                                value={formData.businessName}
                                onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-300 mb-2">Entity Logo URL (Optional)</label>
                        <div className="relative">
                            <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                            <input
                                type="url"
                                className="w-full pl-10 pr-4 py-3 bg-dark-200/50 border border-white/10 rounded-xl focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/50 transition-all text-white placeholder-slate-600"
                                placeholder="https://secure.example.com/logo.png"
                                value={formData.logoUrl}
                                onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-300 mb-2">Admin Email <span className="text-brand-500">*</span></label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                            <input
                                required
                                type="email"
                                className="w-full pl-10 pr-4 py-3 bg-dark-200/50 border border-white/10 rounded-xl focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/50 transition-all text-white placeholder-slate-600"
                                placeholder="admin@secure-ledger.com"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-300 mb-2">Master Password <span className="text-brand-500">*</span></label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                            <input
                                required
                                minLength={6}
                                type="password"
                                className="w-full pl-10 pr-4 py-3 bg-dark-200/50 border border-white/10 rounded-xl focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/50 transition-all text-white placeholder-slate-600"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>
                    </div>

                    <button
                        disabled={loading}
                        type="submit"
                        className="w-full bg-brand-500 text-dark-300 font-extrabold py-3.5 rounded-xl hover:bg-brand-400 transition-all shadow-[0_0_20px_rgba(20,184,166,0.3)] hover:shadow-[0_0_30px_rgba(20,184,166,0.5)] flex items-center justify-center disabled:opacity-70 mt-4 outline-none"
                    >
                        {loading ? 'Generating Node...' : 'Proceed to License'}
                    </button>

                    <div className="text-center mt-6">
                        <Link to="/" className="text-sm font-medium text-slate-400 hover:text-brand-400 transition-colors">
                            Return to Homepage
                        </Link>
                    </div>
                </form>
            </motion.div>
        </div>
    );
}
