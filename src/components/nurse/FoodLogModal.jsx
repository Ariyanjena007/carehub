import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, CheckCircle, Utensils, Camera, Image as ImageIcon, RefreshCw, Send, Wifi } from 'lucide-react';

const FoodLogModal = ({ isOpen, onClose, patient, onSave }) => {
  const [step, setStep] = useState('form'); // 'form' | 'camera' | 'preview'
  const [foodDetails, setFoodDetails] = useState({
    dishName: '',
    timeGiven: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
    photoUrl: null,
  });
  const [photoPreview, setPhotoPreview] = useState(null);
  const [saved, setSaved] = useState(false);
  const [sending, setSending] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
  }, []);

  const openCamera = useCallback(async () => {
    setStep('camera');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Camera access failed:', err);
      stopCamera();
      setStep('form');
      fileInputRef.current?.click();
    }
  }, [stopCamera]);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    setPhotoPreview(dataUrl);
    setFoodDetails(prev => ({ ...prev, photoUrl: dataUrl }));
    stopCamera();
    setStep('preview');
  }, [stopCamera]);

  const retakePhoto = useCallback(() => {
    setPhotoPreview(null);
    setFoodDetails(prev => ({ ...prev, photoUrl: null }));
    openCamera();
  }, [openCamera]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result;
      setPhotoPreview(dataUrl);
      setFoodDetails(prev => ({ ...prev, photoUrl: dataUrl }));
      setStep('preview');
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!foodDetails.dishName) return;
    setSending(true);
    await new Promise(r => setTimeout(r, 600)); // tiny async feel
    if (onSave) onSave(foodDetails);
    setSending(false);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      setFoodDetails({ dishName: '', timeGiven: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }), photoUrl: null });
      setPhotoPreview(null);
      setStep('form');
      onClose();
    }, 1800);
  };

  const handleClose = () => {
    stopCamera();
    setStep('form');
    setPhotoPreview(null);
    setFoodDetails({ dishName: '', timeGiven: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }), photoUrl: null });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(10px)' }}
          onClick={e => e.target === e.currentTarget && handleClose()}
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
                  className="absolute inset-0 z-20 bg-white/97 flex flex-col items-center justify-center rounded-3xl gap-3">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 280, damping: 18 }}
                    className="w-20 h-20 bg-green-100 border-2 border-green-400 rounded-full flex items-center justify-center">
                    <CheckCircle size={38} className="text-green-500" />
                  </motion.div>
                  <h3 className="text-xl font-bold text-slate-800">Food Log Sent!</h3>
                  <div className="flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-xl text-sm text-blue-700 font-semibold">
                    <Wifi size={14} />
                    <span>Visible on Family Dashboard</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Header */}
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
                  <Utensils size={18} className="text-white" />
                </div>
                <div>
                  <h2 className="font-bold text-white">Log Patient Food</h2>
                  {patient && <p className="text-orange-100 text-xs">{patient.name} — {patient.room}</p>}
                </div>
              </div>
              <button onClick={handleClose} className="text-white/70 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors">
                <X size={18} />
              </button>
            </div>

            {/* ── CAMERA VIEW ── */}
            {step === 'camera' && (
              <div className="relative bg-black" style={{ minHeight: 320 }}>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full object-cover"
                  style={{ maxHeight: 380 }}
                />
                <canvas ref={canvasRef} className="hidden" />
                {/* Viewfinder overlay */}
                <div className="absolute inset-0 flex flex-col items-center justify-end pb-6 gap-4">
                  <div className="absolute top-4 left-0 right-0 text-center">
                    <span className="bg-black/50 text-white text-xs px-3 py-1 rounded-full font-semibold">
                      Point at the patient's meal tray
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <button onClick={handleClose}
                      className="w-12 h-12 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center backdrop-blur-sm">
                      <X size={20} />
                    </button>
                    <motion.button
                      whileTap={{ scale: 0.92 }}
                      onClick={capturePhoto}
                      className="w-18 h-18 rounded-full bg-white border-4 border-orange-400 shadow-xl flex items-center justify-center"
                      style={{ width: 72, height: 72 }}
                    >
                      <div className="w-14 h-14 rounded-full bg-orange-500 flex items-center justify-center">
                        <Camera size={22} className="text-white" />
                      </div>
                    </motion.button>
                    <button onClick={() => { stopCamera(); setStep('form'); fileInputRef.current?.click(); }}
                      className="w-12 h-12 rounded-full bg-white/20 border border-white/30 text-white flex items-center justify-center backdrop-blur-sm">
                      <ImageIcon size={18} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ── PREVIEW + FORM ── */}
            {(step === 'form' || step === 'preview') && (
              <form onSubmit={handleSave} className="p-6 space-y-4">

                {/* Photo section */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                    <Camera size={12} /> Food Photo
                    <span className="ml-auto text-[10px] text-blue-600 font-bold bg-blue-50 px-2 py-0.5 rounded-full">Auto-sends to Family</span>
                  </label>

                  {photoPreview ? (
                    <div className="relative rounded-2xl overflow-hidden group border-2 border-orange-200">
                      <img src={photoPreview} alt="Food" className="w-full h-48 object-cover" />
                      <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                        <button type="button" onClick={retakePhoto}
                          className="flex items-center gap-1.5 bg-white text-slate-800 font-bold px-3 py-2 rounded-xl text-xs shadow">
                          <RefreshCw size={13} /> Retake
                        </button>
                        <button type="button" onClick={() => { setPhotoPreview(null); setFoodDetails(prev => ({ ...prev, photoUrl: null })); setStep('form'); }}
                          className="flex items-center gap-1.5 bg-red-500 text-white font-bold px-3 py-2 rounded-xl text-xs shadow">
                          <X size={13} /> Remove
                        </button>
                      </div>
                      <div className="absolute top-2 right-2 bg-green-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                        <CheckCircle size={10} /> Photo Ready
                      </div>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-orange-200 bg-orange-50/50 rounded-2xl p-5">
                      <div className="flex gap-3">
                        <motion.button type="button" whileTap={{ scale: 0.97 }} onClick={openCamera}
                          className="flex-1 flex flex-col items-center gap-2 py-4 bg-orange-500 hover:bg-orange-600 text-white rounded-xl transition-colors shadow-sm shadow-orange-200">
                          <Camera size={22} />
                          <span className="text-xs font-bold">Take Photo</span>
                        </motion.button>
                        <motion.button type="button" whileTap={{ scale: 0.97 }} onClick={() => fileInputRef.current?.click()}
                          className="flex-1 flex flex-col items-center gap-2 py-4 bg-white hover:bg-gray-50 text-slate-600 rounded-xl transition-colors border border-gray-200 shadow-sm">
                          <ImageIcon size={22} />
                          <span className="text-xs font-bold">Upload</span>
                        </motion.button>
                      </div>
                      <p className="text-center text-[11px] text-slate-400 mt-3">
                        📷 Photo will appear instantly on the Family Dashboard
                      </p>
                    </div>
                  )}
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                </div>

                {/* Dish Name */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Dish Name</label>
                  <input
                    type="text"
                    required
                    value={foodDetails.dishName}
                    onChange={e => setFoodDetails(prev => ({ ...prev, dishName: e.target.value }))}
                    placeholder="e.g. Oatmeal with Fruits"
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                  />
                </div>

                {/* Time Given */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Time Given</label>
                  <input
                    type="time"
                    required
                    value={foodDetails.timeGiven}
                    onChange={e => setFoodDetails(prev => ({ ...prev, timeGiven: e.target.value }))}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                  />
                </div>

                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.98 }}
                  disabled={sending}
                  className="w-full py-3.5 mt-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold rounded-2xl shadow-lg shadow-orange-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                >
                  {sending ? (
                    <>
                      <motion.div animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}>
                        <Send size={16} />
                      </motion.div>
                      Sending to Family Dashboard...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Save & Send to Family
                      {foodDetails.photoUrl && <span className="text-xs bg-white/25 px-1.5 py-0.5 rounded-full">📷 with photo</span>}
                    </>
                  )}
                </motion.button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FoodLogModal;
