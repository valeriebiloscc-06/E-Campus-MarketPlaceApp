import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import * as SplashScreenLib from 'expo-splash-screen';
import { BackHandler } from 'react-native';
import { useAuth } from '../services/authContext';
import { colors } from '../constants/colors';
import { SplashScreen } from '../screens/Auth/SplashScreen';
import { LandingScreen } from '../screens/Auth/LandingScreen';
import { OnboardingScreen } from '../screens/Auth/OnboardingScreen';
import { LoginScreen } from '../screens/Auth/LoginScreen';
import { SignupScreen } from '../screens/Auth/SignupScreen';
import { ForgotPasswordScreen } from '../screens/Auth/ForgotPasswordScreen';
import { MainNavigator } from './MainNavigator';

const Stack = createStackNavigator();

SplashScreenLib.preventAutoHideAsync();

export const AppNavigator: React.FC = () => {
  const [appReady, setAppReady] = useState(false);
  const { user, loading } = useAuth();

  useEffect(() => {
    setTimeout(() => {
      SplashScreenLib.hideAsync();
      setAppReady(true);
    }, 2000);
  }, []);

  if (!appReady || loading) {
    return null;
  }

  return (
    <NavigationContainer
      onReady={() => {
        // Disable back button on Main screen (home tab) to prevent exiting app
        BackHandler.addEventListener('hardwareBackPress', () => {
          return true; // Prevent default back behavior
        });
      }}
    >
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: '#FFFFFF' },
        }}
      >
        {user ? (
          // User is logged in - show main app
          <Stack.Screen
            name="Main"
            component={MainNavigator}
            options={{ gestureEnabled: false }}
          />
        ) : (
          // User is not logged in - show auth screens
          <>
            <Stack.Screen
              name="Splash"
              component={SplashScreen}
              options={{
                cardStyle: { backgroundColor: '#F5F5F5' },
                gestureEnabled: false,
              }}
            />
            <Stack.Screen
              name="Landing"
              component={LandingScreen}
              options={{
                cardStyle: { backgroundColor: colors.primary },
                gestureEnabled: false,
              }}
            />
            <Stack.Screen
              name="Onboarding"
              component={OnboardingScreen}
              options={{ gestureEnabled: false }}
            />
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ gestureEnabled: false }}
            />
            <Stack.Screen
              name="Signup"
              component={SignupScreen}
              options={{ gestureEnabled: false }}
            />
            <Stack.Screen
              name="ForgotPassword"
              component={ForgotPasswordScreen}
              options={{ gestureEnabled: true }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
