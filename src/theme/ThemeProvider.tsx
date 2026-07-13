import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  Easing,
  interpolateColor,
  useDerivedValue,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import {
  STATIC,
  THEMES,
  type StaticColors,
  type ThemeColors,
  type ThemeName,
} from './themes';

// Theme transitions are driven by a single 0->1 timing progress value (no
// spring / bounce). `colors` is the target theme; `prevColors` is where we came
// from. Components that should recolor smoothly interpolate between the two.

const THEME_TRANSITION_MS = 420;

interface ThemeContextValue {
  name: ThemeName;
  colors: ThemeColors;
  prevColors: ThemeColors;
  s: StaticColors;
  /** 0 at the start of a theme change, animating to 1. */
  progress: SharedValue<number>;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({
  name,
  children,
}: {
  name: ThemeName;
  children: React.ReactNode;
}) {
  const [prevColors, setPrevColors] = useState<ThemeColors>(THEMES[name]);
  const prevNameRef = useRef<ThemeName>(name);
  const progress = useSharedValue(1);
  const colors = THEMES[name];

  useEffect(() => {
    if (prevNameRef.current === name) return;
    setPrevColors(THEMES[prevNameRef.current]);
    prevNameRef.current = name;
    progress.value = 0;
    progress.value = withTiming(1, {
      duration: THEME_TRANSITION_MS,
      easing: Easing.inOut(Easing.ease),
    });
  }, [name, progress]);

  return (
    <ThemeContext.Provider
      value={{ name, colors, prevColors, s: STATIC, progress }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}

/**
 * Reanimated color that interpolates from the previous theme to the current one
 * as the theme-change progress animates. Use inside useAnimatedStyle /
 * useAnimatedProps for smooth recoloring.
 */
export function useAnimatedThemeColor(
  selector: (c: ThemeColors) => string
): SharedValue<string> {
  const { colors, prevColors, progress } = useTheme();
  const from = selector(prevColors);
  const to = selector(colors);
  return useDerivedValue<string>(() =>
    interpolateColor(progress.value, [0, 1], [from, to])
  );
}
