import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, fonts, radius, spacing, shadows } from '../theme';
import { useTasks } from '../hooks/useTasks';
import { TaskItem } from '../components/TaskItem';
import { storage, AppSettings, defaultSettings } from '../services/storage';
import { format } from 'date-fns';

type Filter = 'pending' | 'done' | 'all';

export function HomeScreen({ navigation }: any) {
  const { tasks, toggleTask, reload } = useTasks();
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');

  useFocusEffect(
    useCallback(() => {
      reload();
      storage.getSettings().then(setSettings);
    }, [reload]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  };

  const today = new Date();
  const greeting = (() => {
    const h = today.getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  })();

  const todoCount = tasks.filter(t => !t.done).length;
  const doneCount = tasks.filter(t => t.done).length;

  const filteredTasks = filter === 'done'
    ? tasks.filter(t => t.done)
    : filter === 'pending'
    ? tasks.filter(t => !t.done)
    : tasks;

  const filterLabel = filter === 'done' ? 'Done tasks' : filter === 'pending' ? 'Pending tasks' : "Today's flow";

  const toggleFilter = (f: Filter) => setFilter(prev => prev === f ? 'all' : f);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />
        }
      >
        <View style={styles.header}>
          <Text style={styles.day}>{format(today, "EEEE · h:mm a")}</Text>
          <Text style={styles.greeting}>
            {greeting},{'\n'}
            <Text style={styles.name}>{settings.userName}</Text>
            <Text style={styles.period}>.</Text>
          </Text>
        </View>

        <View style={styles.statsRow}>
          <TouchableOpacity
            style={[styles.statCard, styles.statCardDark, filter === 'pending' && styles.statCardActive]}
            onPress={() => toggleFilter('pending')}
            activeOpacity={0.8}
          >
            <Text style={[styles.statNum, { color: colors.paper }]}>{todoCount}</Text>
            <Text style={[styles.statLabel, { color: 'rgba(245,240,232,0.6)' }]}>Today</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.statCard, filter === 'done' && styles.statCardSelected]}
            onPress={() => toggleFilter('done')}
            activeOpacity={0.8}
          >
            <Text style={styles.statNum}>{doneCount}</Text>
            <Text style={styles.statLabel}>Done</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.statCard, filter === 'all' && styles.statCardSelected]}
            onPress={() => toggleFilter('all')}
            activeOpacity={0.8}
          >
            <Text style={styles.statNum}>{tasks.length}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{filterLabel}</Text>
          <Text style={styles.sectionMeta}>{filteredTasks.length} ITEMS</Text>
        </View>

        {filteredTasks.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Quiet here.</Text>
            <Text style={styles.emptyBody}>
              Tap the orange microphone below and tell Say-AI what's on your mind.
            </Text>
          </View>
        ) : (
          filteredTasks.map(task => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={() => toggleTask(task.id)}
              onPress={() => navigation.navigate('TaskDetail', { taskId: task.id })}
            />
          ))
        )}

        <TouchableOpacity
          style={styles.cta}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('Recording')}
        >
          <Text style={styles.ctaText}>Tap the mic to capture anything →</Text>
        </TouchableOpacity>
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
  },
  header: {
    marginTop: spacing.sm,
  },
  day: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.muted,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  greeting: {
    fontFamily: fonts.display,
    fontSize: 32,
    fontWeight: '300',
    lineHeight: 36,
    letterSpacing: -1,
    color: colors.ink,
    marginTop: 6,
  },
  name: {
    fontStyle: 'italic',
    color: colors.accent,
    fontWeight: '400',
  },
  period: {
    color: colors.ink,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: spacing.lg,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.cream2,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.line,
  },
  statCardDark: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  statCardSelected: {
    borderColor: colors.accent,
    borderWidth: 1.5,
  },
  statCardActive: {
    borderColor: colors.accentSoft,
    borderWidth: 1.5,
  },
  statNum: {
    fontFamily: fonts.display,
    fontSize: 26,
    fontWeight: '400',
    lineHeight: 28,
    color: colors.ink,
  },
  statLabel: {
    fontSize: 9,
    color: colors.muted,
    marginTop: 4,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    fontWeight: '500',
    fontFamily: fonts.body,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: 17,
    fontWeight: '500',
    letterSpacing: -0.2,
    color: colors.ink,
  },
  sectionMeta: {
    fontFamily: fonts.mono,
    fontSize: 9,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  empty: {
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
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
    fontFamily: fonts.body,
  },
  cta: {
    marginTop: spacing.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.line,
    borderRadius: 14,
    alignItems: 'center',
  },
  ctaText: {
    fontFamily: fonts.display,
    fontStyle: 'italic',
    fontSize: 14,
    color: colors.ink2,
  },
});
