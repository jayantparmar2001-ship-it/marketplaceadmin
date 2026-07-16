import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TextInput, TouchableOpacity,
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { CATEGORIES } from '../../data/mockData';
import { COLORS, SPACING, RADIUS, SHADOW } from '../../components/theme';

// Initials avatar (no photo)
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

function ServiceCard({ service, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      {/* Icon Hero instead of photo */}
      <View style={[styles.cardHero, { backgroundColor: service.categoryColor || COLORS.primary }]}>
        <Text style={styles.cardHeroIcon}>{service.categoryIcon}</Text>
        <View style={[styles.heroBadge, { backgroundColor: service.categoryColorDark || COLORS.primaryDark }]}>
          <Text style={styles.heroBadgeText}>{service.category}</Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        <View style={styles.providerRow}>
          <Avatar name={service.providerName} color={service.providerAvatarColor} size={28} />
          <Text style={styles.providerName}>{service.providerName}</Text>
          <View style={styles.ratingBadge}>
            <Text style={styles.ratingText}>⭐ {service.providerRating}</Text>
          </View>
        </View>
        <Text style={styles.cardTitle} numberOfLines={2}>{service.title}</Text>
        <View style={styles.cardFooter}>
          <View style={styles.tagPill}>
            <Text style={styles.tagText}>{service.categoryIcon} {service.category}</Text>
          </View>
          <Text style={styles.price}>From ₹{service.price}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function HomeScreen({ navigation }) {
  const { getPublishedServices, currentUser } = useApp();
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState(null);

  const allServices = getPublishedServices();

  const filtered = useMemo(() => {
    return allServices.filter(s => {
      const matchSearch = s.title.toLowerCase().includes(search.toLowerCase()) ||
        s.category.toLowerCase().includes(search.toLowerCase());
      const matchCat = !selectedCat || s.category === selectedCat;
      return matchSearch && matchCat;
    });
  }, [allServices, search, selectedCat]);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, {currentUser?.name?.split(' ')[0]} 👋</Text>
            <Text style={styles.headerTitle}>Find Home Services</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('ProfileTab')}>
            <Avatar name={currentUser?.name} color={currentUser?.avatarColor} size={44} />
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.searchRow}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search services..."
            placeholderTextColor={COLORS.textMuted}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Text style={{ color: COLORS.textMuted, fontSize: 18 }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Categories */}
        <Text style={styles.sectionTitle}>Categories</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll} contentContainerStyle={{ paddingHorizontal: SPACING.md }}>
          <TouchableOpacity
            style={[styles.catChip, !selectedCat && styles.catChipActive]}
            onPress={() => setSelectedCat(null)}>
            <Text style={[styles.catChipText, !selectedCat && styles.catChipTextActive]}>All</Text>
          </TouchableOpacity>
          {CATEGORIES.map(cat => (
            <TouchableOpacity
              key={cat.id}
              style={[styles.catChip, selectedCat === cat.name && styles.catChipActive]}
              onPress={() => setSelectedCat(selectedCat === cat.name ? null : cat.name)}>
              <Text style={styles.catEmoji}>{cat.icon}</Text>
              <Text style={[styles.catChipText, selectedCat === cat.name && styles.catChipTextActive]}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Services */}
        <View style={styles.servicesHeader}>
          <Text style={styles.sectionTitle}>
            {selectedCat ? selectedCat : 'All Services'}
          </Text>
          <Text style={styles.countText}>{filtered.length} found</Text>
        </View>

        {filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🔭</Text>
            <Text style={styles.emptyText}>No services found</Text>
            <Text style={styles.emptySubText}>Try a different search or category</Text>
          </View>
        ) : (
          filtered.map(service => (
            <ServiceCard
              key={service.id}
              service={service}
              onPress={() => navigation.navigate('ServiceDetails', { serviceId: service.id })}
            />
          ))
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
  greeting: { fontSize: 13, color: COLORS.textSecondary },
  headerTitle: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary, marginTop: 2 },
  searchRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.darkCard, borderRadius: RADIUS.full,
    marginHorizontal: SPACING.lg, marginVertical: SPACING.md,
    paddingHorizontal: SPACING.md, borderWidth: 1, borderColor: COLORS.darkBorder,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, color: COLORS.textPrimary, fontSize: 15, paddingVertical: 12 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary, paddingHorizontal: SPACING.lg, marginBottom: 10 },
  catScroll: { marginBottom: SPACING.md },
  catChip: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.darkCard, borderRadius: RADIUS.full,
    paddingHorizontal: 14, paddingVertical: 8,
    marginRight: 8, borderWidth: 1, borderColor: COLORS.darkBorder,
  },
  catChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  catEmoji: { fontSize: 14, marginRight: 4 },
  catChipText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '600' },
  catChipTextActive: { color: '#fff' },
  servicesHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingRight: SPACING.lg },
  countText: { fontSize: 13, color: COLORS.textMuted },
  card: {
    backgroundColor: COLORS.darkCard, borderRadius: RADIUS.lg,
    marginHorizontal: SPACING.lg, marginBottom: SPACING.md,
    overflow: 'hidden', borderWidth: 1, borderColor: COLORS.darkBorder, ...SHADOW.card,
  },
  cardHero: {
    width: '100%', height: 140,
    justifyContent: 'center', alignItems: 'center',
    position: 'relative',
  },
  cardHeroIcon: { fontSize: 60 },
  heroBadge: {
    position: 'absolute', top: 10, left: 10,
    borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 3,
  },
  heroBadgeText: { fontSize: 11, fontWeight: '700', color: '#fff' },
  cardBody: { padding: SPACING.md },
  providerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 8 },
  providerName: { flex: 1, color: COLORS.textSecondary, fontSize: 13, fontWeight: '600' },
  ratingBadge: { backgroundColor: COLORS.darkBorder, borderRadius: RADIUS.sm, paddingHorizontal: 8, paddingVertical: 3 },
  ratingText: { color: COLORS.star, fontSize: 12, fontWeight: '700' },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 10, lineHeight: 22 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tagPill: { backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.sm, paddingHorizontal: 10, paddingVertical: 4 },
  tagText: { color: COLORS.primary, fontSize: 12, fontWeight: '700' },
  price: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  emptyState: { alignItems: 'center', paddingVertical: SPACING.xxl },
  emptyEmoji: { fontSize: 48, marginBottom: SPACING.md },
  emptyText: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary },
  emptySubText: { fontSize: 14, color: COLORS.textMuted, marginTop: 4 },
});
