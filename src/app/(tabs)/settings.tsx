import { useState } from 'react';
import { ScrollView, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

export default function SettingsScreen() {
  const { isDark, toggleTheme, colors } = useTheme() as any;
  const [habits, setHabits] = useState([
    { id: 1, name: 'Exercise', color: '#3B82F6' },
    { id: 2, name: 'Read', color: '#10B981' },
    { id: 3, name: 'Water', color: '#F59E0B' },
  ]);
  const [newHabit, setNewHabit] = useState('');

  const addHabit = () => {
    if (!newHabit.trim() || habits.length >= 8) return;
    setHabits(prev => [...prev, { id: Date.now(), name: newHabit.trim(), color: '#3B82F6' }]);
    setNewHabit('');
  };

  const deleteHabit = (id) => {
    setHabits(prev => prev.filter(h => h.id !== id));
  };

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ padding: 20 }}>

        {/* Header */}
        <Text style={{ fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: 2 }}>Settings</Text>
        <Text style={{ fontSize: 13, color: colors.muted, marginBottom: 24 }}>Manage your habits and preferences</Text>

        {/* Habits Section */}
        <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 12 }}>📋 My Habits</Text>

        {habits.map(h => (
          <View key={h.id} style={{ backgroundColor: colors.card, borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: colors.border, flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ width: 12, height: 12, borderRadius: 99, backgroundColor: h.color, marginRight: 12 }} />
            <Text style={{ flex: 1, fontSize: 15, color: colors.text }}>{h.name}</Text>
            <TouchableOpacity onPress={() => deleteHabit(h.id)}>
              <Text style={{ color: colors.error, fontSize: 20, fontWeight: '600' }}>×</Text>
            </TouchableOpacity>
          </View>
        ))}

        {/* Add Habit */}
        {habits.length < 8 && (
          <View style={{ backgroundColor: colors.card, borderRadius: 14, padding: 14, marginBottom: 24, borderWidth: 1, borderColor: colors.border, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <TextInput
              value={newHabit}
              onChangeText={setNewHabit}
              placeholder="Add new habit..."
              placeholderTextColor={colors.muted}
              style={{ flex: 1, fontSize: 15, color: colors.text }}
            />
            <TouchableOpacity onPress={addHabit} style={{ backgroundColor: colors.accent, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 }}>
              <Text style={{ color: '#fff', fontWeight: '600', fontSize: 14 }}>Add</Text>
            </TouchableOpacity>
          </View>
        )}

        {habits.length >= 8 && (
          <Text style={{ fontSize: 12, color: colors.error, marginBottom: 24 }}>Maximum 8 habits reached</Text>
        )}

        {/* Appearance */}
        <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 12 }}>🎨 Appearance</Text>
        <View style={{ backgroundColor: colors.card, borderRadius: 14, padding: 16, marginBottom: 24, borderWidth: 1, borderColor: colors.border }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontSize: 15, color: colors.text }}>Dark Mode</Text>
            <Switch value={isDark} onValueChange={toggleTheme} trackColor={{ true: colors.accent }} />
          </View>
        </View>

        {/* About */}
        <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 12 }}>ℹ️ About</Text>
        <View style={{ backgroundColor: colors.card, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: colors.border, marginBottom: 40 }}>
          <Text style={{ fontSize: 15, fontWeight: '600', color: colors.text, marginBottom: 4 }}>GridLife</Text>
          <Text style={{ fontSize: 13, color: colors.muted, marginBottom: 8 }}>Version 1.0.0</Text>
          <Text style={{ fontSize: 13, color: colors.muted }}>Focused, distraction-free habit tracking.</Text>
        </View>

      </View>
    </ScrollView>
  );
}