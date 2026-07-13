import React from 'react';
import { Pressable, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface Props {
  children: React.ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  /** Scale factor while pressed (default 0.96). */
  activeScale?: number;
  hitSlop?: number;
}

/**
 * Press feedback via a subtle timing-based scale (no spring / bounce). Reused
 * for quick-add buttons, chips, and the primary button.
 */
export function PressableScale({
  children,
  onPress,
  onLongPress,
  disabled,
  style,
  activeScale = 0.96,
  hitSlop,
}: Props) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      onPressIn={() => {
        scale.value = withTiming(activeScale, { duration: 90 });
      }}
      onPressOut={() => {
        scale.value = withTiming(1, { duration: 130 });
      }}
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={disabled}
      hitSlop={hitSlop}
      style={[animatedStyle, style]}
    >
      {children}
    </AnimatedPressable>
  );
}
