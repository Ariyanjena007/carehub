import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Monitor, Maximize2, Minimize2, Wifi, WifiOff, RefreshCw, Eye,
    EyeOff, Camera, Radio, Activity, Heart, Thermometer, Wind,
    Volume2, VolumeX, Grid2X2, Layers, ChevronLeft, ChevronRight,
    AlertTriangle, Shield, Zap, RotateCcw, Play, Pause, X, Headphones,
    CircleDot
} from 'lucide-react';

// ─── Simulated ICU Camera Feeds ─────────────────────────────────────────────
const ICU_CAMERAS = [
    {
        id: 'cam-1',
        label: 'Bed A – Sarah Jenkins',
        room: 'ICU-104',
        status: 'live',
        patientStatus: 'stable',
        overlay: { hr: 78, spo2: 98, temp: 36.8, rr: 16, bp: '118/76' },
        scanlines: true,
    },
    {
        id: 'cam-2',
        label: 'Bed B – Nurse Station',
        room: 'ICU-NS',
        status: 'live',
        patientStatus: null,
        overlay: { hr: null, spo2: null, temp: null, rr: null, bp: null },
        scanlines: true,
    },
    {
        id: 'cam-3',
        label: 'Bed C – Entry Corridor',
        room: 'ICU-Corr',
        status: 'live',
        patientStatus: null,
        overlay: null,
        scanlines: true,
    },
    {
        id: 'cam-4',
        label: 'Bed D – Raj Patel',
        room: 'ICU-107',
        status: 'live',
        patientStatus: 'warning',
        overlay: { hr: 102, spo2: 93, temp: 38.2, rr: 22, bp: '145/92' },
        scanlines: true,
    },
];

// ─── Animated Pulse ECG Strip ─────────────────────────────────────────────
const ECGStrip = ({ color = '#22c55e', speed = 1 }) => {
    const ecgPath =
        'M0 30 L15 30 L20 30 L23 10 L26 50 L29 30 L35 30 L50 30 L55 30 L58 10 L61 50 L64 30 L70 30 L85 30 L90 30 L93 10 L96 50 L99 30 L105 30';
    return (
        <svg viewBox="0 0 105 60" className="w-full h-8 overflow-hidden" aria-hidden="true">
            <defs>
                <linearGradient id={`ecgGrad-${color.replace('#', '')}`} x1="0" x2="1" y1="0" y2="0">
                    <stop offset="0%" stopColor={color} stopOpacity="0" />
                    <stop offset="40%" stopColor={color} stopOpacity="1" />
                    <stop offset="100%" stopColor={color} stopOpacity="1" />
                </linearGradient>
                <clipPath id="ecgClip">
                    <rect x="0" y="0" width="105" height="60" />
                </clipPath>
            </defs>
            <path d={ecgPath} stroke={`url(#ecgGrad-${color.replace('#', '')})`} strokeWidth="1.5" fill="none" clipPath="url(#ecgClip)">
                <animateTransform
                    attributeName="transform"
                    type="translate"
                    from="0 0"
                    to="-105 0"
                    dur={`${2 / speed}s`}
                    repeatCount="indefinite"
                />
            </path>
            <path d={ecgPath} stroke={`url(#ecgGrad-${color.replace('#', '')})`} strokeWidth="1.5" fill="none" clipPath="url(#ecgClip)"
                transform="translate(105,0)">
                <animateTransform
                    attributeName="transform"
                    type="translate"
                    from="105 0"
                    to="0 0"
                    dur={`${2 / speed}s`}
                    repeatCount="indefinite"
                />
            </path>
        </svg>
    );
};

