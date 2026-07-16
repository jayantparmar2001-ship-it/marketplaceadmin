import React, { useState, useEffect } from 'react';
import { View, StyleSheet, SafeAreaView, ActivityIndicator, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import TrackingMap from './components/TrackingMap';
import BookingBottomSheet from './components/BookingBottomSheet';
import webSocketService from '../../services/WebSocketService';
import { useApp } from '../../context/AppContext';
import { COLORS, RADIUS, SPACING } from '../../components/theme';

export default function TrackingScreen({ route, navigation }) {
  const { bookingId } = route.params;
  const { bookings, cancelBooking } = useApp();
  const [booking, setBooking] = useState(null);
  const [proLocation, setProLocation] = useState(null);
  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const [distance, setDistance] = useState(null);
  const [eta, setEta] = useState(null);

  useEffect(() => {
    const currentBooking = bookings.find(b => b.id === bookingId);
    if (currentBooking) {
      setBooking(currentBooking);
    }
  }, [bookings, bookingId]);

  useEffect(() => {
    if (!booking) return;

    let subscription;

    webSocketService.connect(() => {
      console.log("Customer connected to STOMP for tracking");
      subscription = webSocketService.subscribeToLocation(booking.id, (locationData) => {
        setProLocation({
          latitude: locationData.latitude,
          longitude: locationData.longitude,
          heading: locationData.heading,
        });

        // Simple straight-line polyline to the destination (customer address)
        if (booking.latitude && booking.longitude) {
          setRouteCoordinates([
            { latitude: locationData.latitude, longitude: locationData.longitude },
            { latitude: booking.latitude, longitude: booking.longitude }
          ]);

          // Simple distance calculation (Haversine formula in JS)
          const R = 6371; // km
          const dLat = (booking.latitude - locationData.latitude) * Math.PI / 180;
          const dLon = (booking.longitude - locationData.longitude) * Math.PI / 180;
          const a = 
            Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(locationData.latitude * Math.PI / 180) * Math.cos(booking.latitude * Math.PI / 180) * 
            Math.sin(dLon/2) * Math.sin(dLon/2);
          const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
          const dist = (R * c).toFixed(1);
          setDistance(dist);

          // Assume 30 km/h average speed in city
          const timeMins = Math.round((dist / 30) * 60);
          setEta(timeMins < 1 ? 1 : timeMins);
        }
      });
    });

    return () => {
      if (subscription) subscription.unsubscribe();
      webSocketService.disconnect();
    };
  }, [booking]);

  if (!booking) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
      </TouchableOpacity>

      <TrackingMap
        professionalLocation={proLocation}
        destinationLocation={{ latitude: booking.latitude || 22.7196, longitude: booking.longitude || 75.8577 }}
        routeCoordinates={routeCoordinates}
      />

      <BookingBottomSheet
        booking={booking}
        eta={eta}
        distance={distance}
        onCall={() => alert("Calling Professional...")}
        onChat={() => navigation.navigate('Chat', { proId: booking.pro.id, proName: booking.pro.name })}
        onCancel={() => {
          cancelBooking(booking.id);
          navigation.goBack();
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backBtn: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: RADIUS.full,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3.84,
    elevation: 5,
  },
});
