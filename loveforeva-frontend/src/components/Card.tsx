import React from 'react';

interface CardProps {
  children: React.ReactNode;
  variant?: 'elevated' | 'outlined' | 'flat';
  className?: string;
  hoverable?: boolean;
}

const Card: React.FC<CardProps> = ({
  children,
  variant = 'elevated',
  className = '',
  hoverable = true
}) => {
  const baseStyles = 'rounded-lg p-6 transition-all duration-200';

  const variantStyles = {
    elevated: 'bg-white border border-gray-100 shadow-md hover:shadow-lg hover:border-pink-200',
    outlined: 'bg-white border-2 border-gray-200 hover:border-pink-300',
    flat: 'bg-gray-50 border border-gray-100 hover:bg-gray-100'
  };

  const hoverClass = hoverable ? 'hover:-translate-y-1' : '';

  return (
    <div className={`${baseStyles} ${variantStyles[variant]} ${hoverClass} ${className}`}>
      {children}
    </div>
  );
};

export default Card;
