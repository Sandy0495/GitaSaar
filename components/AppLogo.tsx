import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../constants/theme';

interface Props {
  size?: number;
}

export function AppLogo({ size = 80 }: Props) {
  return (
    <View style={[styles.outer, { width: size, height: size, borderRadius: size / 2 }]}>
      <LinearGradient
        colors={[colors.gradientStart, colors.primaryDark]}
        style={[styles.inner, { width: size - 8, height: size - 8, borderRadius: (size - 8) / 2 }]}
      >
        <Text style={[styles.om, { fontSize: size * 0.46 }]}>ॐ</Text>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#BF360C',
    marginBottom: 12,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
  },
  inner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  om: {
    color: '#FFF8E1',
    fontWeight: '800',
  },
});
