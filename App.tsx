import React from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { AppNavigator } from './src/navigation/AppNavigator';
import { AuthProvider } from './src/services/authContext';
import { useNotifications } from './src/hooks/useNotifications';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

// Wrapper component to use notifications hook
function AppContent() {
  // Initialize notifications
  useNotifications();

  return (
    <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <StatusBar backgroundColor="#FFFFFF" />
      <AppNavigator />
    </View>
  );
}

export default function App() {
  // Load custom fonts
  const [fontsLoaded] = useFonts({
    'SukajanBrushDemoRegular': require('./assets/fonts/SukajanBrushDemoRegular-q2Mmx.otf'),
  });

  React.useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  // Wait for fonts to load
  if (!fontsLoaded) {
    return null;
  }

  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
