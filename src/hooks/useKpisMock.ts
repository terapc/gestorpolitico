import { useEffect, useState } from 'react';
import { kpisMock } from '../lib/mock/kpis';

const useKpisMock = () => {
  const [kpis, setKpis] = useState([]);

  useEffect(() => {
    setKpis(kpisMock);
  }, []);

  return kpis;
};

export default useKpisMock;