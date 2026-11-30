import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const AVAILABLE_CATEGORIES = [
  'Ogólne',
  'Militaria',
  'IT',
  'Sztuka',
  'Architektura',
  'Medycyna',
  'Prawo',
  'Ekonomia i finanse',
  'Inżynieria i mechanika',
  'Lotnictwo i kosmos',
  'Marynistyka',
  'Archeologia',
  'Biologia i botanika',
  'Psychologia',
  'Motoryzacja',
  'Gastronomia',
];

export default function HomeScreen() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<string>('Ogólne');
  const [isCategoryModalVisible, setCategoryModalVisible] = useState(false);

  const handleSelectCategory = (category: string) => {
    setSelectedCategory(category);
    setCategoryModalVisible(false);
  };

  // 1. Otwieranie aparatu
  const handleScanWithCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        'Brak uprawnień',
        'Aplikacja potrzebuje dostępu do aparatu, aby zrobić zdjęcie do skanowania.'
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });

    if (!result.canceled) {
      router.push({
        pathname: '/scan-result',
        params: {
          source: 'camera',
          imageUri: result.assets[0].uri,
          targetCategory: selectedCategory,
        },
      });
    }
  };

  // 2. Otwieranie galerii
  const handlePickFromGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        'Brak uprawnień',
        'Aplikacja potrzebuje dostępu do galerii, aby wybrać zdjęcie.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });

    if (!result.canceled) {
      router.push({
        pathname: '/scan-result',
        params: {
          source: 'gallery',
          imageUri: result.assets[0].uri,
          targetCategory: selectedCategory,
        },
      });
    }
  };

  // 3. Bezpośrednie przejście bez zdjęcia
  const handleGoToResult = () => {
    router.push({
      pathname: '/scan-result',
      params: {
        source: 'manual',
        targetCategory: selectedCategory,
      },
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Testomat Językowy</Text>
      <Text style={styles.subtitle}>
        Wybierz kategorię docelową i zeskanuj materiał
      </Text>

      {/* Wybór pojedynczej kategorii */}
      <TouchableOpacity
        style={styles.categorySelector}
        onPress={() => setCategoryModalVisible(true)}
      >
        <View>
          <Text style={styles.categoryLabel}>Kategoria docelowa</Text>
          <Text style={styles.categoryValue}>{selectedCategory}</Text>
        </View>
        <Ionicons name="chevron-forward" size={22} color="#4b5563" />
      </TouchableOpacity>

      {/* 1. Aparat */}
      <TouchableOpacity
        style={styles.primaryButton}
        onPress={handleScanWithCamera}
      >
        <Ionicons name="camera-outline" size={24} color="#ffffff" />
        <Text style={styles.primaryButtonText}>Skanuj aparatem</Text>
      </TouchableOpacity>

      {/* 2. Galeria */}
      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={handlePickFromGallery}
      >
        <Ionicons name="images-outline" size={24} color="#2563eb" />
        <Text style={styles.secondaryButtonText}>Wybierz z galerii</Text>
      </TouchableOpacity>

      {/* 3. Bezpośrednie przejście do wyników skanowania */}
      <TouchableOpacity
        style={styles.tertiaryButton}
        onPress={handleGoToResult}
      >
        <Ionicons name="document-text-outline" size={22} color="#374151" />
        <Text style={styles.tertiaryButtonText}>Wyniki skanowania</Text>
      </TouchableOpacity>

      {/* Okno (Modal) z listą pojedynczego wyboru */}
      <Modal
        visible={isCategoryModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setCategoryModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Wybierz kategorię</Text>

            <ScrollView style={styles.list}>
              {AVAILABLE_CATEGORIES.map((category) => {
                const isSelected = selectedCategory === category;
                return (
                  <TouchableOpacity
                    key={category}
                    style={styles.radioRow}
                    onPress={() => handleSelectCategory(category)}
                  >
                    <Ionicons
                      name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                      size={24}
                      color={isSelected ? '#2563eb' : '#6b7280'}
                    />
                    <Text
                      style={[
                        styles.radioText,
                        isSelected && styles.radioTextSelected,
                      ]}
                    >
                      {category}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setCategoryModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Anuluj</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: '#f9fafb',
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 32,
  },
  categorySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  categoryLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 4,
  },
  categoryValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563eb',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 10,
    marginBottom: 12,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '600',
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 10,
    marginBottom: 12,
  },
  secondaryButtonText: {
    color: '#2563eb',
    fontSize: 17,
    fontWeight: '600',
  },
  tertiaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 10,
  },
  tertiaryButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  list: {
    marginBottom: 16,
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    gap: 12,
  },
  radioText: {
    fontSize: 16,
    color: '#1f2937',
  },
  radioTextSelected: {
    fontWeight: '600',
    color: '#2563eb',
  },
  closeButton: {
    backgroundColor: '#e5e7eb',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '600',
  },
});