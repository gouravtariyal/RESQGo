import { Platform, type KeyboardAvoidingViewProps } from 'react-native';

export const IS_IOS = Platform.OS === 'ios';
export const IS_ANDROID = Platform.OS === 'android';

export const DEFAULT_DEV_HOST = IS_ANDROID ? '10.0.2.2' : 'localhost';

export const DEV_LOCAL_PRESET_LABEL = IS_ANDROID
  ? 'Emulator (10.0.2.2)'
  : 'Simulator (localhost)';

export const KEYBOARD_AVOIDING_BEHAVIOR: KeyboardAvoidingViewProps['behavior'] = IS_IOS
  ? 'padding'
  : undefined;

export const DEFAULT_KEYBOARD_VERTICAL_OFFSET = IS_IOS ? 8 : 0;

export const INPUT_VERTICAL_PADDING_COMPACT = !IS_IOS;

export const APPLE_SIGNIN_AVAILABLE = IS_IOS;

export const APPLE_SIGNIN_STATUS_MESSAGE = IS_IOS
  ? 'Apple Sign-In is configured for iOS production builds.'
  : 'Apple Sign-In is only available on iOS devices.';

export const getMapsFallbackUrl = (lat: number, lng: number): string =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

export const getMapsDirectionsUrl = (
  lat: number,
  lng: number,
  label: string,
): string => {
  const encodedLabel = encodeURIComponent(label);
  if (IS_IOS) {
    return `maps:0,0?q=${encodedLabel}@${lat},${lng}`;
  }
  if (IS_ANDROID) {
    return `google.navigation:q=${lat},${lng}`;
  }
  return getMapsFallbackUrl(lat, lng);
};

