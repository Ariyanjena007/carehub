import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Activity, User, Users, ShieldCheck, Mail, Lock, UserPlus,
    ArrowLeft, Phone, Building2, BadgeCheck, Hash
} from 'lucide-react';
import clsx from 'clsx';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const InputField = ({ icon: Icon, label, type = 'text', value, onChange, placeholder, required = true, hint }) => (
    <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
        <div className="relative">
            <Icon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
                type={type}
                required={required}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all text-sm"
                placeholder={placeholder}
                value={value}
                onChange={onChange}
            />
        </div>
        {hint && <p className="text-xs text-slate-400 mt-1 ml-1">{hint}</p>}
    </div>
);

const Register = () => {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [role, setRole] = useState('doctor');
    const [name, setName]         = useState('');
    const [email, setEmail]       = useState('');
    const [password, setPassword] = useState('');
    // Role-specific extras
    const [phone, setPhone]             = useState('');
    const [hospitalName, setHospitalName] = useState('');
    const [staffId, setStaffId]         = useState('');

    const [error, setError]   = useState('');
    const [loading, setLoading] = useState(false);

    const roles = [
        { id: 'doctor', label: 'Doctor', icon: Activity,    color: 'text-blue-600',   bg: 'bg-blue-100',   active: 'border-blue-500 ring-blue-100' },
        { id: 'family', label: 'Family', icon: Users,        color: 'text-green-600',  bg: 'bg-green-100',  active: 'border-green-500 ring-green-100' },
        { id: 'nurse',  label: 'Nurse',  icon: User,         color: 'text-purple-600', bg: 'bg-purple-100', active: 'border-purple-500 ring-purple-100' },
        { id: 'admin',  label: 'Admin',  icon: ShieldCheck,  color: 'text-slate-600',  bg: 'bg-slate-100',  active: 'border-slate-500 ring-slate-100' },
    ];

    const resetExtras = () => {
        setPhone('');
        setHospitalName('');
        setStaffId('');
    };

    const handleRoleChange = (r) => {
        setRole(r);
        resetExtras();
        setError('');
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const metadata = {
                role,
                full_name: name,
                ...(role === 'admin'  && { phone, hospital_name: hospitalName }),
                ...(role === 'nurse'  && { hospital_name: hospitalName, staff_id: staffId }),
                ...(role === 'doctor' && { hospital_name: hospitalName, staff_id: staffId }),
            };
            await register(email, password, metadata);
        } catch (err) {
            setError(err.message || 'Failed to create account. Please try again.');
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden py-10">
            {/* Background blobs */}
            <div className="absolute inset-0 z-0 opacity-10 pointer-events-none">
                <div className="absolute top-0 -left-10 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob" />
                <div className="absolute top-0 -right-10 w-96 h-96 bg-cyan-400 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000" />
                <div className="absolute -bottom-8 left-20 w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="glass-card w-full max-w-md p-8 z-10 relative"
            >
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-400 rounded-2xl mx-auto flex items-center justify-center text-white mb-4 shadow-lg shadow-green-500/30">
                        <UserPlus size={32} />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-800">Create Account</h1>
                    <p className="text-slate-500 mt-2">Join Smart Hospital Portal</p>
                </div>

                <form onSubmit={handleRegister} className="space-y-5">
                    {/* Role selector */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Select Registration Role</label>
                        <div className="grid grid-cols-2 gap-3">
                            {roles.map((r) => (
                                <button
                                    key={r.id}
                                    type="button"
                                    onClick={() => handleRoleChange(r.id)}
                                    className={clsx(
                                        'flex flex-col items-center justify-center p-3 rounded-xl border transition-all duration-200',
                                        role === r.id
                                            ? `${r.active} bg-white shadow-md ring-2`
                                            : 'border-slate-200 bg-slate-50 hover:bg-white'
                                    )}
                                >
                                    <r.icon className={clsx('w-6 h-6 mb-1', r.color)} />
                                    <span className={clsx('text-xs font-semibold', role === r.id ? 'text-slate-800' : 'text-slate-500')}>
                                        {r.label}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Common fields */}
                    <InputField
                        icon={User}
                        label="Full Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Doe"
                    />
                    <InputField
                        icon={Mail}
                        label="Email ID"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={role === 'family' ? 'family@example.com' : `${role}@hospital.com`}
                    />
                    <InputField
                        icon={Lock}
                        label="Password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                    />

                    {/* ── Role-specific extra fields ── */}
                    <AnimatePresence mode="wait">
                        {/* ADMIN: phone + hospital name */}
                        {role === 'admin' && (
                            <motion.div
                                key="admin-fields"
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="space-y-4 overflow-hidden"
                            >
                                <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wide pt-1">
                                    <ShieldCheck size={13} className="text-slate-400" />
                                    Admin Details
                                </div>
                                <InputField
                                    icon={Phone}
                                    label="Phone Number"
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="+91 98765 43210"
                                    hint="Hospital contact number"
                                />
                                <InputField
                                    icon={Building2}
                                    label="Hospital Name"
                                    value={hospitalName}
                                    onChange={(e) => setHospitalName(e.target.value)}
                                    placeholder="e.g. AIIMS Bhubaneswar"
                                    hint="Name of the hospital you administer"
                                />
                            </motion.div>
                        )}

                        {/* NURSE: hospital name + staff ID */}
                        {role === 'nurse' && (
                            <motion.div
                                key="nurse-fields"
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="space-y-4 overflow-hidden"
                            >
                                <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wide pt-1">
                                    <User size={13} className="text-purple-400" />
                                    Nurse Details
                                </div>
                                <InputField
                                    icon={Building2}
                                    label="Hospital Name"
                                    value={hospitalName}
                                    onChange={(e) => setHospitalName(e.target.value)}
                                    placeholder="e.g. Apollo Hospitals Bhubaneswar"
                                    hint="Hospital where you are employed"
                                />
                                <InputField
                                    icon={BadgeCheck}
                                    label="Nurse / Staff ID"
                                    value={staffId}
                                    onChange={(e) => setStaffId(e.target.value)}
                                    placeholder="e.g. NUR-2025-001"
                                    hint="Your official hospital staff ID"
                                />
                            </motion.div>
                        )}

                        {/* DOCTOR: hospital name + doctor ID */}
                        {role === 'doctor' && (
                            <motion.div
                                key="doctor-fields"
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="space-y-4 overflow-hidden"
                            >
                                <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wide pt-1">
                                    <Activity size={13} className="text-blue-400" />
                                    Doctor Details
                                </div>
                                <InputField
                                    icon={Building2}
                                    label="Hospital Name"
                                    value={hospitalName}
                                    onChange={(e) => setHospitalName(e.target.value)}
                                    placeholder="e.g. KIMS Bhubaneswar"
                                    hint="Hospital where you practice"
                                />
                                <InputField
                                    icon={Hash}
                                    label="Doctor ID / Registration No."
                                    value={staffId}
                                    onChange={(e) => setStaffId(e.target.value)}
                                    placeholder="e.g. DOC-2025-047"
                                    hint="Your medical council registration number"
                                />
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Error */}
                    {error && (
                        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl">
                            {error}
                        </div>
                    )}

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 px-4 bg-gradient-to-r from-green-600 to-emerald-500 text-white rounded-xl font-semibold hover:from-green-700 hover:to-emerald-600 focus:ring-2 focus:ring-green-500 focus:outline-none transition-all duration-200 flex items-center justify-center gap-2 group shadow-md shadow-green-500/20 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
                        <UserPlus size={18} className="group-hover:scale-110 transition-transform" />
                    </button>
                </form>

                <div className="mt-8 pt-6 border-t border-slate-200">
                    <Link to="/" className="flex items-center justify-center gap-2 text-sm text-slate-500 hover:text-slate-800 transition-colors">
                        <ArrowLeft size={16} />
                        <span>Already have an account? Login here</span>
                    </Link>
                </div>

                <div className="mt-4 text-center">
                    <p className="text-xs text-slate-400">
                        Secure connection encrypted. <br />
                        Contact IT for access issues.
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default Register;
