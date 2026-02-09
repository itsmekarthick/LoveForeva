import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  success?: boolean;
  helperText?: string;
}

const Input: React.FC<InputProps> = ({
  label,
  error,
  success,
  helperText,
  className = '',
  ...props
}) => {
  const baseStyles = 'w-full px-4 py-2.5 rounded-lg border-2 transition-all duration-200 font-poppins';

  const stateStyles = error
    ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-100'
    : success
    ? 'border-green-500 focus:border-green-600 focus:ring-2 focus:ring-green-100'
    : 'border-gray-300 focus:border-pink-500 focus:ring-2 focus:ring-pink-100';

  const disabledStyles = props.disabled ? 'bg-gray-100 cursor-not-allowed opacity-60' : 'bg-white';

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          {label}
          {props.required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <input
        className={`${baseStyles} ${stateStyles} ${disabledStyles} ${className}`}
        {...props}
      />
      {error && (
        <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
          <span>⚠️</span> {error}
        </p>
      )}
      {success && (
        <p className="text-green-600 text-sm mt-1 flex items-center gap-1">
          <span>✓</span> {helperText}
        </p>
      )}
      {!error && !success && helperText && (
        <p className="text-gray-500 text-sm mt-1">{helperText}</p>
      )}
    </div>
  );
};

export default Input;
