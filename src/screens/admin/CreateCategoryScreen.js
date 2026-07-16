import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, TextInput, Alert, Switch, ActivityIndicator,
  Image, Platform
} from 'react-native';
import { useApp } from '../../context/AppContext';
import { ADMIN_COLORS, SPACING, RADIUS } from '../../components/theme';
import { API_BASE_URL } from '../../config/env';

export default function CreateCategoryScreen({ route, navigation }) {
  const { fetchCategories } = useApp();
  const editTarget = route.params?.category;
  const isEdit = !!editTarget;
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isImageDeleted, setIsImageDeleted] = useState(false);

  const pickImage = () => {
    if (Platform.OS === 'web') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
          setSelectedImage(file);
          setIsImageDeleted(false);
        }
      };
      input.click();
    } else {
      Alert.alert('Warning', 'Image upload is only supported on Web version.');
    }
  };

  const getPreviewUrl = (file) => {
    if (isImageDeleted) return null;
    if (!file) {
      return editTarget?.imageUrl || null;
    }
    return URL.createObjectURL(file);
  };

  const hasServices = !!(editTarget && editTarget.services && editTarget.services.length > 0);
  const [formData, setFormData] = useState({
    name: editTarget?.name || '',
    slug: editTarget?.slug || '',
    icon: editTarget?.icon || '📦',
    color: editTarget?.color || '#339AF0',
    colorLight: editTarget?.colorLight || '#E3F2FD',
    description: editTarget?.description || '',
    pricingType: editTarget?.pricingType || 'fixed',
    basePrice: editTarget?.basePrice ? String(editTarget.basePrice) : '0',
    unit: editTarget?.unit || 'job',
    popular: editTarget?.popular || false,
    active: hasServices ? (editTarget?.active ?? true) : false,
    eta: editTarget?.eta || '30 min',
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
    if (!formData.name || !formData.slug) {
      showMsg('Error', 'Name and Slug are required');
      return;
    }

    setLoading(true);
    try {
      const data = new FormData();
      data.append('name', formData.name);
      data.append('slug', formData.slug);
      data.append('icon', formData.icon);
      data.append('color', formData.color);
      data.append('colorLight', formData.colorLight);
      data.append('description', formData.description);
      data.append('pricingType', formData.pricingType);
      data.append('basePrice', String(parseInt(formData.basePrice) || 0));
      data.append('unit', formData.unit);
      data.append('popular', String(formData.popular));
      data.append('active', String(formData.active));
      data.append('eta', formData.eta);

      if (isEdit) {
        data.append('clearImage', String(isImageDeleted));
      }

      if (selectedImage) {
        data.append('image', selectedImage);
      }

      const response = await fetch(
        isEdit ? `${API_BASE_URL}/categories/${editTarget.id}` : `${API_BASE_URL}/categories`,
        {
          method: isEdit ? 'PUT' : 'POST',
          body: data
        }
      );

      if (!response.ok) throw new Error(isEdit ? 'Failed to update category' : 'Failed to create category');
      
      await fetchCategories(); // Refresh global state
      navigation.navigate('AdminDashboard', { toastMessage: isEdit ? 'Category updated successfully!' : 'Category created successfully!' });
    } catch (error) {
      console.error(error);
      showMsg('Error', isEdit ? 'Could not update category' : 'Could not create category');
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
        <Text style={styles.headerTitle}>{isEdit ? 'Edit Category' : 'Create Category'}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        
        <View style={styles.formGroup}>
          <Text style={styles.label}>Name</Text>
          <TextInput style={styles.input} value={formData.name} onChangeText={t => updateForm('name', t)} placeholder="e.g. Pest Control" placeholderTextColor={ADMIN_COLORS.textMuted} />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Slug (Unique ID)</Text>
          <TextInput style={styles.input} value={formData.slug} onChangeText={t => updateForm('slug', t)} placeholder="e.g. pest-control" placeholderTextColor={ADMIN_COLORS.textMuted} autoCapitalize="none" />
        </View>

        <View style={styles.row}>
          <View style={[styles.formGroup, { flex: 1 }]}>
            <Text style={styles.label}>Emoji Icon</Text>
            <TextInput style={styles.input} value={formData.icon} onChangeText={t => updateForm('icon', t)} placeholder="📦" placeholderTextColor={ADMIN_COLORS.textMuted} />
          </View>
          <View style={[styles.formGroup, { flex: 2, marginLeft: SPACING.md }]}>
            <Text style={styles.label}>Main Color (HEX)</Text>
            <TextInput style={styles.input} value={formData.color} onChangeText={t => updateForm('color', t)} placeholder="#FF6B6B" placeholderTextColor={ADMIN_COLORS.textMuted} autoCapitalize="none" />
          </View>
        </View>

        {/* Image upload section */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Category Banner Image</Text>
          {getPreviewUrl(selectedImage) ? (
            <View style={{ position: 'relative', width: '100%', height: 150, borderRadius: RADIUS.md, overflow: 'hidden', borderWidth: 1, borderColor: ADMIN_COLORS.border }}>
              <Image source={{ uri: getPreviewUrl(selectedImage) }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
              <TouchableOpacity
                onPress={() => {
                  setSelectedImage(null);
                  setIsImageDeleted(true);
                }}
                style={{ position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(0,0,0,0.6)', width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center' }}
              >
                <Text style={{ color: '#fff', fontWeight: 'bold' }}>✕</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.uploadBtn} onPress={pickImage}>
              <Text style={styles.uploadBtnText}>Upload Image</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Description</Text>
          <TextInput style={styles.input} value={formData.description} onChangeText={t => updateForm('description', t)} placeholder="Short description" placeholderTextColor={ADMIN_COLORS.textMuted} />
        </View>



        <View style={styles.switchRow}>
          <Text style={styles.label}>Is Popular?</Text>
          <Switch value={formData.popular} onValueChange={v => updateForm('popular', v)} trackColor={{ false: '#475569', true: ADMIN_COLORS.primary }} />
        </View>

        <View style={[styles.switchRow, !editTarget?.services?.length && { opacity: 0.6 }]}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={styles.label}>Is Active?</Text>
            {!editTarget?.services?.length && (
              <Text style={{ fontSize: 10, color: ADMIN_COLORS.textMuted, marginTop: 2 }}>
                Requires at least 1 service to be active
              </Text>
            )}
          </View>
          <Switch
            value={editTarget?.services?.length ? formData.active : false}
            disabled={!editTarget?.services?.length}
            onValueChange={v => updateForm('active', v)}
            trackColor={{ false: '#475569', true: ADMIN_COLORS.primary }}
          />
        </View>

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>{isEdit ? 'Save Changes' : 'Save Category'}</Text>}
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
  label: { fontSize: 13, fontWeight: '600', color: ADMIN_COLORS.textSecondary, marginBottom: 6 },
  input: { backgroundColor: ADMIN_COLORS.bgSoft, borderWidth: 1, borderColor: ADMIN_COLORS.border, borderRadius: RADIUS.md, padding: SPACING.md, fontSize: 15, color: ADMIN_COLORS.textPrimary },
  row: { flexDirection: 'row' },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.md, paddingVertical: SPACING.sm },
  submitBtn: { backgroundColor: ADMIN_COLORS.primary, padding: SPACING.md, borderRadius: RADIUS.md, alignItems: 'center', marginTop: SPACING.md },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  uploadBtn: {
    backgroundColor: ADMIN_COLORS.bgSoft, borderWidth: 1, borderColor: ADMIN_COLORS.border,
    borderRadius: RADIUS.md, padding: SPACING.md, alignItems: 'center', justifyContent: 'center',
  },
  uploadBtnText: { color: ADMIN_COLORS.textPrimary, fontWeight: '700', fontSize: 14 },
});
