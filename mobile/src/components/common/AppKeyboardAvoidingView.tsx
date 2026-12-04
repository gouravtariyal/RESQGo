import React from 'react';
import {
  KeyboardAvoidingView,
  type KeyboardAvoidingViewProps,
} from 'react-native';

import {
  DEFAULT_KEYBOARD_VERTICAL_OFFSET,
  KEYBOARD_AVOIDING_BEHAVIOR,
} from '../../platform/platformConfig';

export type AppKeyboardAvoidingViewProps = Omit<
  KeyboardAvoidingViewProps,
  'behavior'
> & {
  /** Uses platform default keyboard offset when true (8 on iOS, 0 on Android). */
  useDefaultVerticalOffset?: boolean;
};

/**
 * Cross-platform KeyboardAvoidingView wrapper.
 * Applies `padding` on iOS and delegates to Android's native `adjustResize`.
 */
export const AppKeyboardAvoidingView: React.FC<AppKeyboardAvoidingViewProps> = ({
  useDefaultVerticalOffset = false,
  keyboardVerticalOffset,
  children,
  ...rest
}) => {
  const resolvedOffset =
    keyboardVerticalOffset ??
    (useDefaultVerticalOffset ? DEFAULT_KEYBOARD_VERTICAL_OFFSET : 0);

  return (
    <KeyboardAvoidingView
      behavior={KEYBOARD_AVOIDING_BEHAVIOR}
      keyboardVerticalOffset={resolvedOffset}
      {...rest}>
      {children}
    </KeyboardAvoidingView>
  );
};

export default AppKeyboardAvoidingView;

