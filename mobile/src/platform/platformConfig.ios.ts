import type { KeyboardAvoidingViewProps } from 'react-native';

export const IS_IOS = true;
export const IS_ANDROID = false;

export const DEFAULT_DEV_HOST = 'localhost';

export const DEV_LOCAL_PRESET_LABEL = 'Simulator (localhost)';

export const KEYBOARD_AVOIDING_BEHAVIOR: KeyboardAvoidingViewProps['behavior'] = 'padding';

export const DEFAULT_KEYBOARD_VERTICAL_OFFSET = 8;

export const INPUT_VERTICAL_PADDING_COMPACT = false;

export const APPLE_SIGNIN_AVAILABLE = true;

export const APPLE_SIGNIN_STATUS_MESSAGE =
  'Apple Sign-In is configured for iOS production builds.';

export const getMapsFallbackUrl = (lat: number, lng: number): string =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

export const getMapsDirectionsUrl = (
  lat: number,
  lng: number,
  label: string,
): string => `maps:0,0?q=${encodeURIComponent(label)}@${lat},${lng}`;

