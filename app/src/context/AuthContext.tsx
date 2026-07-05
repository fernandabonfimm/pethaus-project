import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ========== TIPOS ==========

export interface User {
  _id: string;
  nome: string;
  email: string;
  dataNascimento?: string;
  role: 'client' | 'singer' | 'admin';
  hasApproved?: boolean; // Para artistas - indica se foi aprovado pelo admin
  approvedAt?: string; // Data em que foi aprovado (ISO string)
  registroValidado?: boolean; // Indica se confirmou o email
  primeiroLogin?: boolean; // Indica se é o primeiro login do usuário
  createdAt?: string;
  updatedAt?: string;
}

interface AuthContextData {
  user: User | null;
  token: string | null;
  loading: boolean;
  signIn: (token: string, userData: User) => Promise<void>;
  signOut: () => Promise<void>;
  updateUser: (userData: User) => Promise<void>;
  refreshUser: () => Promise<void>;
}

// ========== CONTEXTO ==========

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

// ========== PROVIDER ==========

interface AuthProviderProps {
  children: ReactNode;
}

const STORAGE_TOKEN_KEY = '@MyToks:token';
const STORAGE_USER_KEY = '@MyToks:user';
const STORAGE_LOGIN_TIME_KEY = '@MyToks:loginTime';
const TOKEN_EXPIRATION_HOURS = 8;

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStorageData();
  }, []);

  // Verificar expiração após 8 horas
  useEffect(() => {
    if (!token) return;

    const checkExpiration = async () => {
      try {
        const loginTimeStr = await AsyncStorage.getItem(STORAGE_LOGIN_TIME_KEY);
        if (!loginTimeStr) return;

        const loginTime = Number.parseInt(loginTimeStr, 10);
        const now = Date.now();
        const hoursElapsed = (now - loginTime) / (1000 * 60 * 60);

        if (hoursElapsed >= TOKEN_EXPIRATION_HOURS) {
          console.log(`[AuthContext] Token expirado após ${hoursElapsed.toFixed(1)} horas`);
          await signOut();
        }
      } catch (error) {
        console.warn('[AuthContext] Erro ao verificar expiração:', error);
      }
    };

    // Verificar imediatamente
    checkExpiration();

    // Verificar a cada 10 minutos
    const intervalId = setInterval(checkExpiration, 10 * 60 * 1000);

    return () => clearInterval(intervalId);
  }, [token]);

  async function loadStorageData() {
    try {
      const [storedToken, storedUser] = await Promise.all([
        AsyncStorage.getItem(STORAGE_TOKEN_KEY),
        AsyncStorage.getItem(STORAGE_USER_KEY),
      ]);

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error('Erro ao carregar dados do storage:', error);
    } finally {
      setLoading(false);
    }
  }

  async function signIn(authToken: string, userData: User) {
    try {
      const loginTime = Date.now().toString();
      
      await Promise.all([
        AsyncStorage.setItem(STORAGE_TOKEN_KEY, authToken),
        AsyncStorage.setItem(STORAGE_USER_KEY, JSON.stringify(userData)),
        AsyncStorage.setItem(STORAGE_LOGIN_TIME_KEY, loginTime),
      ]);

      setToken(authToken);
      setUser(userData);
    } catch (error) {
      console.error('Erro ao salvar dados de autenticação:', error);
      throw error;
    }
  }

  async function signOut() {
    try {
      await Promise.all([
        AsyncStorage.removeItem(STORAGE_TOKEN_KEY),
        AsyncStorage.removeItem(STORAGE_USER_KEY),
        AsyncStorage.removeItem(STORAGE_LOGIN_TIME_KEY),
      ]);

      setToken(null);
      setUser(null);
    } catch (error) {
      console.error('Erro ao limpar dados de autenticação:', error);
      throw error;
    }
  }

  async function updateUser(userData: User) {
    try {
      await AsyncStorage.setItem(STORAGE_USER_KEY, JSON.stringify(userData));
      setUser(userData);
    } catch (error) {
      console.error('Erro ao atualizar dados do usuário:', error);
      throw error;
    }
  }

  async function refreshUser() {
    if (!token) {
      throw new Error('Nenhum token disponível para atualizar dados do usuário');
    }

    try {
      const { authService } = await import('../services/authService');
      const response = await authService.refreshUser(token);
      await updateUser(response.user);
      console.log('[AuthContext] Dados do usuário atualizados');
    } catch (error) {
      console.error('[AuthContext] Erro ao atualizar dados do usuário:', error);
      throw error;
    }
  }

  const contextValue = useMemo(
    () => ({
      user,
      token,
      loading,
      signIn,
      signOut,
      updateUser,
      refreshUser,
    }),
    [user, token, loading]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

// ========== HOOK ==========

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }

  return context;
}
