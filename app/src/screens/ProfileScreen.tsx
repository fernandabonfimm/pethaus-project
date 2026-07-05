import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  FlatList,
  Modal,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import BaseLayout from '../components/BaseLayout';
import { Fonts } from '../hooks/useAppFonts';
import RadioButton from '../components/RadioButton';

interface Pet {
  id: string;
  name: string;
  age: number;
  gender: 'male' | 'female';
  type: 'dog' | 'cat' | 'other';
  customType?: string;
  imageUri?: string;
}

interface Review {
  id: string;
  reviewerName: string;
  reviewerImageUri: string;
  rating: number;
  comment: string;
  date: string;
}

interface CreditCard {
  id: string;
  cardNumber: string;
  cardholderName: string;
  expiryDate: string;
  cvv: string;
  brand?: string;
}

interface UserData {
  name: string;
  phone: string;
  email: string;
  birthDate: string;
  profileImageUri: string;
}

// Mock data
const MOCK_USER_INITIAL: UserData = {
  name: 'João Silva',
  phone: '(11) 98765-4321',
  email: 'joao.silva@email.com',
  birthDate: '15/05/1990',
  profileImageUri: '', // Vazio para testar avatar default
};

const MOCK_PETS: Pet[] = [
  {
    id: '1',
    name: 'Rex',
    age: 3,
    gender: 'male',
    type: 'dog',
    imageUri: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: '2',
    name: 'Luna',
    age: 2,
    gender: 'female',
    type: 'cat',
    imageUri: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: '3',
    name: 'Bolt',
    age: 5,
    gender: 'male',
    type: 'dog',
    imageUri: 'https://images.unsplash.com/photo-1561037404-61cd46aa615b?auto=format&fit=crop&w=400&q=80',
  },
];

const MOCK_REVIEWS: Review[] = [
  {
    id: '1',
    reviewerName: 'Maria Santos',
    reviewerImageUri: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
    rating: 5,
    comment: 'Excelente profissional! Muito atenciosa com meus pets.',
    date: '02/07/2026',
  },
  {
    id: '2',
    reviewerName: 'Pedro Costa',
    reviewerImageUri: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    rating: 4,
    comment: 'Ótimo serviço, recomendo!',
    date: '28/06/2026',
  },
  {
    id: '3',
    reviewerName: 'Ana Paula',
    reviewerImageUri: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400&q=80',
    rating: 5,
    comment: 'Super cuidadosa e profissional. Voltarei com certeza!',
    date: '15/06/2026',
  },
];

function StarRating({ rating, size = 14 }: Readonly<{ rating: number; size?: number }>) {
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
      <Text style={styles.reviewComment} numberOfLines={3}>
        {review.comment}
      </Text>
    </View>
  );
}

