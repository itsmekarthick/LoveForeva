import { Platform, StyleSheet } from 'react-native';

// Colors
export const colors = {
  primary: '#EC4899',
  primaryDark: '#DB2777',
  primaryLight: '#FCE7F3',
  primaryBg: '#FDF2F8',

  bg: '#F8F9FA',
  surface: '#FFFFFF',
  surfaceMuted: '#F9FAFB',

  text: '#111827',
  textSecondary: '#4B5563',
  textMuted: '#9CA3AF',
  textLight: '#D1D5DB',

  border: '#F3F4F6',
  borderInput: '#E5E7EB',

  success: '#10B981',
  successBg: '#ECFDF5',
  danger: '#EF4444',
  dangerBg: '#FEF2F2',
  warning: '#F59E0B',
  warningBg: '#FFFBEB',
};

// Shadows
export const shadow = {
  sm: Platform.select({
    ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
    android: { elevation: 2 },
    default: {},
  }) as any,
  md: Platform.select({
    ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.1, shadowRadius: 10 },
    android: { elevation: 4 },
    default: {},
  }) as any,
  lg: Platform.select({
    ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.12, shadowRadius: 16 },
    android: { elevation: 8 },
    default: {},
  }) as any,
  pink: Platform.select({
    ios: { shadowColor: '#EC4899', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
    android: { elevation: 6 },
    default: {},
  }) as any,
};

// Spacing
export const sp = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, xxxl: 36 };

// Radius
export const radius = { sm: 10, md: 14, lg: 18, xl: 22, full: 999 };

// Common styles
export const common = StyleSheet.create({
  // Cards
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: sp.lg,
    ...shadow.sm,
  },
  cardElevated: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: sp.xl,
    ...shadow.md,
  },

  // Inputs
  input: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.borderInput,
    borderRadius: radius.md,
    paddingHorizontal: sp.lg,
    paddingVertical: 14,
    fontSize: 15,
    color: colors.text,
  },

  // Buttons
  btnPrimary: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 15,
    alignItems: 'center' as const,
    ...shadow.pink,
  },
  btnPrimaryText: {
    color: '#FFF',
    fontWeight: '700' as const,
    fontSize: 15,
  },
  btnSecondary: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.md,
    paddingVertical: 15,
    alignItems: 'center' as const,
  },
  btnSecondaryText: {
    color: colors.primary,
    fontWeight: '700' as const,
    fontSize: 15,
  },
  btnSmall: {
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    paddingHorizontal: 14,
    paddingVertical: 8,
    ...shadow.pink,
  },
  btnSmallText: {
    color: '#FFF',
    fontWeight: '700' as const,
    fontSize: 12,
  },

  // Page
  page: {
    flex: 1,
    backgroundColor: colors.bg,
  },

  // Headers
  headerTitle: {
    fontSize: 26,
    fontWeight: '800' as const,
    color: colors.text,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 3,
  },

  // Section titles
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700' as const,
    color: colors.textMuted,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.8,
    marginBottom: sp.md,
  },

  // Row items
  listItem: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: sp.lg,
    gap: sp.md,
    ...shadow.sm,
  },

  // Badges
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: colors.primary,
  },

  // Tabs
  tabBar: {
    flexDirection: 'row' as const,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: 4,
    ...shadow.sm,
  },
  tab: {
    flex: 1,
    paddingVertical: 11,
    alignItems: 'center' as const,
    borderRadius: radius.sm,
  },
  tabActive: {
    backgroundColor: colors.primaryBg,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: colors.textMuted,
  },
  tabTextActive: {
    color: colors.primary,
  },
});
