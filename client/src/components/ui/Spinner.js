import React from 'react';

const Spinner = ({ size = 'medium' }) => {
  const spinnerSize = {
    small: 'w-4 h-4',
    medium: 'w-8 h-8',
    large: 'w-12 h-12'
  };

  return (
    <div className="spinner-container">
      <div className={`spinner ${spinnerSize[size]}`}></div>
    </div>
  );
};

export default Spinner;