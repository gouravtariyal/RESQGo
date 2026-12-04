import type { KeyboardAvoidingViewProps } from 'react-native';

export const IS_IOS = false;
export const IS_ANDROID = true;

export const DEFAULT_DEV_HOST = '10.0.2.2';

export const DEV_LOCAL_PRESET_LABEL = 'Emulator (10.0.2.2)';

export const KEYBOARD_AVOIDING_BEHAVIOR: KeyboardAvoidingViewProps['behavior'] = undefined;

export const DEFAULT_KEYBOARD_VERTICAL_OFFSET = 0;

export const INPUT_VERTICAL_PADDING_COMPACT = true;

export const APPLE_SIGNIN_AVAILABLE = false;

export const APPLE_SIGNIN_STATUS_MESSAGE =
  'Apple Sign-In is only available on iOS devices.';

export const getMapsFallbackUrl = (lat: number, lng: number): string =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

export const getMapsDirectionsUrl = (
  lat: number,
  lng: number,
  _label: string,
): string => `google.navigation:q=${lat},${lng}`;

