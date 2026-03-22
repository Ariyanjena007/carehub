import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X, Phone, Bell } from 'lucide-react';

const EmergencySOSButton = ({ patientName = 'Current Patient' }) => {
    const [showConfirm, setShowConfirm] = useState(false);
    const [showBanner, setShowBanner] = useState(false);
    const [showCard, setShowCard] = useState(false);
    const [sending, setSending] = useState(false);
    const audioCtxRef = useRef(null);

    const playAlertSound = () => {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            audioCtxRef.current = ctx;
            const sequences = [0, 0.3, 0.6];
            sequences.forEach(offset => {
                const osc = ctx.createOscillator();
                const gainNode = ctx.createGain();
                osc.connect(gainNode);
                gainNode.connect(ctx.destination);
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(880, ctx.currentTime + offset);
                osc.frequency.setValueAtTime(440, ctx.currentTime + offset + 0.15);
                gainNode.gain.setValueAtTime(0.3, ctx.currentTime + offset);
                gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.28);
                osc.start(ctx.currentTime + offset);
                osc.stop(ctx.currentTime + offset + 0.3);
            });
        } catch (e) {
            console.warn('Audio not available:', e);
        }
    };

    const handleConfirm = async () => {
        setSending(true);
        await new Promise(r => setTimeout(r, 800));

        // Simulate API call
        try {
            // fetch('/api/emergency-sos', { method: 'POST', body: JSON.stringify({ patient: patientName }) });
        } catch (_) { 
            /* Simulation: no error handling needed for mock fetch */
        }

        playAlertSound();
        setShowConfirm(false);
        setShowBanner(true);
        setShowCard(true);
        setSending(false);

        setTimeout(() => setShowBanner(false), 8000);
        setTimeout(() => setShowCard(false), 12000);
    };

    return (
        <>
            {/* SOS Button */}
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowConfirm(true)}
                className="relative flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-red-500/30 transition-colors text-sm"
            >
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-400 rounded-full animate-ping" />
                <AlertTriangle size={18} />
                <span>SOS</span>
            </motion.button>

            {/* Confirmation Modal */}
            <AnimatePresence>
                {showConfirm && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.85, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.85, opacity: 0 }}
                            className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-6 max-w-sm w-full border-t-4 border-red-500"
                        >
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                                    <AlertTriangle className="text-red-600" size={24} />
                                </div>
                                <div>
                                    <h2 className="font-bold text-slate-800 dark:text-white text-lg">Emergency SOS</h2>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">Immediate Action Required</p>
                                </div>
                            </div>

                            <p className="text-slate-600 dark:text-slate-300 text-sm mb-6 leading-relaxed">
                                Are you sure you want to trigger Emergency SOS for{' '}
                                <strong className="text-slate-800 dark:text-white">{patientName}</strong>?
                                This will immediately alert all available medical staff.
                            </p>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowConfirm(false)}
                                    disabled={sending}
                                    className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleConfirm}
                                    disabled={sending}
                                    className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-70"
                                >
                                    {sending ? (
                                        <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        <Phone size={16} />
                                    )}
                                    {sending ? 'Sending…' : 'Confirm SOS'}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Alert Banner */}
            <AnimatePresence>
                {showBanner && (
                    <motion.div
                        initial={{ y: -80, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -80, opacity: 0 }}
                        className="fixed top-0 left-0 right-0 z-50 bg-red-600 text-white py-3 px-6 flex items-center justify-between shadow-lg"
                    >
                        <div className="flex items-center gap-3">
                            <AlertTriangle size={20} className="animate-pulse" />
                            <span className="font-bold text-sm md:text-base">
                                🚨 Emergency Alert Sent to Medical Staff — {patientName}
                            </span>
                        </div>
                        <button onClick={() => setShowBanner(false)} className="opacity-70 hover:opacity-100">
                            <X size={18} />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Notification Card */}
            <AnimatePresence>
                {showCard && (
                    <motion.div
                        initial={{ x: 320, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: 320, opacity: 0 }}
                        className="fixed bottom-6 right-6 z-50 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border-l-4 border-red-500 p-4 w-72"
                    >
                        <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                                    <Bell size={16} className="text-red-600" />
                                </div>
                                <span className="font-bold text-slate-800 dark:text-white text-sm">SOS Triggered</span>
                            </div>
                            <button onClick={() => setShowCard(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={16} />
                            </button>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                            Emergency Alert Sent to Medical Staff for <strong>{patientName}</strong>.
                            Response team has been notified.
                        </p>
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">
                            {new Date().toLocaleTimeString()}
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default EmergencySOSButton;
