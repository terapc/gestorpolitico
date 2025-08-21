import { useState } from 'react';

const useTableMock = (data: any[], pageSize: number) => {
  const [currentPage, setCurrentPage] = useState(0);
  const startIndex = currentPage * pageSize;
  const endIndex = startIndex + pageSize;
  const currentData = data.slice(startIndex, endIndex);

  const nextPage = () => {
    if (endIndex < data.length) {
      setCurrentPage((prevPage) => prevPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 0) {
      setCurrentPage((prevPage) => prevPage - 1);
    }
  };

  return { currentData, nextPage, prevPage, currentPage };
};

export default useTableMock;