import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';

import {
  getEvStatus,
  simulateEvState,
  syncEvTelemetry,
  type EvTelemetryResponse,
} from '../../api/evApi';
import { AppStatusBar } from '../../components/common/AppStatusBar';
import { BackButton } from '../../components/common/BackButton';
import type { AppStackParamList } from '../../navigation/types';
import { colors, palette } from '../../theme/colors';

type EVDashboardRouteProp = RouteProp<AppStackParamList, 'EVDashboard'>;
type EVDashboardNavigationProp = NativeStackNavigationProp<AppStackParamList, 'EVDashboard'>;

export const EVDashboardScreen: React.FC = () => {
  const route = useRoute<EVDashboardRouteProp>();
  const navigation = useNavigation<EVDashboardNavigationProp>();
  const { width } = useWindowDimensions();

  const {
    vehicleId,
    vehicleName,
    registrationNumber,
    manufacturer = 'Tata',
    model = 'Nexon EV',
    vin = 'MAT622144NKA12345',
  } = route.params;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [telemetry, setTelemetry] = useState<EvTelemetryResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showSimModal, setShowSimModal] = useState(false);
  const [showPartnerModal, setShowPartnerModal] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Load telemetry data from backend
  const loadTelemetry = useCallback(
    async (isManualRefresh = false) => {
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setErrorMessage(null);

      try {
        const data = await getEvStatus(vehicleId, {
          vin,
          registrationNumber,
          make: manufacturer,
          model,
        });
        setTelemetry(data);
      } catch (err: any) {
        const message =
          err?.response?.data?.message ||
          err?.message ||
          'Failed to connect to telematics service.';
        setErrorMessage(message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [manufacturer, model, registrationNumber, vehicleId, vin]
  );

  useEffect(() => {
    loadTelemetry();
  }, [loadTelemetry]);

  // Request fresh telematics ping from vehicle
  const handleSyncNow = useCallback(async () => {
    if (syncing) return;
    setSyncing(true);

    try {
      const updated = await syncEvTelemetry(vehicleId, {
        vin,
        registrationNumber,
        force: false,
      });
      setTelemetry(updated);

      if (updated.isThrottled) {
        Alert.alert(
          'Cached Data Used',
          `To protect your EV's 12V auxiliary battery from drain, hardware pings are spaced at least 30 seconds apart. (Wait ${updated.throttleRemainingSec}s for live ping)`
        );
      }
    } catch (err: any) {
      Alert.alert(
        'Sync Failed',
        err?.response?.data?.message || err?.message || 'Unable to sync telematics.'
      );
    } finally {
      setSyncing(false);
    }
  }, [registrationNumber, syncing, vehicleId, vin]);

  // Apply simulated vehicle condition
  const handleApplyPreset = useCallback(
    async (
      preset:
        | 'normal'
        | 'charging_ac'
        | 'fast_charging_dc'
        | 'low_battery_critical'
        | 'sleeping_stale'
        | 'offline_disconnected'
    ) => {
      setShowSimModal(false);
      setLoading(true);
      try {
        const updated = await simulateEvState(vehicleId, preset);
        setTelemetry(updated);
      } catch (err: any) {
        Alert.alert('Simulation Error', err?.message || 'Failed to apply preset.');
      } finally {
        setLoading(false);
      }
    },
    [vehicleId]
  );

  // Dynamic colors based on State of Charge
  const soc = telemetry?.battery?.socPercent ?? 75;
  const isCharging =
    telemetry?.charging?.status === 'CHARGING' ||
    telemetry?.charging?.status === 'FAST_CHARGING';

  const socColor = useMemo(() => {
    if (soc <= 20) return palette.red500;
    if (soc <= 45) return palette.amber500;
    return palette.green500;
  }, [soc]);

  const socGradient = useMemo(() => {
    if (soc <= 20) return ['#EF4444', '#DC2626'];
    if (soc <= 45) return ['#F59E0B', '#D97706'];
    return ['#14B8A6', '#0D9488'];
  }, [soc]);

  return (
    <LinearGradient
      colors={['#0F172A', '#134E4A', '#0F172A']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.gradient}>
      <AppStatusBar barStyle="light-content" backgroundColor="#0F172A" />
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        {/* Navigation Header */}
        <View style={styles.header}>
          <BackButton />
          <View style={styles.headerTitleWrap}>
            <Text style={styles.headerTitle}>{vehicleName}</Text>
            <View style={styles.headerBadgeRow}>
              <Text style={styles.regBadge}>{registrationNumber}</Text>
              <Text style={styles.modelBadge}>{model}</Text>
            </View>
          </View>

          <Pressable
            onPress={() => setShowSimModal(true)}
            accessibilityRole="button"
            accessibilityLabel="Testing Simulator Options"
            style={styles.simButton}>
            <Ionicons name="options-outline" size={20} color="#2DD4BF" />
          </Pressable>
        </View>

        {/* Integration Status Bar */}
        <View style={styles.statusBarWrap}>
          <Pressable
            onPress={() => setShowPartnerModal(true)}
            style={styles.providerBadge}>
            <Ionicons
              name={
                telemetry?.provider === 'TATA_OFFICIAL_PARTNER'
                  ? 'shield-checkmark'
                  : 'flask-outline'
              }
              size={14}
              color={
                telemetry?.provider === 'TATA_OFFICIAL_PARTNER' ? '#10B981' : '#2DD4BF'
              }
            />
            <Text style={styles.providerText}>
              {telemetry?.provider === 'TATA_OFFICIAL_PARTNER'
                ? 'Official Tata Partner'
                : 'Telematics Sandbox (Verified Safe)'}
            </Text>
            <Ionicons name="information-circle-outline" size={14} color="#94A3B8" />
          </Pressable>

          <Pressable
            onPress={handleSyncNow}
            disabled={syncing}
            style={styles.syncIconButton}>
            {syncing ? (
              <ActivityIndicator size="small" color="#2DD4BF" />
            ) : (
              <Ionicons name="refresh" size={16} color="#2DD4BF" />
            )}
          </Pressable>
        </View>

        {loading && !refreshing ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#2DD4BF" />
            <Text style={styles.loadingText}>Fetching EV Telematics...</Text>
          </View>
        ) : errorMessage ? (
          <View style={styles.centerContainer}>
            <Ionicons name="cloud-offline-outline" size={48} color="#EF4444" />
            <Text style={styles.errorTitle}>Telematics Unavailable</Text>
            <Text style={styles.errorSubtitle}>{errorMessage}</Text>
            <Pressable style={styles.retryButton} onPress={() => loadTelemetry()}>
              <Text style={styles.retryButtonText}>Retry Connection</Text>
            </Pressable>
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => loadTelemetry(true)}
                tintColor="#2DD4BF"
                colors={['#2DD4BF']}
              />
            }>
            {/* Stale / Sleep Warning Banner */}
            {telemetry?.freshness?.isStale ? (
              <View style={styles.warningBanner}>
                <Ionicons name="time-outline" size={18} color="#F59E0B" />
                <View style={styles.warningTextWrap}>
                  <Text style={styles.warningTitle}>Stale Vehicle Telematics</Text>
                  <Text style={styles.warningDescription}>
                    {telemetry.freshness.label}. The vehicle TCU is in power-saving sleep
                    mode to preserve the 12V auxiliary battery.
                  </Text>
                </View>
              </View>
            ) : null}

            {/* Low Battery Warning Banner */}
            {soc <= 20 ? (
              <View style={[styles.warningBanner, styles.criticalBanner]}>
                <Ionicons name="alert-circle" size={20} color="#EF4444" />
                <View style={styles.warningTextWrap}>
                  <Text style={[styles.warningTitle, { color: '#EF4444' }]}>
                    Low Battery Warning ({soc}%)
                  </Text>
                  <Text style={styles.warningDescription}>
                    Estimated range is below 45 km. We recommend navigating to the nearest
                    charging station.
                  </Text>
                </View>
              </View>
            ) : null}

            {/* Central Battery Card */}
            <View style={styles.batteryCard}>
              <View style={styles.batteryCardHeader}>
                <View style={styles.batteryIconWrap}>
                  <Ionicons
                    name={isCharging ? 'flash' : 'battery-charging'}
                    size={22}
                    color="#2DD4BF"
                  />
                  <Text style={styles.batteryCardTitle}>High-Voltage Traction Pack</Text>
                </View>

                <View
                  style={[
                    styles.connectivityChip,
                    telemetry?.connectivity?.status === 'ONLINE'
                      ? styles.onlineChip
                      : styles.offlineChip,
                  ]}>
                  <View
                    style={[
                      styles.dot,
                      {
                        backgroundColor:
                          telemetry?.connectivity?.status === 'ONLINE'
                            ? '#10B981'
                            : '#EF4444',
                      },
                    ]}
                  />
                  <Text style={styles.connectivityText}>
                    {telemetry?.connectivity?.status || 'ONLINE'}
                  </Text>
                </View>
              </View>

              {/* Main Gauge Readout */}
              <View style={styles.socReadoutRow}>
                <View style={styles.socPercentageWrap}>
                  <Text style={[styles.socPercentageText, { color: socColor }]}>
                    {soc}
                    <Text style={styles.socPercentSymbol}>%</Text>
                  </Text>
                  <Text style={styles.socSubtitle}>State of Charge</Text>
                </View>

                {/* Range Card */}
                <View style={styles.rangeBox}>
                  <Text style={styles.rangeValue}>
                    {telemetry?.battery?.estimatedRangeKm ?? 260}
                    <Text style={styles.rangeUnit}> km</Text>
                  </Text>
                  <Text style={styles.rangeSubtitle}>Estimated DTE Range</Text>
                </View>
              </View>

              {/* Visual SoC Bar */}
              <View style={styles.socBarTrack}>
                <LinearGradient
                  colors={[socGradient[0], socGradient[1]]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.socBarFill, { width: `${Math.max(5, Math.min(100, soc))}%` }]}
                />
              </View>

              {/* Quick Health Stats */}
              <View style={styles.batteryStatsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Battery Health</Text>
                  <Text style={styles.statValue}>
                    {telemetry?.battery?.batteryHealth || 'Good (98%)'}
                  </Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Pack Capacity</Text>
                  <Text style={styles.statValue}>
                    {telemetry?.battery?.capacityKwh || 40.5} kWh
                  </Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Data Freshness</Text>
                  <Text style={styles.statValue}>
                    {telemetry?.freshness?.label || 'Just now'}
                  </Text>
                </View>
              </View>
            </View>

            {/* Charging Status Card */}
            <View style={styles.chargingCard}>
              <View style={styles.chargingHeaderRow}>
                <View style={styles.chargingTitleWrap}>
                  <Ionicons
                    name={isCharging ? 'flash' : 'power-outline'}
                    size={20}
                    color={isCharging ? '#10B981' : '#94A3B8'}
                  />
                  <Text style={styles.chargingCardTitle}>Charging Telematics</Text>
                </View>

                <View
                  style={[
                    styles.chargingBadge,
                    isCharging ? styles.chargingActiveBadge : styles.chargingIdleBadge,
                  ]}>
                  <Text
                    style={[
                      styles.chargingBadgeText,
                      isCharging && styles.chargingActiveBadgeText,
                    ]}>
                    {telemetry?.charging?.status || 'DISCONNECTED'}
                  </Text>
                </View>
              </View>

              <View style={styles.chargingGrid}>
                <View style={styles.chargingGridItem}>
                  <Text style={styles.gridLabel}>Gun Connection</Text>
                  <View style={styles.gridValueRow}>
                    <Ionicons
                      name={
                        telemetry?.charging?.isPluggedIn
                          ? 'checkmark-circle'
                          : 'close-circle'
                      }
                      size={16}
                      color={telemetry?.charging?.isPluggedIn ? '#10B981' : '#64748B'}
                    />
                    <Text style={styles.gridValue}>
                      {telemetry?.charging?.isPluggedIn ? 'Plugged In' : 'Unplugged'}
                    </Text>
                  </View>
                </View>

                <View style={styles.chargingGridItem}>
                  <Text style={styles.gridLabel}>Live Power</Text>
                  <Text style={styles.gridValue}>
                    {telemetry?.charging?.chargingRateKw
                      ? `${telemetry.charging.chargingRateKw} kW`
                      : '0.0 kW'}
                  </Text>
                </View>

                <View style={styles.chargingGridItem}>
                  <Text style={styles.gridLabel}>Time to 100%</Text>
                  <Text style={styles.gridValue}>
                    {telemetry?.charging?.estimatedMinutesToFull
                      ? `${telemetry.charging.estimatedMinutesToFull} mins`
                      : isCharging
                      ? 'Calculating...'
                      : '--'}
                  </Text>
                </View>

                <View style={styles.chargingGridItem}>
                  <Text style={styles.gridLabel}>Charger Protocol</Text>
                  <Text style={styles.gridValue}>
                    {telemetry?.charging?.chargerType || 'None'}
                  </Text>
                </View>
              </View>
            </View>

            {/* Roadside Assistance & Map Quick Actions */}
            <View style={styles.actionsSection}>
              <Text style={styles.sectionHeader}>EV Roadside Services</Text>

              <Pressable
                onPress={() => navigation.navigate('NearbyMap', { category: 'ev' })}
                style={styles.actionCard}>
                <View style={[styles.actionIconWrap, { backgroundColor: '#134E4A' }]}>
                  <Ionicons name="battery-charging" size={24} color="#2DD4BF" />
                </View>
                <View style={styles.actionTextWrap}>
                  <Text style={styles.actionTitle}>Find Nearest EV Chargers</Text>
                  <Text style={styles.actionSubtitle}>
                    Locate Tata Power EZ Charge, Jio-bp & Zeon fast chargers
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
              </Pressable>

              <Pressable
                onPress={() => navigation.navigate('EmergencySOS')}
                style={styles.actionCard}>
                <View style={[styles.actionIconWrap, { backgroundColor: '#7F1D1D' }]}>
                  <Ionicons name="warning" size={24} color="#EF4444" />
                </View>
                <View style={styles.actionTextWrap}>
                  <Text style={styles.actionTitle}>Emergency Mobile EV Charging / Tow</Text>
                  <Text style={styles.actionSubtitle}>
                    Flatbed EV towing and mobile roadside charge boost
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
              </Pressable>
            </View>

            {/* Real Vehicle Hardware Testing Info Banner */}
            <View style={styles.vehicleInfoCard}>
              <View style={styles.vehicleInfoHeader}>
                <Ionicons name="car-sport-outline" size={18} color="#2DD4BF" />
                <Text style={styles.vehicleInfoTitle}>Hardware & VIN Pairing</Text>
              </View>
              <Text style={styles.vehicleInfoText}>
                Active VIN: <Text style={styles.vehicleInfoBold}>{vin}</Text>
              </Text>
              <Text style={styles.vehicleInfoSubtext}>
                Tata Connected Vehicle Platform (CVP) eSIM communicates directly with the
                vehicle TCU. Live telemetry pings wake up the unit via 4G network.
              </Text>
            </View>
          </ScrollView>
        )}

        {/* Simulator Preset Selection Modal */}
        <Modal
          visible={showSimModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowSimModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>EV Condition Simulator</Text>
                <Pressable onPress={() => setShowSimModal(false)}>
                  <Ionicons name="close" size={22} color="#94A3B8" />
                </Pressable>
              </View>
              <Text style={styles.modalSubtitle}>
                Select a test preset to verify how the RESQGo dashboard reacts to real-world
                battery states:
              </Text>

              <ScrollView style={styles.presetList}>
                <PresetOption
                  title="1. Normal Driving State"
                  description="78% SoC, 272 km range, Disconnected, 4G Online"
                  icon="car"
                  onPress={() => handleApplyPreset('normal')}
                />
                <PresetOption
                  title="2. AC Home/Office Charging"
                  description="48% SoC, 7.2 kW Type 2, 175 min remaining"
                  icon="flash-outline"
                  onPress={() => handleApplyPreset('charging_ac')}
                />
                <PresetOption
                  title="3. DC Fast Charging (CCS2)"
                  description="64% SoC, 48.5 kW, 28 min to 100%, Plugged in"
                  icon="flash"
                  onPress={() => handleApplyPreset('fast_charging_dc')}
                />
                <PresetOption
                  title="4. Critical Low Battery Alert"
                  description="12% SoC, 38 km range, Urgent recharge warning"
                  icon="warning"
                  color="#EF4444"
                  onPress={() => handleApplyPreset('low_battery_critical')}
                />
                <PresetOption
                  title="5. Vehicle TCU Deep Sleep"
                  description="82% SoC, Stale telemetry (4 hours ago), Power-saving"
                  icon="moon-outline"
                  color="#F59E0B"
                  onPress={() => handleApplyPreset('sleeping_stale')}
                />
                <PresetOption
                  title="6. Underground / Disconnected"
                  description="No GSM network signal, 24 hours stale data"
                  icon="cloud-offline"
                  color="#94A3B8"
                  onPress={() => handleApplyPreset('offline_disconnected')}
                />
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* Official Tata Partner Status Modal */}
        <Modal
          visible={showPartnerModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowPartnerModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <View style={styles.partnerHeaderWrap}>
                  <Ionicons name="shield-checkmark" size={22} color="#10B981" />
                  <Text style={styles.modalTitle}>Official Tata Integration</Text>
                </View>
                <Pressable onPress={() => setShowPartnerModal(false)}>
                  <Ionicons name="close" size={22} color="#94A3B8" />
                </Pressable>
              </View>

              <Text style={styles.partnerBodyText}>
                Tata Motors Passenger Electric Vehicles (Nexon.ev, Punch.ev, Tiago.ev) connect
                via the proprietary <Text style={styles.boldText}>Connected Vehicle Platform (CVP)</Text>.
              </Text>

              <View style={styles.complianceBox}>
                <Text style={styles.complianceTitle}>Official Compliance Policy:</Text>
                <Text style={styles.complianceItem}>
                  ✓ <Text style={styles.boldText}>Zero Reverse-Engineering:</Text> RESQGo does
                  not scrape private endpoints or store owner ZConnect passwords.
                </Text>
                <Text style={styles.complianceItem}>
                  ✓ <Text style={styles.boldText}>DPDP Act 2023 Consent:</Text> Live vehicle
                  telematics requires explicit owner OTP authorization with TPEML.
                </Text>
                <Text style={styles.complianceItem}>
                  ✓ <Text style={styles.boldText}>12V Battery Protection:</Text> Background
                  polling is strictly throttled to prevent auxiliary battery drain.
                </Text>
              </View>

              <Pressable
                style={styles.closeModalButton}
                onPress={() => setShowPartnerModal(false)}>
                <Text style={styles.closeModalButtonText}>Understood</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </LinearGradient>
  );
};

