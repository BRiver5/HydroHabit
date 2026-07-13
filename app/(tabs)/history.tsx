import { useCallback, useEffect, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { BarChart } from 'react-native-gifted-charts';
import { Header } from '../../src/components/Header';
import { Card } from '../../src/components/Card';
import { SegmentedControl } from '../../src/components/SegmentedControl';
import { useApp } from '../../src/state/AppProvider';
import { useTheme } from '../../src/theme/ThemeProvider';
import { STATIC } from '../../src/theme/themes';
import { getDailyTotals } from '../../src/db/entries';
import {
  buildView,
  rangeForView,
  toTotalsMap,
  type HistoryView,
  type ViewData,
} from '../../src/utils/history';
import {
  formatAmount,
  toDisplayNumber,
  type Units,
} from '../../src/utils/units';

const VIEWS: HistoryView[] = ['daily', 'weekly', 'monthly'];
const VIEW_LABELS = ['Daily', 'Weekly', 'Monthly'];
const SCREEN_W = Dimensions.get('window').width;

export default function HistoryScreen() {
  const { settings, dataVersion } = useApp();
  const { colors } = useTheme();
  const [viewIndex, setViewIndex] = useState(0);
  const [data, setData] = useState<ViewData | null>(null);

  const view = VIEWS[viewIndex];
  const units = settings.units;
  const goal = settings.dailyGoalMl;

  const load = useCallback(async () => {
    const { startKey, endKey } = rangeForView(view);
    const rows = await getDailyTotals(startKey, endKey);
    setData(buildView(view, toTotalsMap(rows), goal));
  }, [view, goal]);

  useEffect(() => {
    load().catch(() => {});
  }, [load, dataVersion]);

  useFocusEffect(
    useCallback(() => {
      load().catch(() => {});
    }, [load, dataVersion])
  );

  return (
    <View style={styles.screen}>
      <Header title="History" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <SegmentedControl
          options={VIEW_LABELS}
          index={viewIndex}
          onChange={setViewIndex}
        />

        <Card style={styles.chartCard}>
          {data ? (
            <ChartBody
              view={view}
              data={data}
              units={units}
              primary={colors.primary}
            />
          ) : null}
        </Card>

        {view === 'monthly' && data?.summary ? (
          <MonthlySummaryCard
            avg={formatAmount(data.summary.avgMl, units)}
            daysMet={data.summary.daysMet}
            best={formatAmount(data.summary.bestMl, units)}
          />
        ) : null}

        <Text style={styles.breakdownTitle}>Breakdown</Text>
        {data?.breakdown.map((row) => (
          <View key={row.key} style={styles.breakdownRow}>
            <View>
              <Text style={styles.breakdownDate}>{row.label}</Text>
              <Text style={styles.breakdownTotal}>
                {formatAmount(row.totalMl, units)}
              </Text>
            </View>
            <PercentPill pct={row.pct} primary={colors.primary} />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

function ChartBody({
  view,
  data,
  units,
  primary,
}: {
  view: HistoryView;
  data: ViewData;
  units: Units;
  primary: string;
}) {
  const isDaily = view === 'daily';
  // Daily shows % of goal; weekly/monthly show volume (converted to unit).
  const barData = data.chart.map((b) => ({
    value: isDaily ? b.value : toDisplayNumber(b.value, units),
    label: b.label,
    frontColor: b.meetsGoal ? STATIC.good : primary,
    labelTextStyle: styles.axisLabel,
  }));

  const maxValue = isDaily
    ? data.maxValue
    : Math.max(1, toDisplayNumber(data.maxValue, units));

  const barWidth = view === 'monthly' ? 8 : view === 'weekly' ? 20 : 26;
  const spacing = view === 'monthly' ? 6 : view === 'weekly' ? 16 : 16;

  return (
    <BarChart
      data={barData}
      height={190}
      barWidth={barWidth}
      spacing={spacing}
      initialSpacing={14}
      roundedTop
      hideRules
      xAxisThickness={1}
      xAxisColor={STATIC.border}
      yAxisThickness={0}
      noOfSections={4}
      maxValue={maxValue}
      yAxisTextStyle={styles.yAxis}
      isAnimated={false}
      width={SCREEN_W - 90}
      disableScroll={view !== 'monthly'}
    />
  );
}

function MonthlySummaryCard({
  avg,
  daysMet,
  best,
}: {
  avg: string;
  daysMet: number;
  best: string;
}) {
  return (
    <Card style={styles.summaryCard}>
      <SummaryItem label="Avg / day" value={avg} />
      <View style={styles.summaryDivider} />
      <SummaryItem label="Goal met" value={`${daysMet} days`} />
      <View style={styles.summaryDivider} />
      <SummaryItem label="Best day" value={best} />
    </Card>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryItem}>
      <Text style={styles.summaryValue} numberOfLines={1}>
        {value}
      </Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

function PercentPill({ pct, primary }: { pct: number; primary: string }) {
  const met = pct >= 100;
  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: met ? STATIC.goodSoft : '#EEF3F9' },
      ]}
    >
      <Text
        style={[styles.pillText, { color: met ? STATIC.good : primary }]}
      >
        {pct}%
      </Text>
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
  chartCard: {
    marginTop: 18,
    paddingVertical: 22,
    paddingRight: 8,
  },
  axisLabel: {
    fontSize: 11,
    color: STATIC.textSecondary,
  },
  yAxis: {
    fontSize: 10,
    color: STATIC.textSecondary,
  },
  breakdownTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: STATIC.textPrimary,
    marginTop: 24,
    marginBottom: 12,
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: STATIC.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    shadowColor: '#1A2A45',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 1,
  },
  breakdownDate: {
    fontSize: 16,
    fontWeight: '700',
    color: STATIC.textPrimary,
  },
  breakdownTotal: {
    fontSize: 14,
    color: STATIC.textSecondary,
    marginTop: 3,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  pillText: {
    fontSize: 14,
    fontWeight: '800',
  },
  summaryCard: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '800',
    color: STATIC.textPrimary,
  },
  summaryLabel: {
    fontSize: 12,
    color: STATIC.textSecondary,
    marginTop: 4,
  },
  summaryDivider: {
    width: 1,
    height: 34,
    backgroundColor: STATIC.border,
  },
});
