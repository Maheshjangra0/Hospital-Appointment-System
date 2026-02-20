/**
 * localStorage Utility Functions
 * Handles all data persistence operations for the Hospital Appointment System
 */

// Storage Keys
const STORAGE_KEYS = {
  DOCTORS: 'hospital_doctors',
  APPOINTMENTS: 'hospital_appointments',
  PATIENTS: 'hospital_patients',
  COUNTER: 'hospital_counter',
  SLOT_LOCKS: 'hospital_slot_locks',
  NOTIFICATIONS: 'hospital_notifications',
  PATIENT_NOTES: 'hospital_patient_notes'
};

// ==================== DOCTORS ====================

/**
 * Get all doctors from localStorage
 * @returns {Array} Array of doctor objects
 */
export const getDoctors = () => {
  try {
    const doctors = localStorage.getItem(STORAGE_KEYS.DOCTORS);
    return doctors ? JSON.parse(doctors) : [];
  } catch (error) {
    console.error('Error getting doctors:', error);
    return [];
  }
};

/**
 * Get only doctors who have been registered by admin (have login credentials)
 * @returns {Array} Array of registered doctor objects
 */
export const getRegisteredDoctors = () => {
  try {
    const allDoctors = getDoctors();
    
    // Get doctor credentials from auth system
    const credentialsData = localStorage.getItem('hospital_doctor_credentials');
    const credentials = credentialsData ? JSON.parse(credentialsData) : [];
    
    // Create a set of registered emails for quick lookup
    const registeredEmails = new Set(credentials.map(cred => cred.email.toLowerCase()));
    
    // Filter doctors to only include those with credentials
    return allDoctors.filter(doctor => 
      doctor.email && registeredEmails.has(doctor.email.toLowerCase())
    );
  } catch (error) {
    console.error('Error getting registered doctors:', error);
    return [];
  }
};

/**
 * Save a new doctor
 * @param {Object} doctor - Doctor object {name, specialization, timeSlots}
 * @returns {Object} Saved doctor with id
 */
export const saveDoctor = (doctor) => {
  try {
    const doctors = getDoctors();
    const newDoctor = {
      id: generateId(),
      ...doctor,
      timeSlots: doctor.timeSlots || [],
      createdAt: new Date().toISOString()
    };
    doctors.push(newDoctor);
    localStorage.setItem(STORAGE_KEYS.DOCTORS, JSON.stringify(doctors));
    return newDoctor;
  } catch (error) {
    console.error('Error saving doctor:', error);
    throw error;
  }
};

/**
 * Update doctor information
 * @param {string} doctorId - Doctor ID
 * @param {Object} updates - Updated doctor data
 * @returns {Object} Updated doctor
 */
export const updateDoctor = (doctorId, updates) => {
  try {
    const doctors = getDoctors();
    const index = doctors.findIndex(doc => doc.id === doctorId);
    if (index !== -1) {
      doctors[index] = { ...doctors[index], ...updates };
      localStorage.setItem(STORAGE_KEYS.DOCTORS, JSON.stringify(doctors));
      return doctors[index];
    }
    throw new Error('Doctor not found');
  } catch (error) {
    console.error('Error updating doctor:', error);
    throw error;
  }
};

/**
 * Delete a doctor
 * @param {string} doctorId - Doctor ID
 */
export const deleteDoctor = (doctorId) => {
  try {
    const doctors = getDoctors();
    const filtered = doctors.filter(doc => doc.id !== doctorId);
    localStorage.setItem(STORAGE_KEYS.DOCTORS, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error deleting doctor:', error);
    throw error;
  }
};

// ==================== APPOINTMENTS ====================

/**
 * Get all appointments from localStorage
 * @returns {Array} Array of appointment objects
 */
export const getAppointments = () => {
  try {
    const appointments = localStorage.getItem(STORAGE_KEYS.APPOINTMENTS);
    return appointments ? JSON.parse(appointments) : [];
  } catch (error) {
    console.error('Error getting appointments:', error);
    return [];
  }
};

/**
 * Save a new appointment
 * @param {Object} appointment - Appointment object
 * @returns {Object} Saved appointment with id
 */
export const saveAppointment = (appointment) => {
  try {
    const appointments = getAppointments();
    const newAppointment = {
      id: generateId(),
      ...appointment,
      status: 'Pending',
      createdAt: new Date().toISOString()
    };
    appointments.push(newAppointment);
    localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(appointments));
    return newAppointment;
  } catch (error) {
    console.error('Error saving appointment:', error);
    throw error;
  }
};

