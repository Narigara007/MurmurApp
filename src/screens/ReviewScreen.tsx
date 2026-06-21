import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { colors, fonts, radius, spacing } from '../theme';
import { ParsedItem, Task, TaskType } from '../types';
import { useTasks } from '../hooks/useTasks';
import { storage } from '../services/storage';
import { calendarService } from '../services/calendarService';
import { notificationService } from '../services/notificationService';

const iconMap: Record<TaskType, { name: string; bg: string; color: string }> = {
  remind: { name: 'bell', bg: 'rgba(201, 162, 75, 0.2)', color: '#8a6d2a' },
  event: { name: 'calendar', bg: 'rgba(107, 124, 92, 0.15)', color: colors.sage },
  todo: { name: 'check-square', bg: 'rgba(232, 85, 58, 0.12)', color: colors.accent },
};

export function ReviewScreen({ navigation, route }: any) {
  const { parsedItems, rawTranscript } = route.params as {
    parsedItems: ParsedItem[];
    rawTranscript: string;
  };
  const { addTasks } = useTasks();
  const [items, setItems] = useState<ParsedItem[]>(parsedItems);
  const [submitting, setSubmitting] = useState(false);

  const removeItem = (idx: number) => {
    setItems(items.filter((_, i) => i !== idx));
  };

  const confirmAll = async () => {
    if (items.length === 0) {
      navigation.popToTop();
      return;
    }
    setSubmitting(true);
    const settings = await storage.getSettings();

    const tasks: Task[] = await Promise.all(
      items.map(async (item) => {
        let calendarEventId: string | undefined;
        let notificationId: string | undefined;

        if (item.type === 'event' && settings.syncToCalendar) {
          const id = await calendarService.syncEvent(item);
          if (id) calendarEventId = id;
        }
        if (item.type === 'remind' && settings.createReminders) {
          const id = await notificationService.scheduleReminder(item);
          if (id) notificationId = id;
        }
        // Also fire a push notification for timed events so user gets alerted
        if (item.type === 'event' && settings.createReminders && (item.startTime || item.dueDate)) {
          const eventTime = item.startTime || item.dueDate!;
          if (new Date(eventTime).getTime() > Date.now()) {
            const id = await notificationService.scheduleReminder({
              ...item,
              type: 'remind',
              reminderTime: eventTime,
              detail: `Event at ${new Date(eventTime).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`,
            });
            if (id) notificationId = id;
          }
        }

        const pills = [];
        if (item.type === 'remind' && item.reminderTime) {
          pills.push({
            type: 'reminder' as const,
            label: `REMIND ${formatShortTime(item.reminderTime)}`,
          });
        }
        if (item.type === 'event' && (item.startTime || item.dueDate)) {
          pills.push({
            type: 'calendar' as const,
            label: `CAL · ${formatShortTime(item.startTime || item.dueDate!)}`,
          });
        }
        if (item.type === 'todo') {
          pills.push({ type: 'time' as const, label: 'NEW' });
        }

        return {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          type: item.type,
          title: item.title,
          detail: item.detail,
          dueDate: item.type === 'event' ? (item.startTime || item.dueDate) : item.dueDate,
          reminderTime: item.reminderTime,
          pills,
          done: false,
          createdAt: new Date().toISOString(),
          source: 'voice' as const,
          rawTranscript,
          calendarEventId,
          notificationId,
        };
      }),
    );

    await addTasks(tasks);
    setSubmitting(false);
    navigation.popToTop();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
          <Icon name="arrow-left" size={14} color={colors.muted} />
          <Text style={styles.backText}>BACK</Text>
        </TouchableOpacity>

        <View style={styles.badgeRow}>
          <View style={styles.badge}>
            <Icon name="zap" size={10} color={colors.accent} />
            <Text style={styles.badgeText}>AI · PARSED</Text>
          </View>
        </View>

        <Text style={styles.headline}>
          Found <Text style={styles.headlineAccent}>{items.length} thing{items.length !== 1 ? 's' : ''}</Text>{'\n'}
          in your note.
        </Text>

        <View style={styles.quoteBox}>
          <Text style={styles.quoteMark}>"</Text>
          <Text style={styles.quote}>{rawTranscript}</Text>
        </View>

        <View style={styles.sectionLabel}>
          <Text style={styles.sectionLabelText}>EXTRACTED</Text>
          <View style={styles.sectionLine} />
        </View>

        {items.map((item, idx) => {
          const icon = iconMap[item.type];
          return (
            <View key={idx} style={styles.item}>
              <View style={[styles.itemIcon, { backgroundColor: icon.bg }]}>
                <Icon name={icon.name} size={14} color={icon.color} />
              </View>
              <View style={styles.itemBody}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={styles.itemDetail}>{item.detail}</Text>
              </View>
              <TouchableOpacity onPress={() => removeItem(idx)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Icon name="x" size={16} color={colors.muted} />
              </TouchableOpacity>
            </View>
          );
        })}

        {items.length === 0 && (
          <Text style={styles.empty}>All items removed. Going back...</Text>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.btn, styles.btnSecondary]}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.btnSecondaryText}>Re-record</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.btn, styles.btnPrimary, submitting && { opacity: 0.6 }]}
          onPress={confirmAll}
          disabled={submitting}
          activeOpacity={0.85}
        >
          <Text style={styles.btnPrimaryText}>
            {submitting ? 'Saving…' : 'Confirm all →'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function formatShortTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toUpperCase();
  } catch {
    return '';
  }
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
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: spacing.sm,
  },
  backText: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 1,
    color: colors.muted,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.sm,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.ink,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  badgeText: {
    color: colors.paper,
    fontFamily: fonts.mono,
    fontSize: 9,
    letterSpacing: 1.5,
  },
  headline: {
    fontFamily: fonts.display,
    fontSize: 28,
    fontWeight: '300',
    letterSpacing: -0.6,
    lineHeight: 34,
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
    marginVertical: spacing.lg,
    borderRadius: 8,
    flexDirection: 'row',
    gap: 4,
  },
  quoteMark: {
    fontSize: 28,
    color: colors.accent,
    lineHeight: 24,
    fontFamily: fonts.display,
  },
  quote: {
    flex: 1,
    fontFamily: fonts.display,
    fontStyle: 'italic',
    fontSize: 14,
    lineHeight: 20,
    color: colors.ink2,
  },
  sectionLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginVertical: spacing.md,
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
  empty: {
    textAlign: 'center',
    color: colors.muted,
    fontFamily: fonts.display,
    fontStyle: 'italic',
    paddingVertical: spacing.xl,
  },
  footer: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.lg,
    paddingTop: spacing.sm,
    backgroundColor: colors.cream,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  btn: {
    flex: 1,
    padding: 14,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  btnSecondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.line,
  },
  btnSecondaryText: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '600',
    fontFamily: fonts.body,
  },
  btnPrimary: {
    backgroundColor: colors.ink,
  },
  btnPrimaryText: {
    color: colors.paper,
    fontSize: 13,
    fontWeight: '600',
    fontFamily: fonts.body,
  },
});
