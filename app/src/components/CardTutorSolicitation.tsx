import React, { useMemo } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Fonts } from '../hooks/useAppFonts';

export interface SolicitationPet {
  id: string;
  name: string;
  imageUri: string;
}

export interface CardTutorSolicitationData {
  id: string;
  requestName: string;
  tutorName: string;
  tutorImageUri: string;
  pets: SolicitationPet[];
  requestDate: string;
  durationLabel: string;
  totalPrice: number;
}

interface CardTutorSolicitationProps {
  item: CardTutorSolicitationData;
  onPress?: () => void;
}

export default function CardTutorSolicitation({ item, onPress }: Readonly<CardTutorSolicitationProps>) {
  const petNames = useMemo(() => item.pets.map(pet => pet.name).join(', '), [item.pets]);

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={styles.card}>
      <View style={styles.photoColumn}>
        <Image source={{ uri: item.tutorImageUri }} style={styles.tutorPhoto} />
        <View style={styles.petsStack}>
          {item.pets.slice(0, 3).map((pet, index) => (
            <Image
              key={pet.id}
              source={{ uri: pet.imageUri }}
              style={[styles.petPhoto, { marginLeft: index === 0 ? 0 : -10, zIndex: 10 - index }]}
            />
          ))}
        </View>
      </View>

      <View style={styles.content}>
        <Text numberOfLines={1} style={styles.title}>{item.requestName}</Text>
        <Text numberOfLines={1} style={styles.tutorName}>Tutor: {item.tutorName}</Text>
        <Text numberOfLines={1} style={styles.petNames}>{petNames}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.metaText}>{item.durationLabel}</Text>
          <Text style={styles.metaDivider}>•</Text>
          <Text style={styles.metaText}>{item.requestDate}</Text>
        </View>
        <Text style={styles.totalPrice}>Total: R$ {item.totalPrice.toFixed(2).replace('.', ',')}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 22,
    padding: 14,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  photoColumn: {
    width: 82,
    marginRight: 14,
    alignItems: 'flex-start',
  },
  tutorPhoto: {
    width: 72,
    height: 72,
    borderRadius: 18,
    backgroundColor: '#f1f1f1',
  },
  petsStack: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: -14,
    marginLeft: 10,
  },
  petPhoto: {
    width: 28,
    height: 28,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#ffffff',
    backgroundColor: '#f8f8f8',
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontFamily: Fonts.bold,
    color: '#2b2b2b',
    marginBottom: 2,
  },
  tutorName: {
    fontSize: 12,
    fontFamily: Fonts.medium,
    color: '#6b6b6b',
    marginBottom: 4,
  },
  petNames: {
    fontSize: 13,
    fontFamily: Fonts.regular,
    color: '#4b4b4b',
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  metaText: {
    fontSize: 12,
    fontFamily: Fonts.regular,
    color: '#7a7a7a',
  },
  metaDivider: {
    fontSize: 12,
    fontFamily: Fonts.regular,
    color: '#7a7a7a',
    marginHorizontal: 6,
  },
  totalPrice: {
    fontSize: 14,
    fontFamily: Fonts.medium,
    color: '#f31938',
  },
});