// ─── Fake "camera" scene rendered in CSS/Canvas – no real stream needed ─────
const CameraScene = ({ camera, isActive, vrMode }) => {
    const canvasRef = useRef(null);
    const animRef = useRef(null);
    const frameRef = useRef(0);

    const drawScene = useCallback(function draw() {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const { width, height } = canvas;
        frameRef.current += 0.4;
        const t = frameRef.current;

        // Dark hospital room gradient background
        const bg = ctx.createRadialGradient(width / 2, height / 2, 10, width / 2, height / 2, width * 0.7);
        bg.addColorStop(0, camera.id === 'cam-3' ? '#0a1628' : '#050d1a');
        bg.addColorStop(1, '#000408');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        // Ceiling lights
        const lightPositions = [width * 0.25, width * 0.5, width * 0.75];
        lightPositions.forEach((lx) => {
            const lightGlow = ctx.createRadialGradient(lx, 0, 0, lx, 0, 120);
            lightGlow.addColorStop(0, 'rgba(180,220,255,0.18)');
            lightGlow.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = lightGlow;
            ctx.fillRect(0, 0, width, height);
        });

        if (camera.id !== 'cam-3') {
            // Bed silhouette
            ctx.fillStyle = '#0d1e33';
            ctx.fillRect(width * 0.15, height * 0.45, width * 0.7, height * 0.4);
            // Pillow
            ctx.fillStyle = '#162540';
            ctx.beginPath();
            ctx.roundRect(width * 0.2, height * 0.38, width * 0.6, height * 0.12, 8);
            ctx.fill();

            if (camera.overlay) {
                // Patient silhouette
                ctx.fillStyle = 'rgba(22,50,90,0.8)';
                ctx.beginPath();
                ctx.ellipse(width / 2, height * 0.42, 34, 18, 0, 0, Math.PI * 2);
                ctx.fill();
                // Breathing animation
                const breathScale = 1 + Math.sin(t * 0.05) * 0.015;
                ctx.save();
                ctx.translate(width / 2, height * 0.5);
                ctx.scale(breathScale, breathScale);
                ctx.fillStyle = 'rgba(22,50,90,0.6)';
                ctx.fillRect(-55, 0, 110, height * 0.2);
                ctx.restore();

                // Monitor glow (blue/green medical displays)
                const monGlow = ctx.createRadialGradient(width * 0.78, height * 0.3, 0, width * 0.78, height * 0.3, 50);
                const gColor = camera.patientStatus === 'warning' ? 'rgba(251,191,36,' : 'rgba(34,197,94,';
                monGlow.addColorStop(0, gColor + '0.25)');
                monGlow.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = monGlow;
                ctx.fillRect(0, 0, width, height);

                // Monitor screen rect
                ctx.fillStyle = camera.patientStatus === 'warning' ? '#1a1200' : '#001510';
                ctx.beginPath();
                ctx.roundRect(width * 0.65, height * 0.18, width * 0.26, height * 0.28, 4);
                ctx.fill();
                ctx.strokeStyle = camera.patientStatus === 'warning' ? '#fbbf24' : '#22c55e';
                ctx.lineWidth = 1;
                ctx.stroke();
            }
        } else {
            // Corridor scene
            ctx.strokeStyle = 'rgba(30,80,140,0.3)';
            ctx.lineWidth = 1;
            for (let i = 0; i < 6; i++) {
                ctx.beginPath();
                ctx.moveTo((width / 6) * i, 0);
                ctx.lineTo(width / 2, height / 2);
                ctx.stroke();
            }
        }

        // Nurse station or misc lights
        if (camera.id === 'cam-2') {
            const deskGlow = ctx.createRadialGradient(width * 0.5, height * 0.6, 0, width * 0.5, height * 0.6, 80);
            deskGlow.addColorStop(0, 'rgba(100,160,250,0.2)');
            deskGlow.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = deskGlow;
            ctx.fillRect(0, 0, width, height);
        }

        // Scanlines overlay
        if (camera.scanlines) {
            for (let y = 0; y < height; y += 3) {
                ctx.fillStyle = 'rgba(0,0,0,0.12)';
                ctx.fillRect(0, y, width, 1);
            }
        }

        // VR barrel distortion effect (subtle vignette)
        if (vrMode) {
            const vignette = ctx.createRadialGradient(width / 2, height / 2, height * 0.3, width / 2, height / 2, height * 0.8);
            vignette.addColorStop(0, 'rgba(0,0,0,0)');
            vignette.addColorStop(1, 'rgba(0,0,0,0.7)');
            ctx.fillStyle = vignette;
            ctx.fillRect(0, 0, width, height);
        }

        // Timestamp
        const now = new Date();
        const ts = now.toTimeString().split(' ')[0];
        ctx.font = '10px monospace';
        ctx.fillStyle = 'rgba(100,200,150,0.7)';
        ctx.fillText(`${ts} REC`, 8, 16);

        // REC dot
        const pulse = Math.sin(t * 0.1) > 0;
        if (pulse) {
            ctx.beginPath();
            ctx.arc(width - 20, 12, 4, 0, Math.PI * 2);
            ctx.fillStyle = '#ef4444';
            ctx.fill();
        }

        animRef.current = requestAnimationFrame(draw);
    }, [camera, vrMode]);

    useEffect(() => {
        animRef.current = requestAnimationFrame(drawScene);
        return () => cancelAnimationFrame(animRef.current);
    }, [drawScene]);

    return (
        <canvas
            ref={canvasRef}
            width={640}
            height={360}
            className="w-full h-full object-cover"
            style={{ imageRendering: 'pixelated' }}
        />
    );
};

