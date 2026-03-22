import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, Activity, Wind, Thermometer, Save, CheckCircle, FileText, Mic } from 'lucide-react';
import clsx from 'clsx';
import VoiceInputButton from './VoiceInputButton';

const RecoveryLogModal = ({ isOpen, onClose, patient, patients = [], onSave }) => {
  const [log, setLog] = useState({
    heartRate: patient?.vitals?.heartRate || '',
    bp: patient?.vitals?.bp || '',
    spo2: patient?.vitals?.spo2 || '',
    temp: patient?.vitals?.temp || '',
    status: patient?.status || 'stable', // stable, warning, critical
    note: '',
    time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
  });
  const [saved, setSaved] = useState(false);

  const set = field => val => setLog(prev => ({ ...prev, [field]: val }));

  const handleSave = e => {
    e.preventDefault();
    if (onSave) onSave(log);
    setSaved(true);
    setTimeout(() => { 
        setSaved(false); 
        setLog(prev => ({ ...prev, note: '', time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) }));
        onClose(); 
    }, 1600);
  };

  const fields = [
    { key: 'heartRate', label: 'Heart Rate', unit: 'bpm', icon: Heart, color: 'text-red-500', placeholder: '78' },
    { key: 'bp', label: 'Blood Pressure', unit: 'mmHg', icon: Activity, color: 'text-blue-500', placeholder: '120/80' },
    { key: 'spo2', label: 'SpO₂', unit: '%', icon: Wind, color: 'text-cyan-500', placeholder: '98' },
    { key: 'temp', label: 'Temperature', unit: '°F', icon: Thermometer, color: 'text-orange-500', placeholder: '98.6' },
  ];

  const statuses = [
    { value: 'stable', label: 'Stable / Good', color: 'bg-green-100 text-green-700 border-green-300' },
    { value: 'warning', label: 'Warning', color: 'bg-yellow-100 text-yellow-700 border-yellow-300' },
    { value: 'critical', label: 'Critical / Danger', color: 'bg-red-100 text-red-700 border-red-300' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
          onClick={e => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 20 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden relative max-h-[90vh] overflow-y-auto"
          >
            {/* Success overlay */}
            <AnimatePresence>
              {saved && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="absolute inset-0 z-10 bg-white/95 flex flex-col items-center justify-center rounded-3xl">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 280, damping: 18 }}
                    className="w-20 h-20 bg-green-100 border-2 border-green-400 rounded-full flex items-center justify-center mb-3">
                    <CheckCircle size={38} className="text-green-500" />
                  </motion.div>
                  <h3 className="text-xl font-bold text-slate-800">Recovery Log Saved!</h3>
                  <p className="text-slate-500 text-sm mt-1">Patient history updated successfully</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Header */}
            <div className="bg-gradient-to-r from-teal-500 to-teal-600 px-6 py-4 flex items-center justify-between sticky top-0 z-20">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
                  <Activity size={18} className="text-white" />
                </div>
                <div>
                  <h2 className="font-bold text-white">Log Recovery History</h2>
                  {patient && <p className="text-teal-100 text-xs">{patient.name} — {patient.room}</p>}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <VoiceInputButton 
                  label="Audio Log"
                  onParsed={(data) => {
                    const newLog = { ...log };
                    if (data.vitals) {
                      if (data.vitals.heart_rate) newLog.heartRate = data.vitals.heart_rate;
                      if (data.vitals.bp) newLog.bp = data.vitals.bp;
                      if (data.vitals.spo2) newLog.spo2 = data.vitals.spo2;
                      if (data.vitals.temp) newLog.temp = data.vitals.temp;
                    }
                    if (data.status) newLog.status = data.status.toLowerCase();
                    if (data.note) newLog.note = data.note;
                    setLog(newLog);
                  }}
                />
                <button onClick={onClose} className="text-white/70 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors">
                  <X size={18} />
                </button>
              </div>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Time of Check</label>
                <input
                  type="time"
                  required
                  value={log.time}
                  onChange={e => set('time')(e.target.value)}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/50"
                />
              </div>

              <div className="space-y-2">
                 <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Overall Status</label>
                 <div className="grid grid-cols-3 gap-2">
                    {statuses.map(s => (
                        <button
                            key={s.value}
                            type="button"
                            onClick={() => set('status')(s.value)}
                            className={clsx(
                                'py-2 rounded-xl text-xs font-bold border transition-all',
                                log.status === s.value ? s.color + ' ring-2 ring-offset-1 ring-' + s.color.split('-')[1] + '-400' : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'
                            )}
                        >
                            {s.label}
                        </button>
                    ))}
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                  {fields.map(({ key, label, unit, icon: Icon, color, placeholder }) => (
                    <div key={key} className="flex flex-col gap-1 p-3 bg-gray-50 rounded-2xl border border-gray-100">
                      <div className="flex items-center gap-1.5 mb-1">
                          <Icon size={14} className={color} />
                          <label className="text-[10px] font-semibold text-slate-500 uppercase">{label}</label>
                      </div>
                      <div className="flex items-center gap-1">
                        <input
                            type="text"
                            value={log[key]}
                            onChange={e => set(key)(e.target.value)}
                            placeholder={placeholder}
                            className="w-full text-lg font-bold text-slate-800 bg-transparent border-none outline-none placeholder-slate-300 px-1"
                        />
                        <span className="text-xs text-slate-400 font-medium">{unit}</span>
                      </div>
                    </div>
                  ))}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-1">
                  Nurse Notes <FileText size={12} />
                </label>
                <textarea
                  required
                  rows={3}
                  value={log.note}
                  onChange={e => set('note')(e.target.value)}
                  placeholder="Enter detailed recovery updates..."
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/50 resize-none"
                />
              </div>

              <button type="submit"
                className="w-full py-3.5 mt-2 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-bold rounded-2xl shadow-lg shadow-teal-500/25 transition-all flex items-center justify-center gap-2">
                <Save size={17} />
                Save Recovery Log
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default RecoveryLogModal;
