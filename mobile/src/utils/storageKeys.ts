/**
 * AsyncStorage keys — single source of truth for persisted auth data.
 */
export const STORAGE_KEYS = {
  AUTH_TOKEN: '@resqgo/auth_token',
  AUTH_USER: '@resqgo/auth_user',
  APP_SETTINGS: '@resqgo/app_settings',
} as const;
