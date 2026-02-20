import React, { useState, useEffect } from 'react';
import {
  getAppointments,
  getPatients,
  getRegisteredDoctors,
  acceptAppointment,
  rejectAppointment,
  updateDoctor,
  savePatientNotes,
  getNotesByAppointment,
  createNotification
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
 * DoctorDashboard Component - Enhanced Version
 * Comprehensive dashboard for doctors with schedule control, patient list, and notes
 * @param {Object} currentUser - Currently logged in doctor
 */
const DoctorDashboard = ({ currentUser }) => {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [myDoctor, setMyDoctor] = useState(null);
  const [filter, setFilter] = useState('pending');
  const [message, setMessage] = useState({ text: '', type: '' });
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [notesModal, setNotesModal] = useState(null);
  const [notesText, setNotesText] = useState('');
  const [scheduleModal, setScheduleModal] = useState(false);
  const [timeSlots, setTimeSlots] = useState([]);
  const [newSlot, setNewSlot] = useState('');
  const [viewMode, setViewMode] = useState('list'); // list, calendar

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, [currentUser]);

  const loadData = () => {
    const allAppointments = getAppointments();
    const allPatients = getPatients();
    const patientCredentials = getPatientCredentials();
    const allDoctors = getRegisteredDoctors();
    
    // Combine both patient sources
    const combinedPatients = [...allPatients, ...patientCredentials];
    setPatients(combinedPatients);
    
    // Filter appointments for current doctor
    if (currentUser && currentUser.role === 'doctor') {
      const doctorProfile = allDoctors.find(doc => 
        doc.name.toLowerCase() === currentUser.name.toLowerCase() ||
        (doc.email && currentUser.email && doc.email.toLowerCase() === currentUser.email.toLowerCase())
      );
      
      if (doctorProfile) {
        setMyDoctor(doctorProfile);
        setTimeSlots(doctorProfile.timeSlots || []);
        
        const doctorAppointments = allAppointments.filter(
          apt => apt.doctorId === doctorProfile.id
        );
        setAppointments(doctorAppointments);
      } else {
        setAppointments([]);
      }
    } else {
      setAppointments([]);
    }
  };

  // Get patient details by ID
  const getPatientDetails = (patientId) => {
    const patient = patients.find(p => p.id === patientId);
    return patient || { name: 'Unknown', age: 'N/A', contact: 'N/A' };
  };

  // Handle accept appointment
  const handleAccept = (appointmentId) => {
    try {
      const appointment = appointments.find(a => a.id === appointmentId);
      acceptAppointment(appointmentId);
      
      // Create notification for patient
      if (appointment) {
        createNotification(
          appointment.patientId,
          'status_change',
          '✅ Appointment Accepted',
          `Your appointment on ${appointment.date} at ${appointment.timeSlot} has been accepted by the doctor.`,
          { appointmentId }
        );
      }
      
      loadData();
      setMessage({ 
        text: '✅ Appointment accepted successfully', 
        type: 'success' 
      });
      setTimeout(() => setMessage({ text: '', type: '' }), 3000);
    } catch (error) {
      setMessage({ 
        text: 'Error accepting appointment: ' + error.message, 
        type: 'error' 
      });
    }
  };

  // Handle reject appointment
  const handleReject = (appointmentId) => {
    const confirmed = window.confirm(
      'Are you sure you want to reject this appointment?'
    );
    
    if (confirmed) {
      try {
        const appointment = appointments.find(a => a.id === appointmentId);
        rejectAppointment(appointmentId);
        
        // Create notification for patient
        if (appointment) {
          createNotification(
            appointment.patientId,
            'status_change',
            '❌ Appointment Rejected',
            `Your appointment on ${appointment.date} at ${appointment.timeSlot} has been rejected. Please book a different time slot.`,
            { appointmentId }
          );
        }
        
        loadData();
        setMessage({ 
          text: 'Appointment rejected', 
          type: 'success' 
        });
        setTimeout(() => setMessage({ text: '', type: '' }), 3000);
      } catch (error) {
        setMessage({ 
          text: 'Error rejecting appointment: ' + error.message, 
          type: 'error' 
        });
      }
    }
  };

  // Open notes modal
  const openNotesModal = (appointment) => {
    const existingNotes = getNotesByAppointment(appointment.id);
    setNotesModal(appointment);
    setNotesText(existingNotes ? existingNotes.notes : '');
  };

  // Close notes modal
  const closeNotesModal = () => {
    setNotesModal(null);
    setNotesText('');
  };

  // Save patient notes
  const handleSaveNotes = () => {
    if (!notesText.trim()) {
      setMessage({ text: 'Please enter notes', type: 'error' });
      return;
    }

    try {
      savePatientNotes(
        notesModal.id,
        notesModal.patientId,
        myDoctor.id,
        notesText
      );
      
      setMessage({ 
        text: '✅ Notes saved successfully', 
        type: 'success' 
      });
      closeNotesModal();
      setTimeout(() => setMessage({ text: '', type: '' }), 3000);
    } catch (error) {
      setMessage({ 
        text: 'Error saving notes: ' + error.message, 
        type: 'error' 
      });
    }
  };

  // Open schedule management modal
  const openScheduleModal = () => {
    setScheduleModal(true);
  };

  // Close schedule modal
  const closeScheduleModal = () => {
    setScheduleModal(false);
    setNewSlot('');
  };

  // Add new time slot
  const handleAddSlot = () => {
    if (!newSlot.trim()) {
      setMessage({ text: 'Please enter a time slot', type: 'error' });
      return;
    }

    if (timeSlots.includes(newSlot)) {
      setMessage({ text: 'This time slot already exists', type: 'error' });
      return;
    }

    try {
      const updatedSlots = [...timeSlots, newSlot].sort();
      updateDoctor(myDoctor.id, { timeSlots: updatedSlots });
      setTimeSlots(updatedSlots);
      setNewSlot('');
      setMessage({ 
        text: '✅ Time slot added successfully', 
        type: 'success' 
      });
      setTimeout(() => setMessage({ text: '', type: '' }), 3000);
    } catch (error) {
      setMessage({ 
        text: 'Error adding time slot: ' + error.message, 
        type: 'error' 
      });
    }
  };

  // Remove time slot
  const handleRemoveSlot = (slot) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove the time slot "${slot}"?`
    );

    if (confirmed) {
      try {
        const updatedSlots = timeSlots.filter(s => s !== slot);
        updateDoctor(myDoctor.id, { timeSlots: updatedSlots });
        setTimeSlots(updatedSlots);
        setMessage({ 
          text: '✅ Time slot removed successfully', 
          type: 'success' 
        });
        setTimeout(() => setMessage({ text: '', type: '' }), 3000);
      } catch (error) {
        setMessage({ 
          text: 'Error removing time slot: ' + error.message, 
          type: 'error' 
        });
      }
    }
  };

  // Filter appointments
  const getFilteredAppointments = () => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    switch (filter) {
      case 'today':
        return appointments.filter(apt => {
          const aptDate = new Date(apt.date);
          aptDate.setHours(0, 0, 0, 0);
          return aptDate.getTime() === now.getTime();
        });
      case 'upcoming':
        return appointments.filter(apt => {
          const aptDate = new Date(apt.date);
          return aptDate >= now && apt.status === 'Accepted';
        });
      case 'pending':
        return appointments.filter(apt => apt.status === 'Pending');
      case 'accepted':
        return appointments.filter(apt => apt.status === 'Accepted');
      case 'rejected':
        return appointments.filter(apt => apt.status === 'Rejected');
      case 'completed':
        return appointments.filter(apt => {
          const aptDate = new Date(apt.date);
          return aptDate < now && apt.status === 'Accepted';
        });
      default:
        return appointments;
    }
  };

  const filteredAppointments = getFilteredAppointments();
  const sortedAppointments = [...filteredAppointments].sort((a, b) => {
    const dateCompare = new Date(a.date) - new Date(b.date);
    if (dateCompare !== 0) return dateCompare;
    return a.timeSlot.localeCompare(b.timeSlot);
  });

  // Calculate statistics
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const stats = {
    total: appointments.length,
    today: appointments.filter(a => {
      const aptDate = new Date(a.date);
      aptDate.setHours(0, 0, 0, 0);
      return aptDate.getTime() === today.getTime();
    }).length,
    pending: appointments.filter(a => a.status === 'Pending').length,
    accepted: appointments.filter(a => a.status === 'Accepted').length,
    upcoming: appointments.filter(a => {
      const aptDate = new Date(a.date);
      return aptDate >= today && a.status === 'Accepted';
    }).length,
    uniquePatients: new Set(appointments.map(a => a.patientId)).size
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (!currentUser || currentUser.role !== 'doctor') {
    return (
      <div className="doctor-dashboard">
        <div className="warning-box">
          <h3>⚠️ Access Denied</h3>
          <p>You must be logged in as a doctor to view this dashboard.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="doctor-dashboard">
      <div className="dashboard-header">
        <div className="welcome-section">
          <h2>👨‍⚕️ Dr. {currentUser.name}'s Dashboard</h2>
          <p className="subtitle">
            {myDoctor ? myDoctor.specialization : 'Specialist'} • Manage your schedule and patients
          </p>
        </div>
        <button 
          className="btn-primary"
          onClick={openScheduleModal}
        >
          ⏰ Manage Schedule
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="stats-container">
        <div className="stat-card highlight">
          <div className="stat-icon">📅</div>
          <div className="stat-info">
            <h3>{stats.today}</h3>
            <p>Today's Appointments</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-info">
            <h3>{stats.pending}</h3>
            <p>Pending Requests</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <h3>{stats.upcoming}</h3>
            <p>Upcoming</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-info">
            <h3>{stats.uniquePatients}</h3>
            <p>Total Patients</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-info">
            <h3>{stats.total}</h3>
            <p>All Appointments</p>
          </div>
        </div>
      </div>

      {/* Message Display */}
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

      {/* Filter Tabs */}
      <div className="filter-tabs">
        <button
          className={`filter-tab ${filter === 'today' ? 'active' : ''}`}
          onClick={() => setFilter('today')}
        >
          📅 Today ({stats.today})
        </button>
        <button
          className={`filter-tab ${filter === 'pending' ? 'active' : ''}`}
          onClick={() => setFilter('pending')}
        >
          ⏳ Pending ({stats.pending})
        </button>
        <button
          className={`filter-tab ${filter === 'upcoming' ? 'active' : ''}`}
          onClick={() => setFilter('upcoming')}
        >
          🔜 Upcoming ({stats.upcoming})
        </button>
        <button
          className={`filter-tab ${filter === 'accepted' ? 'active' : ''}`}
          onClick={() => setFilter('accepted')}
        >
          ✅ Accepted ({stats.accepted})
        </button>
        <button
          className={`filter-tab ${filter === 'completed' ? 'active' : ''}`}
          onClick={() => setFilter('completed')}
        >
          ✓ Completed
        </button>
      </div>

      {/* Appointments Section */}
      <div className="appointments-section">
        <div className="section-header">
          <h3>Appointments</h3>
        </div>
        
        {sortedAppointments.length === 0 ? (
          <div className="no-appointments">
            <p>No appointments found for this filter.</p>
          </div>
        ) : (
          <div className="appointments-grid">
            {sortedAppointments.map((apt) => {
              const patient = getPatientDetails(apt.patientId);
              const isPending = apt.status === 'Pending';
              const isAccepted = apt.status === 'Accepted';
              const aptDate = new Date(apt.date);
              const isPast = aptDate < today;
              const notes = getNotesByAppointment(apt.id);

              return (
                <div 
                  key={apt.id} 
                  className={`appointment-card status-${apt.status.toLowerCase()}`}
                >
                  <div className="appointment-header-card">
                    <div className="patient-info">
                      <div className="patient-avatar">{patient.name.charAt(0)}</div>
                      <div>
                        <h4>{patient.name}</h4>
                        <p className="patient-meta">
                          {patient.age !== 'N/A' ? `${patient.age} years` : 'Age not provided'}
                        </p>
                      </div>
                    </div>
                    <span className={`status-badge ${apt.status.toLowerCase()}`}>
                      {apt.status}
                    </span>
                  </div>

                  <div className="appointment-details">
                    <div className="detail-row">
                      <span className="detail-icon">📅</span>
                      <span>{formatDate(apt.date)}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-icon">⏰</span>
                      <span>{apt.timeSlot}</span>
                    </div>
                    {patient.contact !== 'N/A' && (
                      <div className="detail-row">
                        <span className="detail-icon">📞</span>
                        <span>{patient.contact}</span>
                      </div>
                    )}
                    {notes && (
                      <div className="detail-row notes-indicator">
                        <span className="detail-icon">📝</span>
                        <span>Notes available</span>
                      </div>
                    )}
                  </div>

                  <div className="appointment-actions">
                    {isPending && (
                      <>
                        <button
                          className="btn-success"
                          onClick={() => handleAccept(apt.id)}
                        >
                          ✓ Accept
                        </button>
                        <button
                          className="btn-danger"
                          onClick={() => handleReject(apt.id)}
                        >
                          ✗ Reject
                        </button>
                      </>
                    )}
                    {(isAccepted || isPast) && (
                      <button
                        className="btn-secondary"
                        onClick={() => openNotesModal(apt)}
                      >
                        📝 {notes ? 'View/Edit Notes' : 'Add Notes'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Schedule Management Modal */}
      {scheduleModal && (
        <div className="modal-overlay" onClick={closeScheduleModal}>
          <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>⏰ Manage Your Schedule</h3>
              <button className="modal-close" onClick={closeScheduleModal}>✕</button>
            </div>
            
            <div className="modal-body">
              <div className="schedule-section">
                <h4>Current Time Slots</h4>
                {timeSlots.length === 0 ? (
                  <p className="no-slots">No time slots configured yet.</p>
                ) : (
                  <div className="slots-list">
                    {timeSlots.map((slot, index) => (
                      <div key={index} className="slot-item">
                        <span className="slot-time">⏰ {slot}</span>
                        <button
                          className="btn-icon-danger"
                          onClick={() => handleRemoveSlot(slot)}
                          title="Remove slot"
                        >
                          🗑️
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="schedule-section">
                <h4>Add New Time Slot</h4>
                <div className="add-slot-form">
                  <input
                    type="text"
                    value={newSlot}
                    onChange={(e) => setNewSlot(e.target.value)}
                    placeholder="e.g., 09:00 AM"
                    className="form-input"
                  />
                  <button
                    className="btn-primary"
                    onClick={handleAddSlot}
                  >
                    ➕ Add Slot
                  </button>
                </div>
                <small className="helper-text">
                  Enter time in format like "09:00 AM" or "02:30 PM"
                </small>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-secondary" onClick={closeScheduleModal}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notes Modal */}
      {notesModal && (
        <div className="modal-overlay" onClick={closeNotesModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>📝 Patient Notes</h3>
              <button className="modal-close" onClick={closeNotesModal}>✕</button>
            </div>
            
            <div className="modal-body">
              <div className="appointment-summary">
                <h4>Appointment Details:</h4>
                <p><strong>Patient:</strong> {getPatientDetails(notesModal.patientId).name}</p>
                <p><strong>Date:</strong> {formatDate(notesModal.date)}</p>
                <p><strong>Time:</strong> {notesModal.timeSlot}</p>
              </div>

              <div className="form-group">
                <label>Medical Notes</label>
                <textarea
                  value={notesText}
                  onChange={(e) => setNotesText(e.target.value)}
                  placeholder="Enter medical notes, observations, prescriptions, etc."
                  className="form-textarea"
                  rows={8}
                />
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-secondary" onClick={closeNotesModal}>
                Cancel
              </button>
              <button className="btn-primary" onClick={handleSaveNotes}>
                💾 Save Notes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorDashboard;
