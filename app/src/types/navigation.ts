export type RootStackParamList = {
  Login: undefined;
  RegisterEmail: undefined;
  RegisterSteps: {
    email: string;
  };
  ForgotPassword: undefined;
  ConfirmRegistration: {
    email: string;
    phone?: string;
    isFirstLogin: boolean;
    document?: {
      uri: string;
      name: string;
      size?: number;
      mimeType?: string;
    };
    cpfCnpj?: string;
    serviceLocation?: 'home' | 'local' | 'both';
    petTypes?: 'dogs' | 'cats' | 'exotic' | 'all';
    localPhotos?: Array<{
      uri: string;
      width?: number;
      height?: number;
      type?: string | null;
      fileName?: string | null;
      fileSize?: number;
      assetId?: string | null;
    }>;
    experiencePhotos?: Array<{
      uri: string;
      width?: number;
      height?: number;
      type?: string | null;
      fileName?: string | null;
      fileSize?: number;
      assetId?: string | null;
    }>;
    certificates?: Array<{
      uri: string;
      name: string;
      size?: number;
      mimeType?: string;
    }>;
    workDescription?: string;
    priceType?: 'hour' | 'day';
    price?: number;
    streetName?: string;
    addressNumber?: string;
    city?: string;
    zipCode?: string;
    complement?: string;
  };
  Onboarding: {
    isArtist: boolean;
  };
  Home: undefined;
  SolicitationDetails: {
    solicitationId: string;
  };
  Explorar: undefined;
  BecomeArtist: undefined;
  Servicos: undefined;
  Mensagens: undefined;
  ChatConversation: {
    conversationId: string;
    userName: string;
    userImageUri: string;
  };
  UserProfile: {
    userId: string;
    userName: string;
    userImageUri: string;
  };
  ProviderDetail: {
    providerId: string;
  };
  ServiceDetail: {
    serviceId: string;
  };
  Profile: undefined;
  Player: {
    songId?: string; // ID da música para carregar da API
    // Campos legados (mantidos para compatibilidade)
    title?: string;
    artist?: string;
    category?: string;
    imageUri?: string;
  };
  Cart: undefined;
  CreateSong: undefined;
  Payment: {
    orderId: string;
    totalAmount: number;
  };
  Checkout: undefined;
  CheckoutSuccess: undefined;
  CheckoutFailure: undefined;
  CheckoutPending: undefined;
  OrderSuccess: {
    imageUri?: string;
  };
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
