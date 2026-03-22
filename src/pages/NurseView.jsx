import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Bell, AlertTriangle, UserPlus, LogOut, Camera, Activity,
    FileText, User, Clock, CheckCircle, XCircle, Pill,
    Siren, ChevronRight, BedDouble, Heart, Wind, Thermometer,
    X, MessageSquare, Calendar, Building2, PhoneCall, Clock3,
    Utensils, HeartPulse
} from 'lucide-react';
import clsx from 'clsx';
import { usePatients } from '../context/PatientContext';
import { useHospital } from '../context/HospitalContext';
import { alerts as globalAlerts } from '../data/mockData';
import HospitalGuard from '../components/HospitalGuard';
import AddPatientModal from '../components/AddPatientModal';
import DischargePatientModal from '../components/DischargePatientModal';
import MedicineVerificationCamera from '../components/nurse/MedicineVerificationCamera';
import VitalsUpdateModal from '../components/nurse/VitalsUpdateModal';
import NurseNotesModal from '../components/nurse/NurseNotesModal';
import SOSModal from '../components/nurse/SOSModal';
import FoodLogModal from '../components/nurse/FoodLogModal';
import RecoveryLogModal from '../components/nurse/RecoveryLogModal';
import NurseAIAssistant from '../components/nurse/NurseAIAssistant';

// ─── Mock data ───────────────────────────────────────────────
const NURSE = { name: 'Priya Sharma', id: 'N-2041', shift: 'Morning Shift', shiftTime: '6:00 AM – 2:00 PM', dept: 'ICU Ward B' };

const MEDICINE_REMINDERS = [
    { id: 1, patientName: 'Rahul Sharma', room: 'ICU-101', medicine: 'Paracetamol 500mg', time: '10:30 AM', minutesLeft: 5, status: 'due_soon' },
    { id: 2, patientName: 'Emma Wilson', room: 'ICU-103', medicine: 'Furosemide 40mg', time: '11:00 AM', minutesLeft: 35, status: 'upcoming' },
    { id: 3, patientName: 'Michael Chen', room: 'ICU-102', medicine: 'Amlodipine 5mg', time: '09:00 AM', minutesLeft: -90, status: 'overdue' },
];

const INIT_NOTIFICATIONS = [
    { id: 1, type: 'medicine', msg: 'Medicine due: Paracetamol for Rahul Sharma', time: '10:25 AM', read: false },
    { id: 2, type: 'emergency', msg: 'Emergency alert from ICU-103 — critical SpO₂', time: '09:55 AM', read: false },
    { id: 3, type: 'doctor', msg: 'Dr. Mehta: Please monitor Emma Wilson closely', time: '09:30 AM', read: true },
    { id: 4, type: 'patient', msg: 'Patient Robert Taylor vitals updated', time: '09:10 AM', read: true },
];

const INIT_TIMELINE = [
    { id: 1, time: '10:00 AM', action: 'Medicine administered', detail: 'Metoprolol 25mg — Sarah Jenkins', icon: 'pill' },
    { id: 2, time: '10:15 AM', action: 'Vitals updated', detail: 'ICU-104 — Robert Taylor', icon: 'activity' },
    { id: 3, time: '10:30 AM', action: 'Doctor notified', detail: 'Dr. Mehta — Emma Wilson (critical)', icon: 'phone' },
    { id: 4, time: '09:45 AM', action: 'Nurse note added', detail: 'Patient requested water', icon: 'note' },
];

// ─── Sub-components ──────────────────────────────────────────

