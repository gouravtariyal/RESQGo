import { Platform } from 'react-native';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

/**
 * Verifies Google Play Services availability on Android before Google Sign-In.
 */
export const ensureGooglePlayServicesReady = async (): Promise<void> => {
  if (Platform.OS === 'android') {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  }
};

