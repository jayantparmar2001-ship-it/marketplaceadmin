import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity,
  Animated, ScrollView
} from 'react-native';
import { COLORS, SPACING, RADIUS } from '../../components/theme';

const FEATURES = [
  {
    id: '1',
    emoji: '⭐',
    emojiColor: '#F59F00',
    title: 'Top Rated Experts',
    subtitle: 'Highest quality professionals dedicated to your satisfaction.',
  },
  {
    id: '2',
    emoji: '🛡️',
    emojiColor: '#1DB954',
    title: 'Thorough Background Check',
    subtitle: 'Every expert is strictly vetted for your complete safety and peace of mind.',
  },
  {
    id: '3',
    emoji: '🎓',
    emojiColor: '#6C63FF',
    title: '2-Day Professional Training',
    subtitle: 'Rigorous skill certification to guarantee top-tier service delivery.',
  },
];

export default function OnboardingScreen({ onDone }) {
  const [showSplash, setShowSplash] = useState(true);

  // Splash Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    if (showSplash) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 4,
          tension: 40,
          useNativeDriver: true,
        })
      ]).start();

      const timer = setTimeout(() => {
        // Fade out splash
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }).start(() => {
          setShowSplash(false);
        });
      }, 2500);

      return () => clearTimeout(timer);
    }
  }, [showSplash]);

  if (showSplash) {
    return (
      <View style={styles.splashContainer}>
        <Animated.View style={{ opacity: fadeAnim, transform: [{ scale: scaleAnim }], alignItems: 'center' }}>
          <Text style={styles.splashEmoji}>🏠</Text>
          <Text style={styles.splashTitle}>GharSeva</Text>
          <Text style={styles.splashTagline}>Instant Home Services</Text>
        </Animated.View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={{ backgroundColor: COLORS.primaryLight, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, marginBottom: 12 }}>
            <Text style={{ color: COLORS.primary, fontWeight: '700', fontSize: 12 }}>❤️ Trusted by 12L+ families</Text>
          </View>
          <Text style={styles.headerTitle}>Instant Home Services in Minutes</Text>
          <Text style={styles.headerSub}>Book trained & verified GharSeva Experts for cleaning, dishwashing, laundry & more - instantly, whenever you need.</Text>
        </View>

        <View style={styles.featuresList}>
          {FEATURES.map(item => (
            <View key={item.id} style={styles.featureRow}>
              <View style={[styles.iconWrap, { backgroundColor: item.emojiColor + '20' }]}>
                <Text style={styles.emoji}>{item.emoji}</Text>
              </View>
              <View style={styles.featureTextWrap}>
                <Text style={styles.featureTitle}>{item.title}</Text>
                <Text style={styles.featureSub}>{item.subtitle}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* CTA */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.btn} onPress={onDone}>
          <Text style={styles.btnText}>Get Started</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1, backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center',
  },
  splashEmoji: { fontSize: 80, marginBottom: SPACING.md },
  splashTitle: { fontSize: 36, fontWeight: '900', color: '#fff', letterSpacing: 1 },
  splashTagline: { fontSize: 16, color: '#E3F2FD', fontWeight: '600', marginTop: SPACING.sm },
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xl, paddingTop: SPACING.xxl },
  header: { alignItems: 'center', marginBottom: SPACING.xl },
  headerEmoji: { fontSize: 48, marginBottom: SPACING.sm },
  headerTitle: { fontSize: 28, fontWeight: '800', color: COLORS.textPrimary, textAlign: 'center', marginBottom: 8 },
  headerSub: { fontSize: 16, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 24, paddingHorizontal: 20 },
  featuresList: { gap: SPACING.lg },
  featureRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.bgSoft, padding: SPACING.md, borderRadius: RADIUS.lg },
  iconWrap: { width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center', marginRight: SPACING.md },
  emoji: { fontSize: 26 },
  featureTextWrap: { flex: 1 },
  featureTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 4 },
  featureSub: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 18 },
  footer: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xl, paddingTop: SPACING.md, backgroundColor: COLORS.bg },
  btn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.lg,
    padding: SPACING.md + 2, alignItems: 'center',
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3, shadowRadius: 12, elevation: 8,
  },
  btnText: { color: '#fff', fontSize: 17, fontWeight: '800' },
});
