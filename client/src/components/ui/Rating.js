import React from 'react';
import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';

const Rating = ({
  value = 0,
  text,
  color = '#f8e825',
  size = '1em',
  editable = false,
  onChange
}) => {
  // Handle star click for editable ratings
  const handleClick = (selectedRating) => {
    if (editable && onChange) {
      onChange(selectedRating);
    }
  };

  // Handle mouse enter for hover effect
  const handleMouseEnter = (e, index) => {
    if (!editable) return;
    
    // Add hover class to stars
    const stars = e.currentTarget.parentNode.querySelectorAll('.star');
    for (let i = 0; i < stars.length; i++) {
      if (i <= index) {
        stars[i].classList.add('hover');
      } else {
        stars[i].classList.remove('hover');
      }
    }
  };

  // Handle mouse leave to remove hover effect
  const handleMouseLeave = (e) => {
    if (!editable) return;
    
    // Remove hover class from all stars
    const stars = e.currentTarget.parentNode.querySelectorAll('.star');
    stars.forEach(star => star.classList.remove('hover'));
  };

  return (
    <div className="rating">
      {[1, 2, 3, 4, 5].map((index) => {
        return (
          <span
            key={index}
            onClick={() => handleClick(index)}
            onMouseEnter={(e) => handleMouseEnter(e, index - 1)}
            onMouseLeave={handleMouseLeave}
            style={{ cursor: editable ? 'pointer' : 'default' }}
            className={`star ${value >= index ? 'filled' : ''} ${value >= index - 0.5 && value < index ? 'half-filled' : ''}`}
          >
            {value >= index ? (
              <FaStar style={{ color, fontSize: size }} />
            ) : value >= index - 0.5 ? (
              <FaStarHalfAlt style={{ color, fontSize: size }} />
            ) : (
              <FaRegStar style={{ color, fontSize: size }} />
            )}
          </span>
        );
      })}
      {text && <span className="rating-text">{text}</span>}
    </div>
  );
};

export default Rating;