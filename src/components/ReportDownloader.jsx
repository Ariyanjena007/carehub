import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Mail, Share2, X, FileText, ChevronDown } from 'lucide-react';

const ReportDownloader = ({ patient }) => {
    const [showMenu, setShowMenu] = useState(false);
    const [showPreview, setShowPreview] = useState(false);
    const [shareOption, setShareOption] = useState(null);
    const [toast, setToast] = useState(null);
    const menuRef = useRef(null);

    const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(null), 3500);
    };

    const handleDownloadPDF = () => {
        setShowMenu(false);
        setShowPreview(true);
    };

    const handleEmail = () => {
        setShowMenu(false);
        showToast('📧 Report emailed to attending physician and family.');
    };

    const handleShare = () => {
        setShowMenu(false);
        showToast('🔗 Secure link generated and shared with Dr. Patel.');
    };

    const p = patient || {
        name: 'Sarah Jenkins', age: 45, room: 'ICU-101', condition: 'Post-Op Recovery',
        vitals: { heartRate: 74, bp: '118/77', spo2: 98, temp: 98.1 },
    };

    return (
        <>
            <div className="relative">
                <button
                    onClick={() => setShowMenu(!showMenu)}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2.5 rounded-xl text-sm shadow-md shadow-blue-500/20 transition-colors"
                >
                    <Download size={16} />
                    Download Report
                    <ChevronDown size={14} className={`transition-transform ${showMenu ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                    {showMenu && (
                        <motion.div
                            initial={{ opacity: 0, y: -8, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -8, scale: 0.95 }}
                            className="absolute right-0 mt-2 w-52 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-600 z-50 overflow-hidden"
                        >
                            {[
                                { icon: FileText, label: 'Download PDF', action: handleDownloadPDF, color: 'text-blue-600' },
                                { icon: Mail, label: 'Email Report', action: handleEmail, color: 'text-cyan-600' },
                                { icon: Share2, label: 'Share with Doctor', action: handleShare, color: 'text-indigo-600' },
                            ].map(({ icon: Icon, label, action, color }) => (
                                <button
                                    key={label}
                                    onClick={action}
                                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                                >
                                    <Icon size={16} className={color} />
                                    {label}
                                </button>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Report Preview Modal */}
            <AnimatePresence>
                {showPreview && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto"
                        >
                            {/* Branding Header */}
                            <div className="bg-gradient-to-r from-blue-700 to-cyan-600 p-6 text-white rounded-t-2xl">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center font-black text-xl">
                                            CH
                                        </div>
                                        <div>
                                            <h1 className="font-black text-xl tracking-wide">CARE HUB</h1>
                                            <p className="text-blue-200 text-xs">Live ICU Monitoring System</p>
                                        </div>
                                    </div>
                                    <button onClick={() => setShowPreview(false)} className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors">
                                        <X size={16} />
                                    </button>
                                </div>
                                <div className="border-t border-white/20 pt-3">
                                    <p className="text-xs text-blue-200">Patient Medical Report</p>
                                    <p className="text-xs text-blue-300">Generated: {new Date().toLocaleString()}</p>
                                </div>
                            </div>

                            <div className="p-6 space-y-5">
                                {/* Patient Details */}
                                <section>
                                    <h3 className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-3">Patient Details</h3>
                                    <div className="grid grid-cols-2 gap-2">
                                        {[['Full Name', p.name], ['Age', `${p.age} years`], ['Room', p.room], ['Condition', p.condition]].map(([l, v]) => (
                                            <div key={l} className="bg-slate-50 dark:bg-slate-700/40 rounded-lg p-3">
                                                <p className="text-xs text-slate-400 dark:text-slate-500">{l}</p>
                                                <p className="font-semibold text-slate-800 dark:text-white text-sm">{v}</p>
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                {/* Vitals Summary */}
                                <section>
                                    <h3 className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-3">Vitals Summary</h3>
                                    <div className="grid grid-cols-2 gap-2">
                                        {[
                                            ['Heart Rate', `${p.vitals?.heartRate} bpm`],
                                            ['Blood Pressure', p.vitals?.bp],
                                            ['SpO2', `${p.vitals?.spo2}%`],
                                            ['Temperature', `${p.vitals?.temp}°F`],
                                        ].map(([l, v]) => (
                                            <div key={l} className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
                                                <p className="text-xs text-slate-500 dark:text-slate-400">{l}</p>
                                                <p className="font-bold text-blue-700 dark:text-blue-300 text-base">{v}</p>
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                {/* Medicine Records */}
                                <section>
                                    <h3 className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-3">Medicine Records</h3>
                                    <div className="space-y-2">
                                        {['Amoxicillin 500mg — 08:00 ✓', 'Paracetamol 650mg — 14:00 ✓', 'Metoprolol 25mg — 20:00 Pending'].map(m => (
                                            <div key={m} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-700/30 rounded-lg px-3 py-2">
                                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                                                {m}
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                {/* Emergency Alerts */}
                                <section>
                                    <h3 className="text-xs font-bold uppercase tracking-widest text-red-600 mb-3">Emergency Alerts</h3>
                                    <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-3 border border-red-100 dark:border-red-800">
                                        <p className="text-xs text-slate-600 dark:text-slate-300">SpO2 dropped to 92% — 2026-03-10 09:30. Resolved.</p>
                                    </div>
                                </section>

                                {/* Doctor Notes */}
                                <section>
                                    <h3 className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-3">Doctor Notes</h3>
                                    <div className="bg-slate-50 dark:bg-slate-700/30 rounded-xl p-3 text-sm text-slate-600 dark:text-slate-300 italic leading-relaxed">
                                        "Patient responding well to antibiotics. Continue current medication plan." — Dr. Patel, 2026-03-12
                                    </div>
                                </section>

                                <div className="flex justify-end pt-2">
                                    <button
                                        onClick={() => { setShowPreview(false); showToast('📄 PDF report downloaded successfully.'); }}
                                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors"
                                    >
                                        <Download size={16} />
                                        Download PDF
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Toast */}
            <AnimatePresence>
                {toast && (
                    <motion.div
                        initial={{ y: 80, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 80, opacity: 0 }}
                        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-800 dark:bg-slate-700 text-white text-sm px-5 py-3 rounded-full shadow-xl"
                    >
                        {toast}
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default ReportDownloader;
