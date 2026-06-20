import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';

const DB_NAME = 'gridlife.db';
let db = null;
const isWeb = Platform.OS === 'web';

// Initialize database
export const initDatabase = async () => {
  if (isWeb) {
    console.log('Web platform detected - using mock database');
    return null;
  }
  
  try {
    db = await SQLite.openDatabaseAsync(DB_NAME);
    await createTables();
    console.log('Database initialized successfully');
    return db;
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

// Get database instance
export const getDatabase = () => {
  if (isWeb) {
    return null;
  }
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
};

// Create all tables
const createTables = async () => {
  if (isWeb) {
    return;
  }
  
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    
    CREATE TABLE IF NOT EXISTS habits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      color TEXT NOT NULL DEFAULT '#3B82F6',
      icon TEXT DEFAULT '',
      category TEXT DEFAULT 'general',
      description TEXT DEFAULT '',
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS daily_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL UNIQUE,
      notes TEXT DEFAULT '',
      mood INTEGER DEFAULT 3,
      sleep_hours REAL DEFAULT 0,
      energy_level INTEGER DEFAULT 3,
      productivity_score INTEGER DEFAULT 3,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS habit_states (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      habit_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      completed INTEGER DEFAULT 0,
      skipped INTEGER DEFAULT 0,
      note TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE,
      UNIQUE(habit_id, date)
    );

    CREATE TABLE IF NOT EXISTS monthly_config (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      month INTEGER NOT NULL,
      year INTEGER NOT NULL,
      goals TEXT DEFAULT '',
      focus_areas TEXT DEFAULT '',
      target_habits TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      UNIQUE(month, year)
    );

    CREATE INDEX IF NOT EXISTS idx_habits_active ON habits(is_active);
    CREATE INDEX IF NOT EXISTS idx_daily_logs_date ON daily_logs(date);
    CREATE INDEX IF NOT EXISTS idx_habit_states_habit_id ON habit_states(habit_id);
    CREATE INDEX IF NOT EXISTS idx_habit_states_date ON habit_states(date);
    CREATE INDEX IF NOT EXISTS idx_monthly_config_month_year ON monthly_config(month, year);
  `);
};

// ==================== HABITS TABLE ====================

// Create a new habit
export const createHabit = async (habitData) => {
  if (isWeb) {
    return { id: Date.now(), ...habitData };
  }
  
  const { name, color = '#3B82F6', icon = '', category = 'general', description = '', is_active = 1 } = habitData;
  const result = await db.runAsync(
    'INSERT INTO habits (name, color, icon, category, description, is_active) VALUES (?, ?, ?, ?, ?, ?)',
    [name, color, icon, category, description, is_active ? 1 : 0]
  );
  return { id: result.lastInsertRowId, ...habitData };
};

// Get all habits
export const getAllHabits = async (activeOnly = true) => {
  if (isWeb) {
    return [];
  }
  
  const query = activeOnly 
    ? 'SELECT * FROM habits WHERE is_active = 1 ORDER BY created_at DESC'
    : 'SELECT * FROM habits ORDER BY created_at DESC';
  return await db.getAllAsync(query);
};

// Get habit by ID
export const getHabitById = async (id) => {
  if (isWeb) {
    return null;
  }
  
  return await db.getFirstAsync('SELECT * FROM habits WHERE id = ?', [id]);
};

// Update habit
export const updateHabit = async (id, habitData) => {
  if (isWeb) {
    return true;
  }
  
  const { name, color, icon, category, description, is_active } = habitData;
  const result = await db.runAsync(
    'UPDATE habits SET name = ?, color = ?, icon = ?, category = ?, description = ?, is_active = ?, updated_at = datetime("now") WHERE id = ?',
    [name, color, icon, category, description, is_active ? 1 : 0, id]
  );
  return result.changes > 0;
};

// Delete habit
export const deleteHabit = async (id) => {
  if (isWeb) {
    return true;
  }
  
  const result = await db.runAsync('DELETE FROM habits WHERE id = ?', [id]);
  return result.changes > 0;
};

// Toggle habit active status
export const toggleHabitActive = async (id) => {
  if (isWeb) {
    return true;
  }
  
  const habit = await getHabitById(id);
  if (!habit) return false;
  const newStatus = habit.is_active === 1 ? 0 : 1;
  const result = await db.runAsync(
    'UPDATE habits SET is_active = ?, updated_at = datetime("now") WHERE id = ?',
    [newStatus, id]
  );
  return result.changes > 0;
};

// Get habits by category
export const getHabitsByCategory = async (category, activeOnly = true) => {
  if (isWeb) {
    return [];
  }
  
  const query = activeOnly
    ? 'SELECT * FROM habits WHERE category = ? AND is_active = 1 ORDER BY created_at DESC'
    : 'SELECT * FROM habits WHERE category = ? ORDER BY created_at DESC';
  return await db.getAllAsync(query, [category]);
};

// ==================== DAILY LOGS TABLE ====================

// Create or update daily log
export const upsertDailyLog = async (logData) => {
  if (isWeb) {
    return { id: Date.now(), ...logData };
  }
  
  const { date, notes = '', mood = 3, sleep_hours = 0, energy_level = 3, productivity_score = 3 } = logData;
  const result = await db.runAsync(
    `INSERT INTO daily_logs (date, notes, mood, sleep_hours, energy_level, productivity_score) 
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(date) DO UPDATE SET 
       notes = excluded.notes,
       mood = excluded.mood,
       sleep_hours = excluded.sleep_hours,
       energy_level = excluded.energy_level,
       productivity_score = excluded.productivity_score,
       updated_at = datetime('now')`,
    [date, notes, mood, sleep_hours, energy_level, productivity_score]
  );
  return { id: result.lastInsertRowId, ...logData };
};

// Get daily log by date
export const getDailyLogByDate = async (date) => {
  if (isWeb) {
    return null;
  }
  
  return await db.getFirstAsync('SELECT * FROM daily_logs WHERE date = ?', [date]);
};

// Get daily logs for date range
export const getDailyLogsInRange = async (startDate, endDate) => {
  if (isWeb) {
    return [];
  }
  
  return await db.getAllAsync(
    'SELECT * FROM daily_logs WHERE date BETWEEN ? AND ? ORDER BY date DESC',
    [startDate, endDate]
  );
};

// Get recent daily logs
export const getRecentDailyLogs = async (limit = 30) => {
  if (isWeb) {
    return [];
  }
  
  return await db.getAllAsync(
    'SELECT * FROM daily_logs ORDER BY date DESC LIMIT ?',
    [limit]
  );
};

// Update daily log
export const updateDailyLog = async (date, logData) => {
  if (isWeb) {
    return true;
  }
  
  const { notes, mood, sleep_hours, energy_level, productivity_score } = logData;
  const result = await db.runAsync(
    'UPDATE daily_logs SET notes = ?, mood = ?, sleep_hours = ?, energy_level = ?, productivity_score = ?, updated_at = datetime("now") WHERE date = ?',
    [notes, mood, sleep_hours, energy_level, productivity_score, date]
  );
  return result.changes > 0;
};

// Delete daily log
export const deleteDailyLog = async (date) => {
  if (isWeb) {
    return true;
  }
  
  const result = await db.runAsync('DELETE FROM daily_logs WHERE date = ?', [date]);
  return result.changes > 0;
};

// Get mood statistics
export const getMoodStats = async (days = 30) => {
  if (isWeb) {
    return [];
  }
  
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  const startDateStr = startDate.toISOString().split('T')[0];
  
  return await db.getAllAsync(
    'SELECT mood, COUNT(*) as count FROM daily_logs WHERE date >= ? GROUP BY mood ORDER BY mood',
    [startDateStr]
  );
};

// Get sleep data for chart
export const getSleepData = async (days = 30) => {
  if (isWeb) {
    return [];
  }
  
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  const startDateStr = startDate.toISOString().split('T')[0];
  
  return await db.getAllAsync(
    'SELECT date, sleep_hours FROM daily_logs WHERE date >= ? ORDER BY date ASC',
    [startDateStr]
  );
};

// ==================== HABIT STATES TABLE ====================

// Create or update habit state
export const upsertHabitState = async (habitId, date, stateData) => {
  if (isWeb) {
    return { id: Date.now(), habit_id: habitId, date, ...stateData };
  }
  
  const { completed = 0, skipped = 0, note = '' } = stateData;
  const result = await db.runAsync(
    `INSERT INTO habit_states (habit_id, date, completed, skipped, note) 
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(habit_id, date) DO UPDATE SET 
       completed = excluded.completed,
       skipped = excluded.skipped,
       note = excluded.note,
       updated_at = datetime('now')`,
    [habitId, date, completed ? 1 : 0, skipped ? 1 : 0, note]
  );
  return { id: result.lastInsertRowId, habit_id: habitId, date, ...stateData };
};

// Get habit state
export const getHabitState = async (habitId, date) => {
  if (isWeb) {
    return null;
  }
  
  return await db.getFirstAsync(
    'SELECT * FROM habit_states WHERE habit_id = ? AND date = ?',
    [habitId, date]
  );
};

// Toggle habit completion
export const toggleHabitCompletion = async (habitId, date) => {
  if (isWeb) {
    return true;
  }
  
  const state = await getHabitState(habitId, date);
  const completed = state ? (state.completed === 1 ? 0 : 1) : 1;
  const skipped = 0;
  
  const result = await db.runAsync(
    `INSERT INTO habit_states (habit_id, date, completed, skipped) 
     VALUES (?, ?, ?, ?)
     ON CONFLICT(habit_id, date) DO UPDATE SET 
       completed = excluded.completed,
       skipped = excluded.skipped,
       updated_at = datetime('now')`,
    [habitId, date, completed, skipped]
  );
  return completed === 1;
};

// Toggle habit skip
export const toggleHabitSkip = async (habitId, date) => {
  if (isWeb) {
    return true;
  }
  
  const state = await getHabitState(habitId, date);
  const skipped = state ? (state.skipped === 1 ? 0 : 1) : 1;
  const completed = 0;
  
  const result = await db.runAsync(
    `INSERT INTO habit_states (habit_id, date, completed, skipped) 
     VALUES (?, ?, ?, ?)
     ON CONFLICT(habit_id, date) DO UPDATE SET 
       completed = excluded.completed,
       skipped = excluded.skipped,
       updated_at = datetime('now')`,
    [habitId, date, completed, skipped]
  );
  return skipped === 1;
};

// Update habit state note
export const updateHabitStateNote = async (habitId, date, note) => {
  if (isWeb) {
    return true;
  }
  
  const result = await db.runAsync(
    `INSERT INTO habit_states (habit_id, date, note) 
     VALUES (?, ?, ?)
     ON CONFLICT(habit_id, date) DO UPDATE SET 
       note = excluded.note,
       updated_at = datetime('now')`,
    [habitId, date, note]
  );
  return result.changes > 0;
};

// Get all habit states for a date
export const getHabitStatesForDate = async (date) => {
  if (isWeb) {
    return [];
  }
  
  return await db.getAllAsync(
    'SELECT hs.*, h.name, h.color, h.icon FROM habit_states hs JOIN habits h ON hs.habit_id = h.id WHERE hs.date = ?',
    [date]
  );
};

// Get habit states for date range
export const getHabitStatesInRange = async (habitId, startDate, endDate) => {
  if (isWeb) {
    return [];
  }
  
  return await db.getAllAsync(
    'SELECT * FROM habit_states WHERE habit_id = ? AND date BETWEEN ? AND ? ORDER BY date ASC',
    [habitId, startDate, endDate]
  );
};

// Get habit completion statistics
export const getHabitStats = async (habitId, days = 30) => {
  if (isWeb) {
    return {
      total_days: 0,
      completed_days: 0,
      skipped_days: 0,
      completion_rate: '0.0'
    };
  }
  
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  const startDateStr = startDate.toISOString().split('T')[0];
  
  const stats = await db.getFirstAsync(
    `SELECT 
      COUNT(*) as total_days,
      SUM(CASE WHEN completed = 1 THEN 1 ELSE 0 END) as completed_days,
      SUM(CASE WHEN skipped = 1 THEN 1 ELSE 0 END) as skipped_days
     FROM habit_states 
     WHERE habit_id = ? AND date >= ?`,
    [habitId, startDateStr]
  );
  
  return {
    total_days: stats.total_days || 0,
    completed_days: stats.completed_days || 0,
    skipped_days: stats.skipped_days || 0,
    completion_rate: stats.total_days > 0 ? ((stats.completed_days / stats.total_days) * 100).toFixed(1) : 0
  };
};

// Get all habits with their states for a date
export const getHabitsWithStatesForDate = async (date) => {
  const habits = await getAllHabits(true);
  const habitsWithStates = await Promise.all(
    habits.map(async (habit) => {
      const state = await getHabitState(habit.id, date);
      return {
        ...habit,
        state: state || { completed: 0, skipped: 0, note: '' }
      };
    })
  );
  return habitsWithStates;
};

// Delete habit states for a habit
export const deleteHabitStates = async (habitId) => {
  if (isWeb) {
    return true;
  }
  
  const result = await db.runAsync('DELETE FROM habit_states WHERE habit_id = ?', [habitId]);
  return result.changes > 0;
};

// ==================== MONTHLY CONFIG TABLE ====================

// Create or update monthly config
export const upsertMonthlyConfig = async (month, year, configData) => {
  if (isWeb) {
    return { id: Date.now(), month, year, ...configData };
  }
  
  const { goals = '', focus_areas = '', target_habits = '', notes = '' } = configData;
  const result = await db.runAsync(
    `INSERT INTO monthly_config (month, year, goals, focus_areas, target_habits, notes) 
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(month, year) DO UPDATE SET 
       goals = excluded.goals,
       focus_areas = excluded.focus_areas,
       target_habits = excluded.target_habits,
       notes = excluded.notes,
       updated_at = datetime('now')`,
    [month, year, goals, focus_areas, target_habits, notes]
  );
  return { id: result.lastInsertRowId, month, year, ...configData };
};

// Get monthly config
export const getMonthlyConfig = async (month, year) => {
  if (isWeb) {
    return null;
  }
  
  return await db.getFirstAsync(
    'SELECT * FROM monthly_config WHERE month = ? AND year = ?',
    [month, year]
  );
};

// Get current month config
export const getCurrentMonthConfig = async () => {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  return await getMonthlyConfig(month, year);
};

// Update monthly config
export const updateMonthlyConfig = async (month, year, configData) => {
  if (isWeb) {
    return true;
  }
  
  const { goals, focus_areas, target_habits, notes } = configData;
  const result = await db.runAsync(
    'UPDATE monthly_config SET goals = ?, focus_areas = ?, target_habits = ?, notes = ?, updated_at = datetime("now") WHERE month = ? AND year = ?',
    [goals, focus_areas, target_habits, notes, month, year]
  );
  return result.changes > 0;
};

// Delete monthly config
export const deleteMonthlyConfig = async (month, year) => {
  if (isWeb) {
    return true;
  }
  
  const result = await db.runAsync('DELETE FROM monthly_config WHERE month = ? AND year = ?', [month, year]);
  return result.changes > 0;
};

// Get all monthly configs for a year
export const getYearlyConfigs = async (year) => {
  if (isWeb) {
    return [];
  }
  
  return await db.getAllAsync(
    'SELECT * FROM monthly_config WHERE year = ? ORDER BY month ASC',
    [year]
  );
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
  if (isWeb) {
    return;
  }
  
  await db.execAsync(`
    DELETE FROM habit_states;
    DELETE FROM daily_logs;
    DELETE FROM monthly_config;
    DELETE FROM habits;
  `);
};

// Export database to JSON (for backup)
export const exportDatabase = async () => {
  const habits = await getAllHabits(false);
  const dailyLogs = await getRecentDailyLogs(365);
  
  let habitStates = [];
  let monthlyConfigs = [];
  
  if (!isWeb) {
    habitStates = await db.getAllAsync('SELECT * FROM habit_states');
    monthlyConfigs = await db.getAllAsync('SELECT * FROM monthly_config');
  }
  
  return {
    habits,
    dailyLogs,
    habitStates,
    monthlyConfigs,
    exportedAt: new Date().toISOString()
  };
};

// Get database info
export const getDatabaseInfo = async () => {
  if (isWeb) {
    return {
      habits: 0,
      dailyLogs: 0,
      habitStates: 0,
      monthlyConfigs: 0
    };
  }
  
  const habitCount = await db.getFirstAsync('SELECT COUNT(*) as count FROM habits');
  const dailyLogCount = await db.getFirstAsync('SELECT COUNT(*) as count FROM daily_logs');
  const habitStateCount = await db.getFirstAsync('SELECT COUNT(*) as count FROM habit_states');
  const monthlyConfigCount = await db.getFirstAsync('SELECT COUNT(*) as count FROM monthly_config');
  
  return {
    habits: habitCount.count,
    dailyLogs: dailyLogCount.count,
    habitStates: habitStateCount.count,
    monthlyConfigs: monthlyConfigCount.count
  };
};
