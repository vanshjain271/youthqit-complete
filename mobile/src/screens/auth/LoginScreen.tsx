/**
 * Login Screen
 * 
 * Phone number authentication entry point
 * Sends OTP to user's mobile number
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../types/navigation.types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { sendOTP } from '../../store/slices/authSlice';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

type LoginScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Login'>;

interface LoginScreenProps {
  navigation: LoginScreenNavigationProp;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { isLoading } = useAppSelector((state) => state.auth);

  const [phoneNumber, setPhoneNumber] = useState('');
  const [phoneError, setPhoneError] = useState('');

  const validatePhone = (phone: string): boolean => {
    // Remove any non-digit characters
    const cleaned = phone.replace(/\D/g, '');

    // Check if it's a valid 10-digit Indian mobile number
    if (cleaned.length !== 10) {
      setPhoneError('Please enter a valid 10-digit mobile number');
      return false;
    }

    // Check if it starts with 6, 7, 8, or 9
    if (!/^[6-9]/.test(cleaned)) {
      setPhoneError('Mobile number should start with 6, 7, 8, or 9');
      return false;
    }

    setPhoneError('');
    return true;
  };

  const handleSendOTP = async () => {
    if (!validatePhone(phoneNumber)) {
      return;
    }

    try {
      const cleaned = phoneNumber.replace(/\D/g, '');
      const resultAction = await dispatch(sendOTP(cleaned));

      if (sendOTP.fulfilled.match(resultAction)) {
        // Navigate to OTP verification screen
        navigation.navigate('VerifyOTP', { phoneNumber: cleaned });
      } else {
        // Handle error
        Alert.alert(
          'Error',
          resultAction.payload as string || 'Failed to send OTP. Please try again.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.', [{ text: 'OK' }]);
    }
  };

  const handlePhoneChange = (text: string) => {
    // Only allow digits and limit to 10 characters
    const cleaned = text.replace(/\D/g, '').slice(0, 10);
    setPhoneNumber(cleaned);

    // Clear error when user starts typing
    if (phoneError) {
      setPhoneError('');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Logo/Brand */}
        <View style={styles.header}>
          <Text style={styles.logo}>YouthQit</Text>
          <Text style={styles.tagline}>B2B Wholesale Mobile Accessories</Text>
        </View>

        {/* Login Form */}
        <View style={styles.form}>
          <Text style={styles.title}>Welcome Back!</Text>
          <Text style={styles.subtitle}>
            Enter your mobile number to receive OTP
          </Text>

          {/* Phone Number Input */}
          <Input
            label="Mobile Number"
            placeholder="Enter 10-digit mobile number"
            value={phoneNumber}
            onChangeText={handlePhoneChange}
            error={phoneError}
            keyboardType="number-pad"
            maxLength={10}
            required
            leftIcon={<Text style={styles.countryCode}>+91</Text>}
            autoFocus
          />

          {/* Send OTP Button */}
          <Button
            title="Send OTP"
            onPress={handleSendOTP}
            loading={isLoading}
            disabled={!phoneNumber || phoneNumber.length !== 10}
            fullWidth
            size="large"
            style={styles.sendButton}
          />

          {/* Info Text */}
          <Text style={styles.infoText}>
            By continuing, you agree to our Terms of Service and Privacy Policy
          </Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Need help?</Text>
          <Text style={styles.supportText}>Contact Support: support@youthqit.com</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    padding: SPACING.xl,
  },
  header: {
    alignItems: 'center',
    marginTop: SPACING.xxl,
    marginBottom: SPACING.xxl,
  },
  logo: {
    fontSize: 36,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
  tagline: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  form: {
    flex: 1,
  },
  title: {
    fontSize: TYPOGRAPHY.fontSize.xxl,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.fontSize.md,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xl,
  },
  countryCode: {
    fontSize: TYPOGRAPHY.fontSize.md,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    color: COLORS.textPrimary,
  },
  sendButton: {
    marginTop: SPACING.md,
  },
  infoText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.lg,
    lineHeight: TYPOGRAPHY.fontSize.xs * 1.5,
  },
  footer: {
    alignItems: 'center',
    marginTop: SPACING.xl,
  },
  footerText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  supportText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontFamily: TYPOGRAPHY.fontFamily.medium,
    color: COLORS.primary,
  },
});

export default LoginScreen;
