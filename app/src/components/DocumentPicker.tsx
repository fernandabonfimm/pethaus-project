import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ExpoDocumentPicker from 'expo-document-picker';

interface DocumentPickerProps {
  onDocumentSelected: (document: ExpoDocumentPicker.DocumentPickerAsset) => void;
  selectedDocument?: ExpoDocumentPicker.DocumentPickerAsset | null;
  hasError?: boolean;
}

export default function DocumentPicker({ onDocumentSelected, selectedDocument, hasError }: DocumentPickerProps) {
  const pickDocument = async () => {
    try {
      const result = await ExpoDocumentPicker.getDocumentAsync({
        type: ['image/*', 'application/pdf'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        onDocumentSelected(result.assets[0]);
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível selecionar o documento');
      console.error(error);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.uploadBox, hasError && styles.errorBorder]}
        onPress={pickDocument}
        activeOpacity={0.7}
      >
        {selectedDocument ? (
          <View style={styles.selectedContainer}>
            <Ionicons name="document-text-outline" size={48} color="#2b2b2b" style={styles.icon} />
            <Text style={styles.selectedName} numberOfLines={1}>
              {selectedDocument.name}
            </Text>
            <Text style={styles.changeText}>Toque para alterar</Text>
          </View>
        ) : (
          <View style={styles.uploadContent}>
            <Ionicons name="attach-outline" size={48} color="#828282" style={styles.icon} />
            <Text style={styles.uploadText}>Toque para selecionar</Text>
            <Text style={styles.uploadHint}>PDF ou Imagem</Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  uploadBox: {
    backgroundColor: 'transparent',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#2b2b2b',
    borderStyle: 'dashed',
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 150,
  },
  icon: {
    marginBottom: 12,
  },
  uploadContent: {
    alignItems: 'center',
  },
  uploadText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2b2b2b',
    marginBottom: 4,
  },
  uploadHint: {
    fontSize: 14,
    color: '#828282',
  },
  selectedContainer: {
    alignItems: 'center',
    width: '100%',
  },
  selectedName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  changeText: {
    fontSize: 14,
    color: '#2b2b2b',
  },
  errorBorder: {
    borderColor: '#f31938',
    borderWidth: 2,
  },
});
