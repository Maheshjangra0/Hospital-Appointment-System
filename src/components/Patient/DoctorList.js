import React, { useState, useEffect } from 'react';
import { getRegisteredDoctors } from '../../utils/localStorage';
import DoctorCard from './DoctorCard';

/**
 * DoctorList Component
 * Displays all available doctors with their specializations
 */
const DoctorList = () => {
  const [doctors, setDoctors] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSpecialization, setFilterSpecialization] = useState('all');

  // Load doctors on component mount
  useEffect(() => {
    loadDoctors();
  }, []);

  const loadDoctors = () => {
    const allDoctors = getRegisteredDoctors();
    setDoctors(allDoctors);
  };

  // Get unique specializations for filter
  const specializations = ['all', ...new Set(doctors.map(d => d.specialization))];

  // Filter doctors based on search and specialization
  const filteredDoctors = doctors.filter(doctor => {
    const matchesSearch = doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doctor.specialization.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterSpecialization === 'all' || 
                         doctor.specialization === filterSpecialization;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="doctor-list">
      <h2>Our Doctors</h2>
      <p className="subtitle">Meet our experienced medical professionals</p>

      {/* Search and Filter */}
      <div className="search-filter-container">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by name or specialization..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <span className="search-icon">🔍</span>
        </div>

        <div className="filter-box">
          <label htmlFor="specializationFilter">Filter by Specialization:</label>
          <select
            id="specializationFilter"
            value={filterSpecialization}
            onChange={(e) => setFilterSpecialization(e.target.value)}
            className="filter-select"
          >
            {specializations.map((spec, index) => (
              <option key={index} value={spec}>
                {spec === 'all' ? 'All Specializations' : spec}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Doctors Grid */}
      {filteredDoctors.length === 0 ? (
        <div className="no-doctors">
          <p>No doctors found matching your criteria</p>
          {doctors.length === 0 && (
            <small>Please contact admin to add doctors</small>
          )}
        </div>
      ) : (
        <div className="doctors-grid">
          {filteredDoctors.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} />
          ))}
        </div>
      )}

      {/* Statistics */}
      <div className="doctors-stats">
        <p>Showing {filteredDoctors.length} of {doctors.length} doctors</p>
      </div>
    </div>
  );
};

export default DoctorList;
