import api from './api';

export type EvChargingStatus =
  | 'DISCONNECTED'
  | 'CHARGING'
  | 'FAST_CHARGING'
  | 'COMPLETED'
  | 'ERROR';

export type EvConnectionStatus =
  | 'CONNECTED'
  | 'DISCONNECTED'
  | 'SLEEPING'
  | 'APPROVAL_PENDING'
  | 'TOKEN_EXPIRED'
  | 'ERROR';

export interface EvBatteryData {
  socPercent: number;
  estimatedRangeKm: number;
  batteryHealth: string;
  capacityKwh: number;
}

export interface EvChargingData {
  status: EvChargingStatus;
  isPluggedIn: boolean;
  chargingRateKw: number;
  estimatedMinutesToFull: number | null;
  chargerType: string;
}

export interface EvConnectivityData {
  status: 'ONLINE' | 'OFFLINE' | 'POOR_SIGNAL' | 'STANDBY';
  signalStrength: string;
  lastUpdated: string;
}

export interface EvFreshnessData {
  isStale: boolean;
  freshnessMinutes?: number;
  label: string;
}

export interface EvTelemetryResponse {
  _id?: string;
  userId: string;
  vehicleId: string;
  vin?: string;
  registrationNumber?: string;
  make: string;
  model: string;
  provider: 'SIMULATOR' | 'TATA_OFFICIAL_PARTNER';
  connectionStatus: EvConnectionStatus;
  battery: EvBatteryData;
  charging: EvChargingData;
  connectivity: EvConnectivityData;
  freshness: EvFreshnessData;
  isThrottled?: boolean;
  throttleRemainingSec?: number;
  providerActive?: string;
  isOfficialPartnerConfigured?: boolean;
  error?: string;
}

export interface EvApiResponse {
  success: boolean;
  message?: string;
  data: EvTelemetryResponse;
}

/**
 * Fetch latest EV telematics data for a given vehicle
 */
export const getEvStatus = async (
  vehicleId: string,
  params?: {
    vin?: string;
    registrationNumber?: string;
    make?: string;
    model?: string;
  }
): Promise<EvTelemetryResponse> => {
  const response = await api.get<EvApiResponse>(`/ev/status/${vehicleId}`, {
    params,
  });
  return response.data.data;
};

/**
 * Request an on-demand telematics sync
 */
export const syncEvTelemetry = async (
  vehicleId: string,
  options?: {
    vin?: string;
    registrationNumber?: string;
    force?: boolean;
  }
): Promise<EvTelemetryResponse> => {
  const response = await api.post<EvApiResponse>(`/ev/sync/${vehicleId}`, options || {});
  return response.data.data;
};

/**
 * Switch simulation state for testing & demonstration
 */
export const simulateEvState = async (
  vehicleId: string,
  preset:
    | 'normal'
    | 'charging_ac'
    | 'fast_charging_dc'
    | 'low_battery_critical'
    | 'sleeping_stale'
    | 'offline_disconnected',
  customFields?: Partial<EvTelemetryResponse>
): Promise<EvTelemetryResponse> => {
  const response = await api.post<EvApiResponse>('/ev/simulate-state', {
    vehicleId,
    preset,
    customFields,
  });
  return response.data.data;
};
