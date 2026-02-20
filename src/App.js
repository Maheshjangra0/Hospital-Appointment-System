import React, { useState, useEffect } from 'react';
import './App.css';

// Shared Components
import Header from './components/Shared/Header';
import TopNavigation from './components/Shared/TopNavigation';

// Auth Components
import PatientLogin from './components/Auth/PatientLogin';
import DoctorLogin from './components/Auth/DoctorLogin';
import AdminLogin from './components/Auth/AdminLogin';

// Patient Components
import Home from './components/Home';
import PatientRegistration from './components/Patient/PatientRegistration';
import DoctorList from './components/Patient/DoctorList';
import BookAppointment from './components/Patient/BookAppointment';
import AppointmentHistory from './components/Patient/AppointmentHistory';
import PatientDashboard from './components/Patient/PatientDashboard';

// Admin Components
import AdminDashboard from './components/Admin/AdminDashboard';
import AddDoctor from './components/Admin/AddDoctor';
import ManageTimeSlots from './components/Admin/ManageTimeSlots';
import AdminSettings from './components/Admin/AdminSettings';

// Doctor Components
import DoctorDashboard from './components/Doctor/DoctorDashboard';

// Utilities
import { initializeSampleData } from './utils/localStorage';
import { getCurrentUser, logout, initializeSampleCredentials } from './utils/auth';

/**
 * Main App Component
 * Manages routing between different views and authentication
 */
function App() {
  const [activeView, setActiveView] = useState('home');
  const [currentUser, setCurrentUser] = useState(null);

  // Initialize sample data and check for logged in user on first load
  useEffect(() => {
    initializeSampleData();
    initializeSampleCredentials();

    // Remove pre-seeded demo patients (patient_1, patient_2) if they still exist
    const DEMO_IDS = ['patient_1', 'patient_2'];
    try {
      const creds = JSON.parse(localStorage.getItem('hospital_patient_credentials') || '[]');
      const cleaned = creds.filter(p => !DEMO_IDS.includes(p.id));
      if (cleaned.length !== creds.length) {
        localStorage.setItem('hospital_patient_credentials', JSON.stringify(cleaned));
      }
      const patients = JSON.parse(localStorage.getItem('hospital_patients') || '[]');
      const cleanedPatients = patients.filter(p => !DEMO_IDS.includes(p.id));
      if (cleanedPatients.length !== patients.length) {
        localStorage.setItem('hospital_patients', JSON.stringify(cleanedPatients));
      }
    } catch (e) {}

    const user = getCurrentUser();
    if (user) {
      setCurrentUser(user);
    }
  }, []);

  // Handle login success
  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    if (user.role === 'patient') {
      setActiveView('patientDashboard');
    } else if (user.role === 'doctor') {
      setActiveView('doctorDashboard');
    } else if (user.role === 'admin') {
      setActiveView('admin');
    } else {
      setActiveView('home');
    }
  };

  // Handle logout
  const handleLogout = () => {
    logout();
    setCurrentUser(null);
    setActiveView('home');
  };

  // Render component based on active view
  const renderView = () => {
    switch (activeView) {
      case 'home':
        return <Home setActiveView={setActiveView} />;
      case 'patientLogin':
        return <PatientLogin onLoginSuccess={handleLoginSuccess} />;
      case 'doctorLogin':
        return <DoctorLogin onLoginSuccess={handleLoginSuccess} />;
      case 'adminLogin':
        return <AdminLogin onLoginSuccess={handleLoginSuccess} />;
      case 'register':
        return <PatientLogin onLoginSuccess={handleLoginSuccess} initialMode="register" />;
      case 'doctors':
        return <DoctorList />;
      case 'book':
        return <BookAppointment currentUser={currentUser} />;
      case 'history':
        return <AppointmentHistory currentUser={currentUser} />;
      case 'patientDashboard':
        return <PatientDashboard currentUser={currentUser} />;
      case 'doctorDashboard':
        return <DoctorDashboard currentUser={currentUser} />;
      case 'admin':
        return <AdminDashboard />;
      case 'addDoctor':
        return <AddDoctor />;
      case 'manageSlots':
        return <ManageTimeSlots />;
      case 'adminSettings':
        return <AdminSettings currentUser={currentUser} />;
      default:
        return <Home setActiveView={setActiveView} />;
    }
  };

  return (
    <div className="App">
      <Header currentUser={currentUser} onLogout={handleLogout} />
      <TopNavigation 
        activeView={activeView}
        setActiveView={setActiveView}
        currentUser={currentUser}
      />
      <div className="main-container">
        <main className="content">
          {renderView()}
        </main>
      </div>
      <footer className="footer">
        <p>&copy; 2026 MediCare Hospital. All rights reserved.</p>
        <p className="footer-note">Built with React • Data stored locally in your browser</p>
      </footer>
    </div>
  );
}

export default App;
