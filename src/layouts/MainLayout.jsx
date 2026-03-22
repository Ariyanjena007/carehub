import React, { useState } from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, User, Map, Pill, ShieldCheck, Activity, Menu, X, LogOut, Sun, Moon, Building2, ArrowRightLeft } from 'lucide-react';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useHospital } from '../context/HospitalContext';

const MainLayout = () => {
    const { user, logout } = useAuth();
    const { isDark, toggleTheme } = useTheme();
    const { selectedHospital, hospitalAuthed, clearHospital } = useHospital();
    const [isOpen, setIsOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();

    const toggleSidebar = () => setIsOpen(!isOpen);

    const authPages = ['/', '/register', '/forgot-password', '/hospital-select', '/hospital-login'];
    // Hide sidebar on auth pages and hospital flow pages
    if (authPages.includes(location.pathname)) {
        return <Outlet />;
    }

    const navItems = [
        { name: 'Doctor Dashboard', path: '/doctor', icon: Activity, role: 'doctor' },
        { name: 'Family Dashboard', path: '/family', icon: Users, role: 'all' },
        { name: 'Nurse AR', path: '/nurse', icon: User, role: 'nurse' },
        { name: 'Navigation', path: '/navigation', icon: Map, role: 'all' },
        { name: 'Medicine Check', path: '/medicine', icon: Pill, role: 'all' },
        { name: 'Admin', path: '/admin', icon: ShieldCheck, role: 'admin' },
    ];

    // Filter items based on role
    const filteredItems = navItems.filter(item =>
        item.role === 'all' || (user && item.role === user.role) || (user?.role === 'admin')
    );

    const handleChangeHospital = () => {
        clearHospital();
        navigate('/hospital-select');
        setIsOpen(false);
    };

    return (
        <div className="flex h-screen bg-slate-50 overflow-hidden">
            {/* Mobile Sidebar Overlay */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={toggleSidebar}
                        className="fixed inset-0 z-20 bg-black/50 md:hidden"
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <motion.aside
                className={clsx(
                    "fixed inset-y-0 left-0 z-30 w-64 bg-white/90 backdrop-blur-xl border-r border-slate-200 shadow-xl transform transition-transform duration-300 md:relative md:translate-x-0",
                    !isOpen && "-translate-x-full"
                )}
            >
                <div className="flex flex-col h-full">
                    <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-700">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-lg flex items-center justify-center text-white font-bold text-xs">
                                CH
                            </div>
                            <div>
                                <span className="text-base font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-cyan-500">
                                    CARE HUB
                                </span>
                                <p className="text-xs text-slate-400 dark:text-slate-500 leading-tight">Live ICU Monitoring</p>
                            </div>
                        </div>
                        <button onClick={toggleSidebar} className="md:hidden text-slate-500 hover:text-blue-600">
                            <X size={24} />
                        </button>
                    </div>

                    {/* Hospital Badge in Sidebar */}
                    {selectedHospital && hospitalAuthed && (
                        <div className="mx-3 mt-3 mb-1">
                            <div className="bg-gradient-to-r from-blue-600 to-cyan-500 rounded-xl p-3">
                                <div className="flex items-start gap-2">
                                    <Building2 size={14} className="text-white/80 mt-0.5 flex-shrink-0" />
                                    <div className="min-w-0 flex-1">
                                        <p className="text-[10px] text-blue-100 font-medium">Active Hospital</p>
                                        <p className="text-xs font-bold text-white leading-tight truncate">{selectedHospital.name}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={handleChangeHospital}
                                    className="mt-2 w-full flex items-center justify-center gap-1 text-[10px] font-semibold text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-lg py-1 transition-all"
                                >
                                    <ArrowRightLeft size={10} />
                                    Change Hospital
                                </button>
                            </div>
                        </div>
                    )}

                    <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
                        {filteredItems.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                onClick={() => setIsOpen(false)}
                                className={({ isActive }) =>
                                    clsx(
                                        "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                                        isActive
                                            ? "bg-blue-50 text-blue-600 shadow-sm"
                                            : "text-slate-600 hover:bg-slate-50 hover:text-blue-500"
                                    )
                                }
                            >
                                <item.icon size={20} />
                                <span className="font-medium">{item.name}</span>
                            </NavLink>
                        ))}
                    </nav>

                    <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                        {user && (
                            <div className="flex items-center gap-3 px-3 py-2 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">
                                    {user.name?.charAt(0) || '?'}
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-slate-800 dark:text-white truncate">{user.name}</p>
                                    <span className="text-xs px-1.5 py-0.5 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded font-semibold capitalize">
                                        {user.role}
                                    </span>
                                </div>
                            </div>
                        )}
                        <button
                            onClick={toggleTheme}
                            className="w-full flex items-center gap-3 px-4 py-3 text-slate-600 hover:bg-slate-50 rounded-xl transition-colors text-left"
                        >
                            {isDark ? <Sun size={20} /> : <Moon size={20} />}
                            <span className="font-medium">{isDark ? 'Light Mode' : 'Dark Mode'}</span>
                        </button>
                        <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors text-left">
                            <LogOut size={20} />
                            <span className="font-medium">Logout</span>
                        </button>
                    </div>
                </div>
            </motion.aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-full overflow-hidden relative">
                {/* Mobile Header */}
                <div className="md:hidden flex items-center justify-between p-4 bg-white/80 backdrop-blur-md border-b border-slate-200 z-10">
                    <button onClick={toggleSidebar} className="text-slate-600 dark:text-slate-300">
                        <Menu size={24} />
                    </button>
                    <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800 dark:text-white">CARE HUB</span>
                        {selectedHospital && hospitalAuthed && (
                            <span className="text-[10px] font-semibold bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full truncate max-w-[120px]">
                                {selectedHospital.name}
                            </span>
                        )}
                    </div>
                    <button onClick={toggleTheme} className="text-slate-600 dark:text-slate-300">
                        {isDark ? <Sun size={20} /> : <Moon size={20} />}
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default MainLayout;
