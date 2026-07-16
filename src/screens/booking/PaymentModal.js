import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Animated, ActivityIndicator, SafeAreaView, Platform } from 'react-native';
import { COLORS, SPACING, RADIUS, SHADOW } from '../../components/theme';
import { API_BASE_URL } from '../../context/AppContext';

const PAYMENT_METHODS = [
  { id: 'upi', name: 'UPI (GPay, PhonePe, Paytm)', icon: '📱' },
  { id: 'card', name: 'Credit / Debit Card', icon: '💳' },
  { id: 'netbanking', name: 'Netbanking', icon: '🏦' },
  { id: 'wallet', name: 'Wallets', icon: '👛' },
];

export default function PaymentModal({ visible, amount, onClose, onSuccess }) {
  const [selectedMethod, setSelectedMethod] = useState('upi');
  const [status, setStatus] = useState('idle'); // 'idle' | 'processing' | 'success'
  const slideAnim = useState(new Animated.Value(300))[0];
  const fadeAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    if (visible) {
      setStatus('idle');
      Animated.parallel([
        Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 8, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true })
      ]).start();
    } else {
      slideAnim.setValue(300);
      fadeAnim.setValue(0);
    }
  }, [visible, slideAnim, fadeAnim]);

  useEffect(() => {
    // Inject Razorpay checkout script on web
    if (Platform.OS === 'web' && !document.getElementById('razorpay-script')) {
      const script = document.createElement('script');
      script.id = 'razorpay-script';
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  const handlePay = async () => {
    if (Platform.OS !== 'web') {
      // For mobile native, we simulate it since react-native-razorpay isn't installed.
      setStatus('processing');
      setTimeout(() => {
        setStatus('success');
        setTimeout(() => onSuccess(), 800);
      }, 2000);
      return;
    }

    setStatus('processing');
    
    try {
      const response = await fetch(`${API_BASE_URL}/payments/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: amount })
      });
      
      const order = await response.json();
      
      if (!order.id) throw new Error("Failed to create order");

      const options = {
        key: 'rzp_test_T13a3hAlG4BHrD',
        amount: order.amount,
        currency: order.currency,
        name: 'GharSeva',
        description: 'Payment for service booking',
        order_id: order.id,
        handler: function (response) {
          setStatus('success');
          setTimeout(() => onSuccess(), 800);
        },
        prefill: {
          name: 'Customer',
          email: 'customer@example.com',
          contact: '9999999999'
        },
        theme: {
          color: COLORS.primary
        },
        modal: {
          ondismiss: function() {
            setStatus('idle');
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error(error);
      alert('Failed to initialize payment.');
      setStatus('idle');
    }
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent={true} animationType="none" onRequestClose={status === 'processing' ? null : onClose}>
      <View style={styles.overlay}>
        <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]}>
          <TouchableOpacity 
            style={styles.backdropClickArea} 
            activeOpacity={1} 
            onPress={status === 'processing' ? null : onClose} 
          />
        </Animated.View>
        
        <Animated.View style={[styles.bottomSheet, { transform: [{ translateY: slideAnim }] }]}>
          <View style={styles.dragHandle} />
          
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>Complete Payment</Text>
              <Text style={styles.headerSubtitle}>Secured by GharSeva Pay</Text>
            </View>
            <TouchableOpacity onPress={onClose} disabled={status === 'processing'} style={styles.closeBtn}>
              <Text style={styles.closeIcon}>✕</Text>
            </TouchableOpacity>
          </View>

          {status === 'idle' && (
            <View style={styles.content}>
              <View style={styles.amountBox}>
                <Text style={styles.amountLabel}>Amount to pay</Text>
                <Text style={styles.amountValue}>₹{amount}</Text>
              </View>

              <Text style={styles.methodsLabel}>Select Payment Method</Text>
              {PAYMENT_METHODS.map(method => (
                <TouchableOpacity
                  key={method.id}
                  style={[styles.methodCard, selectedMethod === method.id && styles.methodCardActive]}
                  onPress={() => setSelectedMethod(method.id)}>
                  <Text style={styles.methodIcon}>{method.icon}</Text>
                  <Text style={[styles.methodName, selectedMethod === method.id && styles.methodNameActive]}>{method.name}</Text>
                  <View style={[styles.radio, selectedMethod === method.id && styles.radioActive]}>
                    {selectedMethod === method.id && <View style={styles.radioInner} />}
                  </View>
                </TouchableOpacity>
              ))}

              <View style={styles.secureFooter}>
                <Text style={styles.secureIcon}>🔒</Text>
                <Text style={styles.secureText}>100% Secure Payments. PCI-DSS Certified.</Text>
              </View>
            </View>
          )}

          {status === 'processing' && (
            <View style={styles.statusContainer}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.statusTitle}>Processing Payment</Text>
              <Text style={styles.statusSubtitle}>Please do not close this window or press back</Text>
            </View>
          )}

          {status === 'success' && (
            <View style={styles.statusContainer}>
              <View style={styles.successCircle}>
                <Text style={styles.successIcon}>✓</Text>
              </View>
              <Text style={styles.statusTitle}>Payment Successful!</Text>
              <Text style={styles.statusSubtitle}>Redirecting to confirmation...</Text>
            </View>
          )}

          {status === 'idle' && (
            <View style={styles.footer}>
              <TouchableOpacity style={styles.payBtn} onPress={handlePay}>
                <Text style={styles.payBtnText}>Pay ₹{amount}</Text>
                <Text style={styles.payBtnArrow}>→</Text>
              </TouchableOpacity>
            </View>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  backdropClickArea: {
    flex: 1,
  },
  bottomSheet: {
    backgroundColor: COLORS.bg,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: Platform.OS === 'ios' ? 40 : SPACING.xl,
    ...SHADOW.lg,
    maxHeight: '90%',
  },
  dragHandle: {
    width: 40,
    height: 5,
    backgroundColor: COLORS.border,
    borderRadius: RADIUS.full,
    alignSelf: 'center',
    marginBottom: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
    marginTop: 2,
  },
  closeBtn: {
    padding: 8,
    backgroundColor: COLORS.bgSoft,
    borderRadius: RADIUS.full,
  },
  closeIcon: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '800',
  },
  content: {
    marginBottom: SPACING.md,
  },
  amountBox: {
    backgroundColor: COLORS.primaryLight,
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
    marginBottom: SPACING.xl,
  },
  amountLabel: {
    fontSize: 14,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  amountValue: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.primary,
  },
  methodsLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.bg,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.sm,
  },
  methodCardActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  methodIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  methodName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  methodNameActive: {
    color: COLORS.primary,
    fontWeight: '800',
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioActive: {
    borderColor: COLORS.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  secureFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: SPACING.lg,
  },
  secureIcon: {
    fontSize: 12,
  },
  secureText: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  statusContainer: {
    paddingVertical: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: SPACING.lg,
    marginBottom: 4,
  },
  statusSubtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  successCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOW.md,
  },
  successIcon: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '900',
  },
  footer: {
    marginTop: SPACING.sm,
  },
  payBtn: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: RADIUS.md,
    ...SHADOW.md,
  },
  payBtnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '900',
    marginRight: 8,
  },
  payBtnArrow: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '900',
  },
});
