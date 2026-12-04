import type { ViewStyle } from 'react-native';

import { palette } from '../theme/colors';

export type ShadowStyle = Pick<
  ViewStyle,
  'shadowColor' | 'shadowOffset' | 'shadowOpacity' | 'shadowRadius' | 'elevation'
>;

export type ShadowConfig = {
  color?: string;
  offsetY: number;
  opacity: number;
  radius: number;
  elevation: number;
};

/**
 * Fallback shadow generator combining iOS shadow* properties and Android elevation.
 * Platform-specific bundles resolve `shadow.ios.ts` or `shadow.android.ts`.
 */
export const createPlatformShadow = ({
  color = palette.slate900,
  offsetY,
  opacity,
  radius,
  elevation,
}: ShadowConfig): ShadowStyle => ({
  shadowColor: color,
  shadowOffset: { width: 0, height: offsetY },
  shadowOpacity: opacity,
  shadowRadius: radius,
  elevation,
});

