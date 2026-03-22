import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart2, Table2, Calendar, Heart, Activity, Wind, Thermometer, FileText, Syringe, AlertTriangle, Stethoscope, Building2 } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from 'recharts';
import { alerts as globalAlerts } from '../data/mockData';

const historyData = [
    { date: '2026-03-06', time: '08:00', heartRate: 72, bp: '118/76', oxygen: 97, temp: 98.2, notes: 'Stable overnight' },
    { date: '2026-03-07', time: '08:00', heartRate: 75, bp: '120/78', oxygen: 98, temp: 98.4, notes: 'Slight improvement' },
    { date: '2026-03-08', time: '08:00', heartRate: 80, bp: '125/82', oxygen: 96, temp: 98.8, notes: 'Routine check' },
    { date: '2026-03-09', time: '08:00', heartRate: 78, bp: '122/80', oxygen: 97, temp: 98.6, notes: 'Good response to meds' },
    { date: '2026-03-10', time: '08:00', heartRate: 82, bp: '128/84', oxygen: 95, temp: 99.1, notes: 'BP slightly elevated' },
    { date: '2026-03-11', time: '08:00', heartRate: 76, bp: '120/79', oxygen: 98, temp: 98.3, notes: 'Back to normal' },
    { date: '2026-03-12', time: '08:00', heartRate: 74, bp: '118/77', oxygen: 98, temp: 98.1, notes: 'Stable' },
];

const medicineHistory = [
    { time: '08:00', name: 'Amoxicillin 500mg', dose: '1 tablet', status: 'Administered', nurse: 'Nurse Aisha' },
    { time: '14:00', name: 'Paracetamol 650mg', dose: '1 tablet', status: 'Administered', nurse: 'Nurse James' },
    { time: '20:00', name: 'Metoprolol 25mg', dose: '1 tablet', status: 'Pending', nurse: '—' },
];

const doctorNotes = [
    { date: '2026-03-12', doctor: 'Dr. Patel', note: 'Patient responding well to antibiotics. Continue current medication plan.' },
    { date: '2026-03-10', doctor: 'Dr. Patel', note: 'SpO2 episode resolved. Monitor closely for next 24 hours.' },
];

const icuDetails = {
    admissionDate: '2026-03-06',
    bedNumber: 'ICU-101',
    attendingDoctor: 'Dr. Arjun Patel',
    diagnosis: 'Post-Op Cardiac Recovery',
    expectedDischarge: '2026-03-16',
};

