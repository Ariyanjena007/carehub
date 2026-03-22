import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, UserPlus, User, Phone, Droplets, Stethoscope, BedDouble, CalendarDays, Heart, Activity, Thermometer, Wind, FileText, AlertCircle } from 'lucide-react';
import { usePatients } from '../context/PatientContext';

const InputField = ({ label, icon: Icon, type = 'text', value, onChange, placeholder, required, options }) => (
    <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide flex items-center gap-1">
            {Icon && <Icon size={11} />} {label} {required && <span className="text-red-400">*</span>}
        </label>
        {options ? (
            <select
                value={value}
                onChange={e => onChange(e.target.value)}
                className="bg-slate-700/60 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
            >
                <option value="">Select...</option>
                {options.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
        ) : (
            <input
                type={type}
                value={value}
                onChange={e => onChange(e.target.value)}
                placeholder={placeholder}
                required={required}
                className="bg-slate-700/60 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
            />
        )}
    </div>
);

const AddPatientModal = ({ isOpen, onClose }) => {
    const { addPatient } = usePatients();
    const [formData, setFormData] = useState({
        name: '', age: '', gender: '', bloodGroup: '',
        phone: '', emergencyContact: '', condition: '',
        room: '', doctor: '', admittedDate: new Date().toISOString().split('T')[0],
        status: 'stable', heartRate: '', bp: '', spo2: '', temp: '', notes: ''
    });
    const [submitted, setSubmitted] = useState(false);
    const [addedName, setAddedName] = useState('');

    const set = (field) => (val) => setFormData(prev => ({ ...prev, [field]: val }));

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.name || !formData.age || !formData.room || !formData.condition) return;
        const p = addPatient(formData);
        setAddedName(p.name);
        setSubmitted(true);
        setTimeout(() => {
            setSubmitted(false);
            setFormData({
                name: '', age: '', gender: '', bloodGroup: '',
                phone: '', emergencyContact: '', condition: '',
                room: '', doctor: '', admittedDate: new Date().toISOString().split('T')[0],
                status: 'stable', heartRate: '', bp: '', spo2: '', temp: '', notes: ''
            });
            onClose();
        }, 1800);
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
                    onClick={(e) => e.target === e.currentTarget && onClose()}
                >
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, y: 30 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 30 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700 bg-gradient-to-r from-cyan-600/20 to-blue-600/20 shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 bg-cyan-500/20 border border-cyan-500/40 rounded-xl flex items-center justify-center">
                                    <UserPlus size={18} className="text-cyan-400" />
                                </div>
                                <div>
                                    <h2 className="font-bold text-white text-lg">Add New Patient</h2>
                                    <p className="text-xs text-slate-400">Fill in all patient details below</p>
                                </div>
                            </div>
                            <button onClick={onClose} className="text-slate-400 hover:text-white hover:bg-slate-700 p-2 rounded-lg transition-colors">
                                <X size={18} />
                            </button>
                        </div>

                        {/* Success overlay */}
                        <AnimatePresence>
                            {submitted && (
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
                                        className="w-20 h-20 bg-green-500/20 border-2 border-green-500 rounded-full flex items-center justify-center mb-4"
                                    >
                                        <svg className="w-10 h-10 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                        </svg>
                                    </motion.div>
                                    <h3 className="text-xl font-bold text-white">Patient Added!</h3>
                                    <p className="text-slate-400 mt-1 text-sm">{addedName} has been admitted successfully.</p>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 p-6">
                            {/* Section: Personal Info */}
                            <div className="mb-5">
                                <h3 className="text-xs font-bold uppercase tracking-widest text-cyan-400 mb-3 flex items-center gap-2">
                                    <User size={12} /> Personal Information
                                </h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <InputField label="Full Name" icon={User} value={formData.name} onChange={set('name')} placeholder="e.g. John Doe" required />
                                    <InputField label="Age" type="number" value={formData.age} onChange={set('age')} placeholder="e.g. 45" required />
                                    <InputField label="Gender" value={formData.gender} onChange={set('gender')} options={['Male', 'Female', 'Other']} />
                                    <InputField label="Blood Group" icon={Droplets} value={formData.bloodGroup} onChange={set('bloodGroup')} options={['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']} />
                                    <InputField label="Phone Number" icon={Phone} value={formData.phone} onChange={set('phone')} placeholder="e.g. +91 98765 43210" />
                                    <InputField label="Emergency Contact" icon={Phone} value={formData.emergencyContact} onChange={set('emergencyContact')} placeholder="e.g. +91 99999 00000" />
                                </div>
                            </div>

                            {/* Divider */}
                            <div className="border-t border-slate-700 mb-5" />

                            {/* Section: Admission Info */}
                            <div className="mb-5">
                                <h3 className="text-xs font-bold uppercase tracking-widest text-blue-400 mb-3 flex items-center gap-2">
                                    <BedDouble size={12} /> Admission Details
                                </h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <InputField label="Condition / Diagnosis" icon={Stethoscope} value={formData.condition} onChange={set('condition')} placeholder="e.g. Post-Op Recovery" required />
                                    <InputField label="Room / Ward" icon={BedDouble} value={formData.room} onChange={set('room')} placeholder="e.g. ICU-107" required />
                                    <InputField label="Assigned Doctor" icon={Stethoscope} value={formData.doctor} onChange={set('doctor')} placeholder="e.g. Dr. Smith" />
                                    <InputField label="Admission Date" icon={CalendarDays} type="date" value={formData.admittedDate} onChange={set('admittedDate')} />
                                    <div className="col-span-2">
                                        <InputField label="Status" icon={AlertCircle} value={formData.status} onChange={set('status')} options={['stable', 'warning', 'critical']} />
                                    </div>
                                </div>
                            </div>

                            {/* Divider */}
                            <div className="border-t border-slate-700 mb-5" />

                            {/* Section: Vitals */}
                            <div className="mb-5">
                                <h3 className="text-xs font-bold uppercase tracking-widest text-purple-400 mb-3 flex items-center gap-2">
                                    <Activity size={12} /> Initial Vitals
                                </h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <InputField label="Heart Rate (bpm)" icon={Heart} type="number" value={formData.heartRate} onChange={set('heartRate')} placeholder="e.g. 78" />
                                    <InputField label="Blood Pressure" icon={Activity} value={formData.bp} onChange={set('bp')} placeholder="e.g. 120/80" />
                                    <InputField label="SpO2 (%)" icon={Wind} type="number" value={formData.spo2} onChange={set('spo2')} placeholder="e.g. 98" />
                                    <InputField label="Temperature (°F)" icon={Thermometer} type="number" value={formData.temp} onChange={set('temp')} placeholder="e.g. 98.6" />
                                </div>
                            </div>

                            {/* Divider */}
                            <div className="border-t border-slate-700 mb-5" />

                            {/* Notes */}
                            <div className="mb-6">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide flex items-center gap-1 mb-2">
                                    <FileText size={11} /> Additional Notes
                                </label>
                                <textarea
                                    value={formData.notes}
                                    onChange={e => set('notes')(e.target.value)}
                                    placeholder="Any additional information about the patient..."
                                    rows={3}
                                    className="w-full bg-slate-700/60 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors resize-none"
                                />
                            </div>

                            {/* Actions */}
                            <div className="flex gap-3 sticky bottom-0 bg-slate-800 pt-2 pb-1">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="flex-1 py-3 px-4 bg-slate-700 hover:bg-slate-600 text-slate-300 font-semibold rounded-xl transition-colors text-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-3 px-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-cyan-500/20 text-sm flex items-center justify-center gap-2"
                                >
                                    <UserPlus size={16} />
                                    Add Patient
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default AddPatientModal;
