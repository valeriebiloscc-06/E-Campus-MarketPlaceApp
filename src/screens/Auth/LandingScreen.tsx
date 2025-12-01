import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../constants/colors';

interface LandingScreenProps {
  navigation: any;
}

export const LandingScreen: React.FC<LandingScreenProps> = ({ navigation }) => {
  useEffect(() => {
    // Auto-advance after 3 seconds if user doesn't tap
    const timer = setTimeout(() => {
      navigation.replace('Onboarding');
    }, 3000);

    return () => clearTimeout(timer);
  }, [navigation]);

  const handleContinue = () => {
    navigation.replace('Onboarding');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.welcomeContainer}>
          <Text style={styles.welcomeTitle}>Welcome to</Text>
          <Text style={styles.appName}>SCC E-Shop</Text>
          <Text style={styles.subtitle}>Your Campus Marketplace</Text>
        </View>

        <View style={styles.featuresContainer}>
          <Text style={styles.featureText}>🛍️ Buy & Sell Campus Items</Text>
          <Text style={styles.featureText}>📚 School Supplies & Uniforms</Text>
          <Text style={styles.featureText}>🚚 Fast Campus Delivery</Text>
          <Text style={styles.featureText}>💬 Connect with Students</Text>
        </View>

        <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
          <Text style={styles.continueButtonText}>Get Started</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  welcomeContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: '400',
    color: colors.white,
    marginBottom: 8,
  },
  appName: {
    fontSize: 36,
    fontWeight: '700',
    color: colors.white,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.white,
    opacity: 0.9,
  },
  featuresContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  featureText: {
    fontSize: 16,
    color: colors.white,
    marginBottom: 12,
    textAlign: 'center',
    opacity: 0.9,
  },
  continueButton: {
    backgroundColor: colors.white,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 25,
    minWidth: 200,
    alignItems: 'center',
  },
  continueButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.primary,
  },
});