const PresetOption: React.FC<{
  title: string;
  description: string;
  icon: string;
  color?: string;
  onPress: () => void;
}> = ({ title, description, icon, color = '#2DD4BF', onPress }) => (
  <Pressable style={styles.presetItem} onPress={onPress}>
    <View style={[styles.presetIconWrap, { backgroundColor: `${color}15` }]}>
      <Ionicons name={icon as any} size={20} color={color} />
    </View>
    <View style={styles.presetTextWrap}>
      <Text style={styles.presetTitle}>{title}</Text>
      <Text style={styles.presetDesc}>{description}</Text>
    </View>
    <Ionicons name="chevron-forward" size={16} color="#64748B" />
  </Pressable>
);

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitleWrap: {
    flex: 1,
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  headerBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
    gap: 6,
  },
  regBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2DD4BF',
    backgroundColor: '#134E4A',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  modelBadge: {
    fontSize: 11,
    color: '#94A3B8',
  },
  simButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusBarWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  providerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(45, 212, 191, 0.2)',
    gap: 6,
  },
  providerText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#E2E8F0',
  },
  syncIconButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(45, 212, 191, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#94A3B8',
  },
  errorTitle: {
    marginTop: 12,
    fontSize: 17,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  errorSubtitle: {
    marginTop: 6,
    fontSize: 13,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 18,
  },
  retryButton: {
    marginTop: 18,
    backgroundColor: '#0D9488',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    gap: 10,
  },
  criticalBanner: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderColor: 'rgba(239, 68, 68, 0.4)',
  },
  warningTextWrap: {
    flex: 1,
  },
  warningTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F59E0B',
  },
  warningDescription: {
    fontSize: 11,
    color: '#CBD5E1',
    marginTop: 2,
    lineHeight: 16,
  },
  batteryCard: {
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(45, 212, 191, 0.25)',
    marginBottom: 14,
  },
  batteryCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  batteryIconWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  batteryCardTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  connectivityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    gap: 5,
  },
  onlineChip: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
  },
  offlineChip: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  connectivityText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#E2E8F0',
  },
  socReadoutRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginVertical: 10,
  },
  socPercentageWrap: {},
  socPercentageText: {
    fontSize: 48,
    fontWeight: '900',
    letterSpacing: -1,
  },
  socPercentSymbol: {
    fontSize: 26,
    fontWeight: '600',
  },
  socSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: -2,
  },
  rangeBox: {
    alignItems: 'flex-end',
    backgroundColor: 'rgba(45, 212, 191, 0.08)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(45, 212, 191, 0.15)',
  },
  rangeValue: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  rangeUnit: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2DD4BF',
  },
  rangeSubtitle: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
  },
  socBarTrack: {
    height: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 5,
    overflow: 'hidden',
    marginTop: 10,
    marginBottom: 16,
  },
  socBarFill: {
    height: '100%',
    borderRadius: 5,
  },
  batteryStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    paddingTop: 12,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 10,
    color: '#64748B',
    marginBottom: 3,
  },
  statValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E2E8F0',
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  chargingCard: {
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 14,
  },
  chargingHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  chargingTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chargingCardTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  chargingBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  chargingActiveBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
  },
  chargingIdleBadge: {
    backgroundColor: 'rgba(148, 163, 184, 0.15)',
  },
  chargingBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#94A3B8',
  },
  chargingActiveBadgeText: {
    color: '#10B981',
  },
  chargingGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chargingGridItem: {
    width: '48%',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 10,
    padding: 10,
  },
  gridLabel: {
    fontSize: 10,
    color: '#64748B',
    marginBottom: 4,
  },
  gridValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  gridValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  actionsSection: {
    marginBottom: 14,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: '700',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  actionIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  actionTextWrap: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  actionSubtitle: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
  },
  vehicleInfoCard: {
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(45, 212, 191, 0.1)',
  },
  vehicleInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  vehicleInfoTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2DD4BF',
    textTransform: 'uppercase',
  },
  vehicleInfoText: {
    fontSize: 12,
    color: '#E2E8F0',
  },
  vehicleInfoBold: {
    fontWeight: '700',
    color: '#2DD4BF',
  },
  vehicleInfoSubtext: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 4,
    lineHeight: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#0F172A',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%',
    borderWidth: 1,
    borderColor: 'rgba(45, 212, 191, 0.2)',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  modalSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    marginBottom: 16,
    lineHeight: 16,
  },
  presetList: {
    maxHeight: 380,
  },
  presetItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  presetIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  presetTextWrap: {
    flex: 1,
  },
  presetTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  presetDesc: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
  },
  partnerHeaderWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  partnerBodyText: {
    fontSize: 13,
    color: '#CBD5E1',
    lineHeight: 18,
    marginVertical: 10,
  },
  boldText: {
    fontWeight: '700',
    color: '#FFFFFF',
  },
  complianceBox: {
    backgroundColor: 'rgba(19, 78, 74, 0.3)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(45, 212, 191, 0.2)',
    marginVertical: 12,
    gap: 8,
  },
  complianceTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2DD4BF',
    marginBottom: 4,
  },
  complianceItem: {
    fontSize: 11,
    color: '#E2E8F0',
    lineHeight: 16,
  },
  closeModalButton: {
    backgroundColor: '#0D9488',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  closeModalButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

export default EVDashboardScreen;
