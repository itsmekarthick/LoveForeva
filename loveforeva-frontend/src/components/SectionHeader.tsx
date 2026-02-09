import React from 'react';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  action,
  className = ''
}) => {
  return (
    <div className={`flex items-start justify-between gap-4 mb-8 ${className}`}>
      <div className="flex-1">
        <h1 className="text-3xl font-bold text-gray-900 font-poppins">{title}</h1>
        {subtitle && (
          <p className="text-gray-600 mt-2 text-base">{subtitle}</p>
        )}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
};

export default SectionHeader;
