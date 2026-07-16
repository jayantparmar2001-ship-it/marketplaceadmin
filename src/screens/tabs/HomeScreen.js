import React, { useState, useEffect, useRef, Component } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, ActivityIndicator, Image, Animated, Easing, Dimensions, Platform,
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { COLORS, SPACING, RADIUS, SHADOW } from '../../components/theme';
import LogoLoader from '../../components/LogoLoader';
import { CategoryGridSkeleton } from '../../components/Skeleton';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) { return { hasError: true, error }; }
  componentDidCatch(error, errorInfo) { console.error("HomeScreen Error:", error, errorInfo); }
  render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={{flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20}}>
          <Text style={{color: 'red', fontSize: 18, fontWeight: 'bold'}}>HomeScreen Crashed</Text>
          <Text style={{marginTop: 10}}>{this.state.error && this.state.error.toString()}</Text>
        </SafeAreaView>
      );
    }
    return this.props.children;
  }
}

function InitialsAvatar({ name, color, size = 32, url }) {
  const initials = name ? name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : '?';
  if (url) {
    return (
      <Image
        source={{ uri: url }}
        style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: COLORS.bgSoft }}
      />
    );
  }
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color || COLORS.primary, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ color: '#fff', fontSize: size * 0.38, fontWeight: '800' }}>{initials}</Text>
    </View>
  );
}

function OfferTicker() {
  const { offers } = useApp();
  const [textWidth, setTextWidth] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setTextWidth(0);
  }, [offers]);

  useEffect(() => {
    if (textWidth > 0) {
      const startAnimation = () => {
        scrollX.setValue(0);
        Animated.timing(scrollX, {
          toValue: 1,
          duration: 18000,
          easing: Easing.linear,
          useNativeDriver: Platform.OS !== 'web',
        }).start((result) => {
          if (result.finished) {
            startAnimation();
          }
        });
      };
      startAnimation();
    }
  }, [textWidth, scrollX]);

  // Translate from -textWidth to 0 to scroll continuously from left to right
  const translateX = scrollX.interpolate({
    inputRange: [0, 1],
    outputRange: [-textWidth, 0],
  });

  if (!offers || offers.length === 0) {
    return null;
  }

  const offerText = offers.map(o => o.text).join('  •  ') + '  •  ';

  return (
    <View style={styles.tickerContainer}>
      <Animated.View style={{ transform: [{ translateX }], flexDirection: 'row', width: textWidth ? textWidth * 2 : 9999 }}>
        <Text 
          numberOfLines={1}
          ellipsizeMode="clip"
          style={styles.tickerText}
          onLayout={(e) => {
            const w = e.nativeEvent.layout.width;
            if (w > 0 && textWidth === 0) {
              setTextWidth(w);
            }
          }}
        >
          {offerText}
        </Text>
        {textWidth > 0 && (
          <Text numberOfLines={1} ellipsizeMode="clip" style={styles.tickerText}>
            {offerText}
          </Text>
        )}
      </Animated.View>
    </View>
  );
}

