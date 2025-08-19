import { createContext, useContext, useState } from 'react';

const EmpresaContext = createContext({ empresaSelecionada: null, setEmpresaSelecionada: (id) => {} });

export const EmpresaProvider = ({ children }) => {
  const [empresaSelecionada, setEmpresaSelecionada] = useState(null);

  return (
    <EmpresaContext.Provider value={{ empresaSelecionada, setEmpresaSelecionada }}>
      {children}
    </EmpresaContext.Provider>
  );
};

export const useEmpresaSelecionada = () => useContext(EmpresaContext);