import React, { useState, useEffect } from 'react';
import { FaInfoCircle, FaCheckCircle, FaExclamationTriangle, FaTimesCircle, FaTimes } from 'react-icons/fa';

const Alert = ({ type = 'info', message, onClose, autoClose = true, autoCloseTime = 5000 }) => {
  const [isVisible, setIsVisible] = useState(true);

  // Alert types with corresponding icons and classes
  const alertTypes = {
    info: {
      icon: <FaInfoCircle />,
      className: 'alert-info'
    },
    success: {
      icon: <FaCheckCircle />,
      className: 'alert-success'
    },
    warning: {
      icon: <FaExclamationTriangle />,
      className: 'alert-warning'
    },
    error: {
      icon: <FaTimesCircle />,
      className: 'alert-error'
    }
  };

  // Auto close the alert after specified time
  useEffect(() => {
    if (autoClose && isVisible) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        if (onClose) onClose();
      }, autoCloseTime);

      return () => clearTimeout(timer);
    }
  }, [autoClose, autoCloseTime, isVisible, onClose]);

  // Handle manual close
  const handleClose = () => {
    setIsVisible(false);
    if (onClose) onClose();
  };

  if (!isVisible) return null;

  const { icon, className } = alertTypes[type] || alertTypes.info;

  return (
    <div className={`alert ${className}`}>
      <div className="alert-icon">{icon}</div>
      <div className="alert-content">{message}</div>
      <button className="alert-close" onClick={handleClose}>
        <FaTimes />
      </button>
    </div>
  );
};

export default Alert;