import { Plus } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';

export default function TrackerScreen() {
  const { habits, toggleHabitState, getHabitState, addHabit, updateHabitName } = useApp() as any;
  const { colors } = useTheme() as any;
  const [showAddInput, setShowAddInput] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');

  const now = new Date();
  const today = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
  const currentMonthNum = now.getMonth() + 1;
  const year = now.getFullYear();
  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const monthName = monthNames[currentMonthNum - 1];
  const daysInMonth = 31;
  const currentDay = now.getDate();

  const handleCellPress = (habitId: number, day: number) => {
    const date = `${year}-${String(currentMonthNum).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    toggleHabitState(habitId, date);
  };

  const getHabitStateForDay = (habitId: number, day: number) => {
    const date = `${year}-${String(currentMonthNum).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    return getHabitState(habitId, date);
  };

  const getCompletionPercentage = (habitId: number) => {
    let completed = 0;
    for (let day = 1; day <= daysInMonth; day++) {
      if (getHabitStateForDay(habitId, day)) completed++;
    }
    return Math.round((completed / daysInMonth) * 100);
  };

  const getDayCompletionPct = (day: number) => {
    if (habits.length === 0) return 0;
    let done = 0;
    habits.forEach((h: any) => { if (getHabitStateForDay(h.id, day)) done++; });
    return Math.round((done / habits.length) * 100);
  };

  const getWeeklyCompletion = (habitId: number) => {
    const todayDate = new Date();
    const dayOfWeek = todayDate.getDay();
    const startOfWeek = new Date(todayDate);
    startOfWeek.setDate(todayDate.getDate() - dayOfWeek);
    let completed = 0;
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      if (date.getMonth() === currentMonthNum - 1 && date.getFullYear() === year) {
        const dateStr = `${year}-${String(currentMonthNum).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
        if (getHabitState(habitId, dateStr)) completed++;
      }
    }
    return completed;
  };

  const getMonthlyCompletion = (habitId: number) => {
    let completed = 0;
    for (let day = 1; day <= currentDay; day++) {
      if (getHabitStateForDay(habitId, day)) completed++;
    }
    return completed;
  };

  const getOverallScore = () => {
    if (habits.length === 0) return 0;
    let totalCompleted = 0;
    const totalPossible = habits.length * currentDay;
    habits.forEach((habit: any) => {
      for (let day = 1; day <= currentDay; day++) {
        if (getHabitStateForDay(habit.id, day)) totalCompleted++;
      }
    });
    return totalPossible === 0 ? 0 : Math.round((totalCompleted / totalPossible) * 100);
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return '#10B981';
    if (score >= 40) return '#3B82F6';
    return '#EF4444';
  };

  const handleAddHabit = () => {
    if (newHabitName.trim() && habits.length < 8) {
      addHabit();
      const newId = Math.max(...habits.map((h: any) => h.id), 0) + 1;
      updateHabitName(newId, newHabitName.trim());
      setNewHabitName('');
      setShowAddInput(false);
    }
  };

  const overallScore = getOverallScore();

  // Build graph data points for days 1 to currentDay
  const graphWidth = 340;
  const graphHeight = 160;
  const graphPoints = Array.from({ length: currentDay }, (_, i) => {
    const day = i + 1;
    const pct = getDayCompletionPct(day);
    const x = (i / Math.max(currentDay - 1, 1)) * graphWidth;
    const y = graphHeight - (pct / 100) * graphHeight;
    return { x, y, pct, day };
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>

      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderColor: colors.border }}>
        <Text style={{ fontSize: 20, fontWeight: '700', color: colors.text }}>{monthName} {year}</Text>
        <TouchableOpacity onPress={() => setShowAddInput(!showAddInput)} style={{ backgroundColor: '#3B82F6', borderRadius: 8, padding: 8 }}>
          <Plus size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Add Habit Input */}
      {showAddInput && (
        <View style={{ flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: colors.card, borderBottomWidth: 1, borderColor: colors.border, gap: 8 }}>
          <TextInput
            value={newHabitName}
            onChangeText={setNewHabitName}
            placeholder="Enter habit name..."
            placeholderTextColor={colors.muted}
            autoFocus
            style={{ flex: 1, fontSize: 15, color: colors.text, paddingVertical: 8, paddingHorizontal: 12, backgroundColor: colors.background, borderRadius: 8, borderWidth: 1, borderColor: colors.border }}
          />
          <TouchableOpacity onPress={handleAddHabit} style={{ backgroundColor: '#3B82F6', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 }}>
            <Text style={{ color: '#fff', fontWeight: '600' }}>Add</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => { setNewHabitName(''); setShowAddInput(false); }}>
            <Text style={{ color: colors.muted, fontSize: 15 }}>Cancel</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Main Scrollable Content */}
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>

        {/* Habit Grid */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ height: 1400 }}>
          <View>
            {/* Header Row */}
            <View style={{ flexDirection: 'row', backgroundColor: colors.card }}>
              <View style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderBottomWidth: 1, borderColor: colors.border }}>
                <Text style={{ fontSize: 11, color: colors.muted, fontWeight: '600' }}>Day</Text>
              </View>
              {habits.map((habit: any) => (
                <View key={habit.id} style={{ width: 52, height: 44, alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderBottomWidth: 1, borderColor: colors.border, paddingHorizontal: 2 }}>
                  <Text style={{ fontSize: 11, fontWeight: '600', color: colors.text, textAlign: 'center' }} numberOfLines={1}>{habit.name}</Text>
                </View>
              ))}
            </View>

            {/* Day Rows */}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
              const isToday = day === currentDay;
              const isFuture = day > currentDay;
              const isDarkMode = colors.background === '#1A1A1A';
              return (
                <View key={day} style={{ flexDirection: 'row', backgroundColor: isToday ? (isDarkMode ? '#1E3A5F' : '#EFF6FF') : colors.background, opacity: isFuture ? 0.4 : 1 }}>
                  <View style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderBottomWidth: 1, borderColor: colors.border }}>
                    <Text style={{ fontSize: 13, fontWeight: isToday ? '800' : '500', color: isToday ? '#3B82F6' : colors.text }}>{day}</Text>
                  </View>
                  {habits.map((habit: any) => {
                    const isCompleted = getHabitStateForDay(habit.id, day);
                    return (
                      <TouchableOpacity
                        key={habit.id}
                        onPress={() => !isFuture && handleCellPress(habit.id, day)}
                        style={{ width: 52, height: 44, alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderBottomWidth: 1, borderColor: colors.border, backgroundColor: isCompleted ? '#3B82F6' : 'transparent' }}
                      >
                        {isCompleted && <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>✓</Text>}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              );
            })}

            {/* Completion % Row */}
            <View style={{ flexDirection: 'row', backgroundColor: colors.card }}>
              <View style={{ width: 44, height: 36, alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderTopWidth: 1, borderColor: colors.border }}>
                <Text style={{ fontSize: 11, color: colors.muted }}>%</Text>
              </View>
              {habits.map((habit: any) => (
                <View key={habit.id} style={{ width: 52, height: 36, alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderTopWidth: 1, borderColor: colors.border }}>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: '#3B82F6' }}>{getCompletionPercentage(habit.id)}%</Text>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>

        {/* ── MONTHLY PROGRESS GRAPH ── */}
        <View style={{ marginHorizontal: 16, marginTop: 20, marginBottom: 8 }}>
          <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 4 }}>📈 Monthly Progress</Text>
          <Text style={{ fontSize: 12, color: colors.muted, marginBottom: 12 }}>Overall habit completion per day</Text>

          <View style={{ backgroundColor: '#0F172A', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#1E293B' }}>

            {/* Today's score */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <Text style={{ fontSize: 13, color: '#94A3B8' }}>Today's completion</Text>
              <Text style={{ fontSize: 20, fontWeight: '800', color: getScoreColor(getDayCompletionPct(currentDay)) }}>
                {getDayCompletionPct(currentDay)}%
              </Text>
            </View>

            {/* Graph */}
            <View style={{ height: graphHeight + 30, position: 'relative' }}>

              {/* Y axis grid lines */}
              {[0, 25, 50, 75, 100].map((pct) => {
                const y = graphHeight - (pct / 100) * graphHeight;
                return (
                  <View key={pct} style={{ position: 'absolute', left: 0, right: 0, top: y, flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={{ fontSize: 9, color: '#475569', width: 28, textAlign: 'right', marginRight: 6 }}>{pct}%</Text>
                    <View style={{ flex: 1, height: 1, backgroundColor: '#1E293B' }} />
                  </View>
                );
              })}

              {/* Graph area */}
              <View style={{ position: 'absolute', left: 34, right: 0, top: 0, height: graphHeight }}>

                {/* Lines between dots */}
                {graphPoints.map((point, i) => {
                  if (i === 0) return null;
                  const prev = graphPoints[i - 1];
                  const dx = point.x - prev.x;
                  const dy = point.y - prev.y;
                  const length = Math.sqrt(dx * dx + dy * dy);
                  const angle = Math.atan2(dy, dx) * (180 / Math.PI);
                  return (
                    <View
                      key={`line-${i}`}
                      style={{
                        position: 'absolute',
                        left: prev.x,
                        top: prev.y,
                        width: length,
                        height: 2,
                        backgroundColor: '#3B82F6',
                        opacity: 0.7,
                        transform: [{ rotate: `${angle}deg` }],
                        transformOrigin: '0% 50%',
                      }}
                    />
                  );
                })}

                {/* Dots */}
                {graphPoints.map((point, i) => {
                  const dotColor = point.pct >= 70 ? '#10B981' : point.pct >= 40 ? '#3B82F6' : point.pct === 0 ? '#EF4444' : '#F59E0B';
                  return (
                    <View
                      key={`dot-${i}`}
                      style={{
                        position: 'absolute',
                        left: point.x - 6,
                        top: point.y - 6,
                        width: 12,
                        height: 12,
                        borderRadius: 6,
                        backgroundColor: dotColor,
                        borderWidth: 2,
                        borderColor: '#fff',
                        shadowColor: dotColor,
                        shadowOffset: { width: 0, height: 0 },
                        shadowOpacity: 1,
                        shadowRadius: 6,
                        elevation: 4,
                      }}
                    />
                  );
                })}
              </View>

              {/* X axis day labels */}
              <View style={{ position: 'absolute', left: 34, right: 0, top: graphHeight + 8, flexDirection: 'row', justifyContent: 'space-between' }}>
                {[1, 5, 10, 15, 20, 25, currentDay].map((d) => (
                  <Text key={d} style={{ fontSize: 9, color: '#475569' }}>{d}</Text>
                ))}
              </View>
            </View>

            {/* Legend */}
            <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 16, marginTop: 8 }}>
              {[['#10B981', '≥70%'], ['#3B82F6', '40-70%'], ['#F59E0B', '<40%'], ['#EF4444', '0%']].map(([color, label]) => (
                <View key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
                  <Text style={{ fontSize: 10, color: '#64748B' }}>{label}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* ── PROGRESS ANALYTICS ── */}
        <View style={{ padding: 16 }}>

          {/* Overall Score */}
          <View style={{ backgroundColor: colors.card, borderRadius: 16, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: colors.border, alignItems: 'center' }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 16, alignSelf: 'flex-start' }}>📊 Overall Score</Text>
            <View style={{ width: 130, height: 130, borderRadius: 65, borderWidth: 10, borderColor: getScoreColor(overallScore), alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
              <Text style={{ fontSize: 36, fontWeight: '900', color: getScoreColor(overallScore) }}>{overallScore}%</Text>
            </View>
            <Text style={{ fontSize: 13, color: colors.muted, marginTop: 12, textAlign: 'center' }}>
              {habits.length > 0 ? `${currentDay} days tracked · ${habits.length} habits` : 'Add habits to start tracking'}
            </Text>
          </View>

          {/* Weekly Progress */}
          <View style={{ backgroundColor: colors.card, borderRadius: 16, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: colors.border }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 16 }}>📅 This Week</Text>
            {habits.length === 0 ? (
              <Text style={{ fontSize: 14, color: colors.muted, textAlign: 'center' }}>No habits yet</Text>
            ) : habits.map((habit: any) => {
              const done = getWeeklyCompletion(habit.id);
              const pct = Math.round((done / 7) * 100);
              return (
                <View key={habit.id} style={{ marginBottom: 14 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                    <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>{habit.name}</Text>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#3B82F6' }}>{done}/7 days</Text>
                  </View>
                  <View style={{ height: 10, backgroundColor: colors.background, borderRadius: 99, overflow: 'hidden', borderWidth: 1, borderColor: colors.border }}>
                    <View style={{ height: 10, backgroundColor: '#3B82F6', borderRadius: 99, width: `${pct}%` }} />
                  </View>
                </View>
              );
            })}
          </View>

          {/* Monthly Progress */}
          <View style={{ backgroundColor: colors.card, borderRadius: 16, padding: 20, marginBottom: 32, borderWidth: 1, borderColor: colors.border }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 16 }}>📆 This Month</Text>
            {habits.length === 0 ? (
              <Text style={{ fontSize: 14, color: colors.muted, textAlign: 'center' }}>No habits yet</Text>
            ) : habits.map((habit: any) => {
              const done = getMonthlyCompletion(habit.id);
              const pct = currentDay > 0 ? Math.round((done / currentDay) * 100) : 0;
              return (
                <View key={habit.id} style={{ marginBottom: 14 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                    <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>{habit.name}</Text>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#10B981' }}>{done}/{currentDay} days</Text>
                  </View>
                  <View style={{ height: 10, backgroundColor: colors.background, borderRadius: 99, overflow: 'hidden', borderWidth: 1, borderColor: colors.border }}>
                    <View style={{ height: 10, backgroundColor: '#10B981', borderRadius: 99, width: `${pct}%` }} />
                  </View>
                </View>
              );
            })}
          </View>

        </View>
      </ScrollView>
    </View>
  );
}