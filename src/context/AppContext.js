import { createContext, useContext, useState } from 'react';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [habits, setHabits] = useState([
    { id: 1, name: 'Exercise', color: '#3B82F6' },
    { id: 2, name: 'Read', color: '#3B82F6' },
    { id: 3, name: 'Water', color: '#3B82F6' },
  ]);
  const [habitStates, setHabitStates] = useState({});

  const toggleHabitState = (habitId, date) => {
    const key = `${date}-${habitId}`;
    setHabitStates(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const getHabitState = (habitId, date) => {
    const key = `${date}-${habitId}`;
    return habitStates[key] || false;
  };

  const getHabitCompletionCount = (habitId, month, year) => {
    let count = 0;
    const prefix = `${year}-${String(month).padStart(2, '0')}`;
    Object.keys(habitStates).forEach(key => {
      if (key.startsWith(prefix) && key.endsWith(`-${habitId}`) && habitStates[key]) {
        count++;
      }
    });
    return count;
  };

  const addHabit = () => {
    const newId = Math.max(...habits.map(h => h.id), 0) + 1;
    setHabits(prev => [...prev, { id: newId, name: 'New Goal', color: '#3B82F6' }]);
  };

  const deleteHabit = (habitId) => {
    setHabits(prev => prev.filter(h => h.id !== habitId));
  };

  const updateHabitName = (habitId, name) => {
    setHabits(prev => prev.map(h => h.id === habitId ? { ...h, name } : h));
  };

  return (
    <AppContext.Provider value={{ habits, habitStates, toggleHabitState, getHabitState, getHabitCompletionCount, addHabit, deleteHabit, updateHabitName }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
