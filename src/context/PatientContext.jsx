import React, { createContext, useContext, useState, useEffect } from 'react';
import { patients as initialPatients } from '../data/mockData';
import { supabase } from '../lib/supabaseClient';

const PatientContext = createContext();

let nextId = initialPatients.length + 1;

export const PatientProvider = ({ children }) => {
    const [patients, setPatients] = useState(initialPatients.map(p => ({
        ...p,
        foodLogs: p.foodLogs || [],
        recoveryLogs: p.recoveryLogs || [],
        alerts: p.alerts || []
    })));

    // Fetch initial logs from Supabase
    useEffect(() => {
        const fetchLogs = async () => {
            const { data: foodData, error: foodError } = await supabase.from('food_logs').select('*');
            const { data: recoveryData, error: recoveryError } = await supabase.from('recovery_logs').select('*');
            const { data: alertsData, error: alertsError } = await supabase.from('patient_alerts').select('*');

            if (foodError) console.error("Error fetching food logs", foodError);
            if (recoveryError) console.error("Error fetching recovery logs", recoveryError);
            if (alertsError) console.error("Error fetching patient alerts", alertsError);

            if (foodData || recoveryData || alertsData) {
                setPatients(prev => prev.map(p => {
                    const pFood = foodData ? foodData.filter(log => log.patient_id === p.id).map(log => ({ id: log.id, dishName: log.dish_name, timeGiven: log.time_given, photoUrl: log.photo_url || null })) : [];
                    const pRecovery = recoveryData ? recoveryData.filter(log => log.patient_id === p.id).map(log => ({ id: log.id, time: log.time, status: log.status, heartRate: log.heart_rate, bp: log.bp, spo2: log.spo2, temp: log.temp, note: log.note })) : [];
                    const pAlerts = alertsData ? alertsData.filter(log => log.patient_id === p.id && !log.resolved).map(log => ({ id: log.id, message: log.message, type: log.type, time: new Date(log.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) })) : [];

                    return {
                        ...p,
                        foodLogs: [...pFood.reverse(), ...(p.foodLogs || [])], 
                        recoveryLogs: [...pRecovery.reverse(), ...(p.recoveryLogs || [])],
                        alerts: [...pAlerts.reverse(), ...(p.alerts || [])]
                    };
                }));
            }
        };

        fetchLogs();

        // Optional: Subscribe to real-time updates for family dashboard
        const foodSub = supabase.channel('food-changes')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'food_logs' }, payload => {
                setPatients(prev => prev.map(p => {
                    if (p.id === payload.new.patient_id) {
                        return { ...p, foodLogs: [{ id: payload.new.id, dishName: payload.new.dish_name, timeGiven: payload.new.time_given, photoUrl: payload.new.photo_url || null }, ...(p.foodLogs || [])] };
                    }
                    return p;
                }));
            }).subscribe();

        const recoverySub = supabase.channel('rec-changes')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'recovery_logs' }, payload => {
                setPatients(prev => prev.map(p => {
                    if (p.id === payload.new.patient_id) {
                        const newVitals = { ...p.vitals };
                        if (payload.new.heart_rate) newVitals.heartRate = payload.new.heart_rate;
                        if (payload.new.bp) newVitals.bp = payload.new.bp;
                        if (payload.new.spo2) newVitals.spo2 = payload.new.spo2;
                        if (payload.new.temp) newVitals.temp = payload.new.temp;

                        return { 
                            ...p, 
                            vitals: newVitals,
                            recoveryLogs: [{ id: payload.new.id, time: payload.new.time, status: payload.new.status, heartRate: payload.new.heart_rate, bp: payload.new.bp, spo2: payload.new.spo2, temp: payload.new.temp, note: payload.new.note }, ...(p.recoveryLogs || [])] 
                        };
                    }
                    return p;
                }));
            }).subscribe();

        const alertsSub = supabase.channel('alerts-changes')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'patient_alerts' }, payload => {
                setPatients(prev => prev.map(p => {
                    if (p.id === payload.new.patient_id) {
                        return { ...p, alerts: [{ id: payload.new.id, message: payload.new.message, type: payload.new.type, time: new Date(payload.new.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) }, ...(p.alerts || [])] };
                    }
                    return p;
                }));
            }).subscribe();

        return () => {
            supabase.removeChannel(foodSub);
            supabase.removeChannel(recoverySub);
            supabase.removeChannel(alertsSub);
        };
    }, []);

    const addPatient = (patientData) => {
        const newPatient = {
            id: nextId++,
            name: patientData.name,
            age: parseInt(patientData.age),
            condition: patientData.condition,
            room: patientData.room,
            gender: patientData.gender,
            bloodGroup: patientData.bloodGroup,
            phone: patientData.phone,
            emergencyContact: patientData.emergencyContact,
            admittedDate: patientData.admittedDate || new Date().toLocaleDateString(),
            doctor: patientData.doctor,
            notes: patientData.notes,
            vitals: {
                heartRate: parseInt(patientData.heartRate) || 75,
                bp: patientData.bp || '120/80',
                spo2: parseInt(patientData.spo2) || 98,
                temp: parseFloat(patientData.temp) || 98.6,
            },
            status: patientData.status || 'stable',
            trend: [75, 74, 76, 75, 74, 75, parseInt(patientData.heartRate) || 75],
            alerts: [],
            foodLogs: [],
            recoveryLogs: []
        };
        setPatients(prev => [...prev, newPatient]);
        return newPatient;
    };

    const addFoodLog = async (patientId, foodLog) => {
        const timeStr = foodLog.timeGiven || new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        const photoUrl = foodLog.photoUrl || null;
        
        // Optimistic UI Update
        setPatients(prev => prev.map(p => {
            if (p.id === patientId) {
                return { ...p, foodLogs: [{ id: Date.now(), dishName: foodLog.dishName, timeGiven: timeStr, photoUrl }, ...(p.foodLogs || [])] };
            }
            return p;
        }));

        const { error } = await supabase.from('food_logs').insert({
            patient_id: patientId,
            dish_name: foodLog.dishName,
            time_given: timeStr,
            photo_url: photoUrl
        });
        if (error) console.error("Error inserting food log", error);
    };

    const addRecoveryLog = async (patientId, recoveryLog) => {
        const timeStr = recoveryLog.time || new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        
        // Optimistic UI Update
        setPatients(prev => prev.map(p => {
            if (p.id === patientId) {
                const newVitals = { ...p.vitals };
                if (recoveryLog.heartRate) newVitals.heartRate = recoveryLog.heartRate;
                if (recoveryLog.bp) newVitals.bp = recoveryLog.bp;
                if (recoveryLog.spo2) newVitals.spo2 = recoveryLog.spo2;
                if (recoveryLog.temp) newVitals.temp = recoveryLog.temp;

                return { 
                    ...p, 
                    vitals: newVitals,
                    recoveryLogs: [{ id: Date.now(), status: recoveryLog.status || 'stable', heartRate: recoveryLog.heartRate, bp: recoveryLog.bp, spo2: recoveryLog.spo2, temp: recoveryLog.temp, note: recoveryLog.note, time: timeStr }, ...(p.recoveryLogs || [])] 
                };
            }
            return p;
        }));

        const { error } = await supabase.from('recovery_logs').insert({
            patient_id: patientId,
            status: recoveryLog.status || 'stable',
            heart_rate: recoveryLog.heartRate,
            bp: recoveryLog.bp,
            spo2: recoveryLog.spo2,
            temp: recoveryLog.temp,
            note: recoveryLog.note,
            time: timeStr
        });
        if (error) console.error("Error inserting recovery log", error);
    };

    const addNote = async (patientId, noteText) => {
        const patient = patients.find(p => p.id === patientId);
        const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        
        // Optimistic UI Update
        setPatients(prev => prev.map(p => {
            if (p.id === patientId) {
                return { ...p, recoveryLogs: [{ id: Date.now(), status: 'info', heartRate: patient?.vitals?.heartRate, bp: patient?.vitals?.bp, spo2: patient?.vitals?.spo2, temp: patient?.vitals?.temp, note: noteText, time: timeStr }, ...(p.recoveryLogs || [])] };
            }
            return p;
        }));

        const { error } = await supabase.from('recovery_logs').insert({
            patient_id: patientId,
            status: 'info',
            heart_rate: patient?.vitals?.heartRate,
            bp: patient?.vitals?.bp,
            spo2: patient?.vitals?.spo2,
            temp: patient?.vitals?.temp,
            note: noteText,
            time: timeStr
        });
        if (error) console.error("Error inserting note via recovery log", error);
    };

    const triggerSOS = async (patientId, message) => {
        const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        
        // Optimistic UI Update
        setPatients(prev => prev.map(p => {
            if (p.id === patientId) {
                return { ...p, alerts: [{ id: Date.now(), message, type: 'critical', time: timeStr }, ...(p.alerts || [])] };
            }
            return p;
        }));

        const { error } = await supabase.from('patient_alerts').insert({
            patient_id: patientId,
            message: message,
            type: 'critical'
        });
        if (error) console.error("Error inserting alert", error);
    };

    const dischargePatient = (patientId) => {
        setPatients(prev => prev.filter(p => p.id !== patientId));
    };

    return (
        <PatientContext.Provider value={{ patients, addPatient, dischargePatient, addFoodLog, addRecoveryLog, addNote, triggerSOS }}>
            {children}
        </PatientContext.Provider>
    );
};

export const usePatients = () => {
    const ctx = useContext(PatientContext);
    if (!ctx) throw new Error('usePatients must be used within PatientProvider');
    return ctx;
};
