import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useHospital } from '../context/HospitalContext';
import { useAuth } from '../context/AuthContext';

/**
 * Wraps a dashboard page. If the user hasn't completed hospital selection
 * and hospital-specific login, shows a prompt to do so.
 */
const HospitalGuard = ({ children, hospitalName }) => {
    const { selectedHospital, hospitalAuthed } = useHospital();
    const { user } = useAuth();
    const navigate = useNavigate();

    if (!selectedHospital || !hospitalAuthed) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center px-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white border border-slate-200 rounded-3xl shadow-xl p-10 max-w-md w-full text-center"
                >
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-blue-500/30 mb-5">
                        <Building2 size={32} className="text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Hospital Access Required</h2>
                    <p className="text-slate-500 text-sm mb-6 leading-relaxed">
                        To view patient information, please select your hospital and enter
                        the hospital-specific credentials for your role.
                    </p>
                    <button
                        onClick={() => navigate('/hospital-select')}
                        className="w-full py-3 px-6 bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold rounded-xl hover:from-blue-700 hover:to-cyan-600 transition-all shadow-md shadow-blue-500/25 flex items-center justify-center gap-2"
                    >
                        Select Hospital
                        <ArrowRight size={18} />
                    </button>
                </motion.div>
            </div>
        );
    }

    return children;
};

export default HospitalGuard;
