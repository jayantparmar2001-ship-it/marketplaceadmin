import React from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, Alert,
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { COLORS, SPACING, RADIUS, SHADOW } from '../../components/theme';

function Avatar({ name, color, size = 36 }) {
  const initials = name ? name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : '?';
  return (
    <View style={{
      width: size, height: size, borderRadius: size / 2,
      backgroundColor: color || COLORS.primary,
      justifyContent: 'center', alignItems: 'center',
    }}>
      <Text style={{ color: '#fff', fontSize: size * 0.38, fontWeight: '800' }}>{initials}</Text>
    </View>
  );
}

export default function ServiceDetailsScreen({ route, navigation }) {
  const { serviceId } = route.params;
  const { getPublishedServices, currentUser, placeOrder } = useApp();
  const { SERVICES } = require('../../data/mockData');

  const service = [...getPublishedServices(), ...SERVICES].find(s => s.id === serviceId);

  if (!service) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={{ color: '#fff', textAlign: 'center', marginTop: 40 }}>Service not found.</Text>
      </SafeAreaView>
    );
  }

  const isOwner = currentUser?.id === service.providerId;

  const handleOrder = () => {
    if (isOwner) return;
    Alert.alert(
      'Confirm Booking',
      `Book "${service.title}" for ₹${service.price}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: () => {
            placeOrder(service);
            Alert.alert('🎉 Booking Confirmed!', 'Your service has been booked. Check your dashboard for updates.', [
              { text: 'OK', onPress: () => navigation.navigate('DashboardTab') }
            ]);
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Back button */}
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>←  Back</Text>
        </TouchableOpacity>

        {/* Icon Hero */}
        <View style={[styles.hero, { backgroundColor: service.categoryColor || COLORS.primary }]}>
          <Text style={styles.heroIcon}>{service.categoryIcon}</Text>
          <View style={[styles.heroBadge, { backgroundColor: service.categoryColorDark || COLORS.primaryDark }]}>
            <Text style={styles.heroBadgeText}>{service.category}</Text>
          </View>
        </View>

        <View style={styles.body}>
          {/* Provider */}
          <View style={styles.providerRow}>
            <Avatar name={service.providerName} color={service.providerAvatarColor} size={44} />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.providerName}>{service.providerName}</Text>
              <View style={styles.ratingRow}>
                <Text style={styles.star}>⭐</Text>
                <Text style={styles.ratingVal}>{service.providerRating}</Text>
                <Text style={styles.ratingCount}>  ({service.reviews.length} reviews)</Text>
              </View>
            </View>
            <View style={[styles.statusPill, service.status === 'published' ? styles.statusPublished : styles.statusDraft]}>
              <Text style={styles.statusText}>{service.status}</Text>
            </View>
          </View>

          {/* Title */}
          <Text style={styles.title}>{service.title}</Text>

          {/* Tags */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: SPACING.sm }}>
            {service.tags.map(tag => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </ScrollView>

          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{service.deliveryDays}d</Text>
              <Text style={styles.statLabel}>Delivery</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{service.totalOrders}</Text>
              <Text style={styles.statLabel}>Bookings</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{service.providerRating}</Text>
              <Text style={styles.statLabel}>Rating</Text>
            </View>
          </View>

          {/* Description */}
          <Text style={styles.sectionTitle}>About this service</Text>
          <Text style={styles.description}>{service.description}</Text>

          {/* Reviews */}
          <Text style={styles.sectionTitle}>Reviews ({service.reviews.length})</Text>
          {service.reviews.length === 0 ? (
            <Text style={styles.noReviews}>No reviews yet. Be the first!</Text>
          ) : (
            service.reviews.map(r => (
              <View key={r.id} style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <Avatar name={r.user} color={r.avatarColor} size={36} />
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.reviewUser}>{r.user}</Text>
                    <Text style={styles.reviewDate}>{r.date}</Text>
                  </View>
                  <Text style={styles.reviewRating}>{'⭐'.repeat(r.rating)}</Text>
                </View>
                <Text style={styles.reviewComment}>{r.comment}</Text>
              </View>
            ))
          )}

          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      {/* Order CTA */}
      <View style={styles.cta}>
        <View>
          <Text style={styles.ctaLabel}>Starting at</Text>
          <Text style={styles.ctaPrice}>₹{service.price}</Text>
        </View>
        <TouchableOpacity
          style={[styles.ctaBtn, isOwner && styles.ctaBtnDisabled]}
          onPress={handleOrder}
          disabled={isOwner}>
          <Text style={styles.ctaBtnText}>{isOwner ? 'Your Service' : 'Book Now'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.dark },
  backBtn: { padding: SPACING.md },
  backText: { color: COLORS.primary, fontSize: 16, fontWeight: '600' },
  hero: {
    width: '100%', height: 200,
    justifyContent: 'center', alignItems: 'center',
    position: 'relative',
  },
  heroIcon: { fontSize: 80 },
  heroBadge: {
    position: 'absolute', bottom: 14, left: 16,
    borderRadius: RADIUS.full, paddingHorizontal: 12, paddingVertical: 4,
  },
  heroBadgeText: { fontSize: 12, fontWeight: '700', color: '#fff' },
  body: { padding: SPACING.lg },
  providerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.md },
  providerName: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  star: { fontSize: 12 },
  ratingVal: { fontSize: 13, fontWeight: '700', color: COLORS.star, marginLeft: 2 },
  ratingCount: { fontSize: 12, color: COLORS.textMuted },
  statusPill: { borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4 },
  statusPublished: { backgroundColor: '#1a3a2a' },
  statusDraft: { backgroundColor: '#3a2a1a' },
  statusText: { fontSize: 11, fontWeight: '700', color: COLORS.accent, textTransform: 'uppercase' },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary, lineHeight: 28 },
  tag: { backgroundColor: COLORS.darkCard, borderRadius: RADIUS.full, paddingHorizontal: 12, paddingVertical: 5, marginRight: 8, borderWidth: 1, borderColor: COLORS.darkBorder },
  tagText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600' },
  statsRow: { flexDirection: 'row', backgroundColor: COLORS.darkCard, borderRadius: RADIUS.md, padding: SPACING.md, marginVertical: SPACING.md, borderWidth: 1, borderColor: COLORS.darkBorder },
  statBox: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '800', color: COLORS.primary },
  statLabel: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary, marginTop: SPACING.md, marginBottom: SPACING.sm },
  description: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 22 },
  noReviews: { color: COLORS.textMuted, fontSize: 14, fontStyle: 'italic' },
  reviewCard: { backgroundColor: COLORS.darkCard, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.sm, borderWidth: 1, borderColor: COLORS.darkBorder },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  reviewUser: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  reviewDate: { fontSize: 12, color: COLORS.textMuted },
  reviewRating: { fontSize: 12 },
  reviewComment: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 20 },
  cta: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: COLORS.darkCard, borderTopWidth: 1, borderColor: COLORS.darkBorder,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: SPACING.lg, paddingBottom: SPACING.xl,
  },
  ctaLabel: { fontSize: 12, color: COLORS.textMuted },
  ctaPrice: { fontSize: 24, fontWeight: '800', color: COLORS.textPrimary },
  ctaBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
    paddingHorizontal: 32, paddingVertical: 14,
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4, shadowRadius: 12, elevation: 8,
  },
  ctaBtnDisabled: { backgroundColor: COLORS.textMuted },
  ctaBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
