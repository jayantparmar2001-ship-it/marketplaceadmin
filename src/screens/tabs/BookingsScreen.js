import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, Alert, Platform, Modal, TextInput, ActivityIndicator,
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { COLORS, SPACING, RADIUS, SHADOW } from '../../components/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STATUS_CONFIG = {
  active: { label: '🟢 Active', bg: COLORS.accentLight, color: COLORS.accent },
  in_progress: { label: '⚡ In Progress', bg: '#FFF4E6', color: '#FD7E14' },
  upcoming: { label: '📅 Upcoming', bg: '#EEF0FF', color: COLORS.primary },
  completed: { label: '✅ Completed', bg: COLORS.bgSoft, color: COLORS.textMuted },
  cancelled: { label: '❌ Cancelled', bg: '#FFF0F0', color: COLORS.danger },
};

function BookingCard({ booking, onCancel, onTrack, onCompleteAndPay, existingRating, onRate }) {
  const sc = STATUS_CONFIG[booking.status] || STATUS_CONFIG.upcoming;
  const [selectedRating, setSelectedRating] = useState(0);
  const [feedbackText, setFeedbackText] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const getFormattedDateTime = () => {
    if (booking.date && booking.time) {
      return `${booking.date} · ${booking.time}`;
    }
    if (booking.scheduledDate && booking.scheduledTime) {
      return `${booking.scheduledDate} · ${booking.scheduledTime}`;
    }
    if (booking.createdAt) {
      try {
        const dateObj = new Date(booking.createdAt);
        if (!isNaN(dateObj.getTime())) {
          const dateStr = dateObj.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
          });
          const timeStr = dateObj.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
          });
          return `${dateStr} · ${timeStr}`;
        }
      } catch (e) {
        console.error(e);
      }
    }
    return 'Instant Booking · ASAP';
  };

  return (
    <View style={styles.card}>
      {/* Service header */}
      <View style={styles.cardHeader}>
        <View style={[styles.cardIcon, { backgroundColor: (booking.categoryColor || '#339AF0') + '20' }]}>
          <Text style={{ fontSize: 26 }}>{booking.categoryIcon || '🔧'}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardService} numberOfLines={1}>
            {booking.serviceName || 'General Service Request'}
          </Text>
          <Text style={styles.cardDate}>{getFormattedDateTime()}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
          <Text style={[styles.statusText, { color: sc.color }]}>{sc.label}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      {/* Pro info */}
      {booking.pro ? (
        <View style={styles.proRow}>
          <View style={[styles.proAvatar, { backgroundColor: booking.pro.color }]}>
            <Text style={styles.proAvatarText}>
              {booking.pro.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.proName}>{booking.pro.name}</Text>
            <Text style={styles.proRating}>⭐ {booking.pro.rating ? Number(booking.pro.rating).toFixed(1) : '—'} · Verified Pro</Text>
          </View>
          <Text style={styles.price}>
            {booking.price !== null && booking.price !== undefined ? `₹${booking.price}` : 'Price Pending'}
          </Text>
        </View>
      ) : (
        <View style={styles.proRow}>
          <View style={[styles.proAvatar, { backgroundColor: COLORS.border }]}>
            <Text style={styles.proAvatarText}>?</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.proName}>No Professional Assigned</Text>
            <Text style={styles.proRating}>Service was not started</Text>
          </View>
          <Text style={styles.price}>
            {booking.price !== null && booking.price !== undefined ? `₹${booking.price}` : 'Price Pending'}
          </Text>
        </View>
      )}

      {/* Start OTP Display */}
      {booking.startOtp && (booking.status === 'active' || booking.status === 'upcoming') && (
        <View style={{ backgroundColor: COLORS.bgSoft, padding: SPACING.sm, borderRadius: RADIUS.md, marginTop: SPACING.sm, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: COLORS.border }}>
          <Text style={{ fontSize: 13, color: COLORS.textSecondary, fontWeight: '600' }}>Provide this OTP to start job:</Text>
          <Text style={{ fontSize: 18, fontWeight: '900', color: COLORS.primary, letterSpacing: 2 }}>{booking.startOtp}</Text>
        </View>
      )}

      {/* Actions */}
      {booking.status === 'active' && (
        <TouchableOpacity
          style={[styles.cancelBtn, { backgroundColor: COLORS.primary, borderColor: COLORS.primary }]}
          onPress={() => onTrack(booking)}>
          <Text style={[styles.cancelBtnText, { color: '#fff' }]}>Track: Arriving Soon</Text>
        </TouchableOpacity>
      )}
      {(booking.status === 'upcoming' || booking.status === 'active') && (
        <TouchableOpacity
          style={styles.cancelBtn}
          onPress={() => onCancel(booking)}>
          <Text style={styles.cancelBtnText}>Cancel Booking</Text>
        </TouchableOpacity>
      )}
      {booking.status === 'in_progress' && (
        <TouchableOpacity
          style={[styles.cancelBtn, { backgroundColor: COLORS.accent, borderColor: COLORS.accent }]}
          onPress={() => onCompleteAndPay(booking)}>
          <Text style={[styles.cancelBtnText, { color: '#fff' }]}>Complete & Pay</Text>
        </TouchableOpacity>
      )}
      {booking.status === 'completed' && (
        <View style={styles.completedRatingSection}>
          {(existingRating || isSubmitted) ? (
            <View style={styles.ratedStatus}>
              <View style={styles.ratedHeader}>
                <Text style={styles.ratedText}>Your Rating:</Text>
                <View style={styles.ratedStars}>
                  {[1, 2, 3, 4, 5].map(n => (
                    <Text key={n} style={{ fontSize: 18, color: n <= (existingRating?.rating || selectedRating) ? COLORS.star : COLORS.textMuted }}>
                      ★
                    </Text>
                  ))}
                </View>
              </View>
              {(existingRating?.feedback || feedbackText) ? (
                <Text style={styles.ratedFeedback}>"{existingRating?.feedback || feedbackText}"</Text>
              ) : null}
            </View>
          ) : (
            <View style={styles.ratingForm}>
              <Text style={styles.rateLabel}>Rate this service:</Text>
              <View style={styles.rateStarsRow}>
                {[1, 2, 3, 4, 5].map(n => (
                  <TouchableOpacity key={n} onPress={() => setSelectedRating(n)}>
                    <Text style={{ fontSize: 26, color: n <= selectedRating ? COLORS.star : COLORS.textMuted }}>
                      {n <= selectedRating ? '★' : '☆'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {selectedRating > 0 && (
                <View style={styles.feedbackInputContainer}>
                  <TextInput
                    style={styles.feedbackInput}
                    placeholder="Write a brief feedback (optional)..."
                    placeholderTextColor={COLORS.textMuted}
                    value={feedbackText}
                    onChangeText={setFeedbackText}
                  />
                  <TouchableOpacity 
                    style={styles.submitRatingBtn}
                    disabled={submitting}
                    onPress={async () => {
                      setSubmitting(true);
                      await onRate(booking.id, selectedRating, feedbackText);
                      setSubmitting(false);
                      setIsSubmitted(true);
                    }}
                  >
                    {submitting ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <Text style={styles.submitRatingBtnText}>Submit</Text>
                    )}
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
        </View>
      )}
    </View>
  );
}

export default function BookingsScreen({ navigation }) {
  const { getUpcomingBookings, getPastBookings, cancelBooking, completeBooking, rateBooking, fetchUserBookings, currentUser } = useApp();
  const [tab, setTab] = useState('upcoming');
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [selectedReasonOption, setSelectedReasonOption] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const upcoming = getUpcomingBookings();
  const past = getPastBookings();

  useEffect(() => {
    if (!currentUser) return;
    
    // Check if there are bookings in progress/active/searching/upcoming
    const hasActiveBookings = upcoming.length > 0;
    if (!hasActiveBookings) return;

    const interval = setInterval(() => {
      fetchUserBookings(currentUser.id);
    }, 4000); // Poll every 4 seconds

    return () => clearInterval(interval);
  }, [currentUser, upcoming.length]);

  const handleRateBooking = async (bookingId, rating, feedback) => {
    try {
      await rateBooking(bookingId, rating, feedback);
    } catch (e) {
      console.error("Failed to rate booking via API:", e);
    }
  };

  const data = tab === 'upcoming' ? upcoming : past;

  const handleCancel = (booking) => {
    setSelectedBooking(booking);
    setCancelReason('');
    setSelectedReasonOption('');
    setSuccessMessage('');
    setCancelModalVisible(true);
  };

  const handleConfirmCancel = async () => {
    const finalReason = selectedReasonOption === 'Other' ? cancelReason : selectedReasonOption;
    if (!finalReason) {
      if (Platform.OS === 'web') {
        alert("Please select or type a cancellation reason.");
      } else {
        Alert.alert("Reason Required", "Please select a cancellation reason.");
      }
      return;
    }

    try {
      await cancelBooking(selectedBooking.id);
      const msg = `Booking cancelled successfully.\nReason: ${finalReason}`;
      setSuccessMessage(msg);
    } catch (err) {
      if (Platform.OS === 'web') {
        alert("Failed to cancel booking.");
      } else {
        Alert.alert("Error", "Failed to cancel booking.");
      }
    }
  };

  const handleCompleteAndPay = async (booking) => {
    try {
      const res = await completeBooking(booking.id);
      if (res.success) {
        navigation.navigate('PaymentScreen', { bookingId: booking.id });
      } else {
        if (Platform.OS === 'web') {
          alert(res.error || 'Failed to complete job');
        } else {
          Alert.alert('Error', res.error || 'Failed to complete job');
        }
      }
    } catch (err) {
      if (Platform.OS === 'web') {
        alert('An unexpected error occurred.');
      } else {
        Alert.alert('Error', 'An unexpected error occurred.');
      }
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Bookings</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {[['upcoming', 'Upcoming', upcoming.length], ['past', 'Past', past.length]].map(([key, label, count]) => (
          <TouchableOpacity key={key} style={[styles.tab, tab === key && styles.tabActive]} onPress={() => setTab(key)}>
            <Text style={[styles.tabText, tab === key && styles.tabTextActive]}>
              {label} {count > 0 && <Text style={styles.tabCount}>{count}</Text>}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        {data.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>{tab === 'upcoming' ? '📅' : '📋'}</Text>
            <Text style={styles.emptyTitle}>No {tab} bookings</Text>
            <Text style={styles.emptySubTitle}>
              {tab === 'upcoming' ? 'Book a service to see it here' : 'Your completed bookings will show here'}
            </Text>
            {tab === 'upcoming' && (
              <TouchableOpacity style={styles.emptyBtn} onPress={() => navigation.navigate('Home')}>
                <Text style={styles.emptyBtnText}>Browse Services</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          data.map(b => (
            <BookingCard 
              key={b.id} 
              booking={b} 
              onCancel={handleCancel} 
              onTrack={(booking) => navigation.navigate('TrackingScreen', { bookingId: booking.id })} 
              onCompleteAndPay={handleCompleteAndPay}
              existingRating={b.proRating ? { rating: b.proRating.rating, feedback: b.proRating.feedback } : null}
              onRate={handleRateBooking}
            />
          ))
        )}
        <View style={{ height: SPACING.xl }} />
      </ScrollView>

      <Modal
        animationType="fade"
        transparent={true}
        visible={cancelModalVisible}
        onRequestClose={() => setCancelModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {successMessage ? (
              <View style={{ alignItems: 'center', paddingVertical: SPACING.md }}>
                <View style={styles.checkCircle}>
                  <Text style={styles.checkIcon}>✓</Text>
                </View>
                <Text style={styles.modalTitle}>Booking Cancelled</Text>
                <Text style={[styles.modalSubtitle, { textAlign: 'center', marginVertical: SPACING.sm }]}>
                  {successMessage}
                </Text>
                <TouchableOpacity
                  style={[styles.modalBtn, styles.goBackBtn, { width: '100%', marginTop: SPACING.md }]}
                  onPress={() => {
                    setCancelModalVisible(false);
                    setSuccessMessage('');
                    setSelectedBooking(null);
                  }}
                >
                  <Text style={styles.goBackBtnText}>Dismiss</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <Text style={styles.modalTitle}>Cancel Booking</Text>
                <Text style={styles.modalSubtitle}>
                  Please select a reason to cancel your service for "{selectedBooking?.serviceName}":
                </Text>

                {['Change of mind', 'Professional taking too long', 'Booked by mistake', 'Other'].map(opt => (
                  <TouchableOpacity
                    key={opt}
                    style={[
                      styles.optionBtn,
                      selectedReasonOption === opt && styles.optionBtnSelected
                    ]}
                    onPress={() => setSelectedReasonOption(opt)}
                  >
                    <View style={styles.radioButton}>
                      {selectedReasonOption === opt && <View style={styles.radioButtonSelected} />}
                    </View>
                    <Text style={styles.optionText}>{opt}</Text>
                  </TouchableOpacity>
                ))}

                {selectedReasonOption === 'Other' && (
                  <TextInput
                    style={styles.textInput}
                    placeholder="Enter cancellation reason..."
                    placeholderTextColor={COLORS.textMuted}
                    value={cancelReason}
                    onChangeText={setCancelReason}
                    multiline
                  />
                )}

                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={[styles.modalBtn, styles.goBackBtn]}
                    onPress={() => setCancelModalVisible(false)}
                  >
                    <Text style={styles.goBackBtnText}>Go Back</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalBtn, styles.confirmCancelBtn]}
                    onPress={handleConfirmCancel}
                  >
                    <Text style={styles.confirmCancelBtnText}>Cancel Booking</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgSoft },
  header: { padding: SPACING.lg, backgroundColor: COLORS.bg, borderBottomWidth: 1, borderColor: COLORS.border },
  headerTitle: { fontSize: 22, fontWeight: '900', color: COLORS.textPrimary },
  tabs: { flexDirection: 'row', backgroundColor: COLORS.bg, borderBottomWidth: 1, borderColor: COLORS.border },
  tab: { flex: 1, paddingVertical: 14, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: COLORS.primary },
  tabText: { fontSize: 14, fontWeight: '700', color: COLORS.textMuted },
  tabTextActive: { color: COLORS.primary },
  tabCount: { fontSize: 12, color: COLORS.primary },
  list: { padding: SPACING.md },
  card: {
    backgroundColor: COLORS.bg, borderRadius: RADIUS.xl, padding: SPACING.md,
    marginBottom: SPACING.md, borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: SPACING.sm },
  cardIcon: { width: 46, height: 46, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  cardService: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary },
  cardDate: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  statusBadge: { borderRadius: RADIUS.full, paddingHorizontal: 8, paddingVertical: 3 },
  statusText: { fontSize: 11, fontWeight: '700' },
  divider: { height: 1, backgroundColor: COLORS.border, marginBottom: SPACING.sm },
  proRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  proAvatar: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  proAvatarText: { color: '#fff', fontSize: 13, fontWeight: '800' },
  proName: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  proRating: { fontSize: 12, color: COLORS.textMuted },
  price: { fontSize: 18, fontWeight: '900', color: COLORS.textPrimary },
  cancelBtn: {
    marginTop: SPACING.sm, borderRadius: RADIUS.md,
    paddingVertical: 10, alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.danger + '50', backgroundColor: '#FFF0F0',
  },
  cancelBtnText: { color: COLORS.danger, fontWeight: '700', fontSize: 13 },
  rateRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: SPACING.sm },
  rateLabel: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '600', marginRight: 4 },
  completedRatingSection: {
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  ratedStatus: {
    backgroundColor: COLORS.bgSoft,
    padding: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  ratedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ratedText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  ratedStars: {
    flexDirection: 'row',
    gap: 2,
  },
  ratedFeedback: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
    marginTop: 6,
  },
  ratingForm: {
    flexDirection: 'column',
    gap: 6,
  },
  rateStarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  feedbackInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
    width: '100%',
  },
  feedbackInput: {
    flex: 1,
    backgroundColor: COLORS.bgSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  submitRatingBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitRatingBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
  },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyEmoji: { fontSize: 56, marginBottom: 14 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary },
  emptySubTitle: { fontSize: 14, color: COLORS.textMuted, marginTop: 4, textAlign: 'center' },
  emptyBtn: {
    marginTop: SPACING.md, backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md, paddingHorizontal: 24, paddingVertical: 12,
  },
  emptyBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center', alignItems: 'center', padding: SPACING.md
  },
  modalContent: {
    backgroundColor: COLORS.bg, borderRadius: RADIUS.xl, padding: SPACING.lg,
    width: '100%', maxWidth: 400, borderWidth: 1, borderColor: COLORS.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25, shadowRadius: 15, elevation: 12,
  },
  modalTitle: { fontSize: 20, fontWeight: '900', color: COLORS.textPrimary, marginBottom: 6 },
  modalSubtitle: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 18, marginBottom: SPACING.md },
  optionBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 10, paddingHorizontal: 12, borderRadius: RADIUS.md,
    borderWidth: 1, borderColor: COLORS.border, marginBottom: 8,
  },
  optionBtnSelected: { borderColor: COLORS.primary, backgroundColor: COLORS.primary + '10' },
  radioButton: {
    width: 18, height: 18, borderRadius: 9, borderWidth: 2,
    borderColor: COLORS.textMuted, justifyContent: 'center', alignItems: 'center'
  },
  radioButtonSelected: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary },
  optionText: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  textInput: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md,
    padding: SPACING.sm, minHeight: 60, marginTop: SPACING.xs, marginBottom: SPACING.md,
    color: COLORS.textPrimary, fontSize: 14, textAlignVertical: 'top'
  },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: SPACING.sm },
  modalBtn: { flex: 1, paddingVertical: 12, borderRadius: RADIUS.md, alignItems: 'center' },
  goBackBtn: { backgroundColor: COLORS.bgSoft, borderWidth: 1, borderColor: COLORS.border },
  goBackBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.textSecondary },
  confirmCancelBtn: { backgroundColor: COLORS.danger },
  confirmCancelBtnText: { fontSize: 14, fontWeight: '700', color: '#fff' },
  checkCircle: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: COLORS.accent, justifyContent: 'center', alignItems: 'center',
    marginBottom: SPACING.md,
  },
  checkIcon: { fontSize: 32, color: '#fff', fontWeight: '900' },
});
