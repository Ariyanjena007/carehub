import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        // Get initial session
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (session) {
                const userData = {
                    ...session.user,
                    role: session.user.user_metadata?.role || 'user',
                    name: session.user.user_metadata?.full_name || 'User'
                };
                setUser(userData);
            }
            setLoading(false);
        });

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (session) {
                const userData = {
                    ...session.user,
                    role: session.user.user_metadata?.role || 'user',
                    name: session.user.user_metadata?.full_name || 'User'
                };
                setUser(userData);
            } else {
                setUser(null);
            }
            setLoading(false);
        });

        return () => subscription.unsubscribe();
    }, []);

    const login = async (email, password) => {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) throw error;

        // Log the login event
        await supabase.from('user_logins').insert({
            user_id: data.user.id,
            email: data.user.email,
            role: data.user.user_metadata?.role || 'doctor',
            full_name: data.user.user_metadata?.full_name || 'User',
        });

        // Always go to hospital selection after main login
        navigate('/hospital-select');
    };

    const register = async (email, password, metadata) => {
        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: { data: metadata }
        });
        if (error) throw error;

        // Always navigate to login after registration
        navigate('/');
        return { success: true };
    };

    const logout = async () => {
        await supabase.auth.signOut();
        navigate('/');
    };

    const loginWithGoogle = async () => {
        const { data, error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${window.location.origin}/hospital-select`
            }
        });
        if (error) throw error;
        return data;
    };

    const loginWithOtp = async (phone) => {
        const { data, error } = await supabase.auth.signInWithOtp({
            phone,
        });
        if (error) throw error;
        return data;
    };

    const verifyOtp = async (phone, token) => {
        const { data, error } = await supabase.auth.verifyOtp({
            phone,
            token,
            type: 'sms',
        });
        if (error) throw error;
        
        // Log the login event
        if (data?.user) {
             await supabase.from('user_logins').insert({
                user_id: data.user.id,
                email: data.user.email || data.user.phone || null, // Using phone if email not present
                role: data.user.user_metadata?.role || 'family',
                full_name: data.user.user_metadata?.full_name || 'Family Member',
            });
        }

        navigate('/hospital-select');
        return data;
    };


    return (
        <AuthContext.Provider value={{ user, login, logout, register, loading, loginWithGoogle, loginWithOtp, verifyOtp }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
