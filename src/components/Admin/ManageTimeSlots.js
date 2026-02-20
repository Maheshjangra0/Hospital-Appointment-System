import React, { useState, useEffect } from 'react';
import { getRegisteredDoctors, updateDoctor } from '../../utils/localStorage';

/**
 * ManageTimeSlots Component
 * Allows admin to update time slots for existing doctors
 */
const ManageTimeSlots = () => {
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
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

  // Load doctors on component mount
  useEffect(() => {
    loadDoctors();
  }, []);

  const loadDoctors = () => {
    const allDoctors = getRegisteredDoctors();
    setDoctors(allDoctors);
  };

  // Handle doctor selection
  const handleDoctorSelect = (doctorId) => {
    const doctor = doctors.find(d => d.id === doctorId);
    if (doctor) {
      setSelectedDoctor(doctor);
      setTimeSlots(doctor.timeSlots || []);
      setMessage({ text: '', type: '' });
    }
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
      setMessage({ text: 'Time slot already exists!', type: 'error' });
    }
  };

  // Save updated time slots
  const handleSave = () => {
    if (!selectedDoctor) {
      setMessage({ text: 'Please select a doctor', type: 'error' });
      return;
    }

    if (timeSlots.length === 0) {
      setMessage({ text: 'Please select at least one time slot', type: 'error' });
      return;
    }

    try {
      // Update doctor with new time slots
      updateDoctor(selectedDoctor.id, {
        timeSlots: timeSlots.sort()
      });

      setMessage({ 
        text: `Time slots updated successfully for ${selectedDoctor.name}!`, 
        type: 'success' 
      });

      // Reload doctors
      loadDoctors();

    } catch (error) {
      setMessage({ text: 'Error updating time slots. Please try again.', type: 'error' });
    }
  };

  // Reset selection
  const handleReset = () => {
    setSelectedDoctor(null);
    setTimeSlots([]);
    setCustomSlot('');
    setMessage({ text: '', type: '' });
  };

  return (
    <div className="manage-time-slots">
      <h2>Manage Doctor Time Slots</h2>

      {/* Doctor Selection */}
      <div className="form-group">
        <label htmlFor="doctorSelect">Select Doctor</label>
        <select
          id="doctorSelect"
          className="form-input"
          value={selectedDoctor?.id || ''}
          onChange={(e) => handleDoctorSelect(e.target.value)}
        >
          <option value="">-- Choose a Doctor --</option>
          {doctors.map((doctor) => (
            <option key={doctor.id} value={doctor.id}>
              {doctor.name} - {doctor.specialization}
            </option>
          ))}
        </select>
      </div>

      {/* Show form only when doctor is selected */}
      {selectedDoctor && (
        <div className="time-slots-editor">
          <div className="doctor-info">
            <h3>{selectedDoctor.name}</h3>
            <p className="specialization">{selectedDoctor.specialization}</p>
          </div>

          {/* Time Slots Selection */}
          <div className="form-group">
            <label>Available Time Slots (Select multiple)</label>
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
            <label htmlFor="customSlot">Add Custom Time Slot</label>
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
              <h4>Current Time Slots ({timeSlots.length}):</h4>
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

          {/* Action Buttons */}
          <div className="button-group">
            <button onClick={handleSave} className="btn-primary">
              Save Changes
            </button>
            <button onClick={handleReset} className="btn-secondary">
              Reset
            </button>
          </div>
        </div>
      )}

      {/* No doctor selected message */}
      {!selectedDoctor && doctors.length > 0 && (
        <div className="info-message">
          <p>Please select a doctor to manage their time slots</p>
        </div>
      )}

      {/* No doctors available */}
      {doctors.length === 0 && (
        <div className="info-message">
          <p>No doctors available. Please add doctors first.</p>
        </div>
      )}
    </div>
  );
};

export default ManageTimeSlots;
