import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, Activity, Wind, Thermometer, Save, CheckCircle, Mic } from 'lucide-react';
import VoiceInputButton from './VoiceInputButton';

const VitalsUpdateModal = ({ isOpen, onClose, patient, patients = [], onSave }) => {
  const [vitals, setVitals] = useState({
    heartRate: patient?.vitals?.heartRate || '',
    bp: patient?.vitals?.bp || '',
    spo2: patient?.vitals?.spo2 || '',
    temp: patient?.vitals?.temp || '',
  });
  const [saved, setSaved] = useState(false);

  const set = field => val => setVitals(prev => ({ ...prev, [field]: val }));

  const handleSave = e => {
    e.preventDefault();
    if (onSave) onSave(vitals);
    setSaved(true);
    setTimeout(() => { setSaved(false); onClose(); }, 1600);
  };

  const fields = [
    { key: 'heartRate', label: 'Heart Rate', unit: 'bpm', icon: Heart, color: 'text-red-500', placeholder: '78' },
    { key: 'bp', label: 'Blood Pressure', unit: 'mmHg', icon: Activity, color: 'text-blue-500', placeholder: '120/80' },
    { key: 'spo2', label: 'Oxygen Level (SpO₂)', unit: '%', icon: Wind, color: 'text-cyan-500', placeholder: '98' },
    { key: 'temp', label: 'Temperature', unit: '°F', icon: Thermometer, color: 'text-orange-500', placeholder: '98.6' },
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
            className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden relative"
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
                  <h3 className="text-xl font-bold text-slate-800">Vitals Saved!</h3>
                  <p className="text-slate-500 text-sm mt-1">Patient history updated</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
                  <Activity size={18} className="text-white" />
                </div>
                <div>
                  <h2 className="font-bold text-white">Update Vitals</h2>
                  {patient && <p className="text-blue-200 text-xs">{patient.name} — {patient.room}</p>}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <VoiceInputButton 
                  label="Vitals Mic"
                  onParsed={(data) => {
                    const newVitals = { ...vitals };
                    if (data.vitals) {
                      if (data.vitals.heartRate) newVitals.heartRate = data.vitals.heartRate;
                      if (data.vitals.bp) newVitals.bp = data.vitals.bp;
                      if (data.vitals.spo2) newVitals.spo2 = data.vitals.spo2;
                      if (data.vitals.temp) newVitals.temp = data.vitals.temp;
                      setVitals(newVitals);
                    }
                  }}
                />
                <button onClick={onClose} className="text-white/70 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors">
                  <X size={18} />
                </button>
              </div>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              {fields.map(({ key, label, unit, icon: Icon, color, placeholder }) => (
                <div key={key} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <div className={`w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center shrink-0 ${color}`}>
                    <Icon size={20} />
                  </div>
                  <div className="flex-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{label}</label>
                    <div className="flex items-center gap-2 mt-0.5">
                      <input
                        type="text"
                        value={vitals[key]}
                        onChange={e => set(key)(e.target.value)}
                        placeholder={placeholder}
                        className="flex-1 text-xl font-bold text-slate-800 bg-transparent border-none outline-none placeholder-slate-300"
                      />
                      <span className="text-sm text-slate-400 font-medium">{unit}</span>
                    </div>
                  </div>
                </div>
              ))}

              <p className="text-xs text-slate-400 text-center">Vitals will automatically update patient history.</p>

              <button type="submit"
                className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2">
                <Save size={17} />
                Save Vitals
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default VitalsUpdateModal;
