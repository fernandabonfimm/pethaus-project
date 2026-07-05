import React from 'react';
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import BaseLayout from '../components/BaseLayout';
import { Fonts } from '../hooks/useAppFonts';
import { RootStackParamList } from '../types/navigation';

type ChatNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Mensagens'>;

interface Conversation {
  id: string;
  userName: string;
  userImageUri: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount?: number;
}

const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: '1',
    userName: 'Marina Cuidadora',
    userImageUri: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
    lastMessage: 'Oi! Pode me enviar mais fotos do local?',
    lastMessageTime: '10:30',
    unreadCount: 2,
  },
  {
    id: '2',
    userName: 'Hotel Patinhas',
    userImageUri: 'https://images.unsplash.com/photo-1548767797-d8c844163c4c?auto=format&fit=crop&w=400&q=80',
    lastMessage: 'Obrigado pela visita! Aguardo seu retorno.',
    lastMessageTime: '09:15',
  },
  {
    id: '3',
    userName: 'Rodrigo Pet Care',
    userImageUri: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    lastMessage: 'Confirmo o agendamento para amanhã às 14h',
    lastMessageTime: 'Ontem',
  },
  {
    id: '4',
    userName: 'Amanda Ferreira',
    userImageUri: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400&q=80',
    lastMessage: 'Perfeito! Até lá',
    lastMessageTime: '02/07',
    unreadCount: 1,
  },
  {
    id: '5',
    userName: 'Bruno Martins',
    userImageUri: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
    lastMessage: 'Ótimo! Vou preparar tudo para a hospedagem.',
    lastMessageTime: '01/07',
  },
];

function ConversationCard({ item, onPress }: Readonly<{ item: Conversation; onPress: () => void }>) {
  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={styles.card}>
      <Image source={{ uri: item.userImageUri }} style={styles.avatar} />
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text numberOfLines={1} style={styles.userName}>{item.userName}</Text>
          <Text style={styles.time}>{item.lastMessageTime}</Text>
        </View>
        <View style={styles.cardFooter}>
          <Text numberOfLines={1} style={styles.lastMessage}>{item.lastMessage}</Text>
          {Boolean(item.unreadCount) && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadText}>{item.unreadCount}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function ChatScreen() {
  const navigation = useNavigation<ChatNavigationProp>();

  const handleConversationPress = (conversation: Conversation) => {
    navigation.navigate('ChatConversation', {
      conversationId: conversation.id,
      userName: conversation.userName,
      userImageUri: conversation.userImageUri,
    });
  };

  return (
    <BaseLayout scrollable={false}>
      <View style={styles.container}>
        <Text style={styles.title}>Mensagens</Text>
        <FlatList
          data={MOCK_CONVERSATIONS}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <ConversationCard
              item={item}
              onPress={() => handleConversationPress(item)}
            />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </BaseLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontFamily: Fonts.bold,
    color: '#2b2b2b',
    marginBottom: 20,
  },
  list: {
    gap: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#f2f2f2',
    marginRight: 14,
  },
  cardContent: {
    flex: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  userName: {
    fontSize: 16,
    fontFamily: Fonts.bold,
    color: '#2b2b2b',
    flex: 1,
    marginRight: 8,
  },
  time: {
    fontSize: 12,
    fontFamily: Fonts.regular,
    color: '#7b7b7b',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lastMessage: {
    fontSize: 14,
    fontFamily: Fonts.regular,
    color: '#6b6b6b',
    flex: 1,
    marginRight: 8,
  },
  unreadBadge: {
    backgroundColor: '#f31938',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadText: {
    fontSize: 11,
    fontFamily: Fonts.bold,
    color: '#ffffff',
  },
});