// ─── Vitals Overlay on a camera feed ─────────────────────────────────────────
const VitalsOverlay = ({ overlay, patientStatus, visible }) => {
    if (!overlay || !visible) return null;
    const isWarn = patientStatus === 'warning';
    return (
        <div className="absolute bottom-0 left-0 right-0 p-2 pointer-events-none">
            <div className={`rounded-xl p-2 backdrop-blur-sm border ${isWarn
                ? 'bg-yellow-950/80 border-yellow-500/40'
                : 'bg-green-950/80 border-green-500/30'}`}>
                <div className="flex gap-3 flex-wrap items-center">
                    {overlay.hr && (
                        <div className="flex items-center gap-1">
                            <Heart size={10} className={isWarn ? 'text-yellow-400' : 'text-green-400'} />
                            <span className={`text-xs font-mono font-bold ${isWarn ? 'text-yellow-300' : 'text-green-300'}`}>
                                {overlay.hr} <span className="text-[9px] opacity-70">bpm</span>
                            </span>
                        </div>
                    )}
                    {overlay.spo2 && (
                        <div className="flex items-center gap-1">
                            <Wind size={10} className={isWarn ? 'text-yellow-400' : 'text-green-400'} />
                            <span className={`text-xs font-mono font-bold ${isWarn ? 'text-yellow-300' : 'text-green-300'}`}>
                                SpO₂ {overlay.spo2}%
                            </span>
                        </div>
                    )}
                    {overlay.temp && (
                        <div className="flex items-center gap-1">
                            <Thermometer size={10} className={isWarn ? 'text-yellow-400' : 'text-blue-400'} />
                            <span className={`text-xs font-mono ${isWarn ? 'text-yellow-300' : 'text-blue-300'}`}>
                                {overlay.temp}°C
                            </span>
                        </div>
                    )}
                    {overlay.bp && (
                        <div className="flex items-center gap-1">
                            <Activity size={10} className="text-purple-400" />
                            <span className="text-xs font-mono text-purple-300">{overlay.bp}</span>
                        </div>
                    )}
                </div>
                {isWarn && (
                    <div className="flex items-center gap-1 mt-1">
                        <AlertTriangle size={8} className="text-yellow-400" />
                        <span className="text-[9px] text-yellow-400 font-semibold animate-pulse">ATTENTION REQUIRED</span>
                    </div>
                )}
            </div>
        </div>
    );
};

