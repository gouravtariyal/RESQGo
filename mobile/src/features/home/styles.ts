import { StyleSheet } from 'react-native';

import { lightColors, palette, type ThemeColors } from '../../theme/colors';
import { radius } from '../../theme/radius';
import { createPlatformShadow } from '../../platform/shadow';
import { spacing } from '../../theme/spacing';
import { fontSizes, fontWeights, typography } from '../../theme/typography';

/**
 * Rich deep teal matching the login hero gradient.
 */
const BRAND_PRIMARY_DEEP = palette.teal700; // #0F766E

const BASE_WIDTH = 375;

/** Soft mint & clean page background gradient matching login theme. */
export const SCREEN_GRADIENT_COLORS = lightColors.mintGradient;
export const SCREEN_GRADIENT_START = { x: 0, y: 0 };
export const SCREEN_GRADIENT_END = { x: 1, y: 1 };

/** Vibrant Teal hero gradient matching LoginScreen & RegisterScreen. */
export const HERO_GRADIENT_COLORS = [palette.teal500, palette.teal600, BRAND_PRIMARY_DEEP] as const;
export const HERO_GRADIENT_START = { x: 0, y: 0 };
export const HERO_GRADIENT_END = { x: 1, y: 1 };

/**
 * Builds responsive dashboard styles from screen width and active theme colors.
 */
