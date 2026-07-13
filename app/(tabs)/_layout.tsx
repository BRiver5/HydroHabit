import { useState } from 'react';
import { View } from 'react-native';
import { Tabs } from 'expo-router';
import { TabBar } from '../../src/components/TabBar';
import { AmountInputModal } from '../../src/components/AmountInputModal';
import { useApp } from '../../src/state/AppProvider';
import { fromDisplayNumber, unitLabel } from '../../src/utils/units';

export default function TabsLayout() {
  const { settings, addWater } = useApp();
  const [quickAddVisible, setQuickAddVisible] = useState(false);

  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          animation: 'fade',
        }}
        tabBar={(props) => (
          <TabBar {...props} onFabPress={() => setQuickAddVisible(true)} />
        )}
      >
        <Tabs.Screen name="index" />
        <Tabs.Screen name="history" />
        <Tabs.Screen name="settings" />
      </Tabs>

      <AmountInputModal
        visible={quickAddVisible}
        title="Add water"
        unitLabel={unitLabel(settings.units)}
        confirmLabel="Add"
        onCancel={() => setQuickAddVisible(false)}
        onConfirm={(value) => {
          addWater(fromDisplayNumber(value, settings.units));
          setQuickAddVisible(false);
        }}
      />
    </View>
  );
}
