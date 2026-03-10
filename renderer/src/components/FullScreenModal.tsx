import { Fragment, ReactNode } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { X } from 'lucide-react';

interface FullScreenModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
}

export default function FullScreenModal({ isOpen, onClose, title, children }: FullScreenModalProps) {
    return (
        <Transition.Root show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={onClose}>
                {/* Backdrop overlay */}
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-dark-600 bg-opacity-80 backdrop-blur-md transition-opacity" />
                </Transition.Child>

                {/* Modal Container */}
                <div className="fixed inset-0 z-10 overflow-y-auto w-screen h-screen">
                    <div className="flex min-h-full items-center justify-center p-4 sm:p-6 lg:p-8">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                            enterTo="opacity-100 translate-y-0 sm:scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                            leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                        >
                            <Dialog.Panel className="relative w-full h-full min-h-[90vh] max-w-7xl transform overflow-hidden rounded-2xl bg-dark-400 bg-opacity-80 backdrop-blur-xl border border-dark-200 shadow-2xl transition-all flex flex-col">
                                {/* Header */}
                                <div className="flex items-center justify-between px-6 py-4 border-b border-dark-300 bg-dark-500/50 backdrop-blur-md sticky top-0 z-10">
                                    <Dialog.Title as="h3" className="text-2xl font-bold font-sans text-brand-100 tracking-tight">
                                        {title}
                                    </Dialog.Title>
                                    <button
                                        type="button"
                                        className="rounded-full bg-dark-300/50 p-2 text-gray-400 hover:text-white hover:bg-dark-200 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500"
                                        onClick={onClose}
                                    >
                                        <span className="sr-only">Close</span>
                                        <X className="h-6 w-6" aria-hidden="true" />
                                    </button>
                                </div>

                                {/* Body */}
                                <div className="flex-1 overflow-y-auto px-6 py-8">
                                    <div className="max-w-5xl mx-auto w-full">
                                        {children}
                                    </div>
                                </div>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </Dialog>
        </Transition.Root>
    );
}
