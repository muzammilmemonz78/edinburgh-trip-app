// Shared design tokens — premium dark system (2026 refresh)
export const COLORS = {
  bg: '#050510',
  card: '#0c0c1e',
  cardElevated: '#10102a',
  border: 'rgba(255,255,255,0.04)',
  accent: '#FF6B35',
  accentLight: 'rgba(255,107,53,0.15)',
  accentDark: '#cc5528',
  text: '#F2F2F7',
  textSecondary: '#8E8E93',
  textMuted: '#48484A',
  textDim: '#3a3a3c',
  success: '#34C759',
  info: '#5B8DEF',
  warning: '#FF9F0A',
  danger: '#FF453A',
  purple: '#BF5AF2',
};

export const SHADOWS = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 3,
  },
  elevated: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 5,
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
  sm: 10,
  md: 14,
  lg: 20,
  xl: 20,
  pill: 24,
};

export const FONTS = {
  h1: { fontSize: 28, fontWeight: '800' as const, letterSpacing: -1 },
  h2: { fontSize: 19, fontWeight: '700' as const },
  h3: { fontSize: 15, fontWeight: '600' as const },
  body: { fontSize: 14, lineHeight: 22 },
  caption: { fontSize: 11, lineHeight: 16 },
  tiny: { fontSize: 9 },
};
