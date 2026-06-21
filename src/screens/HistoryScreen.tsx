import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, SafeAreaView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';
import { colors, fonts, radius, spacing } from '../theme';
import { Task, TaskType } from '../types';
import { storage } from '../services/storage';

const iconMap: Record<TaskType, { name: string; bg: string; color: string }> = {
  remind: { name: 'bell', bg: 'rgba(201, 162, 75, 0.2)', color: '#8a6d2a' },
  event: { name: 'calendar', bg: 'rgba(107, 124, 92, 0.15)', color: colors.sage },
  todo: { name: 'check-square', bg: 'rgba(232, 85, 58, 0.12)', color: colors.accent },
};

interface Session {
  transcript: string;
  tasks: Task[];
  createdAt: string;
}

function formatSessionDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function typeLabel(type: TaskType): string {
  if (type === 'remind') return 'Reminder';
  if (type === 'event') return 'Calendar';
  return 'Todo';
}

function taskDetail(task: Task): string {
  const label = typeLabel(task.type);
  if (task.reminderTime) {
    const d = new Date(task.reminderTime);
    const day = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    return `${label} · ${day} · ${time}`;
  }
  if (task.dueDate) {
    const d = new Date(task.dueDate);
    const day = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    return `${label} · ${day}`;
  }
  return `${label} · No date`;
}

export function HistoryScreen() {
  const [sessions, setSessions] = useState<Session[]>([]);

  useFocusEffect(
    useCallback(() => {
      storage.getTasks().then((tasks) => {
        const voiceTasks = tasks.filter(t => t.source === 'voice' && t.rawTranscript);
        const map = new Map<string, Task[]>();
        for (const t of voiceTasks) {
          const key = t.rawTranscript!;
          if (!map.has(key)) map.set(key, []);
          map.get(key)!.push(t);
        }
        const built: Session[] = [];
        map.forEach((taskList, transcript) => {
          const sorted = [...taskList].sort(
            (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
          );
          built.push({ transcript, tasks: sorted, createdAt: sorted[0].createdAt });
        });
        built.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setSessions(built);
      });
    }, []),
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>History</Text>
          <Text style={styles.headerSub}>Past voice notes</Text>
        </View>

        {sessions.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Icon name="clock" size={28} color={colors.muted} />
            </View>
            <Text style={styles.emptyTitle}>No voice notes yet</Text>
            <Text style={styles.emptyBody}>Tap the mic to capture your first note.</Text>
          </View>
        ) : (
          sessions.map((session, si) => (
            <View key={si} style={styles.session}>
              <View style={styles.sessionHeader}>
                <View style={styles.badge}>
                  <Icon name="zap" size={9} color={colors.accent} />
                  <Text style={styles.badgeText}>AI · PARSED</Text>
                </View>
                <Text style={styles.sessionDate}>{formatSessionDate(session.createdAt)}</Text>
              </View>

              <Text style={styles.headline}>
                Found{' '}
                <Text style={styles.headlineAccent}>
                  {session.tasks.length} thing{session.tasks.length !== 1 ? 's' : ''}
                </Text>
                {'\n'}in your note.
              </Text>

              <View style={styles.quoteBox}>
                <Text style={styles.quoteMark}>"</Text>
                <Text style={styles.quote}>{session.transcript}</Text>
              </View>

              <View style={styles.sectionLabel}>
                <Text style={styles.sectionLabelText}>EXTRACTED</Text>
                <View style={styles.sectionLine} />
              </View>

              {session.tasks.map((task, ti) => {
                const icon = iconMap[task.type];
                return (
                  <View key={ti} style={styles.item}>
                    <View style={[styles.itemIcon, { backgroundColor: icon.bg }]}>
                      <Icon name={icon.name} size={14} color={icon.color} />
                    </View>
                    <View style={styles.itemBody}>
                      <Text style={styles.itemTitle}>{task.title}</Text>
                      <Text style={styles.itemDetail}>{taskDetail(task)}</Text>
                    </View>
                    <View style={[styles.doneTag, task.done && styles.doneTagActive]}>
                      <Icon
                        name={task.done ? 'check-circle' : 'circle'}
                        size={13}
                        color={task.done ? colors.sage : colors.muted}
                      />
                    </View>
                  </View>
                );
              })}

              {si < sessions.length - 1 && <View style={styles.divider} />}
            </View>
          ))
        )}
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
    paddingTop: spacing.sm,
  },
  header: {
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  headerTitle: {
    fontFamily: fonts.display,
    fontSize: 26,
    fontWeight: '300',
    color: colors.ink,
    letterSpacing: -0.4,
  },
  headerSub: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 1.5,
    marginTop: 2,
    textTransform: 'uppercase',
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 80,
    gap: 10,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.cream2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  emptyTitle: {
    fontFamily: fonts.display,
    fontSize: 17,
    fontWeight: '400',
    color: colors.ink,
  },
  emptyBody: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 18,
  },
  session: {
    marginBottom: spacing.xl,
  },
  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.ink,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 20,
  },
  badgeText: {
    color: colors.paper,
    fontFamily: fonts.mono,
    fontSize: 8,
    letterSpacing: 1.5,
  },
  sessionDate: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 0.5,
  },
  headline: {
    fontFamily: fonts.display,
    fontSize: 24,
    fontWeight: '300',
    letterSpacing: -0.5,
    lineHeight: 30,
    color: colors.ink,
    marginTop: spacing.xs,
  },
  headlineAccent: {
    fontStyle: 'italic',
    color: colors.accent,
  },
  quoteBox: {
    backgroundColor: colors.cream2,
    borderLeftWidth: 2,
    borderLeftColor: colors.accent,
    padding: spacing.md,
    marginVertical: spacing.md,
    borderRadius: 8,
    flexDirection: 'row',
    gap: 4,
  },
  quoteMark: {
    fontSize: 26,
    color: colors.accent,
    lineHeight: 22,
    fontFamily: fonts.display,
  },
  quote: {
    flex: 1,
    fontFamily: fonts.display,
    fontStyle: 'italic',
    fontSize: 13,
    lineHeight: 19,
    color: colors.ink2,
  },
  sectionLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.sm,
  },
  sectionLabelText: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 1.5,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.line,
  },
  item: {
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 12,
    marginBottom: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  itemIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemBody: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 17,
    color: colors.ink,
    fontFamily: fonts.body,
  },
  itemDetail: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 2,
    fontFamily: fonts.body,
  },
  doneTag: {
    padding: 2,
  },
  doneTagActive: {},
  divider: {
    height: 1,
    backgroundColor: colors.line,
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
});
