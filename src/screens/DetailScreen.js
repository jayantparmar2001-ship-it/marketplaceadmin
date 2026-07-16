import React, { useContext } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, SafeAreaView, Alert, ImageBackground,
} from 'react-native';
import { CartContext } from '../context/CartContext';

const CATEGORY_INCLUDES = {
  Cleaning: ['Free home inspection', 'Eco-friendly products included', 'Trained & verified cleaners', '30-day satisfaction guarantee'],
  Plumbing: ['Free pipe inspection', 'All tools & parts provided', 'Licensed plumber', '90-day work guarantee'],
  Electrical: ['Free safety assessment', 'All wiring & fittings included', 'Certified electrician', 'Meets IS safety standards'],
  Painting: ['Premium paint included', 'Wall prep & crack filling', 'Experienced painters', 'Clean worksite guaranteed'],
  HVAC: ['Full system inspection', 'Filter & coil cleaning', 'Refrigerant top-up included', 'Same-day service available'],
  Assembly: ['All tools provided', 'Any flat-pack brand supported', 'Tidy assembly, zero mess', 'Free re-assembly if needed'],
  Gardening: ['Tools & equipment included', 'Lawn mowing & edging', 'Weeding & fertilizing', 'Weekly plans available'],
  'Pest Control': ['Family & pet-safe products', 'Full home treatment', 'Certified pest specialist', '30-day re-treatment guarantee'],
};

const DEFAULT_INCLUDES = [
  'Free inspection and quote',
  'Experienced & verified professional',
  'All tools and materials provided',
  '30-day service guarantee',
];

export default function DetailScreen({ route, navigation }) {
  const { product } = route.params;
  const { addToCart } = useContext(CartContext);

  const includes = CATEGORY_INCLUDES[product.category] || DEFAULT_INCLUDES;

  const handleBook = () => {
    addToCart(product);
    Alert.alert(
      '✅ Service Booked!',
      `"${product.title}" has been added to your cart.`,
      [
        { text: 'Continue Browsing', style: 'cancel' },
        { text: 'View Cart', onPress: () => navigation.navigate('Cart') },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Image Hero */}
        <ImageBackground source={{ uri: product.image }} style={styles.hero}>
          <View style={styles.heroOverlay}>
            <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
              <Text style={styles.backText}>←</Text>
            </TouchableOpacity>
            <View style={[styles.heroBadge, { backgroundColor: product.colorDark }]}>
              <Text style={styles.heroBadgeText}>{product.category}</Text>
            </View>
          </View>
        </ImageBackground>

        <View style={styles.body}>
          {/* Title */}
          <Text style={styles.title}>{product.title}</Text>

          {/* Price & Rating Row */}
          <View style={styles.priceRow}>
            <Text style={styles.price}>₹{product.price.toFixed(0)}</Text>
            <View style={styles.ratingBox}>
              <Text style={styles.ratingStar}>⭐</Text>
              <Text style={styles.ratingText}>4.9 (120+ reviews)</Text>
            </View>
          </View>

          {/* Info Pills */}
          <View style={styles.pillsRow}>
            <View style={styles.pill}>
              <Text style={styles.pillIcon}>📍</Text>
              <Text style={styles.pillText}>At your doorstep</Text>
            </View>
            <View style={styles.pill}>
              <Text style={styles.pillIcon}>🕐</Text>
              <Text style={styles.pillText}>Same-day available</Text>
            </View>
            <View style={styles.pill}>
              <Text style={styles.pillIcon}>🛡️</Text>
              <Text style={styles.pillText}>Guaranteed</Text>
            </View>
          </View>

          {/* Description */}
          <Text style={styles.sectionHeader}>About this service</Text>
          <Text style={styles.description}>{product.description}</Text>

          {/* What's included */}
          <Text style={styles.sectionHeader}>What's included</Text>
          {includes.map((item, i) => (
            <View key={i} style={styles.includeRow}>
              <Text style={styles.checkMark}>✅</Text>
              <Text style={styles.includeText}>{item}</Text>
            </View>
          ))}

          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      {/* Sticky Book Button */}
      <View style={styles.stickyFooter}>
        <View>
          <Text style={styles.footerLabel}>Starting from</Text>
          <Text style={styles.footerPrice}>₹{product.price.toFixed(0)}</Text>
        </View>
        <TouchableOpacity style={styles.bookButton} onPress={handleBook}>
          <Text style={styles.bookButtonText}>Book Service</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  hero: {
    width: '100%', height: 260,
  },
  heroOverlay: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  backBtn: {
    backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 20,
    width: 40, height: 40, justifyContent: 'center', alignItems: 'center',
    marginTop: 8,
  },
  backText: { fontSize: 20, color: '#fff', fontWeight: '700', lineHeight: 24 },
  heroBadge: {
    alignSelf: 'flex-start',
    borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6,
  },
  heroBadgeText: { fontSize: 12, fontWeight: '700', color: '#fff' },
  body: { padding: 24 },
  title: { fontSize: 22, fontWeight: '800', color: '#212529', marginBottom: 14, lineHeight: 30 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  price: { fontSize: 26, fontWeight: '800', color: '#2b8a3e' },
  ratingBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff9db', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5,
  },
  ratingStar: { fontSize: 14, marginRight: 4 },
  ratingText: { fontSize: 13, fontWeight: '600', color: '#e67700' },
  pillsRow: { flexDirection: 'row', gap: 8, marginBottom: 20, flexWrap: 'wrap' },
  pill: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#f1f3f5', borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 6,
  },
  pillIcon: { fontSize: 12, marginRight: 4 },
  pillText: { fontSize: 12, fontWeight: '600', color: '#495057' },
  sectionHeader: { fontSize: 17, fontWeight: '700', color: '#212529', marginBottom: 8, marginTop: 4 },
  description: { fontSize: 15, color: '#495057', lineHeight: 24, marginBottom: 20 },
  includeRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  checkMark: { fontSize: 16, marginRight: 10 },
  includeText: { fontSize: 14, color: '#495057', fontWeight: '500', flex: 1 },
  stickyFooter: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#e9ecef',
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 24, paddingVertical: 16, paddingBottom: 24,
    shadowColor: '#000', shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 12,
  },
  footerLabel: { fontSize: 12, color: '#868e96' },
  footerPrice: { fontSize: 22, fontWeight: '800', color: '#212529' },
  bookButton: {
    backgroundColor: '#4c6ef5', paddingVertical: 14, paddingHorizontal: 36,
    borderRadius: 14,
    shadowColor: '#4c6ef5', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35, shadowRadius: 12, elevation: 8,
  },
  bookButtonText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
