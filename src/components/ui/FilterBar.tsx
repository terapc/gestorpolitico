import React from 'react';

interface FilterBarProps {
  query: string;
  setQuery: React.Dispatch<React.SetStateAction<string>>;
}

const FilterBar: React.FC<FilterBarProps> = ({ query, setQuery }) => {
  return (
    <div className="flex items-center space-x-2 mb-4">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar..."
        className="p-2 border rounded"
      />
      <button className="p-2 bg-blue-500 text-white rounded">Filtrar</button>
    </div>
  );
};

export default FilterBar;