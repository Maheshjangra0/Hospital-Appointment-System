import React from 'react';

/**
 * DoctorCard Component
 * Displays individual doctor information in a card format
 * @param {Object} doctor - Doctor object with id, name, specialization, timeSlots
 */
const DoctorCard = ({ doctor }) => {
  return (
    <div className="doctor-card">
      <div className="doctor-avatar">
        👨‍⚕️
      </div>
      <div className="doctor-info">
        <h3 className="doctor-name">{doctor.name}</h3>
        <p className="doctor-specialization">{doctor.specialization}</p>
        <div className="doctor-details">
          <div className="detail-item">
            <span className="detail-icon">⏰</span>
            <span className="detail-text">
              {doctor.timeSlots?.length || 0} Time Slots Available
            </span>
          </div>
          {doctor.timeSlots && doctor.timeSlots.length > 0 && (
            <div className="available-slots">
              <strong>Available Times:</strong>
              <div className="slots-preview">
                {doctor.timeSlots.slice(0, 3).map((slot, index) => (
                  <span key={index} className="slot-preview">{slot}</span>
                ))}
                {doctor.timeSlots.length > 3 && (
                  <span className="slot-preview">+{doctor.timeSlots.length - 3} more</span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorCard;
