import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface DividerProps {
  text: string;
}

export default function Divider({ text }: DividerProps) {
  return (
    <View style={styles.container}>
      <View style={styles.line} />
      <Text style={styles.text}>{text}</Text>
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#E6E6E6',
  },
  text: {
    marginHorizontal: 16,
    fontSize: 14,
    color: '#E6E6E6',
    fontWeight: '500',
  },
});
