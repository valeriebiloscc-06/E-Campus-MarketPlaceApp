import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { EyeIcon, EyeOffIcon } from '../../components/Icons';
import { colors } from '../../constants/colors';

interface ForgotPasswordScreenProps {
  navigation: any;
}

export const ForgotPasswordScreen: React.FC<ForgotPasswordScreenProps> = ({ navigation }) => {
  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password, 4: Success
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSendEmail = () => {
    if (email.trim()) {
      setStep(2);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      // Auto focus to next field
      if (value && index < 3) {
        // Focus next input (handled by user)
      }
    }
  };

  const handleVerifyOtp = () => {
    if (otp.every(digit => digit)) {
      setStep(3);
    }
  };

  const handleSavePassword = () => {
    if (newPassword.trim() && confirmPassword.trim() && newPassword === confirmPassword) {
      setStep(4);
    }
  };

  const handleLoginRedirect = () => {
    navigation.navigate('Login');
  };

  // Step 1: Confirmation Email
  if (step === 1) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backContainer} onPress={() => navigation.goBack()}>
            <Text style={styles.backArrow}>←</Text>
            <Text style={styles.backText}>Forgot Password</Text>
          </TouchableOpacity>
          <Text style={styles.pageNumber}>01/03</Text>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.title}>Confirmation Email</Text>
          <Text style={styles.subtitle}>Enter your email address for verification</Text>

          <TextInput
            style={styles.input}
            placeholder="eamoniguess@gmail.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholderTextColor="#999999"
          />

          <TouchableOpacity style={styles.button} onPress={handleSendEmail}>
            <Text style={styles.buttonText}>Send</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Step 2: Email Verification
  if (step === 2) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backContainer} onPress={() => setStep(1)}>
            <Text style={styles.backArrow}>←</Text>
            <Text style={styles.backText}>Forgot Password</Text>
          </TouchableOpacity>
          <Text style={styles.pageNumber}>02/03</Text>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.title}>Email Verification</Text>
          <Text style={styles.subtitle}>Enter 4-digit verification code sent to your email address</Text>

          <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                style={styles.otpInput}
                value={digit}
                onChangeText={(value) => handleOtpChange(index, value)}
                keyboardType="number-pad"
                maxLength={1}
              />
            ))}
          </View>

          <TouchableOpacity style={styles.resendButton}>
            <Text style={styles.resendText}>Resend Code</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button} onPress={handleVerifyOtp}>
            <Text style={styles.buttonText}>Proceed</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Step 3: New Password
  if (step === 3) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backContainer} onPress={() => setStep(2)}>
            <Text style={styles.backArrow}>←</Text>
            <Text style={styles.backText}>Create Password</Text>
          </TouchableOpacity>
          <Text style={styles.pageNumber}>03/03</Text>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.title}>New Password</Text>
          <Text style={styles.subtitle}>Set your new password and remember it</Text>

          <View style={styles.passwordInputContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Enter your password"
              value={newPassword}
              onChangeText={setNewPassword}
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

          <View style={styles.passwordInputContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Confirm your password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showConfirmPassword}
              placeholderTextColor="#999999"
            />
            <TouchableOpacity
              style={styles.eyeIcon}
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? (
                <EyeIcon size={24} color="#666666" />
              ) : (
                <EyeOffIcon size={24} color="#666666" />
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.button} onPress={handleSavePassword}>
            <Text style={styles.buttonText}>Save</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Step 4: Success
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.successContent}>
        <View style={styles.lockIcon}>
          <Text style={styles.lockEmoji}>🔒</Text>
          <Text style={styles.checkmark}>✓</Text>
        </View>

        <Text style={styles.successTitle}>New password set successfully</Text>
        <Text style={styles.successSubtitle}>
          Congratulations! Your password has been set successfully. Please proceed to the login screen to verify your account.
        </Text>

        <TouchableOpacity style={styles.button} onPress={handleLoginRedirect}>
          <Text style={styles.buttonText}>Login</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
    borderBottomWidth: 0,
  },
  backContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backArrow: {
    fontSize: 24,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  backText: {
    fontSize: 16,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  pageNumber: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: '600',
  },
  content: {
    flexGrow: 1,
    padding: 24,
  },
  successContent: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButton: {
    fontSize: 16,
    color: colors.textPrimary,
    fontWeight: '600',
    marginBottom: 16,
  },
  stepIndicator: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 32,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 24,
    backgroundColor: colors.background,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 8,
  },
  otpInput: {
    flex: 1,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 18,
    textAlign: 'center',
    color: colors.textPrimary,
    fontWeight: '600',
    backgroundColor: colors.background,
  },
  resendButton: {
    alignItems: 'center',
    marginBottom: 24,
  },
  resendText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
  passwordInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.background,
    marginBottom: 16,
    paddingRight: 12,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.textPrimary,
  },
  eyeIcon: {
    padding: 8,
  },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 24,
    width: '100%',
    minWidth: 200,
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  lockIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.textPrimary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
    position: 'relative',
  },
  lockEmoji: {
    fontSize: 50,
  },
  checkmark: {
    fontSize: 40,
    color: colors.white,
    position: 'absolute',
    bottom: 0,
    right: 0,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 16,
  },
  successSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 32,
  },
});
