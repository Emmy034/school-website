import React from 'react';
import '../styles/gallery.css';

function Gallery() {
  // Using school-themed images from Unsplash
  const images = [
    { src: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=400&h=300&fit=crop', alt: 'Modern School Building' },
    { src: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=400&h=300&fit=crop', alt: 'Well-equipped Classroom' },
    { src: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&h=300&fit=crop', alt: 'Students Studying Together' },
    { src: 'https://images.unsplash.com/photo-1544717297-fa95b6ee9643?w=400&h=300&fit=crop', alt: 'School Playground' },
    { src: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=300&fit=crop', alt: 'School Library' },
    { src: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=300&fit=crop', alt: 'Sports Field' },
    { src: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=400&h=300&fit=crop', alt: 'Science Laboratory' },
    { src: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=300&fit=crop', alt: 'Computer Lab' },
    { src: 'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?w=400&h=300&fit=crop', alt: 'Art and Creativity Room' },
    { src: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=400&h=300&fit=crop', alt: 'School Assembly Hall' }
  ];

  const handleImageClick = (alt) => {
    alert(`Viewing ${alt} in full size!`);
  };

  return (
    <div className="gallery">
      <h1>Gallery</h1>
      <p>Take a virtual tour of our school through these images showcasing our facilities, activities, and community.</p>
      <div className="images">
        {images.map((image, index) => (
          <div key={index} className="image-container" onClick={() => handleImageClick(image.alt)}>
            <img src={image.src} alt={image.alt} />
            <p>{image.alt}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Gallery;