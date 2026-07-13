// Theme palette definitions. Switching theme recolors primary buttons, the
// progress ring, and the header gradient app-wide (see ThemeProvider).

export type ThemeName =
  | 'blue'
  | 'cyan'
  | 'teal'
  | 'purple'
  | 'pink'
  | 'orange';

export interface ThemeColors {
  /** Main brand color: primary buttons, active states, ring fill. */
  primary: string;
  /** Darker shade — top of the header gradient. */
  primaryDark: string;
  /** Lighter shade — bottom of header gradient / soft accents. */
  primaryLight: string;
  /** Very soft tint used for icon chips and selected backgrounds. */
  primarySoft: string;
}

export interface StaticColors {
  background: string;
  card: string;
  textPrimary: string;
  textSecondary: string;
  good: string;
  goodSoft: string;
  border: string;
  ringTrack: string;
  danger: string;
}

export const THEME_ORDER: ThemeName[] = [
  'blue',
  'cyan',
  'teal',
  'purple',
  'pink',
  'orange',
];

export const THEMES: Record<ThemeName, ThemeColors> = {
  blue: {
    primary: '#2196F3',
    primaryDark: '#1976D2',
    primaryLight: '#64B5F6',
    primarySoft: '#E3F2FD',
  },
  cyan: {
    primary: '#00BCD4',
    primaryDark: '#0097A7',
    primaryLight: '#4DD0E1',
    primarySoft: '#E0F7FA',
  },
  teal: {
    primary: '#26A69A',
    primaryDark: '#00897B',
    primaryLight: '#4DB6AC',
    primarySoft: '#E0F2F1',
  },
  purple: {
    primary: '#7E57C2',
    primaryDark: '#5E35B1',
    primaryLight: '#9575CD',
    primarySoft: '#EDE7F6',
  },
  pink: {
    primary: '#EC407A',
    primaryDark: '#D81B60',
    primaryLight: '#F06292',
    primarySoft: '#FCE4EC',
  },
  orange: {
    primary: '#FF7043',
    primaryDark: '#F4511E',
    primaryLight: '#FF8A65',
    primarySoft: '#FBE9E7',
  },
};

export const STATIC: StaticColors = {
  background: '#F5F8FC',
  card: '#FFFFFF',
  textPrimary: '#1A1F36',
  textSecondary: '#8A93A6',
  good: '#4CAF50',
  goodSoft: '#E7F6E9',
  border: '#EEF2F7',
  ringTrack: '#E7EEF6',
  danger: '#EF5350',
};

export const DEFAULT_THEME: ThemeName = 'blue';
