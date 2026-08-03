// Shared design tokens for consistent premium feel
export const COLORS = {
  bg: '#0f0f1a',
  card: '#1a1a2e',
  cardElevated: '#222240',
  border: '#2d2d44',
  accent: '#ff6b35',
  accentLight: '#ffe0d0',
  accentDark: '#cc5528',
  text: '#ffffff',
  textSecondary: '#cccccc',
  textMuted: '#888888',
  textDim: '#666666',
  success: '#22c55e',
  info: '#3b82f6',
  warning: '#f59e0b',
  danger: '#ef4444',
  purple: '#a855f7',
};

export const SHADOWS = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  elevated: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 24,
};

export const FONTS = {
  h1: { fontSize: 26, fontWeight: '800' as const },
  h2: { fontSize: 20, fontWeight: '700' as const },
  h3: { fontSize: 16, fontWeight: '600' as const },
  body: { fontSize: 14, lineHeight: 20 },
  caption: { fontSize: 12, lineHeight: 16 },
  tiny: { fontSize: 10 },
};
