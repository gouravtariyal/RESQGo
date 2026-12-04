/**
 * Tata Motors Enterprise Partner Telematics Adapter
 * -------------------------------------------------
 * Built for direct integration with Tata Motors Passenger Electric Mobility Ltd (TPEML)
 * Connected Vehicle Platform (CVP) / Enterprise Partner Gateway.
 *
 * NOTE: This adapter connects to official partner endpoints requiring:
 * 1. B2B Commercial Telematics Agreement with Tata Motors
 * 2. Enterprise mTLS Client Certificates + OAuth2 Client Credentials
 * 3. Registered vehicle VIN with verified owner consent (OTP-backed)
 *
 * It does NOT use undocumented consumer mobile endpoints or private APIs.
 */

class TataPartnerAdapter {
  constructor() {
    this.name = 'TATA_OFFICIAL_PARTNER';
    this.baseUrl = process.env.TATA_PARTNER_API_URL || 'https://cvp-partner.tatamotors.com/api/v1';
    this.clientId = process.env.TATA_PARTNER_CLIENT_ID || '';
    this.clientSecret = process.env.TATA_PARTNER_CLIENT_SECRET || '';
    this.subscriptionKey = process.env.TATA_PARTNER_SUBSCRIPTION_KEY || '';

    this.cachedToken = null;
    this.tokenExpiresAt = 0;
  }

  /**
   * Check if enterprise credentials are configured in the environment
   */
  isConfigured() {
    return Boolean(this.clientId && this.clientSecret && this.subscriptionKey);
  }

  /**
   * Acquire or refresh OAuth2 Bearer token from Tata Partner Gateway
   */
  async getAccessToken() {
    if (!this.isConfigured()) {
      throw new Error(
        'Tata Motors Partner API credentials are not configured in backend .env. Contact TPEML enterprise support.'
      );
    }

    const now = Date.now();
    // Return cached token if valid with 60s buffer
    if (this.cachedToken && this.tokenExpiresAt > now + 60000) {
      return this.cachedToken;
    }

    try {
      // Standard OAuth2 client_credentials flow for OEM gateways
      const tokenResponse = await fetch(`${this.baseUrl}/oauth/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Ocp-Apim-Subscription-Key': this.subscriptionKey,
        },
        body: new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: this.clientId,
          client_secret: this.clientSecret,
          scope: 'vehicle:telematics:read vehicle:battery:read',
        }).toString(),
      });

      if (!tokenResponse.ok) {
        const errorText = await tokenResponse.text();
        throw new Error(`Tata OAuth2 error (${tokenResponse.status}): ${errorText}`);
      }

      const data = await tokenResponse.json();
      this.cachedToken = data.access_token;
      this.tokenExpiresAt = now + (data.expires_in || 3600) * 1000;

      return this.cachedToken;
    } catch (error) {
      this.cachedToken = null;
      throw new Error(`Failed to authenticate with Tata Partner Gateway: ${error.message}`);
    }
  }

  /**
   * Fetch live vehicle telematics using VIN
   */
  async fetchVehicleTelemetry({ vehicleId, vin, registrationNumber }) {
    if (!this.isConfigured()) {
      return {
        provider: 'TATA_OFFICIAL_PARTNER',
        connectionStatus: 'APPROVAL_PENDING',
        error: 'TATA_PARTNER_CREDENTIALS_MISSING',
        message:
          'Official Tata TPEML Enterprise Partner access is pending setup. Using safe fallback.',
      };
    }

    if (!vin) {
      throw new Error('Vehicle VIN is required to poll official Tata telematics.');
    }

    const token = await this.getAccessToken();

    try {
      const response = await fetch(`${this.baseUrl}/vehicles/${vin}/telematics`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Ocp-Apim-Subscription-Key': this.subscriptionKey,
          Accept: 'application/json',
        },
      });

      if (response.status === 404) {
        throw new Error(`Vehicle VIN ${vin} not found in Tata Motors connected fleet registry.`);
      }

      if (response.status === 403) {
        throw new Error('Vehicle owner consent has not been granted for this VIN.');
      }

      if (!response.ok) {
        throw new Error(`Tata API error: HTTP ${response.status}`);
      }

      const rawData = await response.json();
      return this.normalizeTataResponse(rawData);
    } catch (error) {
      throw new Error(`Tata Partner telematics poll failed: ${error.message}`);
    }
  }

  /**
   * Map raw OEM CVP telemetry payload to standardized RESQGo schema
   */
  normalizeTataResponse(raw) {
    const isCharging = Boolean(raw.charging_status && raw.charging_status !== 'DISCONNECTED');

    return {
      provider: 'TATA_OFFICIAL_PARTNER',
      connectionStatus: raw.tcu_online ? 'CONNECTED' : 'SLEEPING',
      make: 'Tata',
      model: raw.vehicle_model || 'Tata EV',
      battery: {
        socPercent: Number(raw.soc || raw.state_of_charge || 0),
        estimatedRangeKm: Number(raw.dte || raw.distance_to_empty || 0),
        batteryHealth: raw.battery_soh ? `${raw.battery_soh}%` : 'Good',
        capacityKwh: Number(raw.pack_capacity_kwh || 40.5),
      },
      charging: {
        status: raw.charging_status || (isCharging ? 'CHARGING' : 'DISCONNECTED'),
        isPluggedIn: Boolean(raw.gun_connected || raw.plugged_in),
        chargingRateKw: Number(raw.charging_power_kw || 0),
        estimatedMinutesToFull: raw.minutes_remaining || null,
        chargerType: raw.charger_type || (isCharging ? 'Fast' : 'None'),
      },
      connectivity: {
        status: raw.tcu_online ? 'ONLINE' : 'OFFLINE',
        signalStrength: raw.gsm_signal ? `${raw.gsm_signal} bars` : 'Connected',
        lastUpdated: raw.timestamp ? new Date(raw.timestamp) : new Date(),
      },
    };
  }
}

module.exports = new TataPartnerAdapter();
