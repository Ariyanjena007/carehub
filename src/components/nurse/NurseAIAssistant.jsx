import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Brain, Activity, AlertTriangle, Mic, MicOff, CheckCircle,
  Edit3, Send, RotateCcw, Loader2, User, Heart, Wind, Thermometer,
  FileText, Wifi, ChevronDown
} from 'lucide-react';
import axios from 'axios';
import clsx from 'clsx';
import { usePatients } from '../../context/PatientContext';

// ─── Voice step machine ───────────────────────────────────────
// idle → listening → parsing → confirm → saving → done

const VITALS_FIELDS = [
  { key: 'heartRate', label: 'Heart Rate', unit: 'bpm', icon: Heart, color: 'text-red-500' },
  { key: 'bp', label: 'Blood Pressure', unit: '', icon: Activity, color: 'text-purple-500' },
  { key: 'spo2', label: 'SpO₂', unit: '%', icon: Wind, color: 'text-cyan-500' },
  { key: 'temp', label: 'Temperature', unit: '°F', icon: Thermometer, color: 'text-orange-500' },
];

const STATUS_OPTIONS = ['stable', 'warning', 'critical', 'improving'];

// ─── Web Speech API hook ──────────────────────────────────────
function useSpeechRecognition(lang = 'en-IN') {
  const [transcript, setTranscript] = useState('');
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(false);
  const recognizerRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    setSupported(!!SpeechRecognition);
    if (!SpeechRecognition) return;

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = lang;

    rec.onresult = (event) => {
      let full = '';
      for (let i = 0; i < event.results.length; i++) {
        full += event.results[i][0].transcript;
      }
      setTranscript(full);
    };

    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);

    recognizerRef.current = rec;
    return () => { rec.stop(); };
  }, [lang]);

  const startListening = useCallback(() => {
    if (!recognizerRef.current) return;
    setTranscript('');
    setListening(true);
    recognizerRef.current.start();
  }, []);

  const stopListening = useCallback(() => {
    if (!recognizerRef.current) return;
    recognizerRef.current.stop();
    setListening(false);
  }, []);

  return { transcript, listening, supported, startListening, stopListening, setTranscript };
}

