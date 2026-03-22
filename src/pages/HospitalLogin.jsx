import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Building2, KeyRound, User, Users, Activity, ShieldCheck,
    ArrowLeft, LogIn, Eye, EyeOff, MapPin, Info
} from 'lucide-react';
import clsx from 'clsx';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useHospital } from '../context/HospitalContext';

const ROLES = [
    { id: 'family',  label: 'Family Member', icon: Users,       color: 'text-green-600',  bg: 'bg-green-50',   ring: 'ring-green-400',   active: 'border-green-400 bg-green-50' },
    { id: 'doctor',  label: 'Doctor',         icon: Activity,    color: 'text-blue-600',   bg: 'bg-blue-50',    ring: 'ring-blue-400',    active: 'border-blue-400 bg-blue-50' },
    { id: 'nurse',   label: 'Nurse',          icon: User,        color: 'text-purple-600', bg: 'bg-purple-50',  ring: 'ring-purple-400',  active: 'border-purple-400 bg-purple-50' },
    { id: 'admin',   label: 'Admin',          icon: ShieldCheck, color: 'text-slate-600',  bg: 'bg-slate-50',   ring: 'ring-slate-400',   active: 'border-slate-400 bg-slate-50' },
];

const ROLE_DASHBOARD = {
    family: '/family',
    doctor: '/doctor',
    nurse: '/nurse',
    admin: '/admin',
};

