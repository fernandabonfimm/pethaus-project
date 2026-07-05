import React, { useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  KeyboardAvoidingView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '../hooks/useAppFonts';
import { RootStackParamList } from '../types/navigation';

type ChatConversationRouteProp = RouteProp<RootStackParamList, 'ChatConversation'>;
type ChatConversationNavigationProp = NativeStackNavigationProp<RootStackParamList, 'ChatConversation'>;

interface Message {
  id: string;
  text: string;
  timestamp: Date;
  isFromCurrentUser: boolean;
}

const MOCK_MESSAGES: Message[] = [
  {
    id: '1',
    text: 'Olá! Gostaria de saber mais sobre seus serviços.',
    timestamp: new Date('2026-07-03T14:30:00'),
    isFromCurrentUser: true,
  },
  {
    id: '2',
    text: 'Oi! Claro, trabalho com passeios e hospedagem.',
    timestamp: new Date('2026-07-03T14:32:00'),
    isFromCurrentUser: false,
  },
  {
    id: '3',
    text: 'Tenho disponibilidade todos os dias.',
    timestamp: new Date('2026-07-03T14:32:30'),
    isFromCurrentUser: false,
  },
  {
    id: '4',
    text: 'Perfeito! Qual o valor?',
    timestamp: new Date('2026-07-03T14:35:00'),
    isFromCurrentUser: true,
  },
  {
    id: '5',
    text: 'R$ 35/hora para passeios',
    timestamp: new Date('2026-07-03T14:36:00'),
    isFromCurrentUser: false,
  },
  {
    id: '6',
    text: 'Ótimo! Vou agendar para amanhã',
    timestamp: new Date('2026-07-04T10:15:00'),
    isFromCurrentUser: true,
  },
  {
    id: '7',
    text: 'Pode me enviar mais fotos do local?',
    timestamp: new Date('2026-07-04T10:30:00'),
    isFromCurrentUser: false,
  },
];

function formatTime(date: Date): string {
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

function formatDate(date: Date): string {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) {
    return 'Hoje';
  }
  if (date.toDateString() === yesterday.toDateString()) {
    return 'Ontem';
  }
  
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  return `${day}/${month}/${date.getFullYear()}`;
}

function shouldShowTime(message: Message, previousMessage?: Message): boolean {
  if (!previousMessage) {
    return true;
  }

  const timeDiff = message.timestamp.getTime() - previousMessage.timestamp.getTime();
  const oneMinute = 60 * 1000;

  return timeDiff > oneMinute || message.isFromCurrentUser !== previousMessage.isFromCurrentUser;
}

function shouldShowDateDivider(message: Message, previousMessage?: Message): boolean {
  if (!previousMessage) {
    return true;
  }

  return message.timestamp.toDateString() !== previousMessage.timestamp.toDateString();
}

interface MessageBubbleProps {
  message: Message;
  showTime: boolean;
}

function MessageBubble({ message, showTime }: Readonly<MessageBubbleProps>) {
  return (
    <View style={[styles.messageContainer, message.isFromCurrentUser && styles.messageContainerRight]}>
      <View
        style={[
          styles.messageBubble,
          message.isFromCurrentUser ? styles.messageBubbleUser : styles.messageBubbleOther,
        ]}
      >
        <Text
          style={[
            styles.messageText,
            message.isFromCurrentUser ? styles.messageTextUser : styles.messageTextOther,
          ]}
        >
          {message.text}
        </Text>
      </View>
      {showTime && (
        <Text style={[styles.timeText, message.isFromCurrentUser && styles.timeTextRight]}>
          {formatTime(message.timestamp)}
        </Text>
      )}
    </View>
  );
}

function DateDivider({ date }: Readonly<{ date: Date }>) {
  return (
    <View style={styles.dateDivider}>
      <View style={styles.dateDividerLine} />
      <Text style={styles.dateDividerText}>{formatDate(date)}</Text>
      <View style={styles.dateDividerLine} />
    </View>
  );
}

export default function ChatConversationScreen() {
  const navigation = useNavigation<ChatConversationNavigationProp>();
  const route = useRoute<ChatConversationRouteProp>();
  const { conversationId, userName, userImageUri } = route.params;

  const [messages, setMessages] = useState<Message[]>(MOCK_MESSAGES);
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef<FlatList>(null);

  const handleProfilePress = () => {
    navigation.navigate('UserProfile', {
      userId: conversationId, // Usando conversationId como userId por enquanto
      userName,
      userImageUri,
    });
  };

  const sortedMessages = useMemo(() => {
    return [...messages].sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }, [messages]);

  const handleSend = () => {
    if (inputText.trim() === '') {
      return;
    }

    const newMessage: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      timestamp: new Date(),
      isFromCurrentUser: true,
    };

    setMessages(prev => [...prev, newMessage]);
    setInputText('');

    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const handleInputFocus = () => {
    // Scroll para o fim quando o input receber foco
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 300);
  };

  const renderItem = ({ item, index }: { item: Message; index: number }) => {
    const previousMessage = index > 0 ? sortedMessages[index - 1] : undefined;
    const showTime = shouldShowTime(item, previousMessage);
    const showDate = shouldShowDateDivider(item, previousMessage);

    return (
      <>
        {showDate && <DateDivider date={item.timestamp} />}
        <MessageBubble message={item} showTime={showTime} />
      </>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#2b2b2b" />
        </TouchableOpacity>
        
        <TouchableOpacity
          onPress={handleProfilePress}
          style={styles.headerUserInfo}
          activeOpacity={0.7}
        >
          <Image source={{ uri: userImageUri }} style={styles.headerAvatar} />
          <Text style={styles.headerName}>{userName}</Text>
        </TouchableOpacity>
        
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.separator} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior="padding"
        keyboardVerticalOffset={0}
      >
        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={sortedMessages}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
        />

        {/* Input */}
        <View style={styles.inputContainer}>
          <TextInput
            value={inputText}
            onChangeText={setInputText}
            onFocus={handleInputFocus}
            placeholder="Digite uma mensagem..."
            placeholderTextColor="#7b7b7b"
            style={styles.input}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleSend}
            style={[styles.sendButton, inputText.trim() === '' && styles.sendButtonDisabled]}
            disabled={inputText.trim() === ''}
          >
            <Ionicons name="send" size={20} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
  },
  backButton: {
    marginRight: 12,
  },
  headerUserInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f2f2f2',
    marginRight: 12,
  },
  headerName: {
    fontSize: 18,
    fontFamily: Fonts.bold,
    color: '#2b2b2b',
    flex: 1,
  },
  headerSpacer: {
    width: 24,
  },
  separator: {
    height: 1,
    backgroundColor: '#e6e6e6',
  },
  messagesList: {
    padding: 20,
    paddingBottom: 10,
  },
  messageContainer: {
    marginBottom: 4,
    alignItems: 'flex-start',
  },
  messageContainerRight: {
    alignItems: 'flex-end',
  },
  messageBubble: {
    maxWidth: '75%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  messageBubbleUser: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e6e6e6',
  },
  messageBubbleOther: {
    backgroundColor: '#21aaf1',
  },
  messageText: {
    fontSize: 15,
    fontFamily: Fonts.regular,
    lineHeight: 20,
  },
  messageTextUser: {
    color: '#2b2b2b',
  },
  messageTextOther: {
    color: '#ffffff',
  },
  timeText: {
    fontSize: 11,
    fontFamily: Fonts.regular,
    color: '#9b9b9b',
    marginTop: 4,
    marginLeft: 4,
  },
  timeTextRight: {
    marginLeft: 0,
    marginRight: 4,
  },
  dateDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
  },
  dateDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e6e6e6',
  },
  dateDividerText: {
    fontSize: 12,
    fontFamily: Fonts.medium,
    color: '#7b7b7b',
    marginHorizontal: 12,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e6e6e6',
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    fontFamily: Fonts.regular,
    color: '#2b2b2b',
    backgroundColor: '#f8f8f8',
    borderRadius: 20,
    marginRight: 10,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f31938',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
});
