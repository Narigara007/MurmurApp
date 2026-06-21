import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { colors, fonts, radius } from '../theme';
import { Task } from '../types';
import { Pill } from './Pill';

interface Props {
  task: Task;
  onToggle: () => void;
  onPress?: () => void;
}

export function TaskItem({ task, onToggle, onPress }: Props) {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      style={styles.container}
    >
      <TouchableOpacity
        onPress={onToggle}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        style={[
          styles.check,
          task.done && { backgroundColor: colors.accent, borderColor: colors.accent },
        ]}
      >
        {task.done && <Icon name="check" size={11} color="white" />}
      </TouchableOpacity>

      <View style={styles.body}>
        <Text
          style={[
            styles.title,
            task.done && { textDecorationLine: 'line-through', color: colors.muted },
          ]}
          numberOfLines={2}
        >
          {task.title}
        </Text>
        {task.pills && task.pills.length > 0 && (
          <View style={styles.pillRow}>
            {task.pills.map((p, i) => (
              <Pill key={i} type={p.type} label={p.label} />
            ))}
          </View>
        )}
      </View>

      <Icon name="chevron-right" size={16} color={colors.muted} style={{ marginTop: 4 }} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  check: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: colors.line,
    marginTop: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
  },
  title: {
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
    color: colors.ink,
    fontFamily: fonts.body,
  },
  pillRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 6,
    flexWrap: 'wrap',
  },
});
