import React from 'react';

interface DataTableProps {
  data: any[];
  columns: { header: string; accessor: string }[];
}

const DataTable: React.FC<DataTableProps> = ({ data, columns }) => {
  return (
    <table className="min-w-full border">
      <thead>
        <tr className="bg-gray-200">
          {columns.map((column) => (
            <th key={column.accessor} className="border p-2">{column.header}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row, index) => (
          <tr key={index} className="border">
            {columns.map((column) => (
              <td key={column.accessor} className="border p-2">{row[column.accessor]}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default DataTable;