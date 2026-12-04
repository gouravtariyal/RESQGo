import React, { createContext, useCallback, useContext, useEffect, useMemo } from 'react';

import {
  initializeProfileStore,
  useProfileStore,
} from '../features/profile/profileStore';
import { getThemeColors, lightColors, type ThemeColors } from './colors';

export type AppThemeContextValue = {
  isDark: boolean;
  colors: ThemeColors;
  setDarkMode: (enabled: boolean) => void;
  toggleDarkMode: () => void;
};

const AppThemeContext = createContext<AppThemeContextValue | null>(null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { settings, saveSettings } = useProfileStore();

  useEffect(() => {
    initializeProfileStore().catch(() => {});
  }, []);

  const setDarkMode = useCallback(
    (enabled: boolean) => {
      saveSettings({ darkMode: enabled });
    },
    [saveSettings],
  );

  const toggleDarkMode = useCallback(() => {
    saveSettings({ darkMode: !settings.darkMode });
  }, [saveSettings, settings.darkMode]);

  const value = useMemo<AppThemeContextValue>(
    () => ({
      isDark: settings.darkMode,
      colors: getThemeColors(settings.darkMode),
      setDarkMode,
      toggleDarkMode,
    }),
    [setDarkMode, settings.darkMode, toggleDarkMode],
  );

  return <AppThemeContext.Provider value={value}>{children}</AppThemeContext.Provider>;
};

export const useAppTheme = (): AppThemeContextValue => {
  const context = useContext(AppThemeContext);
  const { settings, saveSettings } = useProfileStore();

  if (context) {
    return context;
  }

  // Safe fallback if used outside ThemeProvider (e.g. isolated unit tests)
  return {
    isDark: settings.darkMode,
    colors: settings.darkMode ? getThemeColors(true) : lightColors,
    setDarkMode: enabled => saveSettings({ darkMode: enabled }),
    toggleDarkMode: () => saveSettings({ darkMode: !settings.darkMode }),
  };
};

