import React from 'react';
import '../styles/admissions.css';

function Admissions() {
  return (
    <div className="admissions">
      <h1>Admissions</h1>
      <p>We welcome applications from motivated students who are eager to join our learning community. Our admissions process is designed to identify students who will thrive in our environment.</p>
      <h2>Admission Requirements</h2>
      <ul>
        <li>Completed application form</li>
        <li>Academic transcripts from previous schools</li>
        <li>Letters of recommendation</li>
        <li>Entrance examination results</li>
        <li>Personal statement</li>
        <li>Interview with admissions committee</li>
      </ul>
      <h2>Application Process</h2>
      <p>Applications are accepted year-round. Early application is recommended as spaces are limited. Contact our admissions office for more information.</p>
    </div>
  );
}

export default Admissions;