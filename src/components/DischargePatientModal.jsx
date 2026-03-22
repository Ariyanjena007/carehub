import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, LogOut, AlertTriangle, User, BedDouble } from 'lucide-react';
import { usePatients } from '../context/PatientContext';

const DischargePatientModal = ({ isOpen, onClose }) => {
    const { patients, dischargePatient } = usePatients();
    const [selectedId, setSelectedId] = useState('');
    const [confirmed, setConfirmed] = useState(false);
    const [discharged, setDischarged] = useState(false);
    const [dischargedName, setDischargedName] = useState('');

    const selectedPatient = patients.find(p => p.id === parseInt(selectedId));

    const handleDischarge = () => {
        if (!selectedPatient) return;
        if (!confirmed) { setConfirmed(true); return; }
        setDischargedName(selectedPatient.name);
        dischargePatient(selectedPatient.id);
        setDischarged(true);
        setTimeout(() => {
            setDischarged(false);
            setConfirmed(false);
            setSelectedId('');
            onClose();
        }, 1800);
    };

    const handleClose = () => {
        setSelectedId('');
        setConfirmed(false);
        setDischarged(false);
        onClose();
    };

    const statusColors = {
        stable: 'text-green-400 bg-green-400/10 border-green-400/30',
        warning: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
        critical: 'text-red-400 bg-red-400/10 border-red-400/30',
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-4"
                    style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)' }}
                    onClick={(e) => e.target === e.currentTarget && handleClose()}
                >
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, y: 30 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 30 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative"
                    >
                        {/* Success Overlay */}
                        <AnimatePresence>
                            {discharged && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-800/95 rounded-2xl"
                                >
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.1 }}
                                        className="w-20 h-20 bg-orange-500/20 border-2 border-orange-500 rounded-full flex items-center justify-center mb-4"
                                    >
                                        <LogOut size={36} className="text-orange-400" />
                                    </motion.div>
                                    <h3 className="text-xl font-bold text-white">Patient Discharged</h3>
                                    <p className="text-slate-400 mt-1 text-sm">{dischargedName} has been discharged.</p>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700 bg-gradient-to-r from-orange-600/20 to-red-600/20">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 bg-orange-500/20 border border-orange-500/40 rounded-xl flex items-center justify-center">
                                    <LogOut size={18} className="text-orange-400" />
                                </div>
                                <div>
                                    <h2 className="font-bold text-white text-lg">Discharge Patient</h2>
                                    <p className="text-xs text-slate-400">Select a patient to discharge</p>
                                </div>
                            </div>
                            <button onClick={handleClose} className="text-slate-400 hover:text-white hover:bg-slate-700 p-2 rounded-lg transition-colors">
                                <X size={18} />
                            </button>
                        </div>

                        {/* Body */}
                        <div className="p-6 space-y-5">
                            {/* Patient selector */}
                            <div>
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide flex items-center gap-1 mb-2">
                                    <User size={11} /> Select Patient
                                </label>
                                <select
                                    value={selectedId}
                                    onChange={e => { setSelectedId(e.target.value); setConfirmed(false); }}
                                    className="w-full bg-slate-700/60 border border-slate-600 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-orange-500 transition-colors"
                                >
                                    <option value="">-- Choose a patient --</option>
                                    {patients.map(p => (
                                        <option key={p.id} value={p.id}>{p.name} — {p.room}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Patient preview card */}
                            <AnimatePresence>
                                {selectedPatient && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 10 }}
                                        className="bg-slate-700/50 border border-slate-600 rounded-xl p-4 space-y-3"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                                                    {selectedPatient.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-white text-sm">{selectedPatient.name}</p>
                                                    <p className="text-xs text-slate-400">{selectedPatient.condition}</p>
                                                </div>
                                            </div>
                                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${statusColors[selectedPatient.status]}`}>
                                                {selectedPatient.status.charAt(0).toUpperCase() + selectedPatient.status.slice(1)}
                                            </span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2 text-xs">
                                            <div className="flex items-center gap-1.5 text-slate-400">
                                                <BedDouble size={12} /> <span className="text-slate-300">{selectedPatient.room}</span>
                                            </div>
                                            <div className="text-slate-400">
                                                Age: <span className="text-slate-300">{selectedPatient.age}</span>
                                            </div>
                                            <div className="text-slate-400">
                                                HR: <span className="text-slate-300">{selectedPatient.vitals.heartRate} bpm</span>
                                            </div>
                                            <div className="text-slate-400">
                                                BP: <span className="text-slate-300">{selectedPatient.vitals.bp}</span>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Warning if confirmed */}
                            <AnimatePresence>
                                {confirmed && selectedPatient && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="flex items-start gap-3 bg-red-500/10 border border-red-500/30 rounded-xl p-4"
                                    >
                                        <AlertTriangle size={18} className="text-red-400 shrink-0 mt-0.5" />
                                        <div>
                                            <p className="text-sm font-bold text-red-300">Confirm Discharge</p>
                                            <p className="text-xs text-slate-400 mt-1">
                                                This will remove <span className="text-white font-semibold">{selectedPatient.name}</span> from the active patient list. Click Discharge again to confirm.
                                            </p>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Actions */}
                            <div className="flex gap-3 pt-1">
                                <button
                                    onClick={handleClose}
                                    className="flex-1 py-3 px-4 bg-slate-700 hover:bg-slate-600 text-slate-300 font-semibold rounded-xl transition-colors text-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleDischarge}
                                    disabled={!selectedPatient}
                                    className="flex-1 py-3 px-4 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-lg shadow-orange-500/20 text-sm flex items-center justify-center gap-2"
                                >
                                    <LogOut size={16} />
                                    {confirmed ? 'Confirm Discharge' : 'Discharge'}
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default DischargePatientModal;