/**
 * Check if a time slot is already booked
 * @param {string} doctorId - Doctor ID
 * @param {string} date - Appointment date
 * @param {string} timeSlot - Time slot
 * @param {string} userId - Current user ID (optional, to exclude their own lock)
 * @returns {boolean} True if slot is booked or locked
 */
export const isSlotBooked = (doctorId, date, timeSlot, userId = null) => {
  try {
    // Check for existing appointments
    const appointments = getAppointments();
    const isBooked = appointments.some(
      apt => 
        apt.doctorId === doctorId && 
        apt.date === date && 
        apt.timeSlot === timeSlot && 
        (apt.status === 'Pending' || apt.status === 'Accepted')
    );
    
    if (isBooked) return true;
    
    // Check for locks
    const lockStatus = isSlotLocked(doctorId, date, timeSlot, userId);
    return lockStatus.isLocked;
  } catch (error) {
    console.error('Error checking slot:', error);
    return false;
  }
};

/**
 * Cancel an appointment
 * @param {string} appointmentId - Appointment ID
 * @returns {Object} Updated appointment
 */
export const cancelAppointment = (appointmentId) => {
  try {
    const appointments = getAppointments();
    const index = appointments.findIndex(apt => apt.id === appointmentId);
    if (index !== -1) {
      appointments[index].status = 'Cancelled';
      appointments[index].cancelledAt = new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(appointments));
      return appointments[index];
    }
    throw new Error('Appointment not found');
  } catch (error) {
    console.error('Error cancelling appointment:', error);
    throw error;
  }
};

/**
 * Accept an appointment (Doctor only)
 * @param {string} appointmentId - Appointment ID
 * @returns {Object} Updated appointment
 */
export const acceptAppointment = (appointmentId) => {
  try {
    const appointments = getAppointments();
    const index = appointments.findIndex(apt => apt.id === appointmentId);
    if (index !== -1) {
      appointments[index].status = 'Accepted';
      appointments[index].acceptedAt = new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(appointments));
      return appointments[index];
    }
    throw new Error('Appointment not found');
  } catch (error) {
    console.error('Error accepting appointment:', error);
    throw error;
  }
};

/**
 * Reject an appointment (Doctor only)
 * @param {string} appointmentId - Appointment ID
 * @returns {Object} Updated appointment
 */
export const rejectAppointment = (appointmentId) => {
  try {
    const appointments = getAppointments();
    const index = appointments.findIndex(apt => apt.id === appointmentId);
    if (index !== -1) {
      appointments[index].status = 'Rejected';
      appointments[index].rejectedAt = new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(appointments));
      return appointments[index];
    }
    throw new Error('Appointment not found');
  } catch (error) {
    console.error('Error rejecting appointment:', error);
    throw error;
  }
};

/**
 * Update/Reschedule an appointment
 * @param {string} appointmentId - Appointment ID
 * @param {Object} updates - Fields to update (date, timeSlot, etc.)
 * @returns {Object} Updated appointment
 */
export const updateAppointment = (appointmentId, updates) => {
  try {
    const appointments = getAppointments();
    const index = appointments.findIndex(apt => apt.id === appointmentId);
    if (index !== -1) {
      // Check if the new slot is available (if date/time is being changed)
      if (updates.date || updates.timeSlot) {
        const appointment = appointments[index];
        const newDate = updates.date || appointment.date;
        const newTimeSlot = updates.timeSlot || appointment.timeSlot;
        
        // Check if new slot is already booked (excluding current appointment)
        const isBooked = appointments.some(
          apt => 
            apt.id !== appointmentId &&
            apt.doctorId === appointment.doctorId &&
            apt.date === newDate &&
            apt.timeSlot === newTimeSlot &&
            (apt.status === 'Pending' || apt.status === 'Accepted')
        );
        
        if (isBooked) {
          throw new Error('This slot is already booked');
        }
      }
      
      appointments[index] = {
        ...appointments[index],
        ...updates,
        updatedAt: new Date().toISOString()
      };
      
      localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(appointments));
      return appointments[index];
    }
    throw new Error('Appointment not found');
  } catch (error) {
    console.error('Error updating appointment:', error);
    throw error;
  }
};

/**
 * Get appointments for a specific patient
 * @param {string} patientId - Patient ID
 * @returns {Array} Array of appointments
 */
export const getAppointmentsByPatient = (patientId) => {
  try {
    const appointments = getAppointments();
    return appointments.filter(apt => apt.patientId === patientId);
  } catch (error) {
    console.error('Error getting patient appointments:', error);
    return [];
  }
};

/**
 * Get appointments for a specific doctor
 * @param {string} doctorId - Doctor ID
 * @returns {Array} Array of appointments
 */
