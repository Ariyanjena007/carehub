import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { KeyRound, Mail, ArrowLeft, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleReset = async (e) => {
        e.preventDefault();
        try {
            const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${window.location.origin}/reset-password`,
            });
            if (error) throw error;
            setIsSubmitted(true);
        } catch (error) {
            alert(error.message || 'Failed to send reset email');
        }
    };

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
                    <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-400 rounded-2xl mx-auto flex items-center justify-center text-white mb-4 shadow-lg shadow-indigo-500/30">
                        <KeyRound size={32} />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-800">Reset Password</h1>
                    <p className="text-slate-500 mt-2">Enter your email to receive reset instructions</p>
                </div>

                {!isSubmitted ? (
                    <form onSubmit={handleReset} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Registered Email ID</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                                <input
                                    type="email"
                                    required
                                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                                    placeholder="your-email@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-purple-500 text-white rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-600 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all duration-200 flex items-center justify-center gap-2 group shadow-md shadow-indigo-500/20"
                        >
                            <span>Send Reset Link</span>
                            <RefreshCw size={18} className="group-hover:rotate-180 transition-transform duration-500" />
                        </button>
                    </form>
                ) : (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl text-center"
                    >
                        <h3 className="font-semibold text-indigo-800 mb-2">Check your email</h3>
                        <p className="text-sm text-indigo-600 mb-4">
                            We've sent password reset instructions to <strong>{email}</strong>
                        </p>
                        <button 
                            onClick={() => setIsSubmitted(false)}
                            className="text-sm font-medium text-indigo-600 hover:text-indigo-800 underline"
                        >
                            Try another email
                        </button>
                    </motion.div>
                )}

                <div className="mt-8 pt-6 border-t border-slate-200 flex flex-col gap-4">
                    <Link to="/" className="flex items-center justify-center gap-2 text-sm text-slate-500 hover:text-slate-800 transition-colors">
                        <ArrowLeft size={16} />
                        <span>Back to Login</span>
                    </Link>
                </div>
                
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

export default ForgotPassword;
