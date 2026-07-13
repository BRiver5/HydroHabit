import React, { useEffect, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { STATIC } from '../theme/themes';
import { useAnimatedThemeColor } from '../theme/ThemeProvider';

interface Props {
  options: string[];
  index: number;
  onChange: (index: number) => void;
}

/** Segmented control with a sliding, theme-colored indicator (timing, no spring). */
export function SegmentedControl({ options, index, onChange }: Props) {
  const [width, setWidth] = useState(0);
  const segWidth = width > 0 ? width / options.length : 0;
  const tx = useSharedValue(0);
  const bg = useAnimatedThemeColor((c) => c.primary);

  const INSET = 3;

  useEffect(() => {
    tx.value = withTiming(index * segWidth + INSET, { duration: 220 });
  }, [index, segWidth, tx]);

  const indicatorStyle = useAnimatedStyle(() => ({
    width: Math.max(0, segWidth - INSET * 2),
    transform: [{ translateX: tx.value }],
    backgroundColor: bg.value,
  }));

  const onLayout = (e: LayoutChangeEvent) => {
    setWidth(e.nativeEvent.layout.width);
  };

  return (
    <View style={styles.track} onLayout={onLayout}>
      {segWidth > 0 ? (
        <Animated.View style={[styles.indicator, indicatorStyle]} />
      ) : null}
      {options.map((opt, i) => {
        const active = i === index;
        return (
          <Pressable
            key={opt}
            style={styles.segment}
            onPress={() => onChange(i)}
          >
            <Text
              style={[
                styles.label,
                { color: active ? '#FFFFFF' : STATIC.textSecondary },
              ]}
            >
              {opt}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    backgroundColor: '#EAF0F7',
    borderRadius: 14,
    position: 'relative',
  },
  indicator: {
    position: 'absolute',
    top: 3,
    bottom: 3,
    left: 0,
    borderRadius: 11,
  },
  segment: {
    flex: 1,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
  },
});
