/**
 * Authentication Utility Functions
 * Handles user authentication and session management
 */

const AUTH_KEYS = {
  CURRENT_USER: 'hospital_current_user',
  DOCTOR_CREDENTIALS: 'hospital_doctor_credentials',
  PATIENT_CREDENTIALS: 'hospital_patient_credentials',
  ADMIN_CREDENTIALS: 'hospital_admin_credentials'
};

// ==================== SESSION MANAGEMENT ====================

/**
 * Get currently logged in user
 * @returns {Object|null} Current user object or null
 */
export const getCurrentUser = () => {
  try {
    const user = localStorage.getItem(AUTH_KEYS.CURRENT_USER);
    return user ? JSON.parse(user) : null;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
};

/**
 * Set current logged in user
 * @param {Object} user - User object {id, name, email, role}
 */
export const setCurrentUser = (user) => {
  try {
    localStorage.setItem(AUTH_KEYS.CURRENT_USER, JSON.stringify(user));
  } catch (error) {
    console.error('Error setting current user:', error);
  }
};

/**
 * Logout current user
 */
export const logout = () => {
  try {
    localStorage.removeItem(AUTH_KEYS.CURRENT_USER);
  } catch (error) {
    console.error('Error logging out:', error);
  }
};

/**
 * Check if user is logged in
 * @returns {boolean} True if user is logged in
 */
export const isLoggedIn = () => {
  return getCurrentUser() !== null;
};

/**
 * Check if current user is a doctor
 * @returns {boolean} True if logged in user is a doctor
 */
export const isDoctor = () => {
  const user = getCurrentUser();
  return user && user.role === 'doctor';
};

/**
 * Check if current user is a patient
 * @returns {boolean} True if logged in user is a patient
 */
export const isPatient = () => {
  const user = getCurrentUser();
  return user && user.role === 'patient';
};

/**
 * Check if current user is an admin
 * @returns {boolean} True if logged in user is an admin
 */
export const isAdmin = () => {
  const user = getCurrentUser();
  return user && user.role === 'admin';
};

// ==================== DOCTOR AUTHENTICATION ====================

/**
 * Get all doctor credentials
 * @returns {Array} Array of doctor credentials
 */
const getDoctorCredentials = () => {
  try {
    const creds = localStorage.getItem(AUTH_KEYS.DOCTOR_CREDENTIALS);
    return creds ? JSON.parse(creds) : [];
  } catch (error) {
    console.error('Error getting doctor credentials:', error);
    return [];
  }
};

/**
 * Export getDoctorCredentials for public use
 */
export const getDoctorCredentialsList = getDoctorCredentials;

/**
 * Save doctor credentials
 * @param {Array} credentials - Array of credentials
 */
const saveDoctorCredentials = (credentials) => {
  try {
    localStorage.setItem(AUTH_KEYS.DOCTOR_CREDENTIALS, JSON.stringify(credentials));
  } catch (error) {
    console.error('Error saving doctor credentials:', error);
  }
};

/**
 * Register a new doctor by admin (ADMIN ONLY)
 * @param {string} name - Doctor name
 * @param {string} email - Doctor email
 * @param {string} password - Doctor password
 * @param {string} specialization - Doctor specialization
 * @returns {Object} Success/error object
 */
export const registerDoctorByAdmin = (name, email, password, specialization) => {
  try {
    const credentials = getDoctorCredentials();
    
    // Check if email already exists
    if (credentials.some(cred => cred.email === email)) {
      return { success: false, message: 'Email already registered. Please use a different email.' };
    }

    const newDoctor = {
      id: `doctor_${Date.now()}`,
      name,
      email,
      password, // In production, this should be hashed!
      specialization,
      role: 'doctor',
      createdAt: new Date().toISOString()
    };

    credentials.push(newDoctor);
    saveDoctorCredentials(credentials);

    return { success: true, message: 'Doctor registered successfully by admin' };
  } catch (error) {
    console.error('Error registering doctor by admin:', error);
    return { success: false, message: 'Registration failed' };
  }
};

/**
 * Register a new doctor account (DEPRECATED - Self-registration disabled)
 * Doctors must be registered by admin
 * @deprecated Use registerDoctorByAdmin instead
 */
export const registerDoctor = (name, email, password, specialization) => {
  return { 
    success: false, 
    message: 'Self-registration is disabled. Please contact the administrator to register your account.' 
  };
};

/**
 * Login as doctor
 * @param {string} email - Doctor email
 * @param {string} password - Doctor password
 * @returns {Object} Success/error object with user data
 */
export const loginDoctor = (email, password) => {
  try {
    const credentials = getDoctorCredentials();
    const doctor = credentials.find(
      cred => cred.email === email && cred.password === password
    );

    if (doctor) {
      const user = {
        id: doctor.id,
        name: doctor.name,
        email: doctor.email,
        specialization: doctor.specialization,
        role: 'doctor'
      };
      setCurrentUser(user);
      return { success: true, message: 'Login successful', user };
    }

    return { success: false, message: 'Invalid email or password' };
  } catch (error) {
    console.error('Error logging in doctor:', error);
    return { success: false, message: 'Login failed' };
  }
};

// ==================== PATIENT AUTHENTICATION ====================

/**
 * Get all patient credentials
 * @returns {Array} Array of patient credentials
 */
const getPatientCredentials = () => {
  try {
    const creds = localStorage.getItem(AUTH_KEYS.PATIENT_CREDENTIALS);
    return creds ? JSON.parse(creds) : [];
  } catch (error) {
    console.error('Error getting patient credentials:', error);
    return [];
  }
};

/**
 * Save patient credentials
 * @param {Array} credentials - Array of credentials
 */
const savePatientCredentials = (credentials) => {
  try {
    localStorage.setItem(AUTH_KEYS.PATIENT_CREDENTIALS, JSON.stringify(credentials));
  } catch (error) {
    console.error('Error saving patient credentials:', error);
  }
};

/**
 * Register a new patient account
 * @param {string} name - Patient name
 * @param {string} email - Patient email
 * @param {string} password - Patient password
 * @param {number} age - Patient age
 * @param {string} contact - Patient contact
 * @returns {Object} Success/error object
 */
export const registerPatient = (name, email, password, age, contact) => {
  try {
    const credentials = getPatientCredentials();
    
    // Check if email already exists
    if (credentials.some(cred => cred.email === email)) {
      return { success: false, message: 'Email already registered' };
    }

    const newPatient = {
      id: `patient_${Date.now()}`,
      name,
      email,
      password, // In production, this should be hashed!
      age,
      contact,
      role: 'patient',
      createdAt: new Date().toISOString()
    };

    credentials.push(newPatient);
    savePatientCredentials(credentials);

    return { success: true, message: 'Patient registered successfully' };
  } catch (error) {
    console.error('Error registering patient:', error);
    return { success: false, message: 'Registration failed' };
  }
};

/**
 * Login as patient
 * @param {string} email - Patient email
 * @param {string} password - Patient password
 * @returns {Object} Success/error object with user data
 */
export const loginPatient = (email, password) => {
  try {
    const credentials = getPatientCredentials();
    const patient = credentials.find(
      cred => cred.email === email && cred.password === password
    );

    if (patient) {
      const user = {
        id: patient.id,
        name: patient.name,
        email: patient.email,
        age: patient.age,
        contact: patient.contact,
        role: 'patient'
      };
      setCurrentUser(user);
      return { success: true, message: 'Login successful', user };
    }

    return { success: false, message: 'Invalid email or password' };
  } catch (error) {
    console.error('Error logging in patient:', error);
    return { success: false, message: 'Login failed' };
  }
};
// ==================== ADMIN AUTHENTICATION ====================

/**
 * Default admin credentials
 */
const DEFAULT_ADMIN = {
  username: 'admin',
  password: 'admin123',
  name: 'Administrator',
  role: 'admin'
};

/**
 * Get admin credentials from localStorage
 * @returns {Object} Admin credentials
 */
export const getAdminCredentials = () => {
  try {
    const creds = localStorage.getItem(AUTH_KEYS.ADMIN_CREDENTIALS);
    if (creds) {
      return JSON.parse(creds);
    }
    // Initialize with default credentials if not found
    saveAdminCredentials(DEFAULT_ADMIN);
    return DEFAULT_ADMIN;
  } catch (error) {
    console.error('Error getting admin credentials:', error);
    return DEFAULT_ADMIN;
  }
};

/**
 * Save admin credentials to localStorage
 * @param {Object} credentials - Admin credentials object
 */
export const saveAdminCredentials = (credentials) => {
  try {
    localStorage.setItem(AUTH_KEYS.ADMIN_CREDENTIALS, JSON.stringify(credentials));
  } catch (error) {
    console.error('Error saving admin credentials:', error);
  }
};

/**
 * Update admin credentials
 * @param {Object} updates - Object with username, password, and/or name
 * @returns {Object} Success/error object
 */
export const updateAdminCredentials = (updates) => {
  try {
    const currentCreds = getAdminCredentials();
    const updatedCreds = {
      ...currentCreds,
      ...updates,
      role: 'admin' // Ensure role stays admin
    };
    saveAdminCredentials(updatedCreds);
    
    // Update current user session if logged in
    const currentUser = getCurrentUser();
    if (currentUser && currentUser.role === 'admin') {
      const updatedUser = {
        id: 'admin_1',
        name: updatedCreds.name,
        username: updatedCreds.username,
        role: 'admin'
      };
      setCurrentUser(updatedUser);
    }
    
    return { success: true, message: 'Admin credentials updated successfully' };
  } catch (error) {
    console.error('Error updating admin credentials:', error);
    return { success: false, message: 'Failed to update credentials' };
  }
};

/**
 * Verify admin password
 * @param {string} password - Password to verify
 * @returns {boolean} True if password matches
 */
export const verifyAdminPassword = (password) => {
  try {
    const creds = getAdminCredentials();
    return creds.password === password;
  } catch (error) {
    console.error('Error verifying admin password:', error);
    return false;
  }
};

/**
 * Login as admin
 * @param {string} username - Admin username
 * @param {string} password - Admin password
 * @returns {Object} Success/error object with user data
 */
export const loginAdmin = (username, password) => {
  try {
    const adminCreds = getAdminCredentials();
    
    // Check against stored admin credentials
    if (username === adminCreds.username && password === adminCreds.password) {
      const user = {
        id: 'admin_1',
        name: adminCreds.name,
        username: adminCreds.username,
        role: 'admin'
      };
      setCurrentUser(user);
      return { success: true, message: 'Admin login successful', user };
    }

    return { success: false, message: 'Invalid admin credentials' };
  } catch (error) {
    console.error('Error logging in admin:', error);
    return { success: false, message: 'Login failed' };
  }
};
// ==================== INITIALIZATION ====================

/**
 * Initialize with sample credentials for testing
 */
export const initializeSampleCredentials = () => {
  try {
    const doctorCreds = getDoctorCredentials();
    if (doctorCreds.length === 0) {
      // Add sample doctor credentials
      saveDoctorCredentials([
        {
          id: 'doctor_1',
          name: 'Dr. Sarah Johnson',
          email: 'sarah.johnson@hospital.com',
          password: 'doctor123',
          specialization: 'Cardiology',
          role: 'doctor',
          createdAt: new Date().toISOString()
        },
        {
          id: 'doctor_2',
          name: 'Dr. Michael Chen',
          email: 'michael.chen@hospital.com',
          password: 'doctor123',
          specialization: 'Pediatrics',
          role: 'doctor',
          createdAt: new Date().toISOString()
        }
      ]);
    }

    const patientCreds = getPatientCredentials();
    if (patientCreds.length === 0) {
      savePatientCredentials([]);
    }
  } catch (error) {
    console.error('Error initializing sample credentials:', error);
  }
};
