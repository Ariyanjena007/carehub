import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, Search, MapPin, ChevronRight, LogOut, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useHospital } from '../context/HospitalContext';
import { supabase } from '../lib/supabaseClient';

const HospitalSelector = () => {
    const { user, logout } = useAuth();
    const { selectHospital } = useHospital();
    const navigate = useNavigate();

    const [hospitals, setHospitals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        const fetchHospitals = async () => {
            const { data, error } = await supabase
                .from('hospitals')
                .select('*')
                .order('name', { ascending: true });

            if (!error && data) {
                setHospitals(data);
            }
            setLoading(false);
        };
        fetchHospitals();
    }, []);

    const filtered = hospitals.filter((h) =>
        h.name.toLowerCase().includes(search.toLowerCase()) ||
        h.address?.toLowerCase().includes(search.toLowerCase())
    );

    const handleSelect = (hospital) => {
        selectHospital(hospital);
        navigate('/hospital-login');
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 relative overflow-hidden">
            {/* Background blobs */}
            <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="absolute -top-20 -left-20 w-80 h-80 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob" />
                <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000" />
                <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-25 animate-blob animation-delay-4000" />
            </div>

            <div className="relative z-10 max-w-4xl mx-auto px-4 py-10">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-10"
                >
                    {/* Top bar */}
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
                                <Building2 size={20} className="text-white" />
                            </div>
                            <div className="text-left">
                                <p className="text-xs text-slate-500">Welcome back</p>
                                <p className="text-sm font-semibold text-slate-800">{user?.name || user?.email}</p>
                            </div>
                        </div>
                        <button
                            onClick={logout}
                            className="flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-red-500 transition-colors px-3 py-1.5 rounded-xl hover:bg-red-50"
                        >
                            <LogOut size={14} />
                            Sign Out
                        </button>
                    </div>

                    {/* Title */}
                    <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-4">
                        <MapPin size={12} />
                        Bhubaneswar, Odisha
                    </div>
                    <h1 className="text-4xl font-bold text-slate-800 mb-3">
                        Select Your Hospital
                    </h1>
                    <p className="text-slate-500 max-w-md mx-auto text-sm leading-relaxed">
                        Choose the hospital where your patient is admitted. You'll need the
                        hospital-specific login credentials to access patient information.
                    </p>
                </motion.div>

                {/* Search bar */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="relative mb-8"
                >
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search hospitals by name or area..."
                        className="w-full pl-12 pr-4 py-4 rounded-2xl border border-slate-200 bg-white/80 backdrop-blur-sm shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-slate-800 placeholder-slate-400"
                    />
                    {search && (
                        <button
                            onClick={() => setSearch('')}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors text-xs font-semibold"
                        >
                            Clear
                        </button>
                    )}
                </motion.div>

                {/* Count badge */}
                {!loading && (
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.15 }}
                        className="text-xs text-slate-400 font-medium mb-4 text-center"
                    >
                        {filtered.length === hospitals.length
                            ? `${hospitals.length} hospitals listed — sorted A–Z`
                            : `${filtered.length} of ${hospitals.length} hospitals match`}
                    </motion.p>
                )}

                {/* Hospital list */}
                {loading ? (
                    <div className="flex items-center justify-center py-24 gap-3 text-slate-400">
                        <Loader2 size={22} className="animate-spin" />
                        <span className="font-medium">Loading hospitals...</span>
                    </div>
                ) : filtered.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-20"
                    >
                        <Building2 size={48} className="text-slate-300 mx-auto mb-4" />
                        <p className="text-slate-500 font-medium">No hospitals found for "{search}"</p>
                        <p className="text-slate-400 text-sm mt-1">Try a different search term</p>
                    </motion.div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <AnimatePresence>
                            {filtered.map((hospital, i) => (
                                <motion.button
                                    key={hospital.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ delay: Math.min(i * 0.04, 0.4) }}
                                    onClick={() => handleSelect(hospital)}
                                    className="w-full text-left group bg-white/70 backdrop-blur-sm border border-slate-200 rounded-2xl p-5 hover:border-blue-400 hover:shadow-lg hover:shadow-blue-500/10 hover:bg-white transition-all duration-200 flex items-start justify-between gap-4"
                                >
                                    <div className="flex items-start gap-4 flex-1 min-w-0">
                                        {/* Icon */}
                                        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-100 to-cyan-100 border border-blue-200 flex items-center justify-center flex-shrink-0 group-hover:from-blue-600 group-hover:to-cyan-500 transition-all duration-200">
                                            <Building2 size={18} className="text-blue-600 group-hover:text-white transition-colors duration-200" />
                                        </div>
                                        {/* Info */}
                                        <div className="min-w-0">
                                            <h3 className="font-bold text-slate-800 group-hover:text-blue-700 transition-colors leading-tight text-sm">
                                                {hospital.name}
                                            </h3>
                                            <div className="flex items-start gap-1 mt-1">
                                                <MapPin size={11} className="text-slate-400 mt-0.5 flex-shrink-0" />
                                                <p className="text-xs text-slate-400 leading-snug">{hospital.address}</p>
                                            </div>
                                            <span className="inline-block mt-2 text-[10px] font-semibold text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full">
                                                Bhubaneswar
                                            </span>
                                        </div>
                                    </div>
                                    <ChevronRight size={18} className="text-slate-300 group-hover:text-blue-500 flex-shrink-0 mt-1 transition-colors" />
                                </motion.button>
                            ))}
                        </AnimatePresence>
                    </div>
                )}

                {/* Footer note */}
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="text-center text-xs text-slate-400 mt-10"
                >
                    After selecting a hospital, you'll need to enter the hospital-specific<br />
                    Access ID & Password provided to your role.
                </motion.p>
            </div>
        </div>
    );
};

export default HospitalSelector;
