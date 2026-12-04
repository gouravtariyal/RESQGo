import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  Linking,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { AppStatusBar } from '../../components/common/AppStatusBar';
import { BackButton } from '../../components/common/BackButton';
import type { AppStackParamList } from '../../navigation/types';
import { getMapsDirectionsUrl, getMapsFallbackUrl } from '../../platform/platformConfig';
import { palette } from '../../theme/colors';
import { useAppTheme } from '../../theme/ThemeContext';
import { NEARBY_MAP_PLACES, USER_CURRENT_LOCATION } from './data';
import { createStyles } from './styles';
import type { MapCategory, MapPlace } from './types';

type MapScreenNavigationProp = NativeStackNavigationProp<AppStackParamList, 'NearbyMap'>;
type MapScreenRouteProp = RouteProp<AppStackParamList, 'NearbyMap'>;

const CATEGORY_TABS: { id: MapCategory; label: string; icon: string }[] = [
  { id: 'all', label: 'All Places', icon: '📍' },
  { id: 'petrol', label: 'Petrol Pumps', icon: '⛽' },
  { id: 'garage', label: 'Garages & Mechanics', icon: '🛠️' },
  { id: 'ev', label: 'EV Charging', icon: '🔋' },
  { id: 'tow', label: 'Tow Truck', icon: '🚚' },
];

