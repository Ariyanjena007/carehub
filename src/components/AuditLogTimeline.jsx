import React from 'react';
import { motion } from 'framer-motion';
import { Syringe, AlertTriangle, Activity, UserCheck, Clock } from 'lucide-react';

const iconMap = {
    medicine: Syringe,
    alert: AlertTriangle,
    update: Activity,
    login: UserCheck,
};

const colorMap = {
    medicine: { dot: 'bg-blue-500', line: 'border-blue-200 dark:border-blue-800', text: 'text-blue-600' },
    alert: { dot: 'bg-red-500', line: 'border-red-200 dark:border-red-800', text: 'text-red-600' },
    update: { dot: 'bg-green-500', line: 'border-green-200 dark:border-green-800', text: 'text-green-600' },
    login: { dot: 'bg-slate-400', line: 'border-slate-200 dark:border-slate-700', text: 'text-slate-500' },
};

const defaultLog = [
    { id: 1, type: 'medicine', actor: 'Nurse Aisha', action: 'Administered Amoxicillin 500mg', time: '08:02 AM', patient: 'Sarah Jenkins' },
    { id: 2, type: 'alert', actor: 'System', action: 'Emergency SOS triggered — ICU-103', time: '09:34 AM', patient: 'Emma Wilson' },
    { id: 3, type: 'update', actor: 'Dr. Patel', action: 'Updated doctor notes in patient profile', time: '10:15 AM', patient: 'Sarah Jenkins' },
    { id: 4, type: 'medicine', actor: 'Nurse James', action: 'Administered Paracetamol 650mg', time: '02:05 PM', patient: 'Michael Chen' },
    { id: 5, type: 'login', actor: 'Admin', action: 'Role changed: Nurse → Dr. Williams (Doctor)', time: '03:30 PM', patient: '—' },
    { id: 6, type: 'alert', actor: 'System', action: 'BP threshold exceeded — 145/96 mmHg', time: '04:18 PM', patient: 'David Anderson' },
];

const AuditLogTimeline = ({ logs = defaultLog }) => {
    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2">
                <Clock size={16} className="text-blue-600" />
                <h3 className="font-bold text-slate-800 dark:text-white text-sm">Audit Log</h3>
                <span className="ml-auto text-xs px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full font-semibold">
                    {logs.length} events
                </span>
            </div>

            <div className="p-4 space-y-0">
                {logs.map((log, i) => {
                    const Icon = iconMap[log.type] || Activity;
                    const colors = colorMap[log.type] || colorMap.update;
                    const isLast = i === logs.length - 1;

                    return (
                        <motion.div
                            key={log.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.06 }}
                            className="flex gap-3"
                        >
                            {/* Timeline */}
                            <div className="flex flex-col items-center">
                                <div className={`w-7 h-7 rounded-full ${colors.dot} flex items-center justify-center shrink-0 shadow-sm`}>
                                    <Icon size={13} className="text-white" />
                                </div>
                                {!isLast && (
                                    <div className={`w-px flex-1 border-l-2 border-dashed ${colors.line} my-1`} />
                                )}
                            </div>

                            {/* Content */}
                            <div className={`pb-4 ${isLast ? '' : 'mb-0'} flex-1 min-w-0`}>
                                <div className="flex items-start justify-between gap-2 flex-wrap">
                                    <div>
                                        <p className="text-sm font-semibold text-slate-800 dark:text-white leading-tight">{log.action}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                            <span className={`font-medium ${colors.text}`}>{log.actor}</span>
                                            {log.patient !== '—' && ` · Patient: ${log.patient}`}
                                        </p>
                                    </div>
                                    <span className="text-xs text-slate-400 dark:text-slate-500 shrink-0">{log.time}</span>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
};

export default AuditLogTimeline;
