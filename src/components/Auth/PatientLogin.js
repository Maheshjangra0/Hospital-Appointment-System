import React, { useState } from 'react';
import { loginPatient, registerPatient } from '../../utils/auth';

/**
 * PatientLogin Component
 * Login and registration form for patients
 */
const PatientLogin = ({ onLoginSuccess, initialMode }) => {
  const [isLogin, setIsLogin] = useState(initialMode !== 'register'); // Toggle between login and register
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    age: '',
    contact: ''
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

    const result = loginPatient(formData.email, formData.password);
    
    if (result.success) {
      setMessage({ text: result.message, type: 'success' });
      setTimeout(() => {
        onLoginSuccess(result.user);
      }, 1000);
    } else {
      setMessage({ text: result.message, type: 'error' });
    }
  };

  // Handle registration
  const handleRegister = (e) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.password || !formData.age) {
      setMessage({ text: 'Please fill in all required fields', type: 'error' });
      return;
    }

    if (formData.age < 1 || formData.age > 120) {
      setMessage({ text: 'Please enter a valid age (1-120)', type: 'error' });
      return;
    }

    const result = registerPatient(
      formData.name,
      formData.email,
      formData.password,
      parseInt(formData.age),
      formData.contact
    );
    
    if (result.success) {
      setMessage({ text: 'Registration successful! Please login.', type: 'success' });
      setTimeout(() => {
        setIsLogin(true);
        setFormData({ ...formData, password: '' });
      }, 2000);
    } else {
      setMessage({ text: result.message, type: 'error' });
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-icon">👤</div>
          <h2>Patient {isLogin ? 'Login' : 'Registration'}</h2>
          <p className="login-subtitle">
            {isLogin 
              ? 'Access your patient portal' 
              : 'Create your patient account'}
          </p>
        </div>

        <form onSubmit={isLogin ? handleLogin : handleRegister} className="login-form">
          {/* Registration fields */}
          {!isLogin && (
            <>
              <div className="form-group">
                <label htmlFor="name">Full Name *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="age">Age *</label>
                <input
                  type="number"
                  id="age"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  placeholder="Enter your age"
                  className="form-input"
                  min="1"
                  max="120"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="contact">Contact Number (Optional)</label>
                <input
                  type="tel"
                  id="contact"
                  name="contact"
                  value={formData.contact}
                  onChange={handleChange}
                  placeholder="Enter your contact number"
                  className="form-input"
                />
              </div>
            </>
          )}

          {/* Common fields */}
          <div className="form-group">
            <label htmlFor="email">Email Address *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              className="form-input"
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
            {isLogin ? 'Login' : 'Register'}
          </button>
        </form>

        {/* Toggle between login and register */}
        <div className="login-toggle">
          {isLogin ? (
            <p>
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setIsLogin(false);
                  setMessage({ text: '', type: '' });
                  setFormData({ name: '', email: '', password: '', age: '', contact: '' });
                }}
                className="toggle-btn"
              >
                Register here
              </button>
            </p>
          ) : (
            <p>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setIsLogin(true);
                  setMessage({ text: '', type: '' });
                  setFormData({ ...formData, name: '', age: '', contact: '' });
                }}
                className="toggle-btn"
              >
                Login here
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientLogin;
