import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, CheckCircle, RefreshCw, Cpu, Eye, Target, Clock } from 'lucide-react';

const AIStatusPanel = () => {
    const [updating, setUpdating] = useState(false);
    const [lastUpdate, setLastUpdate] = useState('2026-03-10 03:00 AM');

    const handleUpdate = async () => {
        setUpdating(true);
        await new Promise(r => setTimeout(r, 2500));
        setUpdating(false);
        setLastUpdate(new Date().toLocaleString());
    };

    const statuses = [
        { label: 'OCR Detection', value: 'Active', icon: Eye, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20', dot: 'bg-green-500' },
        { label: 'Medicine Recognition', value: 'Active', icon: Cpu, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20', dot: 'bg-blue-500' },
        { label: 'Scan Accuracy', value: '94.8%', icon: Target, color: 'text-indigo-600', bg: 'bg-indigo-50 dark:bg-indigo-900/20', dot: 'bg-indigo-500' },
        { label: 'Last Model Update', value: lastUpdate, icon: Clock, color: 'text-slate-600 dark:text-slate-400', bg: 'bg-slate-50 dark:bg-slate-700/30', dot: 'bg-slate-400' },
    ];

    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-700">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center">
                        <Brain size={16} className="text-indigo-600" />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800 dark:text-white text-sm">AI Status Panel</h3>
                        <p className="text-xs text-slate-400 dark:text-slate-500">Medicine Verification Engine</p>
                    </div>
                </div>
                <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-xs font-medium text-green-600">Online</span>
                </div>
            </div>

            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {statuses.map(({ label, value, icon: Icon, color, bg, dot }) => (
                    <div key={label} className={`${bg} rounded-xl p-3 flex items-center gap-3`}>
                        <div className="relative">
                            <Icon size={18} className={color} />
                            <span className={`absolute -top-0.5 -right-0.5 w-1.5 h-1.5 ${dot} rounded-full`} />
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
                            <p className={`font-bold text-xs ${color} truncate`}>{value}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="px-4 pb-4">
                <button
                    onClick={handleUpdate}
                    disabled={updating}
                    className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors"
                >
                    <RefreshCw size={15} className={updating ? 'animate-spin' : ''} />
                    {updating ? 'Updating AI Model…' : 'Update AI Model'}
                </button>
            </div>

            <AnimatePresence>
                {!updating && lastUpdate !== '2026-03-10 03:00 AM' && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="px-4 pb-3"
                    >
                        <div className="flex items-center gap-2 text-xs text-green-700 bg-green-50 dark:bg-green-900/20 rounded-lg px-3 py-2">
                            <CheckCircle size={13} />
                            Model updated successfully at {lastUpdate}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AIStatusPanel;
