export const colors = {
  cream: '#F5F0E8',
  cream2: '#EDE5D8',
  paper: '#FAF6EF',
  ink: '#1A1814',
  ink2: '#2D2A24',
  muted: '#8A8275',
  line: '#D9D1BF',
  accent: '#E8553A',
  accentSoft: '#F4B8AA',
  sage: '#6B7C5C',
  gold: '#C9A24B',
  white: '#FFFFFF',
  error: '#C13A1F',
  success: '#5A7A4A',
};

export const fonts = {
  // On iOS these resolve to system equivalents; on Android use the bundled fonts.
  // For production: bundle actual Fraunces, Manrope, JetBrains Mono via react-native.config.js
  display: 'Georgia',           // Stand-in for Fraunces
  body: 'System',                // Stand-in for Manrope
  mono: 'Menlo',                 // Stand-in for JetBrains Mono
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 100,
};

export const shadows = {
  sm: {
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  md: {
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 6,
  },
  accent: {
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
};

export const pillStyles = {
  time: { bg: colors.cream2, color: colors.ink2 },
  calendar: { bg: 'rgba(107, 124, 92, 0.15)', color: colors.sage },
  urgent: { bg: 'rgba(232, 85, 58, 0.12)', color: colors.accent },
  reminder: { bg: 'rgba(201, 162, 75, 0.18)', color: '#8a6d2a' },
};
