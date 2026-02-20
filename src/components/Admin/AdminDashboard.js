import React, { useState, useEffect } from 'react';
import { getAppointments, getRegisteredDoctors, getPatients, clearPatientRecords } from '../../utils/localStorage';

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
 * AdminDashboard Component
 * Displays overview of all appointments, doctors, statistics, and patient details
 */
const AdminDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [activeTab, setActiveTab] = useState('appointments'); // appointments | patients
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all'); // all | past | today | upcoming
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [message, setMessage] = useState({ text: '', type: '' });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setAppointments(getAppointments());
    setDoctors(getRegisteredDoctors());
    const allPatients = getPatients();
    const patientCredentials = getPatientCredentials();
    // Deduplicate by id — prefer profile record
    const map = {};
    [...allPatients, ...patientCredentials].forEach(p => { if (!map[p.id]) map[p.id] = p; });
    setPatients(Object.values(map));
  };

  // ── helpers ──────────────────────────────────────────────
  const getDoctorName = (doctorId) => {
    const d = doctors.find(d => d.id === doctorId);
    return d ? d.name : 'Unknown Doctor';
  };

  const getPatientDetails = (patientId) => {
    return patients.find(p => p.id === patientId) || null;
  };

  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'
    });

  // ── appointment filters ───────────────────────────────────
  const getFilteredAppointments = () => {
    return appointments.filter(apt => {
      const aptDate = new Date(apt.date);
      aptDate.setHours(0, 0, 0, 0);

      const statusOk = statusFilter === 'all' || apt.status.toLowerCase() === statusFilter;

      let dateOk = true;
      if (dateFilter === 'past')     dateOk = aptDate < today;
      if (dateFilter === 'today')    dateOk = aptDate.getTime() === today.getTime();
      if (dateFilter === 'upcoming') dateOk = aptDate > today;

      const patient = getPatientDetails(apt.patientId);
      const patientName = patient ? patient.name.toLowerCase() : '';
      const doctorName = getDoctorName(apt.doctorId).toLowerCase();
      const searchOk = !searchTerm ||
        patientName.includes(searchTerm.toLowerCase()) ||
        doctorName.includes(searchTerm.toLowerCase()) ||
        apt.date.includes(searchTerm) ||
        apt.status.toLowerCase().includes(searchTerm.toLowerCase());

      return statusOk && dateOk && searchOk;
    }).sort((a, b) => new Date(b.date) - new Date(a.date));
  };

  const filteredAppointments = getFilteredAppointments();

  // ── patient appointment history ───────────────────────────
  const getPatientAppointments = (patientId) =>
    [...appointments]
      .filter(a => a.patientId === patientId)
      .sort((a, b) => new Date(b.date) - new Date(a.date));

  // ── clear records ─────────────────────────────────────────
  const handleClearPatientRecords = () => {
    const confirmed = window.confirm(
      'Are you sure you want to clear ALL patient records?\n\nThis will permanently delete:\n• All patient profiles\n• All patient login accounts\n• All appointments\n• All notifications\n• All patient notes\n\nThis action CANNOT be undone.'
    );
    if (!confirmed) return;
    const doubleConfirm = window.confirm('⚠️ FINAL WARNING\n\nYou are about to delete ALL patient data permanently.\n\nClick OK to confirm deletion.');
    if (!doubleConfirm) return;
    try {
      clearPatientRecords();
      setSelectedPatient(null);
      loadData();
      setMessage({ text: '✅ All patient records have been cleared successfully.', type: 'success' });
      setTimeout(() => setMessage({ text: '', type: '' }), 5000);
    } catch (error) {
      setMessage({ text: '❌ Failed to clear patient records: ' + error.message, type: 'error' });
    }
  };

  // ── stats ─────────────────────────────────────────────────
  const stats = {
    totalAppointments: appointments.length,
    pastAppointments: appointments.filter(a => new Date(a.date) < today).length,
    pendingAppointments: appointments.filter(a => a.status === 'Pending').length,
    acceptedAppointments: appointments.filter(a => a.status === 'Accepted').length,
    cancelledAppointments: appointments.filter(a => a.status === 'Cancelled').length,
    totalDoctors: doctors.length,
    totalPatients: patients.length
  };

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <div className="welcome-section">
          <h2>🏥 Admin Dashboard</h2>
          <p className="subtitle">Manage appointments, patient details, and records</p>
        </div>
      </div>

      {/* Message */}
      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
          <button className="message-close" onClick={() => setMessage({ text: '', type: '' })}>✕</button>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="stats-container">
        <div className="stat-card highlight">
          <div className="stat-icon">📊</div>
          <div className="stat-info"><h3>{stats.totalAppointments}</h3><p>Total Appointments</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🕐</div>
          <div className="stat-info"><h3>{stats.pastAppointments}</h3><p>Past Appointments</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-info"><h3>{stats.pendingAppointments}</h3><p>Pending</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-info"><h3>{stats.acceptedAppointments}</h3><p>Accepted</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👨‍⚕️</div>
          <div className="stat-info"><h3>{stats.totalDoctors}</h3><p>Doctors</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-info"><h3>{stats.totalPatients}</h3><p>Patients</p></div>
        </div>
      </div>

      {/* Main Tabs */}
      <div className="admin-tabs">
        <button
          className={`admin-tab ${activeTab === 'appointments' ? 'active' : ''}`}
          onClick={() => setActiveTab('appointments')}
        >
          📋 Appointments
        </button>
        <button
          className={`admin-tab ${activeTab === 'patients' ? 'active' : ''}`}
          onClick={() => { setActiveTab('patients'); setSelectedPatient(null); }}
        >
          👥 Patient Details
        </button>
        <button
          className={`admin-tab ${activeTab === 'doctors' ? 'active' : ''}`}
          onClick={() => setActiveTab('doctors')}
        >
          👨‍⚕️ Doctors Summary
        </button>
      </div>

      {/* ── APPOINTMENTS TAB ── */}
      {activeTab === 'appointments' && (
        <div className="tab-content">
          {/* Search + Filters row */}
          <div className="admin-filter-bar">
            <div className="admin-search-box">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search patient, doctor, date, status…"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="admin-search-input"
              />
            </div>

            <div className="filter-group">
              <label>Date</label>
              <div className="filter-container">
                {[
                  { key: 'all',      label: '📋 All Dates' },
                  { key: 'past',     label: '🕐 Past' },
                  { key: 'today',    label: '📅 Today' },
                  { key: 'upcoming', label: '🔜 Upcoming' },
                ].map(f => (
                  <button
                    key={f.key}
                    className={`filter-btn ${dateFilter === f.key ? 'active' : ''}`}
                    onClick={() => setDateFilter(f.key)}
                  >{f.label}</button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <label>Status</label>
              <div className="filter-container">
                {[
                  { key: 'all',       label: 'All' },
                  { key: 'pending',   label: '⏳ Pending' },
                  { key: 'accepted',  label: '✅ Accepted' },
                  { key: 'rejected',  label: '❌ Rejected' },
                  { key: 'cancelled', label: '🚫 Cancelled' },
                ].map(f => (
                  <button
                    key={f.key}
                    className={`filter-btn ${statusFilter === f.key ? 'active' : ''}`}
                    onClick={() => setStatusFilter(f.key)}
                  >{f.label}</button>
                ))}
              </div>
            </div>
          </div>

          {/* Appointments Table */}
          <div className="appointments-table-container">
            <h3>Appointments <span className="count-badge">{filteredAppointments.length}</span></h3>
            {filteredAppointments.length === 0 ? (
              <div className="no-data">
                <p>No appointments found for the selected filters.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="appointments-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Patient</th>
                      <th>Age</th>
                      <th>Contact</th>
                      <th>Doctor</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Status</th>
                      <th>Booked On</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAppointments.map((apt, idx) => {
                      const patient = getPatientDetails(apt.patientId);
                      const aptDate = new Date(apt.date);
                      aptDate.setHours(0, 0, 0, 0);
                      const isPast = aptDate < today;
                      return (
                        <tr key={apt.id} className={isPast ? 'row-past' : ''}>
                          <td className="row-index">{idx + 1}</td>
                          <td>
                            <div className="table-patient-cell">
                              <div className="patient-avatar-sm">
                                {patient ? patient.name.charAt(0).toUpperCase() : '?'}
                              </div>
                              <span>{patient ? patient.name : 'Unknown Patient'}</span>
                            </div>
                          </td>
                          <td>{patient?.age ? `${patient.age} yrs` : '—'}</td>
                          <td>{patient?.contact || patient?.phone || '—'}</td>
                          <td>{getDoctorName(apt.doctorId)}</td>
                          <td>
                            <span className={isPast ? 'date-past' : ''}>
                              {formatDate(apt.date)}
                            </span>
                            {isPast && <span className="past-label"> Past</span>}
                          </td>
                          <td>{apt.timeSlot}</td>
                          <td>
                            <span className={`status-badge status-${apt.status.toLowerCase()}`}>
                              {apt.status}
                            </span>
                          </td>
                          <td>{new Date(apt.createdAt).toLocaleDateString()}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── PATIENTS TAB ── */}
      {activeTab === 'patients' && (
        <div className="tab-content">
          {selectedPatient ? (
            /* Patient Detail View */
            <div className="patient-detail-view">
              <button className="btn-back" onClick={() => setSelectedPatient(null)}>
                ← Back to Patients
              </button>

              <div className="patient-detail-header">
                <div className="patient-detail-avatar">
                  {selectedPatient.name.charAt(0).toUpperCase()}
                </div>
                <div className="patient-detail-info">
                  <h3>{selectedPatient.name}</h3>
                  <div className="patient-detail-meta">
                    {selectedPatient.age && <span>🎂 {selectedPatient.age} years old</span>}
                    {selectedPatient.email && <span>📧 {selectedPatient.email}</span>}
                    {(selectedPatient.contact || selectedPatient.phone) &&
                      <span>📞 {selectedPatient.contact || selectedPatient.phone}</span>}
                    {selectedPatient.createdAt &&
                      <span>📅 Registered {new Date(selectedPatient.createdAt).toLocaleDateString()}</span>}
                  </div>
                </div>
              </div>

              {/* Appointment History for this patient */}
              <div className="patient-appointment-history">
                <h4>📋 Appointment History</h4>
                {(() => {
                  const patientApts = getPatientAppointments(selectedPatient.id);
                  if (patientApts.length === 0) {
                    return <p className="no-data">No appointments found for this patient.</p>;
                  }
                  return (
                    <div className="table-responsive">
                      <table className="appointments-table">
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>Doctor</th>
                            <th>Date</th>
                            <th>Time</th>
                            <th>Status</th>
                            <th>Booked On</th>
                          </tr>
                        </thead>
                        <tbody>
                          {patientApts.map((apt, idx) => {
                            const aptDate = new Date(apt.date);
                            aptDate.setHours(0, 0, 0, 0);
                            const isPast = aptDate < today;
                            return (
                              <tr key={apt.id} className={isPast ? 'row-past' : ''}>
                                <td className="row-index">{idx + 1}</td>
                                <td>{getDoctorName(apt.doctorId)}</td>
                                <td>
                                  <span className={isPast ? 'date-past' : ''}>
                                    {formatDate(apt.date)}
                                  </span>
                                  {isPast && <span className="past-label"> Past</span>}
                                </td>
                                <td>{apt.timeSlot}</td>
                                <td>
                                  <span className={`status-badge status-${apt.status.toLowerCase()}`}>
                                    {apt.status}
                                  </span>
                                </td>
                                <td>{new Date(apt.createdAt).toLocaleDateString()}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  );
                })()}
              </div>
            </div>
          ) : (
            /* Patient List */
            <>
              <div className="section-header" style={{ marginBottom: '16px' }}>
                <h3>Patient List <span className="count-badge">{patients.length}</span></h3>
              </div>
              {patients.length === 0 ? (
                <div className="no-data"><p>No patients registered yet.</p></div>
              ) : (
                <div className="patients-admin-grid">
                  {patients.map((patient) => {
                    const patientApts = getPatientAppointments(patient.id);
                    const pastCount = patientApts.filter(a => new Date(a.date) < today).length;
                    const upcomingCount = patientApts.filter(a => {
                      const d = new Date(a.date); d.setHours(0,0,0,0);
                      return d >= today && a.status === 'Accepted';
                    }).length;
                    return (
                      <div
                        key={patient.id}
                        className="patient-admin-card"
                        onClick={() => setSelectedPatient(patient)}
                      >
                        <div className="patient-card-top">
                          <div className="patient-avatar-lg">
                            {patient.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="patient-card-info">
                            <h4>{patient.name}</h4>
                            {patient.age && <p className="patient-age">🎂 {patient.age} yrs</p>}
                            {patient.email && <p className="patient-email">📧 {patient.email}</p>}
                            {(patient.contact || patient.phone) &&
                              <p className="patient-contact">📞 {patient.contact || patient.phone}</p>}
                          </div>
                        </div>
                        <div className="patient-card-stats">
                          <div className="pcs-item">
                            <span className="pcs-num">{patientApts.length}</span>
                            <span className="pcs-label">Total</span>
                          </div>
                          <div className="pcs-item">
                            <span className="pcs-num">{pastCount}</span>
                            <span className="pcs-label">Past</span>
                          </div>
                          <div className="pcs-item">
                            <span className="pcs-num">{upcomingCount}</span>
                            <span className="pcs-label">Upcoming</span>
                          </div>
                        </div>
                        <div className="patient-card-footer">
                          View History →
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ── DOCTORS TAB ── */}
      {activeTab === 'doctors' && (
        <div className="tab-content">
          <div className="section-header" style={{ marginBottom: '16px' }}>
            <h3>Doctors Summary <span className="count-badge">{doctors.length}</span></h3>
          </div>
          {doctors.length === 0 ? (
            <p className="no-data">No doctors registered</p>
          ) : (
            <div className="doctors-grid">
              {doctors.map((doctor) => {
                const total = appointments.filter(a => a.doctorId === doctor.id).length;
                const active = appointments.filter(a => a.doctorId === doctor.id && (a.status === 'Pending' || a.status === 'Accepted')).length;
                const past   = appointments.filter(a => a.doctorId === doctor.id && new Date(a.date) < today).length;
                return (
                  <div key={doctor.id} className="doctor-summary-card">
                    <div className="doctor-card-avatar">{doctor.name.charAt(0)}</div>
                    <h4>{doctor.name}</h4>
                    <p className="specialization">{doctor.specialization}</p>
                    <div className="doctor-card-stats">
                      <span>🗓️ {total} Total</span>
                      <span>✅ {active} Active</span>
                      <span>🕐 {past} Past</span>
                    </div>
                    <p className="slots-count">⏰ {doctor.timeSlots?.length || 0} Time Slots</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Danger Zone */}
      <div className="danger-zone">
        <div className="danger-zone-header">
          <div>
            <h3>⚠️ Danger Zone</h3>
            <p>Irreversible administrative actions. Use with extreme caution.</p>
          </div>
        </div>
        <div className="danger-zone-action">
          <div className="danger-info">
            <h4>🗑️ Clear All Patient Records</h4>
            <p>Permanently deletes all patient profiles, login accounts, appointments, notifications, and medical notes. Doctors and admin settings are not affected.</p>
          </div>
          <button className="btn-danger-outline" onClick={handleClearPatientRecords}>
            🗑️ Clear Patient Records
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
