import * as Linking from 'expo-linking';
import Constants from 'expo-constants'
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ScannedWord {
  id: string;
  original: string;
  lemma: string;
  translation: string;
  category: string;
  is_target_category: boolean;
  bbox: BoundingBox;
}

export interface ScanResponse {
  status: string;
  selected_category: string;
  detected_category: string;
  words: ScannedWord[];
}

const host = Constants.expoConfig?.hostUri?.split(':')[0] ?? 'localhost'
const API_URL = `http://${host}:5000/api/scan`;

export default function ScanResultScreen() {
  const router = useRouter();
  const { imageUri, targetCategory } = useLocalSearchParams<{
    imageUri?: string;
    targetCategory?: string;
  }>();

  const [isLoading, setIsLoading] = useState(false);

  const activeCategory = targetCategory || 'Ogólne';

  const handleSendToBackend = async () => {
    if (!imageUri) {
      Alert.alert('Brak zdjęcia', 'Najpierw zrób zdjęcie lub wybierz je z galerii.');
      return;
    }

    setIsLoading(true);

    try {
      const formData = new FormData();
      const filename = imageUri.split('/').pop() || 'photo.jpg';

      // Zamiana lokalnego URI zdjęcia na obiekt Blob (działa i w Expo Go, i na PC)
      const imageResponse = await fetch(imageUri);
      const blob = await imageResponse.blob();

      formData.append('image', blob, filename);
      formData.append('target_category', activeCategory);

      console.log('Wysyłam POST na:', API_URL);
      console.log('target_category:', activeCategory);

      const response = await fetch(API_URL, {
        method: 'POST',
        body: formData,
        headers: {
          Accept: 'application/json',
        },
      });

      const jsonResponse: ScanResponse = await response.json();
      console.log('Zwrócony JSON z Flaska:', JSON.stringify(jsonResponse, null, 2));

      if (!response.ok) {
        Alert.alert('Błąd serwera', `Kod odpowiedzi: ${response.status}`);
        return;
      }

      Alert.alert(
        'Sukces',
        `Odebrano ${jsonResponse.words?.length ?? 0} słów. Pełny JSON w konsoli.`
      );
    } catch (error) {
      console.error('Błąd połączenia z Flaskiem:', error);
      Alert.alert(
        'Błąd połączenia',
        `Nie udało się połączyć z ${API_URL}. Upewnij się, że Flask działa na 0.0.0.0:5000.`
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Podgląd skanu</Text>

      {imageUri ? (
        <Image source={{ uri: imageUri }} style={styles.previewImage} />
      ) : (
        <View style={styles.placeholderBox}>
          <Text style={styles.placeholderText}>Brak wybranego zdjęcia</Text>
        </View>
      )}

      <View style={styles.infoBox}>
        <Text style={styles.infoLabel}>Kategoria docelowa (target_category):</Text>
        <Text style={styles.infoValue}>{activeCategory}</Text>
      </View>

      <TouchableOpacity
        style={[styles.sendButton, isLoading && styles.disabledButton]}
        onPress={handleSendToBackend}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.sendButtonText}>Wyślij do analizy (POST)</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backButtonText}>Wróć</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f9fafb',
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  previewImage: {
    width: '100%',
    height: 300,
    borderRadius: 12,
    marginBottom: 16,
    resizeMode: 'contain',
    backgroundColor: '#e5e7eb',
  },
  placeholderBox: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  placeholderText: {
    color: '#6b7280',
    fontSize: 15,
  },
  infoBox: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    padding: 14,
    marginBottom: 20,
  },
  infoLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  sendButton: {
    width: '100%',
    backgroundColor: '#16a34a',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  disabledButton: {
    opacity: 0.6,
  },
  sendButtonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '600',
  },
  backButton: {
    width: '100%',
    backgroundColor: '#e5e7eb',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  backButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '600',
  },
});