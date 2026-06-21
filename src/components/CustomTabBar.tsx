import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { colors, shadows } from '../theme';

interface Props {
  state: any;
  descriptors: any;
  navigation: any;
}

export function CustomTabBar({ state, descriptors, navigation }: Props) {
  const iconMap: Record<string, string> = {
    HomeTab: 'home',
    CalendarTab: 'calendar',
    HistoryTab: 'clock',
    SettingsTab: 'user',
  };

  const handleMicPress = () => {
    // Navigate to recording flow on top of any tab
    navigation.navigate('Recording');
  };

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <View style={styles.bar}>
        {state.routes.map((route: any, index: number) => {
          const isFocused = state.index === index;
          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          // Insert floating mic between 2nd and 3rd tabs
          const insertMicAfter = index === 1;

          return (
            <React.Fragment key={route.key}>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityState={isFocused ? { selected: true } : {}}
                onPress={onPress}
                style={[styles.tab, isFocused && styles.tabActive]}
                activeOpacity={0.7}
              >
                <Icon
                  name={iconMap[route.name] || 'circle'}
                  size={20}
                  color={isFocused ? colors.paper : 'rgba(245, 240, 232, 0.5)'}
                />
              </TouchableOpacity>

              {insertMicAfter && (
                <TouchableOpacity
                  onPress={handleMicPress}
                  style={styles.micBtn}
                  activeOpacity={0.85}
                >
                  <Icon name="mic" size={24} color={colors.paper} />
                </TouchableOpacity>
              )}
            </React.Fragment>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: 14,
    left: 16,
    right: 16,
  },
  bar: {
    backgroundColor: colors.ink,
    borderRadius: 30,
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
    ...shadows.md,
  },
  tab: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabActive: {
    backgroundColor: colors.accent,
  },
  micBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -20,
    ...shadows.accent,
  },
});
