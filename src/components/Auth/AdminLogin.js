import React, { useState } from 'react';
import { loginAdmin } from '../../utils/auth';

/**
 * AdminLogin Component
 * Secure login for administrators
 */
const AdminLogin = ({ onLoginSuccess }) => {
  const [formData, setFormData] = useState({
    username: '',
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

    if (!formData.username || !formData.password) {
      setMessage({ text: 'Please fill in all fields', type: 'error' });
      return;
    }

    const result = loginAdmin(formData.username, formData.password);
    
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
          <div className="login-icon">🔑</div>
          <h2>Admin Login</h2>
          <p className="login-subtitle">
            Secure access to administrative functions
          </p>
        </div>

        <form onSubmit={handleLogin} className="login-form">
          <div className="form-group">
            <label htmlFor="username">Username *</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Enter admin username"
              className="form-input"
              autoComplete="username"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password *</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter admin password"
              className="form-input"
              autoComplete="current-password"
              required
            />
          </div>

          {message.text && (
            <div className={`message ${message.type}`}>
              {message.text}
            </div>
          )}

          <button type="submit" className="btn-primary btn-block">
            🔓 Login as Admin
          </button>
        </form>

        <div className="login-info">
          <h4>ℹ️ Default Admin Credentials:</h4>
          <p><strong>Username:</strong> admin</p>
          <p><strong>Password:</strong> admin123</p>
          <p className="info-note">
            Note: In production, change these credentials immediately
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
