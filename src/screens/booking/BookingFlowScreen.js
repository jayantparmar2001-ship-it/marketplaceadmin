import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, TextInput, Alert,
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { COLORS, SPACING, RADIUS, SHADOW } from '../../components/theme';

const STEPS = ['Schedule', 'Address', 'Confirm'];

const TIME_SLOTS = ['08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM', '06:00 PM'];

function StepIndicator({ currentStep }) {
  return (
    <View style={styles.stepRow}>
      {STEPS.map((step, i) => (
        <React.Fragment key={step}>
          <View style={styles.stepItem}>
            <View style={[styles.stepCircle, i <= currentStep && styles.stepCircleActive]}>
              <Text style={[styles.stepNum, i <= currentStep && styles.stepNumActive]}>
                {i < currentStep ? '✓' : i + 1}
              </Text>
            </View>
            <Text style={[styles.stepLabel, i === currentStep && styles.stepLabelActive]}>{step}</Text>
          </View>
          {i < STEPS.length - 1 && <View style={[styles.stepLine, i < currentStep && styles.stepLineActive]} />}
        </React.Fragment>
      ))}
    </View>
  );
}

export default function BookingFlowScreen({ route, navigation }) {
  const { category, service } = route.params;
  const { currentUser, createBooking, requestBookingOTP } = useApp();

  const [step, setStep] = useState(0);
  const [bookingType, setBookingType] = useState('instant'); // 'instant' | 'scheduled'
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [duration, setDuration] = useState(service.duration ? service.duration[0] : null);
  const [address, setAddress] = useState(currentUser?.address || '');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [addressError, setAddressError] = useState(false);

  const price = service.unit === 'hr' && duration ? service.price * duration : service.price;

  // Generate next 5 days
  const dates = Array.from({ length: 5 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return {
      key: d.toISOString().split('T')[0],
      label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en', { weekday: 'short', day: 'numeric', month: 'short' }),
    };
  });

  const handleNext = () => {
    if (step === 0 && bookingType === 'scheduled' && (!selectedDate || !selectedTime)) {
      Alert.alert('Select Date & Time', 'Please pick a date and time slot.');
      return;
    }
    if (step === 1 && !address.trim()) {
      setAddressError(true);
      return;
    }
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    }
  };

  const handleConfirmClick = async () => {
    setLoading(true);
    try {
      const bookingPayload = {
        category,
        service,
        scheduledDate: bookingType === 'scheduled' ? selectedDate : null,
        scheduledTime: bookingType === 'scheduled' ? selectedTime : null,
        duration,
        address,
        notes,
      };
      
      const booking = await createBooking(bookingPayload);
      setLoading(false);
      
      if (bookingType === 'instant') {
        // Navigate straight to the searching animation screen!
        navigation.navigate('SearchingPro', { bookingId: booking.id });
      } else {
        // For scheduled, proceed to payment before confirmation
        navigation.navigate('PaymentScreen', { bookingId: booking.id });
      }
    } catch (err) {
      setLoading(false);
      Alert.alert('Error', 'Failed to create booking. Please contact support.');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => step > 0 ? setStep(step - 1) : navigation.goBack()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{service.name}</Text>
        <View style={{ width: 32 }} />
      </View>

      <StepIndicator currentStep={step} />

      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {/* STEP 0: Schedule */}
        {step === 0 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepHeading}>When do you need it?</Text>

            {/* Instant vs Scheduled */}
            <View style={styles.typeRow}>
              <TouchableOpacity
                style={[styles.typeBtn, bookingType === 'instant' && styles.typeBtnActive]}
                onPress={() => setBookingType('instant')}>
                <Text style={styles.typeEmoji}>⚡</Text>
                <Text style={[styles.typeName, bookingType === 'instant' && styles.typeNameActive]}>Right Now</Text>
                <Text style={styles.typeEta}>~{category.eta}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeBtn, bookingType === 'scheduled' && styles.typeBtnActive]}
                onPress={() => setBookingType('scheduled')}>
                <Text style={styles.typeEmoji}>📅</Text>
                <Text style={[styles.typeName, bookingType === 'scheduled' && styles.typeNameActive]}>Schedule</Text>
                <Text style={styles.typeEta}>Pick a time</Text>
              </TouchableOpacity>
            </View>

            {/* Duration picker (hourly services) */}
            {service.duration && (
              <>
                <Text style={styles.fieldLabel}>Duration</Text>
                <View style={styles.durationRow}>
                  {service.duration.map(d => (
                    <TouchableOpacity
                      key={d}
                      style={[styles.durationBtn, duration === d && styles.durationBtnActive]}
                      onPress={() => setDuration(d)}>
                      <Text style={[styles.durationBtnText, duration === d && styles.durationBtnTextActive]}>{d} hr</Text>
                      <Text style={[styles.durationPrice, duration === d && styles.durationBtnTextActive]}>₹{service.price * d}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            {/* Scheduled: Date & Time */}
            {bookingType === 'scheduled' && (
              <>
                <Text style={styles.fieldLabel}>Select Date</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingBottom: 4 }}>
                  {dates.map(d => (
                    <TouchableOpacity
                      key={d.key}
                      style={[styles.dateBtn, selectedDate === d.key && styles.dateBtnActive]}
                      onPress={() => setSelectedDate(d.key)}>
                      <Text style={[styles.dateBtnText, selectedDate === d.key && styles.dateBtnTextActive]}>{d.label}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                <Text style={[styles.fieldLabel, { marginTop: SPACING.md }]}>Select Time</Text>
                <View style={styles.timeGrid}>
                  {TIME_SLOTS.map(t => (
                    <TouchableOpacity
                      key={t}
                      style={[styles.timeBtn, selectedTime === t && styles.timeBtnActive]}
                      onPress={() => setSelectedTime(t)}>
                      <Text style={[styles.timeBtnText, selectedTime === t && styles.timeBtnTextActive]}>{t}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}
          </View>
        )}

        {/* STEP 1: Address */}
        {step === 1 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepHeading}>Where should we come?</Text>

            <Text style={styles.fieldLabel}>Service Address</Text>
            <TextInput
              style={[styles.addressInput, addressError && styles.inputError]}
              placeholder="Flat no., building, street, area..."
              placeholderTextColor={COLORS.textMuted}
              value={address}
              onChangeText={(text) => {
                setAddress(text);
                if (addressError) setAddressError(false);
              }}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />

            <Text style={styles.fieldLabel}>Special Instructions (optional)</Text>
            <TextInput
              style={[styles.addressInput, { height: 80 }]}
              placeholder="e.g. Use service entrance, call on arrival..."
              placeholderTextColor={COLORS.textMuted}
              value={notes}
              onChangeText={setNotes}
              multiline
              textAlignVertical="top"
            />

            <View style={styles.infoBox}>
              <Text style={styles.infoIcon}>🛡️</Text>
              <Text style={styles.infoText}>Your address is only shared with the assigned Pro after booking is confirmed.</Text>
            </View>
          </View>
        )}

        {/* STEP 2: Summary */}
        {step === 2 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepHeading}>Booking Summary</Text>

            <View style={styles.summaryCard}>
              <View style={[styles.summaryIcon, { backgroundColor: category.colorLight }]}>
                <Text style={{ fontSize: 32 }}>{category.icon}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.summaryCategory}>{category.name}</Text>
                <Text style={styles.summaryService}>{service.name}</Text>
              </View>
            </View>

            {[
              ['📍', 'Address', address],
              ['🕐', 'When', bookingType === 'instant' ? `Now (~${category.eta} arrival)` : `${selectedDate} at ${selectedTime}`],
              ...(duration ? [['⏱️', 'Duration', `${duration} hour${duration > 1 ? 's' : ''}`]] : []),
            ].map(([icon, label, value]) => (
              <View key={label} style={styles.summaryRow}>
                <Text style={styles.summaryIcon2}>{icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.summaryLabel}>{label}</Text>
                  <Text style={styles.summaryValue}>{value}</Text>
                </View>
              </View>
            ))}

            <View style={styles.priceBreakdown}>
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>{service.name}</Text>
                <Text style={styles.priceValue}>₹{service.price}{service.unit === 'hr' ? `/hr` : ''}</Text>
              </View>
              {duration && (
               <View style={styles.priceRow}>
                 <Text style={styles.priceLabel}>Duration</Text>
                 <Text style={styles.priceValue}>{duration} hr</Text>
               </View>
             )}
              <View style={styles.priceDivider} />
              <View style={styles.priceRow}>
                <Text style={styles.priceTotalLabel}>Total</Text>
                <Text style={styles.priceTotalValue}>₹{price}</Text>
              </View>
            </View>

            <View style={[styles.infoBox, { backgroundColor: COLORS.accentLight, borderColor: COLORS.accent + '30' }]}>
              <Text style={styles.infoIcon}>⚡</Text>
              <Text style={[styles.infoText, { color: COLORS.accent }]}>
                A verified Pro will be automatically assigned and on their way!
              </Text>
            </View>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom CTA */}
      <View style={styles.footer}>
        <View>
          <Text style={styles.footerLabel}>Total</Text>
          <Text style={styles.footerPrice}>₹{price}</Text>
        </View>
        <TouchableOpacity
          style={styles.footerBtn}
          onPress={step < STEPS.length - 1 ? handleNext : handleConfirmClick}
          disabled={loading}>
          <Text style={styles.footerBtnText}>
            {loading ? 'Processing…' : step < STEPS.length - 1 ? 'Next →' : 'Find Jobs'}
          </Text>
        </TouchableOpacity>
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: SPACING.md, borderBottomWidth: 1, borderColor: COLORS.border,
  },
  backIcon: { fontSize: 22, color: COLORS.textPrimary, fontWeight: '700', padding: 4 },
  headerTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary },
  stepRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    backgroundColor: COLORS.bg, borderBottomWidth: 1, borderColor: COLORS.border,
  },
  stepItem: { alignItems: 'center', gap: 4 },
  stepCircle: {
    width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.bgSoft,
    justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, borderColor: COLORS.border,
  },
  stepCircleActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  stepNum: { fontSize: 12, fontWeight: '800', color: COLORS.textMuted },
  stepNumActive: { color: '#fff' },
  stepLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600' },
  stepLabelActive: { color: COLORS.primary },
  stepLine: { flex: 1, height: 2, backgroundColor: COLORS.border, marginBottom: 16 },
  stepLineActive: { backgroundColor: COLORS.primary },
  stepContent: { padding: SPACING.lg },
  stepHeading: { fontSize: 20, fontWeight: '900', color: COLORS.textPrimary, marginBottom: SPACING.lg },
  fieldLabel: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  typeRow: { flexDirection: 'row', gap: 12, marginBottom: SPACING.lg },
  typeBtn: {
    flex: 1, backgroundColor: COLORS.bgSoft, borderRadius: RADIUS.lg,
    padding: SPACING.md, alignItems: 'center', borderWidth: 2, borderColor: COLORS.border,
  },
  typeBtnActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  typeEmoji: { fontSize: 28, marginBottom: 4 },
  typeName: { fontSize: 14, fontWeight: '800', color: COLORS.textSecondary, marginBottom: 2 },
  typeNameActive: { color: COLORS.primary },
  typeEta: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600' },
  durationRow: { flexDirection: 'row', gap: 10, marginBottom: SPACING.lg, flexWrap: 'wrap' },
  durationBtn: {
    borderRadius: RADIUS.md, paddingHorizontal: 16, paddingVertical: 10,
    backgroundColor: COLORS.bgSoft, borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center',
  },
  durationBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  durationBtnText: { fontSize: 14, fontWeight: '800', color: COLORS.textSecondary },
  durationBtnTextActive: { color: '#fff' },
  durationPrice: { fontSize: 12, color: COLORS.textMuted, marginTop: 2, fontWeight: '600' },
  dateBtn: {
    backgroundColor: COLORS.bgSoft, borderRadius: RADIUS.md,
    paddingHorizontal: 16, paddingVertical: 10, borderWidth: 1.5, borderColor: COLORS.border,
  },
  dateBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  dateBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary },
  dateBtnTextActive: { color: '#fff' },
  timeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: SPACING.md },
  timeBtn: {
    backgroundColor: COLORS.bgSoft, borderRadius: RADIUS.md,
    paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1.5, borderColor: COLORS.border,
  },
  timeBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  timeBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary },
  timeBtnTextActive: { color: '#fff' },
  addressInput: {
    backgroundColor: COLORS.bgSoft, borderRadius: RADIUS.md,
    padding: SPACING.md, color: COLORS.textPrimary, fontSize: 14,
    borderWidth: 1.5, borderColor: COLORS.border, marginBottom: SPACING.md,
    lineHeight: 22, minHeight: 80,
  },
  inputError: {
    borderColor: '#e74c3c', // Red color for error state
    borderWidth: 2,
  },
  infoBox: {
    flexDirection: 'row', gap: 10, alignItems: 'flex-start',
    backgroundColor: COLORS.bgSoft, borderRadius: RADIUS.md,
    padding: SPACING.md, borderWidth: 1, borderColor: COLORS.border,
    marginTop: SPACING.sm,
  },
  infoIcon: { fontSize: 16 },
  infoText: { flex: 1, fontSize: 13, color: COLORS.textSecondary, lineHeight: 19 },
  summaryCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: COLORS.bgSoft, borderRadius: RADIUS.lg,
    padding: SPACING.md, marginBottom: SPACING.md, borderWidth: 1, borderColor: COLORS.border,
  },
  summaryIcon: { width: 56, height: 56, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  summaryCategory: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  summaryService: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary, marginTop: 2 },
  summaryRow: {
    flexDirection: 'row', gap: 12, alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  summaryIcon2: { fontSize: 18, marginTop: 2 },
  summaryLabel: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600' },
  summaryValue: { fontSize: 14, color: COLORS.textPrimary, fontWeight: '700', marginTop: 2 },
  priceBreakdown: {
    backgroundColor: COLORS.bgSoft, borderRadius: RADIUS.lg, padding: SPACING.md,
    marginVertical: SPACING.md, borderWidth: 1, borderColor: COLORS.border,
  },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  priceLabel: { fontSize: 14, color: COLORS.textSecondary },
  priceValue: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  priceDivider: { height: 1, backgroundColor: COLORS.border, marginVertical: 8 },
  priceTotalLabel: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
  priceTotalValue: { fontSize: 20, fontWeight: '900', color: COLORS.primary },
  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: COLORS.bg, borderTopWidth: 1, borderColor: COLORS.border,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, paddingBottom: SPACING.xl,
  },
  footerLabel: { fontSize: 12, color: COLORS.textMuted },
  footerPrice: { fontSize: 22, fontWeight: '900', color: COLORS.textPrimary },
  footerBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
    paddingHorizontal: 24, paddingVertical: 14,
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3, shadowRadius: 12, elevation: 8,
  },
  footerBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
});
