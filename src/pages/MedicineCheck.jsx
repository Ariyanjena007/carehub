import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera, Upload, CheckCircle, AlertOctagon, RefreshCw, Pill,
  FlaskConical, CalendarX2, Shield, ShieldOff, TrendingUp,
  XCircle, Info, AlertTriangle, Wifi, WifiOff
} from 'lucide-react';

const BACKEND_URL = 'http://localhost:8000';

// ── Info Row ────────────────────────────────────────────────────────────────
const InfoRow = ({ label, value, isAlert = false }) => (
  <div className="flex justify-between items-start py-1.5 border-b border-slate-100 last:border-0">
    <span className="text-slate-500 text-sm shrink-0 mr-3">{label}</span>
    <span className={`font-semibold text-sm text-right ${isAlert ? 'text-red-600' : 'text-slate-800'}`}>
      {value || '—'}
    </span>
  </div>
);

const MedicineCheck = () => {
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [image, setImage] = useState(null);
  const [error, setError] = useState(null);
  const [backendStatus, setBackendStatus] = useState(null); // null | 'online' | 'offline'
  const fileRef = useRef(null);

  const reset = () => {
    setImage(null);
    setResult(null);
    setError(null);
  };

  const analyzeFile = async (file) => {
    if (!file) return;

    // Preview image
    const reader = new FileReader();
    reader.onload = (e) => setImage(e.target.result);
    reader.readAsDataURL(file);

    setAnalyzing(true);
    setResult(null);
    setError(null);

    try {
      // Check backend health first
      try {
        const health = await fetch(`${BACKEND_URL}/api/health`);
        const hData = await health.json();
        setBackendStatus(hData.online ? 'online' : 'offline');
      } catch {
        setBackendStatus('offline');
      }

      const formData = new FormData();
      formData.append('image', file, file.name);

      const response = await fetch(`${BACKEND_URL}/api/verify-medicine`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error(`Server error: ${response.status}`);
      const data = await response.json();

      if (data.error) throw new Error(data.errorMessage || 'Backend returned an error.');

      setResult({
        name:                data.name ?? 'Unknown Medicine',
        genericName:         data.genericName ?? 'Unknown',
        manufacturer:        data.manufacturer ?? 'Not visible',
        expiry:              data.expiry ?? 'Not visible',
        isExpired:           data.isExpired ?? false,
        composition:         data.composition ?? 'Not visible',
        dosageInstructions:  data.dosageInstructions ?? 'See prescription',
        batchNumber:         data.batchNumber ?? 'Not visible',
        useOfMedicine:       data.useOfMedicine ?? 'Unknown',
        safe:                data.safe ?? false,
        prescribedForPatient: data.prescribedForPatient ?? true,
        confidenceScore:     data.confidenceScore ?? 50,
        reasoning:           data.reasoning ?? 'AI analysis complete.',
      });
      setBackendStatus('online');

    } catch (err) {
      console.error(err);
      setError(err.message);
      setBackendStatus('offline');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (file) analyzeFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) analyzeFile(file);
  };

  const isOk = result?.safe && result?.prescribedForPatient;
  const score = result?.confidenceScore ?? 0;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Title */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-slate-800 flex justify-center items-center gap-3">
          <Pill className="text-purple-600" size={32} />
          Medicine Verification
        </h1>
        <p className="text-slate-500 mt-2">
          Upload a photo of a medicine strip to identify it with AI
        </p>
        {/* Backend status indicator */}
        {backendStatus && (
          <div className={`inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full text-xs font-semibold
            ${backendStatus === 'online' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
            {backendStatus === 'online' ? <Wifi size={11} /> : <WifiOff size={11} />}
            {backendStatus === 'online' ? 'AI Backend Online — Gemini Active' : 'AI Backend Offline'}
          </div>
        )}
      </div>

      {/* Upload Area */}
      <div
        className="glass-card p-8 text-center min-h-[400px] flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-purple-400 transition-colors relative overflow-hidden bg-slate-50 rounded-2xl"
        onDrop={handleDrop}
        onDragOver={e => e.preventDefault()}
      >
        {/* No image yet */}
        {!image && !analyzing && !result && !error && (
          <div className="space-y-4">
            <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto text-purple-500 mb-4">
              <Camera size={40} />
            </div>
            <p className="text-lg font-medium text-slate-700">Upload or Drop Medicine Photo</p>
            <p className="text-sm text-slate-400 max-w-xs mx-auto">
              AI will detect the medicine name, expiry date, composition, and verify safety
            </p>
            <label className="inline-flex items-center gap-2 cursor-pointer mt-4 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl shadow-md shadow-purple-500/25 transition-colors">
              <Upload size={18} />
              Select Image
              <input
                ref={fileRef}
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleUpload}
              />
            </label>
          </div>
        )}

        {/* Error State */}
        {error && !analyzing && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
              <AlertTriangle size={32} className="text-red-500" />
            </div>
            <div>
              <p className="font-bold text-red-700 text-lg">Analysis Failed</p>
              <p className="text-sm text-slate-500 mt-1 max-w-xs">{error}</p>
              <p className="text-xs text-slate-400 mt-2">Make sure the Python backend is running: <code className="bg-slate-100 px-1 rounded">python backend/main.py</code></p>
            </div>
            <button onClick={reset}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 transition-colors">
              <RefreshCw size={16} /> Try Again
            </button>
          </motion.div>
        )}

        {/* Image preview + analyzing overlay */}
        {image && (analyzing || result) && (
          <div className="relative w-full max-w-sm mx-auto">
            <img src={image} alt="Uploaded medicine" className="rounded-xl shadow-lg mb-5 w-full object-cover max-h-64" />

            {/* Analyzing spinner overlay */}
            {analyzing && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm rounded-xl flex flex-col items-center justify-center text-white">
                <div className="relative w-16 h-16 mb-3">
                  <div className="absolute inset-0 rounded-full bg-white/10 animate-ping" />
                  <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin" />
                  <Pill size={20} className="absolute inset-0 m-auto" />
                </div>
                <p className="font-bold">Gemini AI Analyzing…</p>
                <p className="text-xs text-slate-300 mt-1">Detecting name, expiry, composition</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Result Card */}
      <AnimatePresence>
        {result && !analyzing && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`rounded-2xl border-2 p-6 space-y-5 ${isOk ? 'bg-green-50 border-green-300' : 'bg-red-50 border-red-300'}`}
          >
            {/* Status Header */}
            <div className="flex items-start gap-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${isOk ? 'bg-green-100' : 'bg-red-100'}`}>
                {isOk
                  ? <CheckCircle size={26} className="text-green-600" />
                  : <AlertOctagon size={26} className="text-red-600" />}
              </div>
              <div className="flex-1">
                <h3 className={`font-black text-xl leading-tight ${isOk ? 'text-green-800' : 'text-red-800'}`}>
                  {isOk ? '✅ Medicine Verified — Safe' : '⛔ Warning — Do Not Use!'}
                </h3>
                <p className={`text-sm mb-2 ${isOk ? 'text-green-600' : 'text-red-600'}`}>
                  {isOk ? 'This medicine is safe and matches the prescription.' : 'This medicine has safety issues or does not match the prescription.'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {/* Confidence */}
                  <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full
                    ${score >= 80 ? 'bg-green-200 text-green-800' : score >= 50 ? 'bg-amber-200 text-amber-800' : 'bg-red-200 text-red-800'}`}>
                    <TrendingUp size={11} /> {score}% AI Confidence
                  </span>
                  {/* Expired badge */}
                  {result.isExpired && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-red-200 text-red-800">
                      <CalendarX2 size={11} /> EXPIRED MEDICINE
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Medicine Details */}
            <div className="bg-white/80 rounded-xl p-4 space-y-1">
              <InfoRow label="Medicine Name" value={result.name} isAlert={!isOk} />
              <InfoRow label="Generic Name" value={result.genericName} />
              <InfoRow label="Manufacturer" value={result.manufacturer} />
              <InfoRow label="Expiry Date" value={result.expiry} isAlert={result.isExpired} />
              <InfoRow label="Batch / Lot No." value={result.batchNumber} />
            </div>

            {/* Composition & Use */}
            <div className="bg-white/80 rounded-xl p-4 space-y-3">
              <div>
                <p className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1.5 mb-1">
                  <FlaskConical size={11} /> Composition / Active Ingredient
                </p>
                <p className="text-sm text-slate-700">{result.composition}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1.5 mb-1">
                  <Pill size={11} /> Clinical Use
                </p>
                <p className="text-sm text-slate-700">{result.useOfMedicine}</p>
              </div>
              {result.dosageInstructions && result.dosageInstructions !== 'See prescription' && (
                <div>
                  <p className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1.5 mb-1">
                    <Info size={11} /> Dosage Instructions
                  </p>
                  <p className="text-sm text-slate-700">{result.dosageInstructions}</p>
                </div>
              )}
            </div>

            {/* Safety Badges */}
            <div className="grid grid-cols-2 gap-3">
              <div className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl font-bold text-sm
                ${result.safe ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>
                {result.safe ? <Shield size={15} /> : <ShieldOff size={15} />}
                {result.safe ? 'Safe Condition' : 'Danger Detected'}
              </div>
              <div className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl font-bold text-sm
                ${result.prescribedForPatient ? 'bg-blue-200 text-blue-800' : 'bg-red-200 text-red-800'}`}>
                {result.prescribedForPatient ? <CheckCircle size={15} /> : <XCircle size={15} />}
                {result.prescribedForPatient ? 'Matches Rx' : 'No Prescription'}
              </div>
            </div>

            {/* AI Reasoning */}
            <div className="bg-white/60 rounded-xl p-4 border border-slate-200">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                <AlertTriangle size={11} /> AI Verification Reasoning
              </p>
              <p className="text-sm text-slate-600 leading-relaxed">{result.reasoning}</p>
            </div>

            {/* Action Button */}
            <button onClick={reset}
              className="w-full py-3 bg-white border-2 border-slate-200 hover:border-purple-300 hover:bg-purple-50 text-slate-700 font-bold rounded-xl transition-colors flex items-center justify-center gap-2">
              <RefreshCw size={16} /> Scan Another Medicine
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MedicineCheck;
