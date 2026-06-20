import React, { createContext, useContext, useState, useEffect } from 'react';
import { getAllHabits } from '../lib/database';

const HabitsContext = createContext(null);

export const HabitsProvider = ({ children }) => {
  const [habits, setHabits] = useState([]);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  const refreshHabits = async () => {
    try {
      const allHabits = await getAllHabits(true);
      setHabits(allHabits);
    } catch (error) {
      console.error('Error refreshing habits:', error);
    }
  };

  useEffect(() => {
    refreshHabits();
  }, []);

  return (
    <HabitsContext.Provider value={{ habits, refreshHabits, currentMonth, setCurrentMonth }}>
      {children}
    </HabitsContext.Provider>
  );
};

export const useHabits = () => {
  const context = useContext(HabitsContext);
  if (!context) {
    throw new Error('useHabits must be used within a HabitsProvider');
  }
  return context;
};
