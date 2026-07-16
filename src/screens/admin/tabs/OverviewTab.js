import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { ADMIN_COLORS, SPACING, RADIUS, SHADOW } from '../../../components/theme';
import { API_BASE_URL } from '../../../config/env';

export default function OverviewTab() {
  const [users, setUsers] = useState([]);
  const [pros, setPros] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const usersData = await fetch(`${API_BASE_URL}/auth/users`).then((r) => r.json());
      const prosData = await fetch(`${API_BASE_URL}/pros`).then((r) => r.json());
      const bookingsData = await fetch(`${API_BASE_URL}/bookings`).then((r) => r.json());

      setUsers(usersData || []);
      setPros(prosData || []);
      setBookings(bookingsData || []);
    } catch (e) {
      console.error('Error loading overview data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={ADMIN_COLORS.primary} />
        <Text style={styles.loadingText}>Loading Dashboard stats...</Text>
      </View>
    );
  }

  const totalUsers = users.length;
  const totalPros = pros.length;
  
  const activeBookings = bookings.filter(
    (b) => b.status === 'active' || b.status === 'searching' || b.status === 'in_progress' || b.status === 'upcoming'
  ).length;

  const totalRevenue = bookings
    .filter((b) => b.status === 'completed')
    .reduce((sum, b) => sum + (b.price || 0), 0);

  const pendingRequests = pros.filter(p => p.verification === 'Pending' || p.isApproved !== true).length;

  const formatMoney = (val) => {
    return '₹' + val.toLocaleString('en-IN');
  };

  // Metrics matching the HTML dashboard metric card structure
  const metricCards = [
    { label: 'Total Users', value: totalUsers.toString(), icon: '👤' },
    { label: 'Total Pros', value: totalPros.toString(), icon: '💼' },
    { label: 'Active Jobs', value: activeBookings.toString(), icon: '📋' },
    { label: 'Total Revenue', value: formatMoney(totalRevenue), icon: '💰' },
    { label: 'Pending Requests', value: pendingRequests.toString(), icon: '⚠️' },
  ];

  // Dynamic Recent Activity logs generated from real database events (new bookings and pending pros)
  const activities = [];
  
  // Sort bookings newest first
  const sortedBookings = [...bookings].sort((a, b) => b.id - a.id);
  sortedBookings.forEach((b) => {
    const status = b.status?.toLowerCase();
    let statusText = 'New';
    let statusColor = '#4f46e5';
    if (status === 'completed') {
      statusText = 'Completed';
      statusColor = '#10b981';
    } else if (status === 'cancelled') {
      statusText = 'Cancelled';
      statusColor = '#f43f5e';
    } else if (status === 'in_progress') {
      statusText = 'Active';
      statusColor = '#6366f1';
    }
    
    activities.push({
      id: `booking-${b.id}`,
      text: `Booking created for ${b.serviceName || b.categoryId || 'Service'}`,
      who: b.user?.name || 'Customer',
      time: b.scheduledDate || 'Today',
      status: statusText,
      statusColor
    });
  });

  // Supplement with pending pro applications if activities list has space
  const pendingPros = pros.filter(p => p.isApproved !== true);
  pendingPros.forEach((p) => {
    activities.push({
      id: `pro-${p.id}`,
      text: 'Provider signup verification requested',
      who: p.name,
      time: 'New Request',
      status: 'Pending',
      statusColor: '#f59e0b'
    });
  });

  // Limit to top 6 elements matching dashboard template capacity
  const displayActivities = activities.slice(0, 6);

  // Revenue dataset for Mon-Sun calculated dynamically from completed bookings
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const revenueByDay = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
  
  bookings.forEach((b) => {
    if (b.status === 'completed' && b.price) {
      try {
        const dateStr = b.scheduledDate || b.date;
        if (dateStr) {
          const date = new Date(dateStr);
          const dayName = daysOfWeek[date.getDay()];
          if (revenueByDay[dayName] !== undefined) {
            revenueByDay[dayName] += b.price;
          }
        } else {
          // Default fallback
          revenueByDay['Sat'] += b.price;
        }
      } catch (err) {
        revenueByDay['Fri'] += b.price;
      }
    }
  });

  const revenueData = Object.keys(revenueByDay).map((day) => ({
    day,
    amount: revenueByDay[day]
  }));
  const maxRevenue = Math.max(...revenueData.map((d) => d.amount)) || 100;

  // Group real users and pros by signup month from their actual createdAt dates
  const months = ['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'];
  const monthMap = { Feb: 0, Mar: 0, Apr: 0, May: 0, Jun: 0, Jul: 0, Aug: 0, Sep: 0, Oct: 0, Nov: 0, Dec: 0, Jan: 0 };
  
  const userMonthCounts = { ...monthMap };
  const proMonthCounts = { ...monthMap };

  const getMonthName = (dateStr) => {
    if (!dateStr) return null;
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) {
        const parts = dateStr.split('T')[0].split('-');
        const monthNum = parseInt(parts[1], 10);
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return monthNames[monthNum - 1];
      }
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return monthNames[d.getMonth()];
    } catch (e) {
      return null;
    }
  };

  users.forEach((u) => {
    const mName = getMonthName(u.createdAt);
    if (mName && userMonthCounts[mName] !== undefined) {
      userMonthCounts[mName]++;
    } else {
      userMonthCounts['Jan']++; // fallback for pre-existing records
    }
  });

  pros.forEach((p) => {
    const mName = getMonthName(p.createdAt);
    if (mName && proMonthCounts[mName] !== undefined) {
      proMonthCounts[mName]++;
    } else {
      proMonthCounts['Jan']++; // fallback for pre-existing records
    }
  });

  // Calculate cumulative totals for the growth charts
  const growthData = [];
  let cumUsers = 0;
  let cumPros = 0;
  
  months.forEach((m) => {
    cumUsers += userMonthCounts[m];
    cumPros += proMonthCounts[m];
    
    growthData.push({
      month: m,
      users: cumUsers,
      pros: cumPros
    });
  });
  
  const maxGrowthUsers = Math.max(...growthData.map((d) => d.users)) || 10;

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      {/* Metrics Grid */}
      <View style={styles.grid}>
        {metricCards.map((card, i) => (
          <View key={i} style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardLabel}>{card.label}</Text>
                <Text style={styles.cardValue}>{card.value}</Text>
              </View>
              <View style={styles.iconBox}>
                <Text style={styles.icon}>{card.icon}</Text>
              </View>
            </View>
          </View>
        ))}
      </View>

      {/* Analytics Charts Section */}
      <View style={styles.chartsGrid}>
        {/* User & Provider Growth Chart */}
        <View style={[styles.chartCard, { flex: 3 }]}>
          <View style={styles.chartHeaderContainer}>
            <View>
              <Text style={styles.chartTitle}>User & Provider Growth</Text>
              <Text style={styles.chartSubTitle}>Monthly cumulative sign-ups</Text>
            </View>
            <View style={styles.legendContainer}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#4f46e5' }]} />
                <Text style={styles.legendText}>Users</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#f59e0b' }]} />
                <Text style={styles.legendText}>Pros</Text>
              </View>
            </View>
          </View>

          {/* Graphical Growth lines/bars */}
          <View style={styles.growthGraphContainer}>
            <View style={styles.graphBarsContainer}>
              {growthData.map((d, idx) => {
                const userHeight = (d.users / maxGrowthUsers) * 110;
                const proHeight = (d.pros / maxGrowthUsers) * 110;
                return (
                  <View key={idx} style={styles.growthCol}>
                    <View style={styles.growthBarWrapper}>
                      <View style={[styles.growthBarUsers, { height: userHeight }]} />
                      <View style={[styles.growthBarPros, { height: proHeight }]} />
                    </View>
                    <Text style={styles.chartAxisLabel}>{d.month}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>

        {/* Weekly Revenue Chart */}
        <View style={[styles.chartCard, { flex: 2 }]}>
          <View style={styles.chartHeaderContainer}>
            <View>
              <Text style={styles.chartTitle}>Revenue This Week</Text>
              <Text style={styles.chartSubTitle}>Completed jobs & earnings</Text>
            </View>
            <Text style={{ fontSize: 16 }}>💰</Text>
          </View>

          {/* Bar Chart representing Mon - Sun */}
          <View style={styles.revenueGraphContainer}>
            <View style={styles.graphBarsContainer}>
              {revenueData.map((d, idx) => {
                const barHeight = (d.amount / maxRevenue) * 110;
                return (
                  <View key={idx} style={styles.revenueCol}>
                    <View style={styles.barBackground}>
                      <View style={[styles.revenueBar, { height: barHeight }]} />
                    </View>
                    <Text style={styles.chartAxisLabel}>{d.day}</Text>
                    <Text style={styles.barValue}>₹{(d.amount/1000).toFixed(1)}k</Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      </View>

      {/* Recent Activity Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <View />
        </View>

        {/* Table representation */}
        <View style={styles.table}>
          <View style={styles.tableHeaderRow}>
            <Text style={[styles.tableHeaderCell, { flex: 2 }]}>Event</Text>
            <Text style={[styles.tableHeaderCell, { flex: 1.5 }]}>Involved</Text>
            <Text style={[styles.tableHeaderCell, { flex: 1.2 }]}>Time</Text>
            <Text style={[styles.tableHeaderCell, { flex: 1, textAlign: 'right' }]}>Status</Text>
          </View>

          {displayActivities.length === 0 ? (
            <Text style={{ textAlign: 'center', paddingVertical: 20, color: ADMIN_COLORS.textMuted }}>No recent events recorded</Text>
          ) : (
            displayActivities.map((act) => (
              <View key={act.id} style={styles.tableRow}>
                <Text style={[styles.tableCellText, { flex: 2, fontWeight: '600' }]} numberOfLines={1}>
                  {act.text}
                </Text>
                <Text style={[styles.tableCellSub, { flex: 1.5 }]} numberOfLines={1}>
                  {act.who}
                </Text>
                <Text style={[styles.tableCellMuted, { flex: 1.2 }]}>
                  {act.time}
                </Text>
                <View style={[styles.badgeCol, { flex: 1 }]}>
                  <View style={[styles.statusBadge, { backgroundColor: act.statusColor + '15' }]}>
                    <Text style={[styles.statusText, { color: act.statusColor }]}>{act.status}</Text>
                  </View>
                </View>
              </View>
            ))
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: ADMIN_COLORS.bg,
  },
  container: {
    paddingVertical: SPACING.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  card: {
    width: '18%',
    minWidth: 160,
    flexGrow: 1,
    backgroundColor: ADMIN_COLORS.bgCard,
    borderRadius: RADIUS.md,
    padding: 16,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    ...SHADOW.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: ADMIN_COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  cardValue: {
    fontSize: 22,
    fontWeight: '800',
    color: ADMIN_COLORS.textPrimary,
    marginTop: 4,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: ADMIN_COLORS.primaryLight,
  },
  icon: {
    fontSize: 18,
  },
  deltaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  deltaText: {
    fontSize: 11,
    fontWeight: '700',
  },
  deltaSub: {
    fontSize: 11,
    color: ADMIN_COLORS.textMuted,
    marginLeft: 4,
  },
  chartsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  chartCard: {
    minWidth: 280,
    backgroundColor: ADMIN_COLORS.bgCard,
    borderRadius: RADIUS.md,
    padding: 20,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    ...SHADOW.sm,
  },
  chartHeaderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: ADMIN_COLORS.textPrimary,
  },
  chartSubTitle: {
    fontSize: 11,
    color: ADMIN_COLORS.textMuted,
    marginTop: 2,
  },
  legendContainer: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
    color: ADMIN_COLORS.textSecondary,
    fontWeight: '500',
  },
  growthGraphContainer: {
    height: 160,
    justifyContent: 'flex-end',
    paddingTop: 10,
  },
  revenueGraphContainer: {
    height: 160,
    justifyContent: 'flex-end',
    paddingTop: 10,
  },
  graphBarsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 140,
  },
  revenueCol: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  growthCol: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  barBackground: {
    height: 120,
    width: 14,
    backgroundColor: ADMIN_COLORS.bgSoft,
    borderRadius: 4,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  revenueBar: {
    width: '100%',
    backgroundColor: ADMIN_COLORS.primary,
    borderRadius: 4,
  },
  growthBarWrapper: {
    height: 120,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
  },
  growthBarUsers: {
    width: 7,
    backgroundColor: ADMIN_COLORS.primary,
    borderRadius: 2,
  },
  growthBarPros: {
    width: 7,
    backgroundColor: '#f59e0b',
    borderRadius: 2,
  },
  chartAxisLabel: {
    fontSize: 9,
    color: ADMIN_COLORS.textMuted,
    fontWeight: '600',
  },
  barValue: {
    fontSize: 8,
    color: ADMIN_COLORS.textSecondary,
    fontWeight: '600',
  },
  section: {
    backgroundColor: ADMIN_COLORS.bgCard,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: ADMIN_COLORS.border,
    ...SHADOW.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: ADMIN_COLORS.textPrimary,
  },
  table: {
    width: '100%',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: ADMIN_COLORS.bgSoft,
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border,
  },
  tableHeaderCell: {
    fontSize: 11,
    fontWeight: '600',
    color: ADMIN_COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: ADMIN_COLORS.border + '50',
  },
  tableCellText: {
    fontSize: 13,
    color: ADMIN_COLORS.textPrimary,
  },
  tableCellSub: {
    fontSize: 13,
    color: ADMIN_COLORS.textSecondary,
  },
  tableCellMuted: {
    fontSize: 12,
    color: ADMIN_COLORS.textMuted,
  },
  badgeCol: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
  },
  loadingText: {
    fontSize: 14,
    color: ADMIN_COLORS.textSecondary,
    marginTop: SPACING.md,
  },
});
