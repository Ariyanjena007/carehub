import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, CheckCircle, Info, X } from 'lucide-react';

const typeConfig = {
    error: {
        icon: AlertTriangle,
        bg: 'bg-red-50 dark:bg-red-900/20',
        border: 'border-red-400',
        text: 'text-red-800 dark:text-red-300',
        iconColor: 'text-red-500',
    },
    success: {
        icon: CheckCircle,
        bg: 'bg-green-50 dark:bg-green-900/20',
        border: 'border-green-400',
        text: 'text-green-800 dark:text-green-300',
        iconColor: 'text-green-500',
    },
    info: {
        icon: Info,
        bg: 'bg-blue-50 dark:bg-blue-900/20',
        border: 'border-blue-400',
        text: 'text-blue-800 dark:text-blue-300',
        iconColor: 'text-blue-500',
    },
    warning: {
        icon: AlertTriangle,
        bg: 'bg-yellow-50 dark:bg-yellow-900/20',
        border: 'border-yellow-400',
        text: 'text-yellow-800 dark:text-yellow-300',
        iconColor: 'text-yellow-500',
    },
};

const AlertBanner = ({ alerts = [], onDismiss }) => {
    return (
        <div className="space-y-2">
            <AnimatePresence>
                {alerts.map(alert => {
                    const config = typeConfig[alert.type] || typeConfig.info;
                    const Icon = config.icon;
                    return (
                        <motion.div
                            key={alert.id}
                            initial={{ opacity: 0, x: -20, height: 0 }}
                            animate={{ opacity: 1, x: 0, height: 'auto' }}
                            exit={{ opacity: 0, x: -20, height: 0 }}
                            className={`flex items-start gap-3 px-4 py-3 rounded-xl border-l-4 ${config.bg} ${config.border}`}
                        >
                            <Icon size={16} className={`${config.iconColor} shrink-0 mt-0.5`} />
                            <div className="flex-1 min-w-0">
                                <p className={`text-sm font-semibold ${config.text}`}>{alert.message}</p>
                                {alert.sub && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{alert.sub}</p>}
                            </div>
                            {onDismiss && (
                                <button
                                    onClick={() => onDismiss(alert.id)}
                                    className="text-slate-400 hover:text-slate-600 shrink-0 mt-0.5"
                                >
                                    <X size={14} />
                                </button>
                            )}
                        </motion.div>
                    );
                })}
            </AnimatePresence>
        </div>
    );
};

export default AlertBanner;
