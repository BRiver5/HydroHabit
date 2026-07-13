import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { STATIC } from '../theme/themes';
import { useAnimatedThemeColor, useTheme } from '../theme/ThemeProvider';
import { PressableScale } from './PressableScale';

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

const META: Record<string, { label: string; icon: IconName }> = {
  index: { label: 'Home', icon: 'water' },
  history: { label: 'History', icon: 'chart-bar' },
  settings: { label: 'Settings', icon: 'cog' },
};

interface Props extends BottomTabBarProps {
  onFabPress: () => void;
}

/**
 * Custom bottom tab bar: Home · History · (center FAB) · Settings.
 * The FAB is an alternate entry point to the quick-add input from anywhere.
 */
export function TabBar({ state, navigation, onFabPress }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const primary = useAnimatedThemeColor((c) => c.primary);
  const fabStyle = useAnimatedStyle(() => ({ backgroundColor: primary.value }));

  const renderTab = (routeName: string) => {
    const routeIndex = state.routes.findIndex((r) => r.name === routeName);
    if (routeIndex < 0) return null;
    const route = state.routes[routeIndex];
    const focused = state.index === routeIndex;
    const meta = META[routeName];
    const color = focused ? colors.primary : STATIC.textSecondary;

    const onPress = () => {
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });
      if (!focused && !event.defaultPrevented) {
        navigation.navigate(route.name);
      }
    };

    return (
      <PressableScale
        key={routeName}
        onPress={onPress}
        style={styles.tab}
        activeScale={0.9}
      >
        <View style={styles.tabInner}>
          <MaterialCommunityIcons name={meta.icon} size={24} color={color} />
          <Text style={[styles.tabLabel, { color }]}>{meta.label}</Text>
        </View>
      </PressableScale>
    );
  };

  return (
    <View
      style={[
        styles.container,
        { paddingBottom: Math.max(insets.bottom, 8) },
      ]}
    >
      {renderTab('index')}
      {renderTab('history')}

      {/* Center floating action button */}
      <View style={styles.fabSlot}>
        <PressableScale onPress={onFabPress} activeScale={0.92}>
          <Animated.View style={[styles.fab, fabStyle]}>
            <MaterialCommunityIcons name="plus" size={30} color="#FFFFFF" />
          </Animated.View>
        </PressableScale>
      </View>

      {renderTab('settings')}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: STATIC.border,
  },
  tab: {
    flex: 1,
  },
  tabInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 3,
  },
  fabSlot: {
    width: 84,
    alignItems: 'center',
  },
  fab: {
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -34,
    shadowColor: '#1A2A45',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
  },
});
