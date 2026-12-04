/**
 * RESQGo color tokens.
 * Brand + semantic light & dark palettes. Prefer semantic keys via `useAppTheme()`.
 */

export const palette = {
  blue600: '#2563EB',
  slate950: '#020617',
  slate900: '#0F172A',
  slate800: '#1E293B',
  slate700: '#334155',
  slate600: '#475569',
  slate400: '#94A3B8',
  slate200: '#E2E8F0',
  slate50: '#F8FAFC',
  white: '#FFFFFF',
  green500: '#22C55E',
  amber500: '#F59E0B',
  red500: '#EF4444',
  gray900: '#111827',
  gray500: '#6B7280',
  gray200: '#E5E7EB',
  teal400: '#2DD4BF',
  teal500: '#14B8A6',
  teal600: '#0D9488',
  teal700: '#0F766E',
  teal800: '#115E59',
  teal100: '#CCFBF1',
  teal50: '#F0FDFA',
  transparent: 'transparent',
} as const;

export type ThemeColors = {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  surfaceElevated: string;
  success: string;
  warning: string;
  error: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
  borderStrong: string;
  textOnPrimary: string;
  textOnSecondary: string;
  brandTeal: string;
  brandTealLight: string;
  brandTealDark: string;
  brandTealBackground: string;
  disabled: string;
  overlay: string;
  inputBackground: string;
  placeholder: string;
  chipBackground: string;
  chipSelectedBackground: string;
  statusPillBackground: string;
  dangerSurface: string;
  headerGlass: string;
  tabBarBackground: string;
  tabBarBorder: string;
  tabActiveBubble: string;
  screenGradient: readonly [string, string, string];
  mintGradient: readonly [string, string, string];
  statusBarStyle: 'light-content' | 'dark-content';
  statusBarBackground: string;
};

export const lightColors: ThemeColors = {
  primary: palette.teal600,
  secondary: palette.slate900,

  background: palette.slate50,
  surface: palette.white,
  surfaceElevated: '#F1F5F9',

  success: palette.green500,
  warning: palette.amber500,
  error: palette.red500,

  textPrimary: palette.gray900,
  textSecondary: palette.gray500,

  border: palette.gray200,
  borderStrong: '#CBD5E1',

  /** Inverted text on primary / secondary fills */
  textOnPrimary: palette.white,
  textOnSecondary: palette.white,

  /** Teal brand tokens matching the mobile UI */
  brandTeal: palette.teal600,
  brandTealLight: palette.teal500,
  brandTealDark: palette.teal700,
  brandTealBackground: palette.teal50,

  /** Disabled / muted helpers */
  disabled: palette.gray200,
  overlay: 'rgba(15, 23, 42, 0.45)',

  inputBackground: palette.slate50,
  placeholder: '#94A3B8',
  chipBackground: '#F1F5F9',
  chipSelectedBackground: '#EFF6FF',
  statusPillBackground: '#DCFCE7',
  dangerSurface: '#FEF2F2',
  headerGlass: 'rgba(248, 250, 252, 0.92)',
  tabBarBackground: palette.white,
  tabBarBorder: 'rgba(229, 231, 235, 0.9)',
  tabActiveBubble: '#DBEAFE',
  screenGradient: [palette.slate50, '#EEF2FF', palette.slate50],
  mintGradient: [palette.teal50, palette.slate50, palette.teal50],
  statusBarStyle: 'dark-content',
  statusBarBackground: palette.teal50,
};

export const darkColors: ThemeColors = {
  primary: palette.teal400,
  secondary: palette.teal500,

  background: '#0B1120',
  surface: '#111827',
  surfaceElevated: '#1E293B',

  success: '#4ADE80',
  warning: '#FBBF24',
  error: '#F87171',

  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',

  border: '#1E293B',
  borderStrong: '#334155',

  textOnPrimary: '#042F2E',
  textOnSecondary: palette.white,

  brandTeal: palette.teal400,
  brandTealLight: palette.teal500,
  brandTealDark: palette.teal700,
  brandTealBackground: 'rgba(20, 184, 166, 0.14)',

  disabled: '#334155',
  overlay: 'rgba(2, 6, 23, 0.72)',

  inputBackground: '#0F172A',
  placeholder: '#64748B',
  chipBackground: '#1E293B',
  chipSelectedBackground: 'rgba(45, 212, 191, 0.16)',
  statusPillBackground: 'rgba(34, 197, 94, 0.18)',
  dangerSurface: 'rgba(239, 68, 68, 0.16)',
  headerGlass: 'rgba(15, 23, 42, 0.94)',
  tabBarBackground: '#111827',
  tabBarBorder: 'rgba(51, 65, 85, 0.9)',
  tabActiveBubble: 'rgba(45, 212, 191, 0.18)',
  screenGradient: ['#0B1120', '#0F172A', '#0B1120'],
  mintGradient: ['#0B1120', '#0F172A', '#0B1120'],
  statusBarStyle: 'light-content',
  statusBarBackground: '#0B1120',
};

export const getThemeColors = (isDark: boolean): ThemeColors =>
  isDark ? darkColors : lightColors;

/** Default light colors export kept for static compatibility. */
export const colors = lightColors;

export type Palette = typeof palette;
export type Colors = ThemeColors;
export type ColorToken = keyof ThemeColors;
