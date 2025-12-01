import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useWindowDimensions } from 'react-native';

export const useDebugLayout = (screenName: string) => {
  const insets = useSafeAreaInsets();
  const dimensions = useWindowDimensions();

  return {
    screenName,
    bottom: insets.bottom,
    width: dimensions.width,
    height: dimensions.height,
  };
};
