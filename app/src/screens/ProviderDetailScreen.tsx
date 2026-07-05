import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  FlatList,
  TouchableOpacity,
  Dimensions,
  Modal,
  TextInput,
} from 'react-native';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import BaseLayout from '../components/BaseLayout';
import { Fonts } from '../hooks/useAppFonts';
import { RootStackParamList } from '../types/navigation';

type ProviderDetailRouteProp = RouteProp<RootStackParamList, 'ProviderDetail'>;
type ProviderDetailNavigationProp = NativeStackNavigationProp<RootStackParamList, 'ProviderDetail'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Review {
  id: string;
  reviewerName: string;
  reviewerImageUri: string;
  rating: number;
  comment: string;
  date: string;
}

interface ProviderData {
  id: string;
  name: string;
  type: 'caretaker' | 'hotel';
  description: string;
  rating: number;
  totalReviews: number;
  price: number;
  priceType: 'hour' | 'day';
  street: string;
  city: string;
  latitude: number;
  longitude: number;
  profileImageUri: string;
  photos: string[];
  experiencePhotos?: string[];
  certificates?: { id: string; name: string; imageUri: string }[];
  unavailableDates: string[]; // formato: 'YYYY-MM-DD'
  reviews: Review[];
}

// Mock data
const MOCK_PROVIDER: ProviderData = {
  id: 'provider-1',
  name: 'Casa da Bella',
  type: 'caretaker',
  description: 'Apaixonada por animais desde criança! Tenho experiência com todas as raças de cães e gatos. Meu apartamento é pet-friendly com quintal cercado e totalmente seguro. Ofereço passeios diários, alimentação controlada e muito carinho para seu pet.',
  rating: 4.8,
  totalReviews: 127,
  price: 32,
  priceType: 'hour',
  street: 'Rua das Flores, 123',
  city: 'São Paulo',
  latitude: -23.5505,
  longitude: -46.6333,
  profileImageUri: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400&q=80',
  photos: [
    'https://images.unsplash.com/photo-1560185007-5f0bb1866cab?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1556912173-46c336c7fd55?auto=format&fit=crop&w=1200&q=80',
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
  unavailableDates: ['2026-07-10', '2026-07-11', '2026-07-15', '2026-07-20', '2026-07-25'],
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
  ],
};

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

