import React, { useRef, useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import BaseLayout from '../components/BaseLayout';
import { Fonts } from '../hooks/useAppFonts';
import { RootStackParamList } from '../types/navigation';

type UserProfileRouteProp = RouteProp<RootStackParamList, 'UserProfile'>;

interface Review {
  id: string;
  reviewerName: string;
  reviewerImageUri: string;
  rating: number;
  comment: string;
  date: string;
}

// Mock data - em produção viria da API
const MOCK_USER_DATA = {
  description: 'Apaixonada por animais desde criança! Tenho experiência com todas as raças de cães e gatos. Meu apartamento é pet-friendly com quintal cercado e totalmente seguro.',
  rating: 4.8,
  totalReviews: 127,
  memberSince: new Date('2024-01-15'), // Anos/meses no app
  localPhotos: [
    'https://images.unsplash.com/photo-1560185007-5f0bb1866cab?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1556912173-46c336c7fd55?auto=format&fit=crop&w=800&q=80',
  ],
  experiencePhotos: [
    'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=800&q=80',
  ],
  certificates: [
    { id: '1', name: 'Curso de Adestramento Canino', imageUri: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80' },
    { id: '2', name: 'Primeiros Socorros Veterinários', imageUri: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80' },
  ],
  reviews: [
    {
      id: '1',
      reviewerName: 'Ana Paula',
      reviewerImageUri: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
      rating: 5,
      comment: 'Excelente profissional! Meu cachorro adorou ficar com ela. Super atenciosa e enviou fotos todos os dias.',
      date: '02/07/2026',
    },
    {
      id: '2',
      reviewerName: 'Carlos Silva',
      reviewerImageUri: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
      rating: 5,
      comment: 'Minha gata é muito medrosa, mas ela conseguiu criar um vínculo incrível. Recomendo!',
      date: '28/06/2026',
    },
    {
      id: '3',
      reviewerName: 'Juliana Costa',
      reviewerImageUri: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400&q=80',
      rating: 4,
      comment: 'Muito boa! Apenas achei que poderia ter enviado mais atualizações durante o período.',
      date: '15/06/2026',
    },
    {
      id: '4',
      reviewerName: 'Roberto Lima',
      reviewerImageUri: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
      rating: 5,
      comment: 'Perfeita! Meu pet voltou feliz e bem cuidado. Com certeza voltarei a contratar.',
      date: '10/06/2026',
    },
    {
      id: '5',
      reviewerName: 'Fernanda Oliveira',
      reviewerImageUri: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=800&q=80',
      rating: 5,
      comment: 'Profissional excelente, super carinhosa e cuidadosa com os animais!',
      date: '05/06/2026',
    },
  ],
};

function calculateMembershipDuration(joinDate: Date): string {
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - joinDate.getTime());
  const diffMonths = Math.floor(diffTime / (1000 * 60 * 60 * 24 * 30));
  
  if (diffMonths < 12) {
    return `${diffMonths} ${diffMonths === 1 ? 'mês' : 'meses'} no app`;
  }
  
  const years = Math.floor(diffMonths / 12);
  const remainingMonths = diffMonths % 12;
  
  if (remainingMonths === 0) {
    return `${years} ${years === 1 ? 'ano' : 'anos'} no app`;
  }
  
  return `${years} ${years === 1 ? 'ano' : 'anos'} e ${remainingMonths} ${remainingMonths === 1 ? 'mês' : 'meses'} no app`;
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

function ReviewCard({ review }: Readonly<{ review: Review }>) {
  return (
    <View style={styles.reviewCard}>
      <View style={styles.reviewHeader}>
        <Image source={{ uri: review.reviewerImageUri }} style={styles.reviewerAvatar} />
        <View style={styles.reviewerInfo}>
          <Text style={styles.reviewerName}>{review.reviewerName}</Text>
          <Text style={styles.reviewDate}>{review.date}</Text>
        </View>
        <StarRating rating={review.rating} size={14} />
      </View>
      <Text style={styles.reviewComment}>{review.comment}</Text>
    </View>
  );
}

export default function UserProfileScreen() {
  const route = useRoute<UserProfileRouteProp>();
  const { userName, userImageUri } = route.params;
  const reviewsScrollRef = useRef<FlatList>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string>('');

  const membershipDuration = calculateMembershipDuration(MOCK_USER_DATA.memberSince);

  const handleImagePress = (imageUri: string) => {
    setSelectedImage(imageUri);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedImage('');
  };

  return (
    <BaseLayout>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <Image source={{ uri: userImageUri }} style={styles.profileImage} />
          
          {/* Rating */}
          <View style={styles.ratingContainer}>
            <StarRating rating={MOCK_USER_DATA.rating} size={20} />
            <Text style={styles.ratingText}>
              {MOCK_USER_DATA.rating.toFixed(1)} ({MOCK_USER_DATA.totalReviews} avaliações)
            </Text>
          </View>

          {/* Name */}
          <Text style={styles.userName}>{userName}</Text>

          {/* Membership Duration */}
          <View style={styles.membershipBadge}>
            <Ionicons name="time-outline" size={16} color="#6b6b6b" />
            <Text style={styles.membershipText}>{membershipDuration}</Text>
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sobre</Text>
          <Text style={styles.description}>{MOCK_USER_DATA.description}</Text>
        </View>

        {/* Reviews Carousel */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Avaliações ({MOCK_USER_DATA.totalReviews})
          </Text>
          
          <FlatList
            ref={reviewsScrollRef}
            data={MOCK_USER_DATA.reviews}
            keyExtractor={item => item.id}
            renderItem={({ item }) => <ReviewCard review={item} />}
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={310}
            decelerationRate="fast"
            contentContainerStyle={styles.reviewsList}
          />
        </View>

        {/* Local Photos */}
        {Boolean(MOCK_USER_DATA.localPhotos.length) && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Fotos do Local</Text>
            <FlatList
              data={MOCK_USER_DATA.localPhotos}
              keyExtractor={(item, index) => `local-${index}`}
              renderItem={({ item }) => (
                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={() => handleImagePress(item)}
                >
                  <Image source={{ uri: item }} style={styles.photoItem} />
                </TouchableOpacity>
              )}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.photosList}
            />
          </View>
        )}

        {/* Experience Photos */}
        {Boolean(MOCK_USER_DATA.experiencePhotos.length) && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Fotos de Experiências</Text>
            <FlatList
              data={MOCK_USER_DATA.experiencePhotos}
              keyExtractor={(item, index) => `experience-${index}`}
              renderItem={({ item }) => (
                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={() => handleImagePress(item)}
                >
                  <Image source={{ uri: item }} style={styles.photoItem} />
                </TouchableOpacity>
              )}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.photosList}
            />
          </View>
        )}

        {/* Certificates */}
        {Boolean(MOCK_USER_DATA.certificates.length) && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Certificados</Text>
            <FlatList
              data={MOCK_USER_DATA.certificates}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={() => handleImagePress(item.imageUri)}
                  style={styles.certificateCard}
                >
                  <Image source={{ uri: item.imageUri }} style={styles.certificateImage} />
                  <View style={styles.certificateOverlay}>
                    <Ionicons name="document-text" size={32} color="#ffffff" />
                  </View>
                  <Text style={styles.certificateName} numberOfLines={2}>
                    {item.name}
                  </Text>
                </TouchableOpacity>
              )}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.photosList}
            />
          </View>
        )}

        {/* Bottom spacing */}
        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Image Modal */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={closeModal}
      >
        <View style={styles.modalContainer}>
          <TouchableOpacity
            style={styles.modalCloseArea}
            activeOpacity={1}
            onPress={closeModal}
          >
            <View style={styles.modalContent}>
              <Image
                source={{ uri: selectedImage }}
                style={styles.modalImage}
                resizeMode="contain"
              />
            </View>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.modalCloseButton}
            onPress={closeModal}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="close-circle" size={40} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </Modal>
    </BaseLayout>
  );
}

