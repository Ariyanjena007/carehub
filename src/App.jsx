import React from 'react';
import { Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import DoctorDashboard from './pages/DoctorDashboard';
import FamilyView from './pages/FamilyView';
import NurseView from './pages/NurseView';
import HospitalMap from './pages/HospitalMap';
import MedicineCheck from './pages/MedicineCheck';
import AdminDashboard from './pages/AdminDashboard';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import HospitalSelector from './pages/HospitalSelector';
import HospitalLogin from './pages/HospitalLogin';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { HospitalProvider } from './context/HospitalContext';
import { PatientProvider } from './context/PatientContext';

function App() {
  return (
    <AuthProvider>
      <HospitalProvider>
        <PatientProvider>
        <ThemeProvider>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              {/* New hospital flow routes */}
              <Route path="/hospital-select" element={<HospitalSelector />} />
              <Route path="/hospital-login" element={<HospitalLogin />} />
              {/* Role dashboards */}
              <Route path="/doctor" element={<DoctorDashboard />} />
              <Route path="/family" element={<FamilyView />} />
              <Route path="/nurse" element={<NurseView />} />
              <Route path="/navigation" element={<HospitalMap />} />
              <Route path="/medicine" element={<MedicineCheck />} />
              <Route path="/admin" element={<AdminDashboard />} />
            </Route>
          </Routes>
        </ThemeProvider>
        </PatientProvider>
      </HospitalProvider>
    </AuthProvider>
  );
}

export default App;
