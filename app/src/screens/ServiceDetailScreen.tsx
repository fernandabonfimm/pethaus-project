import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  FlatList,
  TouchableOpacity,
  Dimensions,
  TextInput,
  ScrollView,
} from 'react-native';
import { useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import BaseLayout from '../components/BaseLayout';
import { Fonts } from '../hooks/useAppFonts';
import { RootStackParamList } from '../types/navigation';

type ServiceDetailRouteProp = RouteProp<RootStackParamList, 'ServiceDetail'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface ServiceDetail {
  id: string;
  providerName: string;
  providerImageUri: string;
  photos: string[];
  street: string;
  city: string;
  startDate: string;
  endDate: string;
  priceType: 'hour' | 'day';
  startTime?: string;
  endTime?: string;
  totalPaid: number;
  paymentMethod: 'card' | 'pix' | 'boleto';
  paymentDetails: {
    cardLastDigits?: string;
    cardBrand?: string;
    pixKey?: string;
    boletoCode?: string;
  };
  status: 'completed' | 'active' | 'cancelled';
  hasReview: boolean;
  userReview?: {
    rating: number;
    comment: string;
  };
}

// Mock data
const MOCK_SERVICE: ServiceDetail = {
  id: 's1',
  providerName: 'Hotel Patinhas Felizes',
  providerImageUri: 'https://images.unsplash.com/photo-1548767797-d8c844163c4c?auto=format&fit=crop&w=400&q=80',
  photos: [
    'https://images.unsplash.com/photo-1548767797-d8c844163c4c?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=1200&q=80',
  ],
  street: 'Rua das Palmeiras, 456',
  city: 'São Paulo',
  startDate: '2026-06-28',
  endDate: '2026-07-02',
  priceType: 'day',
  totalPaid: 550,
  paymentMethod: 'card',
  paymentDetails: {
    cardLastDigits: '4532',
    cardBrand: 'Visa',
  },
  status: 'completed',
  hasReview: false,
};

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

function StarRating({ rating, size = 16 }: Readonly<{ rating: number; size?: number }>) {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;

  for (let i = 0; i < 5; i++) {
    if (i < fullStars) {
      stars.push(<Ionicons key={i} name="star" size={size} color="#fbbf24" />);
    } else if (i === fullStars && hasHalfStar) {
      stars.push(<Ionicons key={i} name="star-half" size={size} color="#fbbf24" />);
    } else {
      stars.push(<Ionicons key={i} name="star-outline" size={size} color="#d1d5db" />);
    }
  }

  return <View style={styles.starsRow}>{stars}</View>;
}

function InteractiveStarRating({
  rating,
  onRatingChange,
}: Readonly<{ rating: number; onRatingChange: (rating: number) => void }>) {
  return (
    <View style={styles.interactiveStarsRow}>
      {[1, 2, 3, 4, 5].map((star) => (
        <TouchableOpacity key={star} onPress={() => onRatingChange(star)} hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}>
          <Ionicons
            name={star <= rating ? 'star' : 'star-outline'}
            size={32}
            color={star <= rating ? '#fbbf24' : '#d1d5db'}
          />
        </TouchableOpacity>
      ))}
    </View>
  );
}

