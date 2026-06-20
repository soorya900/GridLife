import { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const today = new Date();
const todayDate = today.getDate();

function getDayName(year, month, day) {
  return DAYS[new Date(year, month, day).getDay()];
}

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

export default function JournalScreen() {
  const { colors } = useTheme() as any;
  const year = 2026;
  const month = 5; // June
  const daysInMonth = getDaysInMonth(year, month);
  const [moments, setMoments] = useState({});
  const [sleep, setSleep] = useState({});

  const updateMoment = (day, text) => {
    if (text.length <= 120) {
      setMoments(prev => ({ ...prev, [day]: text }));
    }
  };

  const updateSleep = (day, text) => {
    setSleep(prev => ({ ...prev, [day]: text }));
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ padding: 16 }}>

        {/* Header */}
        <Text style={{ fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: 2 }}>
          June Journal
        </Text>
        <Text style={{ fontSize: 13, color: colors.muted, marginBottom: 20 }}>
          One moment per day — don't let the month blur together
        </Text>

        {/* Day Cards */}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const isToday = day === todayDate;
          const dayName = getDayName(year, month, day);
          const isFuture = day > todayDate;

          return (
            <View
              key={day}
              style={{
                backgroundColor: colors.card,
                borderRadius: 14,
                padding: 14,
                marginBottom: 10,
                borderWidth: 1,
                borderColor: isToday ? colors.accent : colors.border,
                borderLeftWidth: isToday ? 4 : 1,
                opacity: isFuture ? 0.5 : 1,
              }}>

              {/* Top Row */}
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={{ fontSize: isToday ? 17 : 15, fontWeight: '700', color: isToday ? colors.accent : colors.text }}>
                    {dayName}, Jun {day}
                  </Text>
                  {isToday && (
                    <View style={{ backgroundColor: colors.accent, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 2 }}>
                      <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>TODAY</Text>
                    </View>
                  )}
                </View>

                {/* Sleep Badge */}
                <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 }}>
                  <Text style={{ fontSize: 13, marginRight: 4 }}>💤</Text>
                  <TextInput
                    value={sleep[day] || ''}
                    onChangeText={v => updateSleep(day, v)}
                    placeholder="—"
                    keyboardType="decimal-pad"
                    editable={!isFuture}
                    style={{ fontSize: 13, color: colors.text, width: 30, textAlign: 'center' }}
                  />
                  {sleep[day] ? <Text style={{ fontSize: 12, color: colors.muted }}>h</Text> : null}
                </View>
              </View>

              {/* Moment Input */}
              <TextInput
                value={moments[day] || ''}
                onChangeText={v => updateMoment(day, v)}
                placeholder={isFuture ? '...' : 'What made today special?'}
                placeholderTextColor={colors.muted}
                editable={!isFuture}
                style={{
                  fontSize: 14,
                  color: colors.text,
                  borderBottomWidth: isFuture ? 0 : 1,
                  borderBottomColor: colors.border,
                  paddingBottom: 4,
                }}
              />

              {/* Character count for today */}
              {isToday && (
                <Text style={{ fontSize: 11, color: colors.muted, textAlign: 'right', marginTop: 4 }}>
                  {(moments[day] || '').length}/120
                </Text>
              )}
            </View>
          );
        })}

      </View>
    </ScrollView>
  );
}