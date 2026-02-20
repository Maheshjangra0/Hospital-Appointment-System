import React, { useState, useEffect } from 'react';
import {
  getAppointments,
  getRegisteredDoctors,
  getPatients,
  cancelAppointment,
  updateAppointment,
  getNotesByAppointment
} from '../../utils/localStorage';

/**
 * Get patient credentials from auth system
 */
const getPatientCredentials = () => {
  try {
    const creds = localStorage.getItem('hospital_patient_credentials');
    return creds ? JSON.parse(creds) : [];
  } catch (error) {
    console.error('Error getting patient credentials:', error);
    return [];
  }
};

/**
 * AppointmentHistory Component
 * Displays all appointments with filter and cancel functionality
 * @param {Object} currentUser - Currently logged in user object
 */
const AppointmentHistory = ({ currentUser}) => {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [filter, setFilter] = useState('all'); // all, booked, cancelled
  const [searchTerm, setSearchTerm] = useState('');
  const [message, setMessage] = useState({ text: '', type: '' });
  const [currentPatientId, setCurrentPatientId] = useState(null);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [editForm, setEditForm] = useState({ date: '', timeSlot: '' });

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, [currentUser]);

  const loadData = () => {
    const allAppointments = getAppointments();
    const allDoctors = getRegisteredDoctors();
    const allPatients = getPatients();
    const patientCredentials = getPatientCredentials();
    
    setDoctors(allDoctors);
    // Combine both patient sources
    const combinedPatients = [...allPatients, ...patientCredentials];
    setPatients(combinedPatients);
    
    // If logged in as patient, filter to show only their appointments
    if (currentUser && currentUser.role === 'patient') {
      const loggedInPatient = combinedPatients.find(p => p.email === currentUser.email);
      if (loggedInPatient) {
        setCurrentPatientId(loggedInPatient.id);
        const patientAppointments = allAppointments.filter(
          apt => apt.patientId === loggedInPatient.id || apt.patientId === currentUser.id
        );
        setAppointments(patientAppointments);
      } else {
        // Use currentUser.id if not found
        setCurrentPatientId(currentUser.id);
        const patientAppointments = allAppointments.filter(
          apt => apt.patientId === currentUser.id
        );
        setAppointments(patientAppointments);
      }
    } else {
      // Show all appointments for admin/guest view
      setAppointments(allAppointments);
    }
  };

  // Get doctor name by ID
  const getDoctorName = (doctorId) => {
    const doctor = doctors.find(d => d.id === doctorId);
    return doctor ? `${doctor.name} (${doctor.specialization})` : 'Unknown Doctor';
  };

  // Get patient name by ID
  const getPatientName = (patientId) => {
    const patient = patients.find(p => p.id === patientId);
    if (patient) return patient.name;
    // Fallback: check if it's the current user
    if (currentUser && currentUser.id === patientId) return currentUser.name;
    return 'Unknown Patient';
  };

  // Handle appointment cancellation
  const handleCancel = (appointmentId) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this appointment?'
    );

    if (confirmed) {
      try {
        cancelAppointment(appointmentId);
        loadData(); // Reload appointments
        setMessage({ 
          text: 'Appointment cancelled successfully', 
          type: 'success' 
        });
        
        // Clear message after 3 seconds
        setTimeout(() => {
          setMessage({ text: '', type: '' });
        }, 3000);
      } catch (error) {
        setMessage({ 
          text: 'Error cancelling appointment. Please try again.', 
          type: 'error' 
        });
      }
    }
  };

  // Handle start reschedule
  const handleStartReschedule = (appointment) => {
    setEditingAppointment(appointment);
    setEditForm({
      date: appointment.date,
      timeSlot: appointment.timeSlot
    });
  };

  // Handle reschedule form submission
  const handleReschedule = (e) => {
    e.preventDefault();
    
    if (!editForm.date || !editForm.timeSlot) {
      setMessage({ text: 'Please select both date and time', type: 'error' });
      return;
    }

    try {
      updateAppointment(editingAppointment.id, {
        date: editForm.date,
        timeSlot: editForm.timeSlot,
        status: 'Pending' // Reset to pending when rescheduled
      });
      
      setMessage({ 
        text: 'Appointment rescheduled successfully!', 
        type: 'success' 
      });
      
      setEditingAppointment(null);
      loadData();
      
      setTimeout(() => {
        setMessage({ text: '', type: '' });
      }, 3000);
    } catch (error) {
      setMessage({ 
        text: error.message || 'Error rescheduling appointment', 
        type: 'error' 
      });
    }
  };

  // Cancel reschedule
  const handleCancelReschedule = () => {
    setEditingAppointment(null);
    setEditForm({ date: '', timeSlot: '' });
  };

  // Filter appointments
  const filteredAppointments = appointments.filter(apt => {
    const matchesFilter = 
      filter === 'all' || 
      apt.status.toLowerCase() === filter;
    
    const matchesSearch = 
      getDoctorName(apt.doctorId).toLowerCase().includes(searchTerm.toLowerCase()) ||
      getPatientName(apt.patientId).toLowerCase().includes(searchTerm.toLowerCase()) ||
      apt.date.includes(searchTerm) ||
      apt.timeSlot.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  // Sort appointments by date (newest first)
  const sortedAppointments = [...filteredAppointments].sort((a, b) => {
    const dateCompare = new Date(b.date) - new Date(a.date);
    if (dateCompare !== 0) return dateCompare;
    return b.createdAt.localeCompare(a.createdAt);
  });

  // Group appointments by status
  const upcomingAppointments = sortedAppointments.filter(
    apt => (apt.status === 'Pending' || apt.status === 'Accepted') && new Date(apt.date) >= new Date()
  );
  const pastAppointments = sortedAppointments.filter(
    apt => (apt.status === 'Pending' || apt.status === 'Accepted') && new Date(apt.date) < new Date()
  );
  const cancelledAppointments = sortedAppointments.filter(
    apt => apt.status === 'Cancelled' || apt.status === 'Rejected'
  );

  return (
    <div className="appointment-history">
      <h2>📋 Appointment History</h2>
      <p className="subtitle">View and manage your appointments</p>

      {/* Check if user is logged in as patient */}
      {!currentUser || currentUser.role !== 'patient' ? (
        <div className="warning-box">
          <h3>⚠️ Login Required</h3>
          <p>You must be logged in as a patient to view your appointment history.</p>
          <p>Please login using the Patient Login option from the home page.</p>
        </div>
      ) : (
        <>
          {/* Search and Filter */}
          <div className="search-filter-container">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by patient, doctor, date, or time..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <span className="search-icon">🔍</span>
        </div>

        <div className="filter-buttons">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({appointments.length})
          </button>
          <button
            className={`filter-btn ${filter === 'pending' ? 'active' : ''}`}
            onClick={() => setFilter('pending')}
          >
            Pending ({appointments.filter(a => a.status === 'Pending').length})
          </button>
          <button
            className={`filter-btn ${filter === 'accepted' ? 'active' : ''}`}
            onClick={() => setFilter('accepted')}
          >
            Accepted ({appointments.filter(a => a.status === 'Accepted').length})
          </button>
          <button
            className={`filter-btn ${filter === 'cancelled' ? 'active' : ''}`}
            onClick={() => setFilter('cancelled')}
          >
            Cancelled ({appointments.filter(a => a.status === 'Cancelled').length})
          </button>
        </div>
      </div>

      {/* Message Display */}
      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      {/* Reschedule Modal */}
      {editingAppointment && (
        <div className="modal-overlay" onClick={handleCancelReschedule}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>📅 Reschedule Appointment</h3>
            <p className="modal-subtitle">
              Rescheduling appointment with {getDoctorName(editingAppointment.doctorId)}
            </p>
            
            <form onSubmit={handleReschedule} className="reschedule-form">
              <div className="form-group">
                <label htmlFor="edit-date">New Date *</label>
                <input
                  type="date"
                  id="edit-date"
                  value={editForm.date}
                  onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                  className="form-input"
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="edit-time">New Time Slot *</label>
                <select
                  id="edit-time"
                  value={editForm.timeSlot}
                  onChange={(e) => setEditForm({ ...editForm, timeSlot: e.target.value })}
                  className="form-input"
                  required
                >
                  <option value="">Select time slot</option>
                  {doctors.find(d => d.id === editingAppointment.doctorId)?.timeSlots.map((slot, idx) => (
                    <option key={idx} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>
              
              <div className="modal-actions">
                <button type="submit" className="btn-primary">
                  ✓ Confirm Reschedule
                </button>
                <button 
                  type="button" 
                  onClick={handleCancelReschedule}
                  className="btn-secondary"
                >
                  ✗ Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Appointments Display */}
      {sortedAppointments.length === 0 ? (
        <div className="no-appointments">
          <h3>📅 No Appointments Found</h3>
          <p>
            {appointments.length === 0 
              ? 'No appointments have been booked yet.' 
              : 'No appointments match your search criteria.'}
          </p>
        </div>
      ) : (
        <div className="appointments-container">
          {/* Upcoming Appointments */}
          {filter !== 'cancelled' && upcomingAppointments.length > 0 && (
            <div className="appointments-section">
              <h3 className="section-title">🔜 Upcoming Appointments</h3>
              <div className="appointments-list">
                {upcomingAppointments.map((apt) => (
                  <div key={apt.id} className="appointment-card upcoming">
                    <div className="appointment-header">
                      <span className="appointment-id">#{apt.id.substring(0, 8)}</span>
                      <span className={`status-badge status-${apt.status.toLowerCase()}`}>
                        {apt.status}
                      </span>
                    </div>
                    <div className="appointment-body">
                      <div className="appointment-info">
                        <p className="appointment-main">
                          <strong>👤 Patient:</strong> {getPatientName(apt.patientId)}
                        </p>
                        <p className="appointment-main">
                          <strong>👨‍⚕️ Doctor:</strong> {getDoctorName(apt.doctorId)}
                        </p>
                        <p className="appointment-detail">
                          <strong>📅 Date:</strong> {new Date(apt.date).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                        <p className="appointment-detail">
                          <strong>⏰ Time:</strong> {apt.timeSlot}
                        </p>
                        <p className="appointment-detail small">
                          <strong>Booked on:</strong> {new Date(apt.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      {(apt.status === 'Pending' || apt.status === 'Accepted') && new Date(apt.date) >= new Date() && (
                        <div className="appointment-actions">
                          <button
                            onClick={() => handleStartReschedule(apt)}
                            className="btn-secondary"
                            style={{ marginRight: '8px' }}
                          >
                            📅 Reschedule
                          </button>
                          <button
                            onClick={() => handleCancel(apt.id)}
                            className="btn-cancel"
                          >
                            ✗ Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Past Appointments */}
          {filter !== 'cancelled' && pastAppointments.length > 0 && (
            <div className="appointments-section">
              <h3 className="section-title">📜 Past Appointments</h3>
              <div className="appointments-list">
                {pastAppointments.map((apt) => {
                  const doctorNote = getNotesByAppointment(apt.id);
                  return (
                  <div key={apt.id} className="appointment-card past">
                    <div className="appointment-header">
                      <span className="appointment-id">#{apt.id.substring(0, 8)}</span>
                      <span className={`status-badge status-${apt.status.toLowerCase()}`}>
                        Completed
                      </span>
                    </div>
                    <div className="appointment-body">
                      <div className="appointment-info">
                        <p className="appointment-main">
                          <strong>👤 Patient:</strong> {getPatientName(apt.patientId)}
                        </p>
                        <p className="appointment-main">
                          <strong>👨‍⚕️ Doctor:</strong> {getDoctorName(apt.doctorId)}
                        </p>
                        <p className="appointment-detail">
                          <strong>📅 Date:</strong> {new Date(apt.date).toLocaleDateString()}
                        </p>
                        <p className="appointment-detail">
                          <strong>⏰ Time:</strong> {apt.timeSlot}
                        </p>
                        {doctorNote && (
                          <div className="doctor-notes-box" style={{
                            marginTop: '10px',
                            padding: '10px 14px',
                            background: '#EFF6FF',
                            borderLeft: '3px solid #2563EB',
                            borderRadius: '6px'
                          }}>
                            <p style={{ margin: '0 0 4px', fontWeight: 600, fontSize: '13px', color: '#1D4ED8' }}>
                              📝 Doctor's Notes
                            </p>
                            <p style={{ margin: 0, fontSize: '14px', color: '#374151', whiteSpace: 'pre-wrap' }}>
                              {doctorNote.notes}
                            </p>
                            <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#6B7280' }}>
                              {doctorNote.updatedAt
                                ? `Updated: ${new Date(doctorNote.updatedAt).toLocaleDateString()}`
                                : `Added: ${new Date(doctorNote.createdAt).toLocaleDateString()}`}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Cancelled Appointments */}
          {(filter === 'all' || filter === 'cancelled') && cancelledAppointments.length > 0 && (
            <div className="appointments-section">
              <h3 className="section-title">❌ Cancelled Appointments</h3>
              <div className="appointments-list">
                {cancelledAppointments.map((apt) => (
                  <div key={apt.id} className="appointment-card cancelled">
                    <div className="appointment-header">
                      <span className="appointment-id">#{apt.id.substring(0, 8)}</span>
                      <span className={`status-badge status-${apt.status.toLowerCase()}`}>
                        {apt.status}
                      </span>
                    </div>
                    <div className="appointment-body">
                      <div className="appointment-info">
                        <p className="appointment-main">
                          <strong>👤 Patient:</strong> {getPatientName(apt.patientId)}
                        </p>
                        <p className="appointment-main">
                          <strong>👨‍⚕️ Doctor:</strong> {getDoctorName(apt.doctorId)}
                        </p>
                        <p className="appointment-detail">
                          <strong>📅 Date:</strong> {new Date(apt.date).toLocaleDateString()}
                        </p>
                        <p className="appointment-detail">
                          <strong>⏰ Time:</strong> {apt.timeSlot}
                        </p>
                        <p className="appointment-detail small">
                          <strong>Cancelled on:</strong> {new Date(apt.cancelledAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
        </>
      )}
    </div>
  );
};

export default AppointmentHistory;
