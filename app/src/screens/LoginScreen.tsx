import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RootStackParamList } from '../types/navigation';
import CustomButton from '../components/CustomButton';
import CustomInput from '../components/CustomInput';
import Divider from '../components/Divider';
import AppAlert from '../components/AppAlert';
import { useAlert } from '../hooks/useAlert';
import { Fonts } from '../hooks/useAppFonts';

type LoginScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Login'>;

interface LoginScreenProps {
  navigation: LoginScreenNavigationProp;
}

export default function LoginScreen({ navigation }: Readonly<LoginScreenProps>) {
  const { alertState, dismiss, alert } = useAlert();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      alert.warning('Atenção', 'Preencha todos os campos');
      return;
    }

    setLoading(true);
    try {
      navigation.replace('Home');
    } catch (error) {
      setLoading(false);
      
      // Verifica se é erro de registro não validado (403)
      if (error instanceof Error && error.message.includes('Confirme seu e-mail')) {
        // Backend já reenviou o código automaticamente
        alert.success(
          'Confirmação necessária',
          'Um código de verificação foi enviado para seu e-mail. Por favor, confirme seu cadastro para continuar.',
          [
            {
              text: 'Confirmar agora',
              onPress: () => {
                navigation.navigate('ConfirmRegistration', {
                  email: email.trim(),
                  isFirstLogin: false,
                });
              },
            },
          ]
        );
        return;
      }
      
      // Verifica se é artista aguardando aprovação
      if (error instanceof Error && error.message.includes('aguardando aprovação')) {
        alert.warning(
          'Aguardando aprovação',
          'Sua conta está em análise pela nossa equipe. Você receberá um e-mail quando for aprovado para começar a usar o aplicativo.',
          [{ text: 'Entendi' }]
        );
        return;
      }
      
      alert.error('Erro', error instanceof Error ? error.message : 'Falha ao fazer login');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    navigation.navigate('ForgotPassword');
  };

  const handleCreateAccount = () => {
    navigation.navigate('RegisterEmail');
  };

  const openPrivacy = () => {
    Linking.openURL('https://pethaus.com.br/privacy');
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
        <Text style={styles.title}>Entre na sua conta</Text>
        <Text style={styles.subtitle}>E encontre o melhor tutor para o seu pet!</Text>

        {/* Inputs */}
        <View style={styles.inputsContainer}>
          <CustomInput
            placeholder="E-mail"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <CustomInput
            placeholder="Senha"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>

        {/* Botão Entrar */}
        <CustomButton
          title={loading ? 'Entrando...' : 'Entrar'}
          onPress={handleLogin}
          variant="primary"
          disabled={loading}
        />

        {loading && (
          <ActivityIndicator size="small" color="#f31938" style={{ marginTop: 12 }} />
        )}

        {/* Esqueci minha senha */}
        <TouchableOpacity onPress={handleForgotPassword} style={styles.forgotPasswordContainer}>
          <Text style={styles.forgotPasswordText}>Esqueci minha senha</Text>
        </TouchableOpacity>

        {/* Divider com "ou" */}
        <Divider text="ou" />

        {/* Botão Criar conta */}
        <CustomButton
          title="Criar conta"
          onPress={handleCreateAccount}
          variant="outline"
        />

        {/* Termos e Política */}
        <View style={styles.termsContainer}>
          <Text style={styles.termsText}>
            Ao clicar em continuar, você concorda com a nossa {' '}
            <Text style={styles.termsLink} onPress={openPrivacy}>
              Política de Privacidade
            </Text>
          </Text>
        </View>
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
    fontFamily: Fonts.bold,
    color: '#2b2b2b',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: Fonts.regular,
    color: '#2b2b2b',
    textAlign: 'center',
    marginBottom: 32,
  },
  inputsContainer: {
    marginBottom: 24,
    gap: 16,
  },
  forgotPasswordContainer: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  forgotPasswordText: {
    fontSize: 14,
    color: '#21aaf1',
    fontFamily: Fonts.regular,
  },
  termsContainer: {
    marginTop: 24,
    paddingHorizontal: 8,
  },
  termsText: {
    fontSize: 12,
    fontFamily: Fonts.regular,
    color: '#2b2b2b',
    textAlign: 'center',
    lineHeight: 18,
  },
  termsLink: {
    color: '#21aaf1',
    fontFamily: Fonts.regular,
  },
});
