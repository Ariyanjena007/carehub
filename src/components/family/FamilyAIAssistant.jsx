import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Heart, AlertTriangle, Loader2, Mic, MicOff, Volume2 } from 'lucide-react';
import axios from 'axios';
import clsx from 'clsx';
import { usePatients } from '../../context/PatientContext';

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

const FamilyAIAssistant = ({ patient }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { sender: 'ai', text: "Hello! I'm your Care AI Assistant. I can help explain medical terms, provide reassurance, or summarize how they are doing today. How can I help?" }
    ]);
    const [inputStr, setInputStr] = useState('');
    const [loading, setLoading] = useState(false);
    const [voiceLang, setVoiceLang] = useState('en-IN');
    const [voiceActive, setVoiceActive] = useState(true);
    const messagesEndRef = useRef(null);
    
    const { transcript, listening, supported, startListening, stopListening, setTranscript } = useSpeechRecognition(voiceLang);

    // Sync speech transcript to input
    useEffect(() => {
        if (listening) setInputStr(transcript);
    }, [transcript, listening]);


    const { globalAlerts } = usePatients();

    // Check if there are critical alerts for this patient
    const activeAlerts = [
        ...(patient?.alerts || []),
        ...(patient?.patient_alerts || [])
    ].filter(a => typeof a === 'string' && a.toLowerCase().includes('sos') || a.toLowerCase().includes('critical'));

    const hasEmergency = activeAlerts.length > 0;

    useEffect(() => {
        if (hasEmergency && !isOpen) {
            setIsOpen(true); // Auto open on emergency
        }
    }, [hasEmergency]);

    // Scroll to bottom when messages change
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isOpen]);

    const handleSendMessage = async (e) => {
        e?.preventDefault();
        if (!inputStr.trim() || !patient) return;

        const userMsg = inputStr.trim();
        setMessages(prev => [...prev, { sender: 'user', text: userMsg }]);
        setInputStr('');
        setLoading(true);

        try {
            const response = await axios.post('http://localhost:8000/api/analyze/chat', {
                message: userMsg,
                patient: patient,
                role: 'family'
            });
            
            if (response.data && response.data.reply) {
                const replyText = response.data.reply;
                setMessages(prev => [...prev, { sender: 'ai', text: replyText }]);
                if (voiceActive) speakMessage(replyText);
            } else {
                setMessages(prev => [...prev, { sender: 'ai', text: "I'm sorry, I couldn't reach the analysis server." }]);
            }
        } catch (error) {
            console.error("AI Chat Error:", error);
            setMessages(prev => [...prev, { sender: 'ai', text: "Sorry, I'm having trouble connecting right now. Please try again later." }]);
        } finally {
            setLoading(false);
            setTranscript('');
        }
    };

    const toggleListening = () => {
        if (listening) {
            stopListening();
            // Optional: send message automatically on stop -> handleSendMessage();
        } else {
            startListening();
        }
    };

    const speakMessage = (text) => {
        if (!window.speechSynthesis) return;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = voiceLang;
        window.speechSynthesis.speak(utterance);
    };

    // Clean up voice on close or unmount
    useEffect(() => {
        return () => {
            if (window.speechSynthesis) window.speechSynthesis.cancel();
            stopListening();
        };
    }, []);


    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        className="bg-white rounded-2xl shadow-2xl w-80 sm:w-96 flex flex-col mb-4 border overflow-hidden"
                        style={{ height: '450px', borderColor: hasEmergency ? '#ef4444' : '#e5e7eb' }}
                    >
                        {/* Header */}
                        <div className={clsx(
                            "p-4 flex items-center justify-between text-white shrink-0",
                            hasEmergency ? "bg-red-600 animate-pulse" : "bg-gradient-to-r from-blue-600 to-indigo-600"
                        )}>
                            <div className="flex items-center gap-2">
                                {hasEmergency ? <AlertTriangle className="w-5 h-5" /> : <Heart className="w-5 h-5" />}
                                <div>
                                    <h3 className="font-bold whitespace-nowrap">{hasEmergency ? 'URGENT ALERT' : 'Care AI Assistant'}</h3>
                                    {!hasEmergency && <p className="text-[10px] opacity-80">Reassuring AI Updates</p>}
                                </div>
                            </div>
                            <div className="flex items-center gap-1">
                                <select 
                                    className="bg-white/10 text-white text-xs border border-white/20 rounded-lg px-2 py-1 outline-none"
                                    value={voiceLang}
                                    onChange={(e) => setVoiceLang(e.target.value)}
                                    title="Voice Language"
                                >
                                    <option value="en-IN" className="text-black">English</option>
                                    <option value="hi-IN" className="text-black">हिंदी (Hindi)</option>
                                    <option value="or-IN" className="text-black">ଓଡ଼ିଆ (Odia)</option>
                                </select>
                                <button onClick={() => setVoiceActive(!voiceActive)} title="Toggle AI Voice Reply" className={clsx("p-1 rounded-full transition-colors", voiceActive ? "text-white" : "text-white/40")}>
                                    <Volume2 className="w-4 h-4" />
                                </button>
                                <button onClick={() => setIsOpen(false)} className="hover:bg-white/20 p-1 rounded-full text-white/90 transition-colors">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        {/* Emergency Banner */}
                        {hasEmergency && (
                            <div className="bg-red-50 p-3 border-b border-red-100 flex flex-col gap-1 shrink-0 text-sm">
                                <p className="font-bold text-red-700">Medical team has been alerted.</p>
                                {activeAlerts.map((alt, i) => (
                                    <p key={i} className="text-red-600 text-xs">• {alt}</p>
                                ))}
                            </div>
                        )}

                        {/* Chat Messages */}
                        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 bg-gray-50">
                            {!patient ? (
                                <p className="text-center text-sm text-gray-400 my-auto">Please select a patient to chat regarding their health.</p>
                            ) : (
                                messages.map((msg, i) => (
                                    <div key={i} className={clsx(
                                        "max-w-[85%] rounded-2xl px-4 py-2 text-sm shadow-sm",
                                        msg.sender === 'user' 
                                            ? "bg-blue-600 text-white self-end rounded-tr-sm" 
                                            : "bg-white text-gray-700 self-start rounded-tl-sm border border-gray-100"
                                    )}>
                                        <p className="whitespace-pre-wrap">{msg.text}</p>
                                    </div>
                                ))
                            )}
                            {loading && (
                                <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-sm px-4 py-3 self-start shadow-sm flex items-center gap-2 justify-center w-16">
                                    <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-gray-100 flex items-center gap-2 shrink-0 relative">
                            {supported && (
                                <button
                                    type="button"
                                    onClick={toggleListening}
                                    disabled={!patient}
                                    className={clsx(
                                        "p-2 rounded-xl transition-colors shrink-0 disabled:opacity-50",
                                        listening ? "bg-red-100 text-red-600 animate-pulse" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                    )}
                                    title="Voice Input"
                                >
                                    {listening ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
                                </button>
                            )}
                            <input
                                type="text"
                                value={inputStr}
                                onChange={e => setInputStr(e.target.value)}
                                placeholder={patient ? (listening ? "Listening..." : "Ask about health, vitals...") : "Select patient first..."}
                                disabled={!patient || loading}
                                className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
                            />
                            <button
                                type="submit"
                                disabled={!inputStr.trim() || !patient || loading}
                                className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                            >
                                <Send className="w-4 h-4" />
                            </button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                className={clsx(
                    "p-4 rounded-full shadow-xl text-white flex items-center justify-center transition-colors relative z-50",
                    hasEmergency ? "bg-red-600 hover:bg-red-700 animate-pulse" : isOpen ? "bg-gray-800 hover:bg-gray-900" : "bg-blue-600 hover:bg-blue-700"
                )}
            >
                {hasEmergency && !isOpen && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full border-2 border-red-600"></span>
                )}
                {isOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
            </motion.button>
        </div>
    );
};

export default FamilyAIAssistant;
