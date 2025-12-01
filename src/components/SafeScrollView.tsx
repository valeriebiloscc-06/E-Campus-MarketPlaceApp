import React from 'react';
import { ScrollView, ScrollViewProps, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface SafeScrollViewProps extends ScrollViewProps {
  children: React.ReactNode;
}

/**
 * SafeScrollView ensures content never goes under the navigation bar
 * by adding a fixed bottom spacing that accounts for:
 * - Tab bar height (60px)
 * - Safe area insets (device-specific bottom padding)
 * - Extra buffer for safety
 */
export const SafeScrollView: React.FC<SafeScrollViewProps> = ({ 
  children, 
  contentContainerStyle,
  ...props 
}) => {
  const insets = useSafeAreaInsets();
  
  // Always use at least 100px bottom padding (covers most cases)
  // Plus any additional safe area inset
  const bottomPadding = Math.max(insets.bottom + 80, 100);

  return (
    <ScrollView
      {...props}
      contentContainerStyle={[
        contentContainerStyle,
        { paddingBottom: bottomPadding }
      ]}
    >
      {children}
    </ScrollView>
  );
};
