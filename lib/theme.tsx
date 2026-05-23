import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

// ─── Color tokens ─────────────────────────────────────────────────────────────

export interface Colors {
  bg: string;
  bgSub: string;
  card: string;
  cardBorder: string;
  cardBorderStrong: string;
  text: string;
  textSub: string;
  textMuted: string;
  accent: string;
  accentBg: string;
  accentBorder: string;
  success: string;
  successBg: string;
  successBorder: string;
  danger: string;
  dangerBg: string;
  warning: string;
  warningBg: string;
  divider: string;
  inputBg: string;
  inputBorder: string;
  btnSecondary: string;
  btnSecondaryBorder: string;
  tabBar: string;
  tabBarBorder: string;
  tabActive: string;
  tabInactive: string;
  tabActivePill: string;
  statusBar: 'light-content' | 'dark-content';
}

export const DARK: Colors = {
  bg:                '#0B0B0F',
  bgSub:             '#121217',
  card:              'rgba(255,255,255,0.04)',
  cardBorder:        'rgba(255,255,255,0.07)',
  cardBorderStrong:  'rgba(255,255,255,0.11)',
  text:              '#FFFFFF',
  textSub:           '#B0B0C0',
  textMuted:         '#5A5A70',
  accent:            '#8B5CF6',
  accentBg:          'rgba(139,92,246,0.12)',
  accentBorder:      'rgba(139,92,246,0.28)',
  success:           '#22C55E',
  successBg:         'rgba(34,197,94,0.12)',
  successBorder:     'rgba(34,197,94,0.28)',
  danger:            '#EF4444',
  dangerBg:          'rgba(239,68,68,0.14)',
  warning:           '#F59E0B',
  warningBg:         'rgba(245,158,11,0.12)',
  divider:           'rgba(255,255,255,0.06)',
  inputBg:           'rgba(255,255,255,0.05)',
  inputBorder:       'rgba(255,255,255,0.08)',
  btnSecondary:      'rgba(255,255,255,0.07)',
  btnSecondaryBorder:'rgba(255,255,255,0.10)',
  tabBar:            '#121217',
  tabBarBorder:      'rgba(255,255,255,0.07)',
  tabActive:         '#8B5CF6',
  tabInactive:       '#5A5A70',
  tabActivePill:     'rgba(139,92,246,0.15)',
  statusBar:         'light-content',
};

export const LIGHT: Colors = {
  bg:                '#FFFFFF',
  bgSub:             '#F5F5F5',
  card:              '#F1F8E9',
  cardBorder:        'rgba(62,123,53,0.10)',
  cardBorderStrong:  'rgba(62,123,53,0.20)',
  text:              '#121212',
  textSub:           '#555555',
  textMuted:         '#9E9E9E',
  accent:            '#3E7B35',
  accentBg:          'rgba(62,123,53,0.08)',
  accentBorder:      'rgba(62,123,53,0.18)',
  success:           '#3E7B35',
  successBg:         'rgba(62,123,53,0.10)',
  successBorder:     'rgba(62,123,53,0.24)',
  danger:            '#DC2626',
  dangerBg:          'rgba(220,38,38,0.10)',
  warning:           '#D97706',
  warningBg:         'rgba(217,119,6,0.10)',
  divider:           'rgba(0,0,0,0.07)',
  inputBg:           '#F5F5F5',
  inputBorder:       'rgba(0,0,0,0.11)',
  btnSecondary:      'rgba(62,123,53,0.06)',
  btnSecondaryBorder:'rgba(62,123,53,0.14)',
  tabBar:            '#FFFFFF',
  tabBarBorder:      'rgba(0,0,0,0.09)',
  tabActive:         '#3E7B35',
  tabInactive:       '#9E9E9E',
  tabActivePill:     'rgba(62,123,53,0.12)',
  statusBar:         'dark-content',
};

const STORAGE_KEY = 'app_theme';

async function loadTheme(): Promise<boolean> {
  try {
    const val = Platform.OS === 'web'
      ? localStorage.getItem(STORAGE_KEY)
      : await SecureStore.getItemAsync(STORAGE_KEY);
    return val !== 'light';
  } catch {
    return true;
  }
}

async function saveTheme(isDark: boolean): Promise<void> {
  try {
    const val = isDark ? 'dark' : 'light';
    if (Platform.OS === 'web') {
      localStorage.setItem(STORAGE_KEY, val);
    } else {
      await SecureStore.setItemAsync(STORAGE_KEY, val);
    }
  } catch {}
}

// ─── Context ──────────────────────────────────────────────────────────────────

interface ThemeCtx {
  isDark: boolean;
  colors: Colors;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeCtx>({
  isDark: true,
  colors: DARK,
  toggleTheme: () => {},
});

export function AppThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    loadTheme().then(setIsDark);
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDark(prev => {
      const next = !prev;
      saveTheme(next);
      return next;
    });
  }, []);

  return (
    <ThemeContext.Provider value={{ isDark, colors: isDark ? DARK : LIGHT, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeCtx {
  return useContext(ThemeContext);
}
