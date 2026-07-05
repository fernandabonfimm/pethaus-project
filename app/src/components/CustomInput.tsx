import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet, TextInputProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '../hooks/useAppFonts';

interface CustomInputProps extends TextInputProps {
  value: string;
  onChangeText: (text: string) => void;
  hasError?: boolean;
}

export default function CustomInput({ value, onChangeText, secureTextEntry, hasError, style, ...props }: CustomInputProps) {
  const [showPassword, setShowPassword] = useState(false);

  if (secureTextEntry) {
    return (
      <View style={[styles.passwordContainer, hasError && styles.errorBorder]}>
        <TextInput
          style={styles.passwordInput}
          value={value}
          onChangeText={onChangeText}
          placeholderTextColor="#828282"
          secureTextEntry={!showPassword}
          {...props}
        />
        <TouchableOpacity
          onPress={() => setShowPassword(prev => !prev)}
          style={styles.eyeButton}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons
            name={showPassword ? 'eye-off-outline' : 'eye-outline'}
            size={20}
            color="#828282"
          />
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <TextInput
      style={[styles.input, style, hasError && styles.errorBorder]}
      value={value}
      onChangeText={onChangeText}
      placeholderTextColor="#828282"
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 14,
    fontFamily: Fonts.regular,
    color: '#828282',
    width: '100%',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    width: '100%',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 14,
    fontFamily: Fonts.regular,
    color: '#e0e0e0',
  },
  eyeButton: {
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  errorBorder: {
    borderColor: '#f31938',
    borderWidth: 2,
  },
});