const styles = StyleSheet.create({
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#f2f2f2',
    marginBottom: 16,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 2,
  },
  ratingText: {
    fontSize: 14,
    fontFamily: Fonts.medium,
    color: '#6b6b6b',
  },
  userName: {
    fontSize: 24,
    fontFamily: Fonts.bold,
    color: '#2b2b2b',
    marginBottom: 8,
  },
  membershipBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#f8f8f8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  membershipText: {
    fontSize: 13,
    fontFamily: Fonts.medium,
    color: '#6b6b6b',
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: Fonts.bold,
    color: '#2b2b2b',
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    fontFamily: Fonts.regular,
    color: '#4b4b4b',
    lineHeight: 22,
  },
  reviewsList: {
    gap: 12,
    paddingRight: 20,
  },
  reviewCard: {
    width: 290,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  reviewerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f2f2f2',
    marginRight: 12,
  },
  reviewerInfo: {
    flex: 1,
  },
  reviewerName: {
    fontSize: 15,
    fontFamily: Fonts.bold,
    color: '#2b2b2b',
    marginBottom: 2,
  },
  reviewDate: {
    fontSize: 12,
    fontFamily: Fonts.regular,
    color: '#9b9b9b',
  },
  reviewComment: {
    fontSize: 14,
    fontFamily: Fonts.regular,
    color: '#4b4b4b',
    lineHeight: 20,
  },
  photosList: {
    gap: 12,
    paddingRight: 20,
  },
  photoItem: {
    width: 200,
    height: 200,
    borderRadius: 12,
    backgroundColor: '#f2f2f2',
  },
  certificateCard: {
    width: 160,
    marginRight: 12,
  },
  certificateImage: {
    width: 160,
    height: 160,
    borderRadius: 12,
    backgroundColor: '#f2f2f2',
  },
  certificateOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  certificateName: {
    fontSize: 13,
    fontFamily: Fonts.medium,
    color: '#2b2b2b',
    marginTop: 8,
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseArea: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalImage: {
    width: '90%',
    height: '80%',
  },
  modalCloseButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
  },
  bottomSpacing: {
    height: 40,
  },
});
