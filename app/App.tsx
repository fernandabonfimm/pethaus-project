import React from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './src/types/navigation';
import { Fonts, useAppFonts } from './src/hooks/useAppFonts';
import { useAuth } from './src/context/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import RegisterEmailScreen from './src/screens/RegisterEmailScreen';
import RegisterStepsScreen from './src/screens/RegisterStepsScreen';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';
import HomeScreen from './src/screens/HomeScreen';
import ChatScreen from './src/screens/ChatScreen';
import ChatConversationScreen from './src/screens/ChatConversationScreen';
import UserProfileScreen from './src/screens/UserProfileScreen';
import ProviderDetailScreen from './src/screens/ProviderDetailScreen';
import ServicesScreen from './src/screens/ServicesScreen';
import ServiceDetailScreen from './src/screens/ServiceDetailScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import BaseLayout from './src/components/BaseLayout';

const Stack = createNativeStackNavigator<RootStackParamList>();

function PlaceholderTabScreen({ title }: Readonly<{ title: string }>) {
  return (
    <BaseLayout>
      <View style={{ paddingTop: 24 }}>
        <Text style={{ fontSize: 24, fontFamily: Fonts.bold, color: '#2b2b2b', marginBottom: 8 }}>{title}</Text>
        <Text style={{ fontSize: 14, fontFamily: Fonts.regular, color: '#6b6b6b' }}>
          Esta área foi registrada para o tab bar funcionar corretamente enquanto as telas definitivas são montadas.
        </Text>
      </View>
    </BaseLayout>
  );
}

function SolicitationDetailsPlaceholder() {
  return (
    <BaseLayout>
      <View style={{ paddingTop: 24 }}>
        <Text style={{ fontSize: 24, fontFamily: Fonts.bold, color: '#2b2b2b', marginBottom: 8 }}>
          Detalhes da solicitação
        </Text>
        <Text style={{ fontSize: 14, fontFamily: Fonts.regular, color: '#6b6b6b' }}>
          Tela placeholder registrada. Depois você pode substituir por uma página completa de detalhes.
        </Text>
      </View>
    </BaseLayout>
  );
}

// Componente interno que verifica autenticação
function AppNavigator() {
  const { user, token, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color="#f31938" />
      </View>
    );
  }

  const isAuthenticated = !!(user && token);
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={isAuthenticated ? "Home" : "Login"}
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#ffffff' },
        }}
      >
        {isAuthenticated ? (
          // Rotas protegidas - só acessíveis se autenticado
          <>
            <Stack.Screen name="SolicitationDetails" component={SolicitationDetailsPlaceholder} />
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Servicos" component={ServicesScreen} />
            <Stack.Screen name="Mensagens" component={ChatScreen} />
            <Stack.Screen name="ChatConversation" component={ChatConversationScreen} />
            <Stack.Screen name="UserProfile" component={UserProfileScreen} />
            <Stack.Screen name="ProviderDetail" component={ProviderDetailScreen} />
            <Stack.Screen name="ServiceDetail" component={ServiceDetailScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
          </>
        ) : (
          // Rotas públicas - acessíveis sem autenticação
          <>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="SolicitationDetails" component={SolicitationDetailsPlaceholder} />
            <Stack.Screen name="Explorar">
              {() => <PlaceholderTabScreen title="Explorar" />}
            </Stack.Screen>
            <Stack.Screen name="Servicos" component={ServicesScreen} />
            <Stack.Screen name="Mensagens" component={ChatScreen} />
            <Stack.Screen name="UserProfile" component={UserProfileScreen} />
            <Stack.Screen name="ChatConversation" component={ChatConversationScreen} />
            <Stack.Screen name="ProviderDetail" component={ProviderDetailScreen} />
            <Stack.Screen name="ServiceDetail" component={ServiceDetailScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="RegisterEmail" component={RegisterEmailScreen} />
            <Stack.Screen name="RegisterSteps" component={RegisterStepsScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  const { fontsLoaded } = useAppFonts();

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color="#f31938" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
            <AppNavigator />
    </SafeAreaProvider>
  );
}
