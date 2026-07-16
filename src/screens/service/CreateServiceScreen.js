import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TextInput, TouchableOpacity, Alert, Switch,
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { CATEGORIES } from '../../data/mockData';
import { COLORS, SPACING, RADIUS } from '../../components/theme';

export default function CreateServiceScreen({ navigation }) {
  const { publishService, currentUser } = useApp();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [deliveryDays, setDeliveryDays] = useState('');
  const [category, setCategory] = useState(null);
  const [tags, setTags] = useState('');
  const [published, setPublished] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleSubmit = () => {
    if (!title || !description || !price || !deliveryDays || !category) {
      Alert.alert('Incomplete', 'Please fill in all required fields and select a category.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const newService = publishService({
        title: title.trim(),
        description: description.trim(),
        price: parseFloat(price),
        deliveryDays: parseInt(deliveryDays),
        category,
        categoryIcon: CATEGORIES.find(c => c.name === category)?.icon || '📦',
        tags: tags.split(',').map(t => t.trim()).filter(Boolean),
        images: [`https://picsum.photos/seed/${Date.now()}/600/400`],
        status: published ? 'published' : 'draft',
      });
      setLoading(false);
      Alert.alert(
        published ? '🚀 Published!' : '📝 Saved as Draft',
        published ? 'Your service is now live on the marketplace.' : 'Your service has been saved as a draft.',
        [{ text: 'View Service', onPress: () => navigation.navigate('ServiceDetails', { serviceId: newService.id }) },
         { text: 'Dashboard', onPress: () => navigation.navigate('DashboardTab') }]
      );
    }, 800);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create Service</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.container}>
          {/* Category */}
          <Text style={styles.label}>Category *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: SPACING.md }}>
            {CATEGORIES.map(cat => (
              <TouchableOpacity
                key={cat.id}
                style={[styles.catChip, category === cat.name && styles.catChipActive]}
                onPress={() => setCategory(cat.name)}>
                <Text style={styles.catEmoji}>{cat.icon}</Text>
                <Text style={[styles.catText, category === cat.name && styles.catTextActive]}>{cat.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.label}>Title *</Text>
          <TextInput
            style={styles.input}
            placeholder="I will design a beautiful..."
            placeholderTextColor={COLORS.textMuted}
            value={title}
            onChangeText={setTitle}
            maxLength={80}
          />
          <Text style={styles.charCount}>{title.length}/80</Text>

          <Text style={styles.label}>Description *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Describe your service in detail..."
            placeholderTextColor={COLORS.textMuted}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
          />

          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: SPACING.sm }}>
              <Text style={styles.label}>Price (USD) *</Text>
              <TextInput
                style={styles.input}
                placeholder="99"
                placeholderTextColor={COLORS.textMuted}
                value={price}
                onChangeText={setPrice}
                keyboardType="numeric"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Delivery (days) *</Text>
              <TextInput
                style={styles.input}
                placeholder="7"
                placeholderTextColor={COLORS.textMuted}
                value={deliveryDays}
                onChangeText={setDeliveryDays}
                keyboardType="numeric"
              />
            </View>
          </View>

          <Text style={styles.label}>Tags (comma separated)</Text>
          <TextInput
            style={styles.input}
            placeholder="React, Design, Mobile"
            placeholderTextColor={COLORS.textMuted}
            value={tags}
            onChangeText={setTags}
          />

          {/* Publish Toggle */}
          <View style={styles.toggleRow}>
            <View>
              <Text style={styles.toggleLabel}>Publish immediately</Text>
              <Text style={styles.toggleSubLabel}>Turn off to save as draft</Text>
            </View>
            <Switch
              value={published}
              onValueChange={setPublished}
              trackColor={{ false: COLORS.darkBorder, true: COLORS.primary }}
              thumbColor={published ? '#fff' : COLORS.textMuted}
            />
          </View>

          <TouchableOpacity style={styles.btn} onPress={handleSubmit} disabled={loading}>
            <Text style={styles.btnText}>
              {loading ? 'Saving…' : published ? '🚀 Publish Service' : '📝 Save Draft'}
            </Text>
          </TouchableOpacity>

          <View style={{ height: SPACING.xl }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.dark },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: SPACING.md, borderBottomWidth: 1, borderColor: COLORS.darkBorder,
  },
  backBtn: { padding: SPACING.sm },
  backText: { fontSize: 22, color: COLORS.primary },
  headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  container: { padding: SPACING.lg },
  label: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '600', marginBottom: 6, marginTop: 4 },
  input: {
    backgroundColor: COLORS.darkCard, borderRadius: RADIUS.md, padding: SPACING.md,
    color: COLORS.textPrimary, fontSize: 15, borderWidth: 1, borderColor: COLORS.darkBorder,
    marginBottom: 4,
  },
  textArea: { height: 120, paddingTop: SPACING.md },
  charCount: { fontSize: 11, color: COLORS.textMuted, textAlign: 'right', marginBottom: SPACING.sm },
  row: { flexDirection: 'row' },
  catChip: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.darkCard, borderRadius: RADIUS.full,
    paddingHorizontal: 14, paddingVertical: 8, marginRight: 8,
    borderWidth: 1, borderColor: COLORS.darkBorder,
  },
  catChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  catEmoji: { fontSize: 14, marginRight: 4 },
  catText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '600' },
  catTextActive: { color: '#fff' },
  toggleRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: COLORS.darkCard, borderRadius: RADIUS.md, padding: SPACING.md,
    borderWidth: 1, borderColor: COLORS.darkBorder, marginVertical: SPACING.md,
  },
  toggleLabel: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  toggleSubLabel: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  btn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md, padding: SPACING.md + 2,
    alignItems: 'center', marginTop: SPACING.sm,
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4, shadowRadius: 12, elevation: 8,
  },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
