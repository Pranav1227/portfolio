import React, { createContext, useContext, useState } from 'react';

const StackFilterContext = createContext({
  activeStack: 'all', // 'all' | 'mern' | 'java'
  setActiveStack: () => {},
});

export const StackFilterProvider = ({ children }) => {
  const [activeStack, setActiveStack] = useState('all');

  return (
    <StackFilterContext.Provider value={{ activeStack, setActiveStack }}>
      {children}
    </StackFilterContext.Provider>
  );
};

export const useStackFilter = () => useContext(StackFilterContext);
