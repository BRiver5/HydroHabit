import { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Header } from '../../src/components/Header';
import { Card } from '../../src/components/Card';
import { PressableScale } from '../../src/components/PressableScale';
import { SegmentedControl } from '../../src/components/SegmentedControl';
import { TimeField } from '../../src/components/TimeField';
import { AmountInputModal } from '../../src/components/AmountInputModal';
import { useApp } from '../../src/state/AppProvider';
import { useTheme } from '../../src/theme/ThemeProvider';
import { STATIC, THEMES, THEME_ORDER } from '../../src/theme/themes';
import {
  CONTAINER_LABELS,
  CONTAINER_ORDER,
  containerIcon,
} from '../../src/utils/containers';
import {
  fromDisplayNumber,
  toDisplayNumber,
  unitLabel,
} from '../../src/utils/units';

const FREQUENCIES = [1, 2, 3];

export default function SettingsScreen() {
  const { settings, updateSettings } = useApp();
  const { colors } = useTheme();
  const [goalVisible, setGoalVisible] = useState(false);

  const units = settings.units;
  const unit = unitLabel(units);

  return (
    <View style={styles.screen}>
      <Header title="Settings" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Theme color */}
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Theme color</Text>
          <View style={styles.swatchRow}>
            {THEME_ORDER.map((name) => {
              const selected = settings.themeColor === name;
              return (
                <PressableScale
                  key={name}
                  onPress={() => updateSettings({ themeColor: name })}
                  activeScale={0.88}
                >
                  <View
                    style={[
                      styles.swatch,
                      { backgroundColor: THEMES[name].primary },
                      selected && styles.swatchSelected,
                    ]}
                  >
                    {selected ? (
                      <MaterialCommunityIcons
                        name="check"
                        size={22}
                        color="#FFFFFF"
                      />
                    ) : null}
                  </View>
                </PressableScale>
              );
            })}
          </View>
        </Card>

        {/* Container type */}
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Container</Text>
          <View style={styles.containerRow}>
            {CONTAINER_ORDER.map((type) => {
              const selected = settings.containerType === type;
              return (
                <PressableScale
                  key={type}
                  onPress={() => updateSettings({ containerType: type })}
                  style={styles.containerItem}
                  activeScale={0.94}
                >
                  <View
                    style={[
                      styles.containerCard,
                      selected && {
                        borderColor: colors.primary,
                        backgroundColor: colors.primarySoft,
                      },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={containerIcon(type)}
                      size={26}
                      color={selected ? colors.primary : STATIC.textSecondary}
                    />
                    <Text
                      style={[
                        styles.containerLabel,
                        selected && { color: colors.primary },
                      ]}
                    >
                      {CONTAINER_LABELS[type]}
                    </Text>
                  </View>
                </PressableScale>
              );
            })}
          </View>
        </Card>

        {/* Daily goal + units */}
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Daily goal</Text>
          <PressableScale onPress={() => setGoalVisible(true)} activeScale={0.98}>
            <View style={styles.goalField}>
              <Text style={styles.goalValue}>
                {toDisplayNumber(settings.dailyGoalMl, units)} {unit}
              </Text>
              <MaterialCommunityIcons
                name="pencil"
                size={18}
                color={STATIC.textSecondary}
              />
            </View>
          </PressableScale>

          <Text style={[styles.cardTitle, styles.spacer]}>Units</Text>
          <SegmentedControl
            options={['ml', 'oz']}
            index={units === 'oz' ? 1 : 0}
            onChange={(i) => updateSettings({ units: i === 1 ? 'oz' : 'ml' })}
          />
        </Card>

        {/* Reminders */}
        <Card style={styles.card}>
          <View style={styles.reminderHeader}>
            <Text style={styles.cardTitle}>Reminders</Text>
            <Switch
              value={settings.remindersEnabled}
              onValueChange={(v) => updateSettings({ remindersEnabled: v })}
              trackColor={{ true: colors.primary, false: '#CDD6E2' }}
              thumbColor="#FFFFFF"
            />
          </View>

          {settings.remindersEnabled ? (
            <>
              <Text style={styles.subLabel}>Remind me every</Text>
              <View style={styles.freqRow}>
                {FREQUENCIES.map((h) => {
                  const active = settings.reminderIntervalHours === h;
                  return (
                    <PressableScale
                      key={h}
                      onPress={() =>
                        updateSettings({ reminderIntervalHours: h })
                      }
                      style={styles.freqItem}
                      activeScale={0.94}
                    >
                      <View
                        style={[
                          styles.freqChip,
                          active && { backgroundColor: colors.primary },
                        ]}
                      >
                        <Text
                          style={[
                            styles.freqText,
                            { color: active ? '#FFFFFF' : STATIC.textPrimary },
                          ]}
                        >
                          {h}h
                        </Text>
                      </View>
                    </PressableScale>
                  );
                })}
              </View>

              <View style={styles.timeRow}>
                <TimeField
                  label="Start"
                  minutes={settings.reminderStartMinutes}
                  onChange={(m) =>
                    updateSettings({ reminderStartMinutes: m })
                  }
                />
                <View style={{ width: 12 }} />
                <TimeField
                  label="End"
                  minutes={settings.reminderEndMinutes}
                  onChange={(m) => updateSettings({ reminderEndMinutes: m })}
                />
              </View>

              {settings.reminderEndMinutes <=
              settings.reminderStartMinutes ? (
                <Text style={styles.warn}>
                  End time must be after start time for reminders to fire.
                </Text>
              ) : null}
            </>
          ) : (
            <Text style={styles.reminderOffText}>
              Turn on reminders to get gentle nudges to drink water during your
              chosen hours.
            </Text>
          )}
        </Card>
      </ScrollView>

      <AmountInputModal
        visible={goalVisible}
        title="Daily goal"
        initialValue={String(toDisplayNumber(settings.dailyGoalMl, units))}
        unitLabel={unit}
        confirmLabel="Save"
        minValue={units === 'oz' ? 1 : 100}
        onCancel={() => setGoalVisible(false)}
        onConfirm={(value) => {
          updateSettings({ dailyGoalMl: fromDisplayNumber(value, units) });
          setGoalVisible(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: STATIC.background,
  },
  content: {
    padding: 18,
    paddingBottom: 40,
  },
  card: {
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: STATIC.textPrimary,
    marginBottom: 14,
  },
  spacer: {
    marginTop: 22,
  },
  swatchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  swatch: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchSelected: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#1A2A45',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 4,
  },
  containerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  containerItem: {
    flex: 1,
    marginHorizontal: 4,
  },
  containerCard: {
    borderWidth: 1.5,
    borderColor: STATIC.border,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  containerLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: STATIC.textSecondary,
    marginTop: 8,
  },
  goalField: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F4F8FC',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  goalValue: {
    fontSize: 20,
    fontWeight: '800',
    color: STATIC.textPrimary,
  },
  reminderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  subLabel: {
    fontSize: 14,
    color: STATIC.textSecondary,
    marginTop: 12,
    marginBottom: 10,
    fontWeight: '600',
  },
  freqRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  freqItem: {
    flex: 1,
    marginHorizontal: 4,
  },
  freqChip: {
    backgroundColor: '#F0F4F9',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  freqText: {
    fontSize: 16,
    fontWeight: '700',
  },
  timeRow: {
    flexDirection: 'row',
    marginTop: 14,
  },
  warn: {
    color: STATIC.danger,
    fontSize: 13,
    marginTop: 12,
    fontWeight: '500',
  },
  reminderOffText: {
    fontSize: 14,
    color: STATIC.textSecondary,
    lineHeight: 20,
    marginTop: 4,
  },
});
