import { GoogleSignin } from '@react-native-google-signin/google-signin';

export const ensureGooglePlayServicesReady = async (): Promise<void> => {
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
};

