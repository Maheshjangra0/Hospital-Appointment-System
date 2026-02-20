import React from 'react';

/**
 * Navigation Component
 * Provides navigation between different sections of the application
 * @param {string} activeView - Current active view
 * @param {function} setActiveView - Function to change the view
 * @param {Object} currentUser - Currently logged in user
 */
const Navigation = ({ activeView, setActiveView, currentUser }) => {
  const isPatient = currentUser?.role === 'patient';
  const isDoctor = currentUser?.role === 'doctor';

  return (
    <nav className="navigation">
      <div className="nav-container">
        {/* Home - Always visible */}
        <div className="nav-section">
          <button
            className={`nav-button ${activeView === 'home' ? 'active' : ''}`}
            onClick={() => setActiveView('home')}
          >
            🏠 Home
          </button>
        </div>

        {/* Patient Portal - Show for patients or when not logged in */}
        {(!currentUser || isPatient) && (
          <div className="nav-section">
            <h3 className="nav-section-title">Patient Portal</h3>
            {!currentUser && (
              <>
                <button
                  className={`nav-button ${activeView === 'patientLogin' ? 'active' : ''}`}
                  onClick={() => setActiveView('patientLogin')}
                >
                  🔐 Patient Login
                </button>
                <button
                  className={`nav-button ${activeView === 'register' ? 'active' : ''}`}
                  onClick={() => setActiveView('register')}
                >
                  📝 Register Patient
                </button>
              </>
            )}
            <button
              className={`nav-button ${activeView === 'doctors' ? 'active' : ''}`}
              onClick={() => setActiveView('doctors')}
            >
              👨‍⚕️ View Doctors
            </button>
            {isPatient && (
              <>
                <button
                  className={`nav-button ${activeView === 'book' ? 'active' : ''}`}
                  onClick={() => setActiveView('book')}
                >
                  📅 Book Appointment
                </button>
                <button
                  className={`nav-button ${activeView === 'history' ? 'active' : ''}`}
                  onClick={() => setActiveView('history')}
                >
                  📋 My Appointments
                </button>
              </>
            )}
          </div>
        )}

        {/* Doctor Portal - Show for doctors */}
        {isDoctor && (
          <div className="nav-section">
            <h3 className="nav-section-title">Doctor Portal</h3>
            <button
              className={`nav-button ${activeView === 'doctorDashboard' ? 'active' : ''}`}
              onClick={() => setActiveView('doctorDashboard')}
            >
              🎛️ My Dashboard
            </button>
            <button
              className={`nav-button ${activeView === 'manageSlots' ? 'active' : ''}`}
              onClick={() => setActiveView('manageSlots')}
            >
              ⏰ Manage My Slots
            </button>
            <button
              className={`nav-button ${activeView === 'admin' ? 'active' : ''}`}
              onClick={() => setActiveView('admin')}
            >
              📊 All Appointments
            </button>
          </div>
        )}

        {/* Admin Section - Show when not logged in or for doctors */}
        {(!currentUser || isDoctor) && (
          <div className="nav-section">
            <h3 className="nav-section-title">Admin Portal</h3>
            {!currentUser && (
              <button
                className={`nav-button ${activeView === 'doctorLogin' ? 'active' : ''}`}
                onClick={() => setActiveView('doctorLogin')}
              >
                🔐 Doctor Login
              </button>
            )}
            {isDoctor && (
              <>
                <button
                  className={`nav-button ${activeView === 'addDoctor' ? 'active' : ''}`}
                  onClick={() => setActiveView('addDoctor')}
                >
                  ➕ Add Doctor
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