const PatientHistory = ({ patient }) => {
    const [view, setView] = useState('table');
    const [activeTab, setActiveTab] = useState('vitals');
    const [fromDate, setFromDate] = useState('2026-03-06');
    const [toDate, setToDate] = useState('2026-03-12');

    const filteredData = historyData.filter(d => d.date >= fromDate && d.date <= toDate);

    const tabs = [
        { id: 'vitals', label: 'Past Vitals', icon: Heart },
        { id: 'medicine', label: 'Medicines', icon: Syringe },
        { id: 'alerts', label: 'Alerts', icon: AlertTriangle },
        { id: 'notes', label: 'Doctor Notes', icon: Stethoscope },
        { id: 'icu', label: 'ICU Admission', icon: Building2 },
    ];

    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-cyan-600 px-6 py-4">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <FileText size={20} />
                    Patient History
                    {patient && <span className="text-blue-200 font-normal text-sm">— {patient.name}</span>}
                </h2>
            </div>

            {/* Tabs */}
            <div className="flex overflow-x-auto border-b border-slate-200 dark:border-slate-700 scrollbar-none">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold whitespace-nowrap transition-colors border-b-2 ${activeTab === tab.id
                            ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                            : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                            }`}
                    >
                        <tab.icon size={14} />
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="p-5">
                {/* Vitals Tab */}
                {activeTab === 'vitals' && (
                    <div>
                        {/* Filters + View Toggle */}
                        <div className="flex flex-col md:flex-row gap-3 items-start md:items-center justify-between mb-4">
                            <div className="flex items-center gap-2 flex-wrap">
                                <Calendar size={16} className="text-slate-400" />
                                <label className="text-xs text-slate-500 dark:text-slate-400">From</label>
                                <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)}
                                    className="text-xs rounded-lg border border-slate-200 dark:border-slate-600 px-2 py-1.5 dark:bg-slate-700 dark:text-white" />
                                <label className="text-xs text-slate-500 dark:text-slate-400">To</label>
                                <input type="date" value={toDate} onChange={e => setToDate(e.target.value)}
                                    className="text-xs rounded-lg border border-slate-200 dark:border-slate-600 px-2 py-1.5 dark:bg-slate-700 dark:text-white" />
                            </div>
                            <div className="flex rounded-xl overflow-hidden border border-slate-200 dark:border-slate-600">
                                <button onClick={() => setView('table')} className={`px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 transition-colors ${view === 'table' ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                                    <Table2 size={14} /> Table
                                </button>
                                <button onClick={() => setView('graph')} className={`px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 transition-colors ${view === 'graph' ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                                    <BarChart2 size={14} /> Graph
                                </button>
                            </div>
                        </div>

                        <AnimatePresence mode="wait">
                            {view === 'table' ? (
                                <motion.div key="table" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                    className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                                    <table className="w-full text-xs">
                                        <thead className="bg-slate-50 dark:bg-slate-700/50">
                                            <tr>
                                                {['Date', 'Time', 'Heart Rate', 'BP', 'SpO2', 'Temp', 'Notes'].map(h => (
                                                    <th key={h} className="px-3 py-3 text-left font-semibold text-slate-600 dark:text-slate-300">{h}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                                            {filteredData.map((row, i) => (
                                                <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                                                    <td className="px-3 py-2.5 text-slate-700 dark:text-slate-300">{row.date}</td>
                                                    <td className="px-3 py-2.5 text-slate-500 dark:text-slate-400">{row.time}</td>
                                                    <td className="px-3 py-2.5">
                                                        <span className="flex items-center gap-1">
                                                            <Heart size={12} className="text-red-500" />
                                                            <span className="font-semibold text-slate-800 dark:text-white">{row.heartRate} bpm</span>
                                                        </span>
                                                    </td>
                                                    <td className="px-3 py-2.5 font-medium text-slate-700 dark:text-slate-300">{row.bp}</td>
                                                    <td className="px-3 py-2.5">
                                                        <span className={`font-semibold ${row.oxygen < 95 ? 'text-red-600' : 'text-cyan-600'}`}>{row.oxygen}%</span>
                                                    </td>
                                                    <td className="px-3 py-2.5 text-slate-700 dark:text-slate-300">{row.temp}°F</td>
                                                    <td className="px-3 py-2.5 text-slate-500 dark:text-slate-400 max-w-[150px] truncate">{row.notes}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </motion.div>
                            ) : (
                                <motion.div key="graph" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                    className="h-64">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={filteredData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                            <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={d => d.slice(5)} />
                                            <YAxis tick={{ fontSize: 10 }} />
                                            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #e2e8f0' }} />
                                            <Legend wrapperStyle={{ fontSize: 11 }} />
                                            <Line type="monotone" dataKey="heartRate" stroke="#EF4444" strokeWidth={2} dot={false} name="Heart Rate" />
                                            <Line type="monotone" dataKey="oxygen" stroke="#06B6D4" strokeWidth={2} dot={false} name="SpO2 %" />
                                            <Line type="monotone" dataKey="temp" stroke="#F97316" strokeWidth={2} dot={false} name="Temp °F" />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                )}

                {/* Medicine Tab */}
                {activeTab === 'medicine' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                        {medicineHistory.map((m, i) => (
                            <div key={i} className="flex items-center gap-4 p-3 rounded-xl border border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/30">
                                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center shrink-0">
                                    <Syringe size={16} className="text-blue-600" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-slate-800 dark:text-white text-sm">{m.name}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">{m.dose} · {m.nurse}</p>
                                </div>
                                <div className="text-right shrink-0">
                                    <p className="text-xs font-medium text-slate-600 dark:text-slate-300">{m.time}</p>
                                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${m.status === 'Administered' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                        {m.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </motion.div>
                )}

                {/* Alerts Tab */}
                {activeTab === 'alerts' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                        {globalAlerts.length > 0 ? globalAlerts.map((a, i) => (
                            <div key={i} className={`p-4 rounded-xl border-l-4 ${a.type === 'critical' ? 'bg-red-50 dark:bg-red-900/20 border-red-500' : a.type === 'warning' ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-500' : 'bg-blue-50 dark:bg-blue-900/20 border-blue-500'}`}>
                                <div className="flex items-center gap-2 mb-1">
                                    <AlertTriangle size={14} className={a.type === 'critical' ? 'text-red-600' : a.type === 'warning' ? 'text-yellow-600' : 'text-blue-600'} />
                                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{a.time}</span>
                                </div>
                                <p className="text-sm text-slate-800 dark:text-slate-200">{a.message}</p>
                            </div>
                        )) : (
                            <p className="text-sm text-slate-500 text-center py-4">No alerts found.</p>
                        )}
                    </motion.div>
                )}

                {/* Doctor Notes Tab */}
                {activeTab === 'notes' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                        {doctorNotes.map((n, i) => (
                            <div key={i} className="p-4 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700/40">
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="w-7 h-7 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                                        <Stethoscope size={13} className="text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-slate-800 dark:text-white">{n.doctor}</p>
                                        <p className="text-xs text-slate-400">{n.date}</p>
                                    </div>
                                </div>
                                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{n.note}</p>
                            </div>
                        ))}
                    </motion.div>
                )}

                {/* ICU Admission Tab */}
                {activeTab === 'icu' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {Object.entries({
                            'Admission Date': icuDetails.admissionDate,
                            'Bed / Room': icuDetails.bedNumber,
                            'Attending Doctor': icuDetails.attendingDoctor,
                            'Primary Diagnosis': icuDetails.diagnosis,
                            'Expected Discharge': icuDetails.expectedDischarge,
                        }).map(([label, value]) => (
                            <div key={label} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-700/30 border border-slate-200 dark:border-slate-600">
                                <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1">{label}</p>
                                <p className="text-sm font-bold text-slate-800 dark:text-white">{value}</p>
                            </div>
                        ))}
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default PatientHistory;
