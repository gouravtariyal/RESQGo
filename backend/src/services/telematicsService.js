const EvTelemetry = require('../models/EvTelemetry');
const mockAdapter = require('./telematics/mockTelematicsAdapter');
const tataPartnerAdapter = require('./telematics/tataPartnerAdapter');

/** Minimum interval in ms between live vehicle hardware polls (avoids 12V drain) */
const MIN_SYNC_INTERVAL_MS = 30 * 1000; // 30 seconds
/** Telemetry older than 60 minutes is flagged as stale */
const STALE_THRESHOLD_MS = 60 * 60 * 1000;

class TelematicsService {
  /**
   * Determine the active adapter based on environment and vehicle configuration
   */
  getAdapter(providerPreference) {
    const selected = providerPreference || process.env.TELEMATICS_PROVIDER || 'SIMULATOR';

    if (selected === 'TATA_OFFICIAL_PARTNER' && tataPartnerAdapter.isConfigured()) {
      return tataPartnerAdapter;
    }

    return mockAdapter;
  }

  /**
   * Calculate human-friendly data freshness
   */
  formatFreshness(date) {
    if (!date) return { isStale: true, label: 'No data received' };

    const diffMs = Math.max(0, Date.now() - new Date(date).getTime());
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHrs = Math.floor(diffMin / 60);

    const isStale = diffMs > STALE_THRESHOLD_MS;

    let label = 'Updated just now';
    if (diffMin < 1) {
      label = 'Updated just now';
    } else if (diffMin === 1) {
      label = 'Updated 1 min ago';
    } else if (diffMin < 60) {
      label = `Updated ${diffMin} mins ago`;
    } else if (diffHrs === 1) {
      label = 'Updated 1 hour ago';
    } else {
      label = `Updated ${diffHrs} hours ago`;
    }

    return {
      isStale,
      freshnessMinutes: diffMin,
      label,
    };
  }

  /**
   * Get telemetry for a user vehicle (from MongoDB cache or fresh poll)
   */
  async getVehicleTelemetry(userId, vehicleId, vehicleMeta = {}) {
    let telemetryDoc = await EvTelemetry.findOne({ userId, vehicleId });

    // If not found in DB, perform initial sync / seed
    if (!telemetryDoc) {
      telemetryDoc = await this.syncVehicleTelemetry(userId, vehicleId, vehicleMeta, true);
    }

    const freshness = this.formatFreshness(telemetryDoc.connectivity?.lastUpdated);

    return {
      ...telemetryDoc.toObject(),
      freshness,
      providerActive: telemetryDoc.provider,
      isOfficialPartnerConfigured: tataPartnerAdapter.isConfigured(),
    };
  }

  /**
   * Force sync vehicle telematics from active adapter
   */
  async syncVehicleTelemetry(userId, vehicleId, vehicleMeta = {}, force = false) {
    let existingDoc = await EvTelemetry.findOne({ userId, vehicleId });

    const now = Date.now();
    // Rate limit check to protect EV TCU and 12V battery
    if (!force && existingDoc?.syncMeta?.lastSyncAttempt) {
      const timeSinceLastSync = now - new Date(existingDoc.syncMeta.lastSyncAttempt).getTime();
      if (timeSinceLastSync < MIN_SYNC_INTERVAL_MS) {
        const remainingSec = Math.ceil((MIN_SYNC_INTERVAL_MS - timeSinceLastSync) / 1000);
        const freshness = this.formatFreshness(existingDoc.connectivity?.lastUpdated);
        return {
          ...existingDoc.toObject(),
          freshness,
          isThrottled: true,
          throttleRemainingSec: remainingSec,
        };
      }
    }

    const adapter = this.getAdapter(existingDoc?.provider);

    try {
      const rawData = await adapter.fetchVehicleTelemetry({
        vehicleId,
        vin: existingDoc?.vin || vehicleMeta.vin || 'MAT622144NKA12345',
        registrationNumber: existingDoc?.registrationNumber || vehicleMeta.registrationNumber || '',
      });

      const updatePayload = {
        userId,
        vehicleId,
        vin: existingDoc?.vin || vehicleMeta.vin || 'MAT622144NKA12345',
        registrationNumber:
          existingDoc?.registrationNumber || vehicleMeta.registrationNumber || 'KA05CD5678',
        make: rawData.make || vehicleMeta.manufacturer || 'Tata',
        model: rawData.model || vehicleMeta.model || 'Nexon EV',
        provider: adapter.name,
        connectionStatus: rawData.connectionStatus || 'CONNECTED',
        battery: rawData.battery,
        charging: rawData.charging,
        connectivity: rawData.connectivity,
        syncMeta: {
          lastSyncAttempt: new Date(),
          lastSyncSuccess: new Date(),
          lastErrorMessage: null,
        },
      };

      const updated = await EvTelemetry.findOneAndUpdate(
        { userId, vehicleId },
        { $set: updatePayload },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      const freshness = this.formatFreshness(updated.connectivity?.lastUpdated);

      return {
        ...updated.toObject(),
        freshness,
        isThrottled: false,
        providerActive: adapter.name,
        isOfficialPartnerConfigured: tataPartnerAdapter.isConfigured(),
      };
    } catch (error) {
      // Graceful error handling: record error but retain last known battery data
      if (existingDoc) {
        existingDoc.syncMeta.lastSyncAttempt = new Date();
        existingDoc.syncMeta.lastErrorMessage = error.message;
        existingDoc.connectionStatus = 'ERROR';
        await existingDoc.save();

        const freshness = this.formatFreshness(existingDoc.connectivity?.lastUpdated);
        return {
          ...existingDoc.toObject(),
          freshness,
          error: error.message,
          providerActive: adapter.name,
        };
      }

      throw error;
    }
  }

  /**
   * Testing & simulation helper to switch EV states (Charging, Low Battery, Sleeping, Disconnected)
   */
  async simulateVehicleState(userId, vehicleId, preset, customFields = {}) {
    const presetData = mockAdapter.setVehiclePreset(vehicleId, preset, customFields);

    const updated = await EvTelemetry.findOneAndUpdate(
      { userId, vehicleId },
      {
        $set: {
          provider: 'SIMULATOR',
          connectionStatus: presetData.connectionStatus,
          battery: presetData.battery,
          charging: presetData.charging,
          connectivity: presetData.connectivity,
          'syncMeta.lastSyncAttempt': new Date(),
          'syncMeta.lastSyncSuccess': new Date(),
          'syncMeta.lastErrorMessage': null,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const freshness = this.formatFreshness(updated.connectivity?.lastUpdated);

    return {
      ...updated.toObject(),
      freshness,
      simulatedPreset: preset,
    };
  }
}

module.exports = new TelematicsService();
