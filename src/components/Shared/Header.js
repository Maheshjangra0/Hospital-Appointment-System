import React from 'react';

/**
 * Header Component
 * Displays the hospital name and branding with user info
 */
const Header = ({ currentUser, onLogout }) => {
  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">
          <span className="logo-icon">🏥</span>
          <div>
            <h1>MediCare Hospital</h1>
            <p className="tagline">Your Health, Our Priority</p>
          </div>
        </div>
        
        {/* User Info and Logout */}
        {currentUser && (
          <div className="user-info">
            <span className="user-badge">
              {currentUser.role === 'doctor' ? '👨‍⚕️' : currentUser.role === 'admin' ? '🔑' : '👤'} {currentUser.name}
              {currentUser.specialization && <span className="user-specialization"> - {currentUser.specialization}</span>}
            </span>
            <button className="logout-btn" onClick={onLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
