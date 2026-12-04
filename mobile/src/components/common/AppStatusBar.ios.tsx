import React from 'react';
import { StatusBar, type StatusBarStyle } from 'react-native';

export type AppStatusBarProps = {
  barStyle?: StatusBarStyle;
  backgroundColor?: string;
  translucent?: boolean;
};

export const AppStatusBar: React.FC<AppStatusBarProps> = ({
  barStyle = 'dark-content',
}) => {
  return <StatusBar barStyle={barStyle} />;
};

export default AppStatusBar;

