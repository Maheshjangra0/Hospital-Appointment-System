import React, { useState, useEffect, useRef } from 'react';
import { 
  getRegisteredDoctors, 
  getPatients, 
  saveAppointment, 
  isSlotBooked,
  lockTimeSlot,
  releaseTimeSlot,
  isSlotLocked,
  cleanupExpiredLocks,
  createNotification
} from '../../utils/localStorage';

const getPatientCredentials = () => {
  try {
    const creds = localStorage.getItem('hospital_patient_credentials');
    return creds ? JSON.parse(creds) : [];
  } catch { return []; }
};

/**
 * BookAppointment Component
 * Allows patients to book appointments with doctors
 * Includes double-booking prevention and date validation
 * @param {Object} currentUser - Currently logged in user object
 */
const BookAppointment = ({ currentUser }) => {
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [currentPatient, setCurrentPatient] = useState(null);
  const [formData, setFormData] = useState({
    patientId: '',
    doctorId: '',
    date: '',
    timeSlot: ''
  });
  const [availableSlots, setAvailableSlots] = useState([]);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [lockedSlot, setLockedSlot] = useState(null);
  const [lockTimeRemaining, setLockTimeRemaining] = useState(0);
  const [slotStatuses, setSlotStatuses] = useState({});
  const lockTimerRef = useRef(null);
  const statusCheckIntervalRef = useRef(null);

  // Load data on component mount
  useEffect(() => {
    setDoctors(getRegisteredDoctors());
    const allPatients = [...getPatients(), ...getPatientCredentials()];
    setPatients(allPatients);
    
    // Auto-fill patient ID if logged in as patient
    if (currentUser && currentUser.role === 'patient') {
      const loggedInPatient = allPatients.find(p => p.email === currentUser.email) ||
                              allPatients.find(p => p.id === currentUser.id);
      if (loggedInPatient) {
        setCurrentPatient(loggedInPatient);
        setFormData(prev => ({ ...prev, patientId: loggedInPatient.id }));
      } else {
        // Fallback: use currentUser directly
        setCurrentPatient(currentUser);
        setFormData(prev => ({ ...prev, patientId: currentUser.id }));
      }
    }
    
    // Cleanup expired locks periodically
    const cleanupInterval = setInterval(() => {
      cleanupExpiredLocks();
    }, 30000); // Every 30 seconds
    
    return () => {
      clearInterval(cleanupInterval);
      // Release any locked slot when component unmounts
      if (lockedSlot) {
        releaseTimeSlot(
          lockedSlot.doctorId,
          lockedSlot.date,
          lockedSlot.timeSlot,
          currentUser?.id
        );
      }
      if (lockTimerRef.current) clearInterval(lockTimerRef.current);
      if (statusCheckIntervalRef.current) clearInterval(statusCheckIntervalRef.current);
    };
  }, [currentUser]);

  // Update available slots when doctor or date changes
  useEffect(() => {
    if (formData.doctorId && formData.date) {
      loadAvailableSlots();
      
      // Start checking slot statuses
      if (statusCheckIntervalRef.current) {
        clearInterval(statusCheckIntervalRef.current);
      }
      
      statusCheckIntervalRef.current = setInterval(() => {
        checkSlotStatuses();
      }, 2000); // Check every 2 seconds
    } else {
      setAvailableSlots([]);
      if (statusCheckIntervalRef.current) {
        clearInterval(statusCheckIntervalRef.current);
      }
    }
    
    return () => {
      if (statusCheckIntervalRef.current) {
        clearInterval(statusCheckIntervalRef.current);
      }
    };
  }, [formData.doctorId, formData.date]);

  // Check slot statuses in real-time
  const checkSlotStatuses = () => {
    if (!formData.doctorId || !formData.date) return;
    
    const doctor = doctors.find(d => d.id === formData.doctorId);
    if (!doctor || !doctor.timeSlots) return;
    
    const statuses = {};
    doctor.timeSlots.forEach(slot => {
      const booked = isSlotBooked(formData.doctorId, formData.date, slot, currentUser?.id);
      const lockInfo = isSlotLocked(formData.doctorId, formData.date, slot, currentUser?.id);
      
      statuses[slot] = {
        isBooked: booked && !lockInfo.isLocked,
        isLocked: lockInfo.isLocked,
        lockedByMe: lockInfo.lockedBy === currentUser?.id && !lockInfo.isLocked,
        timeRemaining: lockInfo.timeRemaining
      };
    });
    
    setSlotStatuses(statuses);
  };

  // Load available time slots for selected doctor and date
  const loadAvailableSlots = () => {
    const doctor = doctors.find(d => d.id === formData.doctorId);
    if (!doctor || !doctor.timeSlots) {
      setAvailableSlots([]);
      return;
    }

    // Get all slots with their availability status
    const slots = doctor.timeSlots.map(slot => {
      const booked = isSlotBooked(formData.doctorId, formData.date, slot, currentUser?.id);
      const lockInfo = isSlotLocked(formData.doctorId, formData.date, slot, currentUser?.id);
      
      return {
        time: slot,
        isAvailable: !booked && !lockInfo.isLocked,
        isLockedByMe: lockInfo.lockedBy === currentUser?.id && !lockInfo.isLocked,
        isLockedByOther: lockInfo.isLocked
      };
    });
    
    setAvailableSlots(slots);
  };

  // Handle time slot selection with auto-lock
  const handleSlotSelection = (slot) => {
    const userId = currentUser?.id;
    if (!userId) return;
    
    // Release previous lock if any
    if (lockedSlot && lockedSlot.timeSlot !== slot) {
      releaseTimeSlot(
        lockedSlot.doctorId,
        lockedSlot.date,
        lockedSlot.timeSlot,
        userId
      );
    }
    
    // Try to lock the new slot
    const locked = lockTimeSlot(
      formData.doctorId,
      formData.date,
      slot,
      userId
    );
    
    if (locked) {
      setFormData({ ...formData, timeSlot: slot });
      setLockedSlot({
        doctorId: formData.doctorId,
        date: formData.date,
        timeSlot: slot
      });
      
      // Start countdown timer
      setLockTimeRemaining(300); // 5 minutes = 300 seconds
      
      if (lockTimerRef.current) clearInterval(lockTimerRef.current);
      
      lockTimerRef.current = setInterval(() => {
        setLockTimeRemaining(prev => {
          if (prev <= 1) {
            clearInterval(lockTimerRef.current);
            setLockedSlot(null);
            setMessage({ 
              text: 'Time slot lock expired. Please select again.', 
              type: 'warning' 
            });
            setFormData(prev => ({ ...prev, timeSlot: '' }));
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      
      setMessage({ 
        text: `Slot locked for 5 minutes. Complete booking before timer expires.`, 
        type: 'success' 
      });
    } else {
      setMessage({ 
        text: 'This slot is currently being booked by another user. Please try another slot.', 
        type: 'error' 
      });
    }
  };

  // Get minimum date (today)
  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Reset time slot when doctor or date changes
    if (name === 'doctorId' || name === 'date') {
      setFormData({
        ...formData,
        [name]: value,
        timeSlot: ''
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
    
    setMessage({ text: '', type: '' });
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();

    // Validation
    if (!formData.patientId) {
      setMessage({ text: 'Please select a patient', type: 'error' });
      return;
    }

    if (!formData.doctorId) {
      setMessage({ text: 'Please select a doctor', type: 'error' });
      return;
    }

    if (!formData.date) {
      setMessage({ text: 'Please select a date', type: 'error' });
      return;
    }

    if (!formData.timeSlot) {
      setMessage({ text: 'Please select a time slot', type: 'error' });
      return;
    }

    // Validate date is not in the past
    const selectedDate = new Date(formData.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
      setMessage({ text: 'Cannot book appointments for past dates', type: 'error' });
      return;
    }

    // Double-booking check
    if (isSlotBooked(formData.doctorId, formData.date, formData.timeSlot, currentUser?.id)) {
      setMessage({ 
        text: 'This time slot is already booked. Please select another slot.', 
        type: 'error' 
      });
      return;
    }

    try {
      // Get patient and doctor names for confirmation
      const doctor = doctors.find(d => d.id === formData.doctorId);

      // Save appointment
      const appointment = saveAppointment({
        patientId: formData.patientId,
        doctorId: formData.doctorId,
        date: formData.date,
        timeSlot: formData.timeSlot
      });

      // Create notification for patient
      createNotification(
        formData.patientId,
        'appointment',
        '📅 Appointment Request Submitted',
        `Your appointment request with ${doctor.name} on ${formData.date} at ${formData.timeSlot} has been submitted. Awaiting doctor's approval.`,
        { appointmentId: appointment.id }
      );

      // Release the slot lock
      if (lockedSlot) {
        releaseTimeSlot(
          lockedSlot.doctorId,
          lockedSlot.date,
          lockedSlot.timeSlot,
          currentUser?.id
        );
        setLockedSlot(null);
      }
      
      if (lockTimerRef.current) {
        clearInterval(lockTimerRef.current);
      }

      setMessage({ 
        text: `✅ Appointment request submitted successfully! Booking for ${currentUser?.name} with ${doctor.name} on ${formData.date} at ${formData.timeSlot}. Waiting for doctor's acceptance.`, 
        type: 'success' 
      });

      // Reset form (keep patientId for logged in user)
      setFormData({
        patientId: currentUser?.id || '',
        doctorId: '',
        date: '',
        timeSlot: ''
      });
      setAvailableSlots([]);
      setLockTimeRemaining(0);

    } catch (error) {
      setMessage({ text: 'Error booking appointment. Please try again.', type: 'error' });
    }
  };

  return (
    <div className="book-appointment">
      <h2>📅 Book Appointment</h2>
      <p className="subtitle">Schedule your visit with our doctors</p>

      {/* Check if user is logged in as patient */}
      {!currentUser || currentUser.role !== 'patient' ? (
        <div className="warning-box">
          <h3>⚠️ Login Required</h3>
          <p>You must be logged in as a patient to book appointments.</p>
          <p>Please login using the Patient Login option from the home page.</p>
        </div>
      ) : !formData.patientId ? (
        <div className="warning-box">
          <h3>⚠️ Patient Not Identified</h3>
          <p>Unable to identify your patient account. Please log out and log in again.</p>
        </div>
      ) : doctors.length === 0 ? (
        <div className="warning-box">
          <h3>⚠️ No Doctors Available</h3>
          <p>Currently, there are no doctors available. Please contact administration.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="booking-form">
          {/* Patient Info (Read-only for logged in users) */}
          <div className="form-group">
            <label htmlFor="patientName">Patient Name</label>
            <input
              type="text"
              id="patientName"
              value={currentUser?.name || 'Not Available'}
              className="form-input"
              disabled
              style={{ backgroundColor: '#f8f9fa', cursor: 'not-allowed' }}
            />
            <small className="field-note">
              Booking for: {currentUser?.email}
            </small>
          </div>

          {/* Doctor Selection */}
          <div className="form-group">
            <label htmlFor="doctorId">Select Doctor *</label>
            <select
              id="doctorId"
              name="doctorId"
              value={formData.doctorId}
              onChange={handleChange}
              className="form-input"
              required
            >
              <option value="">-- Choose Doctor --</option>
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {doctor.name} - {doctor.specialization}
                </option>
              ))}
            </select>
          </div>

          {/* Date Selection */}
          <div className="form-group">
            <label htmlFor="date">Select Date *</label>
            <input
              type="date"
              id="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              min={getMinDate()}
              className="form-input"
              required
            />
            <small className="field-note">
              Past dates are disabled
            </small>
          </div>

          {/* Time Slot Selection */}
          <div className="form-group">
            <label htmlFor="timeSlot">Select Time Slot *</label>
            {formData.doctorId && formData.date ? (
              availableSlots.length > 0 ? (
                <>
                  <div className="time-slots-grid">
                    {availableSlots.map((slotObj) => {
                      const status = slotStatuses[slotObj.time] || {};
                      const isSelected = formData.timeSlot === slotObj.time;
                      const isDisabled = status.isBooked || status.isLocked;
                      
                      return (
                        <button
                          key={slotObj.time}
                          type="button"
                          className={`time-slot-btn ${isSelected ? 'selected' : ''} ${isDisabled ? 'disabled' : ''} ${status.lockedByMe ? 'locked-by-me' : ''}`}
                          onClick={() => !isDisabled && handleSlotSelection(slotObj.time)}
                          disabled={isDisabled}
                          title={
                            status.isBooked ? 'Already booked' :
                            status.isLocked ? 'Being booked by another user' :
                            status.lockedByMe ? 'Locked by you' :
                            'Available - Click to lock'
                          }
                        >
                          {slotObj.time}
                          {status.isBooked && <span className="slot-status">📅 Booked</span>}
                          {status.isLocked && <span className="slot-status">🔒 Locked</span>}
                          {status.lockedByMe && <span className="slot-status">✓ Your Lock</span>}
                        </button>
                      );
                    })}
                  </div>
                  {lockTimeRemaining > 0 && formData.timeSlot && (
                    <div className="lock-timer">
                      ⏱️ Slot locked for: {Math.floor(lockTimeRemaining / 60)}:{(lockTimeRemaining % 60).toString().padStart(2, '0')}
                      <small> Complete booking before timer expires</small>
                    </div>
                  )}
                  <div className="slot-legend">
                    <span className="legend-item"><span className="color-box available"></span> Available</span>
                    <span className="legend-item"><span className="color-box selected"></span> Selected</span>
                    <span className="legend-item"><span className="color-box booked"></span> Booked</span>
                    <span className="legend-item"><span className="color-box locked"></span> Locked by Others</span>
                  </div>
                </>
              ) : (
                <p className="no-slots">No available slots for this date. Please choose another date.</p>
              )
            ) : (
              <p className="info-text">Please select doctor and date to see available slots</p>
            )}
          </div>

          {/* Selected Appointment Summary */}
          {formData.patientId && formData.doctorId && formData.date && formData.timeSlot && (
            <div className="appointment-summary">
              <h4>📋 Appointment Summary</h4>
              <div className="summary-details">
                <p><strong>Patient:</strong> {currentUser?.name}</p>
                <p><strong>Doctor:</strong> {doctors.find(d => d.id === formData.doctorId)?.name}</p>
                <p><strong>Specialization:</strong> {doctors.find(d => d.id === formData.doctorId)?.specialization}</p>
                <p><strong>Date:</strong> {new Date(formData.date).toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</p>
                <p><strong>Time:</strong> {formData.timeSlot}</p>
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
          <button 
            type="submit" 
            className="btn-primary"
            disabled={!formData.patientId || !formData.doctorId || !formData.date || !formData.timeSlot}
          >
            Book Appointment
          </button>
        </form>
      )}

      {/* Information Box */}
      <div className="info-box">
        <h4>📌 Booking Instructions</h4>
        <ul>
          <li>Select patient, doctor, date, and time slot</li>
          <li>Past dates are automatically disabled</li>
          <li><strong>Real-time availability:</strong> Slots update live to show availability</li>
          <li><strong>Auto-lock:</strong> Selected slots are locked for 5 minutes while you complete booking</li>
          <li>🔒 Locked slots are reserved and unavailable to other users</li>
          <li>Each slot can only be booked once per doctor per day</li>
          <li>Appointments are sent as requests to doctors</li>
          <li>Doctor will accept or reject your appointment request</li>
          <li>You can view appointment status in the My Appointments section</li>
          <li>Complete your booking within the timer to secure your slot</li>
        </ul>
      </div>
    </div>
  );
};

export default BookAppointment;