// ─── Single camera tile ──────────────────────────────────────────────────────
const CameraCard = ({ camera, isSelected, onClick, showVitals, vrMode, isFullscreen }) => {
    const isLive = camera.status === 'live';
    const isWarn = camera.patientStatus === 'warning';

    return (
        <motion.div
            layout
            onClick={onClick}
            whileHover={{ scale: isFullscreen ? 1 : 1.015 }}
            className={`relative rounded-2xl overflow-hidden cursor-pointer border-2 transition-all duration-200 ${isSelected
                ? 'border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.5)]'
                : isWarn
                    ? 'border-yellow-500/60 shadow-[0_0_12px_rgba(234,179,8,0.3)]'
                    : 'border-slate-700/50 hover:border-blue-400/40'
                }`}
            style={{ aspectRatio: isFullscreen ? 'auto' : '16/9' }}
        >
            {/* Camera scene */}
            <div className="absolute inset-0 bg-black">
                <CameraScene camera={camera} isActive={isSelected} vrMode={vrMode} />
            </div>

            {/* HUD top-left: camera label */}
            <div className="absolute top-2 left-2 flex items-center gap-1.5 bg-black/60 backdrop-blur-sm rounded-lg px-2 py-1">
                <Camera size={10} className="text-blue-400" />
                <span className="text-[10px] font-mono text-slate-300">{camera.room}</span>
                {isLive && (
                    <span className="flex items-center gap-1 ml-1">
                        <CircleDot size={8} className="text-red-500 animate-pulse" />
                        <span className="text-[9px] text-red-400 font-bold">LIVE</span>
                    </span>
                )}
            </div>

            {/* VR tag when active */}
            {vrMode && isSelected && (
                <div className="absolute top-2 right-2 bg-blue-600/80 backdrop-blur-sm text-white text-[9px] font-bold rounded-lg px-2 py-1 flex items-center gap-1">
                    <Eye size={8} />  VR VIEW
                </div>
            )}

            {/* Warning badge */}
            {isWarn && (
                <div className="absolute top-2 right-2 bg-yellow-500/90 text-black text-[9px] font-bold rounded-lg px-2 py-1 flex items-center gap-1 animate-pulse">
                    <AlertTriangle size={8} /> ALERT
                </div>
            )}

            {/* Vitals */}
            <VitalsOverlay overlay={camera.overlay} patientStatus={camera.patientStatus} visible={showVitals} />

            {/* ECG strip for patient beds */}
            {camera.overlay && showVitals && (
                <div className="absolute bottom-16 left-2 right-2">
                    <ECGStrip
                        color={isWarn ? '#fbbf24' : '#22c55e'}
                        speed={camera.patientStatus === 'warning' ? 1.4 : 1}
                    />
                </div>
            )}

            {/* Selected glow ring */}
            {isSelected && (
                <div className="absolute inset-0 rounded-2xl ring-2 ring-blue-500/60 pointer-events-none" />
            )}
        </motion.div>
    );
};