function HomeScreenContent({ navigation }) {
  const { currentUser, activeBooking, getUpcomingBookings, categories, isCategoriesLoading } = useApp();
  const upcoming = getUpcomingBookings();
  const popularServices = categories ? categories.filter(c => c.popular) : [];
  const otherServices = categories ? categories.filter(c => !c.popular) : [];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false} stickyHeaderIndices={[0]}>

        {/* Sticky Header */}
        <View style={styles.header}>
          <View style={styles.locationRow}>
            <Text style={styles.locationIcon}>📍</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.locationLabel}>Deliver to</Text>
              <Text style={styles.locationAddr} numberOfLines={1}>{currentUser?.address || 'Set your address'}</Text>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
              <InitialsAvatar name={currentUser?.name} color={currentUser?.avatarColor} size={36} url={currentUser?.profilePicUrl} />
            </TouchableOpacity>
          </View>
        </View>

        <OfferTicker />

        {/* Active booking banner */}
        {activeBooking && (
          <TouchableOpacity 
            style={styles.activeBanner} 
            onPress={() => activeBooking.status === 'searching' 
              ? navigation.navigate('SearchingPro', { bookingId: activeBooking.id }) 
              : navigation.navigate('Bookings')
            }
          >
            <View style={[styles.activePulse, activeBooking.status === 'searching' && { backgroundColor: COLORS.warning }]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.activeBannerTitle}>
                {activeBooking.status === 'searching' 
                  ? 'Finding a professional for you...' 
                  : `${activeBooking.serviceName || 'Service'} is arriving soon`
                }
              </Text>
              <Text style={styles.activeBannerSub}>
                {activeBooking.status === 'searching'
                  ? 'Broadcasting your request to nearby pros...'
                  : `${activeBooking.pro?.name || 'Professional'} is on the way • ETA 10 mins`
                }
              </Text>
            </View>
            <Text style={styles.activeBannerArrow}>→</Text>
          </TouchableOpacity>
        )}

        {/* Hero Banner */}
        <View style={styles.hero}>
          {/* Decorative accents */}
          <View style={{
            position: 'absolute', top: -50, right: -50,
            width: 140, height: 140, borderRadius: 70,
            backgroundColor: 'rgba(255, 255, 255, 0.15)',
          }} />
          <View style={{
            position: 'absolute', bottom: -35, left: -25,
            width: 90, height: 90, borderRadius: 45,
            backgroundColor: 'rgba(0, 0, 0, 0.04)',
          }} />

          <View style={styles.heroLeft}>
            <View style={styles.etaBadge}>
              <Text style={styles.etaBadgeText}>⚡ 10 Min Service</Text>
            </View>
            <Text style={styles.heroTitle}>GharSeva Experts</Text>
            <Text style={styles.heroSub}>Top-rated professionals for all your home needs.</Text>
          </View>
          <Text style={styles.heroEmoji}>🛠️</Text>
        </View>

        {/* Upcoming Bookings Horizontal Scroll */}
        {upcoming && upcoming.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Your Schedule</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Bookings')}><Text style={styles.seeAll}>See All</Text></TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
              {upcoming.slice(0, 3).map(b => (
                <View key={b.id} style={styles.upcomingCard}>
                  <View style={[styles.upcomingIcon, { backgroundColor: (b.categoryColor || '#ccc') + '20' }]}>
                    <Text style={{ fontSize: 24 }}>{b.categoryIcon}</Text>
                  </View>
                  <Text style={styles.upcomingName} numberOfLines={1}>{b.serviceName}</Text>
                  <Text style={styles.upcomingDate}>{b.date} · {b.time}</Text>
                  <View style={[styles.upcomingStatus, { backgroundColor: (b.status === 'active' || b.status === 'in_progress') ? COLORS.accentLight : COLORS.bgSoft }]}>
                    <Text style={[styles.upcomingStatusText, { color: (b.status === 'active' || b.status === 'in_progress') ? COLORS.accent : COLORS.textMuted }]}>
                      {b.status === 'active' ? '🟢 Active' : b.status === 'in_progress' ? '⚡ In Progress' : '📅 Upcoming'}
                    </Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Popular Services Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Most Booked</Text>
          </View>

          {isCategoriesLoading ? (
            <CategoryGridSkeleton />
          ) : (
            <>
              <View style={styles.tileGrid}>
                {popularServices.map(category => (
                  <TouchableOpacity
                    key={category.id}
                    style={styles.tile}
                    onPress={() => navigation.navigate('ServiceOptions', { categoryId: category.id })}
                  >
                    <View style={[styles.tileIcon, { backgroundColor: category.colorLight || '#FFF0F0', overflow: 'hidden' }]}>
                      {category.imageUrl ? (
                        <Image source={{ uri: category.imageUrl }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                      ) : (
                        <Text style={styles.tileEmoji}>{category.icon}</Text>
                      )}
                    </View>
                    <Text style={styles.tileName}>{category.name}</Text>
                    {category.eta && (
                      <View style={styles.tileEtaBadge}>
                        <Text style={styles.tileEtaText}>⚡ {category.eta}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              {/* Other Services Section */}
              <View style={[styles.sectionHeader, { marginTop: SPACING.md }]}>
                <Text style={styles.sectionTitle}>More Services</Text>
              </View>

              <View style={styles.tileGrid}>
                {otherServices.map(category => (
                  <TouchableOpacity
                    key={category.id}
                    style={styles.tile}
                    onPress={() => navigation.navigate('ServiceOptions', { categoryId: category.id })}
                  >
                    <View style={[styles.tileIcon, { backgroundColor: category.colorLight || '#FFF0F0', overflow: 'hidden' }]}>
                      {category.imageUrl ? (
                        <Image source={{ uri: category.imageUrl }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                      ) : (
                        <Text style={styles.tileEmoji}>{category.icon}</Text>
                      )}
                    </View>
                    <Text style={styles.tileName}>{category.name}</Text>
                    {category.eta && (
                      <View style={styles.tileEtaBadge}>
                        <Text style={styles.tileEtaText}>⚡ {category.eta}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}
        </View>

        {/* Trust strip */}
        <View style={styles.trustStrip}>
          {[
            { icon: '✅', text: 'Verified Pros' },
            { icon: '💳', text: 'Secure Pay' },
            { icon: '🔄', text: 'Flexible' },
            { icon: '⭐', text: '4.9★ Rated' },
          ].map((t, i) => (
            <View key={i} style={styles.trustItem}>
              <Text style={styles.trustIcon}>{t.icon}</Text>
              <Text style={styles.trustText}>{t.text}</Text>
            </View>
          ))}
        </View>

        <View style={{ height: SPACING.xl }} />
      </ScrollView>

      {/* Floating Chat Button */}
      <TouchableOpacity 
        style={styles.chatFab}
        onPress={() => navigation.navigate('Chat')}
        activeOpacity={0.9}
      >
        <Text style={styles.chatFabEmoji}>🤖</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

export default function HomeScreen(props) {
  return (
    <ErrorBoundary>
      <HomeScreenContent {...props} />
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgSoft },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#1A1A2E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 2,
  },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  locationIcon: { fontSize: 20 },
  locationLabel: { fontSize: 10, color: COLORS.textMuted, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  locationAddr: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginTop: 1 },
  activeBanner: {
    backgroundColor: COLORS.textPrimary,
    marginHorizontal: SPACING.md,
    marginTop: SPACING.md,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    shadowColor: COLORS.textPrimary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  activePulse: {
    width: 10, height: 10, borderRadius: 5, backgroundColor: '#1DB954',
  },
  activeBannerTitle: { color: '#fff', fontWeight: '800', fontSize: 14 },
  activeBannerSub: { color: 'rgba(255,255,255,0.65)', fontSize: 12, marginTop: 2 },
  activeBannerArrow: { color: '#fff', fontSize: 22 },
  hero: {
    backgroundColor: '#FF5757',
    margin: SPACING.md,
    borderRadius: 20,
    padding: SPACING.lg,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroLeft: { flex: 1, zIndex: 2 },
  heroTitle: { fontSize: 22, fontWeight: '900', color: '#fff', letterSpacing: -0.2 },
  heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.9)', marginTop: SPACING.xs, marginBottom: 12, lineHeight: 18 },
  etaBadge: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: RADIUS.full,
    paddingHorizontal: 12,
    paddingVertical: 5,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  etaBadgeText: { color: '#fff', fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.3 },
  heroEmoji: { fontSize: 56, marginLeft: SPACING.md, zIndex: 2 },
  section: { paddingHorizontal: SPACING.md, marginBottom: SPACING.md },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sectionTitle: { fontSize: 17, fontWeight: '900', color: COLORS.textPrimary, letterSpacing: -0.1 },
  seeAll: { fontSize: 13, color: COLORS.primary, fontWeight: '800' },
  tileGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  tile: {
    width: '48%',
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#1A1A2E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 12,
    position: 'relative',
  },
  tileIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#1A1A2E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  tileEmoji: { fontSize: 24 },
  tileName: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 2 },
  tilePrice: { fontSize: 11, color: COLORS.textSecondary, fontWeight: '700' },
  tileEtaBadge: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.md,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tileEtaText: { fontSize: 10, color: COLORS.primary, fontWeight: '800' },
  popularBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  popularText: { fontSize: 10, color: '#fff', fontWeight: '700' },
  upcomingCard: {
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    width: 170,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#1A1A2E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  upcomingIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  upcomingName: { fontSize: 13, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 2 },
  upcomingDate: { fontSize: 11, color: COLORS.textMuted, marginBottom: 6 },
  upcomingStatus: { borderRadius: RADIUS.full, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' },
  upcomingStatusText: { fontSize: 10, fontWeight: '800' },
  trustStrip: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#1A1A2E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1,
  },
  trustItem: {
    alignItems: 'center',
    gap: 4,
  },
  trustIcon: { fontSize: 16 },
  trustText: { fontSize: 10, fontWeight: '700', color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: 0.2 },
  chatFab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FF6B6B',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  chatFabEmoji: { fontSize: 32 },
  tickerContainer: {
    backgroundColor: '#FFEAEA',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: '#FFD2D2',
    overflow: 'hidden',
  },
  tickerText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#E55555',
    whiteSpace: 'nowrap',
    flexShrink: 0,
  },
  tickerHighlight: {
    backgroundColor: '#FF6B6B',
    color: '#fff',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    overflow: 'hidden',
    fontWeight: '900',
  },
});