const HospitalLogin = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { selectedHospital, hospitalLogin } = useHospital();

    // Default role to the logged-in user's role
    const defaultRole = user?.role && ROLES.find(r => r.id === user.role) ? user.role : 'family';
    const [role, setRole] = useState(defaultRole);
    const [accessId, setAccessId] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showHint, setShowHint] = useState(false);

    // Redirect if no hospital selected
    if (!selectedHospital) {
        navigate('/hospital-select');
        return null;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        const result = await hospitalLogin(accessId, password, role);
        if (result.success) {
            navigate(ROLE_DASHBOARD[role]);
        } else {
            setError(result.error);
        }
        setLoading(false);
    };

    // Hint pattern for demo
    const selectedRole = ROLES.find(r => r.id === role);
    const codeMap = {
        'AIIMS Bhubaneswar': 'AIIMS',
        'Apollo Hospitals Bhubaneswar': 'APOL',
        'Aswini Hospital': 'ASWI',
        'Ayush Hospital': 'AYSH',
        'Capital Hospital': 'CAPH',
        'Care Hospitals Bhubaneswar': 'CARE',
        'Fortis Hospital Bhubaneswar': 'FORT',
        'Hi-Tech Medical College & Hospital': 'HITC',
        'IMS & SUM Hospital': 'IMSS',
        'Kalinga Hospital': 'KALI',
        'Kar Clinic & Hospital': 'KARL',
        'KIMS Bhubaneswar': 'KIMS',
        'Maharaja Krishna Chandra Gajapati Medical College': 'MKGM',
        'Matrusree Superspeciality Hospital': 'MATR',
        'Nightingale Hospital': 'NGHT',
        'Odisha Trauma Care Centre': 'ODTC',
        'Sparsh Hospital Bhubaneswar': 'SPAR',
        'Sri Ram Chandra Bhanj (SCB) Medical College': 'SRCB',
        'Uana Nursing Home': 'UANA',
        'Vivekananda Institute of Medical Sciences': 'VIMS',
    };
    const roleCode = { family: 'FAM', doctor: 'DOC', nurse: 'NUR', admin: 'ADM' };
    const rolePass = { family: 'fam2025', doctor: 'doc2025', nurse: 'nur2025', admin: 'adm2025' };
    const hospCode = codeMap[selectedHospital?.name] || 'HOSP';
    const demoId   = `${hospCode}-${roleCode[role]}-001`;
    const demoPass = rolePass[role];

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 via-blue-50 to-cyan-50 relative overflow-hidden px-4">
            {/* Background blobs */}
            <div className="absolute inset-0 z-0 pointer-events-none">
                <div className="absolute top-0 -left-10 w-96 h-96 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-25 animate-blob" />
                <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000" />
                <div className="absolute bottom-10 left-1/3 w-80 h-80 bg-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="relative z-10 w-full max-w-md"
            >
                {/* Back button */}
                <button
                    onClick={() => navigate('/hospital-select')}
                    className="flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 transition-colors mb-6 font-medium"
                >
                    <ArrowLeft size={16} />
                    Change Hospital
                </button>

                <div className="bg-white/80 backdrop-blur-md rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/60 p-8">
                    {/* Hospital badge */}
                    <div className="mb-6 p-4 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-2xl text-white">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                                <Building2 size={20} className="text-white" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs text-blue-100 font-medium">Selected Hospital</p>
                                <h2 className="font-bold text-base leading-tight">{selectedHospital.name}</h2>
                                <div className="flex items-center gap-1 mt-0.5">
                                    <MapPin size={10} className="text-blue-200 flex-shrink-0" />
                                    <p className="text-xs text-blue-100 truncate">{selectedHospital.address}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Title */}
                    <div className="flex items-center gap-3 mb-1">
                        <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-xl flex items-center justify-center shadow-md shadow-blue-500/30">
                            <KeyRound size={18} className="text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-slate-800">Hospital Access</h1>
                            <p className="text-xs text-slate-500">Enter credentials for your role</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5 mt-6">
                        {/* Role selector */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">Your Role</label>
                            <div className="grid grid-cols-2 gap-2">
                                {ROLES.map((r) => (
                                    <button
                                        key={r.id}
                                        type="button"
                                        onClick={() => { setRole(r.id); setError(''); setAccessId(''); setPassword(''); }}
                                        className={clsx(
                                            'flex items-center gap-2 p-3 rounded-xl border transition-all duration-200 text-left',
                                            role === r.id
                                                ? `${r.active} border-2 shadow-sm`
                                                : 'border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300'
                                        )}
                                    >
                                        <r.icon className={clsx('w-4 h-4 flex-shrink-0', r.color)} />
                                        <span className={clsx('text-xs font-semibold', role === r.id ? 'text-slate-800' : 'text-slate-500')}>
                                            {r.label}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Access ID */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">
                                Hospital Access ID
                            </label>
                            <div className="relative">
                                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                                <input
                                    type="text"
                                    required
                                    value={accessId}
                                    onChange={(e) => setAccessId(e.target.value)}
                                    placeholder={`e.g. ${demoId}`}
                                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm font-mono"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Password</label>
                            <div className="relative">
                                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        {/* Error */}
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: -4 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl"
                            >
                                {error}
                            </motion.div>
                        )}

                        {/* Demo hint */}
                        <button
                            type="button"
                            onClick={() => setShowHint(!showHint)}
                            className="flex items-center gap-1.5 text-xs text-blue-500 hover:text-blue-700 transition-colors font-medium"
                        >
                            <Info size={12} />
                            {showHint ? 'Hide' : 'Show'} demo credentials
                        </button>
                        {showHint && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs space-y-1"
                            >
                                <p className="font-bold text-blue-700">Demo credentials for this hospital:</p>
                                <p className="text-blue-600 font-mono">Access ID: <span className="font-bold">{demoId}</span></p>
                                <p className="text-blue-600 font-mono">Password: <span className="font-bold">{demoPass}</span></p>
                                <button
                                    type="button"
                                    onClick={() => { setAccessId(demoId); setPassword(demoPass); }}
                                    className="mt-1 bg-blue-600 text-white px-3 py-1 rounded-lg text-xs font-semibold hover:bg-blue-700 transition-colors"
                                >
                                    Auto-fill
                                </button>
                            </motion.div>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-cyan-500 text-white rounded-xl font-bold text-sm hover:from-blue-700 hover:to-cyan-600 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <>Verifying...</>
                            ) : (
                                <>
                                    <LogIn size={16} />
                                    Access {selectedRole?.label} Dashboard
                                </>
                            )}
                        </button>
                    </form>
                </div>

                <p className="text-center text-xs text-slate-400 mt-4">
                    Credentials are provided by your hospital's IT department.
                </p>
            </motion.div>
        </div>
    );
};

export default HospitalLogin;
