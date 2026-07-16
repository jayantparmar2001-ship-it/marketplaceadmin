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

const STATUS_COLOR = {
  published: { bg: '#1a3a2a', text: COLORS.accent },
  draft: { bg: '#3a2a1a', text: COLORS.warning },
  in_progress: { bg: '#1a2a3a', text: '#60AFFF' },
  completed: { bg: '#1a3a2a', text: COLORS.accent },
};

function ServiceManageCard({ service, onToggle, onDelete, onView }) {
  const sc = STATUS_COLOR[service.status] || STATUS_COLOR.draft;
  return (
    <View style={styles.manageCard}>
      {/* Icon hero panel */}
      <TouchableOpacity onPress={onView} activeOpacity={0.85}>
        <View style={[styles.manageHero, { backgroundColor: service.categoryColor || COLORS.primary }]}>
          <Text style={styles.manageHeroIcon}>{service.categoryIcon}</Text>
        </View>
      </TouchableOpacity>

      <View style={styles.manageBody}>
        <View style={styles.manageMeta}>
          <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
            <Text style={[styles.statusText, { color: sc.text }]}>{service.status}</Text>
          </View>
          <Text style={styles.managePrice}>₹{service.price}</Text>
        </View>
        <Text style={styles.manageTitle} numberOfLines={2}>{service.title}</Text>
        <Text style={styles.manageOrders}>{service.totalOrders} bookings · {service.reviews.length} reviews</Text>
        <View style={styles.manageActions}>
          <TouchableOpacity style={[styles.actionBtn, styles.actionBtnGhost]} onPress={onToggle}>
            <Text style={styles.actionBtnGhostText}>
              {service.status === 'published' ? 'Unpublish' : 'Publish'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.actionBtnDanger]} onPress={onDelete}>
            <Text style={styles.actionBtnDangerText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

export default function DashboardScreen({ navigation }) {
  const { currentUser, getUpcomingBookings, updateService, deleteService, completeBooking } = useApp();

  const isProvider = currentUser?.role === 'provider';
  // Mock myServices for now since getMyServices is not in AppContext
  const myServices = []; 
  const myOrders = getUpcomingBookings ? getUpcomingBookings() : [];

  const handleToggle = (service) => {
    const newStatus = service.status === 'published' ? 'draft' : 'published';
    updateService(service.id, { status: newStatus });
  };

  const handleCompleteJob = async (orderId) => {
    Alert.alert('Complete Job', 'Are you sure the job is finished?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Yes, Complete', onPress: async () => {
          const result = await completeBooking(orderId);
          if (result.success) {
            Alert.alert('Feedback Sent!', 'Thank you! The provider has been notified.');
          } else {
            Alert.alert('Error', result.error);
          }
      }}
    ]);
  };

  const handleDelete = (service) => {
    Alert.alert('Delete Service', `Are you sure you want to delete "${service.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteService(service.id) }
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerSub}>Dashboard</Text>
            <Text style={styles.headerTitle}>{isProvider ? 'My Services' : 'My Orders'}</Text>
          </View>
          {isProvider && (
            <TouchableOpacity
              style={styles.createBtn}
              onPress={() => navigation.navigate('CreateService')}>
              <Text style={styles.createBtnText}>+ New</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Provider Stats */}
        {isProvider && (
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{myServices.length}</Text>
              <Text style={styles.statLabel}>Services</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{myServices.filter(s => s.status === 'published').length}</Text>
              <Text style={styles.statLabel}>Published</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{myServices.reduce((a, s) => a + s.totalOrders, 0)}</Text>
              <Text style={styles.statLabel}>Bookings</Text>
            </View>
          </View>
        )}

        {/* Provider: My Services */}
        {isProvider && (
          <>
            {myServices.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyEmoji}>📭</Text>
                <Text style={styles.emptyText}>No services yet</Text>
                <Text style={styles.emptySubText}>Create your first household service listing</Text>
                <TouchableOpacity
                  style={styles.emptyBtn}
                  onPress={() => navigation.navigate('CreateService')}>
                  <Text style={styles.emptyBtnText}>Create Service</Text>
                </TouchableOpacity>
              </View>
            ) : (
              myServices.map(s => (
                <ServiceManageCard
                  key={s.id}
                  service={s}
                  onView={() => navigation.navigate('ServiceDetails', { serviceId: s.id })}
                  onToggle={() => handleToggle(s)}
                  onDelete={() => handleDelete(s)}
                />
              ))
            )}
          </>
        )}

        {/* Client: My Orders */}
        {!isProvider && (
          <>
            <Text style={styles.sectionTitle}>Active Bookings</Text>
            {myOrders.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyEmoji}>🏠</Text>
                <Text style={styles.emptyText}>No bookings yet</Text>
                <Text style={styles.emptySubText}>Browse services and book your first home service</Text>
                <TouchableOpacity
                  style={styles.emptyBtn}
                  onPress={() => navigation.navigate('HomeTab')}>
                  <Text style={styles.emptyBtnText}>Explore Services</Text>
                </TouchableOpacity>
              </View>
            ) : (
              myOrders.map(order => {
                const sc = STATUS_COLOR[order.status] || STATUS_COLOR.draft;
                return (
                  <View key={order.id} style={styles.orderCard}>
                    <View style={styles.orderHeader}>
                      <View style={[styles.orderServiceIcon, { backgroundColor: order.serviceIconColor || COLORS.primary }]}>
                        <Text style={{ fontSize: 20 }}>{order.serviceIcon || '🏠'}</Text>
                      </View>
                      <View style={{ flex: 1, marginLeft: 12 }}>
                        <View style={styles.orderProviderRow}>
                          <Avatar name={order.providerName} color={order.providerAvatarColor} size={20} />
                          <Text style={styles.orderProvider}>{order.providerName}</Text>
                        </View>
                        <Text style={styles.orderDate}>Booked: {order.orderedDate}</Text>
                      </View>
                      <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
                        <Text style={[styles.statusText, { color: sc.text }]}>{order.status.replace('_', ' ')}</Text>
                      </View>
                    </View>
                    <Text style={styles.orderTitle}>{order.serviceTitle}</Text>
                    <View style={styles.orderFooter}>
                      <Text style={styles.orderDelivery}>📅 Due: {order.deliveryDate || order.scheduledDate || 'ASAP'}</Text>
                      <Text style={styles.orderPrice}>₹{order.price}</Text>
                    </View>
                    
                    {order.status === 'active' && order.startOtp && (
                      <View style={styles.otpBox}>
                        <Text style={styles.otpLabel}>Give this OTP to your pro to start:</Text>
                        <Text style={styles.otpValue}>{order.startOtp}</Text>
                      </View>
                    )}
                    
                    {order.status === 'in_progress' && (
                      <TouchableOpacity 
                        style={styles.completeBtn}
                        onPress={() => handleCompleteJob(order.id)}
                      >
                        <Text style={styles.completeBtnText}>✓ Mark Complete</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })
            )}
          </>
        )}

        <View style={{ height: SPACING.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.dark },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SPACING.lg, paddingTop: SPACING.md, paddingBottom: SPACING.sm,
  },
  headerSub: { fontSize: 13, color: COLORS.textSecondary },
  headerTitle: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary, marginTop: 2 },
  createBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md, paddingVertical: 8,
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  createBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  statsRow: {
    flexDirection: 'row', marginHorizontal: SPACING.lg, marginBottom: SPACING.md,
    backgroundColor: COLORS.darkCard, borderRadius: RADIUS.lg, padding: SPACING.md,
    borderWidth: 1, borderColor: COLORS.darkBorder,
  },
  statBox: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 22, fontWeight: '800', color: COLORS.primary },
  statLabel: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary, paddingHorizontal: SPACING.lg, marginBottom: SPACING.sm, marginTop: SPACING.sm },
  manageCard: {
    backgroundColor: COLORS.darkCard, borderRadius: RADIUS.lg,
    marginHorizontal: SPACING.lg, marginBottom: SPACING.md,
    overflow: 'hidden', borderWidth: 1, borderColor: COLORS.darkBorder, ...SHADOW.card,
  },
  manageHero: {
    width: '100%', height: 120,
    justifyContent: 'center', alignItems: 'center',
  },
  manageHeroIcon: { fontSize: 56 },
  manageBody: { padding: SPACING.md },
  manageMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  statusBadge: { borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 3 },
  statusText: { fontSize: 11, fontWeight: '700', textTransform: 'capitalize' },
  managePrice: { fontSize: 18, fontWeight: '800', color: COLORS.primary },
  manageTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 4, lineHeight: 20 },
  manageOrders: { fontSize: 12, color: COLORS.textMuted, marginBottom: 10 },
  manageActions: { flexDirection: 'row', gap: 8 },
  actionBtn: { flex: 1, borderRadius: RADIUS.sm, paddingVertical: 8, alignItems: 'center' },
  actionBtnGhost: { borderWidth: 1, borderColor: COLORS.primary },
  actionBtnGhostText: { color: COLORS.primary, fontSize: 13, fontWeight: '700' },
  actionBtnDanger: { borderWidth: 1, borderColor: COLORS.error },
  actionBtnDangerText: { color: COLORS.error, fontSize: 13, fontWeight: '700' },
  empty: { alignItems: 'center', paddingVertical: SPACING.xxl, paddingHorizontal: SPACING.lg },
  emptyEmoji: { fontSize: 48, marginBottom: SPACING.md },
  emptyText: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary },
  emptySubText: { fontSize: 14, color: COLORS.textMuted, marginTop: 4, textAlign: 'center' },
  emptyBtn: {
    marginTop: SPACING.md, backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md, paddingHorizontal: 24, paddingVertical: 12,
  },
  emptyBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  orderCard: {
    backgroundColor: COLORS.darkCard, borderRadius: RADIUS.lg,
    marginHorizontal: SPACING.lg, marginBottom: SPACING.md,
    padding: SPACING.md, borderWidth: 1, borderColor: COLORS.darkBorder,
  },
  orderHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  orderServiceIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  orderProviderRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 },
  orderProvider: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  orderDate: { fontSize: 12, color: COLORS.textMuted },
  orderTitle: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 20, marginBottom: 10 },
  orderFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderDelivery: { fontSize: 12, color: COLORS.textMuted },
  orderPrice: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  
  otpBox: { 
    marginTop: SPACING.md, padding: SPACING.md, 
    backgroundColor: COLORS.warning + '15', borderRadius: RADIUS.md, 
    borderWidth: 1, borderColor: COLORS.warning + '40', alignItems: 'center' 
  },
  otpLabel: { fontSize: 12, color: COLORS.warning, fontWeight: '600', marginBottom: 4 },
  otpValue: { fontSize: 24, fontWeight: '800', color: COLORS.warning, letterSpacing: 4 },
  
  completeBtn: { 
    marginTop: SPACING.md, backgroundColor: COLORS.success, 
    borderRadius: RADIUS.md, padding: SPACING.md, alignItems: 'center' 
  },
  completeBtnText: { color: '#fff', fontWeight: '800', fontSize: 14 }
});
