import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, FileText, Save, CheckCircle, Mic } from 'lucide-react';
import VoiceInputButton from './VoiceInputButton';

const NurseNotesModal = ({ isOpen, onClose, patient, patients = [], onSave }) => {
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);

  const handleSave = e => {
    e.preventDefault();
    if (!note.trim()) return;
    if (onSave) onSave(note);
    setSaved(true);
    setTimeout(() => { setSaved(false); setNote(''); onClose(); }, 1600);
  };

  const examples = [
    'Patient complained of dizziness. Doctor informed.',
    'IV fluid replaced at 10:15 AM.',
    'Patient requested pain medication.',
    'Oxygen level dropped briefly, stabilised.',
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
                    className="w-20 h-20 bg-blue-100 border-2 border-blue-400 rounded-full flex items-center justify-center mb-3">
                    <CheckCircle size={38} className="text-blue-500" />
                  </motion.div>
                  <h3 className="text-xl font-bold text-slate-800">Note Saved!</h3>
                  <p className="text-slate-500 text-sm mt-1">Added to patient record</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
                  <FileText size={18} className="text-white" />
                </div>
                <div>
                  <h2 className="font-bold text-white">Add Nurse Note</h2>
                  {patient && <p className="text-blue-200 text-xs">{patient.name} — {patient.room}</p>}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <VoiceInputButton 
                  label="Speak Note"
                  onParsed={(data) => {
                    if (data.note) setNote(data.note);
                  }}
                />
                <button onClick={onClose} className="text-white/70 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors">
                  <X size={18} />
                </button>
              </div>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 block">Note</label>
                <textarea
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  placeholder="Type your observation or note here..."
                  rows={5}
                  className="w-full border border-gray-200 rounded-2xl p-4 text-sm text-slate-700 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none bg-gray-50"
                />
              </div>

              {/* Quick templates */}
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide mb-2">Quick Templates</p>
                <div className="grid grid-cols-1 gap-1.5">
                  {examples.map(ex => (
                    <button key={ex} type="button" onClick={() => setNote(ex)}
                      className="text-left text-xs text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-xl border border-blue-100 transition-colors line-clamp-1">
                      {ex}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-1">
                <button type="button" onClick={onClose}
                  className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-2xl transition-colors text-sm">
                  Cancel
                </button>
                <button type="submit" disabled={!note.trim()}
                  className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-2xl shadow-lg shadow-blue-500/25 transition-all text-sm flex items-center justify-center gap-2">
                  <Save size={16} /> Save Note
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default NurseNotesModal;
