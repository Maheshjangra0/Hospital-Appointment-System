import React from 'react';

const Home = ({ setActiveView }) => {
  const stats = [
    { value: '500+', label: 'Doctors', icon: '👨‍⚕️' },
    { value: '50K+', label: 'Patients Served', icon: '🏥' },
    { value: '20+', label: 'Specializations', icon: '🎯' },
    { value: '24/7', label: 'Support', icon: '💬' },
  ];

  const features = [
    {
      icon: '📝',
      color: '#0066FF',
      bg: '#E8F4FF',
      title: 'Register',
      desc: 'Create your patient account in under 2 minutes',
      action: 'register',
      cta: 'Get Started',
    },
    {
      icon: '👨‍⚕️',
      color: '#00C853',
      bg: '#E6F9F0',
      title: 'Our Doctors',
      desc: 'Browse expert specialists across 20+ fields',
      action: 'doctors',
      cta: 'View Doctors',
    },
    {
      icon: '📅',
      color: '#6C63FF',
      bg: '#F0EBFF',
      title: 'Book Appointment',
      desc: 'Schedule a visit with the right doctor, instantly',
      action: 'book',
      cta: 'Book Now',
    },
    {
      icon: '📋',
      color: '#FF6B35',
      bg: '#FFF0EA',
      title: 'My History',
      desc: 'View, manage and track all past appointments',
      action: 'history',
      cta: 'View History',
    },
  ];

  const specializations = [
    { icon: '❤️', name: 'Cardiology' },
    { icon: '🧠', name: 'Neurology' },
    { icon: '🦴', name: 'Orthopedics' },
    { icon: '👶', name: 'Pediatrics' },
    { icon: '👁️', name: 'Ophthalmology' },
    { icon: '✨', name: 'Dermatology' },
    { icon: '🫁', name: 'Pulmonology' },
    { icon: '🦷', name: 'Dentistry' },
  ];

  const whyUs = [
    { icon: '⚡', title: 'Easy Booking', desc: 'Book in seconds, no paperwork required' },
    { icon: '🔒', title: 'Secure & Private', desc: 'Your health data is encrypted and protected' },
    { icon: '🎯', title: 'Smart Matching', desc: 'Auto-prevents double bookings and conflicts' },
    { icon: '📱', title: 'Any Device', desc: 'Works perfectly on mobile, tablet and desktop' },
  ];

  return (
    <div className="home">

      {/* ── Hero ── */}
      <div className="hero-section">
        <div className="hero-inner">
          <div className="hero-left">
            <div className="hero-badge">🏥 Trusted Healthcare Platform</div>
            <h1 className="hero-title">Your Health,<br />Our <span className="hero-accent">Priority</span></h1>
            <p className="hero-subtitle">
              Book appointments with top specialists, manage your health records, and get quality care — all in one place.
            </p>
            <div className="hero-actions">
              <button className="hero-btn-primary" onClick={() => setActiveView('patientLogin')}>
                👤 Patient Login
              </button>
              <button className="hero-btn-secondary" onClick={() => setActiveView('doctorLogin')}>
                👨‍⚕️ Doctor Login
              </button>
            </div>
          </div>
          <div className="hero-right">
            <div className="hero-card">
              <div className="hero-card-header">
                <div className="hero-card-avatar">JD</div>
                <div>
                  <div className="hero-card-name">John Doe</div>
                  <div className="hero-card-role">Patient</div>
                </div>
                <span className="hero-card-badge">✓ Confirmed</span>
              </div>
              <div className="hero-card-detail">
                <span className="hero-card-icon">👨‍⚕️</span>
                <div>
                  <div className="hero-card-label">Doctor</div>
                  <div className="hero-card-value">Dr. Sarah Johnson</div>
                </div>
              </div>
              <div className="hero-card-detail">
                <span className="hero-card-icon">🗓️</span>
                <div>
                  <div className="hero-card-label">Date & Time</div>
                  <div className="hero-card-value">Feb 24 · 10:30 AM</div>
                </div>
              </div>
              <div className="hero-card-detail">
                <span className="hero-card-icon">🏥</span>
                <div>
                  <div className="hero-card-label">Department</div>
                  <div className="hero-card-value">Cardiology</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Strip */}
        <div className="hero-stats">
          {stats.map((s, i) => (
            <div className="hero-stat" key={i}>
              <span className="hero-stat-icon">{s.icon}</span>
              <span className="hero-stat-value">{s.value}</span>
              <span className="hero-stat-label">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Feature Cards ── */}
      <div className="section-block">
        <div className="section-label">Quick Access</div>
        <h2 className="section-title">Everything You Need</h2>
        <div className="features-grid">
          {features.map((f, i) => (
            <div className="feature-card" key={i} onClick={() => setActiveView(f.action)}>
              <div className="feature-icon-wrap" style={{ background: f.bg, color: f.color }}>
                <span className="feature-icon">{f.icon}</span>
              </div>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-desc">{f.desc}</p>
              <button className="feature-btn" style={{ color: f.color, borderColor: f.color }}>
                {f.cta} →
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ── Why Choose Us ── */}
      <div className="why-section">
        <div className="why-inner">
          <div className="why-left">
            <div className="section-label">Why MediCare</div>
            <h2 className="section-title">Healthcare made simple</h2>
            <p className="why-desc">
              We combine cutting-edge technology with compassionate care to deliver a seamless healthcare experience for patients and doctors alike.
            </p>
            <button className="why-cta" onClick={() => setActiveView('register')}>
              Get Started Free →
            </button>
          </div>
          <div className="why-right">
            {whyUs.map((w, i) => (
              <div className="why-card" key={i}>
                <div className="why-icon">{w.icon}</div>
                <div>
                  <div className="why-title">{w.title}</div>
                  <div className="why-text">{w.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Specializations ── */}
      <div className="section-block">
        <div className="section-label">Departments</div>
        <h2 className="section-title">Our Specializations</h2>
        <div className="spec-grid">
          {specializations.map((s, i) => (
            <div className="spec-card" key={i} onClick={() => setActiveView('doctors')}>
              <span className="spec-icon">{s.icon}</span>
              <span className="spec-name">{s.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Contact ── */}
      <div className="contact-section">
        <div className="contact-inner">
          <div className="contact-text">
            <h2>Ready to get started?</h2>
            <p>Book your first appointment today — it only takes 2 minutes.</p>
          </div>
          <div className="contact-details">
            <div className="contact-item"><span>📞</span><span>(555) 123-4567</span></div>
            <div className="contact-item"><span>📧</span><span>info@medicarehospital.com</span></div>
            <div className="contact-item"><span>📍</span><span>123 Healthcare Ave, Medical City</span></div>
            <div className="contact-item"><span>🚨</span><span>Emergency: 911</span></div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Home;

