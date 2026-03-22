import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Heart, Calendar, CheckCircle, MessageCircle, User,
    Activity, Building2, AlertCircle
} from 'lucide-react';
import clsx from 'clsx';
import { alerts as globalAlerts } from '../data/mockData';
import HospitalGuard from '../components/HospitalGuard';
import { useHospital } from '../context/HospitalContext';
import { usePatients } from '../context/PatientContext';
import FamilyPatientDetailsModal from '../components/family/FamilyPatientDetailsModal';
import FamilyAIAssistant from '../components/family/FamilyAIAssistant';

const FamilyView = () => {
    const { selectedHospital } = useHospital();
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const { patients } = usePatients();
    const patient = patients[0] || {};
    const recoveryProgress = 75;
    
    const latestLogWithNote = (patient?.recoveryLogs || []).find(log => log.note);
    const latestNote = latestLogWithNote ? latestLogWithNote.note : "Responding very well to the new medication. We plan to start physical therapy tomorrow morning.";
    const noteAuthor = latestLogWithNote ? "- Nursing Staff" : "- Dr. Emily Stone";

    return (
        <HospitalGuard>
        <div className="max-w-5xl mx-auto space-y-8">
            {/* Header */}
            <div className="text-center space-y-2">
                {selectedHospital && (
                    <div className="inline-flex items-center gap-1.5 bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-1">
                        <Building2 size={12} />
                        {selectedHospital.name}
                    </div>
                )}
                <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Family Dashboard</h1>
                <p className="text-slate-500 dark:text-slate-400">Real-time updates for your loved one</p>
            </div>


            {/* ── Patient Status + sidebar ─────────────────────────────── */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Main Status Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="md:col-span-2 glass-card p-8 flex flex-col items-center text-center relative overflow-hidden"
                >
                    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-green-400 to-blue-500" />

                    <div className="w-48 h-48 rounded-full bg-green-50 dark:bg-green-900/20 flex items-center justify-center mb-6 ring-8 ring-green-100 dark:ring-green-900/30 relative">
                        <motion.div
                            animate={{ scale: [1, 1.05, 1] }}
                            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                            className="absolute inset-0 rounded-full bg-green-100 dark:bg-green-900/40 opacity-50"
                        />
                        <CheckCircle size={80} className="text-green-500 relative z-10" />
                    </div>

                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">
                        {patient?.name} is {patient?.status ? patient.status.charAt(0).toUpperCase() + patient.status.slice(1) : 'Stable'}
                    </h2>
                    <p className="text-slate-600 dark:text-slate-400 max-w-md">
                        {latestLogWithNote ? `Latest update at ${latestLogWithNote.time}: ${latestLogWithNote.status} status. Vital signs updated.` : `${patient?.name || 'The patient'} had a restful night. Vital signs are within normal ranges.`}
                    </p>

                    {/* Live vitals strip */}
                    <div className="mt-6 w-full max-w-md grid grid-cols-4 gap-3">
                        {[
                            { label: 'Heart Rate', value: `${patient?.vitals?.heartRate || '--'} bpm`, icon: Heart, color: 'text-red-500' },
                            { label: 'SpO₂', value: `${patient?.vitals?.spo2 || '--'}%`, icon: Activity, color: 'text-blue-500' },
                            { label: 'Temp', value: `${patient?.vitals?.temp || '--'}°F`, icon: Activity, color: 'text-orange-500' },
                            { label: 'BP', value: patient?.vitals?.bp || '--', icon: Activity, color: 'text-purple-500' },
                        ].map(({ label, value, icon: Icon, color }) => (
                            <div key={label} className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3 text-center">
                                <Icon size={14} className={`${color} mx-auto mb-1`} />
                                <p className="font-bold text-slate-800 dark:text-white text-sm">{value}</p>
                                <p className="text-slate-400 text-[10px] mt-0.5">{label}</p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-6 w-full max-w-md">
                        <div className="flex justify-between text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">
                            <span>Recovery Progress</span>
                            <span>{recoveryProgress}%</span>
                        </div>
                        <div className="h-4 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${recoveryProgress}%` }}
                                transition={{ duration: 1.5, delay: 0.5 }}
                                className="h-full bg-gradient-to-r from-green-400 to-blue-500 rounded-full"
                            />
                        </div>
                        <div className="flex items-center justify-between mt-2">
                            <p className="text-xs text-slate-400">Estimated discharge: 2 Days</p>
                            <button onClick={() => setShowDetailsModal(true)} 
                                className="px-4 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50 font-bold rounded-xl text-sm transition-colors flex items-center gap-1.5 border border-blue-200 dark:border-blue-800">
                                View Details <span className="text-xs">→</span>
                            </button>
                        </div>
                    </div>
                </motion.div>

                {/* Right Sidebar */}
                <div className="space-y-6">
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="glass-panel p-6"
                    >
                        <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                            <User size={18} className="text-blue-500" />
                            Latest Note
                        </h3>
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl text-sm text-blue-800 dark:text-blue-300 italic relative">
                            <MessageCircle size={16} className="absolute -top-2 -right-2 text-blue-300" />
                            "{latestNote}"
                            <div className="mt-2 font-semibold text-xs text-blue-600 dark:text-blue-400">
                                {noteAuthor} {latestLogWithNote && `(${latestLogWithNote.time})`}
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        className="glass-panel p-6"
                    >
                        <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                            <Calendar size={18} className="text-purple-500" />
                            Visiting Hours
                        </h3>
                        <ul className="text-sm space-y-3 text-slate-600 dark:text-slate-400">
                            <li className="flex justify-between">
                                <span>Morning</span>
                                <span className="font-semibold">10:00 - 12:00</span>
                            </li>
                            <li className="flex justify-between">
                                <span>Evening</span>
                                <span className="font-semibold">16:00 - 19:00</span>
                            </li>
                        </ul>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 }}
                        className="glass-panel p-6"
                    >
                        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-4">
                            <Activity size={16} className="text-blue-500" />
                            Recent Medicine & Vitals Alerts
                        </h3>
                        {patient?.alerts && patient.alerts.length > 0 ? (
                            <ul className="text-xs space-y-3">
                                {patient.alerts.slice(0, 4).map((alert) => (
                                    <li key={alert.id} className="flex gap-3 p-3 bg-white border border-slate-100 rounded-xl">
                                        <div className="mt-0.5">
                                            {alert.type === 'critical' ? (
                                                <AlertCircle size={14} className="text-red-500" />
                                            ) : alert.type === 'warning' ? (
                                                <AlertCircle size={14} className="text-amber-500" />
                                            ) : (
                                                <CheckCircle size={14} className="text-blue-500" />
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-semibold text-slate-800">{alert.message}</p>
                                            <p className="text-slate-400 mt-1">{alert.time}</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-slate-500 text-sm">No recent alerts</p>
                        )}
                        <button onClick={() => setShowDetailsModal(true)} className="w-full mt-4 py-2 text-blue-600 font-bold text-xs bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors">
                            View Full Details
                        </button>
                    </motion.div>
                </div>
            </div>
        </div>
        
        <FamilyPatientDetailsModal isOpen={showDetailsModal} onClose={() => setShowDetailsModal(false)} patient={patient} />
        {patient && patient.id && <FamilyAIAssistant patient={patient} />}
        </HospitalGuard>
    );
};

export default FamilyView;