export const getAppointmentsByDoctor = (doctorId) => {
  try {
    const appointments = getAppointments();
    return appointments.filter(apt => apt.doctorId === doctorId);
  } catch (error) {
    console.error('Error getting doctor appointments:', error);
    return [];
  }
};

// ==================== PATIENTS ====================

/**
 * Get all patients from localStorage
 * @returns {Array} Array of patient objects
 */
export const getPatients = () => {
  try {
    const patients = localStorage.getItem(STORAGE_KEYS.PATIENTS);
    return patients ? JSON.parse(patients) : [];
  } catch (error) {
    console.error('Error getting patients:', error);
    return [];
  }
};

/**
 * Save a new patient
 * @param {Object} patient - Patient object {name, age, contact}
 * @returns {Object} Saved patient with id
 */
export const savePatient = (patient) => {
  try {
    const patients = getPatients();
    const newPatient = {
      id: generateId(),
      ...patient,
      createdAt: new Date().toISOString()
    };
    patients.push(newPatient);
    localStorage.setItem(STORAGE_KEYS.PATIENTS, JSON.stringify(patients));
    return newPatient;
  } catch (error) {
    console.error('Error saving patient:', error);
    throw error;
  }
};

/**
 * Find patient by name and contact (for returning patients)
 * @param {string} name - Patient name
 * @param {string} contact - Patient contact
 * @returns {Object|null} Patient object or null
 */
export const findPatient = (name, contact) => {
  try {
    const patients = getPatients();
    return patients.find(
      p => p.name.toLowerCase() === name.toLowerCase() && p.contact === contact
    ) || null;
  } catch (error) {
    console.error('Error finding patient:', error);
    return null;
  }
};

// ==================== UTILITY FUNCTIONS ====================

/**
 * Generate unique ID
 * @returns {string} Unique ID
 */
const generateId = () => {
  try {
    let counter = parseInt(localStorage.getItem(STORAGE_KEYS.COUNTER) || '0');
    counter++;
    localStorage.setItem(STORAGE_KEYS.COUNTER, counter.toString());
    return `${Date.now()}_${counter}`;
  } catch (error) {
    console.error('Error generating ID:', error);
    return `${Date.now()}_${Math.random()}`;
  }
};

/**
 * Clear all data (useful for testing/reset)
 */
export const clearAllData = () => {
  try {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  } catch (error) {
    console.error('Error clearing data:', error);
  }
};

/**
 * Clear all patient records: profiles, credentials, appointments, notifications, notes
 */
export const clearPatientRecords = () => {
  try {
    localStorage.removeItem(STORAGE_KEYS.PATIENTS);
    localStorage.removeItem(STORAGE_KEYS.APPOINTMENTS);
    localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
    localStorage.removeItem(STORAGE_KEYS.PATIENT_NOTES);
    localStorage.removeItem('hospital_patient_credentials');
  } catch (error) {
    console.error('Error clearing patient records:', error);
    throw error;
  }
};

/**
 * Initialize with sample data (for first-time users)
 */
export const initializeSampleData = () => {
  try {
    const doctors = getDoctors();
    if (doctors.length === 0) {
      // Add sample doctors
      const sampleDoctors = [
        {
          name: 'Dr. Sarah Johnson',
          specialization: 'Cardiology',
          timeSlots: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM']
        },
        {
          name: 'Dr. Michael Chen',
          specialization: 'Pediatrics',
          timeSlots: ['09:00 AM', '10:30 AM', '11:30 AM', '02:00 PM', '03:30 PM']
        },
        {
          name: 'Dr. Emily Roberts',
          specialization: 'Dermatology',
          timeSlots: ['10:00 AM', '11:00 AM', '01:00 PM', '02:00 PM', '04:00 PM']
        },
        {
          name: 'Dr. James Wilson',
          specialization: 'Orthopedics',
          timeSlots: ['09:00 AM', '10:00 AM', '02:00 PM', '03:00 PM', '04:00 PM']
        }
      ];
      
      sampleDoctors.forEach(doctor => saveDoctor(doctor));
    }
  } catch (error) {
    console.error('Error initializing sample data:', error);
  }
};

// ==================== TIME SLOT LOCKING ====================

/**
 * Lock a time slot temporarily (5 minutes) to prevent double booking
 * @param {string} doctorId - Doctor ID
 * @param {string} date - Appointment date
 * @param {string} timeSlot - Time slot
 * @param {string} userId - User who is locking the slot
 * @returns {boolean} True if lock successful
 */
