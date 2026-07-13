import React from 'react';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeProvider';

const AnimatedGradient = Animated.createAnimatedComponent(LinearGradient);

interface HeaderProps {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}

/**
 * Rounded, status-bar-safe gradient header. On a theme change the new gradient
 * cross-fades in over the previous one (opacity driven by the theme progress
 * value) — a smooth timing transition, no restart.
 */
export function Header({ title, subtitle, right }: HeaderProps) {
  const { colors, prevColors, progress, s } = useTheme();
  const insets = useSafeAreaInsets();

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
  }));

  const fill: ViewStyle = StyleSheet.absoluteFillObject;

  return (
    <View style={styles.wrapper}>
      {/* base = previous theme */}
      <AnimatedGradient
        colors={[prevColors.primaryDark, prevColors.primaryLight]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={[fill, styles.gradient]}
      />
      {/* overlay = current theme, fades in */}
      <AnimatedGradient
        colors={[colors.primaryDark, colors.primaryLight]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={[fill, styles.gradient, overlayStyle]}
      />
      <View style={[styles.content, { paddingTop: insets.top + 14 }]}>
        <View style={styles.textCol}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? (
            <Text style={styles.subtitle}>{subtitle}</Text>
          ) : null}
        </View>
        {right ? <View>{right}</View> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
  },
  gradient: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  content: {
    paddingHorizontal: 22,
    paddingBottom: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textCol: {
    flex: 1,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 15,
    marginTop: 3,
    fontWeight: '500',
  },
});
