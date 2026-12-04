const telematicsService = require('../services/telematicsService');

/**
 * EV Telematics Controller
 * ------------------------
 * Exposes clean, authenticated endpoints for mobile EV monitoring.
 */

/**
 * Get current EV battery and charging status
 * GET /api/ev/status/:vehicleId
 */
const getEvStatus = async (req, res, next) => {
  try {
    const { vehicleId } = req.params;
    const { vin, registrationNumber, make, model } = req.query;

    if (!vehicleId) {
      return res.status(400).json({
        success: false,
        message: 'Vehicle ID is required.',
      });
    }

    const telemetry = await telematicsService.getVehicleTelemetry(req.user._id, vehicleId, {
      vin,
      registrationNumber,
      manufacturer: make,
      model,
    });

    return res.status(200).json({
      success: true,
      data: telemetry,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Request an on-demand sync from vehicle telematics unit
 * POST /api/ev/sync/:vehicleId
 */
const syncEvTelemetry = async (req, res, next) => {
  try {
    const { vehicleId } = req.params;
    const { vin, registrationNumber, force } = req.body;

    if (!vehicleId) {
      return res.status(400).json({
        success: false,
        message: 'Vehicle ID is required.',
      });
    }

    const telemetry = await telematicsService.syncVehicleTelemetry(
      req.user._id,
      vehicleId,
      { vin, registrationNumber },
      Boolean(force)
    );

    return res.status(200).json({
      success: true,
      message: telemetry.isThrottled
        ? `Rate limited: Using cached telematics (wait ${telemetry.throttleRemainingSec}s).`
        : 'EV telematics synchronized successfully.',
      data: telemetry,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Switch simulation state for testing & demonstration
 * POST /api/ev/simulate-state
 */
const simulateEvState = async (req, res, next) => {
  try {
    const { vehicleId, preset, customFields } = req.body;

    if (!vehicleId || !preset) {
      return res.status(400).json({
        success: false,
        message: 'vehicleId and preset (charging_ac, fast_charging_dc, low_battery_critical, sleeping_stale, offline_disconnected, normal) are required.',
      });
    }

    const telemetry = await telematicsService.simulateVehicleState(
      req.user._id,
      vehicleId,
      preset,
      customFields
    );

    return res.status(200).json({
      success: true,
      message: `Simulated state '${preset}' applied successfully.`,
      data: telemetry,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEvStatus,
  syncEvTelemetry,
  simulateEvState,
};
