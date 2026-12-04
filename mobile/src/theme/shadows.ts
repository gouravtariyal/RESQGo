/**
 * RESQGo elevation / shadow tokens (iOS + Android).
 * Delegates platform-specific shadow* (iOS) vs elevation (Android) to `src/platform/shadow`.
 */

import { createPlatformShadow, type ShadowStyle } from '../platform/shadow';
import { palette } from './colors';

const createShadow = (
  offsetY: number,
  radius: number,
  opacity: number,
  elevation: number,
): ShadowStyle =>
  createPlatformShadow({
    color: palette.slate900,
    offsetY,
    opacity,
    radius,
    elevation,
  });

export const shadows = {
  none: createPlatformShadow({
    color: 'transparent',
    offsetY: 0,
    opacity: 0,
    radius: 0,
    elevation: 0,
  }),
  sm: createShadow(1, 2, 0.08, 1),
  md: createShadow(2, 4, 0.1, 3),
  lg: createShadow(4, 8, 0.12, 6),
  xl: createShadow(8, 16, 0.14, 10),
} as const;

export type Shadows = typeof shadows;
export type ShadowToken = keyof Shadows;