const statusConfig = {
    stable: { label: 'Stable', bg: 'bg-green-100', text: 'text-green-700', dot: 'bg-green-500' },
    warning: { label: 'Warning', bg: 'bg-yellow-100', text: 'text-yellow-700', dot: 'bg-yellow-500' },
    critical: { label: 'Critical', bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500 animate-pulse' },
};

const PatientCard = ({ patient, onViewProfile, onScanMedicine, onUpdateVitals, onAddNote, onLogFood, onLogRecovery }) => {
    const cfg = statusConfig[patient.status] || statusConfig.stable;
    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all p-5"
        >
            {/* Top row */}
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                    <div className="w-11 h-11 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md shadow-blue-200 shrink-0">
                        {patient.name.charAt(0)}
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800 text-base leading-tight">{patient.name}</h3>
                        <div className="flex items-center gap-1.5 mt-0.5">
                            <BedDouble size={12} className="text-slate-400" />
                            <span className="text-xs text-slate-500 font-medium">{patient.room}</span>
                        </div>
                    </div>
                </div>
                <span className={clsx('flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold', cfg.bg, cfg.text)}>
                    <span className={clsx('w-1.5 h-1.5 rounded-full', cfg.dot)} />
                    {cfg.label}
                </span>
            </div>

            {/* Vitals mini row */}
            <div className="grid grid-cols-3 gap-2 mb-3">
                {[
                    { icon: Heart, value: `${patient.vitals.heartRate}bpm`, color: 'text-red-500' },
                    { icon: Wind, value: `${patient.vitals.spo2}%`, color: 'text-cyan-500' },
                    { icon: Thermometer, value: `${patient.vitals.temp}°`, color: 'text-orange-500' },
                ].map(({ icon: Icon, value, color }) => (
                    <div key={value} className="bg-gray-50 rounded-xl p-2 flex items-center gap-1.5">
                        <Icon size={13} className={color} />
                        <span className="text-xs font-bold text-slate-700">{value}</span>
                    </div>
                ))}
            </div>

            {/* Medicine times */}
            <div className="flex gap-2 mb-4">
                <div className="flex-1 bg-blue-50 rounded-xl px-3 py-1.5">
                    <p className="text-[10px] text-blue-500 font-semibold uppercase">Last Med</p>
                    <p className="text-xs font-bold text-blue-800">09:00 AM</p>
                </div>
                <div className="flex-1 bg-green-50 rounded-xl px-3 py-1.5">
                    <p className="text-[10px] text-green-500 font-semibold uppercase">Next Med</p>
                    <p className="text-xs font-bold text-green-800">13:00 PM</p>
                </div>
            </div>

            {/* Action buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <button onClick={() => onViewProfile(patient)}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors shadow-sm">
                    <User size={13} /> View Profile
                </button>
                <button onClick={() => onScanMedicine(patient)}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition-colors shadow-sm">
                    <Camera size={13} /> Scan Medicine
                </button>
                <button onClick={() => onLogRecovery(patient)}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition-colors shadow-sm">
                    <HeartPulse size={13} /> Recovery History
                </button>
                <button onClick={() => onLogFood(patient)}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition-colors shadow-sm">
                    <Utensils size={13} /> Log Food
                </button>
                <button onClick={() => onUpdateVitals(patient)}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors shadow-sm">
                    <Activity size={13} /> Update Vitals
                </button>
                <button onClick={() => onAddNote(patient)}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold transition-colors shadow-sm">
                    <FileText size={13} /> Add Note
                </button>
            </div>
        </motion.div>
    );
};

const MedicineReminderCard = ({ reminder, onAdminister, onSnooze }) => {
    const statusMap = {
        overdue: { bg: 'bg-red-50 border-red-300', badge: 'bg-red-600', label: `${Math.abs(reminder.minutesLeft)}m overdue`, text: 'text-red-700' },
        due_soon: { bg: 'bg-amber-50 border-amber-300', badge: 'bg-amber-500', label: `Due in ${reminder.minutesLeft} min`, text: 'text-amber-700' },
        upcoming: { bg: 'bg-blue-50 border-blue-200', badge: 'bg-blue-500', label: `In ${reminder.minutesLeft} min`, text: 'text-blue-700' },
    };
    const s = statusMap[reminder.status];
    return (
        <div className={clsx('border-2 rounded-2xl p-4 space-y-3', s.bg)}>
            <div className="flex items-start justify-between">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <Pill size={14} className={s.text} />
                        <span className="font-bold text-slate-800 text-sm">{reminder.patientName}</span>
                        <span className="text-xs text-slate-500">({reminder.room})</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-700">{reminder.medicine}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                        <Clock3 size={12} className="text-slate-400" />
                        <span className="text-xs text-slate-500">{reminder.time}</span>
                    </div>
                </div>
                <span className={clsx('text-white text-xs font-bold px-2.5 py-1 rounded-full', s.badge)}>
                    {s.label}
                </span>
            </div>
            <div className="flex gap-2">
                <button onClick={() => onAdminister(reminder)}
                    className="flex-1 py-2 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5">
                    <CheckCircle size={13} /> Administer Medicine
                </button>
                <button onClick={() => onSnooze(reminder)}
                    className="px-4 py-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 text-xs font-semibold rounded-xl transition-colors">
                    Snooze
                </button>
            </div>
        </div>
    );
};

const NotificationItem = ({ notif, onRead }) => {
    const typeConfig = {
        medicine: { icon: Pill, color: 'bg-blue-100 text-blue-600' },
        emergency: { icon: AlertTriangle, color: 'bg-red-100 text-red-600' },
        doctor: { icon: PhoneCall, color: 'bg-purple-100 text-purple-600' },
        patient: { icon: User, color: 'bg-green-100 text-green-600' },
    };
    const { icon: Icon, color } = typeConfig[notif.type] || typeConfig.patient;
    return (
        <div onClick={() => onRead(notif.id)}
            className={clsx('flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-colors',
                notif.read ? 'bg-white hover:bg-gray-50' : 'bg-blue-50 hover:bg-blue-100/70')}>
            <div className={clsx('w-8 h-8 rounded-xl flex items-center justify-center shrink-0', color)}>
                <Icon size={15} />
            </div>
            <div className="flex-1 min-w-0">
                <p className={clsx('text-xs leading-snug', notif.read ? 'text-slate-600' : 'text-slate-800 font-semibold')}>{notif.msg}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">{notif.time}</p>
            </div>
            {!notif.read && <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 shrink-0" />}
        </div>
    );
};

const TimelineItem = ({ item, last }) => {
    const iconMap = {
        pill: { Icon: Pill, color: 'bg-green-100 text-green-600' },
        activity: { Icon: Activity, color: 'bg-blue-100 text-blue-600' },
        phone: { Icon: PhoneCall, color: 'bg-purple-100 text-purple-600' },
        note: { Icon: FileText, color: 'bg-amber-100 text-amber-600' },
    };
    const { Icon, color } = iconMap[item.icon] || iconMap.note;
    return (
        <div className="flex gap-3">
            <div className="flex flex-col items-center">
                <div className={clsx('w-8 h-8 rounded-xl flex items-center justify-center shrink-0', color)}>
                    <Icon size={15} />
                </div>
                {!last && <div className="w-0.5 bg-gray-200 flex-1 my-1" />}
            </div>
            <div className="pb-4 flex-1">
                <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-800 text-sm">{item.action}</span>
                    <span className="text-[11px] text-slate-400 bg-gray-100 px-2 py-0.5 rounded-full">{item.time}</span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{item.detail}</p>
            </div>
        </div>
    );
};

// ─── Patient Profile Modal ───────────────────────────────────
const PatientProfileModal = ({ patient, isOpen, onClose }) => (
    <AnimatePresence>
        {isOpen && patient && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4"
                style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
                onClick={e => e.target === e.currentTarget && onClose()}>
                <motion.div initial={{ scale: 0.92, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.92, opacity: 0, y: 20 }}
                    className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
                    <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center text-white font-black text-2xl">
                                {patient.name.charAt(0)}
                            </div>
                            <div>
                                <h2 className="font-bold text-white text-xl">{patient.name}</h2>
                                <p className="text-blue-200 text-sm">{patient.condition} · Age {patient.age}</p>
                            </div>
                        </div>
                        <button onClick={onClose} className="text-white/70 hover:text-white p-2 rounded-xl hover:bg-white/10">
                            <X size={18} />
                        </button>
                    </div>
                    <div className="p-6 space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                ['Room / Ward', patient.room],
                                ['Status', patient.status?.toUpperCase()],
                                ['Heart Rate', `${patient.vitals?.heartRate} bpm`],
                                ['Blood Pressure', patient.vitals?.bp],
                                ['SpO₂', `${patient.vitals?.spo2}%`],
                                ['Temperature', `${patient.vitals?.temp}°F`],
                            ].map(([label, val]) => (
                                <div key={label} className="bg-gray-50 rounded-xl p-3">
                                    <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide">{label}</p>
                                    <p className="font-bold text-slate-700 text-sm mt-0.5">{val}</p>
                                </div>
                            ))}
                        </div>
                        {patient.alerts?.length > 0 && (
                            <div className="bg-red-50 border border-red-200 rounded-2xl p-3">
                                <p className="text-xs font-bold text-red-600 uppercase tracking-wide mb-2 flex items-center gap-1">
                                    <AlertTriangle size={12} /> Active Alerts
                                </p>
                                {patient.alerts.map(a => (
                                    <div key={a} className="text-xs text-red-700 flex items-center gap-1.5">
                                        <span className="w-1.5 h-1.5 bg-red-500 rounded-full" />{a}
                                    </div>
                                ))}
                            </div>
                        )}
                        <button onClick={onClose} className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition-colors">
                            Close
                        </button>
                    </div>
                </motion.div>
            </motion.div>
        )}
    </AnimatePresence>
);

// ─── Main NurseView ──────────────────────────────────────────
const NurseView = () => {
    const { selectedHospital } = useHospital();
    const { patients, addFoodLog, addRecoveryLog, addNote } = usePatients();

    // Modal states
    const [showAddModal, setShowAddModal] = useState(false);
    const [showDischargeModal, setShowDischargeModal] = useState(false);
    const [showCamera, setShowCamera] = useState(false);
    const [showVitals, setShowVitals] = useState(false);
    const [showNotes, setShowNotes] = useState(false);
    const [showSOS, setShowSOS] = useState(false);
    const [showProfile, setShowProfile] = useState(false);
    const [showFoodLog, setShowFoodLog] = useState(false);
    const [showRecoveryLog, setShowRecoveryLog] = useState(false);

    // Active patient for context actions
    const [activePatient, setActivePatient] = useState(null);
    const [scanExpectedMedicine, setScanExpectedMedicine] = useState(null);

    // Data states
    const [reminders, setReminders] = useState(MEDICINE_REMINDERS);
    const [notifications, setNotifications] = useState(INIT_NOTIFICATIONS);
    const [timeline, setTimeline] = useState(INIT_TIMELINE);
    const [sosTriggered, setSosTriggered] = useState(false);
    const [activeTab, setActiveTab] = useState('patients'); // patients | medicines | notifications | timeline
    const [notifOpen, setNotifOpen] = useState(false);

    // Time
    const [time, setTime] = useState(new Date());
    useEffect(() => { const t = setInterval(() => setTime(new Date()), 60000); return () => clearInterval(t); }, []);

    const unreadCount = notifications.filter(n => !n.read).length;

    const addToTimeline = (action, detail, icon = 'note') => {
        const now = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        setTimeline(prev => [{ id: Date.now(), time: now, action, detail, icon }, ...prev]);
    };

    const handleAdminister = (reminderOrMedicine) => {
        const medName = reminderOrMedicine.medicine || reminderOrMedicine.name;
        const patName = reminderOrMedicine.patientName || (activePatient ? activePatient.name : 'Unknown Patient');

        addToTimeline('Medicine administered', `${medName} — ${patName}`, 'pill');
        if (reminderOrMedicine.id) {
            setReminders(prev => prev.filter(r => r.id !== reminderOrMedicine.id));
        }
        
        const nowStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        
        setNotifications(prev => [{
            id: Date.now(), type: 'medicine',
            msg: `Medicine administered: ${medName} for ${patName} (AI Verified)`,
            time: nowStr,
            read: false
        }, ...prev]);

        // Push global alert for Doctor/Family
        globalAlerts.unshift({ 
            id: Date.now(), 
            type: 'info', 
            message: `Administered verified medicine: ${medName} to ${patName}`, 
            time: 'Just now' 
        });

        // Add to patient history
        if (activePatient) {
            addNote(activePatient.id, `Administered verified medicine: ${medName}`);
        }
    };

    const handleCameraAlert = (medicine, scenario) => {
        const patName = activePatient ? activePatient.name : 'Unknown Patient';
        const msg = scenario === 'notPrescribed' 
                    ? `ALERT: Attempt to administer unprescribed medicine (${medicine.name}) to ${patName}`
                    : `CRITICAL ALERT: Dangerous medicine (${medicine.name}) scanned for ${patName}`;
        
        // Add to Nurse Timeline
        addToTimeline('Medicine Alert', msg, 'phone');
        
        // Add Nurse Notification
        setNotifications(prev => [{
            id: Date.now(), type: 'emergency',
            msg,
            time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
            read: false
        }, ...prev]);

        // Push global alert
        globalAlerts.unshift({ 
            id: Date.now(), 
            type: scenario === 'dangerous' ? 'critical' : 'warning', 
            message: msg, 
            time: 'Just now' 
        });

        // Add to patient history
        if (activePatient) {
            addNote(activePatient.id, msg);
        }

        // Trigger SOS
        setSosTriggered(true);
        setTimeout(() => setSosTriggered(false), 8000);
    };

    const handleSnooze = (reminder) => {
        setReminders(prev => prev.map(r => r.id === reminder.id ? { ...r, minutesLeft: r.minutesLeft + 15 } : r));
    };

    const handleSOSConfirm = () => {
        setSosTriggered(true);
        addToTimeline('Emergency SOS triggered', 'All ICU staff alerted', 'phone');
        setNotifications(prev => [{
            id: Date.now(), type: 'emergency',
            msg: '🚨 Emergency SOS triggered — staff alerted',
            time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
            read: false
        }, ...prev]);
        setTimeout(() => setSosTriggered(false), 8000);
    };

    const handleVitalsSave = (vitals) => {
        if (activePatient) {
            addToTimeline('Vitals updated', `${activePatient.name} — ${activePatient.room}`, 'activity');
            addRecoveryLog(activePatient.id, {
                time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                status: activePatient.status,
                heartRate: vitals.heartRate,
                bp: vitals.bp,
                spo2: vitals.spo2,
                temp: vitals.temp,
                note: 'Vitals updated directly.'
            });
        }
    };

    const handleNoteSave = (note) => {
        if (activePatient) {
            addToTimeline('Nurse note added', `${activePatient.name}: "${note.substring(0, 40)}..."`, 'note');
            addNote(activePatient.id, note);
        }
    };

    const handleFoodSave = (food) => {
        if (activePatient) {
            addToTimeline('Patient Food Logged', `${activePatient.name}: ${food.dishName}`, 'note');
            addFoodLog(activePatient.id, food);
        }
    };

    const handleRecoverySave = (log) => {
        if (activePatient) {
            addToTimeline('Recovery History updated', `${activePatient.name} — Status: ${log.status}`, 'activity');
            addRecoveryLog(activePatient.id, log);
        }
    };

    const openScan = (patient, medicine = null) => { 
        setActivePatient(patient); 
        setScanExpectedMedicine(medicine);
        setShowCamera(true); 
    };
    const openVitals = (patient) => { setActivePatient(patient); setShowVitals(true); };
    const openNotes = (patient) => { setActivePatient(patient); setShowNotes(true); };
    const openProfile = (patient) => { setActivePatient(patient); setShowProfile(true); };
    const openFoodLog = (patient) => { setActivePatient(patient); setShowFoodLog(true); };
    const openRecoveryLog = (patient) => { setActivePatient(patient); setShowRecoveryLog(true); };

    const tabs = [
        { key: 'patients', label: 'Patients', count: patients.length },
        { key: 'medicines', label: 'Medicines', count: reminders.filter(r => r.status !== 'upcoming').length },
        { key: 'notifications', label: 'Alerts', count: unreadCount },
        { key: 'timeline', label: 'Timeline', count: null },
    ];

    return (
        <HospitalGuard>
            <div className="min-h-screen bg-gray-50 font-sans">

                {/* ── SOS Emergency Banner ── */}
                <AnimatePresence>
                    {sosTriggered && (
                        <motion.div
                            initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -60, opacity: 0 }}
                            className="fixed top-0 left-0 right-0 z-[60] bg-red-600 text-white px-6 py-3 flex items-center justify-between shadow-lg"
                        >
                            <div className="flex items-center gap-3">
                                <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 0.7 }}>
                                    <AlertTriangle size={22} />
                                </motion.div>
                                <span className="font-black text-sm tracking-wide">🚨 EMERGENCY SOS ACTIVE — All ICU staff have been alerted!</span>
                            </div>
                            <button onClick={() => setSosTriggered(false)} className="text-white/80 hover:text-white p-1">
                                <X size={18} />
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* ── HEADER ── */}
                <header className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-30">
                    <div className="max-w-7xl mx-auto px-4 py-3">
                        <div className="flex items-center justify-between gap-3">
                            {/* Brand + nurse info */}
                            <div className="flex items-center gap-3">
                                <div className="w-11 h-11 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl flex items-center justify-center shadow-md shadow-blue-200 shrink-0">
                                    <span className="text-white font-black text-base">C</span>
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h1 className="font-black text-slate-800 text-base leading-none">CARE HUB</h1>
                                        {selectedHospital && (
                                            <span className="hidden sm:flex items-center gap-1 bg-blue-50 text-blue-600 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                                                <Building2 size={9} />{selectedHospital.name}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-[11px] text-slate-400 mt-0.5">Live ICU Monitoring · Nurse Dashboard</p>
                                </div>
                            </div>

                            {/* Nurse + shift */}
                            <div className="hidden md:flex items-center gap-3 bg-blue-50 px-4 py-2.5 rounded-2xl">
                                <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-sm">
                                    {NURSE.name.charAt(0)}
                                </div>
                                <div>
                                    <p className="font-bold text-slate-800 text-sm">{NURSE.name}</p>
                                    <p className="text-xs text-slate-500">{NURSE.shift} · {NURSE.dept}</p>
                                </div>
                            </div>

                            {/* Clock */}
                            <div className="hidden sm:flex items-center gap-1.5 bg-gray-100 px-3 py-2 rounded-xl">
                                <Clock size={13} className="text-slate-400" />
                                <span className="text-sm font-bold text-slate-700 font-mono">
                                    {time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>

                            {/* Action group */}
                            <div className="flex items-center gap-2">
                                {/* Notification bell */}
                                <div className="relative">
                                    <button onClick={() => setNotifOpen(!notifOpen)}
                                        className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-xl flex items-center justify-center transition-colors relative">
                                        <Bell size={18} className="text-slate-600" />
                                        {unreadCount > 0 && (
                                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center">
                                                {unreadCount}
                                            </span>
                                        )}
                                    </button>

                                    {/* Notifications dropdown */}
                                    <AnimatePresence>
                                        {notifOpen && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                                                className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden"
                                            >
                                                <div className="p-3 border-b border-gray-100 flex items-center justify-between">
                                                    <h3 className="font-bold text-slate-800 text-sm">Notifications</h3>
                                                    <button onClick={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
                                                        className="text-xs text-blue-600 font-semibold hover:text-blue-700">Mark all read</button>
                                                </div>
                                                <div className="max-h-80 overflow-y-auto p-2 space-y-1">
                                                    {notifications.map(n => (
                                                        <NotificationItem key={n.id} notif={n}
                                                            onRead={id => setNotifications(prev => prev.map(x => x.id === id ? { ...x, read: true } : x))} />
                                                    ))}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>

                                {/* SOS */}
                                <motion.button
                                    whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                    onClick={() => setShowSOS(true)}
                                    className="flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-black rounded-xl shadow-md shadow-red-500/30 text-sm transition-all"
                                >
                                    <AlertTriangle size={15} /> SOS
                                </motion.button>
                            </div>
                        </div>
                    </div>
                </header>

                {/* ── Quick Actions Bar ── */}
                <div className="bg-white border-b border-gray-100">
                    <div className="max-w-7xl mx-auto px-4 py-3">
                        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-0.5">
                            {[
                                { label: 'AI Medicine Camera', icon: Camera, color: 'bg-purple-600', action: () => setShowCamera(true) },
                                { label: 'Update Vitals', icon: Activity, color: 'bg-emerald-600', action: () => { setActivePatient(patients[0] || null); setShowVitals(true); } },
                                { label: 'Add Nurse Note', icon: FileText, color: 'bg-amber-500', action: () => { setActivePatient(patients[0] || null); setShowNotes(true); } },
                                { label: 'Add Patient', icon: UserPlus, color: 'bg-blue-600', action: () => setShowAddModal(true) },
                                { label: 'Discharge Patient', icon: LogOut, color: 'bg-orange-600', action: () => setShowDischargeModal(true) },
                            ].map(({ label, icon: Icon, color, action }) => (
                                <motion.button key={label} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                                    onClick={action}
                                    className={clsx('flex items-center gap-2 px-4 py-2.5 text-white font-semibold rounded-xl text-xs whitespace-nowrap shadow-sm transition-all', color)}>
                                    <Icon size={14} />{label}
                                </motion.button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ── Shift info strip ── */}
                <div className="bg-blue-600 text-white">
                    <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center gap-4 overflow-x-auto text-xs">
                        <div className="flex items-center gap-1.5 shrink-0">
                            <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                            <span className="font-semibold">{NURSE.name}</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0 text-blue-200">
                            <Clock size={11} /><span>{NURSE.shiftTime}</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0 text-blue-200">
                            <Building2 size={11} /><span>{NURSE.dept}</span>
                        </div>
                        <div className="ml-auto flex items-center gap-1 shrink-0 text-blue-200">
                            <span className="font-bold text-white">{patients.length}</span> patients assigned
                        </div>
                    </div>
                </div>

                {/* ── Main Content ── */}
                <main className="max-w-7xl mx-auto px-4 py-6">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                        {/* LEFT: Tabs section (full width on mobile, 2/3 on desktop) */}
                        <div className="lg:col-span-2 space-y-5">
                            {/* Tab bar */}
                            <div className="bg-white rounded-2xl p-1.5 shadow-sm border border-gray-100 flex gap-1">
                                {tabs.map(tab => (
                                    <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                                        className={clsx(
                                            'flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5',
                                            activeTab === tab.key
                                                ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
                                                : 'text-slate-500 hover:text-slate-700 hover:bg-gray-50'
                                        )}>
                                        {tab.label}
                                        {tab.count != null && tab.count > 0 && (
                                            <span className={clsx('w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black',
                                                activeTab === tab.key ? 'bg-white/20 text-white' : 'bg-red-100 text-red-600')}>
                                                {tab.count}
                                            </span>
                                        )}
                                    </button>
                                ))}
                            </div>

                            {/* ── PATIENTS TAB ── */}
                            {activeTab === 'patients' && (
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h2 className="font-bold text-slate-800 text-base">
                                            Assigned Patients
                                            <span className="ml-2 text-xs font-semibold text-slate-400 bg-gray-100 px-2 py-0.5 rounded-full">{patients.length}</span>
                                        </h2>
                                    </div>
                                    {patients.length === 0 ? (
                                        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
                                            <UserPlus size={40} className="mx-auto text-slate-200 mb-3" />
                                            <p className="font-semibold text-slate-400">No patients assigned</p>
                                            <button onClick={() => setShowAddModal(true)}
                                                className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold">+ Add Patient</button>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            {patients.map(p => (
                                                <PatientCard key={p.id} patient={p}
                                                    onViewProfile={openProfile}
                                                    onScanMedicine={openScan}
                                                    onUpdateVitals={openVitals}
                                                    onAddNote={openNotes}
                                                    onLogFood={openFoodLog}
                                                    onLogRecovery={openRecoveryLog} />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* ── MEDICINES TAB ── */}
                            {activeTab === 'medicines' && (
                                <div className="space-y-4">
                                    <h2 className="font-bold text-slate-800 text-base">Medicine Reminders</h2>
                                    {reminders.length === 0 ? (
                                        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
                                            <Pill size={40} className="mx-auto text-slate-200 mb-3" />
                                            <p className="font-semibold text-slate-400">All medicines administered!</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {reminders.map(r => (
                                                <MedicineReminderCard key={r.id} reminder={r}
                                                    onAdminister={handleAdminister}
                                                    onSnooze={handleSnooze} />
                                            ))}
                                        </div>
                                    )}

                                    {/* AI Medicine Camera CTA */}
                                    <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl p-5 text-white">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <h3 className="font-bold text-lg">AI Medicine Verification</h3>
                                                <p className="text-purple-200 text-xs mt-1">Scan strip to verify medicine before administering</p>
                                            </div>
                                            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                                                <Camera size={24} />
                                            </div>
                                        </div>
                                        <button onClick={() => setShowCamera(true)}
                                            className="mt-4 w-full py-2.5 bg-white/20 hover:bg-white/30 rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2">
                                            <Camera size={16} /> Open Medicine Scanner
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* ── NOTIFICATIONS TAB ── */}
                            {activeTab === 'notifications' && (
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h2 className="font-bold text-slate-800 text-base">Notifications & Alerts</h2>
                                        <button onClick={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
                                            className="text-xs text-blue-600 font-semibold hover:text-blue-700">Mark all read</button>
                                    </div>
                                    <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-50 overflow-hidden">
                                        {notifications.map(n => (
                                            <div key={n.id} className="px-2 py-1">
                                                <NotificationItem notif={n}
                                                    onRead={id => setNotifications(prev => prev.map(x => x.id === id ? { ...x, read: true } : x))} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* ── TIMELINE TAB ── */}
                            {activeTab === 'timeline' && (
                                <div className="space-y-4">
                                    <h2 className="font-bold text-slate-800 text-base">Activity Timeline</h2>
                                    <div className="bg-white rounded-2xl border border-gray-100 p-5">
                                        {timeline.map((item, i) => (
                                            <TimelineItem key={item.id} item={item} last={i === timeline.length - 1} />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* RIGHT SIDEBAR */}
                        <div className="space-y-5">
                            {/* Priority Reminders Widget */}
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                                <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
                                    <Pill size={16} className="text-blue-600" />
                                    <h3 className="font-bold text-slate-800 text-sm">Upcoming Medicines</h3>
                                </div>
                                <div className="p-4 space-y-2.5">
                                    {reminders.slice(0, 3).map(r => {
                                        const isUrgent = r.status !== 'upcoming';
                                        return (
                                            <div key={r.id} className={clsx('flex items-center gap-3 p-3 rounded-xl',
                                                isUrgent ? 'bg-red-50 border border-red-100' : 'bg-gray-50')}>
                                                <div className={clsx('w-2 h-2 rounded-full shrink-0',
                                                    r.status === 'overdue' ? 'bg-red-500' :
                                                        r.status === 'due_soon' ? 'bg-amber-500 animate-pulse' : 'bg-blue-400')} />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs font-bold text-slate-700 truncate">{r.patientName}</p>
                                                    <p className="text-[11px] text-slate-500 truncate">{r.medicine}</p>
                                                </div>
                                                <span className="text-[11px] font-bold text-slate-500 shrink-0">{r.time}</span>
                                            </div>
                                        );
                                    })}
                                    {reminders.length === 0 && (
                                        <p className="text-xs text-slate-400 text-center py-3">All clear ✓</p>
                                    )}
                                </div>
                            </div>

                            {/* Quick Stats */}
                            <div className="grid grid-cols-2 gap-3">
                                {[
                                    { label: 'Assigned', value: patients.length, icon: User, color: 'from-blue-500 to-blue-600', shadow: 'shadow-blue-200' },
                                    { label: 'Critical', value: patients.filter(p => p.status === 'critical').length, icon: AlertTriangle, color: 'from-red-500 to-red-600', shadow: 'shadow-red-200' },
                                    { label: 'Med Due', value: reminders.filter(r => r.status !== 'upcoming').length, icon: Pill, color: 'from-amber-500 to-orange-500', shadow: 'shadow-amber-200' },
                                    { label: 'Stable', value: patients.filter(p => p.status === 'stable').length, icon: CheckCircle, color: 'from-green-500 to-emerald-500', shadow: 'shadow-green-200' },
                                ].map(({ label, value, icon: Icon, color, shadow }) => (
                                    <div key={label} className={clsx('bg-gradient-to-br text-white rounded-2xl p-4 shadow-lg', color, shadow)}>
                                        <Icon size={18} className="mb-1.5 opacity-80" />
                                        <p className="text-2xl font-black">{value}</p>
                                        <p className="text-xs font-semibold opacity-80">{label}</p>
                                    </div>
                                ))}
                            </div>

                            {/* Recent Timeline (compact) */}
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                                <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Clock size={15} className="text-blue-600" />
                                        <h3 className="font-bold text-slate-800 text-sm">Recent Actions</h3>
                                    </div>
                                    <button onClick={() => setActiveTab('timeline')}
                                        className="text-xs text-blue-600 font-semibold hover:text-blue-700">View all</button>
                                </div>
                                <div className="p-4 space-y-3">
                                    {timeline.slice(0, 3).map((item, i) => (
                                        <div key={item.id} className="flex items-start gap-2.5">
                                            <div className="text-[10px] text-slate-400 font-mono w-14 shrink-0 mt-0.5">{item.time}</div>
                                            <div>
                                                <p className="text-xs font-bold text-slate-700">{item.action}</p>
                                                <p className="text-[11px] text-slate-400 line-clamp-1">{item.detail}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Emergency Panel */}
                            <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-2xl p-5 text-white shadow-lg shadow-red-200">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                                        <AlertTriangle size={20} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-base">Emergency SOS</h3>
                                        <p className="text-red-200 text-xs">Alerts all ICU staff immediately</p>
                                    </div>
                                </div>
                                <motion.button
                                    whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                                    onClick={() => setShowSOS(true)}
                                    className="w-full py-3 bg-white text-red-600 font-black rounded-xl text-sm hover:bg-red-50 transition-colors shadow-md flex items-center justify-center gap-2"
                                >
                                    <AlertTriangle size={16} /> Trigger Emergency SOS
                                </motion.button>
                            </div>
                        </div>
                    </div>
                </main>
            </div>

            {/* ── Modals ── */}
            <AddPatientModal isOpen={showAddModal} onClose={() => setShowAddModal(false)} />
            <DischargePatientModal isOpen={showDischargeModal} onClose={() => setShowDischargeModal(false)} />
            <MedicineVerificationCamera 
                isOpen={showCamera} 
                onClose={() => setShowCamera(false)} 
                patientName={activePatient?.name} 
                expectedMedicine={scanExpectedMedicine}
                onAdminister={handleAdminister}
                onAlert={handleCameraAlert}
            />
            <VitalsUpdateModal isOpen={showVitals} onClose={() => setShowVitals(false)} patient={activePatient} patients={patients} onSave={handleVitalsSave} />
            <NurseNotesModal isOpen={showNotes} onClose={() => setShowNotes(false)} patient={activePatient} patients={patients} onSave={handleNoteSave} />
            <SOSModal isOpen={showSOS} onClose={() => setShowSOS(false)} onConfirm={handleSOSConfirm} />
            <PatientProfileModal patient={activePatient} isOpen={showProfile} onClose={() => setShowProfile(false)} />
            <FoodLogModal isOpen={showFoodLog} onClose={() => setShowFoodLog(false)} patient={activePatient} onSave={handleFoodSave} />
            <RecoveryLogModal isOpen={showRecoveryLog} onClose={() => setShowRecoveryLog(false)} patient={activePatient} patients={patients} onSave={handleRecoverySave} />
            <NurseAIAssistant selectedPatient={activePatient} />
        </HospitalGuard>
    );
};

export default NurseView;
