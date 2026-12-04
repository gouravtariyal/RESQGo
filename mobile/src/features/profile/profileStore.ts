import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

import { STORAGE_KEYS } from '../../utils/storageKeys';
import {
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  type AppSettings,
  type UserProfile,
} from './data';

/**
 * Shared profile + settings store with AsyncStorage persistence for app settings.
 */
let profile: UserProfile = { ...DEFAULT_PROFILE };
let settings: AppSettings = { ...DEFAULT_SETTINGS };
let settingsInitialized = false;
const listeners = new Set<() => void>();

const notify = () => {
  listeners.forEach(listener => listener());
};

export const getProfile = () => profile;
export const getSettings = () => settings;

export const initializeProfileStore = async (): Promise<void> => {
  if (settingsInitialized) {
    return;
  }

  settingsInitialized = true;
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.APP_SETTINGS);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppSettings>;
      settings = {
        ...DEFAULT_SETTINGS,
        ...parsed,
      };
      notify();
    }
  } catch (error) {
    console.warn('[profileStore] Failed to load app settings', error);
  }
};

export const updateProfile = (next: Partial<UserProfile>) => {
  profile = { ...profile, ...next };
  notify();
};

export const updateSettings = (next: Partial<AppSettings>) => {
  settings = { ...settings, ...next };
  notify();

  AsyncStorage.setItem(STORAGE_KEYS.APP_SETTINGS, JSON.stringify(settings)).catch(
    error => {
      console.warn('[profileStore] Failed to persist app settings', error);
    },
  );
};

/**
 * React hook that re-renders when local profile/settings change.
 */
export const useProfileStore = () => {
  const [currentProfile, setCurrentProfile] = useState<UserProfile>(() => getProfile());
  const [currentSettings, setCurrentSettings] = useState<AppSettings>(() => getSettings());

  useEffect(() => {
    const refresh = () => {
      setCurrentProfile({ ...getProfile() });
      setCurrentSettings({ ...getSettings() });
    };

    listeners.add(refresh);
    initializeProfileStore().catch(() => {});

    return () => {
      listeners.delete(refresh);
    };
  }, []);

  const saveProfile = useCallback((next: Partial<UserProfile>) => {
    updateProfile(next);
  }, []);

  const saveSettings = useCallback((next: Partial<AppSettings>) => {
    updateSettings(next);
  }, []);

  return {
    profile: currentProfile,
    settings: currentSettings,
    saveProfile,
    saveSettings,
  };
};