export const createStyles = (width: number, colors: ThemeColors = lightColors) => {
  const scale = Math.min(Math.max(width / BASE_WIDTH, 0.92), 1.15);
  const horizontalPadding = Math.max(spacing.lg, Math.round(width * 0.06));
  const isDark = colors.background === '#0B1120';
  const accentText = isDark ? palette.teal400 : palette.teal700;
  const subtleBadgeBg = isDark ? 'rgba(45, 212, 191, 0.16)' : '#CCFBF1';
  const subtleBadgeBorder = isDark ? 'rgba(45, 212, 191, 0.3)' : '#99F6E4';

  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: 'transparent',
    },
    gradient: {
      flex: 1,
    },
    listContent: {
      paddingHorizontal: horizontalPadding,
      paddingTop: spacing.lg,
      // Extra bottom space so the last cards clear the floating tab bar.
      paddingBottom: spacing['6xl'] + spacing['3xl'],
    },

    // Shared card shell used across dashboard sections.
    card: {
      backgroundColor: colors.surface,
      borderRadius: radius['2xl'],
      borderWidth: 1.2,
      borderColor: colors.borderStrong,
      padding: spacing.lg,
      ...createPlatformShadow({
        color: '#0F766E',
        offsetY: 4,
        opacity: 0.06,
        radius: 10,
        elevation: 2,
      }),
    },
    section: {
      marginTop: spacing.xl,
    },
    sectionHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing.md,
    },
    sectionTitle: {
      ...typography.h3,
      fontSize: Math.round(fontSizes.xl * scale),
      lineHeight: Math.round(fontSizes.xl * scale * 1.2),
      fontWeight: fontWeights.bold,
      color: colors.textPrimary,
      letterSpacing: -0.2,
    },
    viewMapBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: subtleBadgeBg,
      borderWidth: 1,
      borderColor: subtleBadgeBorder,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: radius.full,
      gap: 5,
    },
    viewMapBadgeText: {
      fontSize: fontSizes.xs,
      fontWeight: fontWeights.bold,
      color: accentText,
    },

    // Header area.
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing.xl,
    },
    headerTextWrap: {
      flex: 1,
      paddingRight: spacing.md,
    },
    greeting: {
      ...typography.label,
      color: colors.primary,
      fontSize: fontSizes.xs,
      fontWeight: fontWeights.semibold,
      letterSpacing: 0.8,
      textTransform: 'uppercase',
      marginBottom: spacing.xxs,
    },
    userName: {
      ...typography.h1,
      fontSize: Math.round(fontSizes['3xl'] * scale),
      lineHeight: Math.round(fontSizes['3xl'] * scale * 1.1),
      fontWeight: fontWeights.bold,
      color: colors.textPrimary,
      letterSpacing: -0.5,
    },
    locationRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: spacing.xs,
    },
    locationIcon: {
      ...typography.body,
      marginRight: spacing.xs,
    },
    locationText: {
      ...typography.bodySmall,
      color: colors.textSecondary,
      fontWeight: fontWeights.medium,
      flexShrink: 1,
    },
    notificationButton: {
      width: Math.round(46 * scale),
      height: Math.round(46 * scale),
      borderRadius: radius.full,
      backgroundColor: colors.surface,
      borderWidth: 1.2,
      borderColor: subtleBadgeBorder,
      alignItems: 'center',
      justifyContent: 'center',
      ...createPlatformShadow({
        color: palette.teal600,
        offsetY: 2,
        opacity: 0.08,
        radius: 6,
        elevation: 2,
      }),
      position: 'relative',
    },
    notificationBadgeDot: {
      position: 'absolute',
      top: 10,
      right: 11,
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: '#EF4444',
      borderWidth: 1.5,
      borderColor: colors.surface,
    },

    // Hero card matching Login teal hero banner.
    heroCard: {
      borderRadius: radius['2xl'],
      overflow: 'hidden',
      ...createPlatformShadow({
        color: '#0F766E',
        offsetY: 8,
        opacity: 0.22,
        radius: 16,
        elevation: 6,
      }),
    },

    // Dedicated Find on Map card
    mapBannerCard: {
      marginTop: spacing.lg,
      backgroundColor: colors.surface,
      borderRadius: radius['2xl'],
      borderWidth: 1.4,
      borderColor: subtleBadgeBorder,
      padding: spacing.lg,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      ...createPlatformShadow({
        color: '#0D9488',
        offsetY: 4,
        opacity: 0.08,
        radius: 10,
        elevation: 3,
      }),
    },
    mapBannerContent: {
      flex: 1,
      paddingRight: spacing.sm,
    },
    mapBannerBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      backgroundColor: subtleBadgeBg,
      paddingHorizontal: spacing.sm,
      paddingVertical: 3,
      borderRadius: radius.full,
      gap: 4,
      marginBottom: spacing.xs,
    },
    mapBannerBadgeText: {
      fontSize: 10,
      fontWeight: fontWeights.bold,
      color: accentText,
      letterSpacing: 0.5,
    },
    mapBannerTitle: {
      ...typography.h3,
      fontSize: Math.round(fontSizes.md * scale),
      fontWeight: fontWeights.bold,
      color: colors.textPrimary,
      letterSpacing: -0.2,
    },
    mapBannerSubtitle: {
      ...typography.bodySmall,
      color: colors.textSecondary,
      fontSize: 12,
      marginTop: 2,
    },
    mapBannerQuickPills: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      marginTop: spacing.sm,
    },
    mapBannerPill: {
      backgroundColor: colors.brandTealBackground,
      borderWidth: 1,
      borderColor: subtleBadgeBorder,
      paddingHorizontal: spacing.sm,
      paddingVertical: 4,
      borderRadius: radius.md,
    },
    mapBannerPillText: {
      fontSize: 11,
      fontWeight: fontWeights.semibold,
      color: accentText,
    },
    mapBannerArrow: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: subtleBadgeBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    heroGradient: {
      padding: spacing.xl,
      minHeight: Math.round(204 * scale),
      justifyContent: 'space-between',
      position: 'relative',
    },
    heroDecorCircle: {
      position: 'absolute',
      top: -30,
      right: -30,
      width: 140,
      height: 140,
      borderRadius: 70,
      backgroundColor: 'rgba(255, 255, 255, 0.12)',
    },
    heroBadge: {
      alignSelf: 'flex-start',
      backgroundColor: 'rgba(255, 255, 255, 0.22)',
      borderRadius: radius.full,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.35)',
    },
    heroBadgeText: {
      ...typography.caption,
      color: '#FFFFFF',
      fontWeight: fontWeights.semibold,
      letterSpacing: 0.4,
    },
    heroTitle: {
      ...typography.h2,
      fontSize: Math.round(fontSizes['2xl'] * scale),
      lineHeight: Math.round(fontSizes['2xl'] * scale * 1.2),
      fontWeight: fontWeights.bold,
      color: '#FFFFFF',
      marginTop: spacing.md,
      letterSpacing: -0.3,
    },
    heroDescription: {
      ...typography.body,
      color: '#CCFBF1',
      fontSize: Math.round(fontSizes.sm * scale),
      lineHeight: Math.round(fontSizes.sm * scale * 1.35),
      opacity: 0.95,
      marginTop: spacing.xs,
      maxWidth: '90%',
    },
    heroButton: {
      marginTop: spacing.lg,
      alignSelf: 'flex-start',
      backgroundColor: '#FFFFFF',
      borderRadius: radius.full,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
      shadowColor: '#0F766E',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.18,
      shadowRadius: 8,
      elevation: 3,
    },
    heroButtonText: {
      ...typography.button,
      color: palette.teal600,
      fontWeight: fontWeights.bold,
      fontSize: fontSizes.sm,
    },

    // Quick actions.
    actionRow: {
      justifyContent: 'space-between',
      marginBottom: spacing.md,
    },
    actionCard: {
      flex: 1,
      minHeight: Math.round(124 * scale),
      marginHorizontal: spacing.xxs,
      padding: spacing.lg,
      borderRadius: radius['2xl'],
      borderWidth: 1.2,
      borderColor: colors.borderStrong,
      backgroundColor: colors.surface,
      ...createPlatformShadow({
        color: '#0F766E',
        offsetY: 4,
        opacity: 0.05,
        radius: 8,
        elevation: 2,
      }),
      justifyContent: 'space-between',
    },
    actionCardSOS: {
      borderColor: isDark ? 'rgba(239, 68, 68, 0.5)' : '#FECACA',
    },
    actionIconWrap: {
      width: Math.round(46 * scale),
      height: Math.round(46 * scale),
      borderRadius: Math.round(23 * scale),
      backgroundColor: colors.brandTealBackground,
      borderWidth: 1.2,
      borderColor: subtleBadgeBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    actionIconWrapSOS: {
      backgroundColor: isDark ? 'rgba(239, 68, 68, 0.16)' : '#FEF2F2',
      borderColor: isDark ? 'rgba(239, 68, 68, 0.4)' : '#FECACA',
    },
    actionIconWrapFuel: {
      backgroundColor: isDark ? 'rgba(245, 158, 11, 0.16)' : '#FFFBEB',
      borderColor: isDark ? 'rgba(245, 158, 11, 0.4)' : '#FDE68A',
    },
    actionIconWrapEv: {
      backgroundColor: isDark ? 'rgba(16, 185, 129, 0.16)' : '#ECFDF5',
      borderColor: isDark ? 'rgba(16, 185, 129, 0.4)' : '#A7F3D0',
    },
    actionIconWrapTyre: {
      backgroundColor: isDark ? 'rgba(249, 115, 22, 0.16)' : '#FFF7ED',
      borderColor: isDark ? 'rgba(249, 115, 22, 0.4)' : '#FED7AA',
    },
    actionIcon: {
      fontSize: Math.round(22 * scale),
    },
    actionTitle: {
      ...typography.label,
      fontSize: Math.round(fontSizes.sm * scale),
      lineHeight: Math.round(fontSizes.sm * scale * 1.35),
      fontWeight: fontWeights.semibold,
      color: colors.textPrimary,
      marginTop: spacing.md,
    },

    // Nearby service section.
    serviceHeader: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: spacing.md,
    },
    serviceNameWrap: {
      flex: 1,
    },
    serviceName: {
      ...typography.h3,
      fontWeight: fontWeights.bold,
      color: colors.textPrimary,
    },
    serviceMeta: {
      ...typography.bodySmall,
      color: colors.textSecondary,
      marginTop: spacing.xs,
    },
    serviceStatusWrap: {
      borderRadius: radius.full,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      backgroundColor: subtleBadgeBg,
    },
    serviceStatusText: {
      ...typography.caption,
      color: accentText,
      fontWeight: fontWeights.bold,
    },
    serviceStatsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: spacing.lg,
      gap: spacing.md,
    },
    statBlock: {
      flex: 1,
    },
    statLabel: {
      ...typography.caption,
      color: colors.textSecondary,
      fontSize: 11,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginBottom: spacing.xs,
    },
    statValue: {
      ...typography.label,
      fontWeight: fontWeights.bold,
      color: colors.textPrimary,
    },

    // Recent activity.
    activityLabel: {
      ...typography.caption,
      color: colors.textSecondary,
      fontSize: 11,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginBottom: spacing.xs,
    },
    activityValue: {
      ...typography.body,
      color: colors.textPrimary,
      fontWeight: fontWeights.semibold,
      marginBottom: spacing.md,
    },
    activityStatusWrap: {
      alignSelf: 'flex-start',
      borderRadius: radius.full,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      backgroundColor: subtleBadgeBg,
    },
    activityStatusText: {
      ...typography.caption,
      color: accentText,
      fontWeight: fontWeights.bold,
    },

  });
};
