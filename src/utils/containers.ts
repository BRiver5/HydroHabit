import type { ComponentProps } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';

// Container type is purely cosmetic: it changes the default icon shown on
// quick-add buttons and history/record rows.

export type ContainerType = 'glass' | 'cup' | 'bottle' | 'can';

type MCIName = ComponentProps<typeof MaterialCommunityIcons>['name'];

export const CONTAINER_ORDER: ContainerType[] = [
  'glass',
  'cup',
  'bottle',
  'can',
];

const ICONS: Record<ContainerType, MCIName> = {
  glass: 'cup-water',
  cup: 'coffee-outline',
  bottle: 'bottle-soda-outline',
  can: 'cup',
};

export const CONTAINER_LABELS: Record<ContainerType, string> = {
  glass: 'Glass',
  cup: 'Cup',
  bottle: 'Bottle',
  can: 'Can',
};

export function containerIcon(type: ContainerType): MCIName {
  return ICONS[type];
}
