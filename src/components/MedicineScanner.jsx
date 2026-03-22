import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera, X, ScanLine, AlertTriangle, CheckCircle, XCircle,
  Bell, Check, Loader, RotateCcw, Wifi, WifiOff,
  FlaskConical, CalendarX2, Shield, ShieldOff, TrendingUp, Pill, Info,
} from 'lucide-react';
import Webcam from 'react-webcam';

const BACKEND_URL = 'http://localhost:8000';

// ── Result Panel ──────────────────────────────────────────────────────────────
const VerificationResultPanel = ({ result, onAdministered, onNotifyDoctor, onClose }) => {
  const [administered, setAdministered] = useState(false);
  const isOk = result.safe && result.prescribedForPatient;
  const score = result.confidenceScore ?? 50;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl border-2 p-5 space-y-4 ${isOk
        ? 'border-green-400 bg-green-50'
        : 'border-red-400 bg-red-50'
      }`}
    >
      {/* Header */}
      <div className="flex items-start gap-3">
        {isOk
          ? <CheckCircle size={28} className="text-green-600 shrink-0 mt-0.5" />
          : <ShieldOff size={28} className="text-red-600 shrink-0 mt-0.5" />
        }
        <div className="flex-1">
          <h3 className={`font-bold text-base leading-tight ${isOk ? 'text-green-800' : 'text-red-800'}`}>
            {isOk ? '✅ Verified — Safe to administer.' : '⛔ Warning: Do NOT administer!'}
          </h3>
          <div className="flex flex-wrap gap-1.5 mt-1">
            {/* Confidence */}
            <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full
              ${score >= 80 ? 'bg-green-100 text-green-700' : score >= 50 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
              <TrendingUp size={9} /> {score}% confidence
            </span>
            {result.isExpired && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-200 text-red-800">
                <CalendarX2 size={9} /> EXPIRED
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Medicine Details */}
      <div className="bg-white/70 rounded-xl p-4 grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <p className="text-[10px] font-bold uppercase text-slate-400 mb-0.5">Medicine Name</p>
          <p className="font-bold text-slate-800">{result.name}</p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase text-slate-400 mb-0.5">Generic Name</p>
          <p className="text-sm font-semibold text-slate-700">{result.genericName || '—'}</p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase text-slate-400 mb-0.5">Manufacturer</p>
          <p className="text-sm font-semibold text-slate-700">{result.manufacturer || '—'}</p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase text-slate-400 mb-0.5">Expiry Date</p>
          <p className={`text-sm font-bold ${result.isExpired ? 'text-red-600' : 'text-slate-700'}`}>{result.expiry}</p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase text-slate-400 mb-0.5">Batch No.</p>
          <p className="text-sm font-semibold text-slate-700">{result.batchNumber || '—'}</p>
        </div>
      </div>

      {/* Composition & Use */}
      <div className="bg-white/70 rounded-xl p-4 space-y-2">
        <div>
          <p className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1 mb-0.5">
            <FlaskConical size={9} /> Composition
          </p>
          <p className="text-sm text-slate-700">{result.composition || '—'}</p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1 mb-0.5">
            <Pill size={9} /> Clinical Use
          </p>
          <p className="text-sm text-slate-700">{result.useOfMedicine}</p>
        </div>
        {result.dosageInstructions && result.dosageInstructions !== 'See prescription' && (
          <div>
            <p className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1 mb-0.5">
              <Info size={9} /> Dosage
            </p>
            <p className="text-sm text-slate-700">{result.dosageInstructions}</p>
          </div>
        )}
      </div>

      {/* Safety Badges */}
      <div className="grid grid-cols-2 gap-2">
        <div className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold
          ${result.safe ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>
          {result.safe ? <Shield size={12} /> : <ShieldOff size={12} />}
          {result.safe ? 'Condition Safe' : 'Danger Detected'}
        </div>
        <div className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold
          ${result.prescribedForPatient ? 'bg-blue-200 text-blue-800' : 'bg-red-200 text-red-800'}`}>
          {result.prescribedForPatient ? <CheckCircle size={12} /> : <XCircle size={12} />}
          {result.prescribedForPatient ? 'Matches Rx' : 'No Prescription'}
        </div>
      </div>

      {/* AI Reasoning */}
      <div className="bg-white/60 rounded-xl p-3">
        <p className="text-xs font-semibold text-slate-500 mb-1">AI Reasoning</p>
        <p className="text-sm text-slate-700 leading-relaxed">{result.reasoning}</p>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        {isOk ? (
          <button
            disabled={administered}
            onClick={() => { setAdministered(true); onAdministered && onAdministered(result); }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-sm transition-colors ${administered
              ? 'bg-green-200 text-green-700 cursor-default'
              : 'bg-green-600 hover:bg-green-700 text-white'}`}
          >
            <Check size={16} />{administered ? 'Administered ✓' : 'Mark Administered'}
          </button>
        ) : (
          <>
            <button disabled className="flex-1 py-2.5 rounded-xl bg-slate-200 text-slate-400 font-semibold text-sm cursor-not-allowed line-through">
              Confirm
            </button>
            <button onClick={() => onNotifyDoctor && onNotifyDoctor(result)}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition-colors">
              <Bell size={16} /> Notify Doctor
            </button>
          </>
        )}
        <button onClick={onClose}
          className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-colors">
          Close
        </button>
      </div>
    </motion.div>
  );
};

// ── Progress Bar ──────────────────────────────────────────────────────────────
const ProgressBar = ({ value }) => (
  <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
    <motion.div
      className="h-full bg-gradient-to-r from-indigo-500 to-cyan-500 rounded-full"
      style={{ width: `${value}%` }}
      transition={{ duration: 0.2 }}
    />
  </div>
);

// ── Main MedicineScanner Component ────────────────────────────────────────────
const MedicineScanner = ({ patientName = 'Unknown' }) => {
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState('idle'); // idle | scanning | detecting | result | error
  const [scanProgress, setScanProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [toast, setToast] = useState(null);
  const [backendOnline, setBackendOnline] = useState(null); // null=unknown, true, false
  const [cameraError, setCameraError] = useState(false);
  const webcamRef = useRef(null);
  const fileInputRef = useRef(null);

  // Check backend health on open
  useEffect(() => {
    if (!open) return;
    fetch(`${BACKEND_URL}/api/health`)
      .then(r => r.json())
      .then(d => setBackendOnline(d.online === true))
      .catch(() => setBackendOnline(false));
  }, [open]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const reset = () => {
    setStage('idle');
    setScanProgress(0);
    setResult(null);
    setErrorMsg('');
    setCameraError(false);
  };

  const handleClose = () => { setOpen(false); reset(); };
  const handleAdministered = (med) => { showToast(`✅ ${med.name} administered. Log updated.`); setTimeout(handleClose, 600); };
  const handleNotifyDoctor = (med) => showToast(`🔔 Doctor notified about: ${med.name}`);

  // ── Capture & Verify ─────────────────────────────────────────────────────
  const captureAndVerify = useCallback(async () => {
    setStage('scanning');
    setScanProgress(15);

    let imageSrc = null;
    if (webcamRef.current) {
      imageSrc = webcamRef.current.getScreenshot();
    }

    if (!imageSrc) {
      setCameraError(true);
      return;
    }

    try {
      setScanProgress(35);

      // Convert base64 data URL → Blob
      const res = await fetch(imageSrc);
      const blob = await res.blob();

      const formData = new FormData();
      formData.append('image', blob, 'capture.jpg');
      if (patientName && patientName !== 'Unknown') {
        formData.append('patient_name', patientName);
      }

      setScanProgress(60);
      setStage('detecting');

      const response = await fetch(`${BACKEND_URL}/api/verify-medicine`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error(`Server responded with ${response.status}`);
      const data = await response.json();

      setScanProgress(100);
      setBackendOnline(true);

      setResult({
        name: data.name ?? 'Unknown Medicine',
        genericName: data.genericName ?? 'Unknown',
        manufacturer: data.manufacturer ?? 'Not visible',
        expiry: data.expiry ?? 'Not visible',
        isExpired: data.isExpired ?? false,
        composition: data.composition ?? 'Not visible',
        dosageInstructions: data.dosageInstructions ?? 'See prescription',
        batchNumber: data.batchNumber ?? 'Not visible',
        useOfMedicine: data.useOfMedicine ?? 'Unknown',
        safe: data.safe ?? false,
        prescribedForPatient: data.prescribedForPatient ?? true,
        confidenceScore: data.confidenceScore ?? 50,
        reasoning: data.reasoning ?? 'AI analysis complete.',
      });
      setStage('result');

    } catch (err) {
      console.error(err);
      setBackendOnline(false);
      setErrorMsg(`Backend connection failed: ${err.message}. Ensure the Python backend is running on port 8000.`);
      setStage('error');
    }
  }, [patientName]);

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setStage('scanning');
    setScanProgress(20);

    try {
      const formData = new FormData();
      formData.append('image', file, file.name);
      if (patientName && patientName !== 'Unknown') {
        formData.append('patient_name', patientName);
      }

      setScanProgress(60);
      setStage('detecting');

      const response = await fetch(`${BACKEND_URL}/api/verify-medicine`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error(`Server responded with ${response.status}`);
      const data = await response.json();

      setScanProgress(100);
      setBackendOnline(true);

      setResult({
        name: data.name ?? 'Unknown Medicine',
        genericName: data.genericName ?? 'Unknown',
        manufacturer: data.manufacturer ?? 'Not visible',
        expiry: data.expiry ?? 'Not visible',
        isExpired: data.isExpired ?? false,
        composition: data.composition ?? 'Not visible',
        dosageInstructions: data.dosageInstructions ?? 'See prescription',
        batchNumber: data.batchNumber ?? 'Not visible',
        useOfMedicine: data.useOfMedicine ?? 'Unknown',
        safe: data.safe ?? false,
        prescribedForPatient: data.prescribedForPatient ?? true,
        confidenceScore: data.confidenceScore ?? 50,
        reasoning: data.reasoning ?? 'AI analysis complete.',
      });
      setStage('result');

    } catch (err) {
      console.error(err);
      setBackendOnline(false);
      setErrorMsg(`Upload failed: ${err.message}. Ensure the Python backend is running on port 8000.`);
      setStage('error');
    }
  };

  const videoConstraints = { width: 1280, height: 720, facingMode: { ideal: 'environment' } };

  return (
    <>
      {/* Trigger Button */}
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2.5 rounded-xl text-sm shadow-md shadow-indigo-500/20 transition-colors"
      >
        <Camera size={16} /> AI Medicine Verification
      </button>

      {/* Modal */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 26, stiffness: 300 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[92vh]"
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-indigo-700 to-blue-600 px-5 py-4 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2 text-white">
                  <Camera size={20} />
                  <div>
                    <h2 className="font-bold leading-none">AI Medicine Verification</h2>
                    {patientName !== 'Unknown' && (
                      <p className="text-indigo-200 text-xs mt-0.5">Patient: {patientName}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {backendOnline === true && (
                    <span className="flex items-center gap-1 text-[10px] text-green-300 font-semibold">
                      <Wifi size={10} /> AI Online
                    </span>
                  )}
                  {backendOnline === false && (
                    <span className="flex items-center gap-1 text-[10px] text-amber-300 font-semibold">
                      <WifiOff size={10} /> Offline
                    </span>
                  )}
                  <button onClick={handleClose}
                    className="w-7 h-7 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors">
                    <X size={14} className="text-white" />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">

                {/* IDLE */}
                {stage === 'idle' && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                    <div className="relative w-full aspect-video bg-slate-900 rounded-2xl overflow-hidden">
                      {!cameraError ? (
                        <Webcam
                          ref={webcamRef}
                          audio={false}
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
                          <AlertTriangle size={32} className="text-amber-400 mb-2" />
                          <h4 className="text-white font-bold text-sm">Camera Unavailable</h4>
                          <p className="text-slate-400 text-[10px] mt-1 max-w-[200px]">
                            We couldn't access your camera. Please ensure permissions are granted or use the upload option below.
                          </p>
                          <button 
                            onClick={() => setCameraError(false)}
                            className="mt-3 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-lg transition-colors"
                          >
                            Retry Camera
                          </button>
                        </div>
                      )}
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="relative w-3/4 h-1/2 border-2 border-cyan-400 rounded-lg">
                          {['top-0 left-0', 'top-0 right-0', 'bottom-0 left-0', 'bottom-0 right-0'].map(p => (
                            <div key={p} className={`absolute ${p} w-4 h-4 border-2 border-cyan-400`} />
                          ))}
                          <motion.div
                            animate={{ y: ['0%', '100%', '0%'] }}
                            transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
                            className="absolute left-0 right-0 h-0.5 bg-cyan-400/70 shadow-lg shadow-cyan-400/50"
                          />
                          <ScanLine size={14} className="absolute bottom-1 right-1 text-cyan-400 animate-pulse" />
                        </div>
                      </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-center">
                      <p className="text-sm font-semibold text-blue-800">Point camera at the medicine strip</p>
                      <p className="text-xs text-blue-600 mt-1">Ensure the medicine name and expiry date are clearly visible.</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <button onClick={captureAndVerify}
                        disabled={cameraError}
                        className={`flex items-center justify-center gap-2 font-bold py-3.5 rounded-xl transition-all shadow-md ${cameraError
                          ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-500/20'}`}
                      >
                        <Camera size={18} /> Capture
                      </button>
                      <button onClick={() => fileInputRef.current?.click()}
                        className="flex items-center justify-center gap-2 bg-white border-2 border-slate-200 hover:border-indigo-400 hover:text-indigo-600 text-slate-600 font-bold py-3.5 rounded-xl transition-all shadow-sm"
                      >
                        <ScanLine size={18} /> Upload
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

                {/* SCANNING / DETECTING */}
                {(stage === 'scanning' || stage === 'detecting') && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5 py-4">
                    <div className="relative w-full aspect-video bg-slate-900 rounded-2xl overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-b from-slate-800 to-slate-950" />
                      <div className="absolute inset-0" style={{ background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,200,255,0.03) 2px, rgba(0,200,255,0.03) 4px)' }} />
                      <motion.div
                        className="absolute left-8 right-8 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_8px_rgba(34,211,238,0.8)]"
                        animate={{ top: ['15%', '85%', '15%'] }}
                        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                          <Loader size={24} className="text-cyan-400 animate-spin mx-auto mb-2" />
                          <p className="text-cyan-300 text-xs font-semibold">
                            {stage === 'scanning' ? 'Extracting label data…' : 'Gemini AI analyzing…'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                        <span className="font-semibold text-indigo-600">
                          {stage === 'detecting' ? 'AI Verification in progress…' : 'Processing image…'}
                        </span>
                        <span>{Math.round(scanProgress)}%</span>
                      </div>
                      <ProgressBar value={scanProgress} />
                    </div>
                    {stage === 'detecting' && (
                      <p className="text-center text-xs text-slate-400">
                        Detecting name, expiry, composition, and checking prescription match…
                      </p>
                    )}
                  </motion.div>
                )}

                {/* ERROR */}
                {stage === 'error' && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-6 text-center space-y-4">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                      <AlertTriangle size={32} className="text-red-500" />
                    </div>
                    <div>
                      <p className="font-bold text-red-700 mb-1">Scan Error</p>
                      <p className="text-sm text-slate-500">{errorMsg}</p>
                    </div>
                    <button onClick={reset}
                      className="flex items-center gap-2 mx-auto bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-5 py-2.5 rounded-xl transition-colors">
                      <RotateCcw size={15} /> Try Again
                    </button>
                  </motion.div>
                )}

                {/* RESULT */}
                {stage === 'result' && result && (
                  <>
                    <VerificationResultPanel
                      result={result}
                      onAdministered={handleAdministered}
                      onNotifyDoctor={handleNotifyDoctor}
                      onClose={handleClose}
                    />
                    <button onClick={reset}
                      className="w-full flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2.5 rounded-xl transition-colors text-sm">
                      <RotateCcw size={14} /> Scan Another
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] bg-slate-800 text-white text-sm px-5 py-3 rounded-full shadow-xl whitespace-nowrap"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export { VerificationResultPanel };
export default MedicineScanner;
