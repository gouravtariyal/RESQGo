const mongoose = require('mongoose');

const evTelemetrySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    vehicleId: {
      type: String,
      required: true,
      index: true,
    },

    vin: {
      type: String,
      trim: true,
      default: '',
    },

    registrationNumber: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },

    make: {
      type: String,
      default: 'Tata',
      trim: true,
    },

    model: {
      type: String,
      default: 'Nexon EV',
      trim: true,
    },

    provider: {
      type: String,
      enum: ['SIMULATOR', 'TATA_OFFICIAL_PARTNER'],
      default: 'SIMULATOR',
    },

    connectionStatus: {
      type: String,
      enum: [
        'CONNECTED',
        'DISCONNECTED',
        'SLEEPING',
        'APPROVAL_PENDING',
        'TOKEN_EXPIRED',
        'ERROR',
      ],
      default: 'CONNECTED',
    },

    battery: {
      socPercent: {
        type: Number,
        min: 0,
        max: 100,
        default: 76,
      },
      estimatedRangeKm: {
        type: Number,
        default: 260,
      },
      batteryHealth: {
        type: String,
        default: 'Good (98%)',
      },
      capacityKwh: {
        type: Number,
        default: 40.5,
      },
    },

    charging: {
      status: {
        type: String,
        enum: ['DISCONNECTED', 'CHARGING', 'FAST_CHARGING', 'COMPLETED', 'ERROR'],
        default: 'DISCONNECTED',
      },
      isPluggedIn: {
        type: Boolean,
        default: false,
      },
      chargingRateKw: {
        type: Number,
        default: 0,
      },
      estimatedMinutesToFull: {
        type: Number,
        default: null,
      },
      chargerType: {
        type: String,
        default: 'None',
      },
    },

    connectivity: {
      status: {
        type: String,
        enum: ['ONLINE', 'OFFLINE', 'POOR_SIGNAL', 'STANDBY'],
        default: 'ONLINE',
      },
      signalStrength: {
        type: String,
        default: '4G eSIM - Good',
      },
      lastUpdated: {
        type: Date,
        default: Date.now,
      },
    },

    syncMeta: {
      lastSyncAttempt: {
        type: Date,
        default: Date.now,
      },
      lastSyncSuccess: {
        type: Date,
        default: Date.now,
      },
      lastErrorMessage: {
        type: String,
        default: null,
      },
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure fast queries per user + vehicle
evTelemetrySchema.index({ userId: 1, vehicleId: 1 }, { unique: true });

module.exports = mongoose.model('EvTelemetry', evTelemetrySchema);
