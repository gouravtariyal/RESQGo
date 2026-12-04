import type { ViewStyle } from 'react-native';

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

export const createPlatformShadow = ({ elevation }: ShadowConfig): ShadowStyle => ({
  elevation,
});

