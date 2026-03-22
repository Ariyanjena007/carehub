import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Activity, AlertTriangle, DollarSign, RefreshCw, ShieldCheck, UserCheck, Clock, BadgeCheck, Building2, KeyRound, Lock, Eye, EyeOff } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { supabase } from '../lib/supabaseClient';
import EmergencySOSButton from '../components/EmergencySOSButton';
import HospitalGuard from '../components/HospitalGuard';
import { useHospital } from '../context/HospitalContext';

const ROLE_COLORS = {
    doctor: 'bg-blue-100 text-blue-700',
    nurse: 'bg-purple-100 text-purple-700',
    admin: 'bg-slate-100 text-slate-700',
    family: 'bg-green-100 text-green-700',
};

const AdminDashboard = () => {
    const { selectedHospital } = useHospital();
    const [profiles, setProfiles] = useState([]);
    const [loginLogs, setLoginLogs] = useState([]);
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('users');

    // Credentials Setup State
    const [showSetupModal, setShowSetupModal] = useState(false);
    const [setupLoading, setSetupLoading] = useState(true);
    const [credentialsForm, setCredentialsForm] = useState({
        doctor: { access_id: '', password: '' },
        nurse: { access_id: '', password: '' },
        family: { access_id: '', password: '' }
    });
    const [showPasswords, setShowPasswords] = useState({ doctor: false, nurse: false, family: false });
    const [setupError, setSetupError] = useState('');
    const [setupSuccess, setSetupSuccess] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        setSetupLoading(true);
        
        try {
            // First check if credentials exist
            if (selectedHospital?.id) {
                const { data: creds, error: credsError } = await supabase
                    .from('hospital_credentials')
                    .select('role')
                    .eq('hospital_id', selectedHospital.id)
                    .in('role', ['doctor', 'nurse', 'family']);
                
                if (!credsError) {
                    // Check which roles are missing
                    const existingRoles = creds.map(c => c.role);
                    const hasAllRoles = ['doctor', 'nurse', 'family'].every(r => existingRoles.includes(r));
                    
                    if (!hasAllRoles) {
                        setShowSetupModal(true);
                    }
                }
            }

            const [profilesRes, loginsRes, patientsRes] = await Promise.all([
                supabase.from('profiles').select('*').order('created_at', { ascending: false }),
                supabase.from('user_logins').select('*').order('logged_in_at', { ascending: false }).limit(50),
                supabase.from('patients').select('*').order('created_at', { ascending: false }),
            ]);
            if (!profilesRes.error) setProfiles(profilesRes.data || []);
            if (!loginsRes.error) setLoginLogs(loginsRes.data || []);
            if (!patientsRes.error) setPatients(patientsRes.data || []);
        } catch (error) {
            console.error("Error fetching admin data:", error);
        } finally {
            setLoading(false);
            setSetupLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [selectedHospital]);

    const stats = [
        { title: 'Registered Users', value: profiles.length, icon: Users, color: 'bg-blue-500' },
        { title: 'Total Patients', value: patients.length, icon: Activity, color: 'bg-green-500' },
        { title: 'Login Sessions', value: loginLogs.length, icon: UserCheck, color: 'bg-indigo-500' },
        { title: 'Active Roles', value: [...new Set(profiles.map(p => p.role))].length, icon: ShieldCheck, color: 'bg-purple-500' },
    ];

    const roleDist = ['doctor', 'nurse', 'admin', 'family'].map(role => ({
        name: role.charAt(0).toUpperCase() + role.slice(1),
        count: profiles.filter(p => p.role === role).length,
        color: { doctor: '#3B82F6', nurse: '#8B5CF6', admin: '#64748B', family: '#22C55E' }[role],
    }));

    const tabs = [
        { id: 'users', label: 'Registered Users', icon: Users },
        { id: 'logins', label: 'Login History', icon: Clock },
        { id: 'patients', label: 'Patients', icon: Activity },
    ];

    const formatDate = (dateStr) =>
        dateStr ? new Date(dateStr).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '-';

    const handleSetupSubmit = async (e) => {
        e.preventDefault();
        setSetupError('');
        setLoading(true);
        
        // Validate all fields are filled
        for (const role of ['doctor', 'nurse', 'family']) {
            if (!credentialsForm[role].access_id.trim() || !credentialsForm[role].password.trim()) {
                setSetupError(`Please fill in both ID and Password for ${role}.`);
                setLoading(false);
                return;
            }
        }

        try {
            const credentialsToInsert = [
                { hospital_id: selectedHospital.id, role: 'doctor', access_id: credentialsForm.doctor.access_id, access_password: credentialsForm.doctor.password },
                { hospital_id: selectedHospital.id, role: 'nurse', access_id: credentialsForm.nurse.access_id, access_password: credentialsForm.nurse.password },
                { hospital_id: selectedHospital.id, role: 'family', access_id: credentialsForm.family.access_id, access_password: credentialsForm.family.password }
            ];

            const { error } = await supabase
                .from('hospital_credentials')
                .upsert(credentialsToInsert, { onConflict: 'hospital_id,role' });

            if (error) throw error;

            setSetupSuccess(true);
            setTimeout(() => {
                setShowSetupModal(false);
                setSetupSuccess(false);
            }, 1500);
        } catch (err) {
            console.error("Setup error:", err);
            setSetupError('Failed to save credentials. ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const StatusBadge = ({ role }) => {
        const Info = {
            doctor: { icon: Activity,  color: 'blue' },
            nurse:  { icon: UserCheck, color: 'purple' },
            family: { icon: Users,     color: 'green' }
        }[role];
        const Icon = Info.icon;
        
        return (
            <div className={`p-4 rounded-xl border border-${Info.color}-100 bg-${Info.color}-50 mb-3`}>
                <div className="flex items-center gap-3 mb-3">
                    <div className={`w-8 h-8 rounded-lg bg-${Info.color}-100 text-${Info.color}-600 flex items-center justify-center`}>
                        <Icon size={18} />
                    </div>
                    <h3 className="font-semibold text-slate-800 capitalize">{role} Access</h3>
                </div>
                <div className="space-y-3">
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Access ID</label>
                        <div className="relative">
                            <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input 
                                type="text"
                                value={credentialsForm[role].access_id}
                                onChange={(e) => setCredentialsForm(prev => ({...prev, [role]: {...prev[role], access_id: e.target.value}}))}
                                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                                placeholder={`Initial ${role} ID`}
                                required
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input 
                                type={showPasswords[role] ? "text" : "password"}
                                value={credentialsForm[role].password}
                                onChange={(e) => setCredentialsForm(prev => ({...prev, [role]: {...prev[role], password: e.target.value}}))}
                                className="w-full pl-9 pr-9 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                                placeholder={`Initial password`}
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPasswords(prev => ({...prev, [role]: !prev[role]}))}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                            >
                                {showPasswords[role] ? <EyeOff size={14} /> : <Eye size={14} />}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    if (setupLoading) {
         return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="flex flex-col items-center gap-4 text-slate-500">
                    <RefreshCw size={28} className="animate-spin text-blue-500" />
                    <p className="font-medium animate-pulse">Initializing Dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <HospitalGuard>
        
        {/* Setup Modal */}
        <AnimatePresence>
            {showSetupModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
                    >
                        <div className="p-6 border-b border-slate-100 bg-gradient-to-r from-blue-600 to-cyan-500 text-white">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-white/20 rounded-xl backdrop-blur-md">
                                    <ShieldCheck size={24} />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold">Initial Setup Required</h2>
                                    <p className="text-blue-100 text-sm">Please define initial login credentials for the hospital roles.</p>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 overflow-y-auto flex-1">
                            <p className="text-slate-600 text-sm mb-6">
                                To ensure secure access, an administrator must set the unified access IDs and passwords for Doctors, Nurses, and Patient Family members. These credentials will be shared with the respective individuals by the hospital.
                            </p>

                            <form id="setup-form" onSubmit={handleSetupSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <StatusBadge role="doctor" />
                                <StatusBadge role="nurse" />
                                <StatusBadge role="family" />
                            </form>
                            
                            {setupError && (
                                <div className="mt-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-200">
                                    {setupError}
                                </div>
                            )}
                            {setupSuccess && (
                                <div className="mt-4 flex items-center gap-2 p-3 bg-green-50 text-green-700 text-sm font-medium rounded-lg border border-green-200">
                                    <BadgeCheck className="text-green-500" />
                                    Credentials saved successfully! Redirecting...
                                </div>
                            )}
                        </div>

                        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
                            <button
                                type="submit"
                                form="setup-form"
                                disabled={loading || setupSuccess}
                                className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-lg shadow-blue-500/20"
                            >
                                {loading && !setupSuccess ? <RefreshCw size={18} className="animate-spin" /> : <ShieldCheck size={18} />}
                                {loading && !setupSuccess ? 'Saving...' : 'Save Credentials & Continue'}
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>

        <div className={`space-y-6 ${showSetupModal ? 'filter blur-sm pointer-events-none' : ''}`}>
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    {selectedHospital && (
                        <div className="inline-flex items-center gap-1.5 bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-1">
                            <Building2 size={12} />
                            {selectedHospital.name}
                        </div>
                    )}
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Hospital Administration</h1>
                    <p className="text-slate-500 dark:text-slate-400">Live database overview</p>
                </div>
                <div className="flex items-center gap-3">
                    <EmergencySOSButton patientName="ICU" />
                    <button
                        onClick={fetchData}
                        disabled={loading}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-all"
                    >
                        <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                        Refresh
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="glass-card p-5 flex items-center justify-between"
                    >
                        <div>
                            <p className="text-sm text-slate-500 font-medium">{stat.title}</p>
                            <h3 className="text-3xl font-bold text-slate-800 my-1">{stat.value}</h3>
                        </div>
                        <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center text-white shadow-lg`}>
                            <stat.icon size={24} />
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Role Distribution Chart */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 glass-card p-6">
                    <h3 className="font-bold text-slate-800 mb-6">Users by Role</h3>
                    <div className="h-56">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={roleDist} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                                <YAxis axisLine={false} tickLine={false} allowDecimals={false} />
                                <Tooltip
                                    cursor={{ fill: '#F1F5F9' }}
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                />
                                <Bar dataKey="count" name="Users" radius={[6, 6, 0, 0]}>
                                    {roleDist.map((entry, idx) => (
                                        <Cell key={idx} fill={entry.color} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                <div className="glass-card p-6">
                    <h3 className="font-bold text-slate-800 mb-4">Role Share</h3>
                    <div className="h-56 relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={roleDist} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={5} dataKey="count">
                                    {roleDist.map((entry, idx) => (
                                        <Cell key={idx} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend verticalAlign="bottom" height={36} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <span className="text-2xl font-bold text-slate-700">{profiles.length}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Data Tables */}
            <div className="glass-card p-6">
                {/* Tabs */}
                <div className="flex gap-2 mb-6 border-b border-slate-100 pb-4">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                                activeTab === tab.id
                                    ? 'bg-blue-600 text-white shadow-md'
                                    : 'text-slate-500 hover:bg-slate-100'
                            }`}
                        >
                            <tab.icon size={15} />
                            {tab.label}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-12 text-slate-400 gap-3">
                        <RefreshCw size={20} className="animate-spin" />
                        Loading data...
                    </div>
                ) : (
                    <>
                        {/* Registered Users Tab */}
                        {activeTab === 'users' && (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="text-slate-500 border-b border-slate-100">
                                        <tr>
                                            <th className="pb-3 font-semibold">#</th>
                                            <th className="pb-3 font-semibold">Name</th>
                                            <th className="pb-3 font-semibold">Email</th>
                                            <th className="pb-3 font-semibold">Role</th>
                                            <th className="pb-3 font-semibold">Registered On</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {profiles.length === 0 ? (
                                            <tr><td colSpan="5" className="py-8 text-center text-slate-400">No registered users yet.</td></tr>
                                        ) : profiles.map((p, i) => (
                                            <tr key={p.id} className="hover:bg-slate-50 transition-colors border-b border-slate-50">
                                                <td className="py-3 text-slate-400">{i + 1}</td>
                                                <td className="py-3 font-semibold text-slate-800">{p.name || '—'}</td>
                                                <td className="py-3 text-slate-600">{p.email}</td>
                                                <td className="py-3">
                                                    <span className={`px-2 py-1 rounded-lg text-xs font-bold capitalize ${ROLE_COLORS[p.role] || 'bg-slate-100 text-slate-600'}`}>
                                                        {p.role}
                                                    </span>
                                                </td>
                                                <td className="py-3 text-slate-500">{formatDate(p.created_at)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* Login History Tab */}
                        {activeTab === 'logins' && (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="text-slate-500 border-b border-slate-100">
                                        <tr>
                                            <th className="pb-3 font-semibold">#</th>
                                            <th className="pb-3 font-semibold">Name</th>
                                            <th className="pb-3 font-semibold">Email</th>
                                            <th className="pb-3 font-semibold">Role</th>
                                            <th className="pb-3 font-semibold">Logged In At</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {loginLogs.length === 0 ? (
                                            <tr><td colSpan="5" className="py-8 text-center text-slate-400">No login records yet.</td></tr>
                                        ) : loginLogs.map((log, i) => (
                                            <tr key={log.id} className="hover:bg-slate-50 transition-colors border-b border-slate-50">
                                                <td className="py-3 text-slate-400">{i + 1}</td>
                                                <td className="py-3 font-semibold text-slate-800">{log.full_name || '—'}</td>
                                                <td className="py-3 text-slate-600">{log.email}</td>
                                                <td className="py-3">
                                                    <span className={`px-2 py-1 rounded-lg text-xs font-bold capitalize ${ROLE_COLORS[log.role] || 'bg-slate-100 text-slate-600'}`}>
                                                        {log.role}
                                                    </span>
                                                </td>
                                                <td className="py-3 text-slate-500">{formatDate(log.logged_in_at)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* Patients Tab */}
                        {activeTab === 'patients' && (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="text-slate-500 border-b border-slate-100">
                                        <tr>
                                            <th className="pb-3 font-semibold">#</th>
                                            <th className="pb-3 font-semibold">Name</th>
                                            <th className="pb-3 font-semibold">Age</th>
                                            <th className="pb-3 font-semibold">Condition</th>
                                            <th className="pb-3 font-semibold">Room</th>
                                            <th className="pb-3 font-semibold">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {patients.length === 0 ? (
                                            <tr><td colSpan="6" className="py-8 text-center text-slate-400">No patients found.</td></tr>
                                        ) : patients.map((p, i) => (
                                            <tr key={p.id} className="hover:bg-slate-50 transition-colors border-b border-slate-50">
                                                <td className="py-3 text-slate-400">{i + 1}</td>
                                                <td className="py-3 font-semibold text-slate-800">{p.name}</td>
                                                <td className="py-3 text-slate-600">{p.age || '—'}</td>
                                                <td className="py-3 text-slate-600">{p.condition || '—'}</td>
                                                <td className="py-3 text-slate-600">{p.room || '—'}</td>
                                                <td className="py-3">
                                                    <span className={`px-2 py-1 rounded-lg text-xs font-bold capitalize ${
                                                        p.status === 'critical' ? 'bg-red-100 text-red-600' :
                                                        p.status === 'warning' ? 'bg-yellow-100 text-yellow-700' :
                                                        'bg-green-100 text-green-600'
                                                    }`}>
                                                        {p.status || '—'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
        </HospitalGuard>
    );
};

export default AdminDashboard;