// ─── Main Component ───────────────────────────────────────────
const NurseAIAssistant = ({ selectedPatient }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState('home'); // home | voice | analysis
  const [voiceStep, setVoiceStep] = useState('idle'); // idle | listening | parsing | confirm | saving | done

  // AI analysis
  const [analysis, setAnalysis] = useState('Select a patient to see AI insights.');
  const [analysisLoading, setAnalysisLoading] = useState(false);

  // Voice data
  const [parsed, setParsed] = useState(null);
  const [editedVitals, setEditedVitals] = useState({ heartRate: '', bp: '', spo2: '', temp: '' });
  const [editedStatus, setEditedStatus] = useState('stable');
  const [editedNote, setEditedNote] = useState('');
  const [editedPatientName, setEditedPatientName] = useState('');
  const [parseError, setParseError] = useState('');
  const [savingMsg, setSavingMsg] = useState('');
  const [voiceLang, setVoiceLang] = useState('en-IN');

  const { patients, triggerSOS, addRecoveryLog, addNote } = usePatients();

  const {
    transcript, listening, supported, startListening, stopListening, setTranscript
  } = useSpeechRecognition(voiceLang);

  // Auto-analyze when opening on a patient
  useEffect(() => {
    if (selectedPatient && isOpen && mode === 'analysis') {
      analyzePatient();
    }
  }, [selectedPatient, isOpen, mode]);

  // ── AI Analysis ──────────────────────────────────────────
  const analyzePatient = async () => {
    if (!selectedPatient) return;
    setAnalysisLoading(true);
    try {
      const response = await axios.post('http://localhost:8000/api/analyze/patient', {
        patient: selectedPatient,
        role: 'nurse',
      });
      setAnalysis(response.data?.analysis || 'Could not analyze patient at this time.');
    } catch {
      setAnalysis('Failed to reach AI analysis server.');
    } finally {
      setAnalysisLoading(false);
    }
  };

  const handleSOS = () => {
    if (!selectedPatient) return alert('No patient selected.');
    if (window.confirm(`Trigger SOS for ${selectedPatient.name}?`)) {
      triggerSOS(
        selectedPatient.id,
        `CRITICAL: Immediate attention required for ${selectedPatient.name}. Room: ${selectedPatient.room}`
      );
    }
  };

  // ── Voice flow ────────────────────────────────────────────
  const startVoice = () => {
    setVoiceStep('idle');
    setParsed(null);
    setParseError('');
    setEditedVitals({ heartRate: '', bp: '', spo2: '', temp: '' });
    setEditedStatus('stable');
    setEditedNote('');
    setEditedPatientName('');
    setTranscript('');
    setMode('voice');
  };

  const handleStartListening = () => {
    setVoiceStep('listening');
    startListening();
  };

  const handleStopAndParse = async () => {
    stopListening();
    if (!transcript.trim()) {
      setParseError('No speech detected. Please try again.');
      setVoiceStep('idle');
      return;
    }
    setVoiceStep('parsing');
    setParseError('');

    try {
      const res = await axios.post('http://localhost:8000/api/voice/parse', {
        transcript: transcript.trim(),
        patients: patients.map(p => ({ name: p.name, id: p.id })),
      });

      if (res.data?.error) {
        setParseError(res.data.message || 'AI could not parse the transcript. Please try again.');
        setVoiceStep('idle');
        return;
      }

      setParsed(res.data);

      // Pre-fill edit fields
      const v = res.data.vitals || {};
      setEditedVitals({
        heartRate: v.heartRate != null ? String(v.heartRate) : '',
        bp: v.bp || '',
        spo2: v.spo2 != null ? String(v.spo2) : '',
        temp: v.temp != null ? String(v.temp) : '',
      });
      setEditedStatus(res.data.status || 'stable');
      setEditedNote(res.data.note || '');
      setEditedPatientName(res.data.patientName || '');
      setVoiceStep('confirm');
    } catch (e) {
      setParseError('Could not reach AI server. Please try again.');
      setVoiceStep('idle');
    }
  };

  const handleConfirmSave = async () => {
    // Find the matched patient
    const targetPatient = patients.find(p =>
      p.name.toLowerCase() === editedPatientName.toLowerCase()
    ) || selectedPatient;

    if (!targetPatient) {
      setParseError('Could not identify patient. Please select one manually.');
      return;
    }

    setVoiceStep('saving');
    setSavingMsg(`Saving records for ${targetPatient.name}...`);

    const vitalsToSave = {
      heartRate: editedVitals.heartRate ? parseInt(editedVitals.heartRate) : targetPatient.vitals?.heartRate,
      bp: editedVitals.bp || targetPatient.vitals?.bp,
      spo2: editedVitals.spo2 ? parseInt(editedVitals.spo2) : targetPatient.vitals?.spo2,
      temp: editedVitals.temp ? parseFloat(editedVitals.temp) : targetPatient.vitals?.temp,
    };

    const noteText = editedNote || parsed?.summary || 'Vitals updated via voice input.';

    // Save recovery log (includes vitals, status, note → goes to Family Dashboard)
    await addRecoveryLog(targetPatient.id, {
      status: editedStatus || 'stable',
      heartRate: vitalsToSave.heartRate,
      bp: vitalsToSave.bp,
      spo2: vitalsToSave.spo2,
      temp: vitalsToSave.temp,
      note: noteText,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    });

    // Also save as a standalone nurse note if there's a specific note
    if (editedNote && editedNote.trim()) {
      await addNote(targetPatient.id, `[Voice Input] ${editedNote.trim()}`);
    }

    setSavingMsg('✓ Saved & sent to Family Dashboard!');
    setVoiceStep('done');

    // Auto-reset after 3 seconds
    setTimeout(() => {
      setVoiceStep('idle');
      setParsed(null);
      setTranscript('');
      setMode('home');
    }, 3000);
  };

  const handleRetry = () => {
    setTranscript('');
    setParsed(null);
    setParseError('');
    setVoiceStep('idle');
  };

  // ── Render helpers ─────────────────────────────────────────
  const renderVoicePanel = () => {
    if (voiceStep === 'idle' || voiceStep === 'listening') {
      return (
        <div className="flex flex-col items-center gap-4 py-2">
          <div className="text-center">
            <p className="text-sm font-semibold text-slate-700 mb-1">
              {voiceStep === 'idle' ? 'Ready to listen' : '🎙️ Listening...'}
            </p>
            <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
              {voiceStep === 'idle'
                ? 'Say the patient name, then their vitals (BP, heart rate, SpO₂, temp) and any notes.'
                : 'Speak clearly. Tap Stop when done.'}
            </p>
          </div>

          {/* Live transcript */}
          {transcript && (
            <div className="w-full bg-blue-50 border border-blue-100 rounded-xl px-3 py-2 text-xs text-blue-800 leading-relaxed min-h-[48px] max-h-24 overflow-y-auto">
              <span className="font-semibold text-blue-500 text-[10px] uppercase tracking-wider block mb-1">Live transcript:</span>
              {transcript}
              {listening && <span className="inline-block w-1 h-3 bg-blue-500 ml-0.5 animate-pulse align-middle" />}
            </div>
          )}

          {parseError && (
            <div className="w-full bg-red-50 border border-red-200 rounded-xl px-3 py-2 text-xs text-red-700">
              {parseError}
            </div>
          )}

          {/* Example prompt */}
          {voiceStep === 'idle' && !transcript && (
            <div className="w-full bg-amber-50 border border-amber-100 rounded-xl px-3 py-2">
              <p className="text-[10px] font-bold text-amber-600 uppercase mb-1">Example:</p>
              <p className="text-xs text-amber-800 italic">
                "Patient Sarah Jenkins, blood pressure 120 over 80, heart rate 78, SpO2 98%, temperature 98.6, patient is stable, note: patient is responding well to medication."
              </p>
            </div>
          )}

          <div className="flex gap-3 w-full">
            {voiceStep === 'idle' ? (
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleStartListening}
                disabled={!supported}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl shadow-md shadow-blue-200 text-sm disabled:opacity-50"
              >
                <Mic size={16} />
                {supported ? 'Start Speaking' : 'Not Supported'}
              </motion.button>
            ) : (
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleStopAndParse}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white font-bold rounded-xl shadow-md shadow-red-200 text-sm"
              >
                <MicOff size={16} />
                Stop & Analyse
              </motion.button>
            )}
            <button onClick={() => setMode('home')}
              className="px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl transition-colors text-sm font-semibold">
              Cancel
            </button>
          </div>
        </div>
      );
    }

    if (voiceStep === 'parsing') {
      return (
        <div className="flex flex-col items-center gap-3 py-6">
          <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
            <Brain size={32} className="text-blue-500" />
          </motion.div>
          <p className="font-semibold text-slate-700">AI is analysing your speech...</p>
          <p className="text-xs text-slate-400">Extracting patient name, vitals & notes</p>
        </div>
      );
    }

    if (voiceStep === 'confirm') {
      return (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 text-green-600 bg-green-50 px-3 py-2 rounded-xl text-xs font-semibold">
            <CheckCircle size={14} /> AI extracted data — review & confirm below
          </div>

          {/* Transcript summary */}
          {parsed?.summary && (
            <p className="text-xs text-slate-500 italic px-1">{parsed.summary}</p>
          )}

          {/* Patient name */}
          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1 mb-1">
              <User size={10} /> Patient
            </label>
            <select
              value={editedPatientName}
              onChange={e => setEditedPatientName(e.target.value)}
              className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">-- Select Patient --</option>
              {patients.map(p => (
                <option key={p.id} value={p.name}>{p.name} ({p.room})</option>
              ))}
            </select>
          </div>

          {/* Vitals grid */}
          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1 mb-1.5">
              <Activity size={10} /> Vitals (edit if needed)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {VITALS_FIELDS.map(({ key, label, unit, icon: Icon, color }) => (
                <div key={key} className="bg-gray-50 rounded-xl p-2 border border-gray-100">
                  <div className={`flex items-center gap-1 text-[10px] font-bold uppercase mb-1 ${color}`}>
                    <Icon size={10} /> {label}
                  </div>
                  <input
                    type="text"
                    value={editedVitals[key]}
                    onChange={e => setEditedVitals(prev => ({ ...prev, [key]: e.target.value }))}
                    placeholder={unit || 'e.g. 120/80'}
                    className="w-full bg-white border border-gray-200 rounded-lg px-2 py-1 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-400"
                  />
                  {unit && <span className="text-[10px] text-slate-400">{unit}</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 block">Patient Status</label>
            <div className="flex gap-1.5 flex-wrap">
              {STATUS_OPTIONS.map(s => (
                <button key={s} type="button"
                  onClick={() => setEditedStatus(s)}
                  className={clsx(
                    'px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all border',
                    editedStatus === s
                      ? s === 'stable' ? 'bg-green-500 text-white border-green-500'
                        : s === 'critical' ? 'bg-red-500 text-white border-red-500'
                          : s === 'warning' ? 'bg-amber-500 text-white border-amber-500'
                            : 'bg-blue-500 text-white border-blue-500'
                      : 'bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200'
                  )}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Note */}
          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1 mb-1">
              <FileText size={10} /> Nurse Note
            </label>
            <textarea
              value={editedNote}
              onChange={e => setEditedNote(e.target.value)}
              rows={2}
              placeholder="Add any nurse observation..."
              className="w-full p-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleConfirmSave}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl shadow-md shadow-green-200 text-sm"
            >
              <Send size={14} /> Confirm & Save
            </motion.button>
            <button onClick={handleRetry}
              className="flex items-center gap-1.5 px-3 py-3 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl text-xs font-semibold transition-colors">
              <RotateCcw size={13} /> Retry
            </button>
          </div>
        </div>
      );
    }

    if (voiceStep === 'saving') {
      return (
        <div className="flex flex-col items-center gap-3 py-6">
          <Loader2 size={32} className="text-blue-500 animate-spin" />
          <p className="font-semibold text-slate-700">{savingMsg}</p>
        </div>
      );
    }

    if (voiceStep === 'done') {
      return (
        <div className="flex flex-col items-center gap-3 py-6">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle size={32} className="text-green-500" />
            </div>
          </motion.div>
          <p className="font-bold text-slate-800">All done!</p>
          <div className="flex items-center gap-2 text-sm text-blue-700 font-semibold bg-blue-50 px-4 py-2 rounded-xl">
            <Wifi size={14} /> Sent to Family Dashboard
          </div>
        </div>
      );
    }

    return null;
  };

  const renderHome = () => (
    <div className="space-y-3">
      {selectedPatient ? (
        <div className="flex items-center gap-2 bg-blue-50 px-3 py-2 rounded-xl">
          <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center text-white text-xs font-bold">
            {selectedPatient.name.charAt(0)}
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800">{selectedPatient.name}</p>
            <p className="text-[10px] text-slate-400">{selectedPatient.room} · {selectedPatient.status}</p>
          </div>
        </div>
      ) : (
        <p className="text-xs text-center text-slate-400 py-2 italic">
          Click "Log Food" or a patient action first to set the active patient.
        </p>
      )}

      {/* Voice Input CTA */}
      <motion.button
        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
        onClick={startVoice}
        className="w-full flex items-center gap-3 py-3.5 px-4 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 text-sm transition-all"
      >
        <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
          <Mic size={18} />
        </div>
        <div className="text-left">
          <p className="font-bold text-sm">Voice Input</p>
          <p className="text-[10px] text-indigo-200">Speak vitals → AI saves to record</p>
        </div>
      </motion.button>

      {/* Analysis button */}
      <button
        onClick={() => { setMode('analysis'); analyzePatient(); }}
        disabled={!selectedPatient}
        className="w-full flex items-center gap-2 py-2.5 px-3 bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold rounded-xl transition-colors text-sm disabled:opacity-50"
      >
        <Brain size={15} /> AI Patient Analysis
      </button>

      {/* SOS */}
      <button
        onClick={handleSOS}
        className="w-full flex items-center justify-center gap-2 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-sm shadow-sm shadow-red-200 transition-colors"
      >
        <AlertTriangle size={15} /> Trigger SOS Broadcast
      </button>
    </div>
  );

  const renderAnalysis = () => (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <button onClick={() => setMode('home')} className="text-slate-400 hover:text-slate-600">
          <ChevronDown size={16} className="-rotate-90" />
        </button>
        <h4 className="font-bold text-slate-800 text-sm">AI Patient Analysis</h4>
      </div>
      <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-700 leading-relaxed min-h-[80px]">
        {analysisLoading ? (
          <div className="flex items-center gap-2 justify-center py-4">
            <Loader2 size={16} className="animate-spin text-blue-500" />
            <span className="text-slate-500">Analysing patient data...</span>
          </div>
        ) : (
          <p className="whitespace-pre-wrap">{analysis}</p>
        )}
      </div>
      <button onClick={analyzePatient} disabled={!selectedPatient || analysisLoading}
        className="flex items-center justify-center gap-2 py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-xl text-sm transition-colors disabled:opacity-50">
        <Activity size={14} /> Refresh Insights
      </button>
    </div>
  );

  // ── Widget ─────────────────────────────────────────────────
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="bg-white rounded-2xl shadow-2xl w-80 sm:w-96 mb-4 border border-blue-100 overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-blue-600 px-4 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {mode === 'voice' ? (
                  <motion.div animate={listening ? { scale: [1, 1.2, 1] } : {}} transition={{ repeat: Infinity, duration: 0.7 }}>
                    <Mic size={18} className="text-white" />
                  </motion.div>
                ) : (
                  <Brain size={18} className="text-white" />
                )}
                <div>
                  <h3 className="font-bold text-white text-sm">
                    {mode === 'voice' ? 'Voice Input' : mode === 'analysis' ? 'AI Analysis' : 'Care AI Assistant'}
                  </h3>
                  <p className="text-indigo-200 text-[10px]">
                    {mode === 'voice' && voiceStep === 'listening' ? '🔴 Recording...' : 'ICU Nurse Tools'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                  <select 
                      className="bg-white/10 text-white text-[10px] border border-white/20 rounded-lg px-2 py-1 outline-none font-medium"
                      value={voiceLang}
                      onChange={(e) => setVoiceLang(e.target.value)}
                      title="Voice Language"
                  >
                      <option value="en-IN" className="text-black">English</option>
                      <option value="hi-IN" className="text-black">हिंदी</option>
                      <option value="or-IN" className="text-black">ଓଡ଼ିଆ</option>
                  </select>
                  <button onClick={() => { setIsOpen(false); setMode('home'); }}
                    className="text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10">
                    <X size={18} />
                  </button>
              </div>
            </div>

            <div className="p-4 max-h-[500px] overflow-y-auto">
              {mode === 'home' && renderHome()}
              {mode === 'voice' && renderVoicePanel()}
              {mode === 'analysis' && renderAnalysis()}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB */}
      <motion.button
        whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className={clsx(
          'p-4 rounded-full shadow-xl text-white flex items-center justify-center transition-colors',
          isOpen ? 'bg-gray-800 hover:bg-gray-900' : 'bg-gradient-to-br from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700'
        )}
      >
        {isOpen ? <X size={22} /> : <Brain size={22} />}
      </motion.button>
    </div>
  );
};

export default NurseAIAssistant;
