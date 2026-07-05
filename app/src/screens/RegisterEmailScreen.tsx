import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RootStackParamList } from '../types/navigation';
import CustomButton from '../components/CustomButton';
import CustomInput from '../components/CustomInput';
import AppAlert from '../components/AppAlert';
import { useAlert } from '../hooks/useAlert';
// import { authService } from '../services/authService';

type RegisterEmailScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'RegisterEmail'>;

interface RegisterEmailScreenProps {
  navigation: RegisterEmailScreenNavigationProp;
}

export default function RegisterEmailScreen({ navigation }: RegisterEmailScreenProps) {
  const { alertState, dismiss, alert } = useAlert();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleContinue = async () => {
    if (!email.trim()) {
      alert.warning('Atenção', 'Por favor, insira seu e-mail');
      return;
    }

    // Validação básica de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      alert.warning('Atenção', 'Por favor, insira um e-mail válido');
      return;
    }

    setLoading(true);
    try {
      // const response = await authService.checkEmail(email.trim());
      // 
      // if (!response.available) {
      //   alert.error('E-mail já cadastrado', 'Este e-mail já está em uso. Tente fazer login.');
      //   return;
      // }

      navigation.navigate('RegisterSteps', { email: email.trim() });
    } catch (error) {
      alert.error('Erro', error instanceof Error ? error.message : 'Falha ao verificar e-mail');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <StatusBar style="light" />
      <AppAlert {...alertState} onDismiss={dismiss} />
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

        {/* Título */}
        <Text style={styles.title}>Criar uma conta</Text>
        <Text style={styles.subtitle}>Insira seu e-mail para se cadastrar</Text>

        {/* Input */}
        <View style={styles.inputContainer}>
          <CustomInput
            placeholder="E-mail"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        {/* Botão Continuar */}
        <CustomButton
          title={loading ? 'Verificando...' : 'Continuar'}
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
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2b2b2b',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2b2b2b',
    textAlign: 'center',
    marginBottom: 32,
  },
  inputContainer: {
    marginBottom: 24,
  },
});
