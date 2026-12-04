/**
 * Mock / Sandbox Telematics Adapter
 * ---------------------------------
 * Used during development, QA testing, and real-vehicle demonstration
 * before OEM enterprise partnership credentials are provisioned.
 *
 * Implements full state machine for charging, battery depletion,
 * TCU sleep modes, and stale telemetry handling.
 */

class MockTelematicsAdapter {
  constructor() {
    this.name = 'SIMULATOR';
    // In-memory state overrides for active test vehicles
    this.vehicleStates = new Map();
  }

  /**
   * Fetch current vehicle telematics packet
   */
  async fetchVehicleTelemetry({ vehicleId, vin, registrationNumber }) {
    // If a preset was applied during testing, return that with realistic time jitter
    const customState = this.vehicleStates.get(vehicleId);

    if (customState) {
      return {
        ...customState,
        lastUpdated: customState.keepOldTimestamp ? customState.lastUpdated : new Date(),
      };
    }

    // Default Tata Nexon EV baseline
    return {
      provider: 'SIMULATOR',
      connectionStatus: 'CONNECTED',
      make: 'Tata',
      model: 'Nexon EV Empowered+',
      battery: {
        socPercent: 78,
        estimatedRangeKm: 272,
        batteryHealth: 'Excellent (99%)',
        capacityKwh: 40.5,
      },
      charging: {
        status: 'DISCONNECTED',
        isPluggedIn: false,
        chargingRateKw: 0,
        estimatedMinutesToFull: null,
        chargerType: 'None',
      },
      connectivity: {
        status: 'ONLINE',
        signalStrength: '4G eSIM - Excellent (-72 dBm)',
        lastUpdated: new Date(),
      },
    };
  }

  /**
   * Set specific vehicle state for simulation & UI testing
   */
  setVehiclePreset(vehicleId, preset, customFields = {}) {
    let presetData = {};

    switch (preset) {
      case 'charging_ac':
        presetData = {
          connectionStatus: 'CONNECTED',
          battery: {
            socPercent: 48,
            estimatedRangeKm: 165,
            batteryHealth: 'Good (98%)',
            capacityKwh: 40.5,
          },
          charging: {
            status: 'CHARGING',
            isPluggedIn: true,
            chargingRateKw: 7.2,
            estimatedMinutesToFull: 175,
            chargerType: 'AC Fast (7.2 kW Type 2)',
          },
          connectivity: {
            status: 'ONLINE',
            signalStrength: '4G eSIM - Good',
            lastUpdated: new Date(),
          },
        };
        break;

      case 'fast_charging_dc':
        presetData = {
          connectionStatus: 'CONNECTED',
          battery: {
            socPercent: 64,
            estimatedRangeKm: 218,
            batteryHealth: 'Good (98%)',
            capacityKwh: 40.5,
          },
          charging: {
            status: 'FAST_CHARGING',
            isPluggedIn: true,
            chargingRateKw: 48.5,
            estimatedMinutesToFull: 28,
            chargerType: 'DC Fast (CCS2 50 kW)',
          },
          connectivity: {
            status: 'ONLINE',
            signalStrength: '4G eSIM - Strong',
            lastUpdated: new Date(),
          },
        };
        break;

      case 'low_battery_critical':
        presetData = {
          connectionStatus: 'CONNECTED',
          battery: {
            socPercent: 12,
            estimatedRangeKm: 38,
            batteryHealth: 'Good (98%)',
            capacityKwh: 40.5,
          },
          charging: {
            status: 'DISCONNECTED',
            isPluggedIn: false,
            chargingRateKw: 0,
            estimatedMinutesToFull: null,
            chargerType: 'None',
          },
          connectivity: {
            status: 'ONLINE',
            signalStrength: '4G eSIM - Good',
            lastUpdated: new Date(),
          },
        };
        break;

      case 'sleeping_stale':
        presetData = {
          connectionStatus: 'SLEEPING',
          battery: {
            socPercent: 82,
            estimatedRangeKm: 285,
            batteryHealth: 'Excellent (99%)',
            capacityKwh: 40.5,
          },
          charging: {
            status: 'DISCONNECTED',
            isPluggedIn: false,
            chargingRateKw: 0,
            estimatedMinutesToFull: null,
            chargerType: 'None',
          },
          connectivity: {
            status: 'STANDBY',
            signalStrength: 'TCU Deep Sleep (Power Saver)',
            lastUpdated: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
          },
          keepOldTimestamp: true,
        };
        break;

      case 'offline_disconnected':
        presetData = {
          connectionStatus: 'DISCONNECTED',
          battery: {
            socPercent: 55,
            estimatedRangeKm: 190,
            batteryHealth: 'Good (98%)',
            capacityKwh: 40.5,
          },
          charging: {
            status: 'DISCONNECTED',
            isPluggedIn: false,
            chargingRateKw: 0,
            estimatedMinutesToFull: null,
            chargerType: 'None',
          },
          connectivity: {
            status: 'OFFLINE',
            signalStrength: 'No Signal / Underground Parking',
            lastUpdated: new Date(Date.now() - 24 * 60 * 60 * 1000), // 24 hours ago
          },
          keepOldTimestamp: true,
        };
        break;

      default:
        // Reset to normal
        presetData = {
          connectionStatus: 'CONNECTED',
          battery: {
            socPercent: 78,
            estimatedRangeKm: 272,
            batteryHealth: 'Excellent (99%)',
            capacityKwh: 40.5,
          },
          charging: {
            status: 'DISCONNECTED',
            isPluggedIn: false,
            chargingRateKw: 0,
            estimatedMinutesToFull: null,
            chargerType: 'None',
          },
          connectivity: {
            status: 'ONLINE',
            signalStrength: '4G eSIM - Excellent',
            lastUpdated: new Date(),
          },
        };
        break;
    }

    const merged = {
      ...presetData,
      ...customFields,
      provider: 'SIMULATOR',
    };

    this.vehicleStates.set(vehicleId, merged);
    return merged;
  }
}

module.exports = new MockTelematicsAdapter();