function PetCard({ pet }: Readonly<{ pet: Pet }>) {
  const getTypeLabel = (pet: Pet) => {
    if (pet.type === 'other' && pet.customType) {
      return pet.customType;
    }
    const labels = {
      dog: 'Cachorro',
      cat: 'Gato',
      other: 'Outro',
    };
    return labels[pet.type];
  };

  const getGenderIcon = (gender: Pet['gender']) => {
    return gender === 'male' ? 'male' : 'female';
  };

  return (
    <View style={styles.petCard}>
      <Image
        source={
          pet.imageUri
            ? { uri: pet.imageUri }
            : require('../assets/images/logocanine.png')
        }
        style={styles.petImage}
      />
      <View style={styles.petInfo}>
        <Text style={styles.petName}>{pet.name}</Text>
        <View style={styles.petDetailsRow}>
          <Text style={styles.petDetail}>{pet.age} anos</Text>
          <View style={styles.petDetailDot} />
          <Ionicons
            name={getGenderIcon(pet.gender)}
            size={14}
            color={pet.gender === 'male' ? '#21aaf1' : '#f31938'}
          />
          <View style={styles.petDetailDot} />
          <Text style={styles.petDetail}>{getTypeLabel(pet)}</Text>
        </View>
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const [userData, setUserData] = useState<UserData>(MOCK_USER_INITIAL);
  const [profileImage, setProfileImage] = useState(MOCK_USER_INITIAL.profileImageUri);
  const [pets, setPets] = useState<Pet[]>(MOCK_PETS);
  const [creditCards, setCreditCards] = useState<CreditCard[]>([]);
  const [petPage, setPetPage] = useState(0);
  const [cardPage, setCardPage] = useState(0);
  const petsPerPage = 2;
  const cardsPerPage = 1;

  // Modal states
  const [addPetModalVisible, setAddPetModalVisible] = useState(false);
  const [addCardModalVisible, setAddCardModalVisible] = useState(false);
  const [editProfileModalVisible, setEditProfileModalVisible] = useState(false);

  // Add Pet form states
  const [newPetPhoto, setNewPetPhoto] = useState('');
  const [newPetName, setNewPetName] = useState('');
  const [newPetAge, setNewPetAge] = useState('');
  const [newPetType, setNewPetType] = useState<Pet['type']>('dog');
  const [newPetCustomType, setNewPetCustomType] = useState('');
  const [newPetGender, setNewPetGender] = useState<Pet['gender']>('male');

  // Add Card form states
  const [newCardNumber, setNewCardNumber] = useState('');
  const [newCardholderName, setNewCardholderName] = useState('');
  const [newCardExpiry, setNewCardExpiry] = useState('');
  const [newCardCVV, setNewCardCVV] = useState('');

  // Edit Profile form states
  const [editName, setEditName] = useState(userData.name);
  const [editPhone, setEditPhone] = useState(userData.phone);
  const [editBirthDate, setEditBirthDate] = useState(userData.birthDate);

  const totalReviews = MOCK_REVIEWS.length;
  const averageRating =
    MOCK_REVIEWS.reduce((sum, review) => sum + review.rating, 0) / totalReviews;

  const paginatedPets = pets.slice(
    petPage * petsPerPage,
    (petPage + 1) * petsPerPage
  );

  const totalPetPages = Math.ceil(pets.length / petsPerPage);

  const paginatedCards = creditCards.slice(
    cardPage * cardsPerPage,
    (cardPage + 1) * cardsPerPage
  );

  const totalCardPages = Math.ceil(creditCards.length / cardsPerPage);

  const handleChangePhoto = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (permissionResult.granted === false) {
      alert('Permissão para acessar a galeria é necessária!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setProfileImage(result.assets[0].uri);
    }
  };

  // Pet pagination
  const handleNextPetPage = () => {
    if (petPage < totalPetPages - 1) {
      setPetPage(petPage + 1);
    }
  };

  const handlePreviousPetPage = () => {
    if (petPage > 0) {
      setPetPage(petPage - 1);
    }
  };

  // Card pagination
  const handleNextCardPage = () => {
    if (cardPage < totalCardPages - 1) {
      setCardPage(cardPage + 1);
    }
  };

  const handlePreviousCardPage = () => {
    if (cardPage > 0) {
      setCardPage(cardPage - 1);
    }
  };

  // Pet form handlers
  const handleSelectPetPhoto = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (permissionResult.granted === false) {
      alert('Permissão para acessar a galeria é necessária!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setNewPetPhoto(result.assets[0].uri);
    }
  };

  const handleSubmitPet = () => {
    if (!newPetName.trim() || !newPetAge) {
      alert('Preencha o nome e a idade do pet');
      return;
    }

    if (newPetType === 'other' && !newPetCustomType.trim()) {
      alert('Digite o tipo do pet');
      return;
    }

    const newPet: Pet = {
      id: Date.now().toString(),
      name: newPetName.trim(),
      age: Number.parseInt(newPetAge, 10),
      gender: newPetGender,
      type: newPetType,
      customType: newPetType === 'other' ? newPetCustomType.trim() : undefined,
      imageUri: newPetPhoto,
    };

    setPets([...pets, newPet]);
    
    // Reset form
    setNewPetPhoto('');
    setNewPetName('');
    setNewPetAge('');
    setNewPetType('dog');
    setNewPetCustomType('');
    setNewPetGender('male');
    setAddPetModalVisible(false);
  };

  const handleCancelAddPet = () => {
    // Reset form
    setNewPetPhoto('');
    setNewPetName('');
    setNewPetAge('');
    setNewPetType('dog');
    setNewPetCustomType('');
    setNewPetGender('male');
    setAddPetModalVisible(false);
  };

  // Card form handlers
  const formatCardNumber = (text: string) => {
    const cleaned = text.replace(/\s/g, '');
    const match = cleaned.match(/.{1,4}/g);
    return match ? match.join(' ') : cleaned;
  };

  const formatExpiryDate = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length >= 2) {
      return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`;
    }
    return cleaned;
  };

  const handleSubmitCard = () => {
    if (!newCardNumber || !newCardholderName || !newCardExpiry || !newCardCVV) {
      alert('Preencha todos os dados do cartão');
      return;
    }

    if (newCardNumber.replace(/\s/g, '').length !== 16) {
      alert('Número do cartão deve ter 16 dígitos');
      return;
    }

    if (newCardCVV.length !== 3) {
      alert('CVV deve ter 3 dígitos');
      return;
    }

    const newCard: CreditCard = {
      id: Date.now().toString(),
      cardNumber: newCardNumber,
      cardholderName: newCardholderName.trim(),
      expiryDate: newCardExpiry,
      cvv: newCardCVV,
    };

    setCreditCards([...creditCards, newCard]);
    
    // Reset form
    setNewCardNumber('');
    setNewCardholderName('');
    setNewCardExpiry('');
    setNewCardCVV('');
    setAddCardModalVisible(false);
  };

  const handleCancelAddCard = () => {
    // Reset form
    setNewCardNumber('');
    setNewCardholderName('');
    setNewCardExpiry('');
    setNewCardCVV('');
    setAddCardModalVisible(false);
  };

  // Edit profile handlers
  const handleSubmitEditProfile = () => {
    if (!editName.trim() || !editPhone.trim() || !editBirthDate.trim()) {
      alert('Preencha todos os campos');
      return;
    }

    setUserData({
      ...userData,
      name: editName.trim(),
      phone: editPhone.trim(),
      birthDate: editBirthDate.trim(),
    });

    setEditProfileModalVisible(false);
  };

  const handleCancelEditProfile = () => {
    // Reset to current values
    setEditName(userData.name);
    setEditPhone(userData.phone);
    setEditBirthDate(userData.birthDate);
    setEditProfileModalVisible(false);
  };

  const handleAddPet = () => {
    setAddPetModalVisible(true);
  };

  const handleAddCard = () => {
    setAddCardModalVisible(true);
  };

  const handleEditProfile = () => {
    setEditName(userData.name);
    setEditPhone(userData.phone);
    setEditBirthDate(userData.birthDate);
    setEditProfileModalVisible(true);
  };

  return (
    <BaseLayout>
      {/* Foto de perfil flutuante */}
      <View style={styles.profilePhotoSection}>
        <View style={styles.profilePhotoWrapper}>
          {profileImage ? (
            <Image source={{ uri: profileImage }} style={styles.profilePhoto} />
          ) : (
            <View style={styles.defaultAvatar}>
              <Ionicons name="person" size={60} color="#9b9b9b" />
            </View>
          )}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleChangePhoto}
            style={styles.cameraButton}
          >
            <Ionicons name="camera" size={20} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Dados do usuário */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Informações pessoais</Text>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Ionicons name="person-outline" size={20} color="#6b6b6b" />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>Nome</Text>
              <Text style={styles.infoValue}>{userData.name}</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Ionicons name="call-outline" size={20} color="#6b6b6b" />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>Telefone</Text>
              <Text style={styles.infoValue}>{userData.phone}</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Ionicons name="mail-outline" size={20} color="#6b6b6b" />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>E-mail</Text>
              <Text style={styles.infoValue}>{userData.email}</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={20} color="#6b6b6b" />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>Data de nascimento</Text>
              <Text style={styles.infoValue}>{userData.birthDate}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Meus Pets */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Meus Pets</Text>
        <View style={styles.petsContainer}>
          {paginatedPets.map((pet) => (
            <PetCard key={pet.id} pet={pet} />
          ))}
        </View>

        {/* Paginação */}
        {totalPetPages > 1 && (
          <View style={styles.paginationContainer}>
            <TouchableOpacity
              onPress={handlePreviousPetPage}
              disabled={petPage === 0}
              style={[styles.paginationButton, petPage === 0 && styles.paginationButtonDisabled]}
            >
              <Ionicons
                name="chevron-back"
                size={20}
                color={petPage === 0 ? '#cccccc' : '#f31938'}
              />
            </TouchableOpacity>
            <Text style={styles.paginationText}>
              {petPage + 1} de {totalPetPages}
            </Text>
            <TouchableOpacity
              onPress={handleNextPetPage}
              disabled={petPage === totalPetPages - 1}
              style={[
                styles.paginationButton,
                petPage === totalPetPages - 1 && styles.paginationButtonDisabled,
              ]}
            >
              <Ionicons
                name="chevron-forward"
                size={20}
                color={petPage === totalPetPages - 1 ? '#cccccc' : '#f31938'}
              />
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Meus Cartões */}
      {creditCards.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Meus Cartões</Text>
          <View style={styles.cardsContainer}>
            {paginatedCards.map((card) => (
              <View key={card.id} style={styles.cardItem}>
                <View style={styles.cardIconContainer}>
                  <Ionicons name="card" size={32} color="#f31938" />
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardNumber}>
                    •••• •••• •••• {card.cardNumber.slice(-4)}
                  </Text>
                  <Text style={styles.cardHolder}>{card.cardholderName}</Text>
                  <Text style={styles.cardExpiry}>Validade: {card.expiryDate}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* Paginação de cartões */}
          {totalCardPages > 1 && (
            <View style={styles.paginationContainer}>
              <TouchableOpacity
                onPress={handlePreviousCardPage}
                disabled={cardPage === 0}
                style={[styles.paginationButton, cardPage === 0 && styles.paginationButtonDisabled]}
              >
                <Ionicons
                  name="chevron-back"
                  size={20}
                  color={cardPage === 0 ? '#cccccc' : '#f31938'}
                />
              </TouchableOpacity>
              <Text style={styles.paginationText}>
                {cardPage + 1} de {totalCardPages}
              </Text>
              <TouchableOpacity
                onPress={handleNextCardPage}
                disabled={cardPage === totalCardPages - 1}
                style={[
                  styles.paginationButton,
                  cardPage === totalCardPages - 1 && styles.paginationButtonDisabled,
                ]}
              >
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={cardPage === totalCardPages - 1 ? '#cccccc' : '#f31938'}
                />
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

      {/* Ações */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Ações</Text>
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleAddPet}
            style={styles.actionButton}
          >
            <Ionicons name="paw" size={24} color="#f31938" />
            <Text style={styles.actionButtonText}>Cadastrar Pet</Text>
            <Ionicons name="chevron-forward" size={20} color="#9b9b9b" />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleAddCard}
            style={styles.actionButton}
          >
            <Ionicons name="card" size={24} color="#f31938" />
            <Text style={styles.actionButtonText}>Cadastrar cartão</Text>
            <Ionicons name="chevron-forward" size={20} color="#9b9b9b" />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleEditProfile}
            style={styles.actionButton}
          >
            <Ionicons name="create" size={24} color="#f31938" />
            <Text style={styles.actionButtonText}>Editar Perfil</Text>
            <Ionicons name="chevron-forward" size={20} color="#9b9b9b" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Avaliações recebidas */}
      <View style={styles.section}>
        <View style={styles.reviewsHeader}>
          <Text style={styles.sectionTitle}>
            Avaliações recebidas ({totalReviews})
          </Text>
          <View style={styles.averageRatingContainer}>
            <StarRating rating={averageRating} size={16} />
            <Text style={styles.averageRatingText}>{averageRating.toFixed(1)}</Text>
          </View>
        </View>

        <FlatList
          data={MOCK_REVIEWS}
          horizontal
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => <ReviewCard review={item} />}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.reviewsList}
        />
      </View>

      <View style={styles.bottomSpacing} />

      {/* Modal: Cadastrar Pet */}
      <Modal
        visible={addPetModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={handleCancelAddPet}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={handleCancelAddPet}
            style={styles.modalOverlay}
          />
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Cadastrar Pet</Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Foto do Pet */}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleSelectPetPhoto}
                style={styles.petPhotoSelector}
              >
                {newPetPhoto ? (
                  <Image source={{ uri: newPetPhoto }} style={styles.petPhotoPreview} />
                ) : (
                  <View style={styles.petPhotoPlaceholder}>
                    <Ionicons name="camera" size={32} color="#9b9b9b" />
                    <Text style={styles.petPhotoPlaceholderText}>Adicionar foto</Text>
                  </View>
                )}
              </TouchableOpacity>

              {/* Nome */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Nome do pet *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: Rex"
                  value={newPetName}
                  onChangeText={setNewPetName}
                  placeholderTextColor="#9b9b9b"
                />
              </View>

              {/* Idade */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Idade (anos) *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: 3"
                  value={newPetAge}
                  onChangeText={setNewPetAge}
                  keyboardType="number-pad"
                  placeholderTextColor="#9b9b9b"
                />
              </View>

              {/* Tipo */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Tipo *</Text>
                <View style={styles.radioGroup}>
                  <RadioButton
                    label="Cachorro"
                    selected={newPetType === 'dog'}
                    onPress={() => setNewPetType('dog')}
                  />
                  <RadioButton
                    label="Gato"
                    selected={newPetType === 'cat'}
                    onPress={() => setNewPetType('cat')}
                  />
                  <RadioButton
                    label="Outro"
                    selected={newPetType === 'other'}
                    onPress={() => setNewPetType('other')}
                  />
                </View>
                {newPetType === 'other' && (
                  <TextInput
                    style={[styles.input, { marginTop: 12 }]}
                    placeholder="Digite o tipo do pet (ex: Tartaruga, Coelho...)"
                    value={newPetCustomType}
                    onChangeText={setNewPetCustomType}
                    placeholderTextColor="#9b9b9b"
                  />
                )}
              </View>

              {/* Sexo */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Sexo *</Text>
                <View style={styles.radioGroup}>
                  <RadioButton
                    label="Macho"
                    selected={newPetGender === 'male'}
                    onPress={() => setNewPetGender('male')}
                  />
                  <RadioButton
                    label="Fêmea"
                    selected={newPetGender === 'female'}
                    onPress={() => setNewPetGender('female')}
                  />
                </View>
              </View>

              {/* Botões */}
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleCancelAddPet}
                  style={[styles.modalButton, styles.modalButtonCancel]}
                >
                  <Text style={styles.modalButtonCancelText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleSubmitPet}
                  style={[styles.modalButton, styles.modalButtonSubmit]}
                >
                  <Text style={styles.modalButtonSubmitText}>Cadastrar</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal: Cadastrar Cartão */}
      <Modal
        visible={addCardModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={handleCancelAddCard}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={handleCancelAddCard}
            style={styles.modalOverlay}
          />
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Cadastrar Cartão</Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Número do cartão */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Número do cartão *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0000 0000 0000 0000"
                  value={newCardNumber}
                  onChangeText={(text) => {
                    const cleaned = text.replace(/\s/g, '');
                    if (cleaned.length <= 16) {
                      setNewCardNumber(formatCardNumber(cleaned));
                    }
                  }}
                  keyboardType="number-pad"
                  maxLength={19}
                  placeholderTextColor="#9b9b9b"
                />
              </View>

              {/* Nome no cartão */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Nome no cartão *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: JOÃO SILVA"
                  value={newCardholderName}
                  onChangeText={setNewCardholderName}
                  autoCapitalize="characters"
                  placeholderTextColor="#9b9b9b"
                />
              </View>

              {/* Validade e CVV */}
              <View style={styles.rowInputs}>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.inputLabel}>Validade *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="MM/AA"
                    value={newCardExpiry}
                    onChangeText={(text) => {
                      const cleaned = text.replace(/\D/g, '');
                      if (cleaned.length <= 4) {
                        setNewCardExpiry(formatExpiryDate(cleaned));
                      }
                    }}
                    keyboardType="number-pad"
                    maxLength={5}
                    placeholderTextColor="#9b9b9b"
                  />
                </View>

                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.inputLabel}>CVV *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="123"
                    value={newCardCVV}
                    onChangeText={setNewCardCVV}
                    keyboardType="number-pad"
                    maxLength={3}
                    secureTextEntry
                    placeholderTextColor="#9b9b9b"
                  />
                </View>
              </View>

              {/* Botões */}
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleCancelAddCard}
                  style={[styles.modalButton, styles.modalButtonCancel]}
                >
                  <Text style={styles.modalButtonCancelText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleSubmitCard}
                  style={[styles.modalButton, styles.modalButtonSubmit]}
                >
                  <Text style={styles.modalButtonSubmitText}>Cadastrar</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal: Editar Perfil */}
      <Modal
        visible={editProfileModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={handleCancelEditProfile}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={handleCancelEditProfile}
            style={styles.modalOverlay}
          />
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Editar Perfil</Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Nome */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Nome *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Digite seu nome"
                  value={editName}
                  onChangeText={setEditName}
                  placeholderTextColor="#9b9b9b"
                />
              </View>

              {/* Telefone */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Telefone *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="(00) 00000-0000"
                  value={editPhone}
                  onChangeText={setEditPhone}
                  keyboardType="phone-pad"
                  placeholderTextColor="#9b9b9b"
                />
              </View>

              {/* Data de nascimento */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Data de nascimento *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="DD/MM/AAAA"
                  value={editBirthDate}
                  onChangeText={setEditBirthDate}
                  placeholderTextColor="#9b9b9b"
                />
              </View>

              {/* E-mail (não editável) */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>E-mail</Text>
                <TextInput
                  style={[styles.input, styles.inputDisabled]}
                  value={userData.email}
                  editable={false}
                  placeholderTextColor="#9b9b9b"
                />
                <Text style={styles.inputHint}>O e-mail não pode ser alterado</Text>
              </View>

              {/* Botões */}
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleCancelEditProfile}
                  style={[styles.modalButton, styles.modalButtonCancel]}
                >
                  <Text style={styles.modalButtonCancelText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleSubmitEditProfile}
                  style={[styles.modalButton, styles.modalButtonSubmit]}
                >
                  <Text style={styles.modalButtonSubmitText}>Salvar</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </BaseLayout>
  );
}

const styles = StyleSheet.create({
  profilePhotoSection: {
    alignItems: 'center',
    marginBottom: 30,
    marginTop: 10,
  },
  profilePhotoWrapper: {
    position: 'relative',
  },
  profilePhoto: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#f2f2f2',
    borderWidth: 4,
    borderColor: '#ffffff',
  },
  defaultAvatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#e5e5e5',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#ffffff',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#f31938',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#ffffff',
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
  infoCard: {
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  infoTextContainer: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    fontFamily: Fonts.regular,
    color: '#6b6b6b',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 15,
    fontFamily: Fonts.medium,
    color: '#2b2b2b',
  },
  divider: {
    height: 1,
    backgroundColor: '#e5e5e5',
    marginVertical: 4,
  },
  petsContainer: {
    gap: 12,
  },
  petCard: {
    flexDirection: 'row',
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  petImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#e5e5e5',
    marginRight: 12,
  },
  petInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  petName: {
    fontSize: 16,
    fontFamily: Fonts.bold,
    color: '#2b2b2b',
    marginBottom: 6,
  },
  petDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  petDetail: {
    fontSize: 13,
    fontFamily: Fonts.regular,
    color: '#6b6b6b',
  },
  petDetailDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#9b9b9b',
  },
  paginationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    gap: 16,
  },
  paginationButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f8f8f8',
    borderWidth: 1,
    borderColor: '#e5e5e5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  paginationButtonDisabled: {
    backgroundColor: '#f2f2f2',
  },
  paginationText: {
    fontSize: 14,
    fontFamily: Fonts.medium,
    color: '#2b2b2b',
  },
  actionsContainer: {
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  actionButtonText: {
    flex: 1,
    fontSize: 15,
    fontFamily: Fonts.medium,
    color: '#2b2b2b',
  },
  reviewsHeader: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  averageRatingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  averageRatingText: {
    fontSize: 15,
    fontFamily: Fonts.bold,
    color: '#2b2b2b',
  },
  reviewsList: {
    gap: 12,
    paddingRight: 20,
  },
  reviewCard: {
    width: 290,
    backgroundColor: '#f8f8f8',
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
    backgroundColor: '#e5e5e5',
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
  starsRow: {
    flexDirection: 'row',
    gap: 2,
  },
  reviewComment: {
    fontSize: 14,
    fontFamily: Fonts.regular,
    color: '#4b4b4b',
    lineHeight: 20,
  },
  bottomSpacing: {
    height: 20,
  },
  // Card styles
  cardsContainer: {
    gap: 12,
  },
  cardItem: {
    flexDirection: 'row',
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  cardIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#ffe5e8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  cardNumber: {
    fontSize: 16,
    fontFamily: Fonts.bold,
    color: '#2b2b2b',
    marginBottom: 4,
  },
  cardHolder: {
    fontSize: 14,
    fontFamily: Fonts.medium,
    color: '#6b6b6b',
    marginBottom: 2,
  },
  cardExpiry: {
    fontSize: 13,
    fontFamily: Fonts.regular,
    color: '#9b9b9b',
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingBottom: 40,
    maxHeight: '85%',
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#e5e5e5',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontFamily: Fonts.bold,
    color: '#2b2b2b',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontFamily: Fonts.medium,
    color: '#2b2b2b',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    fontFamily: Fonts.regular,
    color: '#2b2b2b',
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  inputDisabled: {
    backgroundColor: '#f2f2f2',
    color: '#9b9b9b',
  },
  inputHint: {
    fontSize: 12,
    fontFamily: Fonts.regular,
    color: '#9b9b9b',
    marginTop: 6,
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 12,
  },
  radioGroup: {
    gap: 12,
  },
  petPhotoSelector: {
    alignItems: 'center',
    marginBottom: 24,
  },
  petPhotoPreview: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#f2f2f2',
  },
  petPhotoPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#f8f8f8',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#e5e5e5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  petPhotoPlaceholderText: {
    fontSize: 12,
    fontFamily: Fonts.regular,
    color: '#9b9b9b',
    marginTop: 6,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonCancel: {
    backgroundColor: '#f8f8f8',
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  modalButtonCancelText: {
    fontSize: 16,
    fontFamily: Fonts.bold,
    color: '#6b6b6b',
  },
  modalButtonSubmit: {
    backgroundColor: '#f31938',
  },
  modalButtonSubmitText: {
    fontSize: 16,
    fontFamily: Fonts.bold,
    color: '#ffffff',
  },
});
