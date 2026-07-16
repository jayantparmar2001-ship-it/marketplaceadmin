import React, { useContext } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  SafeAreaView,
} from 'react-native';
import { CartContext } from '../context/CartContext';

export default function CartScreen() {
  const { cart, removeFromCart, getTotalPrice } = useContext(CartContext);

  const renderItem = ({ item }) => (
    <View style={styles.cartItem}>
      {/* Emoji icon instead of image */}
      <View style={[styles.iconBox, { backgroundColor: item.color || '#4c6ef5' }]}>
        <Text style={styles.iconBoxText}>{item.icon || '🏠'}</Text>
      </View>

      <View style={styles.itemDetails}>
        <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.category}>{item.category}</Text>
        <Text style={styles.price}>₹{item.price.toFixed(0)} × {item.quantity}</Text>
      </View>

      <TouchableOpacity onPress={() => removeFromCart(item.id)} style={styles.removeButton}>
        <Text style={styles.removeText}>✕</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Your Cart 🛒</Text>
        {cart.length > 0 && (
          <Text style={styles.headerCount}>{cart.reduce((a, i) => a + i.quantity, 0)} item{cart.reduce((a, i) => a + i.quantity, 0) !== 1 ? 's' : ''}</Text>
        )}
      </View>

      {cart.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>🛒</Text>
          <Text style={styles.emptyText}>Your cart is empty</Text>
          <Text style={styles.emptySubText}>Add a service to get started</Text>
        </View>
      ) : (
        <>
          <FlatList
            data={cart}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
          />
          <View style={styles.footer}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalText}>₹{getTotalPrice().toFixed(0)}</Text>
            </View>
            <TouchableOpacity style={styles.checkoutButton}>
              <Text style={styles.checkoutText}>Confirm Booking</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f1f3f5' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#4c6ef5', paddingHorizontal: 20, paddingVertical: 16,
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#fff' },
  headerCount: { fontSize: 13, color: 'rgba(255,255,255,0.8)', fontWeight: '600' },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyEmoji: { fontSize: 56, marginBottom: 12 },
  emptyText: { fontSize: 18, fontWeight: '700', color: '#343a40' },
  emptySubText: { fontSize: 14, color: '#868e96', marginTop: 4 },
  list: { padding: 16, paddingBottom: 0 },
  cartItem: {
    flexDirection: 'row', backgroundColor: '#fff',
    padding: 14, borderRadius: 14, marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07, shadowRadius: 6, elevation: 2,
  },
  iconBox: {
    width: 56, height: 56, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
    marginRight: 12, flexShrink: 0,
  },
  iconBoxText: { fontSize: 26 },
  itemDetails: { flex: 1 },
  title: { fontSize: 14, fontWeight: '700', color: '#212529', marginBottom: 2, lineHeight: 20 },
  category: { fontSize: 12, color: '#4c6ef5', fontWeight: '600', marginBottom: 4 },
  price: { fontSize: 14, color: '#2b8a3e', fontWeight: '700' },
  removeButton: { padding: 8 },
  removeText: { color: '#adb5bd', fontWeight: '700', fontSize: 16 },
  footer: {
    backgroundColor: '#fff', padding: 20,
    borderTopWidth: 1, borderTopColor: '#e9ecef',
    shadowColor: '#000', shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05, shadowRadius: 8, elevation: 8,
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  totalLabel: { fontSize: 16, color: '#868e96', fontWeight: '600' },
  totalText: { fontSize: 26, fontWeight: '800', color: '#212529' },
  checkoutButton: {
    backgroundColor: '#4c6ef5', paddingVertical: 16,
    borderRadius: 14, alignItems: 'center',
    shadowColor: '#4c6ef5', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35, shadowRadius: 12, elevation: 8,
  },
  checkoutText: { color: '#fff', fontSize: 17, fontWeight: '800' },
});
