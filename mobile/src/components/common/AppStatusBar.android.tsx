import React from 'react';
import { StatusBar, type StatusBarStyle } from 'react-native';

export type AppStatusBarProps = {
  barStyle?: StatusBarStyle;
  backgroundColor?: string;
  translucent?: boolean;
};

export const AppStatusBar: React.FC<AppStatusBarProps> = ({
  barStyle = 'dark-content',
  backgroundColor,
  translucent = false,
}) => {
  return (
    <StatusBar
      barStyle={barStyle}
      backgroundColor={backgroundColor}
      translucent={translucent}
    />
  );
};

export default AppStatusBar;

