import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, TextInput, Alert, ActivityIndicator,
  Image, Platform, Switch
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { ADMIN_COLORS, SPACING, RADIUS } from '../../components/theme';
import { API_BASE_URL } from '../../config/env';

export default function CreateServiceScreen({ route, navigation }) {
  const { categories, fetchCategories } = useApp();
  const editTarget = route.params?.service;
  const isEdit = !!editTarget;
  const [loading, setLoading] = useState(false);
  
  // Pick the first category by default if available (or category of service being edited)
  const initialCatId = editTarget
    ? categories.find(c => c.services?.some(s => s.id === editTarget.id))?.id
    : (categories[0]?.id || null);
  const [selectedCatId, setSelectedCatId] = useState(initialCatId);
  const [selectedImages, setSelectedImages] = useState(editTarget?.images || []);

  const pickMultipleImages = () => {
    if (Platform.OS === 'web') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.multiple = true;
      input.onchange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 0) {
          setSelectedImages(files);
        }
      };
      input.click();
    } else {
      Alert.alert('Warning', 'Multiple image upload is only supported on Web version.');
    }
  };

  const pickAndAppendImages = () => {
    if (Platform.OS === 'web') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.multiple = true;
      input.onchange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 0) {
          setSelectedImages(prev => [...prev, ...files]);
        }
      };
      input.click();
    } else {
      Alert.alert('Warning', 'Multiple image upload is only supported on Web version.');
    }
  };

  const removeImage = (index) => {
    setSelectedImages(prev => prev.filter((_, idx) => idx !== index));
  };

  const getPreviewUrl = (item) => {
    if (!item) return null;
    if (typeof item === 'string') {
      return item; // Cloudinary image URL
    }
    return URL.createObjectURL(item); // File object preview URL
  };

  const [formData, setFormData] = useState({
    name: editTarget?.name || '',
    slug: editTarget?.slug || '',
    desc: editTarget?.desc || '',
    price: editTarget?.price ? String(editTarget.price) : '0',
    unit: editTarget?.unit || 'job',
    active: editTarget?.active ?? true,
  });

  const updateForm = (key, value) => setFormData(prev => ({ ...prev, [key]: value }));

  const showMsg = (title, message) => {
    if (Platform.OS === 'web') {
      window.alert(`${title}: ${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const handleSubmit = async () => {
    if (!selectedCatId) {
      showMsg('Error', 'Please select a Category');
      return;
    }
    if (!formData.name || !formData.slug) {
      showMsg('Error', 'Name and Slug are required');
      return;
    }

    setLoading(true);
    try {
      const data = new FormData();
      data.append('name', formData.name);
      data.append('slug', formData.slug);
      data.append('desc', formData.desc);
      data.append('price', String(parseInt(formData.price) || 0));
      data.append('unit', formData.unit);
      data.append('active', String(formData.active));

      // Distinguish between new files and existing URLs
      selectedImages.forEach((item) => {
        if (typeof item === 'string') {
          data.append('existingImages', item);
        } else {
          data.append('images', item);
        }
      });

      const url = isEdit 
        ? `${API_BASE_URL}/services/${editTarget.id}` 
        : `${API_BASE_URL}/services/category/${selectedCatId}`;

      const response = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        body: data
      });

      if (!response.ok) throw new Error(isEdit ? 'Failed to update service' : 'Failed to create service');

      await fetchCategories(); // Refresh global state
      navigation.navigate('AdminDashboard', { toastMessage: isEdit ? 'Service updated successfully!' : 'Service created successfully!' });
    } catch (error) {
      console.error(error);
      showMsg('Error', isEdit ? 'Could not update service' : 'Could not create service');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.navigate('AdminDashboard')} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isEdit ? 'Edit Service' : 'Create Service'}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        
        {/* Category Selector (Pills) */}
        {!isEdit && (
          <View style={styles.formGroup}>
            <Text style={styles.label}>Select Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexDirection: 'row', paddingVertical: 4 }}>
              {categories.map((c) => {
                const isSelected = selectedCatId === c.id;
                return (
                  <TouchableOpacity
                    key={c.id}
                    style={[styles.catPill, isSelected && styles.catPillSelected]}
                    onPress={() => setSelectedCatId(c.id)}
                  >
                    <Text style={[styles.catPillText, isSelected && styles.catPillTextSelected]}>
                      {c.icon} {c.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        <View style={styles.formGroup}>
          <Text style={styles.label}>Service Name</Text>
          <TextInput style={styles.input} value={formData.name} onChangeText={t => updateForm('name', t)} placeholder="e.g. Deep Cleaning" placeholderTextColor={ADMIN_COLORS.textMuted} />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Slug (Unique ID)</Text>
          <TextInput style={styles.input} value={formData.slug} onChangeText={t => updateForm('slug', t)} placeholder="e.g. deep-cleaning" placeholderTextColor={ADMIN_COLORS.textMuted} autoCapitalize="none" />
        </View>

        {/* Multi-image preview and upload */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Service Gallery Images</Text>
          {selectedImages.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 6, marginBottom: 8 }}>
              {selectedImages.map((img, idx) => (
                <View key={idx} style={{ position: 'relative', width: 80, height: 80, borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: ADMIN_COLORS.border }}>
                  <Image source={{ uri: getPreviewUrl(img) }} style={{ width: '100%', height: '100%' }} />
                  <TouchableOpacity
                    onPress={() => removeImage(idx)}
                    style={{ position: 'absolute', top: 4, right: 4, backgroundColor: 'rgba(0,0,0,0.6)', width: 20, height: 20, borderRadius: 10, justifyContent: 'center', alignItems: 'center' }}
                  >
                    <Text style={{ color: '#fff', fontSize: 10, fontWeight: 'bold' }}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
              <TouchableOpacity
                onPress={pickAndAppendImages}
                style={{ width: 80, height: 80, borderRadius: 8, borderStyle: 'dashed', borderWidth: 2, borderColor: ADMIN_COLORS.border, justifyContent: 'center', alignItems: 'center', backgroundColor: ADMIN_COLORS.bgSoft }}
              >
                <Text style={{ fontSize: 24, color: ADMIN_COLORS.textSecondary, fontWeight: '300' }}>+</Text>
              </TouchableOpacity>
            </ScrollView>
          ) : null}
          
          <TouchableOpacity
            style={styles.uploadBtn}
            onPress={selectedImages.length > 0 ? () => setSelectedImages([]) : pickMultipleImages}
          >
            <Text style={styles.uploadBtnText}>
              {selectedImages.length > 0 ? 'Clear All Selected Images' : 'Select Service Images'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Description</Text>
          <TextInput style={[styles.input, { height: 80, textAlignVertical: 'top' }]} value={formData.desc} onChangeText={t => updateForm('desc', t)} placeholder="Describe what is included in the service" placeholderTextColor={ADMIN_COLORS.textMuted} multiline />
        </View>

        <View style={styles.row}>
          <View style={[styles.formGroup, { flex: 1 }]}>
            <Text style={styles.label}>Price (₹)</Text>
            <TextInput style={styles.input} value={formData.price} onChangeText={t => updateForm('price', t)} keyboardType="number-pad" />
          </View>
          <View style={[styles.formGroup, { flex: 1, marginLeft: SPACING.md }]}>
            <Text style={styles.label}>Unit</Text>
            <TextInput style={styles.input} value={formData.unit} onChangeText={t => updateForm('unit', t)} placeholder="job, hr, visit" placeholderTextColor={ADMIN_COLORS.textMuted} />
          </View>
        </View>

        <View style={styles.switchRow}>
          <Text style={styles.label}>Is Active?</Text>
          <Switch value={formData.active} onValueChange={v => updateForm('active', v)} trackColor={{ false: '#475569', true: ADMIN_COLORS.primary }} />
        </View>

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>{isEdit ? 'Save Changes' : 'Save Service'}</Text>}
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: ADMIN_COLORS.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SPACING.md, backgroundColor: ADMIN_COLORS.bgCard, borderBottomWidth: 1, borderBottomColor: ADMIN_COLORS.border },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  backIcon: { fontSize: 24, color: ADMIN_COLORS.textPrimary },
  headerTitle: { fontSize: 16, fontWeight: '800', color: ADMIN_COLORS.textPrimary },
  container: { padding: SPACING.md },
  formGroup: { marginBottom: SPACING.md },
  label: { fontSize: 13, fontWeight: '600', color: ADMIN_COLORS.textSecondary, marginBottom: 8 },
  input: { backgroundColor: ADMIN_COLORS.bgSoft, borderWidth: 1, borderColor: ADMIN_COLORS.border, borderRadius: RADIUS.md, padding: SPACING.md, fontSize: 15, color: ADMIN_COLORS.textPrimary },
  row: { flexDirection: 'row' },
  catPill: { backgroundColor: ADMIN_COLORS.bgSoft, borderWidth: 1, borderColor: ADMIN_COLORS.border, borderRadius: RADIUS.full, paddingHorizontal: 16, paddingVertical: 8, marginRight: 8 },
  catPillSelected: { backgroundColor: ADMIN_COLORS.primaryLight, borderColor: ADMIN_COLORS.primary },
  catPillText: { fontSize: 14, color: ADMIN_COLORS.textPrimary, fontWeight: '600' },
  catPillTextSelected: { color: ADMIN_COLORS.primary },
  submitBtn: { backgroundColor: ADMIN_COLORS.primary, padding: SPACING.md, borderRadius: RADIUS.md, alignItems: 'center', marginTop: SPACING.xl },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  uploadBtn: {
    backgroundColor: ADMIN_COLORS.bgSoft, borderWidth: 1, borderColor: ADMIN_COLORS.border,
    borderRadius: RADIUS.md, padding: SPACING.md, alignItems: 'center', justifyContent: 'center',
  },
  uploadBtnText: { color: ADMIN_COLORS.textPrimary, fontWeight: '700', fontSize: 14 },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.md, paddingVertical: SPACING.sm },
});
