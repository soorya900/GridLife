// Mock database for web platform - expo-sqlite is not supported on web

// Initialize database
export const initDatabase = async () => {
  console.log('Web platform detected - using mock database');
  return null;
};

// Get database instance
export const getDatabase = () => {
  return null;
};

// ==================== HABITS TABLE ====================

// Create a new habit
export const createHabit = async (habitData) => {
  return { id: Date.now(), ...habitData };
};

// Get all habits
export const getAllHabits = async (activeOnly = true) => {
  return [];
};

// Get habit by ID
export const getHabitById = async (id) => {
  return null;
};

// Update habit
export const updateHabit = async (id, habitData) => {
  return true;
};

// Delete habit
export const deleteHabit = async (id) => {
  return true;
};

// Toggle habit active status
export const toggleHabitActive = async (id) => {
  return true;
};

// Get habits by category
export const getHabitsByCategory = async (category, activeOnly = true) => {
  return [];
};

// ==================== DAILY LOGS TABLE ====================

// Create or update daily log
export const upsertDailyLog = async (logData) => {
  return { id: Date.now(), ...logData };
};

// Get daily log by date
export const getDailyLogByDate = async (date) => {
  return null;
};

// Get daily logs for date range
export const getDailyLogsInRange = async (startDate, endDate) => {
  return [];
};

// Get recent daily logs
export const getRecentDailyLogs = async (limit = 30) => {
  return [];
};

// Update daily log
export const updateDailyLog = async (date, logData) => {
  return true;
};

// Delete daily log
export const deleteDailyLog = async (date) => {
  return true;
};

// Get mood statistics
export const getMoodStats = async (days = 30) => {
  return [];
};

// Get sleep data for chart
export const getSleepData = async (days = 30) => {
  return [];
};

// ==================== HABIT STATES TABLE ====================

// Create or update habit state
export const upsertHabitState = async (habitId, date, stateData) => {
  return { id: Date.now(), habit_id: habitId, date, ...stateData };
};

// Get habit state
export const getHabitState = async (habitId, date) => {
  return null;
};

// Toggle habit completion
export const toggleHabitCompletion = async (habitId, date) => {
  return true;
};

// Toggle habit skip
export const toggleHabitSkip = async (habitId, date) => {
  return true;
};

// Update habit state note
export const updateHabitStateNote = async (habitId, date, note) => {
  return true;
};

// Get all habit states for a date
export const getHabitStatesForDate = async (date) => {
  return [];
};

// Get habit states for date range
export const getHabitStatesInRange = async (habitId, startDate, endDate) => {
  return [];
};

// Get habit completion statistics
export const getHabitStats = async (habitId, days = 30) => {
  return {
    total_days: 0,
    completed_days: 0,
    skipped_days: 0,
    completion_rate: '0.0'
  };
};

// Get all habits with their states for a date
export const getHabitsWithStatesForDate = async (date) => {
  const habits = await getAllHabits(true);
  return habits.map(habit => ({
    ...habit,
    state: { completed: 0, skipped: 0, note: '' }
  }));
};

// Delete habit states for a habit
export const deleteHabitStates = async (habitId) => {
  return true;
};

// ==================== MONTHLY CONFIG TABLE ====================

// Create or update monthly config
export const upsertMonthlyConfig = async (month, year, configData) => {
  return { id: Date.now(), month, year, ...configData };
};

// Get monthly config
export const getMonthlyConfig = async (month, year) => {
  return null;
};

// Get current month config
export const getCurrentMonthConfig = async () => {
  return null;
};

// Update monthly config
export const updateMonthlyConfig = async (month, year, configData) => {
  return true;
};

// Delete monthly config
export const deleteMonthlyConfig = async (month, year) => {
  return true;
};

// Get all monthly configs for a year
export const getYearlyConfigs = async (year) => {
  return [];
};

// ==================== UTILITY FUNCTIONS ====================

// Get today's date in YYYY-MM-DD format
export const getTodayDate = () => {
  return new Date().toISOString().split('T')[0];
};

// Get date string from Date object
export const getDateString = (date) => {
  return date.toISOString().split('T')[0];
};

// Get month and year from date string
export const getMonthYear = (dateString) => {
  const date = new Date(dateString);
  return {
    month: date.getMonth() + 1,
    year: date.getFullYear()
  };
};

// Get first and last day of month
export const getMonthRange = (month, year) => {
  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);
  return {
    start: getDateString(firstDay),
    end: getDateString(lastDay)
  };
};

// Clear all data (for testing/reset)
export const clearAllData = async () => {
  return;
};

// Export database to JSON (for backup)
export const exportDatabase = async () => {
  return {
    habits: [],
    dailyLogs: [],
    habitStates: [],
    monthlyConfigs: [],
    exportedAt: new Date().toISOString()
  };
};

// Get database info
export const getDatabaseInfo = async () => {
  return {
    habits: 0,
    dailyLogs: 0,
    habitStates: 0,
    monthlyConfigs: 0
  };
};
