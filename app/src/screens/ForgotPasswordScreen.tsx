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
import StepIndicator from '../components/StepIndicator';
import AppAlert from '../components/AppAlert';
import { useAlert } from '../hooks/useAlert';
import { Fonts } from '../hooks/useAppFonts';
// import { authService } from '../services/authService';

type ForgotPasswordScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'ForgotPassword'>;

interface ForgotPasswordScreenProps {
  navigation: ForgotPasswordScreenNavigationProp;
}

export default function ForgotPasswordScreen({ navigation }: ForgotPasswordScreenProps) {
  const { alertState, dismiss, alert } = useAlert();
  const [currentStep, setCurrentStep] = useState(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleStep1 = async () => {
    if (!email.trim()) {
      alert.warning('Atenção', 'Por favor, insira seu e-mail');
      return;
    }

    setLoading(true);
    try {
      // await authService.forgotPassword(email.trim());
      
      alert.success('Código enviado', 'Verifique sua caixa de entrada', [
        { text: 'OK', onPress: () => setCurrentStep(2) },
      ]);
    } catch (error) {
      alert.error('Erro', error instanceof Error ? error.message : 'Falha ao enviar código');
    } finally {
      setLoading(false);
    }
  };

  const handleStep2 = async () => {
    if (!code.trim() || code.length !== 6) {
      alert.warning('Atenção', 'Por favor, insira o código de 6 dígitos');
      return;
    }
    if (!password.trim() || !confirmPassword.trim()) {
      alert.warning('Atenção', 'Por favor, preencha todos os campos');
      return;
    }
    if (password !== confirmPassword) {
      alert.error('Erro', 'As senhas não coincidem');
      return;
    }
    if (password.length < 6) {
      alert.error('Erro', 'A senha deve ter no mínimo 6 caracteres');
      return;
    }

    setLoading(true);
    try {
      // await authService.resetPassword({
      //   email: email.trim(),
      //   code: code.trim(),
      //   newPassword: password,
      // });

      alert.success('Senha alterada!', 'Sua senha foi atualizada com sucesso.', [
        { text: 'Fazer login', onPress: () => navigation.navigate('Login') },
      ]);
    } catch (error) {
      alert.error('Erro', error instanceof Error ? error.message : 'Código inválido ou expirado');
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    if (currentStep === 1) {
      handleStep1();
    } else if (currentStep === 2) {
      handleStep2();
    }
  };

  const getButtonText = () => {
    if (loading) return 'Processando...';
    if (currentStep === 1) return 'Enviar código';
    return 'Alterar senha';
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

        {/* Step Indicator */}
        <StepIndicator currentStep={currentStep} totalSteps={2} />

        {/* Step 1: E-mail */}
        {currentStep === 1 && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Recuperar senha</Text>
            <Text style={styles.infoText}>
              Insira seu e-mail cadastrado. Enviaremos um código de verificação que você precisará para recuperar sua senha.
            </Text>
            <View style={styles.inputContainer}>
              <CustomInput
                placeholder="E-mail"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>
        )}

        {/* Step 2: Código e Nova senha */}
        {currentStep === 2 && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Código e nova senha</Text>
            <Text style={styles.infoText}>
              Digite o código de 6 dígitos que enviamos para {email} e defina sua nova senha
            </Text>
            <View style={styles.inputsContainer}>
              <CustomInput
                placeholder="Código de 6 dígitos"
                value={code}
                onChangeText={setCode}
                keyboardType="numeric"
                maxLength={6}
              />
              <CustomInput
                placeholder="Nova senha"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
              <CustomInput
                placeholder="Confirmar nova senha"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
              />
            </View>
          </View>
        )}

        {/* Botão */}
        <CustomButton
          title={getButtonText()}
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
  stepTitle: {
    fontSize: 22,
    fontFamily: Fonts.bold,
    color: '#2b2b2b',
    textAlign: 'center',
    marginBottom: 16,
  },
  infoText: {
    fontSize: 14,
    fontFamily: Fonts.regular,
    color: '#2b2b2b',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
    paddingHorizontal: 8,
  },
  inputContainer: {
    marginBottom: 8,
  },
  inputsContainer: {
    gap: 16,
    marginBottom: 8,
  },
});
