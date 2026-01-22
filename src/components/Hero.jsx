import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/hero.css';

function Hero() {
  const navigate = useNavigate();

  const handleEnrollClick = () => {
    alert('Thank you for your interest in EAV GITWE TSS! We will guide you through the enrollment process.');
    navigate('/admissions');
  };

  return (
    <section className="hero">
      <h1>Welcome to EAV GITWE TSS</h1>
      <p>Excellence in Education</p>
      <button onClick={handleEnrollClick} className="enroll-btn">Enroll Now</button>
    </section>
  );
}

export default Hero;