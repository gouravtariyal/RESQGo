import { DEFAULT_DEV_HOST } from '../platform/platformConfig';

/**
 * For physical devices on the same Wi-Fi network, set DEV_MACHINE_LAN_IP to your machine's LAN IP
 * (e.g. '192.168.1.42') or configure it at runtime via ServerConfigModal.
 * Leave empty to automatically use 10.0.2.2 (Android Emulator) or localhost (iOS Simulator).
 */
const PRODUCTION_API_URL = ''; // e.g. 'https://your-production-backend.com/api'
export const DEV_MACHINE_LAN_IP = '';

export const API_HOST = DEV_MACHINE_LAN_IP.trim() || DEFAULT_DEV_HOST;

export const API_BASE_URL = `http://${API_HOST}:5000`;

export const API_URL = PRODUCTION_API_URL.trim() || `${API_BASE_URL}/api`;

/**
 * Web client ID from Firebase Console -> Project settings -> Your apps -> Web app,
 * or Authentication -> Sign-in method -> Google. Required for native Google Sign-In.
 */
export const GOOGLE_WEB_CLIENT_ID = '';
