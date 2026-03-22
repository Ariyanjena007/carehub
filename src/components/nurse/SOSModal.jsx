import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, Siren } from 'lucide-react';

const SOSModal = ({ isOpen, onClose, onConfirm }) => {
  const [triggered, setTriggered] = useState(false);

  const handleConfirm = () => {
    setTriggered(true);
    if (onConfirm) onConfirm();
    // Play system beep / alert sound simulation via Web Audio API
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [0, 300, 600].forEach(delay => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'square';
        osc.frequency.value = 880;
        gain.gain.value = 0.2;
        osc.start(ctx.currentTime + delay / 1000);
        osc.stop(ctx.currentTime + delay / 1000 + 0.2);
      });
    } catch (_) {
      /* Audio fallback for SOS */
    }
    setTimeout(() => { setTriggered(false); onClose(); }, 3000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(12px)' }}
          onClick={e => e.target === e.currentTarget && !triggered && onClose()}
        >
          <motion.div
            initial={{ scale: 0.88, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.88, opacity: 0 }}
            transition={{ type: 'spring', damping: 22, stiffness: 320 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden"
          >
            {!triggered ? (
              <>
                <div className="bg-gradient-to-br from-red-600 to-red-700 p-8 text-center">
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ repeat: Infinity, duration: 1.2 }}
                    className="w-20 h-20 bg-white/20 border-4 border-white/50 rounded-full flex items-center justify-center mx-auto mb-4"
                  >
                    <AlertTriangle size={36} className="text-white" />
                  </motion.div>
                  <h2 className="text-2xl font-black text-white">Emergency SOS</h2>
                  <p className="text-red-200 text-sm mt-2">This will alert all ICU staff immediately.</p>
                </div>
                <div className="p-6 space-y-4">
                  <p className="text-center text-slate-700 font-semibold">
                    Are you sure you want to trigger Emergency SOS?
                  </p>
                  <p className="text-center text-xs text-slate-400">
                    An emergency alert will be sent to doctors, head nurses, and the ICU control centre.
                  </p>
                  <div className="flex gap-3">
                    <button onClick={onClose}
                      className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-2xl transition-colors">
                      Cancel
                    </button>
                    <button onClick={handleConfirm}
                      className="flex-1 py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-black rounded-2xl shadow-lg shadow-red-500/40 transition-all flex items-center justify-center gap-2">
                      <AlertTriangle size={16} /> Confirm SOS
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="p-10 text-center space-y-4"
              >
                <motion.div
                  animate={{ scale: [1, 1.12, 1], backgroundColor: ['#FEF2F2', '#FCA5A5', '#FEF2F2'] }}
                  transition={{ repeat: Infinity, duration: 0.8 }}
                  className="w-24 h-24 rounded-full flex items-center justify-center mx-auto"
                >
                  <AlertTriangle size={44} className="text-red-600" />
                </motion.div>
                <h3 className="text-2xl font-black text-red-600">SOS TRIGGERED!</h3>
                <p className="text-slate-600 font-semibold">Emergency alert sent to all ICU staff.</p>
                <p className="text-xs text-slate-400">Help is on the way...</p>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SOSModal;