// ─── Main ICU VR Monitor Component ───────────────────────────────────────────
const ICUVRMonitor = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [vrMode, setVrMode] = useState(false);
    const [isConnected, setIsConnected] = useState(true);
    const [showVitals, setShowVitals] = useState(true);
    const [muteAudio, setMuteAudio] = useState(true);
    const [layout, setLayout] = useState('grid'); // 'grid' | 'focus'
    const [selectedCam, setSelectedCam] = useState(ICU_CAMERAS[0].id);
    const [isReconnecting, setIsReconnecting] = useState(false);
    const [uptime, setUptime] = useState(0);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const panelRef = useRef(null);

    // Uptime counter
    useEffect(() => {
        if (!isOpen) return;
        const timer = setInterval(() => setUptime(s => s + 1), 1000);
        return () => clearInterval(timer);
    }, [isOpen]);

    const formatUptime = (s) => {
        const h = Math.floor(s / 3600).toString().padStart(2, '0');
        const m = Math.floor((s % 3600) / 60).toString().padStart(2, '0');
        const sec = (s % 60).toString().padStart(2, '0');
        return `${h}:${m}:${sec}`;
    };

    const handleReconnect = () => {
        setIsReconnecting(true);
        setIsConnected(false);
        setTimeout(() => {
            setIsConnected(true);
            setIsReconnecting(false);
        }, 2200);
    };

    const activeCam = ICU_CAMERAS.find(c => c.id === selectedCam);

    return (
        <>
            {/* ── Trigger Button ── */}
            <motion.button
                onClick={() => setIsOpen(true)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="w-full glass-card p-5 flex items-center gap-4 group cursor-pointer hover:border-blue-500/40 border-2 border-transparent transition-all duration-200"
            >
                {/* VR icon with animated glow */}
                <div className="relative flex-shrink-0">
                    <div className="absolute inset-0 rounded-2xl bg-blue-500 blur-md opacity-40 group-hover:opacity-70 transition-opacity animate-pulse" />
                    <div className="relative w-14 h-14 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center shadow-xl">
                        <Monitor size={28} className="text-white" />
                    </div>
                </div>

                <div className="text-left flex-1">
                    <div className="flex items-center gap-2">
                        <h3 className="font-bold text-slate-800 dark:text-white text-lg">Live VR ICU Monitoring</h3>
                        <span className="flex items-center gap-1 bg-red-100 text-red-600 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            <CircleDot size={7} className="animate-pulse" /> LIVE
                        </span>
                    </div>
                    <p className="text-slate-500 text-sm mt-0.5">
                        Watch {ICU_CAMERAS.filter(c => c.overlay).length} patient beds • {ICU_CAMERAS.length} cameras active
                    </p>
                    <div className="flex items-center gap-3 mt-2">
                        <span className="flex items-center gap-1 text-[11px] text-green-600 font-semibold">
                            <Wifi size={11} /> Live Stream
                        </span>
                        <span className="flex items-center gap-1 text-[11px] text-blue-600 font-semibold">
                            <Eye size={11} /> VR Ready
                        </span>
                        <span className="flex items-center gap-1 text-[11px] text-purple-600 font-semibold">
                            <Shield size={11} /> End-to-End Encrypted
                        </span>
                    </div>
                </div>

                <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 group-hover:bg-blue-100 transition-colors">
                        <ChevronRight size={20} />
                    </div>
                </div>
            </motion.button>

            {/* ── VR Monitor Modal ── */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
                        style={{ backdropFilter: 'blur(12px)', backgroundColor: 'rgba(0,5,20,0.92)' }}
                        onClick={(e) => { if (e.target === e.currentTarget) setIsOpen(false); }}
                    >
                        <motion.div
                            ref={panelRef}
                            initial={{ scale: 0.92, y: 30, opacity: 0 }}
                            animate={{ scale: 1, y: 0, opacity: 1 }}
                            exit={{ scale: 0.94, y: 20, opacity: 0 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                            className="relative flex flex-col rounded-3xl overflow-hidden border border-blue-900/50 shadow-[0_0_60px_rgba(59,130,246,0.25)]"
                            style={{
                                width: isFullscreen ? '100vw' : 'min(95vw,1100px)',
                                height: isFullscreen ? '100vh' : '90vh',
                                background: 'linear-gradient(145deg, #030b1a 0%, #05101f 50%, #030813 100%)',
                            }}
                        >
                            {/* Header bar */}
                            <div className="flex items-center justify-between px-5 py-3.5 border-b border-blue-900/40 bg-black/30 flex-shrink-0">
                                <div className="flex items-center gap-3">
                                    <div className="relative">
                                        <div className="absolute inset-0 rounded-xl bg-blue-500 blur opacity-50" />
                                        <div className="relative w-9 h-9 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center">
                                            <Monitor size={18} className="text-white" />
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h2 className="text-white font-bold text-base">ICU Live VR Monitor</h2>
                                            <span className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${isConnected ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'}`}>
                                                {isConnected ? <Wifi size={7} /> : <WifiOff size={7} />}
                                                {isConnected ? 'CONNECTED' : 'DISCONNECTED'}
                                            </span>
                                        </div>
                                        <p className="text-slate-500 text-[11px] font-mono">
                                            Session: {formatUptime(uptime)} &nbsp;|&nbsp; {ICU_CAMERAS.length} cameras &nbsp;|&nbsp; Encrypted stream
                                        </p>
                                    </div>
                                </div>

                                {/* Controls */}
                                <div className="flex items-center gap-2">
                                    {/* VR toggle */}
                                    <button
                                        onClick={() => setVrMode(v => !v)}
                                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${vrMode
                                            ? 'bg-blue-600 text-white shadow-[0_0_12px_rgba(59,130,246,0.5)]'
                                            : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                                    >
                                        <Eye size={12} /> VR
                                    </button>

                                    {/* Vitals */}
                                    <button
                                        onClick={() => setShowVitals(v => !v)}
                                        title={showVitals ? 'Hide Vitals' : 'Show Vitals'}
                                        className={`p-2 rounded-xl text-xs transition-colors ${showVitals ? 'bg-green-600/30 text-green-400' : 'bg-slate-800 text-slate-500 hover:bg-slate-700'}`}
                                    >
                                        <Activity size={14} />
                                    </button>

                                    {/* Layout */}
                                    <button
                                        onClick={() => setLayout(l => l === 'grid' ? 'focus' : 'grid')}
                                        title="Toggle layout"
                                        className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:bg-slate-700 transition-colors"
                                    >
                                        {layout === 'grid' ? <Layers size={14} /> : <Grid2X2 size={14} />}
                                    </button>

                                    {/* Audio */}
                                    <button
                                        onClick={() => setMuteAudio(m => !m)}
                                        className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:bg-slate-700 transition-colors"
                                    >
                                        {muteAudio ? <VolumeX size={14} /> : <Volume2 size={14} />}
                                    </button>

                                    {/* Reconnect */}
                                    <button
                                        onClick={handleReconnect}
                                        disabled={isReconnecting}
                                        className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:bg-slate-700 disabled:opacity-50 transition-colors"
                                    >
                                        <RefreshCw size={14} className={isReconnecting ? 'animate-spin' : ''} />
                                    </button>

                                    {/* Fullscreen */}
                                    <button
                                        onClick={() => setIsFullscreen(f => !f)}
                                        className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:bg-slate-700 transition-colors"
                                    >
                                        {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                                    </button>

                                    {/* Close */}
                                    <button
                                        onClick={() => setIsOpen(false)}
                                        className="p-2 rounded-xl bg-red-600/20 text-red-400 hover:bg-red-600/40 transition-colors"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                            </div>

                            {/* Alert banner for warning patients */}
                            {ICU_CAMERAS.some(c => c.patientStatus === 'warning') && (
                                <motion.div
                                    initial={{ height: 0 }}
                                    animate={{ height: 'auto' }}
                                    className="bg-yellow-500/10 border-b border-yellow-500/30 px-5 py-2 flex items-center gap-2"
                                >
                                    <AlertTriangle size={14} className="text-yellow-400 animate-pulse" />
                                    <span className="text-yellow-300 text-xs font-semibold">
                                        Attention: ICU-107 (Raj Patel) requires monitoring — elevated heart rate & SpO₂ below threshold
                                    </span>
                                    <button
                                        onClick={() => { setSelectedCam('cam-4'); setLayout('focus'); }}
                                        className="ml-auto text-[10px] bg-yellow-500/20 border border-yellow-500/40 text-yellow-400 px-2 py-0.5 rounded-lg hover:bg-yellow-500/30 transition-colors"
                                    >
                                        Jump to Cam
                                    </button>
                                </motion.div>
                            )}

                            {/* Main content */}
                            <div className="flex flex-1 overflow-hidden">
                                {/* Camera sidebar */}
                                <div className="w-[170px] flex-shrink-0 border-r border-blue-900/30 bg-black/20 flex flex-col overflow-y-auto">
                                    <div className="p-3 border-b border-blue-900/30">
                                        <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-widest">Cameras</p>
                                    </div>
                                    <div className="p-2 space-y-2">
                                        {ICU_CAMERAS.map(cam => (
                                            <button
                                                key={cam.id}
                                                onClick={() => { setSelectedCam(cam.id); setLayout('focus'); }}
                                                className={`w-full text-left rounded-xl p-2.5 transition-all border ${selectedCam === cam.id
                                                    ? 'bg-blue-600/20 border-blue-500/50 shadow-[0_0_8px_rgba(59,130,246,0.3)]'
                                                    : cam.patientStatus === 'warning'
                                                        ? 'bg-yellow-500/10 border-yellow-500/30 hover:bg-yellow-500/15'
                                                        : 'bg-slate-900/40 border-slate-700/30 hover:bg-slate-800/60'}`}
                                            >
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="text-[10px] font-mono text-slate-400">{cam.room}</span>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${cam.status === 'live' ? 'bg-red-500 animate-pulse' : 'bg-slate-600'}`} />
                                                </div>
                                                <p className="text-[11px] text-slate-300 font-medium leading-tight">{cam.label.split('–')[1]?.trim() || cam.label}</p>
                                                {cam.patientStatus && (
                                                    <span className={`inline-block mt-1 text-[9px] font-bold px-1.5 py-0.5 rounded-md ${cam.patientStatus === 'warning'
                                                        ? 'bg-yellow-500/20 text-yellow-400'
                                                        : 'bg-green-500/20 text-green-400'}`}>
                                                        {cam.patientStatus.toUpperCase()}
                                                    </span>
                                                )}
                                            </button>
                                        ))}
                                    </div>

                                    {/* Quick stats */}
                                    <div className="mt-auto p-3 border-t border-blue-900/30 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-slate-600 text-[10px]">Signal</span>
                                            <span className="text-green-400 text-[10px] font-mono">98%</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-slate-600 text-[10px]">Latency</span>
                                            <span className="text-blue-400 text-[10px] font-mono">12ms</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-slate-600 text-[10px]">Bitrate</span>
                                            <span className="text-purple-400 text-[10px] font-mono">4K/60</span>
                                        </div>
                                        <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                                            <motion.div
                                                animate={{ width: ['60%', '90%', '70%', '85%', '60%'] }}
                                                transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                                                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Main view area */}
                                <div className="flex-1 flex flex-col overflow-hidden">
                                    {/* VR mode banner */}
                                    {vrMode && (
                                        <div className="bg-blue-600/10 border-b border-blue-500/20 px-4 py-2 flex items-center gap-2">
                                            <Eye size={12} className="text-blue-400" />
                                            <span className="text-blue-300 text-xs">
                                                VR Mode Active – simulating 360° barrel distortion with depth enhancement
                                            </span>
                                            <span className="ml-auto flex items-center gap-1 text-[10px] text-blue-400/70">
                                                <Headphones size={10} /> Compatible with VR headset
                                            </span>
                                        </div>
                                    )}

                                    {/* Camera grid / focus view */}
                                    <div className="flex-1 overflow-auto p-4">
                                        {!isConnected ? (
                                            <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-500">
                                                <motion.div
                                                    animate={{ rotate: 360 }}
                                                    transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
                                                >
                                                    <RotateCcw size={40} className="text-blue-600/50" />
                                                </motion.div>
                                                <p className="text-sm font-medium">Reconnecting to ICU Camera Network…</p>
                                                <p className="text-xs text-slate-600">Please wait, establishing secure connection</p>
                                            </div>
                                        ) : layout === 'grid' ? (
                                            <div className="grid grid-cols-2 gap-3 h-full">
                                                {ICU_CAMERAS.map(cam => (
                                                    <CameraCard
                                                        key={cam.id}
                                                        camera={cam}
                                                        isSelected={selectedCam === cam.id}
                                                        onClick={() => setSelectedCam(cam.id)}
                                                        showVitals={showVitals}
                                                        vrMode={vrMode}
                                                        isFullscreen={false}
                                                    />
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="flex flex-col gap-3 h-full">
                                                {/* Focus cam */}
                                                <div className="flex-1 min-h-0 relative">
                                                    {activeCam && (
                                                        <CameraCard
                                                            camera={activeCam}
                                                            isSelected
                                                            onClick={() => { }}
                                                            showVitals={showVitals}
                                                            vrMode={vrMode}
                                                            isFullscreen
                                                        />
                                                    )}
                                                    {/* Camera label on focus */}
                                                    <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-black/70 backdrop-blur-sm px-4 py-1.5 rounded-full border border-blue-500/30">
                                                        <span className="text-white text-xs font-semibold">{activeCam?.label}</span>
                                                    </div>
                                                </div>
                                                {/* Thumbnail strip */}
                                                <div className="flex gap-2 h-[100px] flex-shrink-0">
                                                    {ICU_CAMERAS.map(cam => (
                                                        <button
                                                            key={cam.id}
                                                            onClick={() => setSelectedCam(cam.id)}
                                                            className={`relative flex-1 rounded-xl overflow-hidden border-2 transition-all ${selectedCam === cam.id ? 'border-blue-500' : 'border-slate-700/50 hover:border-blue-400/40'}`}
                                                        >
                                                            <CameraScene camera={cam} isActive={false} vrMode={false} />
                                                            <div className="absolute bottom-0 left-0 right-0 bg-black/70 px-2 py-1">
                                                                <span className="text-[9px] text-slate-300 font-mono">{cam.room}</span>
                                                            </div>
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Status footer */}
                                    <div className="flex-shrink-0 border-t border-blue-900/30 bg-black/20 px-4 py-2 flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <span className="flex items-center gap-1 text-[10px] text-green-400">
                                                <Shield size={9} /> 256-bit AES encrypted
                                            </span>
                                            <span className="text-[10px] text-slate-600">|</span>
                                            <span className="flex items-center gap-1 text-[10px] text-blue-400">
                                                <Zap size={9} /> Ultra-low latency
                                            </span>
                                            <span className="text-[10px] text-slate-600">|</span>
                                            <span className="flex items-center gap-1 text-[10px] text-purple-400">
                                                <Radio size={9} /> 4 feeds active
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] font-mono text-slate-500">
                                                Session: {formatUptime(uptime)}
                                            </span>
                                            <button
                                                onClick={() => setLayout(l => l === 'grid' ? 'focus' : 'grid')}
                                                className="text-[10px] text-slate-400 hover:text-white transition-colors flex items-center gap-1"
                                            >
                                                {layout === 'grid' ? <><Layers size={9} /> Focus View</> : <><Grid2X2 size={9} /> Grid View</>}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default ICUVRMonitor;
