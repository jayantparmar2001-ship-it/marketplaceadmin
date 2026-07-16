import React from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, Alert,
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { COLORS, SPACING, RADIUS } from '../../components/theme';

function Avatar({ name, color, size = 96 }) {
  const initials = name ? name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : '?';
  return (
    <View style={{
      width: size, height: size, borderRadius: size / 2,
      backgroundColor: color || COLORS.primary,
      justifyContent: 'center', alignItems: 'center',
      borderWidth: 3, borderColor: COLORS.darkCard,
    }}>
      <Text style={{ color: '#fff', fontSize: size * 0.36, fontWeight: '800' }}>{initials}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const { currentUser, logout, getUpcomingBookings } = useApp();

  const myServices = [];
  const myOrders = getUpcomingBookings ? getUpcomingBookings() : [];

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout }
    ]);
  };

  const stats = currentUser?.role === 'provider'
    ? [
        { label: 'Services', value: myServices.length },
        { label: 'Published', value: myServices.filter(s => s.status === 'published').length },
        { label: 'Rating', value: currentUser?.rating || '—' },
      ]
    : [
        { label: 'Bookings', value: myOrders.length },
        { label: 'Active', value: myOrders.filter(o => o.status === 'in_progress').length },
        { label: 'Done', value: myOrders.filter(o => o.status === 'completed').length },
      ];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.avatarWrap}>
            <Avatar name={currentUser?.name} color={currentUser?.avatarColor} size={96} />
            <View style={[styles.roleBadge, currentUser?.role === 'provider' ? styles.roleProvider : styles.roleClient]}>
              <Text style={styles.roleBadgeText}>{currentUser?.role === 'provider' ? '🛠️ Provider' : '🏠 Client'}</Text>
            </View>
          </View>
          <Text style={styles.name}>{currentUser?.name}</Text>
          <Text style={styles.email}>{currentUser?.email}</Text>
          {currentUser?.bio ? <Text style={styles.bio}>{currentUser.bio}</Text> : null}
          <View style={styles.metaRow}>
            {currentUser?.location ? <Text style={styles.metaText}>📍 {currentUser.location}</Text> : null}
            <Text style={styles.metaText}>📅 Since {currentUser?.memberSince}</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {stats.map((s, i) => (
            <View key={i} style={styles.statBox}>
              <Text style={styles.statVal}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Info Cards */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>

          {[
            { icon: '👤', label: 'Full Name', value: currentUser?.name },
            { icon: '📧', label: 'Email', value: currentUser?.email },
            { icon: '🎭', label: 'Account Type', value: currentUser?.role === 'provider' ? 'Service Provider' : 'Client' },
            { icon: '📍', label: 'Location', value: currentUser?.location || 'Not set' },
          ].map((item, i) => (
            <View key={i} style={styles.infoCard}>
              <View style={styles.infoRow}>
                <Text style={styles.infoIcon}>{item.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.infoLabel}>{item.label}</Text>
                  <Text style={styles.infoVal}>{item.value}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Sign Out */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutIcon}>🚪</Text>
            <Text style={styles.logoutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: SPACING.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.dark },
  hero: {
    alignItems: 'center', padding: SPACING.lg, paddingTop: SPACING.xl,
    borderBottomWidth: 1, borderColor: COLORS.darkBorder,
  },
  avatarWrap: { alignItems: 'center', marginBottom: SPACING.md },
  roleBadge: {
    borderRadius: RADIUS.full, paddingHorizontal: 14, paddingVertical: 5,
    marginTop: -14, borderWidth: 2, borderColor: COLORS.dark,
  },
  roleProvider: { backgroundColor: COLORS.primary },
  roleClient: { backgroundColor: COLORS.secondary },
  roleBadgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  name: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 4 },
  email: { fontSize: 14, color: COLORS.textSecondary },
  bio: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', marginTop: SPACING.sm, lineHeight: 20 },
  metaRow: { flexDirection: 'row', gap: 16, marginTop: SPACING.sm },
  metaText: { fontSize: 13, color: COLORS.textMuted },
  statsRow: {
    flexDirection: 'row', margin: SPACING.lg,
    backgroundColor: COLORS.darkCard, borderRadius: RADIUS.lg,
    padding: SPACING.md, borderWidth: 1, borderColor: COLORS.darkBorder,
  },
  statBox: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 22, fontWeight: '800', color: COLORS.primary },
  statLabel: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  section: { paddingHorizontal: SPACING.lg, marginBottom: SPACING.md },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textSecondary, marginBottom: SPACING.sm, textTransform: 'uppercase', letterSpacing: 1 },
  infoCard: {
    backgroundColor: COLORS.darkCard, borderRadius: RADIUS.md,
    borderWidth: 1, borderColor: COLORS.darkBorder, marginBottom: 8,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', padding: SPACING.md },
  infoIcon: { fontSize: 20, marginRight: SPACING.md },
  infoLabel: { fontSize: 12, color: COLORS.textMuted },
  infoVal: { fontSize: 15, color: COLORS.textPrimary, fontWeight: '600', marginTop: 2 },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#2a1a1a', borderRadius: RADIUS.md, padding: SPACING.md,
    borderWidth: 1, borderColor: '#4a2020',
  },
  logoutIcon: { fontSize: 20, marginRight: SPACING.md },
  logoutText: { fontSize: 15, color: COLORS.error, fontWeight: '700' },
});
