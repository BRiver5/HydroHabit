import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { PressableScale } from './PressableScale';
import { useAnimatedThemeColor } from '../theme/ThemeProvider';

interface Props {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  variant?: 'solid' | 'good';
}

/** Themed filled button; background recolors smoothly when the theme changes. */
export function PrimaryButton({
  label,
  onPress,
  disabled,
  style,
  variant = 'solid',
}: Props) {
  const primary = useAnimatedThemeColor((c) => c.primary);

  const bgStyle = useAnimatedStyle(() => ({
    backgroundColor: variant === 'good' ? '#4CAF50' : primary.value,
  }));

  return (
    <PressableScale onPress={onPress} disabled={disabled} style={style}>
      <Animated.View
        style={[styles.button, bgStyle, disabled && styles.disabled]}
      >
        <View>
          <Text style={styles.label}>{label}</Text>
        </View>
      </Animated.View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  disabled: {
    opacity: 0.5,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
