import React from 'react';
import Card from '../components/Card.jsx';
import '../styles/academics.css';

function Academics() {
  const subjects = [
    { title: 'Software Development', description: 'Learn programming, web development, software engineering, and modern technologies.' },
    { title: 'Agriculture', description: 'Study crop science, sustainable farming, agricultural technology, and food production.' },
    { title: 'Animal Health', description: 'Explore veterinary science, animal care, disease prevention, and livestock management.' },
    { title: 'Building Construction', description: 'Gain skills in architecture, construction techniques, project management, and building codes.' }
  ];

  const handleCardClick = (title) => {
    alert(`More information about ${title} coming soon!`);
  };

  return (
    <div className="academics">
      <h1>Academics</h1>
      <p>Our academic program is designed to challenge and inspire students at every level. We offer a wide range of subjects taught by experienced educators.</p>
      <div className="subjects">
        {subjects.map((subject, index) => (
          <Card key={index} title={subject.title} description={subject.description} onClick={() => handleCardClick(subject.title)} />
        ))}
      </div>
    </div>
  );
}

export default Academics;