// Calendário customizado simples
function CustomCalendar({
  unavailableDates,
  selectedDates,
  onDateSelect,
  startDate,
  endDate,
}: Readonly<{
  unavailableDates: string[];
  selectedDates: string[];
  onDateSelect: (date: string) => void;
  startDate: string | null;
  endDate: string | null;
}>) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startDayOfWeek = firstDay.getDay();

    return { daysInMonth, startDayOfWeek, year, month };
  };

  const { daysInMonth, startDayOfWeek, year, month } = getDaysInMonth(currentMonth);

  const formatDate = (day: number) => {
    const m = (month + 1).toString().padStart(2, '0');
    const d = day.toString().padStart(2, '0');
    return `${year}-${m}-${d}`;
  };

  const isDateUnavailable = (day: number) => {
    const dateStr = formatDate(day);
    return unavailableDates.includes(dateStr);
  };

  const isDateSelected = (day: number) => {
    const dateStr = formatDate(day);
    return selectedDates.includes(dateStr);
  };

  const isPastDate = (day: number) => {
    const dateStr = formatDate(day);
    const today = new Date();
    const checkDate = new Date(dateStr);
    today.setHours(0, 0, 0, 0);
    return checkDate < today;
  };

  const handleDatePress = (day: number) => {
    if (isPastDate(day) || isDateUnavailable(day)) return;
    const dateStr = formatDate(day);
    onDateSelect(dateStr);
  };

  const changeMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentMonth);
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setCurrentMonth(newDate);
  };

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  // Criar array de dias incluindo espaços vazios para alinhamento
  const days = [];
  for (let i = 0; i < startDayOfWeek; i++) {
    days.push({ day: null, key: `empty-start-${i}` });
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push({ day: i, key: `day-${i}` });
  }

  return (
    <View style={styles.calendarContainer}>
      {/* Header do mês */}
      <View style={styles.calendarHeader}>
        <TouchableOpacity onPress={() => changeMonth('prev')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="chevron-back" size={24} color="#2b2b2b" />
        </TouchableOpacity>
        <Text style={styles.calendarMonthText}>
          {monthNames[month]} {year}
        </Text>
        <TouchableOpacity onPress={() => changeMonth('next')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="chevron-forward" size={24} color="#2b2b2b" />
        </TouchableOpacity>
      </View>

      {/* Dias da semana */}
      <View style={styles.weekDaysRow}>
        {weekDays.map((day) => (
          <View key={day} style={styles.weekDayCell}>
            <Text style={styles.weekDayText}>{day}</Text>
          </View>
        ))}
      </View>

      {/* Dias do mês */}
      <View style={styles.daysGrid}>
        {days.map((item) => {
          if (item.day === null) {
            return <View key={item.key} style={styles.dayCell} />;
          }

          const day = item.day;
          const dateStr = formatDate(day);
          const unavailable = isDateUnavailable(day);
          const selected = isDateSelected(day);
          const past = isPastDate(day);
          const disabled = unavailable || past;
          
          // Verificar se é data de início ou fim do range
          const isStart = startDate === dateStr;
          const isEnd = endDate === dateStr;
          const isInRange = startDate && endDate && dateStr > startDate && dateStr < endDate;

          return (
            <TouchableOpacity
              key={item.key}
              style={[
                styles.dayCell,
                selected && styles.dayCellSelected,
                disabled && styles.dayCellDisabled,
                isInRange && styles.dayCellInRange,
              ]}
              onPress={() => handleDatePress(day)}
              disabled={disabled}
            >
              <Text
                style={[
                  styles.dayText,
                  selected && styles.dayTextSelected,
                  disabled && styles.dayTextDisabled,
                  (isStart || isEnd) && styles.dayTextRangeEdge,
                ]}
              >
                {day}
              </Text>
              {isStart && <Text style={styles.rangeLabel}>Início</Text>}
              {isEnd && <Text style={styles.rangeLabel}>Fim</Text>}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export default function ProviderDetailScreen() {
  const route = useRoute<ProviderDetailRouteProp>();
  const navigation = useNavigation<ProviderDetailNavigationProp>();
  const { providerId } = route.params;

  // Em produção, buscar dados da API usando providerId
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const provider = MOCK_PROVIDER;

  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState('');
  const [hoursQuantity, setHoursQuantity] = useState('8');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);

  // Função para calcular todas as datas entre duas datas
  const getDatesBetween = (start: string, end: string): string[] => {
    const dates: string[] = [];
    const startDateObj = new Date(start);
    const endDateObj = new Date(end);
    
    const currentDate = new Date(startDateObj);
    while (currentDate <= endDateObj) {
      const year = currentDate.getFullYear();
      const month = (currentDate.getMonth() + 1).toString().padStart(2, '0');
      const day = currentDate.getDate().toString().padStart(2, '0');
      dates.push(`${year}-${month}-${day}`);
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return dates;
  };

  const handleDateSelect = (date: string) => {
    if (provider.priceType === 'hour') {
      // Para hora, só pode selecionar uma data
      setSelectedDates([date]);
      setStartDate(null);
      setEndDate(null);
    } else if (!startDate || (startDate && endDate)) {
      // Primeira seleção ou reiniciar seleção
      setStartDate(date);
      setEndDate(null);
      setSelectedDates([date]);
    } else {
      // Segunda seleção - definir fim do range
      const start = new Date(startDate);
      const end = new Date(date);
      
      if (end < start) {
        // Se a segunda data for anterior à primeira, inverter
        setStartDate(date);
        setEndDate(startDate);
        setSelectedDates(getDatesBetween(date, startDate));
      } else {
        // Data final é posterior à inicial
        setEndDate(date);
        setSelectedDates(getDatesBetween(startDate, date));
      }
    }
  };

  const calculateTotal = useMemo(() => {
    if (selectedDates.length === 0) return 0;

    if (provider.priceType === 'hour') {
      // Para hora, usar quantidade de horas especificada
      const hours = Number.parseInt(hoursQuantity, 10) || 0;
      return provider.price * hours;
    } else {
      // Para dia, multiplicar pelo número de dias selecionados
      return provider.price * selectedDates.length;
    }
  }, [selectedDates, provider.price, provider.priceType, hoursQuantity]);

  const handleImagePress = (imageUri: string) => {
    setSelectedImage(imageUri);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedImage('');
  };

  const handleHirePress = () => {
    // Navegar para tela de confirmação de contratação ou checkout
    console.log('Contratar serviço', { providerId, selectedDates, total: calculateTotal });
  };

  const handleChatPress = () => {
    navigation.navigate('ChatConversation', {
      conversationId: provider.id,
      userName: provider.name,
      userImageUri: provider.profileImageUri,
    });
  };

  return (
    <View style={styles.container}>
      {/* Slider de fotos full-width - FORA do BaseLayout */}
      <View style={styles.photoSliderContainer}>
        <FlatList
          data={provider.photos}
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
        {/* Indicador de páginas */}
        <View style={styles.photoIndicator}>
          {provider.photos.map((photo) => (
            <View
              key={`indicator-${photo}`}
              style={[
                styles.photoIndicatorDot,
                currentPhotoIndex === provider.photos.indexOf(photo) && styles.photoIndicatorDotActive,
              ]}
            />
          ))}
        </View>
      </View>

      <BaseLayout>
        <View style={styles.contentWrapper}>

          {/* Nome e avaliação */}
          <View style={styles.headerInfo}>
            <Text style={styles.providerName}>{provider.name}</Text>
            <View style={styles.ratingRow}>
              <StarRating rating={provider.rating} size={18} />
              <Text style={styles.ratingText}>
                {provider.rating.toFixed(1)} ({provider.totalReviews} avaliações)
              </Text>
            </View>
          </View>

          {/* Descrição */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Sobre</Text>
            <Text style={styles.description}>{provider.description}</Text>
          </View>

          {/* Localização */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Localização</Text>
            <View style={styles.locationRow}>
              <Ionicons name="location" size={20} color="#f31938" />
              <Text style={styles.locationText}>
                {provider.street}, {provider.city}
              </Text>
            </View>
            {/* Placeholder para mapa */}
            <View style={styles.mapPlaceholder}>
              <Ionicons name="map" size={48} color="#9b9b9b" />
              <Text style={styles.mapPlaceholderText}>Mapa em desenvolvimento</Text>
            </View>
          </View>

          {/* Falar com o prestador */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Falar com {provider.name.split(' ')[0]}</Text>
            <View style={styles.chatSection}>
              <Image
                source={{ uri: provider.profileImageUri }}
                style={styles.chatProfileImage}
              />
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleChatPress}
                style={styles.chatButton}
              >
                <Ionicons name="chatbubble" size={20} color="#ffffff" style={styles.chatIcon} />
                <Text style={styles.chatButtonText}>Iniciar conversa</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Calendário e preço */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Selecione a data</Text>
            {provider.priceType === 'day' && (
              <Text style={styles.calendarHint}>
                Selecione a data de início e depois a data de fim
              </Text>
            )}
            <CustomCalendar
              unavailableDates={provider.unavailableDates}
              selectedDates={selectedDates}
              onDateSelect={handleDateSelect}
              startDate={startDate}
              endDate={endDate}
            />

            {/* Inputs de horário para cobrança por hora */}
            {provider.priceType === 'hour' && selectedDates.length > 0 && (
              <View style={styles.timeInputsContainer}>
                <Text style={styles.timeInputLabel}>Horário do serviço</Text>
                <View style={styles.timeInputsRow}>
                  <View style={styles.timeInputWrapper}>
                    <Text style={styles.timeInputSmallLabel}>De:</Text>
                    <TextInput
                      style={styles.timeInput}
                      value={startTime}
                      onChangeText={setStartTime}
                      placeholder="09:00"
                      keyboardType="numbers-and-punctuation"
                    />
                  </View>
                  <View style={styles.timeInputWrapper}>
                    <Text style={styles.timeInputSmallLabel}>Até:</Text>
                    <TextInput
                      style={styles.timeInput}
                      value={endTime}
                      onChangeText={setEndTime}
                      placeholder="17:00"
                      keyboardType="numbers-and-punctuation"
                    />
                  </View>
                  <View style={styles.timeInputWrapper}>
                    <Text style={styles.timeInputSmallLabel}>Horas:</Text>
                    <TextInput
                      style={styles.timeInput}
                      value={hoursQuantity}
                      onChangeText={setHoursQuantity}
                      placeholder="8"
                      keyboardType="numeric"
                    />
                  </View>
                </View>
              </View>
            )}

            {selectedDates.length > 0 && (
              <View style={styles.priceCalculation}>
                {Boolean(provider.priceType === 'day' && startDate && endDate) && (
                  <View style={styles.dateRangeInfo}>
                    <View style={styles.dateRangeRow}>
                      <Text style={styles.dateRangeLabel}>Data de início:</Text>
                      <Text style={styles.dateRangeValue}>
                        {startDate ? new Date(startDate).toLocaleDateString('pt-BR') : ''}
                      </Text>
                    </View>
                    <View style={styles.dateRangeRow}>
                      <Text style={styles.dateRangeLabel}>Data de fim:</Text>
                      <Text style={styles.dateRangeValue}>
                        {endDate ? new Date(endDate).toLocaleDateString('pt-BR') : ''}
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.clearDatesButton}
                      onPress={() => {
                        setStartDate(null);
                        setEndDate(null);
                        setSelectedDates([]);
                      }}
                    >
                      <Ionicons name="close-circle" size={16} color="#f31938" />
                      <Text style={styles.clearDatesText}>Limpar seleção</Text>
                    </TouchableOpacity>
                  </View>
                )}
                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>
                    {provider.priceType === 'hour' ? 'Valor por hora:' : 'Valor por dia:'}
                  </Text>
                  <Text style={styles.priceValue}>R$ {provider.price.toFixed(2)}</Text>
                </View>
                {provider.priceType === 'hour' && (
                  <View style={styles.priceRow}>
                    <Text style={styles.priceLabel}>Quantidade de horas:</Text>
                    <Text style={styles.priceValue}>{hoursQuantity}h</Text>
                  </View>
                )}
                {provider.priceType === 'day' && (
                  <View style={styles.priceRow}>
                    <Text style={styles.priceLabel}>Quantidade de dias:</Text>
                    <Text style={styles.priceValue}>{selectedDates.length}</Text>
                  </View>
                )}
                <View style={styles.priceRow}>
                  <Text style={styles.priceLabelBold}>Total:</Text>
                  <Text style={styles.priceTotalValue}>R$ {calculateTotal.toFixed(2)}</Text>
                </View>
              </View>
            )}
          </View>

          {/* Avaliações - Slider horizontal */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Avaliações ({provider.totalReviews})</Text>
            <FlatList
              data={provider.reviews}
              horizontal
              showsHorizontalScrollIndicator={false}
              renderItem={({ item }) => <ReviewCard review={item} />}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.reviewsList}
            />
          </View>

          {/* Fotos de experiência */}
          {Boolean(provider.experiencePhotos && provider.experiencePhotos.length > 0) && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Fotos de Experiências</Text>
              <FlatList
                data={provider.experiencePhotos}
                horizontal
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() => handleImagePress(item)}
                  >
                    <Image source={{ uri: item }} style={styles.experiencePhoto} />
                  </TouchableOpacity>
                )}
                keyExtractor={(item, index) => `experience-${index}`}
                contentContainerStyle={styles.experiencePhotosList}
              />
            </View>
          )}

          {/* Certificados */}
          {Boolean(provider.certificates && provider.certificates.length > 0) && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Certificados</Text>
              <FlatList
                data={provider.certificates}
                horizontal
                showsHorizontalScrollIndicator={false}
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
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.certificatesList}
              />
            </View>
          )}

          {/* Espaçamento para o botão flutuante */}
          <View style={styles.bottomSpacing} />
        </View>
      </BaseLayout>

      {/* Botão flutuante "Contratar" */}
      <View style={styles.floatingButtonContainer}>
        <View style={styles.floatingButtonDivider} />
        <TouchableOpacity
          style={[
            styles.floatingButton,
            selectedDates.length === 0 && styles.floatingButtonDisabled,
          ]}
          onPress={handleHirePress}
          disabled={selectedDates.length === 0}
          activeOpacity={0.9}
        >
          <Text style={styles.floatingButtonText}>Contratar</Text>
        </TouchableOpacity>
      </View>

      {/* Modal para visualização de imagens */}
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  contentWrapper: {
    paddingBottom: 100, // Espaço para o botão flutuante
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
    marginBottom: 8,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 2,
  },
  ratingText: {
    fontSize: 15,
    fontFamily: Fonts.medium,
    color: '#6b6b6b',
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
  calendarHint: {
    fontSize: 13,
    fontFamily: Fonts.regular,
    color: '#6b6b6b',
    marginBottom: 12,
    fontStyle: 'italic',
  },
  description: {
    fontSize: 15,
    fontFamily: Fonts.regular,
    color: '#4b4b4b',
    lineHeight: 22,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  locationText: {
    fontSize: 15,
    fontFamily: Fonts.medium,
    color: '#2b2b2b',
    flex: 1,
  },
  mapPlaceholder: {
    height: 180,
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapPlaceholderText: {
    fontSize: 14,
    fontFamily: Fonts.medium,
    color: '#9b9b9b',
    marginTop: 8,
  },
  chatSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 16,
    gap: 16,
  },
  chatProfileImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#e5e5e5',
  },
  chatButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f31938',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    gap: 8,
  },
  chatIcon: {
    marginRight: 4,
  },
  chatButtonText: {
    fontSize: 15,
    fontFamily: Fonts.bold,
    color: '#ffffff',
  },
  calendarContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  calendarMonthText: {
    fontSize: 16,
    fontFamily: Fonts.bold,
    color: '#2b2b2b',
  },
  weekDaysRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekDayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  weekDayText: {
    fontSize: 12,
    fontFamily: Fonts.medium,
    color: '#6b6b6b',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  dayCellSelected: {
    backgroundColor: '#f31938',
    borderRadius: 8,
  },
  dayCellInRange: {
    backgroundColor: 'rgba(243, 25, 56, 0.2)',
    borderRadius: 8,
  },
  dayCellDisabled: {
    opacity: 0.3,
  },
  dayText: {
    fontSize: 14,
    fontFamily: Fonts.medium,
    color: '#2b2b2b',
  },
  dayTextSelected: {
    color: '#ffffff',
    fontFamily: Fonts.bold,
  },
  dayTextRangeEdge: {
    color: '#ffffff',
    fontFamily: Fonts.bold,
  },
  dayTextDisabled: {
    color: '#9b9b9b',
  },
  rangeLabel: {
    fontSize: 8,
    fontFamily: Fonts.medium,
    color: '#ffffff',
    position: 'absolute',
    bottom: 2,
  },
  priceCalculation: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
  },
  dateRangeInfo: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  dateRangeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  dateRangeLabel: {
    fontSize: 14,
    fontFamily: Fonts.medium,
    color: '#4b4b4b',
  },
  dateRangeValue: {
    fontSize: 14,
    fontFamily: Fonts.bold,
    color: '#2b2b2b',
  },
  clearDatesButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  clearDatesText: {
    fontSize: 13,
    fontFamily: Fonts.medium,
    color: '#f31938',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  priceLabel: {
    fontSize: 14,
    fontFamily: Fonts.regular,
    color: '#4b4b4b',
  },
  priceValue: {
    fontSize: 14,
    fontFamily: Fonts.medium,
    color: '#2b2b2b',
  },
  priceLabelBold: {
    fontSize: 16,
    fontFamily: Fonts.bold,
    color: '#2b2b2b',
  },
  priceTotalValue: {
    fontSize: 18,
    fontFamily: Fonts.bold,
    color: '#f31938',
  },
  priceNote: {
    fontSize: 12,
    fontFamily: Fonts.regular,
    color: '#6b6b6b',
    fontStyle: 'italic',
    marginTop: 4,
  },
  timeInputsContainer: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
  },
  timeInputLabel: {
    fontSize: 15,
    fontFamily: Fonts.bold,
    color: '#2b2b2b',
    marginBottom: 12,
  },
  timeInputsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  timeInputWrapper: {
    flex: 1,
  },
  timeInputSmallLabel: {
    fontSize: 13,
    fontFamily: Fonts.medium,
    color: '#4b4b4b',
    marginBottom: 6,
  },
  timeInput: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e5e5',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: Fonts.medium,
    color: '#2b2b2b',
  },
  reviewsList: {
    gap: 12,
    paddingRight: 20,
  },
  reviewCard: {
    width: 290,
    backgroundColor: '#ffffff',
    borderRadius: 12,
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
  experiencePhotosList: {
    gap: 12,
    paddingRight: 20,
  },
  experiencePhoto: {
    width: 200,
    height: 200,
    borderRadius: 12,
    backgroundColor: '#f2f2f2',
  },
  certificatesList: {
    gap: 12,
    paddingRight: 20,
  },
  certificateCard: {
    width: 160,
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
  bottomSpacing: {
    height: 20,
  },
  floatingButtonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    paddingBottom: 0,
  },
  floatingButtonDivider: {
    height: 1,
    backgroundColor: '#ffffff',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  floatingButton: {
    backgroundColor: '#f31938',
    paddingVertical: 16,
    marginHorizontal: 20,
    marginVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  floatingButtonDisabled: {
    backgroundColor: '#cccccc',
  },
  floatingButtonText: {
    fontSize: 16,
    fontFamily: Fonts.bold,
    color: '#ffffff',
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
});
