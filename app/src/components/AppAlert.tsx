import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Fonts } from '../hooks/useAppFonts';

export type AlertType = 'success' | 'error' | 'warning' | 'info';

export interface AlertButton {
  text: string;
  onPress?: () => void;
  variant?: 'primary' | 'outline';
}

export interface AppAlertProps {
  visible: boolean;
  type: AlertType;
  title: string;
  message?: string;
  buttons?: AlertButton[];
  onDismiss?: () => void;
}

const ALERT_CONFIG: Record<AlertType, { color: string; icon: string; bg: string }> = {
  success: { color: '#39c01e', icon: '✓', bg: '#39c01e' },
  error:   { color: '#FF4D4D', icon: '✕', bg: '#FF4D4D' },
  warning: { color: '#FF8C00', icon: '!', bg: '#FF8C00' },
  info:    { color: '#21aaf1', icon: 'i', bg: '#21aaf1' },
};

export default function AppAlert({
  visible,
  type,
  title,
  message,
  buttons,
  onDismiss,
}: AppAlertProps) {
  const config = ALERT_CONFIG[type];

  const defaultButtons: AlertButton[] = buttons?.length
    ? buttons
    : [{ text: 'OK', onPress: onDismiss }];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onDismiss}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Ícone */}
          <View style={[styles.iconContainer, { backgroundColor: '#FFFFFF', borderColor: config.color }]}>
            <Text style={[styles.icon, { color: config.color }]}>{config.icon}</Text>
          </View>

          {/* Título */}
          <Text style={styles.title}>{title}</Text>

          {/* Mensagem */}
          {message ? <Text style={styles.message}>{message}</Text> : null}

          {/* Botões */}
          <View style={[styles.buttonsContainer, defaultButtons.length > 1 && styles.buttonsRow]}>
            {defaultButtons.map((btn, index) => {
              const isOutline = btn.variant === 'outline' || (defaultButtons.length > 1 && index === 0);
              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.button,
                    defaultButtons.length > 1 && styles.buttonFlex,
                    isOutline
                      ? [styles.buttonOutline, { borderColor: config.color }]
                      : [styles.buttonFilled, { backgroundColor: config.color }],
                  ]}
                  onPress={btn.onPress}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.buttonText,
                      isOutline ? { color: config.color } : { color: type === 'success' || type === 'info' ? '#000' : '#fff' },
                    ]}
                  >
                    {btn.text}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 28,
    width: '100%',
    alignItems: 'center',
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  icon: {
    fontSize: 22,
    fontFamily: Fonts.bold,
    lineHeight: 28,
  },
  title: {
    fontSize: 14,
    fontFamily: Fonts.bold,
    color: '#2b2b2b',
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    fontFamily: Fonts.regular,
    color: '#2b2b2b',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  buttonsContainer: {
    width: '100%',
    marginTop: 8,
    gap: 10,
  },
  buttonsRow: {
    flexDirection: 'row',
  },
  button: {
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonFlex: {
    flex: 1,
  },
  buttonFilled: {
    width: '100%',
  },
  buttonOutline: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
  },
  buttonText: {
    fontSize: 15,
    fontFamily: Fonts.regular,
  },
});
