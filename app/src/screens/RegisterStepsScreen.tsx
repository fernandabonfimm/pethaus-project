import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RootStackParamList } from '../types/navigation';
import CustomButton from '../components/CustomButton';
import CustomInput from '../components/CustomInput';
import StepIndicator from '../components/StepIndicator';
import RadioButton from '../components/RadioButton';
import DocumentPicker from '../components/DocumentPicker';
import AppAlert from '../components/AppAlert';
import Toast from '../components/Toast';
import { useAlert } from '../hooks/useAlert';
import { useToast } from '../hooks/useToast';
import { Fonts } from '../hooks/useAppFonts';
// import { authService } from '../services/authService';
import * as ExpoDocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';

type RegisterStepsScreenProps = NativeStackScreenProps<RootStackParamList, 'RegisterSteps'>;

export default function RegisterStepsScreen({ navigation, route }: RegisterStepsScreenProps) {
  const { alertState, dismiss, alert } = useAlert();
  const { toastState, toast, hide } = useToast();
  const { email } = route.params;
  
  // Estados do formulário
  const [currentStep, setCurrentStep] = useState(1);
  const [userType, setUserType] = useState<'tutor' | 'caretaker' | 'hotel' | null>(null);
  const [fullName, setFullName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  // Estados de erro dos campos
  const [errors, setErrors] = useState({
    fullName: false,
    birthDate: false,
    phone: false,
    password: false,
    confirmPassword: false,
    document: false,
    cpfCnpj: false,
    serviceLocation: false,
    petTypes: false,
    localPhotos: false,
    workDescription: false,
    priceType: false,
    price: false,
    streetName: false,
    addressNumber: false,
    city: false,
    zipCode: false,
  });

  const handleBirthDateChange = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, 8);
    let formatted = digits;
    if (digits.length > 4) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
    } else if (digits.length > 2) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    setBirthDate(formatted);
  };

  const handlePhoneChange = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, 11);
    let formatted = digits;
    if (digits.length > 10) {
      formatted = `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
    } else if (digits.length > 6) {
      formatted = `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    } else if (digits.length > 2) {
      formatted = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    } else if (digits.length > 0) {
      formatted = `(${digits}`;
    }
    setPhone(formatted);
  };
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [document, setDocument] = useState<ExpoDocumentPicker.DocumentPickerAsset | null>(null);
  const [cpfCnpj, setCpfCnpj] = useState('');

  // Step 4 - Informações profissionais do cuidador
  const [serviceLocation, setServiceLocation] = useState<'home' | 'local' | 'both' | null>(null);
  const [petTypes, setPetTypes] = useState<'dogs' | 'cats' | 'exotic' | 'all' | null>(null);
  const [localPhotos, setLocalPhotos] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const [experiencePhotos, setExperiencePhotos] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const [certificates, setCertificates] = useState<ExpoDocumentPicker.DocumentPickerAsset[]>([]);
  const [workDescription, setWorkDescription] = useState('');
  const [priceType, setPriceType] = useState<'hour' | 'day' | null>(null);
  const [price, setPrice] = useState('');
  const [streetName, setStreetName] = useState('');
  const [addressNumber, setAddressNumber] = useState('');
  const [city, setCity] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [complement, setComplement] = useState('');

  const handlePriceChange = (text: string) => {
    const digits = text.replace(/\D/g, '');
    if (digits) {
      const value = Number.parseInt(digits, 10) / 100;
      setPrice(value.toFixed(2).replace('.', ','));
    } else {
      setPrice('');
    }
  };

  const handleZipCodeChange = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, 8);
    if (digits.length > 5) {
      setZipCode(`${digits.slice(0, 5)}-${digits.slice(5)}`);
      return;
    }

    setZipCode(digits);
  };

  const pickImages = async (type: 'local' | 'experience') => {
    const currentPhotos = type === 'local' ? localPhotos : experiencePhotos;
    if (currentPhotos.length >= 5) {
      toast.warning('Você já adicionou o máximo de 5 fotos');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.8,
      selectionLimit: 5 - currentPhotos.length,
    });

    if (!result.canceled && result.assets) {
      if (type === 'local') {
        setLocalPhotos([...currentPhotos, ...result.assets]);
      } else {
        setExperiencePhotos([...currentPhotos, ...result.assets]);
      }
    }
  };

  const removeImage = (type: 'local' | 'experience', index: number) => {
    if (type === 'local') {
      setLocalPhotos(localPhotos.filter((_, i) => i !== index));
    } else {
      setExperiencePhotos(experiencePhotos.filter((_, i) => i !== index));
    }
  };

  const pickCertificates = async () => {
    const result = await ExpoDocumentPicker.getDocumentAsync({
      type: ['image/*', 'application/pdf'],
      multiple: true,
      copyToCacheDirectory: true,
    });

    if (!result.canceled && result.assets) {
      setCertificates([...certificates, ...result.assets]);
    }
  };

  const removeCertificate = (index: number) => {
    setCertificates(certificates.filter((_, i) => i !== index));
  };

  const handleCpfCnpjChange = (text: string) => {
    // Remove tudo que não é dígito
    const digits = text.replace(/\D/g, '');
    
    let formatted = '';
    
    if (digits.length <= 11) {
      // Máscara de CPF: 000.000.000-00
      formatted = digits
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    } else {
      // Máscara de CNPJ: 00.000.000/0000-00
      formatted = digits
        .slice(0, 14)
        .replace(/(\d{2})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1/$2')
        .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
    }
    
    setCpfCnpj(formatted);
  };

  // Consents — required for last step
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [isAdult, setIsAdult] = useState(false);
  const [acceptedLgpd, setAcceptedLgpd] = useState(false);

  const totalSteps = useMemo(() => {
    if (userType === 'caretaker' || userType === 'hotel') return 5;
    return 2;
  }, [userType]);

  // Converte DD/MM/YYYY para YYYY-MM-DD
  const convertDateToISO = (date: string): string => {
    const [day, month, year] = date.split('/');
    return `${year}-${month}-${day}`;
  };

  const handleContinue = () => {
    if (currentStep === 1) {
      if (userType === null) {
        toast.warning('Por favor, selecione uma opção');
        return;
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      // Reset errors
      const newErrors = {
        fullName: !fullName.trim(),
        birthDate: userType !== 'hotel' && (!birthDate.trim() || birthDate.length !== 10),
        phone: !phone.trim(),
        password: !password.trim() || password.length < 6,
        confirmPassword: !confirmPassword.trim() || password !== confirmPassword,
        document: false,
        cpfCnpj: false,
        serviceLocation: false,
        petTypes: false,
        localPhotos: false,
        workDescription: false,
        priceType: false,
        price: false,
        streetName: false,
        addressNumber: false,
        city: false,
        zipCode: false,
      };
      
      setErrors(newErrors);
      
      // Para hotel, não valida data de nascimento
      const requiredFields = userType === 'hotel'
        ? [fullName.trim(), phone.trim(), password.trim(), confirmPassword.trim()]
        : [fullName.trim(), birthDate.trim(), phone.trim(), password.trim(), confirmPassword.trim()];
      
      if (requiredFields.some(field => !field)) {
        toast.warning('Por favor, preencha todos os campos');
        return;
      }
      if (password !== confirmPassword) {
        toast.error('As senhas não coincidem');
        return;
      }
      if (password.length < 6) {
        toast.error('A senha deve ter no mínimo 6 caracteres');
        return;
      }
      if (userType !== 'hotel' && birthDate.length !== 10) {
        toast.error('Data de nascimento inválida');
        return;
      }
      
      // Clear errors if validation passes
      setErrors({
        fullName: false,
        birthDate: false,
        phone: false,
        password: false,
        confirmPassword: false,
        document: false,
        cpfCnpj: false,
        serviceLocation: false,
        petTypes: false,
        localPhotos: false,
        workDescription: false,
        priceType: false,
        price: false,
        streetName: false,
        addressNumber: false,
        city: false,
        zipCode: false,
      });
      
      if (userType === 'caretaker' || userType === 'hotel') {
        setCurrentStep(3);
      } else {
        if (!acceptedTerms || !isAdult || !acceptedLgpd) {
          toast.warning('Confirme todos os termos antes de continuar');
          return;
        }
        handleFinish();
      }
    } else if (currentStep === 3) {
      // Validação de CPF/CNPJ
      const isCpfValid = cpfCnpj.length === 14; // 000.000.000-00
      const isCnpjValid = cpfCnpj.length === 18; // 00.000.000/0000-00
      const isDocumentValid = isCpfValid || isCnpjValid;
      
      // Hotel precisa de CNPJ, cuidador pode ter CPF ou CNPJ
      const isValidForUserType = userType === 'hotel' ? isCnpjValid : isDocumentValid;
      
      const newErrors = {
        fullName: false,
        birthDate: false,
        phone: false,
        password: false,
        confirmPassword: false,
        document: !document,
        cpfCnpj: !isValidForUserType,
        serviceLocation: false,
        petTypes: false,
        localPhotos: false,
        workDescription: false,
        priceType: false,
        price: false,
        streetName: false,
        addressNumber: false,
        city: false,
        zipCode: false,
      };
      
      setErrors(newErrors);
      
      if (!document) {
        toast.warning('Por favor, envie a foto/PDF do seu documento de identificação');
        return;
      }
      
      if (!cpfCnpj.trim()) {
        toast.warning('Por favor, informe seu CPF ou CNPJ');
        return;
      }
      
      if (userType === 'hotel' && !isCnpjValid) {
        toast.warning('Hotéis devem informar um CNPJ válido');
        return;
      }
      
      if (userType === 'caretaker' && !isDocumentValid) {
        toast.warning('Por favor, informe um CPF ou CNPJ válido');
        return;
      }
      
      // Clear errors
      setErrors({
        fullName: false,
        birthDate: false,
        phone: false,
        password: false,
        confirmPassword: false,
        document: false,
        cpfCnpj: false,
        serviceLocation: false,
        petTypes: false,
        localPhotos: false,
        workDescription: false,
        priceType: false,
        price: false,
        streetName: false,
        addressNumber: false,
        city: false,
        zipCode: false,
      });
      
      if (userType === 'caretaker' || userType === 'hotel') {
        setCurrentStep(4);
      }
    } else if (currentStep === 4) {
      // Validação do step 4 (informações profissionais)
      const newErrors = {
        fullName: false,
        birthDate: false,
        phone: false,
        password: false,
        confirmPassword: false,
        document: false,
        cpfCnpj: false,
        serviceLocation: !serviceLocation,
        petTypes: !petTypes,
        localPhotos: localPhotos.length === 0,
        workDescription: !workDescription.trim(),
        priceType: !priceType,
        price: !price.trim(),
        streetName: false,
        addressNumber: false,
        city: false,
        zipCode: false,
      };
      
      setErrors(newErrors);
      
      if (!serviceLocation) {
        toast.warning('Por favor, selecione onde você atende');
        return;
      }
      if (!petTypes) {
        toast.warning('Por favor, selecione os tipos de pets que você cuida');
        return;
      }
      if (localPhotos.length === 0) {
        toast.warning('Por favor, adicione pelo menos uma foto do local');
        return;
      }
      if (!workDescription.trim()) {
        toast.warning('Por favor, adicione uma descrição do seu trabalho');
        return;
      }
      if (!priceType) {
        toast.warning('Selecione o tipo de preço (hora ou dia)');
        return;
      }
      if (!price.trim()) {
        toast.warning('Por favor, informe seu preço');
        return;
      }
      
      // Clear errors
      setErrors({
        fullName: false,
        birthDate: false,
        phone: false,
        password: false,
        confirmPassword: false,
        document: false,
        cpfCnpj: false,
        serviceLocation: false,
        petTypes: false,
        localPhotos: false,
        workDescription: false,
        priceType: false,
        price: false,
        streetName: false,
        addressNumber: false,
        city: false,
        zipCode: false,
      });

      setCurrentStep(5);
    } else if (currentStep === 5) {
      const newErrors = {
        fullName: false,
        birthDate: false,
        phone: false,
        password: false,
        confirmPassword: false,
        document: false,
        cpfCnpj: false,
        serviceLocation: false,
        petTypes: false,
        localPhotos: false,
        workDescription: false,
        priceType: false,
        price: false,
        streetName: !streetName.trim(),
        addressNumber: !addressNumber.trim(),
        city: !city.trim(),
        zipCode: !zipCode.trim() || zipCode.length !== 9,
      };

      setErrors(newErrors);

      if (!streetName.trim()) {
        toast.warning('Por favor, informe o nome da rua');
        return;
      }
      if (!addressNumber.trim()) {
        toast.warning('Por favor, informe o número do local');
        return;
      }
      if (!city.trim()) {
        toast.warning('Por favor, informe a cidade');
        return;
      }
      if (!zipCode.trim() || zipCode.length !== 9) {
        toast.warning('Por favor, informe um CEP válido');
        return;
      }
      if (!acceptedTerms || !isAdult || !acceptedLgpd) {
        toast.warning('Confirme todos os termos antes de continuar');
        return;
      }

      setErrors({
        fullName: false,
        birthDate: false,
        phone: false,
        password: false,
        confirmPassword: false,
        document: false,
        cpfCnpj: false,
        serviceLocation: false,
        petTypes: false,
        localPhotos: false,
        workDescription: false,
        priceType: false,
        price: false,
        streetName: false,
        addressNumber: false,
        city: false,
        zipCode: false,
      });

      handleFinish();
    }
  };

  const handleFinish = async () => {
    if (!acceptedTerms || !isAdult || !acceptedLgpd) {
      toast.warning('Você precisa aceitar todos os termos');
      return;
    }

    setLoading(true);
    try {
      // const response = await authService.register({
      //   nome: fullName.trim(),
      //   dataNascimento: convertDateToISO(birthDate),
      //   email,
      //   senha: password,
      //   isCaretaker: isCaretaker === true,
      //   cpfCnpj: isCaretaker && cpfCnpj ? cpfCnpj.trim() : undefined,
      //   // Dados profissionais do cuidador
      //   workDescription: isCaretaker ? workDescription.trim() : undefined,
      //   priceType: isCaretaker ? priceType : undefined,
      //   price: isCaretaker && price ? parseFloat(price.replace(',', '.')) : undefined,
      // });

      // console.log('[RegisterSteps] Registro bem-sucedido:', response);
      console.log('[RegisterSteps] userType:', userType);
      console.log('[RegisterSteps] document:', document);
      console.log('[RegisterSteps] document.uri:', document?.uri);
      console.log('[RegisterSteps] cpfCnpj:', cpfCnpj);
      
      if (userType === 'caretaker' || userType === 'hotel') {
        console.log('[RegisterSteps] Dados profissionais:', {
          serviceLocation,
          petTypes,
          localPhotos: localPhotos.length,
          experiencePhotos: experiencePhotos.length,
          certificates: certificates.length,
          workDescription: workDescription.substring(0, 50),
          priceType,
          price,
        });
      }
      
      // Redireciona para confirmação com código
      // Passa documento e cpfCnpj para fazer upload após verificação
      const isProfessional = userType === 'caretaker' || userType === 'hotel';
      navigation.replace('ConfirmRegistration', { 
        email,
        phone: phone.trim(),
        isFirstLogin: true,
        document: isProfessional && document ? document : undefined,
        cpfCnpj: isProfessional && cpfCnpj ? cpfCnpj.trim() : undefined,
        // Dados profissionais do cuidador
        serviceLocation: isProfessional && serviceLocation ? serviceLocation : undefined,
        petTypes: isProfessional && petTypes ? petTypes : undefined,
        localPhotos: isProfessional ? localPhotos : undefined,
        experiencePhotos: isProfessional ? experiencePhotos : undefined,
        certificates: isProfessional ? certificates : undefined,
        workDescription: isProfessional ? workDescription.trim() : undefined,
        priceType: isProfessional && priceType ? priceType : undefined,
        price: isProfessional && price ? Number.parseFloat(price.replace(',', '.')) : undefined,
        streetName: isProfessional ? streetName.trim() : undefined,
        addressNumber: isProfessional ? addressNumber.trim() : undefined,
        city: isProfessional ? city.trim() : undefined,
        zipCode: isProfessional ? zipCode.trim() : undefined,
        complement: isProfessional && complement.trim() ? complement.trim() : undefined,
      });
      
      console.log('[RegisterSteps] Navegando para ConfirmRegistration', {
        temDocumento: !!(isProfessional && document),
        temCpfCnpj: !!(isProfessional && cpfCnpj),
        temDadosProfissionais: isProfessional,
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Falha ao cadastrar');
    } finally {
      setLoading(false);
    }
  };

  const isLastStep = useMemo(() => currentStep === totalSteps, [currentStep, totalSteps]);
  
  const buttonText = useMemo(() => {
    if (loading) {
      return 'Processando...';
    }
    if (isLastStep) {
      return 'Concluir cadastro!';
    }
    return 'Continuar';
  }, [loading, isLastStep]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <StatusBar style="light" />
      <AppAlert {...alertState} onDismiss={dismiss} />
      <Toast {...toastState} onHide={hide} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo */}
        <View style={styles.logoContainer}>
          <Image
            source={require('../assets/images/logocanine.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        {/* Step Indicator */}
        <StepIndicator currentStep={currentStep} totalSteps={totalSteps} />

        {/* Step 1: Tipo de usuário */}
        {currentStep === 1 && (
          <View style={styles.stepContainer}>
            <Text style={styles.question}>Quem é você na Pethaus?</Text>
            <View style={styles.userTypeContainer}>
              <TouchableOpacity
                style={[
                  styles.userTypeOption,
                  userType === 'tutor' && styles.userTypeOptionSelected,
                ]}
                onPress={() => setUserType('tutor')}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="heart"
                  size={32}
                  color={userType === 'tutor' ? '#f31938' : '#666'}
                />
                <Text
                  style={[
                    styles.userTypeText,
                    userType === 'tutor' && styles.userTypeTextSelected,
                  ]}
                >
                  Sou tutor de pets
                </Text>
                {userType === 'tutor' && (
                  <Ionicons name="checkmark-circle" size={24} color="#f31938" />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.userTypeOption,
                  userType === 'caretaker' && styles.userTypeOptionSelected,
                ]}
                onPress={() => setUserType('caretaker')}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="paw"
                  size={32}
                  color={userType === 'caretaker' ? '#f31938' : '#666'}
                />
                <Text
                  style={[
                    styles.userTypeText,
                    userType === 'caretaker' && styles.userTypeTextSelected,
                  ]}
                >
                  Sou cuidador de pets
                </Text>
                {userType === 'caretaker' && (
                  <Ionicons name="checkmark-circle" size={24} color="#f31938" />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.userTypeOption,
                  userType === 'hotel' && styles.userTypeOptionSelected,
                ]}
                onPress={() => setUserType('hotel')}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="business"
                  size={32}
                  color={userType === 'hotel' ? '#f31938' : '#666'}
                />
                <Text
                  style={[
                    styles.userTypeText,
                    userType === 'hotel' && styles.userTypeTextSelected,
                  ]}
                >
                  Sou hotel para pets
                </Text>
                {userType === 'hotel' && (
                  <Ionicons name="checkmark-circle" size={24} color="#f31938" />
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Step 2: Dados pessoais */}
        {currentStep === 2 && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Seus dados</Text>
            <View style={styles.inputsContainer}>
              <CustomInput
                placeholder={userType === 'hotel' ? 'Nome do hotel' : 'Nome completo'}
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
                hasError={errors.fullName}
              />
              {userType !== 'hotel' && (
                <CustomInput
                  placeholder="Data de nascimento (DD/MM/AAAA)"
                  value={birthDate}
                  onChangeText={handleBirthDateChange}
                  keyboardType="numeric"
                  maxLength={10}
                  hasError={errors.birthDate}
                />
              )}
              <CustomInput
                placeholder="Telefone (99) 99999-9999"
                value={phone}
                onChangeText={handlePhoneChange}
                keyboardType="phone-pad"
                maxLength={16}
                hasError={errors.phone}
              />
              <CustomInput
                placeholder="Senha"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                hasError={errors.password}
              />
              <CustomInput
                placeholder="Confirmar senha"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                hasError={errors.confirmPassword}
              />
            </View>
          </View>
        )}

        {/* Step 3: Documento (só para profissionais) */}
        {currentStep === 3 && (userType === 'caretaker' || userType === 'hotel') && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>
              {userType === 'hotel' ? 'Validação de hotel para pets' : 'Validação de cuidador de pets'}
            </Text>
            <Text style={styles.documentDescription}>
              {userType === 'hotel' 
                ? 'Cartão CNPJ ou identidade da empresa.'
                : 'Documento de identidade.'}
            </Text>
            <DocumentPicker
              onDocumentSelected={setDocument}
              selectedDocument={document}
              hasError={errors.document}
            />
            <View style={{ marginTop: 16 }}>
              <CustomInput
                placeholder={
                  userType === 'hotel' 
                    ? 'CNPJ' 
                    : 'CPF ou CNPJ'
                }
                value={cpfCnpj}
                onChangeText={handleCpfCnpjChange}
                keyboardType="numeric"
                hasError={errors.cpfCnpj}
              />
            </View>
          </View>
        )}

        {/* Step 4: Informações profissionais (só para profissionais) */}
        {currentStep === 4 && (userType === 'caretaker' || userType === 'hotel') && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Informações profissionais</Text>
            
            {/* Onde atende */}
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionLabel}>Onde você atende?</Text>
              <View style={[styles.radioGroup, errors.serviceLocation && styles.errorContainer]}>
                <RadioButton
                  label="Atende no domicílio"
                  selected={serviceLocation === 'home'}
                  onPress={() => setServiceLocation('home')}
                />
                <RadioButton
                  label="Atende no seu local"
                  selected={serviceLocation === 'local'}
                  onPress={() => setServiceLocation('local')}
                />
                <RadioButton
                  label="Ambos"
                  selected={serviceLocation === 'both'}
                  onPress={() => setServiceLocation('both')}
                />
              </View>
            </View>

            {/* Tipos de pets */}
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionLabel}>Você está apto a cuidar de quais tipos de pets?</Text>
              <View style={[styles.radioGroup, errors.petTypes && styles.errorContainer]}>
                <TouchableOpacity
                  style={[styles.petTypeOption, petTypes === 'dogs' && styles.petTypeOptionSelected]}
                  onPress={() => setPetTypes('dogs')}
                  activeOpacity={0.7}
                >
                  <Ionicons 
                    name="paw" 
                    size={24} 
                    color={petTypes === 'dogs' ? '#f31938' : '#666'} 
                  />
                  <Text style={[styles.petTypeText, petTypes === 'dogs' && styles.petTypeTextSelected]}>
                    Cachorros
                  </Text>
                  {petTypes === 'dogs' && (
                    <Ionicons name="checkmark-circle" size={20} color="#f31938" />
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.petTypeOption, petTypes === 'cats' && styles.petTypeOptionSelected]}
                  onPress={() => setPetTypes('cats')}
                  activeOpacity={0.7}
                >
                  <Ionicons 
                    name="paw" 
                    size={24} 
                    color={petTypes === 'cats' ? '#f31938' : '#666'} 
                  />
                  <Text style={[styles.petTypeText, petTypes === 'cats' && styles.petTypeTextSelected]}>
                    Gatos
                  </Text>
                  {petTypes === 'cats' && (
                    <Ionicons name="checkmark-circle" size={20} color="#f31938" />
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.petTypeOption, petTypes === 'exotic' && styles.petTypeOptionSelected]}
                  onPress={() => setPetTypes('exotic')}
                  activeOpacity={0.7}
                >
                  <Ionicons 
                    name="bug" 
                    size={24} 
                    color={petTypes === 'exotic' ? '#f31938' : '#666'} 
                  />
                  <Text style={[styles.petTypeText, petTypes === 'exotic' && styles.petTypeTextSelected]}>
                    Animais exóticos
                  </Text>
                  {petTypes === 'exotic' && (
                    <Ionicons name="checkmark-circle" size={20} color="#f31938" />
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.petTypeOption, petTypes === 'all' && styles.petTypeOptionSelected]}
                  onPress={() => setPetTypes('all')}
                  activeOpacity={0.7}
                >
                  <Ionicons 
                    name="heart" 
                    size={24} 
                    color={petTypes === 'all' ? '#f31938' : '#666'} 
                  />
                  <Text style={[styles.petTypeText, petTypes === 'all' && styles.petTypeTextSelected]}>
                    Todos
                  </Text>
                  {petTypes === 'all' && (
                    <Ionicons name="checkmark-circle" size={20} color="#f31938" />
                  )}
                </TouchableOpacity>
              </View>
            </View>
            
            {/* Fotos do local */}
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionLabel}>Fotos do local (até 5)</Text>
              <TouchableOpacity 
                style={[styles.uploadButton, errors.localPhotos && styles.errorBorder]} 
                onPress={() => pickImages('local')}
                disabled={localPhotos.length >= 5}
              >
                <Ionicons name="images-outline" size={24} color={localPhotos.length >= 5 ? '#999' : '#f31938'} />
                <Text style={[styles.uploadButtonText, localPhotos.length >= 5 && styles.uploadButtonTextDisabled]}>
                  Adicionar fotos ({localPhotos.length}/5)
                </Text>
              </TouchableOpacity>
              {localPhotos.length > 0 && (
                <View style={styles.photosGrid}>
                  {localPhotos.map((photo) => (
                    <View key={photo.assetId || photo.uri} style={styles.photoContainer}>
                      <Image source={{ uri: photo.uri }} style={styles.photoThumbnail} />
                      <TouchableOpacity 
                        style={styles.removePhotoButton}
                        onPress={() => {
                          const idx = localPhotos.findIndex(p => p.uri === photo.uri);
                          if (idx !== -1) removeImage('local', idx);
                        }}
                      >
                        <Ionicons name="close-circle" size={24} color="#f31938" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {/* Fotos de experiências */}
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionLabel}>Experiências anteriores (até 5)</Text>
              <TouchableOpacity 
                style={styles.uploadButton} 
                onPress={() => pickImages('experience')}
                disabled={experiencePhotos.length >= 5}
              >
                <Ionicons name="images-outline" size={24} color={experiencePhotos.length >= 5 ? '#999' : '#f31938'} />
                <Text style={[styles.uploadButtonText, experiencePhotos.length >= 5 && styles.uploadButtonTextDisabled]}>
                  Adicionar fotos ({experiencePhotos.length}/5)
                </Text>
              </TouchableOpacity>
              {experiencePhotos.length > 0 && (
                <View style={styles.photosGrid}>
                  {experiencePhotos.map((photo) => (
                    <View key={photo.assetId || photo.uri} style={styles.photoContainer}>
                      <Image source={{ uri: photo.uri }} style={styles.photoThumbnail} />
                      <TouchableOpacity 
                        style={styles.removePhotoButton}
                        onPress={() => {
                          const idx = experiencePhotos.findIndex(p => p.uri === photo.uri);
                          if (idx !== -1) removeImage('experience', idx);
                        }}
                      >
                        <Ionicons name="close-circle" size={24} color="#f31938" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {/* Certificados */}
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionLabel}>Certificados (opcional)</Text>
              <TouchableOpacity style={styles.uploadButton} onPress={pickCertificates}>
                <Ionicons name="document-attach-outline" size={24} color="#f31938" />
                <Text style={styles.uploadButtonText}>
                  Adicionar certificados ({certificates.length})
                </Text>
              </TouchableOpacity>
              {certificates.length > 0 && (
                <View style={styles.certificatesList}>
                  {certificates.map((cert) => (
                    <View key={cert.uri} style={styles.certificateItem}>
                      <Ionicons name="document-text" size={20} color="#f31938" />
                      <Text style={styles.certificateName} numberOfLines={1}>
                        {cert.name}
                      </Text>
                      <TouchableOpacity onPress={() => {
                        const idx = certificates.findIndex(c => c.uri === cert.uri);
                        if (idx !== -1) removeCertificate(idx);
                      }}>
                        <Ionicons name="close-circle" size={20} color="#999" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {/* Descrição do trabalho */}
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionLabel}>Descrição do seu trabalho</Text>
              <CustomInput
                placeholder="Conte sobre sua experiência, especialidades, diferenciais..."
                value={workDescription}
                onChangeText={setWorkDescription}
                multiline
                numberOfLines={4}
                style={styles.textArea}
                hasError={errors.workDescription}
              />
            </View>

            {/* Tipo de preço */}
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionLabel}>Como você cobra?</Text>
              <View style={[styles.radioGroup, errors.priceType && styles.errorContainer]}>
                <RadioButton
                  label="Por hora"
                  selected={priceType === 'hour'}
                  onPress={() => setPriceType('hour')}
                />
                <RadioButton
                  label="Por dia"
                  selected={priceType === 'day'}
                  onPress={() => setPriceType('day')}
                />
              </View>
            </View>

            {/* Preço */}
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionLabel}>
                {priceType === 'hour' && 'Seu preço por hora'}
                {priceType === 'day' && 'Seu preço por dia'}
                {!priceType && 'Seu preço'}
              </Text>
              <View style={[styles.priceInputContainer, errors.price && styles.errorBorder]}>
                <Text style={styles.currencySymbol}>R$</Text>
                <CustomInput
                  placeholder="0,00"
                  value={price}
                  onChangeText={handlePriceChange}
                  keyboardType="numeric"
                  style={styles.priceInput}
                />
              </View>
            </View>
          </View>
        )}

        {/* Step 5: Localização do local (só para profissionais) */}
        {currentStep === 5 && (userType === 'caretaker' || userType === 'hotel') && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Localização do local</Text>
            <View style={styles.inputsContainer}>
              <CustomInput
                placeholder="Nome da rua"
                value={streetName}
                onChangeText={setStreetName}
                autoCapitalize="words"
                hasError={errors.streetName}
              />
              <CustomInput
                placeholder="Número"
                value={addressNumber}
                onChangeText={setAddressNumber}
                keyboardType="number-pad"
                hasError={errors.addressNumber}
              />
              <CustomInput
                placeholder="Cidade"
                value={city}
                onChangeText={setCity}
                autoCapitalize="words"
                hasError={errors.city}
              />
              <CustomInput
                placeholder="CEP"
                value={zipCode}
                onChangeText={handleZipCodeChange}
                keyboardType="numeric"
                maxLength={9}
                hasError={errors.zipCode}
              />
              <CustomInput
                placeholder="Complemento"
                value={complement}
                onChangeText={setComplement}
                autoCapitalize="words"
              />
            </View>
          </View>
        )}

        {/* Consentimentos — última etapa */}
        {isLastStep && (
          <View style={styles.consentsContainer}>
            <TouchableOpacity style={styles.consentRow} onPress={() => setAcceptedTerms(v => !v)} activeOpacity={0.7}>
              <View style={[styles.checkbox, acceptedTerms && styles.checkboxChecked]}>
                {acceptedTerms && <Ionicons name="checkmark" size={14} color="#000000" />}
              </View>
              <Text style={styles.consentText}>
                Li e aceito os{' '}
                <Text 
                  style={styles.consentLink} 
                  onPress={() => Linking.openURL(
                    userType === 'tutor'
                      ? 'https://pethaus.com.br/terms-users'
                      : 'https://pethaus.com.br/terms-caretaker'
                  )}
                >
                  Termos de Uso
                </Text>
                {' '}e a{' '}
                <Text 
                  style={styles.consentLink} 
                  onPress={() => Linking.openURL('https://pethaus.com.br/privacy')}
                >
                  Política de Privacidade
                </Text>
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.consentRow} onPress={() => setIsAdult(v => !v)} activeOpacity={0.7}>
              <View style={[styles.checkbox, isAdult && styles.checkboxChecked]}>
                {isAdult && <Ionicons name="checkmark" size={14} color="#000000" />}
              </View>
              <Text style={styles.consentText}>Confirmo que tenho 18 anos ou mais</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.consentRow} onPress={() => setAcceptedLgpd(v => !v)} activeOpacity={0.7}>
              <View style={[styles.checkbox, acceptedLgpd && styles.checkboxChecked]}>
                {acceptedLgpd && <Ionicons name="checkmark" size={14} color="#000000" />}
              </View>
              <Text style={styles.consentText}>Autorizo o tratamento dos meus dados conforme a LGPD</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Texto de finalização */}
        {isLastStep && (
          <View style={styles.finishContainer}>
            <Text style={styles.finishText}>Concluiu o cadastro?</Text>
          </View>
        )}

        {/* Botão */}
        <CustomButton
          title={buttonText}
          onPress={handleContinue}
          variant="primary"
          disabled={loading}
        />

        {loading && (
          <ActivityIndicator size="small" color="#f31938" style={{ marginTop: 12 }} />
        )}
      </ScrollView>
    </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 0,
    marginTop: 12,
  },
  logo: {
    width: 220,
    height: 220,
  },
  stepContainer: {
    marginBottom: 32,
  },
  question: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2b2b2b',
    textAlign: 'center',
    marginBottom: 24,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2b2b2b',
    marginBottom: 24,
    textAlign: 'center',
  },
  documentDescription: {
    fontSize: 13,
    fontFamily: Fonts.regular,
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 20,
    paddingHorizontal: 8,
  },
  radioGroup: {
    marginTop: 8,
  },
  inputsContainer: {
    gap: 16,
  },
  consentsContainer: {
    marginBottom: 24,
    gap: 12,
  },
  consentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#f31938',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: 1,
  },
  checkboxChecked: {
    backgroundColor: '#f31938',
    borderColor: '#f31938',
  },
  consentText: {
    flex: 1,
    fontSize: 13,
    fontFamily: Fonts.regular,
    color: '#2b2b2b',
    lineHeight: 20,
  },
  consentLink: {
    color: '#f31938',
    fontFamily: Fonts.medium,
  },
  finishContainer: {
    marginBottom: 16,
    alignItems: 'center',
  },
  finishText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f31938',
    textAlign: 'center',
  },
  sectionContainer: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 16,
    fontFamily: Fonts.medium,
    color: '#2b2b2b',
    marginBottom: 12,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#f31938',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    gap: 10,
  },
  uploadButtonText: {
    fontSize: 15,
    fontFamily: Fonts.medium,
    color: '#f31938',
  },
  uploadButtonTextDisabled: {
    color: '#999',
  },
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 12,
  },
  photoContainer: {
    position: 'relative',
    width: 100,
    height: 100,
  },
  photoThumbnail: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
  },
  removePhotoButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  certificatesList: {
    marginTop: 12,
    gap: 8,
  },
  certificateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
    gap: 10,
  },
  certificateName: {
    flex: 1,
    fontSize: 14,
    fontFamily: Fonts.regular,
    color: '#2b2b2b',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  priceInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#8b8b8b',
    paddingHorizontal: 12,
  },
  currencySymbol: {
    fontSize: 18,
    fontFamily: Fonts.medium,
    color: '#2b2b2b',
    marginRight: 6,
  },
  priceInput: {
    flex: 1,
    borderWidth: 0,
    backgroundColor: 'transparent',
    paddingHorizontal: 0,
    borderColor: '#e0e0e0'
  },
  petTypeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 12,
  },
  petTypeOptionSelected: {
    borderColor: '#f31938',
    backgroundColor: '#fff5f7',
  },
  petTypeText: {
    flex: 1,
    fontSize: 15,
    fontFamily: Fonts.regular,
    color: '#666',
  },
  petTypeTextSelected: {
    fontFamily: Fonts.medium,
    color: '#2b2b2b',
  },
  errorContainer: {
    borderWidth: 2,
    borderColor: '#f31938',
    borderRadius: 12,
    padding: 8,
  },
  errorBorder: {
    borderColor: '#f31938',
    borderWidth: 2,
  },
  userTypeContainer: {
    gap: 16,
    marginTop: 8,
  },
  userTypeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 20,
    gap: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  userTypeOptionSelected: {
    borderColor: '#f31938',
    backgroundColor: '#fff5f7',
    borderWidth: 3,
  },
  userTypeText: {
    flex: 1,
    fontSize: 16,
    fontFamily: Fonts.regular,
    color: '#666',
  },
  userTypeTextSelected: {
    fontFamily: Fonts.medium,
    color: '#2b2b2b',
    fontSize: 17,
  },
});
