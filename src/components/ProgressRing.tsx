import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Path } from 'react-native-svg';
import Animated, {
  Easing,
  useAnimatedProps,
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useAnimatedThemeColor, useTheme } from '../theme/ThemeProvider';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);

interface Props {
  /** Progress fraction (0..1+). Values above 1 fill the ring completely. */
  fill: number;
  size?: number;
  strokeWidth?: number;
  children?: React.ReactNode;
}

const TWO_PI = Math.PI * 2;

/** Build a filled sine-wave path (worklet-safe) for the water surface. */
function wavePath(
  phase: number,
  level: number,
  cx: number,
  cy: number,
  innerR: number,
  amp: number,
  size: number
): string {
  'worklet';
  const top = cy + innerR - level * (2 * innerR);
  const steps = 18;
  let d = `M 0 ${top}`;
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * size;
    const y = top + Math.sin((x / size) * TWO_PI * 1.4 + phase) * amp;
    d += ` L ${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  d += ` L ${size} ${size} L 0 ${size} Z`;
  return d;
}

/**
 * Circular progress ring with an animated water-wave fill. The arc and the
 * water level both ease (withTiming) toward the target fraction; the surface
 * drifts with a continuous linear loop. No spring / bounce anywhere.
 */
export function ProgressRing({
  fill,
  size = 240,
  strokeWidth = 16,
  children,
}: Props) {
  const { s } = useTheme();
  const primary = useAnimatedThemeColor((c) => c.primary);
  const primaryLight = useAnimatedThemeColor((c) => c.primaryLight);

  const cx = size / 2;
  const cy = size / 2;
  const ringR = (size - strokeWidth) / 2;
  const innerR = ringR - strokeWidth / 2 - 5;
  const circumference = TWO_PI * ringR;

  const target = Math.max(0, Math.min(1, fill));

  // Progress (drives both the arc and the fill level).
  const progress = useSharedValue(target);
  useEffect(() => {
    progress.value = withTiming(target, {
      duration: 650,
      easing: Easing.out(Easing.cubic),
    });
  }, [target, progress]);

  // Continuous horizontal drift for the wave surface (two out-of-phase waves).
  const phase = useSharedValue(0);
  useEffect(() => {
    phase.value = withRepeat(
      withTiming(TWO_PI, { duration: 2800, easing: Easing.linear }),
      -1,
      false
    );
  }, [phase]);

  const arcProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progress.value),
    stroke: primary.value,
  }));

  const frontWaveProps = useAnimatedProps(() => ({
    d: wavePath(phase.value, progress.value, cx, cy, innerR, 6, size),
    fill: primary.value,
  }));

  const backWaveProps = useAnimatedProps(() => ({
    d: wavePath(
      phase.value + Math.PI,
      // Back wave sits slightly higher for a layered look.
      Math.min(1, progress.value + 0.04),
      cx,
      cy,
      innerR,
      5,
      size
    ),
    fill: primaryLight.value,
  }));

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Defs>
          <ClipPath id="disc">
            <Circle cx={cx} cy={cy} r={innerR} />
          </ClipPath>
        </Defs>

        {/* Inner disc background */}
        <Circle cx={cx} cy={cy} r={innerR} fill="#F2F7FC" />

        {/* Water waves, clipped to the disc */}
        <G clipPath="url(#disc)">
          <AnimatedPath animatedProps={backWaveProps} opacity={0.55} />
          <AnimatedPath animatedProps={frontWaveProps} />
        </G>

        {/* Track ring */}
        <Circle
          cx={cx}
          cy={cy}
          r={ringR}
          stroke={s.ringTrack}
          strokeWidth={strokeWidth}
          fill="none"
        />

        {/* Progress arc (starts at 12 o'clock) */}
        <G rotation={-90} origin={`${cx}, ${cy}`}>
          <AnimatedCircle
            cx={cx}
            cy={cy}
            r={ringR}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={circumference}
            animatedProps={arcProps}
          />
        </G>
      </Svg>

      <View style={[StyleSheet.absoluteFill, styles.center]} pointerEvents="none">
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
