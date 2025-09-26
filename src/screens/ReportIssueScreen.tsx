import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  TextInput,
  ScrollView,
  Alert,
  Image,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList } from '../types';
import { colors, typography, spacing, shadows } from '../constants/theme';
import { categories } from '../constants/categories';
import { issueService } from '../services/issueService';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../config/supabase';

type NavigationProp = StackNavigationProp<RootStackParamList, 'ReportIssue'>;

export default function ReportIssueScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [location, setLocation] = useState<any>(null);
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    try {
      setLocationLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Location access is required to report issues.');
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({});
      const [address] = await Location.reverseGeocodeAsync({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      });

      setLocation({
        lat: currentLocation.coords.latitude,
        lng: currentLocation.coords.longitude,
        address: address.street && address.city 
          ? `${address.street}, ${address.city}` 
          : 'Unknown location',
      });
    } catch (error) {
      Alert.alert('Error', 'Could not get current location');
    } finally {
      setLocationLoading(false);
    }
  };

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Photo access is required to attach images.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setImages([...images, result.assets[0].uri]);
      }
    } catch (error) {
      Alert.alert('Error', 'Could not pick image');
    }
  };

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Camera access is required to take photos.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setImages([...images, result.assets[0].uri]);
      }
    } catch (error) {
      Alert.alert('Error', 'Could not take photo');
    }
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const showImageOptions = () => {
    Alert.alert(
      'Add Photo',
      'Choose an option',
      [
        { text: 'Camera', onPress: takePhoto },
        { text: 'Photo Library', onPress: pickImage },
        { text: 'Cancel', style: 'cancel' },
      ],
    );
  };

  const handleSubmit = async () => {
    if (!selectedCategory || !title.trim() || !description.trim()) {
      Alert.alert('Missing Information', 'Please fill in all required fields.');
      return;
    }

    if (!location) {
      Alert.alert('Location Required', 'Please enable location access to report an issue.');
      return;
    }

    if (!user) {
      Alert.alert('Authentication Required', 'Please login to report an issue.');
      navigation.navigate('Login');
      return;
    }

    setLoading(true);
    
    try {
      // Upload images to Supabase Storage if any
      let uploadedImages: string[] = [];
      if (images.length > 0) {
        for (const imageUri of images) {
          try {
            // Convert image URI to blob
            const response = await fetch(imageUri);
            const blob = await response.blob();
            const fileExt = imageUri.split('.').pop();
            const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
            const filePath = `issue-images/${fileName}`;

            const { data, error } = await supabase.storage
              .from('issues')
              .upload(filePath, blob, {
                contentType: `image/${fileExt}`,
                upsert: false
              });

            if (!error && data) {
              const { data: { publicUrl } } = supabase.storage
                .from('issues')
                .getPublicUrl(filePath);
              uploadedImages.push(publicUrl);
            }
          } catch (error) {
            console.warn('Image upload failed:', error);
          }
        }
      }

      // Create the issue
      await issueService.createIssue({
        title: title.trim(),
        description: description.trim(),
        category: selectedCategory,
        status: 'pending',
        priority: priority as any,
        location: {
          lat: location.lat,
          lng: location.lng,
          address: location.address || '',
        },
        images: uploadedImages,
        user_id: user.uid,
        user_name: user.displayName || 'Anonymous',
        user_email: user.email || '',
      });

      Alert.alert(
        'Success!',
        'Your issue has been reported successfully. We\'ll keep you updated on the progress.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      console.error('Submit error:', error);
      Alert.alert('Error', 'Could not submit issue. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderCategory = ({ item }: { item: typeof categories[0] }) => (
    <TouchableOpacity
      style={[
        styles.categoryOption,
        selectedCategory === item.id && { 
          backgroundColor: item.color,
          borderColor: item.color,
        }
      ]}
      onPress={() => setSelectedCategory(item.id)}
    >
      <Text style={[
        styles.categoryEmoji,
        selectedCategory === item.id && { opacity: 1 }
      ]}>
        {item.icon}
      </Text>
      <Text style={[
        styles.categoryText,
        selectedCategory === item.id && { color: colors.surface }
      ]}>
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  const renderImage = ({ item, index }: { item: string; index: number }) => (
    <View style={styles.imageContainer}>
      <Image source={{ uri: item }} style={styles.selectedImage} />
      <TouchableOpacity
        style={styles.removeImageButton}
        onPress={() => removeImage(index)}
      >
        <Ionicons name="close-circle" size={24} color={colors.error} />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Location Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location</Text>
          <View style={styles.locationCard}>
            <View style={styles.locationHeader}>
              <Ionicons name="location-outline" size={20} color={colors.text.secondary} />
              <Text style={styles.locationLabel}>Current Location</Text>
            </View>
            {locationLoading ? (
              <Text style={styles.locationText}>Detecting location...</Text>
            ) : location ? (
              <View style={styles.locationContent}>
                <Text style={styles.locationText}>{location.address}</Text>
                <TouchableOpacity 
                  style={styles.refreshLocationButton}
                  onPress={getCurrentLocation}
                >
                  <Ionicons name="refresh" size={16} color={colors.text.secondary} />
                  <Text style={styles.refreshLocationText}>Update</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity style={styles.getLocationButton} onPress={getCurrentLocation}>
                <Text style={styles.getLocationText}>Enable Location Access</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Category Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Issue Category</Text>
          <Text style={styles.sectionSubtitle}>Select the type of issue you're reporting</Text>
          <View style={styles.categoriesGrid}>
            {categories.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.categoryOption,
                  selectedCategory === item.id && styles.categoryOptionSelected
                ]}
                onPress={() => setSelectedCategory(item.id)}
              >
                <Text style={styles.categoryEmoji}>{item.icon}</Text>
                <Text style={styles.categoryText}>{item.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Priority */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Priority Level</Text>
          <Text style={styles.sectionSubtitle}>How urgent is this issue?</Text>
          <View style={styles.priorityContainer}>
            {[
              { value: 'critical', label: 'Critical', desc: 'Emergency - Immediate attention required' },
              { value: 'high', label: 'High Priority', desc: 'Urgent - Should be addressed quickly' },
              { value: 'medium', label: 'Medium Priority', desc: 'Normal - Address in regular schedule' },
              { value: 'low', label: 'Low Priority', desc: 'Minor - Can be addressed when convenient' }
            ].map((p) => (
              <TouchableOpacity
                key={p.value}
                style={[
                  styles.priorityOption,
                  priority === p.value && styles.priorityOptionSelected,
                ]}
                onPress={() => setPriority(p.value as 'low' | 'medium' | 'high' | 'critical')}
              >
                <Text style={[
                  styles.priorityLabel,
                  priority === p.value && styles.priorityLabelSelected,
                ]}>
                  {p.label}
                </Text>
                <Text style={[
                  styles.priorityDescription,
                  priority === p.value && styles.priorityDescriptionSelected,
                ]}>
                  {p.desc}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Title */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Issue Summary</Text>
          <Text style={styles.sectionSubtitle}>Provide a brief, clear title for the issue</Text>
          <TextInput
            style={styles.titleInput}
            value={title}
            onChangeText={setTitle}
            placeholder="e.g., Pothole on Main Street intersection"
            placeholderTextColor={colors.text.light}
          />
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Detailed Description</Text>
          <Text style={styles.sectionSubtitle}>Describe the issue in detail to help with resolution</Text>
          <TextInput
            style={styles.descriptionInput}
            value={description}
            onChangeText={setDescription}
            placeholder="Describe the issue, its impact, and any relevant details that would help address it effectively..."
            placeholderTextColor={colors.text.light}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Photos */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Photos (Optional)</Text>
          {images.length > 0 && (
            <FlatList
              data={images}
              renderItem={({ item, index }) => renderImage({ item, index })}
              keyExtractor={(item, index) => index.toString()}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.imagesContainer}
            />
          )}
          <TouchableOpacity
            style={styles.addPhotoButton}
            onPress={showImageOptions}
          >
            <Ionicons name="camera-outline" size={24} color={colors.primary} />
            <Text style={styles.addPhotoText}>Add Photo</Text>
          </TouchableOpacity>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.submitButtonText}>
            {loading ? 'Submitting...' : 'Submit Report'}
          </Text>
        </TouchableOpacity>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    padding: spacing.lg,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  sectionSubtitle: {
    fontSize: typography.fontSizes.sm,
    color: colors.text.secondary,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  locationCard: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  locationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  locationLabel: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.medium,
    color: colors.text.secondary,
    marginLeft: spacing.sm,
  },
  locationContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  locationText: {
    fontSize: typography.fontSizes.md,
    color: colors.text.primary,
    flex: 1,
  },
  locationError: {
    fontSize: typography.fontSizes.md,
    color: colors.error,
  },
  refreshLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 4,
    backgroundColor: colors.background,
  },
  refreshLocationText: {
    fontSize: typography.fontSizes.xs,
    color: colors.text.secondary,
    fontWeight: typography.fontWeights.medium,
  },
  getLocationButton: {
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  getLocationText: {
    fontSize: typography.fontSizes.sm,
    color: colors.primary,
    fontWeight: typography.fontWeights.medium,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  categoryOption: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryOptionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.background,
  },
  categoryEmoji: {
    fontSize: 32,
    marginBottom: spacing.xs,
    opacity: 0.7,
  },
  categoryText: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.medium,
    color: colors.text.primary,
    textAlign: 'center',
  },
  priorityContainer: {
    gap: spacing.sm,
  },
  priorityOption: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  priorityOptionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.background,
  },
  priorityLabel: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.medium,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  priorityLabelSelected: {
    color: colors.primary,
  },
  priorityDescription: {
    fontSize: typography.fontSizes.sm,
    color: colors.text.secondary,
  },
  priorityDescriptionSelected: {
    color: colors.text.primary,
  },
  titleInput: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 12,
    fontSize: typography.fontSizes.md,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  descriptionInput: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 12,
    fontSize: typography.fontSizes.md,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 100,
  },
  imagesContainer: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  imageContainer: {
    position: 'relative',
  },
  selectedImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  removeImageButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: colors.surface,
    borderRadius: 12,
  },
  addPhotoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
    gap: spacing.sm,
  },
  addPhotoText: {
    fontSize: typography.fontSizes.md,
    color: colors.primary,
    fontWeight: typography.fontWeights.medium,
  },
  submitButton: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.lg,
    borderRadius: 12,
    alignItems: 'center',
    ...shadows.md,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.semibold,
    color: colors.surface,
  },
});