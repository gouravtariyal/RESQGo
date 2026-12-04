import React from 'react';
import { StatusBar, type StatusBarStyle } from 'react-native';

import { IS_ANDROID } from '../../platform/platformConfig';

export type AppStatusBarProps = {
  barStyle?: StatusBarStyle;
  backgroundColor?: string;
  translucent?: boolean;
};

/**
 * Cross-platform StatusBar wrapper.
 * Metro bundles `AppStatusBar.ios.tsx` or `AppStatusBar.android.tsx` per target.
 */
export const AppStatusBar: React.FC<AppStatusBarProps> = ({
  barStyle = 'dark-content',
  backgroundColor,
  translucent = false,
}) => {
  if (IS_ANDROID) {
    return (
      <StatusBar
        barStyle={barStyle}
        backgroundColor={backgroundColor}
        translucent={translucent}
      />
    );
  }

  return <StatusBar barStyle={barStyle} />;
};

export default AppStatusBar;

