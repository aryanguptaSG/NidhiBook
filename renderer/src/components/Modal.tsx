import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    full?: boolean;
}

export function Modal({ isOpen, onClose, title, children, full = false }: ModalProps) {
    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        if (isOpen) window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [isOpen, onClose]);

    return (
        <AnimatePresence>
            {isOpen && (
                <div className={`fixed inset-0 z-[100] flex items-center justify-center ${full ? 'p-0' : 'p-0 sm:p-4 md:p-8'}`}>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-dark-300/90 backdrop-blur-xl"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.98, y: 10 }}
                        className={`relative w-full ${full ? 'h-full max-w-none rounded-none' : 'max-w-2xl rounded-none sm:rounded-[2rem] border-none sm:border border-white/10'} glass-panel shadow-2xl overflow-hidden bg-dark-200/40 flex flex-col`}
                    >
                        <div className="flex items-center justify-between p-6 sm:p-8 border-b border-white/5 bg-white/5">
                            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight uppercase leading-none">{title}</h2>
                            <button
                                onClick={onClose}
                                className="p-3 rounded-2xl text-slate-500 hover:text-white hover:bg-white/10 transition-all"
                            >
                                <X size={24} strokeWidth={3} />
                            </button>
                        </div>
                        <div className="flex-1 overflow-auto p-6 sm:p-10 custom-scrollbar">
                            {children}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
