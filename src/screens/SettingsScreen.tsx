import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView, Switch, TouchableOpacity, Alert, TextInput,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { colors, fonts, radius, spacing } from '../theme';
import { storage, AppSettings, defaultSettings } from '../services/storage';

export function SettingsScreen() {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    storage.getSettings().then(s => {
      setSettings(s);
      setLoaded(true);
    });
  }, []);

  const update = async (patch: Partial<AppSettings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    await storage.saveSettings(next);
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear all data?',
      'This will delete every task, setting, and your onboarding state. The app will reset.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear everything',
          style: 'destructive',
          onPress: async () => {
            await storage.clearAll();
            Alert.alert('Cleared', 'Restart the app to see changes.');
          },
        },
      ],
    );
  };

  if (!loaded) return <SafeAreaView style={styles.container} />;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>
          <Text style={styles.titleAccent}>Settings</Text>
        </Text>
        <Text style={styles.subtitle}>HOW MURMUR BEHAVES</Text>

        {/* Profile */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>YOU</Text>
          <View style={styles.row}>
            <Icon name="user" size={16} color={colors.muted} />
            <Text style={styles.rowLabel}>Name</Text>
            <TextInput
              style={styles.nameInput}
              value={settings.userName}
              onChangeText={t => update({ userName: t })}
              placeholder="Your name"
              placeholderTextColor={colors.muted}
            />
          </View>
        </View>

        {/* Capture */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>CAPTURE</Text>

          <View style={styles.row}>
            <Icon name="globe" size={16} color={colors.muted} />
            <Text style={styles.rowLabel}>Voice locale</Text>
            <Text style={styles.rowValue}>{settings.voiceLocale}</Text>
          </View>

          <View style={styles.row}>
            <Icon name="zap" size={16} color={colors.muted} />
            <Text style={styles.rowLabel}>Haptic feedback</Text>
            <Switch
              value={settings.hapticFeedback}
              onValueChange={v => update({ hapticFeedback: v })}
              trackColor={{ false: colors.line, true: colors.accent }}
              thumbColor={colors.paper}
            />
          </View>
        </View>

        {/* Sync */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>SYNC</Text>

          <View style={styles.row}>
            <Icon name="calendar" size={16} color={colors.muted} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>Sync events to calendar</Text>
              <Text style={styles.rowSub}>Adds parsed events to your native calendar</Text>
            </View>
            <Switch
              value={settings.syncToCalendar}
              onValueChange={v => update({ syncToCalendar: v })}
              trackColor={{ false: colors.line, true: colors.accent }}
              thumbColor={colors.paper}
            />
          </View>

          <View style={styles.row}>
            <Icon name="bell" size={16} color={colors.muted} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>Schedule reminders</Text>
              <Text style={styles.rowSub}>Local notifications fire at the right time</Text>
            </View>
            <Switch
              value={settings.createReminders}
              onValueChange={v => update({ createReminders: v })}
              trackColor={{ false: colors.line, true: colors.accent }}
              thumbColor={colors.paper}
            />
          </View>
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>ABOUT</Text>
          <View style={styles.row}>
            <Icon name="info" size={16} color={colors.muted} />
            <Text style={styles.rowLabel}>Version</Text>
            <Text style={styles.rowValue}>1.0.0</Text>
          </View>
          <TouchableOpacity style={styles.row} onPress={handleClearData}>
            <Icon name="trash-2" size={16} color={colors.error} />
            <Text style={[styles.rowLabel, { color: colors.error }]}>Clear all data</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.footer}>
          Say-AI · Voice → Tasks{'\n'}
          Made with care.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  scroll: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: 120,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 32,
    fontWeight: '300',
    color: colors.ink,
    letterSpacing: -0.6,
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
    marginBottom: spacing.xl,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionLabel: {
    fontFamily: fonts.mono,
    fontSize: 9,
    letterSpacing: 1.5,
    color: colors.muted,
    marginBottom: spacing.sm,
  },
  row: {
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 14,
    marginBottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowLabel: {
    flex: 1,
    fontSize: 14,
    color: colors.ink,
    fontFamily: fonts.body,
  },
  rowSub: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 2,
    fontFamily: fonts.body,
  },
  rowValue: {
    fontSize: 13,
    color: colors.muted,
    fontFamily: fonts.mono,
  },
  nameInput: {
    fontSize: 14,
    color: colors.ink,
    textAlign: 'right',
    minWidth: 100,
    fontFamily: fonts.body,
    paddingVertical: 0,
  },
  footer: {
    fontFamily: fonts.display,
    fontStyle: 'italic',
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
    marginTop: spacing.xl,
    lineHeight: 20,
  },
});
