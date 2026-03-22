import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Utensils, Activity, Heart, Wind, Thermometer, Info, ChevronRight, CheckCircle, AlertTriangle, Download } from 'lucide-react';
import clsx from 'clsx';

const FamilyPatientDetailsModal = ({ isOpen, onClose, patient }) => {
  const [activeTab, setActiveTab] = useState('food'); // 'food' | 'history'

  const getStatusColor = (status) => {
      switch(status) {
          case 'critical': return 'bg-red-50 border-red-200';
          case 'stable': return 'bg-green-50 border-green-200';
          case 'warning': return 'bg-amber-50 border-amber-200';
          default: return 'bg-gray-50 border-gray-200';
      }
  };

  const getStatusIconColor = (status) => {
      switch(status) {
          case 'critical': return 'text-red-500';
          case 'stable': return 'text-green-500';
          case 'warning': return 'text-amber-500';
          default: return 'text-gray-500';
      }
  };

  const getStatusIndicator = (status) => {
       switch(status) {
          case 'critical': return <AlertTriangle size={16} className="text-red-500" />;
          case 'stable': return <CheckCircle size={16} className="text-green-500" />;
          case 'warning': return <Info size={16} className="text-amber-500" />;
          default: return <Info size={16} className="text-gray-500" />;
      }
  };

  const handleDownloadReport = () => {
    if (!patient) return;

    let report = `Patient Daily Report\n`;
    report += `====================\n\n`;
    report += `Name: ${patient.name}\n`;
    report += `Age/Gender: ${patient.age} / ${patient.gender}\n`;
    report += `Condition: ${patient.condition}\n`;
    report += `Room: ${patient.room}\n`;
    report += `Report Date: ${new Date().toLocaleDateString()}\n\n`;

    report += `LATEST VITALS\n`;
    report += `-------------\n`;
    report += `Heart Rate: ${patient.vitals?.heartRate} bpm\n`;
    report += `Blood Pressure: ${patient.vitals?.bp}\n`;
    report += `SpO2: ${patient.vitals?.spo2}%\n`;
    report += `Temperature: ${patient.vitals?.temp}°F\n`;
    report += `Current Status: ${patient.status.toUpperCase()}\n\n`;

    report += `FOOD LOGS\n`;
    report += `---------\n`;
    const foodLogs = patient.foodLogs || [];
    if (foodLogs.length === 0) {
        report += `No meals recorded today.\n`;
    } else {
        foodLogs.forEach(entry => {
            report += `- [${entry.timeGiven}] ${entry.dishName}\n`;
        });
    }
    report += `\n`;

    report += `RECOVERY & TREATMENT HISTORY\n`;
    report += `----------------------------\n`;
    const recLogs = patient.recoveryLogs || [];
    if (recLogs.length === 0) {
        report += `No history recorded yet.\n`;
    } else {
        recLogs.forEach(log => {
            report += `[${log.time}] Status: ${log.status.toUpperCase()}\n`;
            if(log.heartRate) report += `Vitals: HR:${log.heartRate} BP:${log.bp} SpO2:${log.spo2} Temp:${log.temp}\n`;
            report += `Note: ${log.note}\n\n`;
        });
    }

    // Trigger Download
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Report_${patient.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const foodLogs = patient?.foodLogs || [];
  const recoveryLogs = patient?.recoveryLogs || [];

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
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-md">
                  {patient?.name?.charAt(0) || 'P'}
                </div>
                <div>
                  <h2 className="font-bold text-white text-xl">Patient Details</h2>
                  <p className="text-blue-200 text-sm">{patient?.name} — {patient?.room}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <button onClick={handleDownloadReport} className="flex items-center gap-1.5 px-3 py-1.5 bg-white/15 hover:bg-white/25 border border-white/20 text-white rounded-xl text-sm font-semibold transition-colors">
                    <Download size={16} /> <span className="hidden sm:inline">Download Report</span>
                </button>
                <button onClick={onClose} className="text-white/70 hover:text-white p-2 rounded-xl hover:bg-white/10 transition-colors">
                    <X size={20} />
                </button>
              </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
                
                {activeTab === 'food' ? (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-slate-800">
                                <Utensils size={20} className="text-orange-500" />
                                <h3 className="text-lg font-bold">Food Details</h3>
                            </div>
                            <button onClick={() => setActiveTab('history')} className="flex items-center gap-1.5 px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 font-bold rounded-xl text-sm transition-colors">
                                View Recovery History <ChevronRight size={14} />
                            </button>
                        </div>
                        <p className="text-sm text-slate-500 leading-relaxed -mt-4">
                            See the meals that have been provided to the patient today, directly logged by the nursing staff.
                        </p>

                        {foodLogs.length === 0 ? (
                            <div className="bg-white border border-gray-100 rounded-2xl p-10 text-center">
                                <Utensils size={32} className="mx-auto text-slate-200 mb-3" />
                                <p className="font-semibold text-slate-400">No food logs recorded yet today.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {foodLogs.map(log => (
                                    <div key={log.id} className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                                        <div className="h-44 w-full bg-gradient-to-br from-orange-50 to-amber-50 relative">
                                            {log.photoUrl ? (
                                                <img src={log.photoUrl} alt={log.dishName} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="flex flex-col items-center justify-center h-full text-slate-300 gap-2">
                                                    <Utensils size={36} className="opacity-40" />
                                                    <span className="text-xs text-slate-400">No photo taken</span>
                                                </div>
                                            )}
                                            {/* Time badge */}
                                            <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-lg text-xs font-bold text-slate-700 shadow-sm">
                                                {log.timeGiven}
                                            </div>
                                            {/* Photo badge */}
                                            {log.photoUrl && (
                                                <div className="absolute top-2 right-2 bg-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                                                    📷 Nurse Photo
                                                </div>
                                            )}
                                        </div>
                                        <div className="p-4">
                                            <h4 className="font-bold text-slate-800">{log.dishName}</h4>
                                            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                                                <CheckCircle size={12} className="text-green-500" /> Logged by nursing staff
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-slate-800">
                                <Activity size={20} className="text-teal-500" />
                                <h3 className="text-lg font-bold">Recovery History</h3>
                            </div>
                            <button onClick={() => setActiveTab('food')} className="flex items-center gap-1.5 px-4 py-2 bg-orange-100 hover:bg-orange-200 text-orange-700 font-bold rounded-xl text-sm transition-colors">
                                View Food Details <ChevronRight size={14} />
                            </button>
                        </div>
                        <p className="text-sm text-slate-500 leading-relaxed -mt-4">
                            Track the patient's recovery progress updated periodically throughout the day by the nursing staff.
                        </p>

                        {recoveryLogs.length === 0 ? (
                            <div className="bg-white border border-gray-100 rounded-2xl p-10 text-center">
                                <Activity size={32} className="mx-auto text-slate-200 mb-3" />
                                <p className="font-semibold text-slate-400">No recovery history recorded yet.</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {recoveryLogs.map(log => (
                                    <div key={log.id} className={clsx("border rounded-2xl p-5 shadow-sm relative overflow-hidden", getStatusColor(log.status))}>
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm">
                                                    {getStatusIndicator(log.status)}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-slate-800 flex items-center gap-2">
                                                        Status: <span className={clsx("uppercase text-xs tracking-wider", getStatusIconColor(log.status))}>{log.status}</span>
                                                    </div>
                                                    <div className="text-xs text-slate-500">Updated at {log.time} by Nursing Staff</div>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        {log.heartRate && (
                                            <div className="grid grid-cols-4 gap-2 mb-4">
                                                {[
                                                    { label: 'Heart Rate', value: `${log.heartRate} bpm`, icon: Heart, color: 'text-red-500' },
                                                    { label: 'SpO₂', value: `${log.spo2}%`, icon: Wind, color: 'text-cyan-500' },
                                                    { label: 'Temp', value: `${log.temp}°F`, icon: Thermometer, color: 'text-orange-500' },
                                                    { label: 'BP', value: log.bp, icon: Activity, color: 'text-purple-500' },
                                                ].map(({ label, value, icon: Icon, color }) => (
                                                    <div key={label} className="bg-white/60 rounded-xl p-2 text-center border border-white/40">
                                                        <Icon size={14} className={`${color} mx-auto mb-1`} />
                                                        <p className="font-bold text-slate-800 text-xs sm:text-sm">{value}</p>
                                                        <p className="text-slate-500/80 text-[10px] sm:text-xs mt-0.5">{label}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        <div className="bg-white/60 rounded-xl p-3 border border-white/40 text-sm text-slate-700">
                                            <span className="font-bold text-slate-800 mr-2">Nurse Note:</span>
                                            {log.note}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FamilyPatientDetailsModal;
