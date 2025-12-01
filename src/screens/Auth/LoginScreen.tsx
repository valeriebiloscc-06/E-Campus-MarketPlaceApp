import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { EyeIcon, EyeOffIcon } from '../../components/Icons';
import { colors } from '../../constants/colors';
import { useAuth } from '../../services/authContext';

interface LoginScreenProps {
  navigation: any;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showNotRegisteredModal, setShowNotRegisteredModal] = useState(false);
  const [attemptedEmail, setAttemptedEmail] = useState('');
  const { login, error, clearError } = useAuth();

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    try {
      setIsLoading(true);
      clearError();
      console.log('Starting login with email:', email);
      await login(email, password);
      console.log('Login successful');
      // Navigation will happen automatically via AppNavigator based on user state
    } catch (err: any) {
      console.error('Login error:', err);
      setIsLoading(false);
      
      // Check if user doesn't exist error
      if (err.code === 'auth/user-not-found' || 
          err.message?.includes('user-not-found') ||
          err.message?.includes('no user record')) {
        setAttemptedEmail(email);
        setShowNotRegisteredModal(true);
      } else if (err.code === 'auth/wrong-password' || 
                 err.code === 'auth/invalid-credential' ||
                 err.message?.includes('wrong-password') ||
                 err.message?.includes('incorrect password')) {
        Alert.alert(
          'Invalid Email or Password',
          'The email or password you entered is incorrect. Please double-check and try again.\n\nIf you haven\'t registered yet, please create an account first.',
          [
            { text: 'Try Again', style: 'default' },
            { 
              text: 'Create Account', 
              style: 'default',
              onPress: () => navigation.navigate('Signup')
            },
            { 
              text: 'Reset Password', 
              style: 'default',
              onPress: () => navigation.navigate('ForgotPassword', { email })
            },
          ]
        );
      } else if (err.code === 'auth/invalid-email' || 
                 err.message?.includes('invalid-email')) {
        Alert.alert('Invalid Email', 'Please enter a valid email address (e.g., user@example.com).');
      } else if (err.code === 'auth/too-many-requests') {
        Alert.alert(
          'Too Many Login Attempts',
          'Your account has been temporarily locked for security reasons. Please try again later or reset your password.',
          [
            { text: 'OK', style: 'default' },
            { 
              text: 'Reset Password', 
              style: 'default',
              onPress: () => navigation.navigate('ForgotPassword', { email })
            },
          ]
        );
      } else {
        Alert.alert(
          'Login Failed',
          'Unable to log in. Please check:\n• Email is correct\n• Password is correct\n• Internet connection is working\n\nIf you haven\'t registered yet, please create an account first.',
          [
            { text: 'Try Again', style: 'default' },
            { 
              text: 'Create Account', 
              style: 'default',
              onPress: () => navigation.navigate('Signup')
            },
          ]
        );
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Not Registered Modal */}
      <Modal
        visible={showNotRegisteredModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowNotRegisteredModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalIcon}>📋</Text>
            </View>

            <Text style={styles.modalTitle}>Account Not Found</Text>

            <Text style={styles.modalMessage}>
              We couldn't find an account with{'\n'}
              <Text style={styles.modalEmail}>{attemptedEmail}</Text>
            </Text>

            <View style={styles.modalInfoBox}>
              <Text style={styles.infoText}>
                🔹 This email hasn't been registered yet{'\n\n'}
                🔹 Create a new account to get started{'\n\n'}
                🔹 It only takes 2 minutes!
              </Text>
            </View>

            <View style={styles.modalButtonContainer}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => {
                  setShowNotRegisteredModal(false);
                  setEmail('');
                  setPassword('');
                }}
              >
                <Text style={styles.modalCancelButtonText}>Try Different Email</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalSignupButton}
                onPress={() => {
                  setShowNotRegisteredModal(false);
                  navigation.navigate('Signup', { email: attemptedEmail });
                }}
              >
                <Text style={styles.modalSignupButtonText}>Create Account</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.logoContainer}>
          <Image
            source={require('../../../assets/images/logoscclink.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.subtitle}>Login to your account</Text>

        <View style={styles.formContainer}>
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholderTextColor="#999999"
          />

          <View style={styles.passwordInputContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              placeholderTextColor="#999999"
            />
            <TouchableOpacity
              style={styles.eyeIcon}
              onPress={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeIcon size={24} color="#666666" />
              ) : (
                <EyeOffIcon size={24} color="#666666" />
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity 
            style={[styles.loginButton, isLoading && { opacity: 0.6 }]} 
            onPress={handleLogin}
            disabled={isLoading}
          >
            <Text style={styles.loginButtonText}>
              {isLoading ? 'Logging in...' : 'Login'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.forgotPasswordButton}
            onPress={() => navigation.navigate('ForgotPassword')}
          >
            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
            <Text style={styles.signupLink}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  content: {
    padding: 24,
    paddingTop: 32,
    justifyContent: 'center',
    minHeight: '100%',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: -20,
  },
  logo: {
    width: 200,
    height: 200,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 32,
    textAlign: 'center',
    lineHeight: 22,
  },
  formContainer: {
    marginBottom: 24,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 16,
    backgroundColor: colors.background,
  },
  passwordInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: colors.background,
    marginBottom: 16,
    paddingRight: 12,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.textPrimary,
  },
  eyeIcon: {
    padding: 8,
  },
  loginButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 16,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  loginButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  forgotPasswordButton: {
    alignItems: 'center',
    marginTop: 20,
  },
  forgotPasswordText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 0,
  },
  footerText: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  signupLink: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  modalHeader: {
    marginBottom: 20,
  },
  modalIcon: {
    fontSize: 48,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 12,
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  modalEmail: {
    fontWeight: '600',
    color: colors.primary,
  },
  modalInfoBox: {
    backgroundColor: '#F0F4F8',
    borderRadius: 10,
    padding: 16,
    marginBottom: 24,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
  },
  infoText: {
    fontSize: 13,
    color: colors.textPrimary,
    lineHeight: 20,
    fontWeight: '500',
  },
  modalButtonContainer: {
    width: '100%',
    gap: 12,
  },
  modalCancelButton: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalCancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  modalSignupButton: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalSignupButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.white,
  },
});
