import React, { useState, useEffect } from 'react';
import {
  getAppointments,
  getRegisteredDoctors,
  cancelAppointment,
  updateAppointment,
  isSlotBooked,
  getNotificationsByUser,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification
} from '../../utils/localStorage';

/**
 * PatientDashboard Component
 * Comprehensive dashboard for patients with appointments, reschedule, notifications
 * @param {Object} currentUser - Currently logged in patient
 */
const PatientDashboard = ({ currentUser }) => {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('upcoming'); // upcoming, pending, completed, cancelled
  const [message, setMessage] = useState({ text: '', type: '' });
  const [rescheduleModal, setRescheduleModal] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({ date: '', timeSlot: '' });
  const [availableSlots, setAvailableSlots] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, [currentUser]);

  const loadData = () => {
    if (!currentUser || currentUser.role !== 'patient') return;

    const allAppointments = getAppointments();
    const allDoctors = getRegisteredDoctors();
    
    setDoctors(allDoctors);
    
    // Filter appointments for current patient
    const patientAppointments = allAppointments.filter(
      apt => apt.patientId === currentUser.id
    );
    
    setAppointments(patientAppointments);
    
    // Load notifications
    const userNotifications = getNotificationsByUser(currentUser.id);
    setNotifications(userNotifications);
  };

  // Get doctor info by ID
  const getDoctorInfo = (doctorId) => {
    const doctor = doctors.find(d => d.id === doctorId);
    return doctor || { name: 'Unknown Doctor', specialization: 'N/A' };
  };

  // Filter appointments based on selected filter
  const getFilteredAppointments = () => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    switch (filter) {
      case 'upcoming':
        return appointments.filter(apt => {
          const aptDate = new Date(apt.date);
          return aptDate >= now && (apt.status === 'Pending' || apt.status === 'Accepted');
        });
      case 'pending':
        return appointments.filter(apt => apt.status === 'Pending');
      case 'completed':
        return appointments.filter(apt => {
          const aptDate = new Date(apt.date);
          return aptDate < now && apt.status === 'Accepted';
        });
      case 'cancelled':
        return appointments.filter(apt => 
          apt.status === 'Cancelled' || apt.status === 'Rejected'
        );
      default:
        return appointments;
    }
  };

  // Handle appointment cancellation
  const handleCancel = (appointmentId) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this appointment?'
    );

    if (confirmed) {
      try {
        cancelAppointment(appointmentId);
        setMessage({ 
          text: '✅ Appointment cancelled successfully', 
          type: 'success' 
        });
        loadData();
      } catch (error) {
        setMessage({ text: 'Error cancelling appointment', type: 'error' });
      }
    }
  };

  // Open reschedule modal
  const openRescheduleModal = (appointment) => {
    setRescheduleModal(appointment);
    setRescheduleForm({ date: appointment.date, timeSlot: appointment.timeSlot });
    
    // Load available slots for current date
    const doctor = doctors.find(d => d.id === appointment.doctorId);
    if (doctor && doctor.timeSlots) {
      const available = doctor.timeSlots.filter(
        slot => !isSlotBooked(appointment.doctorId, appointment.date, slot, currentUser?.id) || 
                slot === appointment.timeSlot
      );
      setAvailableSlots(available);
    }
  };

  // Close reschedule modal
  const closeRescheduleModal = () => {
    setRescheduleModal(null);
    setRescheduleForm({ date: '', timeSlot: '' });
    setAvailableSlots([]);
  };

  // Handle reschedule date change
  const handleRescheduleDateChange = (newDate) => {
    setRescheduleForm({ ...rescheduleForm, date: newDate, timeSlot: '' });
    
    // Load available slots for new date
    if (rescheduleModal) {
      const doctor = doctors.find(d => d.id === rescheduleModal.doctorId);
      if (doctor && doctor.timeSlots) {
        const available = doctor.timeSlots.filter(
          slot => !isSlotBooked(rescheduleModal.doctorId, newDate, slot, currentUser?.id)
        );
        setAvailableSlots(available);
      }
    }
  };

  // Handle reschedule submission
  const handleRescheduleSubmit = () => {
    if (!rescheduleForm.date || !rescheduleForm.timeSlot) {
      setMessage({ text: 'Please select date and time slot', type: 'error' });
      return;
    }

    try {
      updateAppointment(rescheduleModal.id, {
        date: rescheduleForm.date,
        timeSlot: rescheduleForm.timeSlot,
        status: 'Pending' // Reset to pending for doctor approval
      });
      
      setMessage({ 
        text: '✅ Appointment rescheduled successfully. Awaiting doctor approval.', 
        type: 'success' 
      });
      closeRescheduleModal();
      loadData();
    } catch (error) {
      setMessage({ text: error.message || 'Error rescheduling appointment', type: 'error' });
    }
  };

  // Handle notification actions
  const handleMarkAsRead = (notificationId) => {
    markNotificationAsRead(notificationId);
    loadData();
  };

  const handleMarkAllAsRead = () => {
    markAllNotificationsAsRead(currentUser.id);
    loadData();
  };

  const handleDeleteNotification = (notificationId) => {
    deleteNotification(notificationId);
    loadData();
  };

  // Calculate statistics
  const stats = {
    total: appointments.length,
    upcoming: appointments.filter(apt => {
      const aptDate = new Date(apt.date);
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      return aptDate >= now && (apt.status === 'Pending' || apt.status === 'Accepted');
    }).length,
    pending: appointments.filter(apt => apt.status === 'Pending').length,
    completed: appointments.filter(apt => {
      const aptDate = new Date(apt.date);
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      return aptDate < now && apt.status === 'Accepted';
    }).length,
    unreadNotifications: notifications.filter(n => !n.isRead).length
  };

  const filteredAppointments = getFilteredAppointments();
  const sortedAppointments = [...filteredAppointments].sort((a, b) => 
    new Date(b.date) - new Date(a.date)
  );

  // Get minimum date (today) for reschedule
  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  // Format date for display
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Get time ago string
  const getTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return formatDate(dateString);
  };

  if (!currentUser || currentUser.role !== 'patient') {
    return (
      <div className="patient-dashboard">
        <div className="warning-box">
          <h3>⚠️ Access Denied</h3>
          <p>You must be logged in as a patient to view this dashboard.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="patient-dashboard">
      <div className="dashboard-header">
        <div className="welcome-section">
          <h2>👋 Welcome back, {currentUser.name}!</h2>
          <p className="subtitle">Manage your appointments and health records</p>
        </div>
        <button 
          className="notification-btn"
          onClick={() => setShowNotifications(!showNotifications)}
        >
          🔔 Notifications
          {stats.unreadNotifications > 0 && (
            <span className="notification-badge">{stats.unreadNotifications}</span>
          )}
        </button>
      </div>

      {/* Notifications Panel */}
      {showNotifications && (
        <div className="notifications-panel">
          <div className="notifications-header">
            <h3>🔔 Notifications</h3>
            <div className="notification-actions">
              {stats.unreadNotifications > 0 && (
                <button 
                  className="btn-text"
                  onClick={handleMarkAllAsRead}
                >
                  Mark all as read
                </button>
              )}
              <button 
                className="btn-close"
                onClick={() => setShowNotifications(false)}
              >
                ✕
              </button>
            </div>
          </div>
          <div className="notifications-list">
            {notifications.length === 0 ? (
              <p className="no-notifications">No notifications yet</p>
            ) : (
              notifications.map(notification => (
                <div 
                  key={notification.id} 
                  className={`notification-item ${notification.isRead ? 'read' : 'unread'}`}
                >
                  <div className="notification-content">
                    <h4>{notification.title}</h4>
                    <p>{notification.message}</p>
                    <small>{getTimeAgo(notification.createdAt)}</small>
                  </div>
                  <div className="notification-actions-mini">
                    {!notification.isRead && (
                      <button 
                        className="btn-icon"
                        onClick={() => handleMarkAsRead(notification.id)}
                        title="Mark as read"
                      >
                        ✓
                      </button>
                    )}
                    <button 
                      className="btn-icon"
                      onClick={() => handleDeleteNotification(notification.id)}
                      title="Delete"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="stats-container">
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-info">
            <h3>{stats.total}</h3>
            <p>Total Appointments</p>
          </div>
        </div>
        <div className="stat-card highlight">
          <div className="stat-icon">📅</div>
          <div className="stat-info">
            <h3>{stats.upcoming}</h3>
            <p>Upcoming</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-info">
            <h3>{stats.pending}</h3>
            <p>Pending Approval</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <h3>{stats.completed}</h3>
            <p>Completed</p>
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
          className={`filter-tab ${filter === 'upcoming' ? 'active' : ''}`}
          onClick={() => setFilter('upcoming')}
        >
          📅 Upcoming ({stats.upcoming})
        </button>
        <button
          className={`filter-tab ${filter === 'pending' ? 'active' : ''}`}
          onClick={() => setFilter('pending')}
        >
          ⏳ Pending ({stats.pending})
        </button>
        <button
          className={`filter-tab ${filter === 'completed' ? 'active' : ''}`}
          onClick={() => setFilter('completed')}
        >
          ✅ Completed ({stats.completed})
        </button>
        <button
          className={`filter-tab ${filter === 'cancelled' ? 'active' : ''}`}
          onClick={() => setFilter('cancelled')}
        >
          ❌ Cancelled
        </button>
      </div>

      {/* Appointments List */}
      <div className="appointments-section">
        <h3>Your Appointments</h3>
        
        {sortedAppointments.length === 0 ? (
          <div className="no-appointments">
            <p>No appointments found for this filter.</p>
            <p className="hint">Book your first appointment to get started!</p>
          </div>
        ) : (
          <div className="appointments-grid">
            {sortedAppointments.map((appointment) => {
              const doctor = getDoctorInfo(appointment.doctorId);
              const aptDate = new Date(appointment.date);
              const isPast = aptDate < new Date();
              const canReschedule = appointment.status === 'Pending' || 
                                   (appointment.status === 'Accepted' && !isPast);
              const canCancel = appointment.status === 'Pending' || 
                               (appointment.status === 'Accepted' && !isPast);

              return (
                <div key={appointment.id} className={`appointment-card status-${appointment.status.toLowerCase()}`}>
                  <div className="appointment-header-card">
                    <div className="doctor-info">
                      <div className="doctor-avatar">{doctor.name.charAt(0)}</div>
                      <div>
                        <h4>{doctor.name}</h4>
                        <p className="specialization">{doctor.specialization}</p>
                      </div>
                    </div>
                    <span className={`status-badge ${appointment.status.toLowerCase()}`}>
                      {appointment.status}
                    </span>
                  </div>

                  <div className="appointment-details">
                    <div className="detail-row">
                      <span className="detail-icon">📅</span>
                      <span>{formatDate(appointment.date)}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-icon">⏰</span>
                      <span>{appointment.timeSlot}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-icon">📝</span>
                      <span className="detail-meta">
                        Booked {getTimeAgo(appointment.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="appointment-actions">
                    {canReschedule && (
                      <button
                        className="btn-secondary"
                        onClick={() => openRescheduleModal(appointment)}
                      >
                        🔄 Reschedule
                      </button>
                    )}
                    {canCancel && (
                      <button
                        className="btn-danger"
                        onClick={() => handleCancel(appointment.id)}
                      >
                        ❌ Cancel
                      </button>
                    )}
                    {isPast && appointment.status === 'Accepted' && (
                      <span className="completed-badge">✓ Completed</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Reschedule Modal */}
      {rescheduleModal && (
        <div className="modal-overlay" onClick={closeRescheduleModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>🔄 Reschedule Appointment</h3>
              <button className="modal-close" onClick={closeRescheduleModal}>✕</button>
            </div>
            
            <div className="modal-body">
              <div className="current-appointment">
                <h4>Current Appointment:</h4>
                <p><strong>Doctor:</strong> {getDoctorInfo(rescheduleModal.doctorId).name}</p>
                <p><strong>Date:</strong> {formatDate(rescheduleModal.date)}</p>
                <p><strong>Time:</strong> {rescheduleModal.timeSlot}</p>
              </div>

              <div className="form-group">
                <label>New Date *</label>
                <input
                  type="date"
                  value={rescheduleForm.date}
                  onChange={(e) => handleRescheduleDateChange(e.target.value)}
                  min={getMinDate()}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label>New Time Slot *</label>
                {rescheduleForm.date ? (
                  availableSlots.length > 0 ? (
                    <div className="time-slots-grid">
                      {availableSlots.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          className={`time-slot-btn ${rescheduleForm.timeSlot === slot ? 'selected' : ''}`}
                          onClick={() => setRescheduleForm({ ...rescheduleForm, timeSlot: slot })}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="no-slots">No available slots for this date</p>
                  )
                ) : (
                  <p className="info-text">Please select a date first</p>
                )}
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-secondary" onClick={closeRescheduleModal}>
                Cancel
              </button>
              <button 
                className="btn-primary" 
                onClick={handleRescheduleSubmit}
                disabled={!rescheduleForm.date || !rescheduleForm.timeSlot}
              >
                Confirm Reschedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientDashboard;
