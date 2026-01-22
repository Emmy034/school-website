import React from 'react';
import Hero from '../components/Hero.jsx';
import '../styles/home.css';

function Home() {
  return (
    <div className="home">
      <Hero />
      <div className="welcome">
        <h2>About Our School</h2>
        <p>Welcome to our prestigious school, where we strive for excellence in education and character development. Our dedicated faculty and modern facilities provide an ideal environment for learning and growth.</p>
      </div>
    </div>
  );
}

export default Home;