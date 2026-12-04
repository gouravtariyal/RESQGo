import React, { memo, useCallback, useMemo } from 'react';
import {
  FlatList,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import type { CompositeNavigationProp } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { AppStatusBar } from '../../components/common/AppStatusBar';
import type { AppStackParamList, BottomTabParamList } from '../../navigation/types';
import { useDoubleBackToExit } from '../../platform/backExit';
import { useAppTheme } from '../../theme/ThemeContext';
import { useProfileStore } from '../profile/profileStore';
import {
  HERO_GRADIENT_COLORS,
  HERO_GRADIENT_END,
  HERO_GRADIENT_START,
  SCREEN_GRADIENT_END,
  SCREEN_GRADIENT_START,
  createStyles,
} from './styles';

type QuickAction = {
  id: string;
  title: string;
  icon: string;
};

type HomeNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<BottomTabParamList, 'Home'>,
  NativeStackNavigationProp<AppStackParamList>
>;

const QUICK_ACTIONS: QuickAction[] = [
  { id: 'emergency-sos', title: 'Emergency SOS', icon: '🚨' },
  { id: 'nearby-mechanics', title: 'Nearby Mechanics', icon: '🛠️' },
  { id: 'fuel-delivery', title: 'Fuel Delivery', icon: '⛽' },
  { id: 'ev-charging', title: 'EV Charging', icon: '🔋' },
  { id: 'tow-truck', title: 'Tow Truck', icon: '🚚' },
  { id: 'flat-tyre-help', title: 'Flat Tyre Help', icon: '🛞' },
];

/**
 * HomeScreen
 * ----------
 * Premium dashboard shown after authentication.
 * It presents the most common help paths and recent account context in one place.
 */
export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<HomeNavigationProp>();
  const { width } = useWindowDimensions();
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(width, colors), [colors, width]);
  const { profile } = useProfileStore();

  const userDisplayName = useMemo(() => {
    if (profile.name && profile.name.trim().length > 0) {
      return profile.name.trim();
    }
    return 'Gourav';
  }, [profile.name]);

  // Standard Android UX: double tap back button within 2 seconds to exit the app
  useDoubleBackToExit();

  // These handlers are placeholders for future feature navigation wiring.
  const handleGetHelp = useCallback(() => {
    navigation.navigate('AIAssistant');
  }, [navigation]);

  const handleOpenNearbyServices = useCallback(() => {
    navigation.navigate('NearbyServices');
  }, [navigation]);

  const handleOpenMap = useCallback(
    (category: 'all' | 'petrol' | 'garage' | 'ev' | 'tow' = 'all') => {
      navigation.navigate('NearbyMap', { category });
    },
    [navigation],
  );

  // Home lives in Bottom Tabs; Notifications is a sibling stack screen on AppNavigator.
  const handleOpenNotifications = useCallback(() => {
    navigation.navigate('Notifications');
  }, [navigation]);

  const handleQuickActionPress = useCallback(
    (actionId: string) => {
      if (actionId === 'emergency-sos') {
        navigation.navigate('EmergencySOS');
        return;
      }
      if (actionId === 'nearby-mechanics') {
        navigation.navigate('NearbyMap', { category: 'garage' });
        return;
      }
      if (actionId === 'fuel-delivery') {
        navigation.navigate('NearbyMap', { category: 'petrol' });
        return;
      }
      if (actionId === 'tow-truck') {
        navigation.navigate('NearbyMap', { category: 'tow' });
        return;
      }
      if (actionId === 'ev-charging') {
        navigation.navigate('NearbyMap', { category: 'ev' });
        return;
      }

      navigation.navigate('NearbyServices');
    },
    [navigation],
  );

  const renderQuickAction = useCallback(
    ({ item }: { item: QuickAction }) => (
      <QuickActionCard
        id={item.id}
        icon={item.icon}
        title={item.title}
        onPress={() => handleQuickActionPress(item.id)}
      />
    ),
    [handleQuickActionPress],
  );

  const listHeader = useMemo(
    () => (
      <View>
        {/* Top header gives the user immediate personal context. */}
        <View style={styles.header}>
          <View style={styles.headerTextWrap}>
            <Text style={styles.greeting}>Good Morning</Text>
            <Text style={styles.userName}>{userDisplayName}</Text>

            <Pressable
              onPress={() => handleOpenMap('all')}
              accessibilityRole="button"
              accessibilityLabel="View nearby places on live map"
              style={styles.locationRow}>
              <Text style={styles.locationIcon}>📍</Text>
              <Text style={styles.locationText}>Live Map • Explore Nearby</Text>
              <Ionicons name="chevron-forward" size={13} color={colors.primary} style={{ marginLeft: 3 }} />
            </Pressable>
          </View>

          <Pressable
            onPress={handleOpenNotifications}
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            style={styles.notificationButton}>
            <Ionicons name="notifications" size={21} color={colors.primary} />
            <View style={styles.notificationBadgeDot} />
          </Pressable>
        </View>

        {/* Hero card promotes the fastest help path in a premium visual block. */}
        <View style={styles.heroCard}>
          <LinearGradient
            colors={[...HERO_GRADIENT_COLORS]}
            start={HERO_GRADIENT_START}
            end={HERO_GRADIENT_END}
            style={styles.heroGradient}>
            {/* Subtle floating glow effect */}
            <View style={styles.heroDecorCircle} pointerEvents="none" />

            <View>
              <View style={styles.heroBadge}>
                <Text style={styles.heroBadgeText}>⚡ RESQGo AI Assistant</Text>
              </View>

              <Text style={styles.heroTitle}>Need roadside help?</Text>
              <Text style={styles.heroDescription}>
                Our AI will guide you instantly.
              </Text>
            </View>

            <Pressable
              onPress={handleGetHelp}
              accessibilityRole="button"
              accessibilityLabel="Get Help"
              style={styles.heroButton}>
              <Text style={styles.heroButtonText}>Get Help  →</Text>
            </Pressable>
          </LinearGradient>
        </View>

        {/* Dedicated "Find on Map" Card */}
        <Pressable
          onPress={() => handleOpenMap('all')}
          accessibilityRole="button"
          accessibilityLabel="Find nearest petrol pumps and garages on map"
          style={styles.mapBannerCard}>
          <View style={styles.mapBannerContent}>
            <View style={styles.mapBannerBadge}>
              <Ionicons name="navigate" size={11} color={colors.primary} />
              <Text style={styles.mapBannerBadgeText}>LIVE RADAR MAP</Text>
            </View>
            <Text style={styles.mapBannerTitle}>Find Nearest Petrol Pumps & Garages</Text>
            <Text style={styles.mapBannerSubtitle}>
              Live fuel rates, open garages, EV chargers & directions
            </Text>
            <View style={styles.mapBannerQuickPills}>
              <Pressable
                onPress={() => handleOpenMap('petrol')}
                accessibilityRole="button"
                accessibilityLabel="Find petrol pumps"
                style={styles.mapBannerPill}>
                <Text style={styles.mapBannerPillText}>⛽ Petrol Pumps</Text>
              </Pressable>
              <Pressable
                onPress={() => handleOpenMap('garage')}
                accessibilityRole="button"
                accessibilityLabel="Find garages"
                style={styles.mapBannerPill}>
                <Text style={styles.mapBannerPillText}>🛠️ Garages</Text>
              </Pressable>
              <Pressable
                onPress={() => handleOpenMap('ev')}
                accessibilityRole="button"
                accessibilityLabel="Find EV charging"
                style={styles.mapBannerPill}>
                <Text style={styles.mapBannerPillText}>🔋 EV Stations</Text>
              </Pressable>
            </View>
          </View>
          <View style={styles.mapBannerArrow}>
            <Ionicons name="arrow-forward" size={18} color={colors.primary} />
          </View>
        </Pressable>

        {/* Quick actions highlight the most common help categories. */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
        </View>
      </View>
    ),
    [
      handleGetHelp,
      handleOpenMap,
      handleOpenNotifications,
      styles.greeting,
      styles.header,
      styles.headerTextWrap,
      styles.heroBadge,
      styles.heroBadgeText,
      styles.heroButton,
      styles.heroButtonText,
      styles.heroCard,
      styles.heroDescription,
      styles.heroGradient,
      styles.heroTitle,
      styles.locationIcon,
      styles.locationRow,
      styles.locationText,
      styles.mapBannerArrow,
      styles.mapBannerBadge,
      styles.mapBannerBadgeText,
      styles.mapBannerCard,
      styles.mapBannerContent,
      styles.mapBannerPill,
      styles.mapBannerPillText,
      styles.mapBannerQuickPills,
      styles.mapBannerSubtitle,
      styles.mapBannerTitle,
      styles.notificationBadgeDot,
      styles.notificationButton,
      styles.heroDecorCircle,
      styles.section,
      styles.sectionTitle,
      styles.userName,
      userDisplayName,
    ],
  );

  const listFooter = useMemo(
    () => (
      <View>
        {/* Nearby services card shows the closest trusted service option. */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Nearby Services</Text>
            <Pressable
              onPress={() => handleOpenMap('garage')}
              accessibilityRole="button"
              accessibilityLabel="View nearby garages on live map"
              style={styles.viewMapBadge}>
              <Ionicons name="map" size={13} color={colors.primary} />
              <Text style={styles.viewMapBadgeText}>Live Map</Text>
            </Pressable>
          </View>
          <Pressable
            onPress={handleOpenNearbyServices}
            accessibilityRole="button"
            accessibilityLabel="Open nearby services">
            <SurfaceCard>
              <View style={styles.serviceHeader}>
                <View style={styles.serviceNameWrap}>
                  <Text style={styles.serviceName}>Sharma Auto Care</Text>
                  <Text style={styles.serviceMeta}>Nearest mechanic near your location</Text>
                </View>

                <View style={styles.serviceStatusWrap}>
                  <Text style={styles.serviceStatusText}>Open</Text>
                </View>
              </View>

              <View style={styles.serviceStatsRow}>
                <StatBlock label="Distance" value="1.8 km" />
                <StatBlock label="Rating" value="4.8 / 5" />
                <StatBlock label="Status" value="Open Now" />
              </View>
            </SurfaceCard>
          </Pressable>
        </View>

        {/* Recent activity gives users quick confidence about their last request. */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <SurfaceCard>
            <Text style={styles.activityLabel}>Last roadside request</Text>
            <Text style={styles.activityValue}>Battery jump-start assistance</Text>

            <Text style={styles.activityLabel}>Vehicle details</Text>
            <Text style={styles.activityValue}>Hyundai i20 Sportz - White</Text>

            <Text style={styles.activityLabel}>Status</Text>
            <View style={styles.activityStatusWrap}>
              <Text style={styles.activityStatusText}>Technician On The Way</Text>
            </View>
          </SurfaceCard>
        </View>
      </View>
    ),
    [
      handleOpenMap,
      handleOpenNearbyServices,
      styles.activityLabel,
      styles.activityStatusText,
      styles.activityStatusWrap,
      styles.activityValue,
      styles.section,
      styles.sectionHeaderRow,
      styles.sectionTitle,
      styles.serviceHeader,
      styles.serviceMeta,
      styles.serviceName,
      styles.serviceNameWrap,
      styles.serviceStatsRow,
      styles.serviceStatusText,
      styles.serviceStatusWrap,
      styles.viewMapBadge,
      styles.viewMapBadgeText,
    ],
  );

  return (
    <LinearGradient
      colors={[...colors.mintGradient]}
      start={SCREEN_GRADIENT_START}
      end={SCREEN_GRADIENT_END}
      style={styles.gradient}>
      <AppStatusBar
        barStyle={colors.statusBarStyle}
        backgroundColor={colors.statusBarBackground}
        translucent={false}
      />
      {/* Bottom safe area is handled by the floating Bottom Tab Navigator. */}
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <FlatList
          data={QUICK_ACTIONS}
          keyExtractor={item => item.id}
          renderItem={renderQuickAction}
          numColumns={2}
          columnWrapperStyle={styles.actionRow}
          ListHeaderComponent={listHeader}
          ListFooterComponent={listFooter}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      </SafeAreaView>
    </LinearGradient>
  );
};

type QuickActionCardProps = {
  id: string;
  icon: string;
  title: string;
  onPress: () => void;
};

/**
 * SurfaceCard
 * -----------
 * Reusable dashboard wrapper that keeps section cards visually consistent.
 */
const SurfaceCard: React.FC<React.PropsWithChildren> = ({ children }) => {
  const { width } = useWindowDimensions();
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(width, colors), [colors, width]);

  return <View style={styles.card}>{children}</View>;
};

/**
 * QuickActionCard
 * ---------------
 * Reusable action tile used inside the quick action grid.
 */
const QuickActionCard: React.FC<QuickActionCardProps> = memo(({ id, icon, title, onPress }) => {
  const { width } = useWindowDimensions();
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(width, colors), [colors, width]);

  const isSOS = id === 'emergency-sos';

  const iconWrapStyle = useMemo(() => {
    switch (id) {
      case 'emergency-sos':
        return styles.actionIconWrapSOS;
      case 'fuel-delivery':
        return styles.actionIconWrapFuel;
      case 'ev-charging':
        return styles.actionIconWrapEv;
      case 'flat-tyre-help':
        return styles.actionIconWrapTyre;
      default:
        return undefined;
    }
  }, [id, styles]);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={[styles.actionCard, isSOS && styles.actionCardSOS]}>
      <View style={[styles.actionIconWrap, iconWrapStyle]}>
        <Text style={styles.actionIcon}>{icon}</Text>
      </View>

      <Text style={styles.actionTitle}>{title}</Text>
    </Pressable>
  );
});
QuickActionCard.displayName = 'QuickActionCard';

type StatBlockProps = {
  label: string;
  value: string;
};

/**
 * StatBlock
 * ---------
 * Small reusable value pair used inside the nearby service card.
 */
const StatBlock: React.FC<StatBlockProps> = memo(({ label, value }) => {
  const { width } = useWindowDimensions();
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(width, colors), [colors, width]);

  return (
    <View style={styles.statBlock}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
});
StatBlock.displayName = 'StatBlock';

export default HomeScreen;
