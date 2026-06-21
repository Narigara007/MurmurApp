import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView, TextInput,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { colors, fonts, radius, spacing } from '../theme';
import { storage, defaultSettings } from '../services/storage';
import { voiceService } from '../services/voiceService';
import { notificationService } from '../services/notificationService';

interface Props {
  onComplete: () => void;
}

const slides = [
  {
    title: 'Just talk.',
    body: 'Capture any thought as a voice note. Say-AI turns it into todos, calendar events, and reminders — automatically.',
    icon: 'mic',
  },
  {
    title: 'Three things\nat once.',
    body: '"Pick up dry cleaning, book dentist Tuesday, tell Marcus about the report." We separate it all into the right buckets.',
    icon: 'zap',
  },
  {
    title: 'Your calendar.\nYour phone.',
    body: 'Events go to your real calendar. Reminders fire when they should. Nothing locked inside this app.',
    icon: 'calendar',
  },
];

export function OnboardingScreen({ onComplete }: Props) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');

  const isLast = step === slides.length;
  const slide = slides[step];

  const handleNext = async () => {
    if (isLast) {
      await voiceService.requestPermissions();
      await notificationService.requestPermission();
      const settings = { ...defaultSettings, userName: name.trim() || 'Friend' };
      await storage.saveSettings(settings);
      await storage.setOnboarded();
      onComplete();
      return;
    }
    setStep(s => s + 1);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.inner}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Progress dots */}
        <View style={styles.progress}>
          {[0, 1, 2, 3].map(i => (
            <View
              key={i}
              style={[
                styles.dot,
                i <= step && styles.dotActive,
              ]}
            />
          ))}
        </View>

        {/* Content */}
        <View style={styles.content}>
          {!isLast ? (
            <>
              <View style={styles.iconBubble}>
                <Icon name={slide.icon} size={30} color={colors.accent} />
              </View>
              <Text style={styles.title}>{slide.title}</Text>
              <Text style={styles.body}>{slide.body}</Text>
            </>
          ) : (
            <>
              <Text style={styles.title}>{'What should\nwe call you?'}</Text>
              <Text style={styles.body}>So mornings feel a little more personal.</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Your name"
                placeholderTextColor={colors.muted}
                autoCapitalize="words"
                autoFocus
                returnKeyType="done"
                onSubmitEditing={handleNext}
              />
            </>
          )}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <TouchableOpacity style={styles.cta} onPress={handleNext} activeOpacity={0.85}>
            <Text style={styles.ctaText}>
              {isLast ? 'Get started' : 'Continue'}
            </Text>
            <Icon name="arrow-right" size={16} color={colors.paper} />
          </TouchableOpacity>
          {!isLast && (
            <TouchableOpacity
              style={styles.skipBtn}
              onPress={() => setStep(slides.length)}
              hitSlop={{ top: 12, bottom: 12, left: 20, right: 20 }}
            >
              <Text style={styles.skip}>SKIP</Text>
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  inner: {
    flex: 1,
    paddingHorizontal: spacing.xl,
  },
  progress: {
    flexDirection: 'row',
    gap: 6,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  dot: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.line,
  },
  dotActive: {
    backgroundColor: colors.accent,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: spacing.xxl,
  },
  iconBubble: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(232, 85, 58, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 42,
    fontWeight: '300',
    fontStyle: 'italic',
    letterSpacing: -1,
    lineHeight: 50,
    color: colors.ink,
    marginBottom: spacing.lg,
  },
  body: {
    fontSize: 16,
    lineHeight: 26,
    color: colors.ink2,
    fontFamily: fonts.body,
  },
  input: {
    marginTop: spacing.xxl,
    fontSize: 24,
    fontFamily: fonts.display,
    fontStyle: 'italic',
    color: colors.ink,
    borderBottomWidth: 1,
    borderBottomColor: colors.accent,
    paddingVertical: spacing.md,
  },
  footer: {
    paddingBottom: spacing.xl,
    gap: spacing.md,
    alignItems: 'center',
  },
  cta: {
    backgroundColor: colors.ink,
    paddingVertical: 17,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    width: '100%',
    justifyContent: 'center',
  },
  ctaText: {
    color: colors.paper,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.3,
    fontFamily: fonts.body,
  },
  skipBtn: {
    paddingVertical: 6,
  },
  skip: {
    color: colors.muted,
    fontSize: 12,
    fontFamily: fonts.mono,
    letterSpacing: 1.5,
  },
});
