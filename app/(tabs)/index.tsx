import { useCallback, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Header } from '../../src/components/Header';
import { Card } from '../../src/components/Card';
import { ProgressRing } from '../../src/components/ProgressRing';
import { RecordRow } from '../../src/components/RecordRow';
import { PressableScale } from '../../src/components/PressableScale';
import { AmountInputModal } from '../../src/components/AmountInputModal';
import { useApp } from '../../src/state/AppProvider';
import { useTheme } from '../../src/theme/ThemeProvider';
import { STATIC } from '../../src/theme/themes';
import { containerIcon } from '../../src/utils/containers';
import {
  fromDisplayNumber,
  toDisplayNumber,
  unitLabel,
} from '../../src/utils/units';
import { formatHeaderDate } from '../../src/utils/date';

export default function HomeScreen() {
  const {
    settings,
    todayEntries,
    todayTotalMl,
    addWater,
    removeEntry,
    updateSettings,
    refreshToday,
  } = useApp();
  const { colors } = useTheme();

  const [customVisible, setCustomVisible] = useState(false);
  const [goalVisible, setGoalVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refreshToday().catch(() => {});
    }, [refreshToday])
  );

  const units = settings.units;
  const unit = unitLabel(units);
  const goal = settings.dailyGoalMl;
  const fill = goal > 0 ? todayTotalMl / goal : 0;
  const percent = goal > 0 ? Math.round((todayTotalMl / goal) * 100) : 0;
  const goalMet = todayTotalMl >= goal && goal > 0;

  return (
    <View style={styles.screen}>
      <Header
        title="HydroHabit"
        subtitle={formatHeaderDate()}
        right={
          <View style={styles.logoChip}>
            <MaterialCommunityIcons name="water" size={26} color="#FFFFFF" />
          </View>
        }
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Progress card */}
        <Card style={styles.ringCard}>
          <ProgressRing fill={fill}>
            <Text
              style={[
                styles.percent,
                { color: goalMet ? STATIC.good : STATIC.textPrimary },
              ]}
            >
              {percent}%
            </Text>
            <Text style={styles.ringSub}>
              {toDisplayNumber(todayTotalMl, units)} {unit}
            </Text>
          </ProgressRing>

          <PressableScale onPress={() => setGoalVisible(true)} activeScale={0.97}>
            <View style={styles.goalRow}>
              <Text style={styles.goalText}>
                <Text style={[styles.goalCurrent, { color: colors.primary }]}>
                  {toDisplayNumber(todayTotalMl, units)}
                </Text>
                {`  /  ${toDisplayNumber(goal, units)} ${unit}`}
              </Text>
              <MaterialCommunityIcons
                name="pencil"
                size={18}
                color={STATIC.textSecondary}
                style={{ marginLeft: 8 }}
              />
            </View>
          </PressableScale>
          <Text style={styles.goalLabel}>Daily goal</Text>
        </Card>

        {/* Quick-add grid */}
        <View style={styles.grid}>
          {settings.presetVolumes.map((preset) => (
            <PressableScale
              key={preset}
              onPress={() => addWater(preset)}
              style={styles.gridItem}
            >
              <View style={styles.presetCard}>
                <MaterialCommunityIcons
                  name={containerIcon(settings.containerType)}
                  size={26}
                  color={colors.primary}
                />
                <Text style={styles.presetLabel}>
                  {toDisplayNumber(preset, units)} {unit}
                </Text>
              </View>
            </PressableScale>
          ))}

          <PressableScale
            onPress={() => setCustomVisible(true)}
            style={styles.gridItem}
          >
            <View style={[styles.customCard, { backgroundColor: colors.primary }]}>
              <MaterialCommunityIcons name="plus" size={26} color="#FFFFFF" />
              <Text style={styles.customLabel}>Custom</Text>
            </View>
          </PressableScale>
        </View>

        {/* Today's records */}
        <View style={styles.recordsHeader}>
          <Text style={styles.sectionTitle}>Today&apos;s records</Text>
          {todayEntries.length > 0 ? (
            <Text style={[styles.count, { color: colors.primary }]}>
              {todayEntries.length}{' '}
              {todayEntries.length === 1 ? 'entry' : 'entries'}
            </Text>
          ) : null}
        </View>

        {todayEntries.length === 0 ? (
          <View style={styles.empty}>
            <MaterialCommunityIcons
              name="cup-water"
              size={40}
              color={STATIC.textSecondary}
            />
            <Text style={styles.emptyText}>
              No entries yet — log your first glass!
            </Text>
          </View>
        ) : (
          todayEntries.map((entry) => (
            <RecordRow
              key={entry.id}
              entry={entry}
              container={settings.containerType}
              units={units}
              onDelete={() => removeEntry(entry.id)}
            />
          ))
        )}
      </ScrollView>

      {/* Custom amount */}
      <AmountInputModal
        visible={customVisible}
        title="Custom amount"
        unitLabel={unit}
        confirmLabel="Add"
        onCancel={() => setCustomVisible(false)}
        onConfirm={(value) => {
          addWater(fromDisplayNumber(value, units));
          setCustomVisible(false);
        }}
      />

      {/* Edit daily goal */}
      <AmountInputModal
        visible={goalVisible}
        title="Daily goal"
        initialValue={String(toDisplayNumber(goal, units))}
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
  logoChip: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCard: {
    alignItems: 'center',
    paddingVertical: 26,
  },
  percent: {
    fontSize: 46,
    fontWeight: '800',
  },
  ringSub: {
    fontSize: 16,
    color: STATIC.textSecondary,
    fontWeight: '600',
    marginTop: 2,
  },
  goalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 22,
  },
  goalText: {
    fontSize: 22,
    fontWeight: '700',
    color: STATIC.textPrimary,
  },
  goalCurrent: {
    fontWeight: '800',
  },
  goalLabel: {
    fontSize: 14,
    color: STATIC.textSecondary,
    marginTop: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 22,
  },
  gridItem: {
    width: '31.5%',
    marginBottom: 12,
  },
  presetCard: {
    backgroundColor: STATIC.card,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: '#1A2A45',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  presetLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: STATIC.textPrimary,
    marginTop: 8,
  },
  customCard: {
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: '#1A2A45',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
  },
  customLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 8,
  },
  recordsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: STATIC.textPrimary,
  },
  count: {
    fontSize: 15,
    fontWeight: '700',
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 34,
  },
  emptyText: {
    fontSize: 15,
    color: STATIC.textSecondary,
    marginTop: 10,
    textAlign: 'center',
  },
});
