import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Alert, TextInput,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { colors, fonts, radius, spacing } from '../theme';
import { useTasks } from '../hooks/useTasks';
import { Task, TaskType } from '../types';
import { format, parseISO } from 'date-fns';

const typeIconMap: Record<TaskType, { name: string; bg: string; color: string; label: string }> = {
  remind: { name: 'bell', bg: 'rgba(201, 162, 75, 0.2)', color: '#8a6d2a', label: 'REMINDER' },
  event: { name: 'calendar', bg: 'rgba(107, 124, 92, 0.15)', color: colors.sage, label: 'EVENT' },
  todo: { name: 'check-square', bg: 'rgba(232, 85, 58, 0.12)', color: colors.accent, label: 'TODO' },
};

export function TaskDetailScreen({ navigation, route }: any) {
  const { taskId } = route.params;
  const { tasks, toggleTask, updateTask, deleteTask } = useTasks();
  const [task, setTask] = useState<Task | undefined>(undefined);
  const [editing, setEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');

  useEffect(() => {
    const found = tasks.find(t => t.id === taskId);
    setTask(found);
    if (found) setDraftTitle(found.title);
  }, [tasks, taskId]);

  if (!task) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.notFound}>Task not found.</Text>
      </SafeAreaView>
    );
  }

  const icon = typeIconMap[task.type];

  const handleDelete = () => {
    Alert.alert('Delete task?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteTask(task.id);
          navigation.goBack();
        },
      },
    ]);
  };

  const handleSaveEdit = async () => {
    const trimmed = draftTitle.trim();
    if (trimmed && trimmed !== task.title) {
      await updateTask(task.id, { title: trimmed });
    }
    setEditing(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
          <Icon name="arrow-left" size={20} color={colors.ink} />
        </TouchableOpacity>
        <View style={[styles.typePill, { backgroundColor: icon.bg }]}>
          <Icon name={icon.name} size={11} color={icon.color} />
          <Text style={[styles.typeText, { color: icon.color }]}>{icon.label}</Text>
        </View>
        <TouchableOpacity onPress={handleDelete} style={styles.iconBtn}>
          <Icon name="trash-2" size={18} color={colors.muted} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <TouchableOpacity
          style={[
            styles.checkBig,
            task.done && { backgroundColor: colors.accent, borderColor: colors.accent },
          ]}
          onPress={() => toggleTask(task.id)}
        >
          {task.done && <Icon name="check" size={28} color="white" strokeWidth={3} />}
        </TouchableOpacity>

        <Text style={styles.statusText}>
          {task.done ? '— Completed —' : '— Pending —'}
        </Text>

        {editing ? (
          <TextInput
            style={[styles.title, { borderBottomWidth: 1, borderBottomColor: colors.line }]}
            value={draftTitle}
            onChangeText={setDraftTitle}
            multiline
            autoFocus
            onBlur={handleSaveEdit}
            returnKeyType="done"
            onSubmitEditing={handleSaveEdit}
          />
        ) : (
          <TouchableOpacity onPress={() => setEditing(true)} activeOpacity={0.7}>
            <Text style={[
              styles.title,
              task.done && { textDecorationLine: 'line-through', color: colors.muted },
            ]}>
              {task.title}
            </Text>
            <Text style={styles.editHint}>Tap title to edit</Text>
          </TouchableOpacity>
        )}

        {task.detail && (
          <Text style={styles.detail}>{task.detail}</Text>
        )}

        <View style={styles.metaSection}>
          <Text style={styles.metaLabel}>DETAILS</Text>

          <View style={styles.metaRow}>
            <Icon name="clock" size={14} color={colors.muted} />
            <Text style={styles.metaText}>
              Created {format(parseISO(task.createdAt), 'MMM d, yyyy · h:mm a')}
            </Text>
          </View>

          {task.dueDate && (
            <View style={styles.metaRow}>
              <Icon name="calendar" size={14} color={colors.muted} />
              <Text style={styles.metaText}>
                Due {format(parseISO(task.dueDate), 'EEE, MMM d · h:mm a')}
              </Text>
            </View>
          )}

          {task.reminderTime && (
            <View style={styles.metaRow}>
              <Icon name="bell" size={14} color={colors.muted} />
              <Text style={styles.metaText}>
                Reminds {format(parseISO(task.reminderTime), 'EEE, MMM d · h:mm a')}
              </Text>
            </View>
          )}

          {task.source === 'voice' && (
            <View style={styles.metaRow}>
              <Icon name="mic" size={14} color={colors.muted} />
              <Text style={styles.metaText}>Captured by voice</Text>
            </View>
          )}

          {task.calendarEventId && (
            <View style={styles.metaRow}>
              <Icon name="check-circle" size={14} color={colors.sage} />
              <Text style={[styles.metaText, { color: colors.sage }]}>Synced to calendar</Text>
            </View>
          )}

          {task.notificationId && (
            <View style={styles.metaRow}>
              <Icon name="check-circle" size={14} color={colors.gold} />
              <Text style={[styles.metaText, { color: '#8a6d2a' }]}>Reminder scheduled</Text>
            </View>
          )}
        </View>

        {task.rawTranscript && (
          <View style={styles.transcriptBox}>
            <Text style={styles.transcriptLabel}>FROM YOUR VOICE NOTE</Text>
            <Text style={styles.transcript}>"{task.rawTranscript}"</Text>
          </View>
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.completeBtn}
        onPress={() => toggleTask(task.id)}
        activeOpacity={0.85}
      >
        <Text style={styles.completeBtnText}>
          {task.done ? 'Mark as pending' : 'Mark as done'}
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
  },
  iconBtn: { padding: 6 },
  typePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  typeText: {
    fontFamily: fonts.mono,
    fontSize: 9,
    letterSpacing: 1.5,
    fontWeight: '600',
  },
  scroll: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: 100,
    alignItems: 'center',
  },
  checkBig: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  statusText: {
    fontFamily: fonts.display,
    fontStyle: 'italic',
    fontSize: 13,
    color: colors.muted,
    marginTop: spacing.md,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 26,
    fontWeight: '300',
    color: colors.ink,
    textAlign: 'center',
    marginTop: spacing.lg,
    lineHeight: 32,
    letterSpacing: -0.4,
    paddingBottom: spacing.xs,
  },
  editHint: {
    fontFamily: fonts.mono,
    fontSize: 9,
    letterSpacing: 1,
    color: colors.muted,
    textAlign: 'center',
    marginTop: 4,
  },
  detail: {
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
    marginTop: spacing.sm,
    fontFamily: fonts.body,
  },
  metaSection: {
    width: '100%',
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginTop: spacing.xl,
    gap: 10,
  },
  metaLabel: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  metaText: {
    fontSize: 12,
    color: colors.ink2,
    fontFamily: fonts.body,
  },
  transcriptBox: {
    width: '100%',
    backgroundColor: colors.cream2,
    borderLeftWidth: 2,
    borderLeftColor: colors.accent,
    padding: spacing.lg,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    marginTop: spacing.lg,
  },
  transcriptLabel: {
    fontFamily: fonts.mono,
    fontSize: 9,
    letterSpacing: 1.5,
    color: colors.accent,
    marginBottom: 6,
  },
  transcript: {
    fontFamily: fonts.display,
    fontStyle: 'italic',
    fontSize: 14,
    lineHeight: 20,
    color: colors.ink2,
  },
  completeBtn: {
    position: 'absolute',
    bottom: spacing.lg,
    left: spacing.xl,
    right: spacing.xl,
    backgroundColor: colors.ink,
    padding: 16,
    borderRadius: radius.pill,
    alignItems: 'center',
  },
  completeBtnText: {
    color: colors.paper,
    fontSize: 14,
    fontWeight: '600',
    fontFamily: fonts.body,
  },
  notFound: {
    textAlign: 'center',
    marginTop: spacing.xxl,
    color: colors.muted,
    fontFamily: fonts.display,
    fontStyle: 'italic',
  },
});
