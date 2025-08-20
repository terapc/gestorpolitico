import React from 'react';

interface ButtonProps {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
}

const Button: React.FC<ButtonProps> = ({ children, onClick, className }) => {
  return (
    <button onClick={onClick} className={`p-2 bg-blue-500 text-white rounded ${className}`.trim()}>
      {children}
    </button>
  );
};

export default Button;
export { Button };