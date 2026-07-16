import React, { useState, useMemo } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, TextInput, ScrollView, SafeAreaView, ImageBackground,
} from 'react-native';
import { dummyData } from '../data/dummyData';

const CATEGORIES = ['All', 'Cleaning', 'Plumbing', 'Electrical', 'Painting', 'Gardening', 'Assembly', 'HVAC', 'Pest Control'];

export default function HomeScreen({ navigation }) {
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');

  const filtered = useMemo(() => {
    return dummyData.filter(item => {
      const matchSearch = item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase());
      const matchCat = selectedCat === 'All' || item.category === selectedCat;
      return matchSearch && matchCat;
    });
  }, [search, selectedCat]);

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('Detail', { product: item })}
      activeOpacity={0.88}
    >
      {/* Image Hero */}
      <ImageBackground 
        source={{ uri: item.image }} 
        style={styles.cardHero}
        imageStyle={{ borderTopLeftRadius: 16, borderTopRightRadius: 16 }}
      >
        {/* Dark overlay for text readability */}
        <View style={styles.overlay}>
          <View style={[styles.categoryBadge, { backgroundColor: item.colorDark }]}>
            <Text style={styles.categoryBadgeText}>{item.category}</Text>
          </View>
        </View>
      </ImageBackground>

      <View style={styles.infoContainer}>
        <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
        <View style={styles.footer}>
          <Text style={styles.price}>₹{item.price.toFixed(0)}</Text>
          <View style={styles.bookBtn}>
            <Text style={styles.bookBtnText}>Book Now</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerGreeting}>Welcome back 👋</Text>
          <Text style={styles.headerTitle}>Home Services</Text>
        </View>
        <Text style={styles.headerIcon}>🏠</Text>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <Text style={styles.searchEmoji}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search services (e.g., plumbing, AC...)"
          placeholderTextColor="#868e96"
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Text style={{ color: '#adb5bd', fontSize: 18 }}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Category Chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll} contentContainerStyle={{ paddingHorizontal: 16 }}>
        {CATEGORIES.map(cat => (
          <TouchableOpacity
            key={cat}
            style={[styles.catChip, selectedCat === cat && styles.catChipActive]}
            onPress={() => setSelectedCat(cat)}>
            <Text style={[styles.catChipText, selectedCat === cat && styles.catChipTextActive]}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Results count */}
      <Text style={styles.resultsText}>{filtered.length} service{filtered.length !== 1 ? 's' : ''} available</Text>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🔭</Text>
            <Text style={styles.emptyText}>No services found</Text>
            <Text style={styles.emptySubText}>Try a different search or category</Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f1f3f5' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#4c6ef5', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20,
  },
  headerGreeting: { fontSize: 13, color: 'rgba(255,255,255,0.8)' },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff', marginTop: 2 },
  headerIcon: { fontSize: 36 },
  searchRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', margin: 16, marginTop: -14,
    borderRadius: 14, paddingHorizontal: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08, shadowRadius: 8, elevation: 4,
  },
  searchEmoji: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, paddingVertical: 14, fontSize: 14, color: '#212529' },
  catScroll: { marginBottom: 12 },
  catChip: {
    backgroundColor: '#fff', borderRadius: 20,
    paddingHorizontal: 16, paddingVertical: 7, marginRight: 8,
    borderWidth: 1.5, borderColor: '#dee2e6',
  },
  catChipActive: { backgroundColor: '#4c6ef5', borderColor: '#4c6ef5' },
  catChipText: { fontSize: 13, fontWeight: '600', color: '#495057' },
  catChipTextActive: { color: '#fff' },
  resultsText: { fontSize: 13, color: '#868e96', paddingHorizontal: 16, marginBottom: 4, fontWeight: '500' },
  list: { paddingHorizontal: 16, paddingBottom: 16 },
  card: {
    backgroundColor: '#fff', borderRadius: 16, marginBottom: 16,
    overflow: 'hidden', shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08,
    shadowRadius: 8, elevation: 3,
  },
  cardHero: {
    width: '100%', height: 160,
    justifyContent: 'flex-end',
    position: 'relative',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: 'rgba(0,0,0,0.35)', // solid transparent fallback
  },
  categoryBadge: {
    position: 'absolute', top: 12, left: 12,
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4,
  },
  categoryBadgeText: { fontSize: 11, fontWeight: '700', color: '#fff' },
  infoContainer: { padding: 16 },
  title: { fontSize: 16, fontWeight: '700', color: '#212529', marginBottom: 12, lineHeight: 22 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  price: { fontSize: 20, fontWeight: '800', color: '#2b8a3e' },
  bookBtn: { backgroundColor: '#4c6ef5', borderRadius: 10, paddingHorizontal: 18, paddingVertical: 9 },
  bookBtnText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 18, fontWeight: '700', color: '#343a40' },
  emptySubText: { fontSize: 14, color: '#868e96', marginTop: 4 },
});
