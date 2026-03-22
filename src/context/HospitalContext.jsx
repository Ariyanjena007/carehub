import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

const HospitalContext = createContext();

export const useHospital = () => useContext(HospitalContext);

export const HospitalProvider = ({ children }) => {
    // Persist selected hospital + auth across page refreshes via sessionStorage
    const [selectedHospital, setSelectedHospital] = useState(() => {
        try {
            const stored = sessionStorage.getItem('selectedHospital');
            return stored ? JSON.parse(stored) : null;
        } catch {
            return null;
        }
    });

    const [hospitalAuthed, setHospitalAuthed] = useState(() => {
        return sessionStorage.getItem('hospitalAuthed') === 'true';
    });

    // Keep sessionStorage in sync
    useEffect(() => {
        if (selectedHospital) {
            sessionStorage.setItem('selectedHospital', JSON.stringify(selectedHospital));
        } else {
            sessionStorage.removeItem('selectedHospital');
        }
    }, [selectedHospital]);

    useEffect(() => {
        sessionStorage.setItem('hospitalAuthed', hospitalAuthed ? 'true' : 'false');
    }, [hospitalAuthed]);

    const selectHospital = (hospital) => {
        setSelectedHospital(hospital);
        setHospitalAuthed(false); // reset hospital auth when changing hospital
    };

    /**
     * Verify hospital-specific credentials.
     * @param {string} accessId
     * @param {string} password
     * @param {string} role  — 'family' | 'doctor' | 'nurse' | 'admin'
     * @returns {{ success: boolean, error?: string }}
     */
    const hospitalLogin = async (accessId, password, role) => {
        if (!selectedHospital) {
            return { success: false, error: 'No hospital selected.' };
        }

        const { data, error } = await supabase
            .from('hospital_credentials')
            .select('*')
            .eq('hospital_id', selectedHospital.id)
            .eq('role', role)
            .eq('access_id', accessId.trim())
            .eq('access_password', password)
            .single();

        if (error || !data) {
            return { success: false, error: 'Invalid Access ID or Password. Please try again.' };
        }

        setHospitalAuthed(true);
        return { success: true };
    };

    const clearHospital = () => {
        setSelectedHospital(null);
        setHospitalAuthed(false);
    };

    return (
        <HospitalContext.Provider
            value={{ selectedHospital, hospitalAuthed, selectHospital, hospitalLogin, clearHospital }}
        >
            {children}
        </HospitalContext.Provider>
    );
};
