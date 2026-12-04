const express = require('express');
const { authenticateToken } = require('../middleware/authMiddleware');
const evController = require('../controllers/evController');

const router = express.Router();

/**
 * @route   GET /api/ev/status/:vehicleId
 * @desc    Get latest battery percentage, charging state, estimated range, and connectivity
 * @access  Private (JWT)
 */
router.get('/status/:vehicleId', authenticateToken, evController.getEvStatus);

/**
 * @route   POST /api/ev/sync/:vehicleId
 * @desc    Request fresh telematics sync with 12V battery protection rate limiting
 * @access  Private (JWT)
 */
router.post('/sync/:vehicleId', authenticateToken, evController.syncEvTelemetry);

/**
 * @route   POST /api/ev/simulate-state
 * @desc    Testing / demo tool to switch EV states (Charging, Low Battery, Sleeping, Disconnected)
 * @access  Private (JWT)
 */
router.post('/simulate-state', authenticateToken, evController.simulateEvState);

module.exports = router;
