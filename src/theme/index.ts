import { config as defaultConfig } from '@gluestack-ui/config';

export const gluestackTheme = {
  ...defaultConfig,

  tokens: {
    ...defaultConfig.tokens,

    colors: {
      ...defaultConfig.tokens.colors,

      // =================================================
      // 🔥 PRIMARY (marca / CTA)
      // =================================================
      primary0: '#FFF7ED',
      primary50: '#FFEDD5',
      primary100: '#FED7AA',
      primary200: '#FDBA74',
      primary300: '#FB923C',
      primary400: '#FF8C1A',
      primary500: '#FF7A00',
      primary600: '#EA580C',
      primary700: '#C2410C',
      primary800: '#9A3412',
      primary900: '#7C2D12',

      // =================================================
      // 🌞 LIGHT MODE (BASE)
      // =================================================
      lightBackground0: '#FFFFFF',
      lightBackground50: '#F9F9F9',
      lightBackground100: '#E5E7EB',
      lightBackground200: '#D1D5DB',

      lightText0: '#0B2D4D',
      lightText50: '#4A4A4A',
      lightText100: '#9CA3AF',

      // =================================================
      // 🌑 DARK MODE (BASE)
      // =================================================
      darkBackground0: '#020617',
      darkBackground50: '#0F172A',
      darkBackground100: '#1E293B',
      darkBackground200: '#334155',

      darkText0: '#F8FAFC',
      darkText50: '#CBD5E1',
      darkText100: '#94A3B8',

      // =================================================
      // ⚠️ STATUS
      // =================================================
      success500: '#22C55E',
      warning500: '#FACC15',
      error500: '#EF4444',
      info500: '#38BDF8',

      // =================================================
      // 🧠 SEMANTIC ALIASES (AUTO LIGHT/DARK)
      // =================================================
      background: {
        _light: '$lightBackground0',
        _dark: '$darkBackground50',
      },

      surface: {
        _light: '$lightBackground50',
        _dark: '$darkBackground100',
      },

      surfaceElevated: {
        _light: '$lightBackground100',
        _dark: '$darkBackground0',
      },

      border: {
        _light: '$lightBackground200',
        _dark: '$darkBackground200',
      },

      text: {
        _light: '$lightText0',
        _dark: '$darkText0',
      },

      textSecondary: {
        _light: '$lightText50',
        _dark: '$darkText50',
      },

      textDisabled: {
        _light: '$lightText100',
        _dark: '$darkText100',
      },
    },
  },
};
