import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { colors, fonts, spacing } from '../theme';
import { Waveform } from '../components/Waveform';
import { useVoiceRecording } from '../hooks/useVoiceRecording';
import { parseTranscript } from '../services/aiParser';

export function RecordingScreen({ navigation }: any) {
  const { isRecording, transcript, duration, error, start, stop, cancel } = useVoiceRecording();
  const [parsing, setParsing] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Auto-start on mount
  useEffect(() => {
    start();
    return () => { cancel(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pulse animation on REC indicator
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.3, duration: 700, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
      ]),
    ).start();
  }, [pulseAnim]);

  const handleStop = async () => {
    const finalTranscript = await stop();
    if (!finalTranscript || finalTranscript.trim().length === 0) {
      navigation.goBack();
      return;
    }
    setParsing(true);
    try {
      const result = await parseTranscript(finalTranscript);
      setParsing(false);
      if (result.items.length === 0) {
        // Nothing extracted — go back home
        navigation.goBack();
        return;
      }
      navigation.replace('Review', {
        parsedItems: result.items,
        rawTranscript: result.rawTranscript,
      });
    } catch (e) {
      setParsing(false);
      navigation.goBack();
    }
  };

  const handleCancel = async () => {
    await cancel();
    navigation.goBack();
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.glow} pointerEvents="none" />

      <View style={styles.topBar}>
        <TouchableOpacity onPress={handleCancel} style={styles.cancelBtn}>
          <Icon name="x" size={14} color="rgba(245, 240, 232, 0.7)" />
          <Text style={styles.cancelText}>CANCEL</Text>
        </TouchableOpacity>

        <View style={styles.recBadge}>
          <Animated.View style={[styles.recDot, { opacity: pulseAnim }]} />
          <Text style={styles.recText}>REC · {formatTime(duration)}</Text>
        </View>
      </View>

      <Text style={styles.prompt}>
        {parsing ? '— Thinking… —' : "— Just talk. I'm listening. —"}
      </Text>

      <View style={styles.transcriptBox}>
        {transcript ? (
          <Text style={styles.transcript}>
            "<Text style={styles.transcriptLive}>{transcript}</Text>"
          </Text>
        ) : (
          <Text style={[styles.transcript, { opacity: 0.4 }]}>Listening...</Text>
        )}
        {error && <Text style={styles.error}>⚠ {error}</Text>}
      </View>

      <View style={styles.waveContainer}>
        <Waveform active={isRecording && !parsing} />
      </View>

      <View style={styles.controls}>
        <TouchableOpacity style={styles.smallBtn} onPress={cancel}>
          <Icon name="rotate-ccw" size={16} color={colors.paper} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.stopBtn}
          onPress={handleStop}
          disabled={parsing}
          activeOpacity={0.85}
        >
          {parsing ? (
            <Animated.View style={styles.parsingDot} />
          ) : (
            <View style={styles.stopSquare} />
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.smallBtn}>
          <Icon name="pause" size={16} color={colors.paper} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.ink,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
  glow: {
    position: 'absolute',
    top: '20%',
    left: '15%',
    width: '70%',
    height: '50%',
    backgroundColor: 'rgba(232, 85, 58, 0.15)',
    borderRadius: 999,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 4,
  },
  cancelText: {
    color: 'rgba(245, 240, 232, 0.7)',
    fontFamily: fonts.mono,
    fontSize: 11,
    letterSpacing: 1,
  },
  recBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(232, 85, 58, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  recDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accent,
  },
  recText: {
    color: colors.accentSoft,
    fontFamily: fonts.mono,
    fontSize: 11,
    letterSpacing: 1,
  },
  prompt: {
    fontFamily: fonts.display,
    fontStyle: 'italic',
    fontSize: 14,
    color: 'rgba(245, 240, 232, 0.5)',
    textAlign: 'center',
    marginTop: spacing.xxl,
  },
  transcriptBox: {
    minHeight: 120,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xl,
  },
  transcript: {
    fontFamily: fonts.display,
    fontSize: 19,
    fontWeight: '300',
    lineHeight: 28,
    textAlign: 'center',
    color: colors.paper,
    letterSpacing: -0.3,
  },
  transcriptLive: {
    color: colors.accentSoft,
    fontStyle: 'italic',
  },
  error: {
    color: colors.accentSoft,
    fontFamily: fonts.mono,
    fontSize: 12,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  waveContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 36,
    paddingBottom: spacing.xxl,
  },
  smallBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(245, 240, 232, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(245, 240, 232, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 12,
  },
  stopSquare: {
    width: 22,
    height: 22,
    backgroundColor: colors.paper,
    borderRadius: 4,
  },
  parsingDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.paper,
  },
});
