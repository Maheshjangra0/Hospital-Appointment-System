import React, { useState, useEffect } from 'react';
import { 
  getAdminCredentials, 
  updateAdminCredentials, 
  verifyAdminPassword 
} from '../../utils/auth';

/**
 * AdminSettings Component
 * Allows admin to change their login credentials
 */
const AdminSettings = ({ currentUser }) => {
  const [currentCreds, setCurrentCreds] = useState({
    username: '',
    name: ''
  });
  const [formData, setFormData] = useState({
    currentPassword: '',
    newUsername: '',
    newPassword: '',
    confirmPassword: '',
    newName: ''
  });
  const [message, setMessage] = useState({ text: '', type: '' });
  const [showPasswordFields, setShowPasswordFields] = useState(false);

  useEffect(() => {
    // Load current admin credentials
    const creds = getAdminCredentials();
    setCurrentCreds({
      username: creds.username,
      name: creds.name
    });
    setFormData(prev => ({
      ...prev,
      newUsername: creds.username,
      newName: creds.name
    }));
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Clear message on input
    if (message.text) {
      setMessage({ text: '', type: '' });
    }
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();

    // Validate current password
    if (!formData.currentPassword) {
      setMessage({ text: 'Please enter your current password', type: 'error' });
      return;
    }

    if (!verifyAdminPassword(formData.currentPassword)) {
      setMessage({ text: 'Current password is incorrect', type: 'error' });
      return;
    }

    // Validate new username
    if (!formData.newUsername || formData.newUsername.trim().length < 3) {
      setMessage({ text: 'Username must be at least 3 characters', type: 'error' });
      return;
    }

    // Validate new password if changing
    if (showPasswordFields) {
      if (!formData.newPassword || formData.newPassword.length < 6) {
        setMessage({ text: 'New password must be at least 6 characters', type: 'error' });
        return;
      }

      if (formData.newPassword !== formData.confirmPassword) {
        setMessage({ text: 'New passwords do not match', type: 'error' });
        return;
      }
    }

    // Prepare updates
    const updates = {
      username: formData.newUsername.trim(),
      name: formData.newName.trim() || 'Administrator'
    };

    // Only update password if changing
    if (showPasswordFields && formData.newPassword) {
      updates.password = formData.newPassword;
    }

    // Update credentials
    const result = updateAdminCredentials(updates);

    if (result.success) {
      setMessage({ 
        text: '✅ Credentials updated successfully! Please login again with new credentials.', 
        type: 'success' 
      });
      
      // Update display
      setCurrentCreds({
        username: updates.username,
        name: updates.name
      });

      // Reset form
      setFormData({
        currentPassword: '',
        newUsername: updates.username,
        newPassword: '',
        confirmPassword: '',
        newName: updates.name
      });
      setShowPasswordFields(false);

      // Auto-logout after 3 seconds for security
      setTimeout(() => {
        window.location.reload();
      }, 3000);
    } else {
      setMessage({ text: result.message, type: 'error' });
    }
  };

  // Reset form
  const handleCancel = () => {
    const creds = getAdminCredentials();
    setFormData({
      currentPassword: '',
      newUsername: creds.username,
      newPassword: '',
      confirmPassword: '',
      newName: creds.name
    });
    setShowPasswordFields(false);
    setMessage({ text: '', type: '' });
  };

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="admin-settings">
        <div className="warning-box">
          <h3>⚠️ Access Denied</h3>
          <p>Only administrators can access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-settings">
      <div className="settings-header">
        <h2>⚙️ Admin Settings</h2>
        <p className="subtitle">Manage your admin account credentials</p>
      </div>

      {/* Current Information Display */}
      <div className="info-card">
        <h3>📋 Current Information</h3>
        <div className="info-grid">
          <div className="info-item">
            <span className="info-label">Username:</span>
            <span className="info-value">{currentCreds.username}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Display Name:</span>
            <span className="info-value">{currentCreds.name}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Role:</span>
            <span className="info-value">Administrator</span>
          </div>
        </div>
      </div>

      {/* Update Credentials Form */}
      <div className="settings-card">
        <h3>🔐 Update Credentials</h3>
        
        {message.text && (
          <div className={`message ${message.type}`}>
            {message.text}
            <button 
              className="message-close"
              onClick={() => setMessage({ text: '', type: '' })}
            >
              ✕
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="settings-form">
          {/* Current Password - Always Required */}
          <div className="form-group">
            <label htmlFor="currentPassword">
              Current Password <span className="required">*</span>
            </label>
            <input
              type="password"
              id="currentPassword"
              name="currentPassword"
              value={formData.currentPassword}
              onChange={handleChange}
              placeholder="Enter current password to make changes"
              className="form-input"
              required
            />
            <small className="field-note">Required to verify your identity</small>
          </div>

          {/* Display Name */}
          <div className="form-group">
            <label htmlFor="newName">
              Display Name
            </label>
            <input
              type="text"
              id="newName"
              name="newName"
              value={formData.newName}
              onChange={handleChange}
              placeholder="Enter display name"
              className="form-input"
            />
          </div>

          {/* Username */}
          <div className="form-group">
            <label htmlFor="newUsername">
              Username <span className="required">*</span>
            </label>
            <input
              type="text"
              id="newUsername"
              name="newUsername"
              value={formData.newUsername}
              onChange={handleChange}
              placeholder="Enter new username"
              className="form-input"
              required
              minLength="3"
            />
            <small className="field-note">Minimum 3 characters</small>
          </div>

          {/* Password Change Toggle */}
          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={showPasswordFields}
                onChange={(e) => {
                  setShowPasswordFields(e.target.checked);
                  if (!e.target.checked) {
                    setFormData({
                      ...formData,
                      newPassword: '',
                      confirmPassword: ''
                    });
                  }
                }}
              />
              <span>Change Password</span>
            </label>
          </div>

          {/* New Password Fields - Conditional */}
          {showPasswordFields && (
            <>
              <div className="form-group">
                <label htmlFor="newPassword">
                  New Password <span className="required">*</span>
                </label>
                <input
                  type="password"
                  id="newPassword"
                  name="newPassword"
                  value={formData.newPassword}
                  onChange={handleChange}
                  placeholder="Enter new password"
                  className="form-input"
                  required={showPasswordFields}
                  minLength="6"
                />
                <small className="field-note">Minimum 6 characters</small>
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword">
                  Confirm New Password <span className="required">*</span>
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm new password"
                  className="form-input"
                  required={showPasswordFields}
                />
              </div>
            </>
          )}

          {/* Action Buttons */}
          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={handleCancel}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              💾 Save Changes
            </button>
          </div>
        </form>
      </div>

      {/* Security Notice */}
      <div className="security-notice">
        <h4>🔒 Security Notice</h4>
        <ul>
          <li>You will be logged out after updating credentials</li>
          <li>Remember your new credentials - they cannot be recovered</li>
          <li>Use a strong password with at least 6 characters</li>
          <li>Keep your credentials secure and don't share them</li>
        </ul>
      </div>
    </div>
  );
};

export default AdminSettings;
