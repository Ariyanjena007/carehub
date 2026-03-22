import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Camera, AlertTriangle, CheckCircle, XCircle, Scan,
  Wifi, WifiOff, RotateCcw, Pill, Shield, ShieldOff,
  FlaskConical, CalendarX2, Info, TrendingUp
} from 'lucide-react';
import Webcam from 'react-webcam';
import clsx from 'clsx';

const BACKEND_URL = 'http://localhost:8000';

// ── Confidence Badge ──────────────────────────────────────────────────────────
const ConfidenceBadge = ({ score }) => {
  const color = score >= 80 ? 'bg-green-100 text-green-700' :
                score >= 50 ? 'bg-amber-100 text-amber-700' :
                              'bg-red-100 text-red-700';
  return (
    <span className={clsx('inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full', color)}>
      <TrendingUp size={9} /> {score}% confidence
    </span>
  );
};

// ── Info Row ─────────────────────────────────────────────────────────────────
const InfoRow = ({ label, value, isAlert = false }) => (
  <div className="flex flex-col gap-0.5">
    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{label}</p>
    <p className={clsx('font-semibold text-sm leading-snug', isAlert ? 'text-red-600' : 'text-slate-800')}>
      {value || '—'}
    </p>
  </div>
);

// ── Result Panel ──────────────────────────────────────────────────────────────
const ResultPanel = ({ medicine, onAdminister, onRetry, onClose }) => {
  const isOk = medicine.safe && medicine.prescribedForPatient;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={clsx(
        'rounded-2xl border-2 p-5 space-y-4',
        isOk ? 'bg-green-50 border-green-300' : 'bg-red-50 border-red-300'
      )}
    >
      {/* Status Header */}
      <div className="flex items-start gap-3">
        <div className={clsx('w-11 h-11 rounded-xl flex items-center justify-center shrink-0',
          isOk ? 'bg-green-100' : 'bg-red-100')}>
          {isOk ? <CheckCircle size={24} className="text-green-600" /> : <ShieldOff size={24} className="text-red-600" />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-0.5">
            <h3 className={clsx('font-black text-base', isOk ? 'text-green-800' : 'text-red-800')}>
              {isOk ? '✅ Verified — Safe to Administer' : '⛔ DO NOT Administer — Alert!'}
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <ConfidenceBadge score={medicine.confidenceScore ?? 50} />
            {medicine.isExpired && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-200 text-red-800">
                <CalendarX2 size={9} /> EXPIRED
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Medicine Details Grid */}
      <div className="bg-white/70 rounded-xl p-4 grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <InfoRow label="Medicine Name" value={medicine.name} isAlert={!isOk} />
        </div>
        <InfoRow label="Generic Name" value={medicine.genericName} />
        <InfoRow label="Manufacturer" value={medicine.manufacturer} />
        <InfoRow label="Expiry Date" value={medicine.expiry} isAlert={medicine.isExpired} />
        <InfoRow label="Batch / Lot No." value={medicine.batchNumber} />
      </div>

      {/* Composition & Use */}
      <div className="bg-white/70 rounded-xl p-4 space-y-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 flex items-center gap-1 mb-1">
            <FlaskConical size={9} /> Composition / Active Ingredient
          </p>
          <p className="text-sm text-slate-700">{medicine.composition || '—'}</p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 flex items-center gap-1 mb-1">
            <Pill size={9} /> Clinical Use
          </p>
          <p className="text-sm text-slate-700">{medicine.useOfMedicine || '—'}</p>
        </div>
        {medicine.dosageInstructions && medicine.dosageInstructions !== 'See prescription' && (
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 flex items-center gap-1 mb-1">
              <Info size={9} /> Dosage Instructions
            </p>
            <p className="text-sm text-slate-700">{medicine.dosageInstructions}</p>
          </div>
        )}
      </div>

      {/* Safety Badges */}
      <div className="grid grid-cols-2 gap-2">
        <div className={clsx('flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold',
          medicine.safe ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800')}>
          {medicine.safe ? <Shield size={13} /> : <ShieldOff size={13} />}
          {medicine.safe ? 'Condition Safe' : 'Danger Detected'}
        </div>
        <div className={clsx('flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold',
          medicine.prescribedForPatient ? 'bg-blue-200 text-blue-800' : 'bg-red-200 text-red-800')}>
          {medicine.prescribedForPatient ? <CheckCircle size={13} /> : <XCircle size={13} />}
          {medicine.prescribedForPatient ? 'Matches Rx' : 'No Prescription'}
        </div>
      </div>

      {/* AI Reasoning */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
        <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500 mb-1 flex items-center gap-1">
          <AlertTriangle size={10} /> AI Verification Reasoning
        </p>
        <p className="text-xs text-slate-600 leading-relaxed">{medicine.reasoning}</p>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 pt-1">
        <button onClick={onRetry}
          className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-sm transition-colors flex items-center justify-center gap-1.5">
          <RotateCcw size={14} /> Scan Again
        </button>
        {isOk ? (
          <button onClick={() => { onAdminister && onAdminister(medicine); onClose(); }}
            className="flex-1 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-green-500/30 transition-all text-sm flex items-center justify-center gap-1.5">
            <CheckCircle size={14} /> Administer
          </button>
        ) : (
          <button onClick={onClose}
            className="flex-1 py-2.5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold rounded-xl shadow-lg shadow-red-500/30 transition-all text-sm flex items-center justify-center gap-1.5">
            <X size={14} /> Close Alert
          </button>
        )}
      </div>
    </motion.div>
  );
};

// ── Main Component ─────────────────────────────────────────────────────────────
const MedicineVerificationCamera = ({ isOpen, onClose, patientName, expectedMedicine, onAdminister, onAlert }) => {
  const [stage, setStage] = useState('idle');      // idle | scanning | detecting | result
  const [scanProgress, setScanProgress] = useState(0);
  const [currentMedicine, setCurrentMedicine] = useState(null);
  const [backendOnline, setBackendOnline] = useState(null); // null=checking, true, false
  const [cameraError, setCameraError] = useState(false);
  const webcamRef = useRef(null);
  const fileInputRef = useRef(null);

  // Check backend health whenever modal opens
  useEffect(() => {
    if (!isOpen) return;
    setBackendOnline(null);
    fetch(`${BACKEND_URL}/api/health`)
      .then(r => r.json())
      .then(data => setBackendOnline(data.online === true))
      .catch(() => setBackendOnline(false));
  }, [isOpen]);

  const retry = () => {
    setStage('idle');
    setScanProgress(0);
    setCurrentMedicine(null);
    setCameraError(false);
  };

  const captureAndVerify = useCallback(async () => {
    if (!webcamRef.current) return;

    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) {
      console.error('Failed to capture image from webcam');
      return;
    }

    setStage('scanning');
    setScanProgress(20);

    try {
      // Convert base64 data URL → Blob
      const res = await fetch(imageSrc);
      const blob = await res.blob();

      setScanProgress(45);
      setStage('detecting');

      const formData = new FormData();
      formData.append('image', blob, 'capture.jpg');
      if (patientName) formData.append('patient_name', patientName);
      if (expectedMedicine) formData.append('expected_medicine', expectedMedicine);

      const response = await fetch(`${BACKEND_URL}/api/verify-medicine`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error(`Server error ${response.status}`);
      const data = await response.json();

      setScanProgress(100);

      // Normalize response
      const med = {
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
      };

      setCurrentMedicine(med);
      setStage('result');

      if (!med.safe || !med.prescribedForPatient) {
        const scenario = !med.safe ? 'dangerous' : 'notPrescribed';
        onAlert && onAlert(med, scenario);
      }

    } catch (err) {
      console.error('Medicine scan error:', err);
      setCurrentMedicine({
        name: 'Verification Failed',
        genericName: 'Error',
        manufacturer: 'N/A',
        expiry: 'N/A',
        isExpired: false,
        composition: 'N/A',
        dosageInstructions: 'N/A',
        batchNumber: 'N/A',
        useOfMedicine: 'Could not communicate with AI backend',
        safe: false,
        prescribedForPatient: false,
        confidenceScore: 0,
        reasoning: `Backend error: ${err.message}. Make sure the Python backend is running on port 8000.`,
      });
      setStage('result');
    }
  }, [patientName, expectedMedicine, onAlert]);

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setStage('scanning');
    setScanProgress(20);

    try {
      setScanProgress(45);
      setStage('detecting');

      const formData = new FormData();
      formData.append('image', file, file.name);
      if (patientName) formData.append('patient_name', patientName);
      if (expectedMedicine) formData.append('expected_medicine', expectedMedicine);

      const response = await fetch(`${BACKEND_URL}/api/verify-medicine`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error(`Server error ${response.status}`);
      const data = await response.json();

      setScanProgress(100);

      const med = {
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
      };

      setCurrentMedicine(med);
      setStage('result');

      if (!med.safe || !med.prescribedForPatient) {
        const scenario = !med.safe ? 'dangerous' : 'notPrescribed';
        onAlert && onAlert(med, scenario);
      }

    } catch (err) {
      console.error('Medicine upload error:', err);
      setCurrentMedicine({
        name: 'Verification Failed',
        genericName: 'Error',
        manufacturer: 'N/A',
        expiry: 'N/A',
        isExpired: false,
        composition: 'N/A',
        dosageInstructions: 'N/A',
        batchNumber: 'N/A',
        useOfMedicine: 'Could not communicate with AI backend',
        safe: false,
        prescribedForPatient: false,
        confidenceScore: 0,
        reasoning: `Backend error: ${err.message}. Make sure the Python backend is running on port 8000.`,
      });
      setStage('result');
    }
  };

  const videoConstraints = { width: 1280, height: 720, facingMode: { ideal: 'environment' } };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)' }}
          onClick={e => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 24 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 24 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* ── Header ── */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
                  <Camera size={18} className="text-white" />
                </div>
                <div>
                  <h2 className="font-bold text-white">AI Medicine Scanner</h2>
                  {patientName && <p className="text-blue-200 text-xs">Patient: {patientName}</p>}
                  {expectedMedicine && <p className="text-blue-100 text-[10px]">Rx: {expectedMedicine}</p>}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {/* Online/Offline Badge */}
                {backendOnline === null && (
                  <span className="text-[10px] text-blue-200 font-semibold animate-pulse">Connecting…</span>
                )}
                {backendOnline === true && (
                  <span className="flex items-center gap-1 text-[10px] text-green-300 font-bold">
                    <Wifi size={10} /> AI Online
                  </span>
                )}
                {backendOnline === false && (
                  <span className="flex items-center gap-1 text-[10px] text-amber-300 font-bold">
                    <WifiOff size={10} /> Backend Offline
                  </span>
                )}
                <button onClick={onClose}
                  className="text-white/70 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors">
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* ── Body ── */}
            <div className="flex-1 overflow-y-auto p-5">

              {/* IDLE: Camera view */}
              {stage === 'idle' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                  <div className="relative w-full aspect-video bg-slate-900 rounded-2xl overflow-hidden">
                    {!cameraError ? (
                      <Webcam
                        audio={false}
                        ref={webcamRef}
                        screenshotFormat="image/jpeg"
                        videoConstraints={videoConstraints}
                        className="w-full h-full object-cover"
                        onUserMedia={() => setCameraError(false)}
                        onUserMediaError={e => {
                          console.warn('Camera unavailable:', e);
                          setCameraError(true);
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800 p-6 text-center">
                        <AlertTriangle size={36} className="text-amber-400 mb-3" />
                        <h4 className="text-white font-bold text-sm">Camera Unavailable</h4>
                        <p className="text-slate-400 text-[10px] mt-1 max-w-[200px]">
                          We couldn't access your camera. Please ensure permissions are granted or use the upload option below.
                        </p>
                        <button 
                          onClick={() => setCameraError(false)}
                          className="mt-4 px-4 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-lg transition-colors"
                        >
                          Retry Camera
                        </button>
                      </div>
                    )}
                    {/* Scan frame overlay */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="relative w-3/4 h-1/2 border-2 border-cyan-400 rounded-lg">
                        {['top-0 left-0 border-t-2 border-l-2', 'top-0 right-0 border-t-2 border-r-2',
                          'bottom-0 left-0 border-b-2 border-l-2', 'bottom-0 right-0 border-b-2 border-r-2'].map((p, i) => (
                          <div key={i} className={`absolute ${p} w-4 h-4 border-cyan-400`} />
                        ))}
                        <motion.div
                          animate={{ y: ['0%', '100%', '0%'] }}
                          transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
                          className="absolute left-0 right-0 h-0.5 bg-cyan-400/70 shadow-lg shadow-cyan-400/50"
                        />
                        <Scan size={16} className="absolute bottom-1 right-1 text-cyan-400 animate-pulse" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 text-center">
                    <p className="text-blue-800 font-semibold text-sm">
                      Place medicine strip inside the scanning frame
                    </p>
                    <p className="text-blue-600 text-xs mt-1">
                      Ensure the name, expiry date, and dosage are clearly visible
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button onClick={captureAndVerify}
                      disabled={cameraError}
                      className={clsx(
                        "py-3.5 flex items-center justify-center gap-2 font-bold rounded-2xl shadow-lg transition-all",
                        cameraError 
                          ? "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none" 
                          : "bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 text-white shadow-blue-500/30"
                      )}>
                      <Camera size={18} /> Capture
                    </button>
                    
                    <button onClick={() => fileInputRef.current?.click()}
                      className="py-3.5 bg-white border-2 border-slate-200 hover:border-blue-400 hover:text-blue-600 text-slate-600 font-bold rounded-2xl transition-all flex items-center justify-center gap-2">
                      <Scan size={18} /> Upload Image
                    </button>
                  </div>

                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleFileUpload}
                  />
                </motion.div>
              )}

              {/* SCANNING */}
              {stage === 'scanning' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
                  <div className="relative w-full aspect-video bg-slate-900 rounded-2xl overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-b from-slate-800 to-slate-950" />
                    <div className="absolute inset-0" style={{ background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,200,255,0.04) 2px, rgba(0,200,255,0.04) 4px)' }} />
                    <motion.div
                      className="absolute left-8 right-8 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_8px_rgba(34,211,238,0.8)]"
                      animate={{ top: ['20%', '80%', '20%'] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <p className="text-cyan-300 text-xs font-semibold">Extracting label data…</p>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                      <span className="font-semibold text-blue-600">Scanning Medicine Strip…</span>
                      <span>{Math.round(scanProgress)}%</span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full"
                        style={{ width: `${scanProgress}%` }} transition={{ duration: 0.3 }} />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* DETECTING */}
              {stage === 'detecting' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="py-12 flex flex-col items-center gap-4">
                  <div className="relative w-20 h-20">
                    <div className="absolute inset-0 rounded-full bg-blue-100 animate-ping opacity-40" />
                    <div className="w-20 h-20 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    <Pill size={24} className="absolute inset-0 m-auto text-blue-600" />
                  </div>
                  <p className="font-bold text-slate-700 text-base">Gemini AI Analyzing…</p>
                  <p className="text-xs text-slate-400 text-center px-6">
                    Detecting medicine name, expiry date, composition, and verifying prescription match
                  </p>
                  <div className="w-full">
                    <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                      <span className="font-semibold text-indigo-600">AI Processing…</span>
                      <span>{Math.round(scanProgress)}%</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full"
                        animate={{ width: ['45%', '75%', '90%'] }}
                        transition={{ duration: 3, ease: 'easeOut' }}
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* RESULT */}
              {stage === 'result' && currentMedicine && (
                <ResultPanel
                  medicine={currentMedicine}
                  onAdminister={onAdminister}
                  onRetry={retry}
                  onClose={onClose}
                />
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default MedicineVerificationCamera;
