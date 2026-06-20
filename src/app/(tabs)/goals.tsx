import { useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';

export default function GoalsScreen() {
  const { habits, habitStates, toggleHabitState, getHabitState, getHabitCompletionCount, addHabit, deleteHabit, updateHabitName } = useApp() as any;
  const { colors } = useTheme() as any;
  const [wins, setWins] = useState(['', '', '']);
  const [intention, setIntention] = useState('');
  const [targets, setTargets] = useState({ 1: 30, 2: 30, 3: 30 });

  const today = new Date();
  const todayKey = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
  const currentMonth = today.getMonth() + 1;
  const currentYear = today.getFullYear();

  const toggleToday = (habitId: number) => {
    toggleHabitState(habitId, todayKey);
  };

  const updateTarget = (habitId: number, value: string) => {
    setTargets(prev => ({ ...prev, [habitId]: parseInt(value) || 30 }));
  };

  const addGoal = () => {
    if (habits.length >= 6) return;
    addHabit();
    setTargets(prev => ({ ...prev, [Math.max(...Object.keys(prev).map(Number), 0) + 1]: 30 }));
  };

  const deleteGoal = (habitId: number) => {
    deleteHabit(habitId);
    setTargets((prev: any) => {
      const newTargets = { ...prev };
      delete newTargets[habitId];
      return newTargets;
    });
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ padding: 20 }}>

        {/* Header */}
        <Text style={{ fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: 2 }}>
          June Goals
        </Text>
        <Text style={{ fontSize: 13, color: colors.muted, marginBottom: 24 }}>
          Check off today's habits to fill your monthly goals
        </Text>

        {/* Last Month's Wins */}
        <View style={{ backgroundColor: '#FFFBEB', borderRadius: 16, padding: 16, marginBottom: 24, borderWidth: 1, borderColor: '#FDE68A' }}>
          <Text style={{ fontSize: 15, fontWeight: '700', color: '#92400E', marginBottom: 14 }}>
            🏆 Last Month's Wins
          </Text>
          {['🥇', '🥈', '🥉'].map((medal, i) => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
              <Text style={{ fontSize: 20, marginRight: 10 }}>{medal}</Text>
              <TextInput
                value={wins[i]}
                onChangeText={v => { const w = [...wins]; w[i] = v; setWins(w); }}
                placeholder="Write a win..."
                placeholderTextColor="#D97706"
                style={{ flex: 1, fontSize: 14, color: '#78350F', borderBottomWidth: 1, borderBottomColor: '#FDE68A', paddingBottom: 4 }}
              />
            </View>
          ))}
        </View>

        {/* Monthly Goals */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text }}>🎯 This Month's Goals</Text>
          <Text style={{ fontSize: 12, color: colors.muted }}>Tap ✓ to log today</Text>
        </View>

        {habits.map((habit: any) => {
          const current = getHabitCompletionCount(habit.id, currentMonth, currentYear);
          const target = (targets as any)[habit.id] || 30;
          const pct = Math.min(Math.round((current / target) * 100), 100);
          const doneToday = getHabitState(habit.id, todayKey);

          return (
            <View key={habit.id} style={{ backgroundColor: colors.card, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: colors.border }}>
              
              {/* Title Row */}
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                <TextInput
                  value={habit.name}
                  onChangeText={v => updateHabitName(habit.id, v)}
                  style={{ flex: 1, fontSize: 15, fontWeight: '600', color: colors.text }}
                />
                {/* Today checkbox */}
                <TouchableOpacity
                  onPress={() => toggleToday(habit.id)}
                  style={{
                    width: 32, height: 32, borderRadius: 8,
                    backgroundColor: doneToday ? colors.accent : colors.card,
                    borderWidth: doneToday ? 0 : 1,
                    borderColor: colors.border,
                    alignItems: 'center', justifyContent: 'center',
                    marginLeft: 8
                  }}>
                  <Text style={{ color: doneToday ? '#fff' : colors.muted, fontSize: 16 }}>✓</Text>
                </TouchableOpacity>
                {/* Delete button */}
                <TouchableOpacity onPress={() => deleteGoal(habit.id)} style={{ marginLeft: 8 }}>
                  <Text style={{ color: colors.error, fontSize: 18, fontWeight: '600' }}>×</Text>
                </TouchableOpacity>
              </View>

              {/* Progress Bar */}
              <View style={{ height: 8, backgroundColor: colors.card, borderRadius: 99, marginBottom: 8, overflow: 'hidden' }}>
                <View style={{ height: 8, backgroundColor: pct >= 100 ? colors.success : colors.accent, borderRadius: 99, width: `${pct}%` }} />
              </View>

              {/* Stats Row */}
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={{ fontSize: 13, color: colors.muted }}>
                  {current} / {' '}
                </Text>
                <TextInput
                  value={String(target)}
                  onChangeText={v => updateTarget(habit.id, v)}
                  keyboardType="numeric"
                  style={{ fontSize: 13, color: colors.muted, borderBottomWidth: 1, borderBottomColor: colors.border, minWidth: 28, textAlign: 'center' }}
                />
                <Text style={{ fontSize: 13, color: colors.muted }}> days</Text>
                <View style={{ flex: 1 }} />
                <Text style={{ fontSize: 13, fontWeight: '700', color: pct >= 100 ? colors.success : colors.accent }}>
                  {pct >= 100 ? '✓ Complete!' : `${pct}%`}
                </Text>
              </View>
            </View>
          );
        })}

        {/* Add Goal Button */}
        {habits.length < 6 && (
          <TouchableOpacity
            onPress={addGoal}
            style={{ borderWidth: 1.5, borderColor: colors.accent, borderStyle: 'dashed', borderRadius: 16, padding: 14, alignItems: 'center', marginBottom: 24 }}>
            <Text style={{ color: colors.accent, fontSize: 14, fontWeight: '600' }}>+ Add Goal</Text>
          </TouchableOpacity>
        )}

        {/* Monthly Intention */}
        <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 12 }}>✨ This Month's Intention</Text>
        <View style={{ backgroundColor: colors.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: colors.border, marginBottom: 8 }}>
          <TextInput
            value={intention}
            onChangeText={v => v.length <= 300 && setIntention(v)}
            placeholder="This month I want to focus on..."
            placeholderTextColor={colors.muted}
            multiline
            style={{ fontSize: 14, color: colors.text, minHeight: 80, lineHeight: 22 }}
          />
        </View>
        <Text style={{ fontSize: 12, color: colors.muted, textAlign: 'right', marginBottom: 40 }}>
          {intention.length}/300
        </Text>

      </View>
    </ScrollView>
  );
}