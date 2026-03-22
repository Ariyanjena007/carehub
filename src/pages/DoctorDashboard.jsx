import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Activity, Heart, Thermometer, Wind, AlertTriangle, CheckCircle, AlertCircle,
    ChevronDown, ChevronUp, Bell, Building2, UserPlus, LogOut
} from 'lucide-react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import clsx from 'clsx';
import { alerts } from '../data/mockData';
import { usePatients } from '../context/PatientContext';
import EmergencySOSButton from '../components/EmergencySOSButton';
import PatientHistory from '../components/PatientHistory';
import ReportDownloader from '../components/ReportDownloader';
import MedicineScanner from '../components/MedicineScanner';
import AIStatusPanel from '../components/AIStatusPanel';
import AlertBanner from '../components/AlertBanner';
import AuditLogTimeline from '../components/AuditLogTimeline';
import HospitalGuard from '../components/HospitalGuard';
import AddPatientModal from '../components/AddPatientModal';
import DischargePatientModal from '../components/DischargePatientModal';
import { useHospital } from '../context/HospitalContext';

const StatusBadge = ({ status }) => {
    const styles = {
        stable: 'bg-green-100 text-green-700 ring-green-500/20',
        warning: 'bg-yellow-100 text-yellow-700 ring-yellow-500/20',
        critical: 'bg-red-100 text-red-700 ring-red-500/20 animate-pulse'
    };
    const icons = { stable: CheckCircle, warning: AlertCircle, critical: AlertTriangle };
    const Icon = icons[status] || AlertCircle;
    return (
        <span className={clsx("flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ring-1", styles[status])}>
            <Icon size={12} />
            {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
    );
};

const PatientCard = ({ patient, onSelect, selected }) => {
    const isCritical = patient.status === 'critical';
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={() => onSelect(patient)}
            className={clsx(
                "glass-panel p-5 transition-all duration-300 hover:shadow-xl group cursor-pointer relative overflow-hidden",
                isCritical ? "border-red-300 bg-red-50/50" : "hover:border-blue-300",
                selected ? "ring-2 ring-blue-500" : ""
            )}
        >
            {isCritical && (
                <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-red-500/20 to-transparent -mr-8 -mt-8 rounded-full blur-xl animate-pulse" />
            )}
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="font-bold text-slate-800 dark:text-white text-lg group-hover:text-blue-600 transition-colors">{patient.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{patient.condition}</p>
                </div>
                <StatusBadge status={patient.status} />
            </div>
            <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-slate-500 text-xs"><Heart size={14} className="text-red-500" /> HR</div>
                    <span className="text-xl font-bold text-slate-800 dark:text-white">{patient.vitals.heartRate} <span className="text-xs font-normal text-slate-400">bpm</span></span>
                </div>
                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-slate-500 text-xs"><Activity size={14} className="text-blue-500" /> BP</div>
                    <span className="text-xl font-bold text-slate-800 dark:text-white">{patient.vitals.bp}</span>
                </div>
                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-slate-500 text-xs"><Wind size={14} className="text-cyan-500" /> SpO2</div>
                    <span className="text-xl font-bold text-slate-800 dark:text-white">{patient.vitals.spo2}%</span>
                </div>
                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-slate-500 text-xs"><Thermometer size={14} className="text-orange-500" /> Temp</div>
                    <span className="text-xl font-bold text-slate-800 dark:text-white">{patient.vitals.temp}°</span>
                </div>
            </div>
            <div className="h-16 w-full mt-2">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={patient.trend.map((val, i) => ({ i, val }))}>
                        <Line type="monotone" dataKey="val" stroke={isCritical ? '#EF4444' : '#2563EB'} strokeWidth={2} dot={false} isAnimationActive />
                    </LineChart>
                </ResponsiveContainer>
            </div>
            <div className="mt-3 flex justify-between items-center border-t border-slate-100 dark:border-slate-700 pt-3">
                <span className="text-xs font-medium text-slate-400">{patient.room}</span>
                <span className="text-xs font-medium text-blue-600">View Details →</span>
            </div>
        </motion.div>
    );
};

// Medicine Reminder Banner
const MedicineReminder = ({ onDismiss }) => (
    <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="flex items-center gap-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-xl px-4 py-3"
    >
        <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/40 rounded-full flex items-center justify-center shrink-0">
            <Bell size={15} className="text-blue-600 animate-bounce" />
        </div>
        <div className="flex-1">
            <p className="text-sm font-semibold text-blue-800 dark:text-blue-300">⏰ Medicine due in 10 minutes</p>
            <p className="text-xs text-blue-600 dark:text-blue-400">Metoprolol 25mg — Sarah Jenkins (ICU-101)</p>
        </div>
        <button onClick={onDismiss} className="text-blue-400 hover:text-blue-600 text-xs font-semibold">Dismiss</button>
    </motion.div>
);

const DoctorDashboard = () => {
    const { selectedHospital } = useHospital();
    const { patients } = usePatients();
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [showHistory, setShowHistory] = useState(false);
    const [showAudit, setShowAudit] = useState(false);
    const [reminderVisible, setReminderVisible] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showDischargeModal, setShowDischargeModal] = useState(false);
    const [dashboardAlerts, setDashboardAlerts] = useState([
        { id: 1, type: 'info', message: 'ICU-101: Routine vitals check completed', sub: '08:05 AM' },
    ]);

    const dismissAlert = (id) => setDashboardAlerts(prev => prev.filter(a => a.id !== id));

    return (
        <HospitalGuard>
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    {selectedHospital && (
                        <div className="inline-flex items-center gap-1.5 bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-1">
                            <Building2 size={12} />
                            {selectedHospital.name}
                        </div>
                    )}
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white">ICU Monitoring Dashboard</h1>
                    <p className="text-slate-500 dark:text-slate-400">Real-time patient vitals and alert system</p>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                    <div className="bg-white dark:bg-slate-700 px-4 py-2 rounded-xl shadow-sm border border-slate-200 dark:border-slate-600 flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        <span className="text-sm font-medium text-slate-600 dark:text-slate-300">System Live</span>
                    </div>

                    {/* Add Patient Button */}
                    <motion.button
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold rounded-xl shadow-md shadow-cyan-500/20 transition-all text-sm"
                    >
                        <UserPlus size={16} />
                        Add Patient
                    </motion.button>

                    {/* Discharge Patient Button */}
                    <motion.button
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setShowDischargeModal(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white font-semibold rounded-xl shadow-md shadow-orange-500/20 transition-all text-sm"
                    >
                        <LogOut size={16} />
                        Discharge Patient
                    </motion.button>

                    <MedicineScanner patientName={selectedPatient?.name || 'Unknown'} />
                    <ReportDownloader patient={selectedPatient || patients[0]} />
                    <EmergencySOSButton patientName={selectedPatient?.name || 'All Patients'} />
                </div>
            </div>

            {/* Medicine Reminder */}
            <AnimatePresence>
                {reminderVisible && <MedicineReminder onDismiss={() => setReminderVisible(false)} />}
            </AnimatePresence>

            {/* Alert Banner */}
            <AlertBanner alerts={dashboardAlerts} onDismiss={dismissAlert} />

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Patient Cards */}
                <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {patients.length === 0 ? (
                        <div className="col-span-3 flex flex-col items-center justify-center py-16 text-slate-400">
                            <UserPlus size={40} className="mb-3 opacity-40" />
                            <p className="font-semibold text-lg">No patients admitted</p>
                            <p className="text-sm">Click "Add Patient" to admit a new patient.</p>
                        </div>
                    ) : (
                        patients.map(patient => (
                            <PatientCard
                                key={patient.id}
                                patient={patient}
                                selected={selectedPatient?.id === patient.id}
                                onSelect={(p) => {
                                    setSelectedPatient(p);
                                    setShowHistory(false);
                                }}
                            />
                        ))
                    )}
                </div>

                {/* Right Sidebar */}
                <div className="space-y-5">
                    {/* Active Alerts */}
                    <div className="glass-card p-5">
                        <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                            <AlertTriangle size={18} className="text-yellow-500" />
                            Active Alerts
                        </h3>
                        <div className="space-y-3">
                            {alerts.map(alert => (
                                <div key={alert.id} className={clsx(
                                    "p-3 rounded-lg border-l-4 text-sm",
                                    alert.type === 'critical' ? "bg-red-50 dark:bg-red-900/20 border-red-500" :
                                        alert.type === 'warning' ? "bg-yellow-50 dark:bg-yellow-900/20 border-yellow-500" :
                                            "bg-blue-50 dark:bg-blue-900/20 border-blue-500"
                                )}>
                                    <p className="font-semibold text-slate-800 dark:text-slate-200">{alert.message}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{alert.time}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* AI Status Panel */}
                    <AIStatusPanel />

                    {/* AI Risk Assessment */}
                    <div className="glass-card p-5 bg-gradient-to-br from-blue-600 to-cyan-600 text-white">
                        <h3 className="font-bold mb-2">AI Risk Assessment</h3>
                        <p className="text-sm text-blue-100 mb-4">
                            Patient <span className="font-bold text-white">Emma Wilson</span> shows signs of rapid deterioration. Recommended immediate review.
                        </p>
                        <button className="w-full bg-white/20 hover:bg-white/30 backdrop-blur-md py-2 rounded-lg text-sm font-semibold transition-colors">
                            View AI Analysis
                        </button>
                    </div>

                    {/* Patient Count */}
                    <div className="glass-card p-4 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold text-lg">
                            {patients.length}
                        </div>
                        <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">Active Patients</p>
                            <p className="font-bold text-slate-800 dark:text-white text-sm">Currently Admitted</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Patient Profile Section */}
            {selectedPatient && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden"
                >
                    {/* Profile Header */}
                    <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-700">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                                {selectedPatient.name.charAt(0)}
                            </div>
                            <div>
                                <h2 className="font-bold text-slate-800 dark:text-white">{selectedPatient.name}</h2>
                                <p className="text-xs text-slate-500 dark:text-slate-400">{selectedPatient.condition} · {selectedPatient.room} · Age {selectedPatient.age}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setShowHistory(!showHistory)}
                                className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 px-3 py-2 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                            >
                                {showHistory ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                {showHistory ? 'Hide History' : 'Patient History'}
                            </button>
                        </div>
                    </div>

                    {/* Patient History */}
                    <AnimatePresence>
                        {showHistory && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden"
                            >
                                <div className="p-5">
                                    <PatientHistory patient={selectedPatient} />
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            )}

            {/* Audit Log Section */}
            <div>
                <button
                    onClick={() => setShowAudit(!showAudit)}
                    className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 mb-3 transition-colors"
                >
                    {showAudit ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    Activity Audit Log
                </button>
                <AnimatePresence>
                    {showAudit && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                        >
                            <AuditLogTimeline />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>

        {/* Modals */}
        <AddPatientModal isOpen={showAddModal} onClose={() => setShowAddModal(false)} />
        <DischargePatientModal isOpen={showDischargeModal} onClose={() => setShowDischargeModal(false)} />
        </HospitalGuard>
    );
};

export default DoctorDashboard;
