import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, Image, Modal,
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { COLORS, SPACING, RADIUS, SHADOW } from '../../components/theme';
import { BASE_URL } from '../../config/env';
import { ServiceOptionsSkeleton } from '../../components/Skeleton';

export default function ServiceOptionsScreen({ route, navigation }) {
  const { categoryId } = route.params;
  const { categories } = useApp();
  
  const [category, setCategory] = useState(() => categories.find(c => 
    String(c.id) === String(categoryId) || 
    (c.slug && c.slug.toLowerCase() === String(categoryId).toLowerCase()) ||
    (c.name && c.name.toLowerCase() === String(categoryId).toLowerCase())
  ));
  
  const [loading, setLoading] = useState(!category);
  const [selectedService, setSelectedService] = useState(null);
  
  const [galleryVisible, setGalleryVisible] = useState(false);
  const [galleryImages, setGalleryImages] = useState([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const openGallery = (images, index) => {
    setGalleryImages(images);
    setActiveImageIndex(index);
    setGalleryVisible(true);
  };

  React.useEffect(() => {
    const fetchDetailedCategory = async () => {
      try {
        const response = await fetch(`${BASE_URL}/api/categories/id/${categoryId}`);
        if (response.ok) {
          const data = await response.json();
          setCategory(data);
        }
      } catch (error) {
        console.error('Failed to fetch category details:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDetailedCategory();
  }, [categoryId]);

  if (loading) {
    return <ServiceOptionsSkeleton />;
  }

  if (!category) return null;

  const handleSelect = (service) => {
    setSelectedService(service);
    navigation.navigate('BookingFlow', { category, service });
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={[styles.headerIcon, { backgroundColor: category.colorLight, overflow: 'hidden' }]}>
          {category.imageUrl ? (
            <Image source={{ uri: category.imageUrl }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
          ) : (
            <Text style={{ fontSize: 24 }}>{category.icon}</Text>
          )}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>{category.name}</Text>
          <Text style={styles.headerSub}>{category.description}</Text>
        </View>
      </View>

      {/* ETA bar */}
      <View style={styles.etaBar}>
        <Text style={styles.etaText}>⚡ Pros available · Avg arrival {category.eta}</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        <Text style={styles.sectionLabel}>Choose a service</Text>

        {category.services.map(service => (
          <TouchableOpacity
            key={service.id}
            style={[styles.serviceCard, selectedService?.id === service.id && styles.serviceCardSelected]}
            onPress={() => handleSelect(service)}
            activeOpacity={0.85}
          >
            <View style={styles.serviceLeft}>
              <Text style={styles.serviceName}>{service.name}</Text>
              <Text style={styles.serviceDesc}>{service.desc}</Text>
              {service.duration && (
                <View style={styles.durationRow}>
                  {service.duration.map(d => (
                    <View key={d} style={styles.durationPill}>
                      <Text style={styles.durationText}>{d}h</Text>
                    </View>
                  ))}
                </View>
              )}
              {service.images && service.images.length > 0 && (
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                  {service.images.slice(0, 3).map((img, idx) => {
                    const isLast = idx === 2 && service.images.length > 3;
                    return (
                      <TouchableOpacity
                        key={idx}
                        activeOpacity={0.8}
                        onPress={() => openGallery(service.images, idx)}
                        style={{ width: 60, height: 60, borderRadius: 8, overflow: 'hidden', position: 'relative' }}
                      >
                        <Image source={{ uri: img }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                        {isLast && (
                          <View style={{
                            ...StyleSheet.absoluteFillObject,
                            backgroundColor: 'rgba(0,0,0,0.55)',
                            justifyContent: 'center',
                            alignItems: 'center'
                          }}>
                            <Text style={{ color: '#fff', fontSize: 14, fontWeight: '800' }}>
                              +{service.images.length - 2}
                            </Text>
                          </View>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View>
            <View style={styles.serviceRight}>
              <Text style={styles.servicePrice}>₹{service.price}</Text>
              <Text style={styles.serviceUnit}>/{service.unit}</Text>
              <View style={[styles.bookBtn, { backgroundColor: category.color }]}>
                <Text style={styles.bookBtnText}>Book</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}

        {/* Why trust us */}
        <View style={styles.trustBox}>
          <Text style={styles.trustTitle}>Why choose us?</Text>
          {[
            ['🛡️', 'Background verified professionals'],
            ['📋', 'Fully trained & certified'],
            ['💰', 'Price match guarantee'],
            ['🔄', 'Free reschedule up to 30 min before'],
          ].map(([icon, text]) => (
            <View key={text} style={styles.trustRow}>
              <Text style={styles.trustIcon}>{icon}</Text>
              <Text style={styles.trustText}>{text}</Text>
            </View>
          ))}
        </View>

        <View style={{ height: SPACING.xl }} />
      </ScrollView>

      <Modal
        visible={galleryVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setGalleryVisible(false)}
      >
        <View style={styles.modalContainer}>
          {/* Close button */}
          <TouchableOpacity style={styles.closeBtn} onPress={() => setGalleryVisible(false)}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>

          {/* Main active image */}
          {galleryImages.length > 0 && (
            <View style={styles.activeImageWrapper}>
              <Image
                source={{ uri: galleryImages[activeImageIndex] }}
                style={styles.fullImage}
                resizeMode="contain"
              />

              {/* Prev / Next controls */}
              {galleryImages.length > 1 && (
                <>
                  <TouchableOpacity
                    style={[styles.navBtn, styles.prevBtn]}
                    onPress={() => setActiveImageIndex(prev => (prev - 1 + galleryImages.length) % galleryImages.length)}
                  >
                    <Text style={styles.navText}>‹</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.navBtn, styles.nextBtn]}
                    onPress={() => setActiveImageIndex(prev => (prev + 1) % galleryImages.length)}
                  >
                    <Text style={styles.navText}>›</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          )}

          {/* Pagination Counter */}
          {galleryImages.length > 0 && (
            <Text style={styles.counterText}>
              {activeImageIndex + 1} of {galleryImages.length}
            </Text>
          )}

          {/* Thumbnails row inside modal */}
          {galleryImages.length > 1 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.modalThumbScroll}
              contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}
            >
              {galleryImages.map((img, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => setActiveImageIndex(idx)}
                  style={[
                    styles.modalThumb,
                    activeImageIndex === idx && styles.modalThumbActive
                  ]}
                >
                  <Image source={{ uri: img }} style={{ width: '100%', height: '100%', borderRadius: 6 }} resizeMode="cover" />
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: SPACING.md, borderBottomWidth: 1, borderColor: COLORS.border,
  },
  backBtn: { padding: 4 },
  backIcon: { fontSize: 22, color: COLORS.textPrimary, fontWeight: '700' },
  headerIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  headerSub: { fontSize: 12, color: COLORS.textSecondary },
  etaBar: {
    backgroundColor: COLORS.accentLight, paddingHorizontal: SPACING.lg,
    paddingVertical: 8, borderBottomWidth: 1, borderColor: COLORS.accent + '30',
  },
  etaText: { fontSize: 13, fontWeight: '700', color: COLORS.accent },
  list: { padding: SPACING.md },
  sectionLabel: { fontSize: 13, fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: SPACING.sm },
  serviceCard: {
    flexDirection: 'row', backgroundColor: COLORS.bg, borderRadius: RADIUS.lg,
    padding: SPACING.md, marginBottom: SPACING.sm, borderWidth: 1.5, borderColor: COLORS.border,
    ...SHADOW.sm,
  },
  serviceCardSelected: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  serviceLeft: { flex: 1, paddingRight: SPACING.sm },
  serviceName: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 4 },
  serviceDesc: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 18, marginBottom: 8 },
  durationRow: { flexDirection: 'row', gap: 6 },
  durationPill: {
    backgroundColor: COLORS.bgSoft, borderRadius: RADIUS.full,
    paddingHorizontal: 10, paddingVertical: 3, borderWidth: 1, borderColor: COLORS.border,
  },
  durationText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  serviceRight: { alignItems: 'flex-end', justifyContent: 'space-between' },
  servicePrice: { fontSize: 20, fontWeight: '900', color: COLORS.textPrimary },
  serviceUnit: { fontSize: 12, color: COLORS.textMuted, marginTop: -4, marginBottom: 8 },
  bookBtn: { borderRadius: RADIUS.md, paddingHorizontal: 16, paddingVertical: 8 },
  bookBtnText: { color: '#fff', fontSize: 13, fontWeight: '800' },
  trustBox: {
    backgroundColor: COLORS.bgSoft, borderRadius: RADIUS.lg,
    padding: SPACING.md, marginTop: SPACING.md, borderWidth: 1, borderColor: COLORS.border,
  },
  trustTitle: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 10 },
  trustRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  trustIcon: { fontSize: 16 },
  trustText: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
  modalContainer: {
    flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.95)',
    justifyContent: 'center', alignItems: 'center',
  },
  closeBtn: {
    position: 'absolute', top: 40, right: 20, zIndex: 10,
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center', alignItems: 'center',
  },
  closeText: { color: '#fff', fontSize: 20, fontWeight: '700' },
  activeImageWrapper: {
    width: '100%', height: '65%',
    justifyContent: 'center', alignItems: 'center',
    position: 'relative',
  },
  fullImage: { width: '90%', height: '100%' },
  navBtn: {
    position: 'absolute', top: '45%', width: 50, height: 50,
    borderRadius: 25, backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center', alignItems: 'center', zIndex: 5,
  },
  prevBtn: { left: 16 },
  nextBtn: { right: 16 },
  navText: { color: '#fff', fontSize: 32, fontWeight: '300' },
  counterText: { color: '#fff', fontSize: 14, fontWeight: '600', marginVertical: 16 },
  modalThumbScroll: { maxHeight: 80, marginTop: 10, width: '100%' },
  modalThumb: {
    width: 60, height: 60, borderRadius: 8, borderWidth: 2, borderColor: 'transparent',
    overflow: 'hidden', opacity: 0.6,
  },
  modalThumbActive: { borderColor: COLORS.primary, opacity: 1 },
});