export const lockTimeSlot = (doctorId, date, timeSlot, userId) => {
  try {
    const locks = getSlotLocks();
    const lockKey = `${doctorId}_${date}_${timeSlot}`;
    const now = Date.now();
    const lockDuration = 5 * 60 * 1000; // 5 minutes
    
    // Check if slot is already locked by someone else
    const existingLock = locks[lockKey];
    if (existingLock && existingLock.userId !== userId) {
      // Check if lock is still valid
      if (now < existingLock.expiresAt) {
        return false; // Slot is locked by someone else
      }
    }
    
    // Create or update lock
    locks[lockKey] = {
      userId,
      lockedAt: now,
      expiresAt: now + lockDuration
    };
    
    localStorage.setItem(STORAGE_KEYS.SLOT_LOCKS, JSON.stringify(locks));
    return true;
  } catch (error) {
    console.error('Error locking slot:', error);
    return false;
  }
};

/**
 * Release a time slot lock
 * @param {string} doctorId - Doctor ID
 * @param {string} date - Appointment date
 * @param {string} timeSlot - Time slot
 * @param {string} userId - User who locked the slot
 */
export const releaseTimeSlot = (doctorId, date, timeSlot, userId) => {
  try {
    const locks = getSlotLocks();
    const lockKey = `${doctorId}_${date}_${timeSlot}`;
    const lock = locks[lockKey];
    
    // Only release if locked by this user
    if (lock && lock.userId === userId) {
      delete locks[lockKey];
      localStorage.setItem(STORAGE_KEYS.SLOT_LOCKS, JSON.stringify(locks));
    }
  } catch (error) {
    console.error('Error releasing slot:', error);
  }
};

/**
 * Check if a time slot is locked
 * @param {string} doctorId - Doctor ID
 * @param {string} date - Appointment date
 * @param {string} timeSlot - Time slot
 * @param {string} userId - Current user ID (optional)
 * @returns {Object} { isLocked, lockedBy, timeRemaining }
 */
export const isSlotLocked = (doctorId, date, timeSlot, userId = null) => {
  try {
    const locks = getSlotLocks();
    const lockKey = `${doctorId}_${date}_${timeSlot}`;
    const lock = locks[lockKey];
    const now = Date.now();
    
    if (!lock) {
      return { isLocked: false, lockedBy: null, timeRemaining: 0 };
    }
    
    // Check if lock has expired
    if (now >= lock.expiresAt) {
      // Clean up expired lock
      delete locks[lockKey];
      localStorage.setItem(STORAGE_KEYS.SLOT_LOCKS, JSON.stringify(locks));
      return { isLocked: false, lockedBy: null, timeRemaining: 0 };
    }
    
    // If locked by this user, consider it available for them
    if (userId && lock.userId === userId) {
      return { isLocked: false, lockedBy: userId, timeRemaining: lock.expiresAt - now };
    }
    
    return { 
      isLocked: true, 
      lockedBy: lock.userId, 
      timeRemaining: lock.expiresAt - now 
    };
  } catch (error) {
    console.error('Error checking slot lock:', error);
    return { isLocked: false, lockedBy: null, timeRemaining: 0 };
  }
};

/**
 * Get all slot locks
 * @returns {Object} Slot locks object
 */
const getSlotLocks = () => {
  try {
    const locks = localStorage.getItem(STORAGE_KEYS.SLOT_LOCKS);
    return locks ? JSON.parse(locks) : {};
  } catch (error) {
    console.error('Error getting slot locks:', error);
    return {};
  }
};

/**
 * Clean up expired locks (call periodically)
 */
export const cleanupExpiredLocks = () => {
  try {
    const locks = getSlotLocks();
    const now = Date.now();
    let cleaned = false;
    
    Object.keys(locks).forEach(key => {
      if (now >= locks[key].expiresAt) {
        delete locks[key];
        cleaned = true;
      }
    });
    
    if (cleaned) {
      localStorage.setItem(STORAGE_KEYS.SLOT_LOCKS, JSON.stringify(locks));
    }
  } catch (error) {
    console.error('Error cleaning up locks:', error);
  }
};

// ==================== NOTIFICATIONS ====================

/**
 * Create a notification
 * @param {string} userId - User ID to notify
 * @param {string} type - Notification type (appointment, reminder, status_change)
 * @param {string} title - Notification title
 * @param {string} message - Notification message
 * @param {Object} data - Additional data
 * @returns {Object} Created notification
 */
