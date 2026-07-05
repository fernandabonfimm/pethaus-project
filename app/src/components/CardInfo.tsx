import React, { useMemo, useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '../hooks/useAppFonts';

export interface CardInfoData {
  id: string;
  name: string;
  details: string;
  price: number;
  priceType: 'hour' | 'day';
  imageUri: string;
  street?: string;
  city?: string;
  isPreferred?: boolean;
  isFavorite?: boolean;
}

interface CardInfoProps {
  item: CardInfoData;
  onPress?: () => void;
}

const MAX_DETAILS_LENGTH = 20;

export default function CardInfo({ item, onPress }: Readonly<CardInfoProps>) {
  const [isFavorite, setIsFavorite] = useState(Boolean(item.isFavorite));

  const formattedDetails = useMemo(() => {
    if (item.details.length <= MAX_DETAILS_LENGTH) {
      return item.details;
    }

    return `${item.details.slice(0, MAX_DETAILS_LENGTH)}...`;
  }, [item.details]);

  const formattedPrice = useMemo(() => {
    const suffix = item.priceType === 'hour' ? 'hora' : 'dia';
    return `R$ ${item.price.toFixed(2).replace('.', ',')} / ${suffix}`;
  }, [item.price, item.priceType]);

  const location = useMemo(() => {
    if (item.street && item.city) {
      return `${item.street}, ${item.city}`;
    }
    if (item.city) {
      return item.city;
    }
    if (item.street) {
      return item.street;
    }
    return null;
  }, [item.street, item.city]);

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={styles.card}>
      <View style={styles.imageWrapper}>
        <Image source={{ uri: item.imageUri }} style={styles.image} resizeMode="cover" />
        {item.isPreferred && (
          <View style={styles.preferredBadge}>
            <Ionicons name="star" size={12} color="#F4B400" />
            <Text style={styles.preferredText}>Preferido dos tutores</Text>
          </View>
        )}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setIsFavorite(prev => !prev)}
          style={styles.favoriteButton}
        >
          <Ionicons
            name={isFavorite ? 'heart' : 'heart-outline'}
            size={20}
            color={isFavorite ? '#f31938' : '#2b2b2b'}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text numberOfLines={1} style={styles.title}>{item.name}</Text>
        {Boolean(location) && (
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={12} color="#7b7b7b" />
            <Text numberOfLines={1} style={styles.location}>{location}</Text>
          </View>
        )}
        <Text numberOfLines={1} style={styles.details}>{formattedDetails}</Text>
        <Text style={styles.price}>{formattedPrice}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 220,
    backgroundColor: '#ffffff',
    borderRadius: 18,
    overflow: 'hidden',
    marginRight: 12,
    elevation: 3,
    marginBottom: 20,
  },
  imageWrapper: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 126,
    backgroundColor: '#f2f2f2',
  },
  preferredBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ffffff',
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  preferredText: {
    fontSize: 10,
    fontFamily: Fonts.medium,
    color: '#2b2b2b',
  },
  favoriteButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    backgroundColor: '#ffffff',
  },
  content: {
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 14,
  },
  title: {
    fontSize: 15,
    fontFamily: Fonts.bold,
    color: '#2b2b2b',
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  location: {
    fontSize: 11,
    fontFamily: Fonts.regular,
    color: '#7b7b7b',
    flex: 1,
  },
  details: {
    fontSize: 12,
    fontFamily: Fonts.regular,
    color: '#6b6b6b',
    marginBottom: 8,
  },
  price: {
    fontSize: 13,
    fontFamily: Fonts.medium,
    color: '#f31938',
  },
});