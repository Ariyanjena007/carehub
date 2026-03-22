import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Map, Navigation, ArrowRight, MapPin, Search } from 'lucide-react';

const HospitalMap = () => {
    const [destination, setDestination] = useState('');
    const [navigating, setNavigating] = useState(false);

    const locations = [
        { id: 'icu', name: 'ICU Ward (West Wing)' },
        { id: 'opd', name: 'OPD Clinic' },
        { id: 'lab', name: 'Pathology Lab' },
        { id: 'pharmacy', name: 'Pharmacy (Ground Floor)' },
        { id: 'cafeteria', name: 'Cafeteria' },
    ];

    const handleNavigate = () => {
        if (destination) {
            setNavigating(true);
        }
    };

    return (
        <div className="h-[calc(100vh-120px)] flex flex-col md:flex-row gap-6">
            {/* Sidebar / Controls */}
            <div className="w-full md:w-80 space-y-6">
                <div className="glass-card p-6 space-y-6">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                            <Map className="text-blue-600" />
                            Navigation
                        </h1>
                        <p className="text-slate-500 text-sm">Find your way around the hospital</p>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Select Destination</label>
                            <div className="relative">
                                <select
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-blue-500 outline-none appearance-none"
                                    value={destination}
                                    onChange={(e) => {
                                        setDestination(e.target.value);
                                        setNavigating(false);
                                    }}
                                >
                                    <option value="">Where do you want to go?</option>
                                    {locations.map(loc => (
                                        <option key={loc.id} value={loc.id}>{loc.name}</option>
                                    ))}
                                </select>
                                <MapPin size={18} className="absolute right-4 top-3.5 text-slate-400 pointer-events-none" />
                            </div>
                        </div>

                        <button
                            onClick={handleNavigate}
                            disabled={!destination}
                            className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                        >
                            <Navigation size={18} />
                            Start Navigation
                        </button>
                    </div>

                    {navigating && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="bg-blue-50 border border-blue-200 rounded-xl p-4"
                        >
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">1</div>
                                <p className="text-sm text-slate-700">Go straight for 50m</p>
                            </div>
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">2</div>
                                <p className="text-sm text-slate-700">Turn right at the elevators</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600 font-bold">3</div>
                                <p className="text-sm text-slate-700">Destination on your left</p>
                            </div>
                        </motion.div>
                    )}
                </div>

                <div className="glass-panel p-4 bg-orange-50 border-orange-200">
                    <h3 className="font-bold text-orange-800 flex items-center gap-2 text-sm mb-1">
                        <ArrowRight size={16} />
                        Emergency Exits
                    </h3>
                    <p className="text-xs text-orange-700">Follow the green floor markings for the nearest exit.</p>
                </div>
            </div>

            {/* Map Area */}
            <div className="flex-1 glass-card p-4 relative overflow-hidden flex items-center justify-center bg-slate-100">
                <div className="absolute inset-0 z-0 opacity-5"
                    style={{
                        backgroundImage: 'radial-gradient(#2563EB 1px, transparent 1px)',
                        backgroundSize: '20px 20px'
                    }}>
                </div>

                {/* Mock Map Visual */}
                <div className="relative w-full h-full max-w-2xl max-h-[600px] border-4 border-slate-200 bg-white rounded-3xl shadow-inner p-8 overflow-hidden">
                    {/* Corridor structure */}
                    <div className="absolute top-1/2 left-0 right-0 h-32 bg-slate-50 border-y-2 border-slate-200 -mt-16"></div>
                    <div className="absolute top-0 bottom-0 left-1/2 w-32 bg-slate-50 border-x-2 border-slate-200 -ml-16"></div>

                    {/* Rooms */}
                    <div className="absolute top-10 left-10 w-32 h-32 bg-blue-50 rounded-xl border-2 border-blue-200 flex items-center justify-center text-blue-800 font-bold text-xs">ICU</div>
                    <div className="absolute bottom-10 right-10 w-40 h-32 bg-green-50 rounded-xl border-2 border-green-200 flex items-center justify-center text-green-800 font-bold text-xs">Pharmacy</div>

                    {/* User Position */}
                    <motion.div
                        className="absolute bottom-4 left-1/2 -ml-4 z-20"
                        animate={navigating ? { y: -250, x: 100 } : {}}
                        transition={{ duration: 4, ease: "easeInOut" }}
                    >
                        <div className="w-8 h-8 bg-blue-600 rounded-full border-4 border-white shadow-lg flex items-center justify-center">
                            <Navigation size={14} className="text-white transform rotate-45" />
                        </div>
                        <div className="w-20 bg-black/50 text-white text-[10px] px-2 py-0.5 rounded-full absolute -bottom-6 -left-6 text-center backdrop-blur-sm">
                            You are here
                        </div>
                    </motion.div>

                    {/* Path Line (shown when navigating) */}
                    {navigating && (
                        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
                            <motion.path
                                d="M 50% 90% L 50% 50% L 70% 50% L 70% 80%"
                                fill="none"
                                stroke="#2563EB"
                                strokeWidth="4"
                                strokeDasharray="10 5"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 2 }}
                            />
                            <circle cx="70%" cy="80%" r="6" fill="#EF4444" />
                        </svg>
                    )}
                </div>
            </div>
        </div>
    );
};

export default HospitalMap;
