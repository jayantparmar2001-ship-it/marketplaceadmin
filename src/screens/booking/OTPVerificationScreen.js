import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  SafeAreaView, Alert, KeyboardAvoidingView, Platform
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { COLORS, SPACING, RADIUS } from '../../components/theme';

export default function OTPVerificationScreen({ route, navigation }) {
  const { email, lat, lng, name } = route.params || {};
  const { currentUser, verifyBookingOTP, requestBookingOTP } = useApp();
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes

  // Use current user's email if coming from cart, otherwise from login route
  const targetEmail = currentUser?.email || email;

  React.useEffect(() => {
    if (timeLeft <= 0) return;
    const intervalId = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(intervalId);
  }, [timeLeft]);

  const handleVerify = async () => {
    if (otp.length !== 6) {
      Alert.alert('Invalid OTP', 'Please enter a valid 6-digit OTP code.');
      return;
    }

    if (!targetEmail) {
      Alert.alert("Error", "No email provided for verification");
      return;
    }

    setLoading(true);
    const result = await verifyBookingOTP(targetEmail, otp, lat, lng, name);
    
    if (result.success) {
      // OTP verified during Login flow
      setLoading(false);
      // App.js navigation will automatically switch to MainTabs because currentUser is now set!
    } else {
      setLoading(false);
      Alert.alert('Verification Failed', result.error);
    }
  };

  const handleResend = async () => {
    if (timeLeft > 0) return;
    setLoading(true);
    const result = await requestBookingOTP(targetEmail);
    setLoading(false);
    if (result.success) {
      Alert.alert('Success', `A new OTP has been sent to your ${targetEmail && targetEmail.includes('@') ? 'email' : 'phone number'}.`);
      setTimeLeft(600);
    } else {
      Alert.alert('Error', 'Failed to resend OTP. Please try again.');
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const isEmailFormat = targetEmail && targetEmail.includes('@');

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={styles.container}>
          <Text style={styles.icon}>{isEmailFormat ? '✉️' : '📱'}</Text>
          <Text style={styles.title}>{isEmailFormat ? 'Verify your Email' : 'Verify your Phone'}</Text>
          <Text style={styles.subtitle}>
            We've sent a one-time code to {targetEmail}. Please enter it below to confirm.
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Enter OTP"
            placeholderTextColor={COLORS.textMuted}
            value={otp}
            onChangeText={setOtp}
            keyboardType="number-pad"
            maxLength={6}
            autoFocus
          />

          <Text style={styles.validityText}>OTP is valid for 10 min</Text>

          <TouchableOpacity style={styles.btn} onPress={handleVerify} disabled={loading}>
            <Text style={styles.btnText}>{loading ? 'Verifying...' : 'Verify'}</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.resendBtn, timeLeft > 0 && styles.resendBtnDisabled]} 
            onPress={handleResend} 
            disabled={timeLeft > 0 || loading}
          >
            <Text style={[styles.resendBtnText, timeLeft > 0 && styles.resendBtnTextDisabled]}>
              {timeLeft > 0 ? `Resend OTP in ${formatTime(timeLeft)}` : 'Resend OTP'}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { flex: 1, padding: SPACING.lg, justifyContent: 'center', alignItems: 'center' },
  icon: { fontSize: 64, marginBottom: SPACING.md },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.textPrimary, marginBottom: SPACING.sm },
  subtitle: { fontSize: 15, color: COLORS.textSecondary, textAlign: 'center', marginBottom: SPACING.xl, lineHeight: 22 },
  input: {
    backgroundColor: COLORS.bgSoft, borderRadius: RADIUS.md, padding: SPACING.lg,
    color: COLORS.textPrimary, fontSize: 24, fontWeight: '700', letterSpacing: 8,
    borderWidth: 1.5, borderColor: COLORS.border, marginBottom: SPACING.sm,
    textAlign: 'center', width: '100%'
  },
  validityText: {
    fontSize: 13, color: COLORS.textSecondary, marginBottom: SPACING.xl, fontStyle: 'italic'
  },
  btn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md, padding: SPACING.md,
    alignItems: 'center', width: '100%',
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3, shadowRadius: 12, elevation: 8,
  },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  resendBtn: {
    marginTop: SPACING.lg, padding: SPACING.sm, width: '100%', alignItems: 'center',
    borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.primary,
  },
  resendBtnDisabled: {
    borderColor: COLORS.border, backgroundColor: COLORS.bgSoft,
  },
  resendBtnText: {
    color: COLORS.primary, fontSize: 14, fontWeight: '700'
  },
  resendBtnTextDisabled: {
    color: COLORS.textMuted
  }
});
