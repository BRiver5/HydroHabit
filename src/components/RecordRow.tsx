import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
} from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { STATIC } from '../theme/themes';
import { useTheme } from '../theme/ThemeProvider';
import { containerIcon, type ContainerType } from '../utils/containers';
import { formatAmount, type Units } from '../utils/units';
import { formatTime, parseTs } from '../utils/date';
import { PressableScale } from './PressableScale';
import type { WaterEntry } from '../db/entries';

interface Props {
  entry: WaterEntry;
  container: ContainerType;
  units: Units;
  onDelete: () => void;
}

// Timing-based transitions only (durations, no spring), per the no-bounce rule.
const ENTER = FadeIn.duration(240);
const EXIT = FadeOut.duration(180);
const LAYOUT = LinearTransition.duration(220);

export function RecordRow({ entry, container, units, onDelete }: Props) {
  const { colors } = useTheme();

  return (
    <Animated.View
      entering={ENTER}
      exiting={EXIT}
      layout={LAYOUT}
      style={styles.row}
    >
      <View style={[styles.iconChip, { backgroundColor: colors.primarySoft }]}>
        <MaterialCommunityIcons
          name={containerIcon(container)}
          size={20}
          color={colors.primary}
        />
      </View>
      <View style={styles.middle}>
        <Text style={styles.amount}>{formatAmount(entry.amountMl, units)}</Text>
        <Text style={styles.time}>{formatTime(parseTs(entry.loggedAt))}</Text>
      </View>
      <PressableScale onPress={onDelete} activeScale={0.85} hitSlop={8}>
        <View style={styles.trash}>
          <MaterialCommunityIcons
            name="trash-can-outline"
            size={22}
            color={STATIC.textSecondary}
          />
        </View>
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: STATIC.card,
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
    shadowColor: '#1A2A45',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 1,
  },
  iconChip: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  middle: {
    flex: 1,
    marginLeft: 12,
  },
  amount: {
    fontSize: 16,
    fontWeight: '700',
    color: STATIC.textPrimary,
  },
  time: {
    fontSize: 13,
    color: STATIC.textSecondary,
    marginTop: 2,
  },
  trash: {
    padding: 6,
  },
});
