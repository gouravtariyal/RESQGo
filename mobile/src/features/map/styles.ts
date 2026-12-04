import { StyleSheet } from 'react-native';

import { lightColors, palette, type ThemeColors } from '../../theme/colors';
import { radius } from '../../theme/radius';
import { shadows } from '../../theme/shadows';
import { spacing } from '../../theme/spacing';
import { fontSizes, fontWeights } from '../../theme/typography';

const BASE_WIDTH = 375;

export const createStyles = (
  width: number,
  height: number,
  colors: ThemeColors = lightColors,
) => {
  const scale = Math.min(Math.max(width / BASE_WIDTH, 0.92), 1.15);
  const isDark = colors.background === '#0B1120';

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    safeArea: {
      flex: 1,
    },

    // --- Floating Top Header Area ---
    topOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 20,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.xs,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      marginBottom: spacing.xs,
    },
    searchContainer: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: radius.full,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderWidth: 1.2,
      borderColor: colors.borderStrong,
      ...shadows.sm,
    },
    searchInput: {
      flex: 1,
      fontSize: fontSizes.xs,
      color: colors.textPrimary,
      paddingVertical: 4,
      marginLeft: spacing.xs,
    },
    clearSearchButton: {
      padding: 4,
    },
    viewToggleButton: {
      width: 42,
      height: 42,
      borderRadius: 21,
      backgroundColor: colors.surface,
      borderWidth: 1.2,
      borderColor: colors.borderStrong,
      alignItems: 'center',
      justifyContent: 'center',
      ...shadows.sm,
    },

    // --- Category Filter Chips ---
    filtersScroll: {
      marginHorizontal: -spacing.lg,
    },
    filtersContent: {
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.xs,
      gap: spacing.xs,
    },
    filterChip: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: radius.full,
      paddingHorizontal: spacing.md,
      paddingVertical: 7,
      borderWidth: 1.2,
      borderColor: colors.borderStrong,
      gap: 6,
      ...shadows.sm,
    },
    filterChipActive: {
      backgroundColor: palette.teal600,
      borderColor: palette.teal600,
    },
    filterChipEmoji: {
      fontSize: 13,
    },
    filterChipText: {
      fontSize: 12,
      fontWeight: fontWeights.semibold,
      color: colors.textPrimary,
    },
    filterChipTextActive: {
      color: '#FFFFFF',
    },

    // --- Map View Area ---
    mapContainer: {
      flex: 1,
      position: 'relative',
      overflow: 'hidden',
      backgroundColor: isDark ? '#0F172A' : '#F1F5F9',
    },
    svgMap: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
    },

    // --- User Location Pin & Radar ---
    userPinContainer: {
      position: 'absolute',
      alignItems: 'center',
      justifyContent: 'center',
      transform: [{ translateX: -20 }, { translateY: -20 }],
      zIndex: 15,
    },
    userRadarPulse: {
      position: 'absolute',
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: 'rgba(20, 184, 166, 0.25)',
    },
    userCenterDot: {
      width: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: palette.teal600,
      borderWidth: 3.5,
      borderColor: '#FFFFFF',
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 4,
    },
    userLabelBadge: {
      position: 'absolute',
      top: -24,
      backgroundColor: '#0F172A',
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: radius.full,
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 3,
      elevation: 3,
    },
    userLabelText: {
      color: '#FFFFFF',
      fontSize: 10,
      fontWeight: fontWeights.bold,
    },

    // --- Place Pins On Map ---
    placePin: {
      position: 'absolute',
      alignItems: 'center',
      justifyContent: 'center',
      transform: [{ translateX: -22 }, { translateY: -22 }],
      zIndex: 10,
    },
    placePinActive: {
      zIndex: 25,
      transform: [{ translateX: -25 }, { translateY: -25 }],
    },
    pinHaloActive: {
      position: 'absolute',
      width: 58,
      height: 58,
      borderRadius: 29,
      backgroundColor: 'rgba(13, 148, 136, 0.28)',
    },
    pinBubble: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.surface,
      borderWidth: 2,
      borderColor: colors.borderStrong,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.18,
      shadowRadius: 6,
      elevation: 5,
    },
    pinBubbleActive: {
      width: 50,
      height: 50,
      borderRadius: 25,
      borderColor: palette.teal600,
      borderWidth: 2.5,
    },
    pinBubblePetrol: {
      borderColor: '#F59E0B',
    },
    pinBubbleGarage: {
      borderColor: palette.teal600,
    },
    pinBubbleEv: {
      borderColor: '#10B981',
    },
    pinBubbleTow: {
      borderColor: '#3B82F6',
    },
    pinEmoji: {
      fontSize: 20,
    },
    pinDistanceTag: {
      position: 'absolute',
      bottom: -18,
      backgroundColor: 'rgba(15, 23, 42, 0.88)',
      paddingHorizontal: 6,
      paddingVertical: 1,
      borderRadius: radius.full,
      minWidth: 40,
      alignItems: 'center',
    },
    pinDistanceTagText: {
      color: '#FFFFFF',
      fontSize: 9,
      fontWeight: fontWeights.bold,
    },

    // --- Floating Map Control Buttons ---
    mapControlsWrap: {
      position: 'absolute',
      right: spacing.lg,
      bottom: 250,
      zIndex: 18,
      gap: spacing.sm,
    },
    controlButton: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.2,
      borderColor: colors.borderStrong,
      ...shadows.md,
    },

    // --- Floating Selected Place Bottom Card ---
    bottomCardWrap: {
      position: 'absolute',
      left: spacing.lg,
      right: spacing.lg,
      bottom: spacing.lg,
      zIndex: 30,
    },
    placeDetailCard: {
      backgroundColor: colors.surface,
      borderRadius: radius['2xl'],
      padding: spacing.lg,
      borderWidth: 1.5,
      borderColor: isDark ? 'rgba(45, 212, 191, 0.3)' : '#CCFBF1',
      shadowColor: '#0F766E',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.16,
      shadowRadius: 16,
      elevation: 8,
    },
    placeCardHeader: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
    },
    placeCardIconBadge: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.brandTealBackground,
      borderWidth: 1.2,
      borderColor: isDark ? 'rgba(45, 212, 191, 0.3)' : '#CCFBF1',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: spacing.sm,
    },
    placeCardTitleWrap: {
      flex: 1,
      paddingRight: spacing.xs,
    },
    placeCardCategoryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      marginBottom: 3,
    },
    placeCardCategoryBadge: {
      backgroundColor: colors.brandTealBackground,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: radius.full,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(45, 212, 191, 0.3)' : '#CCFBF1',
    },
    placeCardCategoryText: {
      color: colors.primary,
      fontSize: 10,
      fontWeight: fontWeights.bold,
      textTransform: 'uppercase',
      letterSpacing: 0.4,
    },
    placeCardStatusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    placeCardStatusDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: '#10B981',
    },
    placeCardStatusText: {
      fontSize: 10,
      fontWeight: fontWeights.semibold,
      color: '#10B981',
    },
    placeCardName: {
      fontSize: fontSizes.md,
      fontWeight: fontWeights.bold,
      color: colors.textPrimary,
      letterSpacing: -0.2,
    },
    placeCardAddress: {
      fontSize: fontSizes.xs,
      color: colors.textSecondary,
      marginTop: 2,
    },
    closeCardButton: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: colors.chipBackground,
      alignItems: 'center',
      justifyContent: 'center',
    },

    // Metrics Row (Distance, Rating, Open Time)
    metricsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.inputBackground,
      borderRadius: radius.lg,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      marginTop: spacing.md,
      justifyContent: 'space-between',
    },
    metricItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    metricText: {
      fontSize: fontSizes.xs,
      color: colors.textPrimary,
      fontWeight: fontWeights.semibold,
    },
    metricDivider: {
      width: 1,
      height: 14,
      backgroundColor: colors.borderStrong,
    },

    // Fuel prices row
    fuelPricesRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.xs,
      marginTop: spacing.sm,
    },
    fuelPriceChip: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isDark ? 'rgba(245, 158, 11, 0.16)' : '#FFFBEB',
      borderRadius: radius.md,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(245, 158, 11, 0.35)' : '#FDE68A',
      gap: 4,
    },
    fuelPriceType: {
      fontSize: 10,
      fontWeight: fontWeights.bold,
      color: isDark ? '#FBBF24' : '#92400E',
    },
    fuelPriceRate: {
      fontSize: 11,
      fontWeight: fontWeights.bold,
      color: isDark ? '#FDE68A' : '#78350F',
    },

    // Services Chips
    servicesRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.xs,
      marginTop: spacing.sm,
    },
    serviceTag: {
      backgroundColor: colors.brandTealBackground,
      borderRadius: radius.md,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(45, 212, 191, 0.3)' : '#CCFBF1',
    },
    serviceTagText: {
      fontSize: 10,
      color: colors.primary,
      fontWeight: fontWeights.medium,
    },

    // Action CTA buttons
    cardActionRow: {
      flexDirection: 'row',
      gap: spacing.sm,
      marginTop: spacing.md,
    },
    navigateButton: {
      flex: 1.4,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: palette.teal600,
      borderRadius: radius.xl,
      paddingVertical: 12,
      gap: spacing.xs,
      shadowColor: palette.teal700,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 8,
      elevation: 4,
    },
    navigateButtonText: {
      color: '#FFFFFF',
      fontSize: fontSizes.xs,
      fontWeight: fontWeights.bold,
      letterSpacing: 0.2,
    },
    callButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.surface,
      borderRadius: radius.xl,
      paddingVertical: 12,
      borderWidth: 1.5,
      borderColor: colors.primary,
      gap: spacing.xs,
    },
    callButtonText: {
      color: colors.primary,
      fontSize: fontSizes.xs,
      fontWeight: fontWeights.bold,
    },

    // --- List View Mode Styles ---
    listModeContainer: {
      flex: 1,
      backgroundColor: colors.background,
      paddingTop: 110,
    },
    listModeContent: {
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing['6xl'],
      gap: spacing.md,
    },
    listHeaderInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: spacing.xs,
    },
    listHeaderText: {
      fontSize: fontSizes.xs,
      fontWeight: fontWeights.semibold,
      color: colors.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    listItemCard: {
      backgroundColor: colors.surface,
      borderRadius: radius['2xl'],
      padding: spacing.lg,
      borderWidth: 1.2,
      borderColor: colors.borderStrong,
      shadowColor: '#0F766E',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
    },
  });
};
