import React, { useState } from 'react';
import { saveDoctor } from '../../utils/localStorage';
import { registerDoctorByAdmin } from '../../utils/auth';

/**
 * AddDoctor Component
 * Form to add new doctors with their specialization and time slots
 */
const AddDoctor = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    specialization: ''
  });
  const [timeSlots, setTimeSlots] = useState([]);
  const [customSlot, setCustomSlot] = useState('');
  const [message, setMessage] = useState({ text: '', type: '' });

  // Common time slots
  const commonSlots = [
    '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
    '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM',
    '01:00 PM', '01:30 PM', '02:00 PM', '02:30 PM',
    '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM',
    '05:00 PM', '05:30 PM', '06:00 PM'
  ];

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setMessage({ text: '', type: '' });
  };

  // Toggle time slot selection
  const toggleTimeSlot = (slot) => {
    if (timeSlots.includes(slot)) {
      setTimeSlots(timeSlots.filter(s => s !== slot));
    } else {
      setTimeSlots([...timeSlots, slot]);
    }
    setMessage({ text: '', type: '' });
  };

  // Add custom time slot
  const addCustomSlot = () => {
    if (customSlot.trim() && !timeSlots.includes(customSlot.trim())) {
      setTimeSlots([...timeSlots, customSlot.trim()]);
      setCustomSlot('');
      setMessage({ text: 'Custom time slot added!', type: 'success' });
    } else if (timeSlots.includes(customSlot.trim())) {
      setMessage({ text: 'Time slot already added!', type: 'error' });
    }
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();

    // Validation
    if (!formData.name.trim()) {
      setMessage({ text: 'Please enter doctor name', type: 'error' });
      return;
    }

    if (!formData.email.trim()) {
      setMessage({ text: 'Please enter doctor email', type: 'error' });
      return;
    }

    if (!formData.password.trim() || formData.password.length < 6) {
      setMessage({ text: 'Password must be at least 6 characters', type: 'error' });
      return;
    }

    if (!formData.specialization.trim()) {
      setMessage({ text: 'Please enter specialization', type: 'error' });
      return;
    }

    if (timeSlots.length === 0) {
      setMessage({ text: 'Please select at least one time slot', type: 'error' });
      return;
    }

    try {
      // Register doctor credentials for login
      const authResult = registerDoctorByAdmin(
        formData.name.trim(),
        formData.email.trim(),
        formData.password.trim(),
        formData.specialization.trim()
      );

      if (!authResult.success) {
        setMessage({ text: authResult.message, type: 'error' });
        return;
      }

      // Save doctor to localStorage
      const doctor = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        specialization: formData.specialization.trim(),
        timeSlots: timeSlots.sort() // Sort time slots
      };

      saveDoctor(doctor);

      // Success message
      setMessage({ 
        text: `✅ Doctor ${doctor.name} registered successfully! They can now login with their email and password.`, 
        type: 'success' 
      });

      // Reset form
      setFormData({ name: '', email: '', password: '', specialization: '' });
      setTimeSlots([]);
      setCustomSlot('');

    } catch (error) {
      setMessage({ text: 'Error adding doctor. Please try again.', type: 'error' });
    }
  };

  return (
    <div className="add-doctor">
      <h2>Add New Doctor</h2>

      <form onSubmit={handleSubmit} className="doctor-form">
        {/* Doctor Name */}
        <div className="form-group">
          <label htmlFor="name">Doctor Name *</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g., Dr. John Smith"
            className="form-input"
          />
        </div>

        {/* Email */}
        <div className="form-group">
          <label htmlFor="email">Email Address *</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="e.g., john.smith@hospital.com"
            className="form-input"
            required
          />
          <small className="form-hint">
            Doctor will use this email to login
          </small>
        </div>

        {/* Password */}
        <div className="form-group">
          <label htmlFor="password">Login Password *</label>
          <input
            type="password"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Create a secure password (min 6 characters)"
            className="form-input"
            required
            minLength="6"
          />
          <small className="form-hint">
            Doctor will use this password to access their account
          </small>
        </div>

        {/* Specialization */}
        <div className="form-group">
          <label htmlFor="specialization">Specialization *</label>
          <input
            type="text"
            id="specialization"
            name="specialization"
            value={formData.specialization}
            onChange={handleChange}
            placeholder="e.g., Cardiology, Pediatrics, Dermatology"
            className="form-input"
          />
        </div>

        {/* Time Slots Selection */}
        <div className="form-group">
          <label>Available Time Slots * (Select multiple)</label>
          <div className="time-slots-grid">
            {commonSlots.map((slot) => (
              <button
                key={slot}
                type="button"
                className={`time-slot-btn ${timeSlots.includes(slot) ? 'selected' : ''}`}
                onClick={() => toggleTimeSlot(slot)}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Time Slot */}
        <div className="form-group">
          <label htmlFor="customSlot">Add Custom Time Slot (Optional)</label>
          <div className="custom-slot-container">
            <input
              type="text"
              id="customSlot"
              value={customSlot}
              onChange={(e) => setCustomSlot(e.target.value)}
              placeholder="e.g., 07:00 PM"
              className="form-input"
            />
            <button
              type="button"
              onClick={addCustomSlot}
              className="btn-secondary"
            >
              Add Slot
            </button>
          </div>
        </div>

        {/* Selected Slots Display */}
        {timeSlots.length > 0 && (
          <div className="selected-slots">
            <h4>Selected Time Slots ({timeSlots.length}):</h4>
            <div className="slots-list">
              {timeSlots.map((slot, index) => (
                <span key={index} className="slot-tag">
                  {slot}
                  <button
                    type="button"
                    onClick={() => toggleTimeSlot(slot)}
                    className="remove-slot"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Message Display */}
        {message.text && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}

        {/* Submit Button */}
        <button type="submit" className="btn-primary">
          Add Doctor
        </button>
      </form>
    </div>
  );
};

export default AddDoctor;
