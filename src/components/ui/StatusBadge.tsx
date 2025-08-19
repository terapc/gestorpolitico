import React from 'react';

interface StatusBadgeProps {
  status: 'active' | 'inactive' | 'pending';
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const statusClass = {
    active: 'bg-green-500',
    inactive: 'bg-red-500',
    pending: 'bg-yellow-500',
  }[status];

  return (
    <span className={`px-2 py-1 text-white rounded ${statusClass}`.trim()}>{status}</span>
  );
};

export default StatusBadge;