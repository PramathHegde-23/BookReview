import React from 'react';
import { Link } from 'react-router-dom';

const Button = ({
  children,
  type = 'button',
  variant = 'primary',
  size = 'medium',
  fullWidth = false,
  disabled = false,
  onClick,
  to,
  className = '',
  ...rest
}) => {
  // Button variants
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    success: 'btn-success',
    danger: 'btn-danger',
    warning: 'btn-warning',
    info: 'btn-info',
    light: 'btn-light',
    dark: 'btn-dark',
    link: 'btn-link',
    outline: 'btn-outline'
  };

  // Button sizes
  const sizes = {
    small: 'btn-sm',
    medium: '',
    large: 'btn-lg'
  };

  // Combine all classes
  const buttonClasses = [
    'btn',
    variants[variant] || variants.primary,
    sizes[size] || sizes.medium,
    fullWidth ? 'btn-block' : '',
    disabled ? 'btn-disabled' : '',
    className
  ].filter(Boolean).join(' ');

  // With "to", this is a link that looks like a button
  if (to) {
    return (
      <Link to={to} className={buttonClasses} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      className={buttonClasses}
      disabled={disabled}
      onClick={onClick}
      {...rest}
    >
      {children}
    </button>
  );
};

export default Button;