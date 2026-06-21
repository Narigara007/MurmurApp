import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { pillStyles, fonts } from '../theme';
import { PillType } from '../types';

interface Props {
  type: PillType;
  label: string;
}

export function Pill({ type, label }: Props) {
  const style = pillStyles[type];
  return (
    <View style={[styles.pill, { backgroundColor: style.bg }]}>
      <Text style={[styles.label, { color: style.color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  label: {
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 0.5,
    fontFamily: fonts.body,
  },
});
