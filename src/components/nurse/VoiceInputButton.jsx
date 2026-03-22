import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Loader2, Brain, CheckCircle, X, RotateCcw } from 'lucide-react';
import axios from 'axios';
import clsx from 'clsx';

const VoiceInputButton = ({ onParsed, patients = [], label = "Voice Input" }) => {
    const [isListening, setIsListening] = useState(false);
    const [isParsing, setIsParsing] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [error, setError] = useState(null);
    const recognizerRef = useRef(null);

    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) return;

        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = 'en-IN';

        rec.onresult = (event) => {
            let full = '';
            for (let i = 0; i < event.results.length; i++) {
                full += event.results[i][0].transcript;
            }
            setTranscript(full);
        };

        rec.onend = () => setIsListening(false);
        rec.onerror = (e) => {
            console.error("Speech Error:", e);
            setIsListening(false);
            setError("Microphone error. Please try again.");
        };

        recognizerRef.current = rec;
        return () => rec.stop();
    }, []);

    const toggleListening = () => {
        if (!recognizerRef.current) {
            alert("Speech recognition not supported in this browser.");
            return;
        }

        if (isListening) {
            recognizerRef.current.stop();
            handleStopAndParse();
        } else {
            setTranscript('');
            setError(null);
            setIsListening(true);
            recognizerRef.current.start();
        }
    };

    const handleStopAndParse = async () => {
        setIsListening(false);
        if (!transcript.trim()) return;

        setIsParsing(true);
        try {
            const res = await axios.post('http://localhost:8000/api/voice/parse', {
                transcript: transcript.trim(),
                patients: patients.map(p => ({ name: p.name, id: p.id }))
            });

            if (res.data && !res.data.error) {
                if (onParsed) onParsed(res.data);
                // Clear state after success
                setTimeout(() => {
                    setTranscript('');
                    setIsParsing(false);
                }, 1000);
            } else {
                setError(res.data?.message || "AI could not understand the input.");
                setIsParsing(false);
            }
        } catch (err) {
            setError("Failed to reach AI server.");
            setIsParsing(false);
        }
    };

    return (
        <div className="relative">
            <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={toggleListening}
                disabled={isParsing}
                className={clsx(
                    "flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all shadow-sm border",
                    isListening 
                        ? "bg-red-500 text-white border-red-600 animate-pulse" 
                        : "bg-gradient-to-r from-violet-50 to-indigo-50 text-indigo-700 border-indigo-100 hover:border-indigo-200"
                )}
            >
                {isParsing ? (
                    <Loader2 size={16} className="animate-spin" />
                ) : isListening ? (
                    <MicOff size={16} />
                ) : (
                    <Mic size={16} className="text-indigo-500" />
                )}
                <span>{isParsing ? 'Analysing...' : isListening ? 'Stop & Parse' : label}</span>
                {isListening && (
                    <div className="flex gap-1">
                        <motion.div animate={{ height: [4, 12, 4] }} transition={{ repeat: Infinity, duration: 0.6 }} className="w-1 bg-white rounded-full" />
                        <motion.div animate={{ height: [8, 16, 8] }} transition={{ repeat: Infinity, duration: 0.5 }} className="w-1 bg-white rounded-full" />
                        <motion.div animate={{ height: [4, 10, 4] }} transition={{ repeat: Infinity, duration: 0.7 }} className="w-1 bg-white rounded-full" />
                    </div>
                )}
            </motion.button>

            {/* Transcript Preview Overlay */}
            <AnimatePresence>
                {isListening && transcript && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute bottom-full mb-3 left-0 right-0 bg-white shadow-xl border border-indigo-100 rounded-2xl p-3 z-50 min-w-[200px]"
                    >
                        <p className="text-[10px] font-bold text-indigo-400 uppercase mb-1 flex items-center gap-1">
                             <Brain size={12} /> Listening...
                        </p>
                        <p className="text-xs text-slate-700 italic leading-relaxed">"{transcript}"</p>
                        <div className="absolute -bottom-1.5 left-6 w-3 h-3 bg-white border-b border-r border-indigo-100 rotate-45"></div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Error Message */}
            <AnimatePresence>
                {error && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="absolute top-full mt-2 left-0 right-0 bg-red-50 border border-red-200 text-red-700 text-[10px] font-bold py-1.5 px-3 rounded-lg flex items-center justify-between z-10"
                    >
                        <span className="flex items-center gap-1"><X size={10} /> {error}</span>
                        <button onClick={() => setError(null)} className="hover:text-red-900"><RotateCcw size={10}/></button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default VoiceInputButton;
