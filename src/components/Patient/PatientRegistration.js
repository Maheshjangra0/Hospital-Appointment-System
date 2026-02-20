import React, { useState } from 'react';
import { savePatient, findPatient } from '../../utils/localStorage';

/**
 * PatientRegistration Component
 * Form for patient registration (new and returning patients)
 */
const PatientRegistration = () => {
  const [formData, setFormData] = useState({
    name: '',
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

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();

    // Validation
    if (!formData.name.trim()) {
      setMessage({ text: 'Please enter your name', type: 'error' });
      return;
    }

    if (!formData.age || formData.age < 1 || formData.age > 120) {
      setMessage({ text: 'Please enter a valid age (1-120)', type: 'error' });
      return;
    }

    try {
      // Check if patient already exists (if contact is provided)
      let patient;
      if (formData.contact.trim()) {
        patient = findPatient(formData.name.trim(), formData.contact.trim());
        
        if (patient) {
          setMessage({ 
            text: `Welcome back, ${patient.name}! You can now book an appointment.`, 
            type: 'success' 
          });
          // Don't save duplicate patient
          setFormData({ name: '', age: '', contact: '' });
          return;
        }
      }

      // Save new patient
      patient = savePatient({
        name: formData.name.trim(),
        age: parseInt(formData.age),
        contact: formData.contact.trim() || 'Not provided'
      });

      setMessage({ 
        text: `Registration successful! Welcome, ${patient.name}!`, 
        type: 'success' 
      });

      // Reset form
      setFormData({ name: '', age: '', contact: '' });

    } catch (error) {
      setMessage({ text: 'Error during registration. Please try again.', type: 'error' });
    }
  };

  return (
    <div className="patient-registration">
      <h2>Patient Registration</h2>
      <p className="subtitle">Register to book an appointment</p>

      <form onSubmit={handleSubmit} className="registration-form">
        {/* Name Field */}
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

        {/* Age Field */}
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

        {/* Contact Field (Optional) */}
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
          <small className="field-note">
            Providing contact helps us identify returning patients
          </small>
        </div>

        {/* Message Display */}
        {message.text && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}

        {/* Submit Button */}
        <button type="submit" className="btn-primary">
          Register
        </button>
      </form>

      {/* Information Box */}
      <div className="info-box">
        <h4>📋 Registration Information</h4>
        <ul>
          <li>All patients must register before booking appointments</li>
          <li>Returning patients: Use the same name and contact number</li>
          <li>Your information is securely stored locally</li>
          <li>Contact number is optional but recommended</li>
        </ul>
      </div>
    </div>
  );
};

export default PatientRegistration;