export const NearbyMapScreen: React.FC = () => {
  const navigation = useNavigation<MapScreenNavigationProp>();
  const route = useRoute<MapScreenRouteProp>();
  const { width, height } = useWindowDimensions();
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(
    () => createStyles(width, height, colors),
    [colors, height, width],
  );

  // Initial category from route params (e.g. from Home quick actions)
  const initialCategory: MapCategory = route.params?.category ?? 'all';
  const [selectedCategory, setSelectedCategory] = useState<MapCategory>(initialCategory);

  useEffect(() => {
    if (route.params?.category) {
      setSelectedCategory(route.params.category);
    }
  }, [route.params?.category]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [, setZoomLevel] = useState<number>(1);

  // Radar animation for user's beacon
  const radarAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(radarAnim, {
          toValue: 1,
          duration: 2200,
          useNativeDriver: true,
        }),
        Animated.timing(radarAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [radarAnim]);

  // Filtered places based on category and search query
  const filteredPlaces = useMemo(() => {
    return NEARBY_MAP_PLACES.filter(place => {
      const matchesCategory =
        selectedCategory === 'all' || place.category === selectedCategory;

      if (!matchesCategory) {
        return false;
      }

      if (!searchQuery.trim()) {
        return true;
      }

      const q = searchQuery.toLowerCase().trim();
      return (
        place.name.toLowerCase().includes(q) ||
        place.brand.toLowerCase().includes(q) ||
        place.address.toLowerCase().includes(q) ||
        place.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory]);

  // Active selected place details
  const selectedPlace = useMemo(() => {
    if (!selectedPlaceId) {
      return null;
    }
    return NEARBY_MAP_PLACES.find(p => p.id === selectedPlaceId) ?? null;
  }, [selectedPlaceId]);

  // Handle open navigation in Google Maps / Apple Maps
  const handleGetDirections = useCallback((place: MapPlace) => {
    const { lat, lng } = place.coordinates;
    const url = getMapsDirectionsUrl(lat, lng, place.name);
    const fallbackUrl = getMapsFallbackUrl(lat, lng);

    Linking.canOpenURL(url)
      .then(supported => {
        Linking.openURL(supported ? url : fallbackUrl);
      })
      .catch(() => {
        Linking.openURL(fallbackUrl);
      });
  }, []);

  // Handle calling the place directly
  const handleCallPlace = useCallback((place: MapPlace) => {
    if (place.phoneNumber) {
      Linking.openURL(`tel:${place.phoneNumber}`);
    }
  }, []);

  const handleSelectPlace = useCallback((place: MapPlace) => {
    setSelectedPlaceId(current => (current === place.id ? null : place.id));
  }, []);

  const handleCenterUser = useCallback(() => {
    setZoomLevel(1);
    setSelectedPlaceId(null);
  }, []);

  const handleZoomIn = useCallback(() => {
    setZoomLevel(prev => Math.min(prev + 0.25, 1.75));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoomLevel(prev => Math.max(prev - 0.25, 0.75));
  }, []);

  const radarScale = radarAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.8, 2.4],
  });

  const radarOpacity = radarAnim.interpolate({
    inputRange: [0, 0.7, 1],
    outputRange: [0.65, 0.25, 0],
  });

  return (
    <View style={styles.container}>
      <AppStatusBar
        barStyle={colors.statusBarStyle}
        backgroundColor={colors.background}
        translucent={false}
      />

      {/* --- Floating Top Bar: Back, Search, View Toggle, and Filter Tabs --- */}
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.topOverlay} pointerEvents="box-none">
        <View style={styles.headerRow}>
          <BackButton
            onPress={() => {
              if (navigation.canGoBack()) {
                navigation.goBack();
              } else {
                (navigation as any).navigate('Home');
              }
            }}
          />

          <View style={styles.searchContainer}>
            <Ionicons name="search" size={18} color="#64748B" />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search petrol pump, garage, area..."
              placeholderTextColor={colors.placeholder}
              style={styles.searchInput}
            />
            {searchQuery.length > 0 && (
              <Pressable
                onPress={() => setSearchQuery('')}
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                style={styles.clearSearchButton}>
                <Ionicons name="close-circle" size={16} color="#94A3B8" />
              </Pressable>
            )}
          </View>

          <Pressable
            onPress={() => setViewMode(m => (m === 'map' ? 'list' : 'map'))}
            accessibilityRole="button"
            accessibilityLabel={viewMode === 'map' ? 'Switch to List view' : 'Switch to Map view'}
            style={styles.viewToggleButton}>
            <Ionicons
              name={viewMode === 'map' ? 'list' : 'map'}
              size={20}
              color={palette.teal600}
            />
          </Pressable>
        </View>

        {/* Category Filters Carousel */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtersScroll}
          contentContainerStyle={styles.filtersContent}>
          {CATEGORY_TABS.map(tab => {
            const isActive = selectedCategory === tab.id;
            return (
              <Pressable
                key={tab.id}
                onPress={() => {
                  setSelectedCategory(tab.id);
                  setSelectedPlaceId(null);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                accessibilityLabel={tab.label}
                style={[styles.filterChip, isActive && styles.filterChipActive]}>
                <Text style={styles.filterChipEmoji}>{tab.icon}</Text>
                <Text
                  style={[
                    styles.filterChipText,
                    isActive && styles.filterChipTextActive,
                  ]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </SafeAreaView>

      {/* --- Main View: Interactive Map or List View --- */}
      {viewMode === 'map' ? (
        <View style={styles.mapContainer}>
          {/* Interactive SVG City Canvas with Roads, Water, Parks & Grid */}
          <Svg
            width={width}
            height={height}
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            style={styles.svgMap}>
            <Defs>
              <LinearGradient id="waterGrad" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0%" stopColor={isDark ? '#0C4A6E' : '#BAE6FD'} stopOpacity="0.85" />
                <Stop offset="100%" stopColor={isDark ? '#075985' : '#7DD3FC'} stopOpacity="0.95" />
              </LinearGradient>
              <LinearGradient id="parkGrad" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor={isDark ? '#14532D' : '#DCFCE7'} stopOpacity="0.8" />
                <Stop offset="100%" stopColor={isDark ? '#166534' : '#BBF7D0'} stopOpacity="0.9" />
              </LinearGradient>
            </Defs>

            {/* City Ground */}
            <Rect x="0" y="0" width="100" height="100" fill={isDark ? '#0F172A' : '#F1F5F9'} />

            {/* Green Park Zones */}
            <Path
              d="M 5 5 Q 18 15 22 2 M 22 2 L 32 8 Q 28 22 12 20 Z"
              fill="url(#parkGrad)"
            />
            <Path
              d="M 68 70 Q 88 65 92 82 L 80 95 Q 65 90 68 70 Z"
              fill="url(#parkGrad)"
            />
            <Circle cx="50" cy="50" r="14" fill={isDark ? '#1E293B' : '#E2E8F0'} />
            <Circle cx="50" cy="50" r="10" fill={isDark ? '#064E3B' : '#ECFDF5'} />

            {/* River / Water Canal */}
            <Path
              d="M 95 0 Q 85 40 92 70 T 88 100 L 100 100 L 100 0 Z"
              fill="url(#waterGrad)"
            />

            {/* Road Network - Secondary Streets */}
            <G stroke={isDark ? '#1E293B' : '#E2E8F0'} strokeWidth="1.2">
              <Line x1="0" y1="20" x2="100" y2="20" />
              <Line x1="0" y1="40" x2="100" y2="40" />
              <Line x1="0" y1="60" x2="100" y2="60" />
              <Line x1="0" y1="80" x2="100" y2="80" />
              <Line x1="20" y1="0" x2="20" y2="100" />
              <Line x1="40" y1="0" x2="40" y2="100" />
              <Line x1="60" y1="0" x2="60" y2="100" />
              <Line x1="80" y1="0" x2="80" y2="100" />
            </G>

            {/* Major Arterial Highways (Radial from Center) */}
            <G stroke={isDark ? '#334155' : '#CBD5E1'} strokeWidth="2.8">
              <Line x1="0" y1="50" x2="100" y2="50" />
              <Line x1="50" y1="0" x2="50" y2="100" />
              <Line x1="15" y1="15" x2="85" y2="85" />
              <Line x1="15" y1="85" x2="85" y2="15" />
              <Circle cx="50" cy="50" r="30" fill="none" strokeWidth="2.2" />
            </G>
            {/* White Lane Markings */}
            <G stroke={isDark ? '#475569' : '#FFFFFF'} strokeWidth="0.8">
              <Line x1="0" y1="50" x2="100" y2="50" />
              <Line x1="50" y1="0" x2="50" y2="100" />
              <Circle cx="50" cy="50" r="30" fill="none" strokeWidth="0.6" strokeDasharray="2, 2" />
            </G>
          </Svg>

          {/* User Location Live Beacon & Radar */}
          <View
            style={[
              styles.userPinContainer,
              {
                left: `${USER_CURRENT_LOCATION.mapX}%`,
                top: `${USER_CURRENT_LOCATION.mapY}%`,
              },
            ]}>
            <Animated.View
              style={[
                styles.userRadarPulse,
                {
                  transform: [{ scale: radarScale }],
                  opacity: radarOpacity,
                },
              ]}
            />
            <View style={styles.userLabelBadge}>
              <Text style={styles.userLabelText}>YOU</Text>
            </View>
            <View style={styles.userCenterDot} />
          </View>

          {/* Place Markers On Map */}
          {filteredPlaces.map(place => {
            const isSelected = selectedPlaceId === place.id;

            return (
              <Pressable
                key={place.id}
                onPress={() => handleSelectPlace(place)}
                accessibilityRole="button"
                accessibilityLabel={`${place.name}, ${place.categoryLabel}, ${place.distanceKm} km away`}
                style={[
                  styles.placePin,
                  {
                    left: `${place.coordinates.mapX}%`,
                    top: `${place.coordinates.mapY}%`,
                  },
                  isSelected && styles.placePinActive,
                ]}>
                {isSelected && <View style={styles.pinHaloActive} />}

                <View
                  style={[
                    styles.pinBubble,
                    place.category === 'petrol' && styles.pinBubblePetrol,
                    place.category === 'garage' && styles.pinBubbleGarage,
                    place.category === 'ev' && styles.pinBubbleEv,
                    place.category === 'tow' && styles.pinBubbleTow,
                    isSelected && styles.pinBubbleActive,
                  ]}>
                  <Text style={styles.pinEmoji}>{place.icon}</Text>
                </View>

                <View style={styles.pinDistanceTag}>
                  <Text style={styles.pinDistanceTagText}>
                    {place.distanceKm} km
                  </Text>
                </View>
              </Pressable>
            );
          })}

          {/* Floating Map Zoom & Center Controls */}
          <View style={styles.mapControlsWrap}>
            <Pressable
              onPress={handleCenterUser}
              accessibilityRole="button"
              accessibilityLabel="Re-center to my location"
              style={styles.controlButton}>
              <Ionicons name="locate" size={20} color={palette.teal600} />
            </Pressable>
            <Pressable
              onPress={handleZoomIn}
              accessibilityRole="button"
              accessibilityLabel="Zoom In"
              style={styles.controlButton}>
              <Ionicons name="add" size={22} color="#334155" />
            </Pressable>
            <Pressable
              onPress={handleZoomOut}
              accessibilityRole="button"
              accessibilityLabel="Zoom Out"
              style={styles.controlButton}>
              <Ionicons name="remove" size={22} color="#334155" />
            </Pressable>
          </View>

          {/* Floating Selected Place Bottom Detail Card */}
          {selectedPlace && (
            <View style={styles.bottomCardWrap}>
              <View style={styles.placeDetailCard}>
                <View style={styles.placeCardHeader}>
                  <View style={styles.placeCardIconBadge}>
                    <Text style={{ fontSize: 24 }}>{selectedPlace.icon}</Text>
                  </View>

                  <View style={styles.placeCardTitleWrap}>
                    <View style={styles.placeCardCategoryRow}>
                      <View style={styles.placeCardCategoryBadge}>
                        <Text style={styles.placeCardCategoryText}>
                          {selectedPlace.categoryLabel}
                        </Text>
                      </View>
                      <View style={styles.placeCardStatusBadge}>
                        <View style={styles.placeCardStatusDot} />
                        <Text style={styles.placeCardStatusText}>
                          {selectedPlace.openTimeText}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.placeCardName} numberOfLines={1}>
                      {selectedPlace.name}
                    </Text>
                    <Text style={styles.placeCardAddress} numberOfLines={1}>
                      {selectedPlace.address}
                    </Text>
                  </View>

                  <Pressable
                    onPress={() => setSelectedPlaceId(null)}
                    accessibilityRole="button"
                    accessibilityLabel="Close details"
                    style={styles.closeCardButton}>
                    <Ionicons name="close" size={16} color="#64748B" />
                  </Pressable>
                </View>

                {/* Metrics Row */}
                <View style={styles.metricsRow}>
                  <View style={styles.metricItem}>
                    <Ionicons name="navigate-circle" size={16} color={palette.teal600} />
                    <Text style={styles.metricText}>
                      {selectedPlace.distanceKm} km away
                    </Text>
                  </View>
                  <View style={styles.metricDivider} />
                  <View style={styles.metricItem}>
                    <Ionicons name="time" size={16} color="#F59E0B" />
                    <Text style={styles.metricText}>
                      {selectedPlace.etaMinutes} mins drive
                    </Text>
                  </View>
                  <View style={styles.metricDivider} />
                  <View style={styles.metricItem}>
                    <Ionicons name="star" size={15} color="#EAB308" />
                    <Text style={styles.metricText}>
                      {selectedPlace.rating} ({selectedPlace.reviewCount})
                    </Text>
                  </View>
                </View>

                {/* Fuel prices if petrol pump */}
                {selectedPlace.fuelPrices && (
                  <View style={styles.fuelPricesRow}>
                    {selectedPlace.fuelPrices.map(fp => (
                      <View key={fp.type} style={styles.fuelPriceChip}>
                        <Text style={styles.fuelPriceType}>{fp.type}:</Text>
                        <Text style={styles.fuelPriceRate}>{fp.price}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {/* Garage services if garage */}
                {selectedPlace.garageServices && (
                  <View style={styles.servicesRow}>
                    {selectedPlace.garageServices.slice(0, 3).map((service, idx) => (
                      <View key={idx} style={styles.serviceTag}>
                        <Text style={styles.serviceTagText}>✓ {service}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {/* Action CTA Buttons */}
                <View style={styles.cardActionRow}>
                  <Pressable
                    onPress={() => handleGetDirections(selectedPlace)}
                    accessibilityRole="button"
                    accessibilityLabel="Get turn by turn directions"
                    style={styles.navigateButton}>
                    <Ionicons name="navigate" size={16} color="#FFFFFF" />
                    <Text style={styles.navigateButtonText}>Directions</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => handleCallPlace(selectedPlace)}
                    accessibilityRole="button"
                    accessibilityLabel="Call now"
                    style={styles.callButton}>
                    <Ionicons name="call" size={16} color={palette.teal600} />
                    <Text style={styles.callButtonText}>Call</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          )}
        </View>
      ) : (
        /* --- List View Mode (Sorted by distance) --- */
        <View style={styles.listModeContainer}>
          <FlatList
            data={filteredPlaces}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.listModeContent}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={
              <View style={styles.listHeaderInfo}>
                <Text style={styles.listHeaderText}>
                  Found {filteredPlaces.length} nearby locations
                </Text>
                <Text style={styles.listHeaderText}>
                  Near Connaught Place
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <View style={styles.listItemCard}>
                <View style={styles.placeCardHeader}>
                  <View style={styles.placeCardIconBadge}>
                    <Text style={{ fontSize: 24 }}>{item.icon}</Text>
                  </View>

                  <View style={styles.placeCardTitleWrap}>
                    <View style={styles.placeCardCategoryRow}>
                      <View style={styles.placeCardCategoryBadge}>
                        <Text style={styles.placeCardCategoryText}>
                          {item.categoryLabel}
                        </Text>
                      </View>
                      <View style={styles.placeCardStatusBadge}>
                        <View style={styles.placeCardStatusDot} />
                        <Text style={styles.placeCardStatusText}>
                          {item.openTimeText}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.placeCardName}>{item.name}</Text>
                    <Text style={styles.placeCardAddress}>{item.address}</Text>
                  </View>
                </View>

                {/* Metrics Row */}
                <View style={styles.metricsRow}>
                  <View style={styles.metricItem}>
                    <Ionicons name="navigate-circle" size={16} color={palette.teal600} />
                    <Text style={styles.metricText}>{item.distanceKm} km</Text>
                  </View>
                  <View style={styles.metricDivider} />
                  <View style={styles.metricItem}>
                    <Ionicons name="time" size={16} color="#F59E0B" />
                    <Text style={styles.metricText}>{item.etaMinutes} mins</Text>
                  </View>
                  <View style={styles.metricDivider} />
                  <View style={styles.metricItem}>
                    <Ionicons name="star" size={15} color="#EAB308" />
                    <Text style={styles.metricText}>
                      {item.rating} ({item.reviewCount})
                    </Text>
                  </View>
                </View>

                {/* Fuel rates or Services */}
                {item.fuelPrices && (
                  <View style={styles.fuelPricesRow}>
                    {item.fuelPrices.map(fp => (
                      <View key={fp.type} style={styles.fuelPriceChip}>
                        <Text style={styles.fuelPriceType}>{fp.type}:</Text>
                        <Text style={styles.fuelPriceRate}>{fp.price}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {item.garageServices && (
                  <View style={styles.servicesRow}>
                    {item.garageServices.slice(0, 3).map((svc, idx) => (
                      <View key={idx} style={styles.serviceTag}>
                        <Text style={styles.serviceTagText}>✓ {svc}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {/* Actions */}
                <View style={styles.cardActionRow}>
                  <Pressable
                    onPress={() => handleGetDirections(item)}
                    style={styles.navigateButton}>
                    <Ionicons name="navigate" size={16} color="#FFFFFF" />
                    <Text style={styles.navigateButtonText}>Directions</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => handleCallPlace(item)}
                    style={styles.callButton}>
                    <Ionicons name="call" size={16} color={palette.teal600} />
                    <Text style={styles.callButtonText}>Call</Text>
                  </Pressable>
                </View>
              </View>
            )}
          />
        </View>
      )}
    </View>
  );
};

export default NearbyMapScreen;
