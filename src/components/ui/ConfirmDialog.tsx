import React from 'react';

interface ConfirmDialogProps {
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({ message, onConfirm, onCancel }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50">
      <div className="bg-white p-4 rounded shadow-md">
        <p>{message}</p>
        <div className="flex justify-end space-x-2 mt-4">
          <button onClick={onCancel} className="p-2 bg-gray-300 rounded">Cancelar</button>
          <button onClick={onConfirm} className="p-2 bg-blue-500 text-white rounded">Confirmar</button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;