export const createNotification = (userId, type, title, message, data = {}) => {
  try {
    const notifications = getNotifications();
    const newNotification = {
      id: generateId(),
      userId,
      type,
      title,
      message,
      data,
      isRead: false,
      createdAt: new Date().toISOString()
    };
    
    notifications.push(newNotification);
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
    return newNotification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

/**
 * Get notifications for a user
 * @param {string} userId - User ID
 * @param {boolean} unreadOnly - Only get unread notifications
 * @returns {Array} Array of notifications
 */
export const getNotificationsByUser = (userId, unreadOnly = false) => {
  try {
    const notifications = getNotifications();
    const userNotifications = notifications.filter(n => n.userId === userId);
    
    if (unreadOnly) {
      return userNotifications.filter(n => !n.isRead);
    }
    
    return userNotifications.sort((a, b) => 
      new Date(b.createdAt) - new Date(a.createdAt)
    );
  } catch (error) {
    console.error('Error getting user notifications:', error);
    return [];
  }
};

/**
 * Mark notification as read
 * @param {string} notificationId - Notification ID
 */
export const markNotificationAsRead = (notificationId) => {
  try {
    const notifications = getNotifications();
    const index = notifications.findIndex(n => n.id === notificationId);
    
    if (index !== -1) {
      notifications[index].isRead = true;
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
    }
  } catch (error) {
    console.error('Error marking notification as read:', error);
  }
};

/**
 * Mark all user notifications as read
 * @param {string} userId - User ID
 */
export const markAllNotificationsAsRead = (userId) => {
  try {
    const notifications = getNotifications();
    let updated = false;
    
    notifications.forEach(notification => {
      if (notification.userId === userId && !notification.isRead) {
        notification.isRead = true;
        updated = true;
      }
    });
    
    if (updated) {
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
    }
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
  }
};

/**
 * Delete a notification
 * @param {string} notificationId - Notification ID
 */
export const deleteNotification = (notificationId) => {
  try {
    const notifications = getNotifications();
    const filtered = notifications.filter(n => n.id !== notificationId);
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error deleting notification:', error);
  }
};

/**
 * Get all notifications
 * @returns {Array} Array of notifications
 */
const getNotifications = () => {
  try {
    const notifications = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    return notifications ? JSON.parse(notifications) : [];
  } catch (error) {
    console.error('Error getting notifications:', error);
    return [];
  }
};

// ==================== PATIENT NOTES (Doctor Use) ====================

/**
 * Save patient notes for an appointment
 * @param {string} appointmentId - Appointment ID
 * @param {string} patientId - Patient ID
 * @param {string} doctorId - Doctor ID
 * @param {string} notes - Medical notes
 * @returns {Object} Saved notes
 */
export const savePatientNotes = (appointmentId, patientId, doctorId, notes) => {
  try {
    const allNotes = getPatientNotes();
    const existingIndex = allNotes.findIndex(n => n.appointmentId === appointmentId);
    
    if (existingIndex !== -1) {
      // Update existing note
      allNotes[existingIndex] = {
        ...allNotes[existingIndex],
        notes,
        updatedAt: new Date().toISOString()
      };
      localStorage.setItem(STORAGE_KEYS.PATIENT_NOTES, JSON.stringify(allNotes));
      return allNotes[existingIndex];
    } else {
      // Insert new note
      const noteRecord = {
        id: generateId(),
        appointmentId,
        patientId,
        doctorId,
        notes,
        createdAt: new Date().toISOString()
      };
      allNotes.push(noteRecord);
      localStorage.setItem(STORAGE_KEYS.PATIENT_NOTES, JSON.stringify(allNotes));
      return noteRecord;
    }
  } catch (error) {
    console.error('Error saving patient notes:', error);
    throw error;
  }
};

/**
 * Get patient notes by appointment
 * @param {string} appointmentId - Appointment ID
 * @returns {Object|null} Notes object or null
 */
export const getNotesByAppointment = (appointmentId) => {
  try {
    const allNotes = getPatientNotes();
    return allNotes.find(n => n.appointmentId === appointmentId) || null;
  } catch (error) {
    console.error('Error getting notes by appointment:', error);
    return null;
  }
};

/**
 * Get all notes for a patient
 * @param {string} patientId - Patient ID
 * @returns {Array} Array of notes
 */
export const getNotesByPatient = (patientId) => {
  try {
    const allNotes = getPatientNotes();
    return allNotes.filter(n => n.patientId === patientId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } catch (error) {
    console.error('Error getting notes by patient:', error);
    return [];
  }
};

/**
 * Get all patient notes
 * @returns {Array} Array of notes
 */
const getPatientNotes = () => {
  try {
    const notes = localStorage.getItem(STORAGE_KEYS.PATIENT_NOTES);
    return notes ? JSON.parse(notes) : [];
  } catch (error) {
    console.error('Error getting patient notes:', error);
    return [];
  }
};
