import React, { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import DateTimePicker, {
  DateTimePickerAndroid,
} from '@react-native-community/datetimepicker';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { STATIC } from '../theme/themes';
import { useTheme } from '../theme/ThemeProvider';
import { PressableScale } from './PressableScale';

interface Props {
  label: string;
  /** Time as minutes from midnight. */
  minutes: number;
  onChange: (minutes: number) => void;
}

function minutesToDate(minutes: number): Date {
  const d = new Date();
  d.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return d;
}

function fmt(minutes: number): string {
  const h = String(Math.floor(minutes / 60)).padStart(2, '0');
  const m = String(minutes % 60).padStart(2, '0');
  return `${h}:${m}`;
}

/** Tappable field that opens a native time picker (24h). */
export function TimeField({ label, minutes, onChange }: Props) {
  const { colors } = useTheme();
  const [showIos, setShowIos] = useState(false);

  const handle = (value: Date | undefined) => {
    if (value) onChange(value.getHours() * 60 + value.getMinutes());
  };

  const open = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: minutesToDate(minutes),
        mode: 'time',
        is24Hour: true,
        onChange: (_e, d) => handle(d),
      });
    } else {
      setShowIos(true);
    }
  };

  return (
    <View style={styles.wrapper}>
      <PressableScale onPress={open} activeScale={0.97}>
        <View style={styles.field}>
          <MaterialCommunityIcons
            name="clock-outline"
            size={18}
            color={colors.primary}
          />
          <View style={styles.texts}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.value}>{fmt(minutes)}</Text>
          </View>
        </View>
      </PressableScale>
      {showIos && Platform.OS === 'ios' ? (
        <DateTimePicker
          value={minutesToDate(minutes)}
          mode="time"
          is24Hour
          display="spinner"
          onChange={(_e, d) => {
            setShowIos(false);
            handle(d);
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F4F8FC',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  texts: {
    marginLeft: 10,
  },
  label: {
    fontSize: 12,
    color: STATIC.textSecondary,
    fontWeight: '600',
  },
  value: {
    fontSize: 18,
    fontWeight: '800',
    color: STATIC.textPrimary,
    marginTop: 1,
  },
});
