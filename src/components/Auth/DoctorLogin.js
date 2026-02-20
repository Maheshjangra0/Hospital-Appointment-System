import React, { useState } from 'react';
import { loginDoctor } from '../../utils/auth';

/**
 * DoctorLogin Component
 * Login form for registered doctors (doctors must be registered by admin)
 */
const DoctorLogin = ({ onLoginSuccess }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [message, setMessage] = useState({ text: '', type: '' });

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setMessage({ text: '', type: '' });
  };

  // Handle login
  const handleLogin = (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      setMessage({ text: 'Please fill in all fields', type: 'error' });
      return;
    }

    const result = loginDoctor(formData.email, formData.password);
    
    if (result.success) {
      setMessage({ text: result.message, type: 'success' });
      setTimeout(() => {
        onLoginSuccess(result.user);
      }, 1000);
    } else {
      setMessage({ text: result.message, type: 'error' });
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-icon">👨‍⚕️</div>
          <h2>Doctor Login</h2>
          <p className="login-subtitle">
            Access your doctor portal
          </p>
        </div>

        <form onSubmit={handleLogin} className="login-form">
          {/* Email Field */}
          <div className="form-group">
            <label htmlFor="email">Email Address *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your registered email"
              className="form-input"
              required
            />
          </div>

          {/* Password Field */}
          <div className="form-group">
            <label htmlFor="password">Password *</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              className="form-input"
              required
            />
          </div>

          {/* Message Display */}
          {message.text && (
            <div className={`message ${message.type}`}>
              {message.text}
            </div>
          )}

          {/* Submit Button */}
          <button type="submit" className="btn-primary">
            Login
          </button>
        </form>

        {/* Information Notice */}
        <div className="info-notice">
          <p className="notice-icon">ℹ️</p>
          <div className="notice-content">
            <h4>Note for Doctors:</h4>
            <p>Your account must be registered by the hospital administrator. Please contact the admin if you don't have login credentials.</p>
          </div>
        </div>

        {/* Demo credentials */}
        <div className="demo-credentials">
          <h4>Demo Credentials:</h4>
          <p><strong>Email:</strong> sarah.johnson@hospital.com</p>
          <p><strong>Password:</strong> doctor123</p>
        </div>
      </div>
    </div>
  );
};

export default DoctorLogin;
