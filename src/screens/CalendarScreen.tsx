import React, { useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, SafeAreaView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, fonts, radius, spacing } from '../theme';
import { useTasks } from '../hooks/useTasks';
import { Task } from '../types';
import { format, startOfWeek, addDays, isSameDay, parseISO } from 'date-fns';

export function CalendarScreen() {
  const { tasks, reload } = useTasks();

  useFocusEffect(
    React.useCallback(() => {
      reload();
    }, [reload]),
  );
  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });

  const week = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart],
  );

  // Resolve the display date for a task:
  // explicit dueDate/reminderTime first, then createdAt for voice events/reminders
  const taskDate = (t: Task): string | null => {
    if (t.dueDate) return t.dueDate;
    if (t.reminderTime) return t.reminderTime;
    if (t.source === 'voice' && (t.type === 'event' || t.type === 'remind')) return t.createdAt;
    return null;
  };

  const todaysScheduled = tasks
    .filter(t => {
      const time = taskDate(t);
      if (!time) return false;
      try { return isSameDay(parseISO(time), today); } catch { return false; }
    })
    .sort((a, b) => {
      const ta = taskDate(a) || '';
      const tb = taskDate(b) || '';
      return ta.localeCompare(tb);
    });

  const dayHasEvents = (d: Date) =>
    tasks.some(t => {
      const time = taskDate(t);
      if (!time) return false;
      try { return isSameDay(parseISO(time), d); } catch { return false; }
    });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>
          Your <Text style={styles.titleAccent}>week</Text>
        </Text>
        <Text style={styles.subtitle}>
          {format(today, 'MMMM yyyy').toUpperCase()} · WEEK {format(today, 'w')}
        </Text>

        <View style={styles.weekStrip}>
          {week.map((d, i) => {
            const isToday = isSameDay(d, today);
            return (
              <View
                key={i}
                style={[styles.dayCol, isToday && styles.dayColActive]}
              >
                <Text style={[styles.dayDow, isToday && { color: 'rgba(245,240,232,0.6)' }]}>
                  {format(d, 'EEE').toUpperCase()}
                </Text>
                <Text style={[styles.dayNum, isToday && { color: colors.paper }]}>
                  {format(d, 'd')}
                </Text>
                <View
                  style={[
                    styles.dayDot,
                    {
                      backgroundColor: isToday ? colors.accentSoft : colors.accent,
                      opacity: dayHasEvents(d) ? 1 : 0,
                    },
                  ]}
                />
              </View>
            );
          })}
        </View>

        <View style={styles.timeline}>
          {todaysScheduled.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>Open day.</Text>
              <Text style={styles.emptyBody}>
                Nothing scheduled for today. Voice-captured events and reminders will appear here.
              </Text>
            </View>
          ) : (
            todaysScheduled.map((task) => {
              const time = taskDate(task) || '';
              const borderColor =
                task.type === 'event' ? colors.sage :
                task.type === 'remind' ? colors.gold :
                colors.accent;
              return (
                <View key={task.id} style={styles.timeBlock}>
                  <Text style={styles.timeStamp}>
                    {format(parseISO(time), 'h a').toUpperCase()}
                  </Text>
                  <View style={styles.timeContent}>
                    <View style={[styles.eventCard, { borderLeftColor: borderColor }]}>
                      <Text style={styles.eventTitle}>{task.title}</Text>
                      <Text style={styles.eventSub}>
                        {format(parseISO(time), 'h:mm a')} · {task.source === 'voice' ? 'Added by voice' : 'Manual'}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  scroll: {
    paddingHorizontal: spacing.xl,
    paddingBottom: 120,
    paddingTop: spacing.lg,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 32,
    fontWeight: '300',
    letterSpacing: -0.6,
    color: colors.ink,
  },
  titleAccent: {
    fontStyle: 'italic',
    color: colors.accent,
  },
  subtitle: {
    fontFamily: fonts.mono,
    fontSize: 11,
    letterSpacing: 1.5,
    color: colors.muted,
    marginTop: 4,
  },
  weekStrip: {
    flexDirection: 'row',
    gap: 4,
    marginVertical: spacing.lg,
  },
  dayCol: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 12,
  },
  dayColActive: {
    backgroundColor: colors.ink,
  },
  dayDow: {
    fontFamily: fonts.mono,
    fontSize: 9,
    letterSpacing: 0.5,
    color: colors.muted,
  },
  dayNum: {
    fontFamily: fonts.display,
    fontSize: 18,
    color: colors.ink,
    marginTop: 4,
  },
  dayDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 4,
  },
  timeline: {
    marginTop: spacing.sm,
  },
  timeBlock: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  timeStamp: {
    fontFamily: fonts.mono,
    fontSize: 10,
    color: colors.muted,
    width: 50,
    paddingTop: 2,
    letterSpacing: 0.5,
  },
  timeContent: {
    flex: 1,
  },
  eventCard: {
    backgroundColor: colors.cream2,
    borderLeftWidth: 2,
    paddingVertical: 9,
    paddingHorizontal: 11,
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
  },
  eventTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.ink,
    fontFamily: fonts.body,
  },
  eventSub: {
    fontSize: 10,
    color: colors.muted,
    marginTop: 2,
    fontFamily: fonts.body,
  },
  empty: {
    paddingVertical: spacing.xxl,
    alignItems: 'center',
  },
  emptyTitle: {
    fontFamily: fonts.display,
    fontStyle: 'italic',
    fontSize: 22,
    color: colors.ink,
    marginBottom: 8,
  },
  emptyBody: {
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 19,
    paddingHorizontal: spacing.xl,
    fontFamily: fonts.body,
  },
});