export default function ServiceDetailScreen() {
  const route = useRoute<ServiceDetailRouteProp>();
  const { serviceId } = route.params;

  // Em produção, buscar dados da API usando serviceId
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const service = MOCK_SERVICE;

  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const handleSubmitReview = () => {
    console.log('Enviar avaliação', {
      serviceId,
      rating: reviewRating,
      comment: reviewComment,
    });
  };

  const getPaymentMethodLabel = () => {
    switch (service.paymentMethod) {
      case 'card':
        return 'Cartão de Crédito';
      case 'pix':
        return 'PIX';
      case 'boleto':
        return 'Boleto';
      default:
        return 'N/A';
    }
  };

  const getPaymentDetailsText = () => {
    switch (service.paymentMethod) {
      case 'card':
        return `${service.paymentDetails.cardBrand} final ${service.paymentDetails.cardLastDigits}`;
      case 'pix':
        return service.paymentDetails.pixKey || 'Chave PIX';
      case 'boleto':
        return service.paymentDetails.boletoCode || 'Código do boleto';
      default:
        return 'N/A';
    }
  };

  return (
    <View style={styles.container}>
      {/* Slider de fotos full-width - FORA do BaseLayout */}
      <View style={styles.photoSliderContainer}>
        <FlatList
          data={service.photos}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(event) => {
            const index = Math.round(event.nativeEvent.contentOffset.x / SCREEN_WIDTH);
            setCurrentPhotoIndex(index);
          }}
          renderItem={({ item }) => (
            <Image source={{ uri: item }} style={styles.photoSlide} />
          )}
          keyExtractor={(item, index) => `photo-${index}`}
        />
        {/* Indicadores de paginação */}
        <View style={styles.photoIndicator}>
          {service.photos.map((photo, index) => (
            <View
              key={photo}
              style={[
                styles.photoIndicatorDot,
                index === currentPhotoIndex && styles.photoIndicatorDotActive,
              ]}
            />
          ))}
        </View>
      </View>

      <BaseLayout>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.contentWrapper}>
            {/* Nome do prestador */}
            <View style={styles.headerInfo}>
              <Text style={styles.providerName}>{service.providerName}</Text>
            </View>

            {/* Localização */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Localização</Text>
              <View style={styles.locationRow}>
                <Ionicons name="location" size={20} color="#f31938" />
                <Text style={styles.locationText}>
                  {service.street}, {service.city}
                </Text>
              </View>
            </View>

            {/* Datas e horários */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Período do serviço</Text>
              
              {service.priceType === 'day' ? (
                <>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Data de início:</Text>
                    <Text style={styles.infoValue}>{formatDate(service.startDate)}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Data de fim:</Text>
                    <Text style={styles.infoValue}>{formatDate(service.endDate)}</Text>
                  </View>
                </>
              ) : (
                <>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Data:</Text>
                    <Text style={styles.infoValue}>{formatDate(service.startDate)}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Horário:</Text>
                    <Text style={styles.infoValue}>
                      {service.startTime} - {service.endTime}
                    </Text>
                  </View>
                </>
              )}
            </View>

            {/* Pagamento */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Pagamento</Text>
              
              <View style={styles.paymentCard}>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Total pago:</Text>
                  <Text style={styles.totalPaidValue}>R$ {service.totalPaid.toFixed(2)}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Forma de pagamento:</Text>
                  <Text style={styles.infoValue}>{getPaymentMethodLabel()}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Detalhes:</Text>
                  <Text style={styles.infoValue}>{getPaymentDetailsText()}</Text>
                </View>
              </View>
            </View>

            {/* Avaliação */}
            {service.hasReview ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Sua avaliação</Text>
                <View style={styles.existingReview}>
                  <StarRating rating={service.userReview?.rating || 0} size={20} />
                  <Text style={styles.existingReviewComment}>
                    {service.userReview?.comment}
                  </Text>
                </View>
              </View>
            ) : (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Avalie este serviço</Text>
                <Text style={styles.sectionSubtitle}>
                  Sua opinião é muito importante para nós!
                </Text>

                <View style={styles.reviewForm}>
                  <Text style={styles.ratingLabel}>Nota:</Text>
                  <InteractiveStarRating
                    rating={reviewRating}
                    onRatingChange={setReviewRating}
                  />

                  <Text style={styles.commentLabel}>Comentário:</Text>
                  <TextInput
                    style={styles.commentInput}
                    value={reviewComment}
                    onChangeText={setReviewComment}
                    placeholder="Conte como foi sua experiência..."
                    placeholderTextColor="#9b9b9b"
                    multiline
                    maxLength={500}
                    textAlignVertical="top"
                  />

                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={handleSubmitReview}
                    style={[
                      styles.submitButton,
                      reviewComment.trim() === '' && styles.submitButtonDisabled,
                    ]}
                    disabled={reviewComment.trim() === ''}
                  >
                    <Text style={styles.submitButtonText}>Enviar avaliação</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            <View style={styles.bottomSpacing} />
          </View>
        </ScrollView>
      </BaseLayout>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  contentWrapper: {
    paddingBottom: 20,
  },
  photoSliderContainer: {
    width: SCREEN_WIDTH,
    height: 280,
    position: 'relative',
    marginBottom: 0,
  },
  photoSlide: {
    width: SCREEN_WIDTH,
    height: 280,
    backgroundColor: '#f2f2f2',
  },
  photoIndicator: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  photoIndicatorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  photoIndicatorDotActive: {
    backgroundColor: '#ffffff',
  },
  headerInfo: {
    marginBottom: 20,
  },
  providerName: {
    fontSize: 28,
    fontFamily: Fonts.bold,
    color: '#2b2b2b',
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: Fonts.bold,
    color: '#2b2b2b',
    marginBottom: 12,
  },
  sectionSubtitle: {
    fontSize: 14,
    fontFamily: Fonts.regular,
    color: '#6b6b6b',
    marginBottom: 16,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  locationText: {
    fontSize: 15,
    fontFamily: Fonts.medium,
    color: '#2b2b2b',
    flex: 1,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 15,
    fontFamily: Fonts.medium,
    color: '#6b6b6b',
  },
  infoValue: {
    fontSize: 15,
    fontFamily: Fonts.bold,
    color: '#2b2b2b',
  },
  paymentCard: {
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  totalPaidValue: {
    fontSize: 18,
    fontFamily: Fonts.bold,
    color: '#f31938',
  },
  reviewForm: {
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  ratingLabel: {
    fontSize: 15,
    fontFamily: Fonts.bold,
    color: '#2b2b2b',
    marginBottom: 12,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 2,
  },
  interactiveStarsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  commentLabel: {
    fontSize: 15,
    fontFamily: Fonts.bold,
    color: '#2b2b2b',
    marginBottom: 12,
  },
  commentInput: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e5e5',
    padding: 14,
    fontSize: 15,
    fontFamily: Fonts.regular,
    color: '#2b2b2b',
    minHeight: 120,
    marginBottom: 16,
  },
  submitButton: {
    backgroundColor: '#f31938',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#cccccc',
  },
  submitButtonText: {
    fontSize: 16,
    fontFamily: Fonts.bold,
    color: '#ffffff',
  },
  existingReview: {
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  existingReviewComment: {
    fontSize: 15,
    fontFamily: Fonts.regular,
    color: '#4b4b4b',
    lineHeight: 22,
    marginTop: 12,
  },
  bottomSpacing: {
    height: 20,
  },
});
