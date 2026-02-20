import React from 'react';

/**
 * TopNavigation Component
 * Horizontal navigation bar for easy access to all sections
 */
const TopNavigation = ({ activeView, setActiveView, currentUser }) => {
  const isPatient = currentUser?.role === 'patient';
  const isDoctor = currentUser?.role === 'doctor';
  const isAdmin = currentUser?.role === 'admin';

  return (
    <div className="top-nav">
      <div className="top-nav-container">

        {/* Home – visible only when not logged in */}
        {!currentUser && (
          <button
            className={`top-nav-btn ${activeView === 'home' ? 'active' : ''}`}
            onClick={() => setActiveView('home')}
          >
            🏠 Home
          </button>
        )}

        {/* Doctors – visible only when not logged in */}
        {!currentUser && (
          <button
            className={`top-nav-btn ${activeView === 'doctors' ? 'active' : ''}`}
            onClick={() => setActiveView('doctors')}
          >
            👨‍⚕️ Doctors
          </button>
        )}

        {/* Patient logged in: Dashboard + Book */}
        {isPatient && (
          <>
            <button
              className={`top-nav-btn ${activeView === 'patientDashboard' ? 'active' : ''}`}
              onClick={() => setActiveView('patientDashboard')}
            >
              📊 Dashboard
            </button>
            <button
              className={`top-nav-btn ${activeView === 'book' ? 'active' : ''}`}
              onClick={() => setActiveView('book')}
            >
              📅 Book
            </button>
          </>
        )}

        {/* Doctor logged in: My Dashboard */}
        {isDoctor && (
          <button
            className={`top-nav-btn ${activeView === 'doctorDashboard' ? 'active' : ''}`}
            onClick={() => setActiveView('doctorDashboard')}
          >
            📊 My Dashboard
          </button>
        )}

        {/* Admin logged in: full admin nav */}
        {isAdmin && (
          <>
            <button
              className={`top-nav-btn ${activeView === 'admin' ? 'active' : ''}`}
              onClick={() => setActiveView('admin')}
            >
              📊 Dashboard
            </button>
            <button
              className={`top-nav-btn ${activeView === 'addDoctor' ? 'active' : ''}`}
              onClick={() => setActiveView('addDoctor')}
            >
              ➕ Add Doctor
            </button>
            <button
              className={`top-nav-btn ${activeView === 'manageSlots' ? 'active' : ''}`}
              onClick={() => setActiveView('manageSlots')}
            >
              ⏰ Time Slots
            </button>
            <button
              className={`top-nav-btn ${activeView === 'adminSettings' ? 'active' : ''}`}
              onClick={() => setActiveView('adminSettings')}
            >
              ⚙️ Settings
            </button>
          </>
        )}

        {/* Admin login button – only when not logged in */}
        {!currentUser && (
          <button
            className={`top-nav-btn ${activeView === 'adminLogin' ? 'active' : ''}`}
            onClick={() => setActiveView('adminLogin')}
          >
            🔑 Admin
          </button>
        )}

      </div>
    </div>
  );
};

export default TopNavigation;
