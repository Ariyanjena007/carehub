import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, User, Users, ShieldCheck } from 'lucide-react';
import clsx from 'clsx';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const { login, loginWithGoogle, loginWithOtp, verifyOtp } = useAuth();
    const [role, setRole] = useState('doctor');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    
    // Auth extensions for Family role
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [showOtp, setShowOtp] = useState(false);
    const [loginMethod, setLoginMethod] = useState('email'); // 'email' or 'phone'
    
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            if (role === 'family' && loginMethod === 'phone') {
                if (showOtp) {
                    await verifyOtp(phone, otp);
                } else {
                    // India-specific validation & prefixing
                    let formattedPhone = phone.trim();
                    
                    // If exactly 10 digits, prepend +91
                    if (/^\d{10}$/.test(formattedPhone)) {
                        formattedPhone = `+91${formattedPhone}`;
                    }
                    
                    // Validate it starts with +91 and has total 13 chars
                    if (!/^\+91\d{10}$/.test(formattedPhone)) {
                        throw new Error('Please enter a valid Indian phone number (+91 followed by 10 digits)');
                    }
                    
                    setPhone(formattedPhone); // Update state with formatted value
                    await loginWithOtp(formattedPhone);
                    setShowOtp(true);
                }
            } else {
                await login(email, password);
            }
        } catch (err) {
            setError(err.message || 'Authentication failed.');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        setError('');
        setLoading(true);
        try {
            await loginWithGoogle();
        } catch (err) {
            setError(err.message || 'Google login failed.');
            setLoading(false);
        }
    };

    const roles = [
        { id: 'doctor', label: 'Doctor', icon: Activity, color: 'text-blue-600', bg: 'bg-blue-100' },
        { id: 'family', label: 'Family', icon: Users, role: 'family', color: 'text-green-600', bg: 'bg-green-100' },
        { id: 'nurse', label: 'Nurse', icon: User, color: 'text-purple-600', bg: 'bg-purple-100' },
        { id: 'admin', label: 'Admin', icon: ShieldCheck, color: 'text-slate-600', bg: 'bg-slate-100' },
    ];

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 z-0 opacity-10">
                <div className="absolute top-0 -left-10 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
                <div className="absolute top-0 -right-10 w-96 h-96 bg-cyan-400 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
                <div className="absolute -bottom-8 left-20 w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000"></div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="glass-card w-full max-w-md p-8 z-10 relative"
            >
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-2xl mx-auto flex items-center justify-center text-white mb-4 shadow-lg shadow-blue-500/30">
                        <Activity size={32} />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-800">Smart Hospital</h1>
                    <p className="text-slate-500 mt-2">Secure Access Portal</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Select Role</label>
                        <div className="grid grid-cols-2 gap-3">
                            {roles.map((r) => (
                                <button
                                    key={r.id}
                                    type="button"
                                    onClick={() => setRole(r.id)}
                                    className={clsx(
                                        "flex flex-col items-center justify-center p-3 rounded-xl border transition-all duration-200",
                                        role === r.id
                                            ? `border-${r.color.split('-')[1]}-500 bg-white shadow-md ring-2 ring-${r.color.split('-')[1]}-100`
                                            : "border-slate-200 bg-slate-50 hover:bg-white"
                                    )}
                                >
                                    <r.icon className={clsx("w-6 h-6 mb-1", r.color)} />
                                    <span className={clsx("text-xs font-semibold", role === r.id ? "text-slate-800" : "text-slate-500")}>
                                        {r.label}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {role === 'family' && (
                        <div className="flex gap-2 mb-4">
                            <button 
                                type="button"
                                onClick={() => { setLoginMethod('email'); setError(''); }}
                                className={clsx("flex-1 py-2 text-sm font-medium rounded-lg transition-colors border", loginMethod === 'email' ? 'border-green-500 bg-green-50 text-green-700' : 'border-slate-200 text-slate-500 hover:bg-slate-50')}
                            >
                                Email
                            </button>
                            <button 
                                type="button"
                                onClick={() => { setLoginMethod('phone'); setError(''); }}
                                className={clsx("flex-1 py-2 text-sm font-medium rounded-lg transition-colors border", loginMethod === 'phone' ? 'border-green-500 bg-green-50 text-green-700' : 'border-slate-200 text-slate-500 hover:bg-slate-50')}
                            >
                                <div className="flex justify-center items-center gap-2">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                                    Phone
                                </div>
                            </button>
                        </div>
                    )}

                    {role === 'family' && loginMethod === 'phone' ? (
                        <>
                            {!showOtp ? (
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                                    <input
                                        type="tel"
                                        required
                                        className="w-full px-4 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
                                        placeholder="+1 234 567 8900"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                    />
                                    <p className="text-xs text-slate-500 mt-2">Include country code, e.g., +1 for US/Canada.</p>
                                </div>
                            ) : (
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Enter OTP</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-4 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all tracking-widest text-center text-lg font-mono"
                                        placeholder="000000"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value)}
                                        maxLength={6}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowOtp(false)}
                                        className="text-xs text-blue-600 mt-2 hover:underline"
                                    >
                                        Use a different phone number
                                    </button>
                                </div>
                            )}
                        </>
                    ) : (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Email ID</label>
                                <input
                                    type="email"
                                    required
                                    className="w-full px-4 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                    placeholder={role === 'family' ? 'Family ID' : 'admin@hospital.com'}
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                                <input
                                    type="password"
                                    required
                                    className="w-full px-4 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </>
                    )}

                    {error && (
                        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full btn-primary flex items-center justify-center gap-2 group disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        <span>
                            {loading ? (showOtp ? 'Verifying...' : 'Processing...') : 
                             (role === 'family' && loginMethod === 'phone' ? (showOtp ? 'Verify OTP' : 'Send OTP') : 'Login to Platform')}
                        </span>
                        <Activity size={18} className="group-hover:animate-pulse" />
                    </button>

                    {role === 'family' && (
                        <div className="mt-4">
                            <div className="relative flex items-center mb-4">
                                <div className="flex-grow border-t border-slate-200"></div>
                                <span className="flex-shrink-0 mx-4 text-slate-400 text-sm">Or continue with</span>
                                <div className="flex-grow border-t border-slate-200"></div>
                            </div>
                            <button
                                type="button"
                                onClick={handleGoogleLogin}
                                disabled={loading}
                                className="w-full flex justify-center items-center gap-2 px-4 py-2.5 border border-slate-300 rounded-xl bg-white text-slate-700 hover:bg-slate-50 transition-colors font-medium disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
                            >
                                <svg className="w-5 h-5" viewBox="0 0 24 24">
                                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                                </svg>
                                Google
                            </button>
                        </div>
                    )}
                    
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4 pt-4 border-t border-slate-200">
                        <Link to="/forgot-password" className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors">
                            Forgot Password?
                        </Link>
                        <Link to="/register" className="text-sm font-medium text-slate-600 hover:text-slate-800 transition-colors">
                            Don't have an account? <span className="text-blue-600 hover:underline">Register</span>
                        </Link>
                    </div>
                </form>

                <div className="mt-6 text-center">
                    <p className="text-xs text-slate-400">
                        Secure connection encrypted. <br />
                        Contact IT for access issues.
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
