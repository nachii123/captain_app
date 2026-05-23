import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import * as Haptics from 'expo-haptics';
import { Tabs } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/lib/theme';
import { pendingCountStore } from '@/lib/pendingCountStore';

// ─── Tab configuration ─────────────────────────────────────────────────────

const TABS = [
  { name: 'home',    title: 'Home',    icon: 'house.fill'          },
  { name: 'orders',  title: 'Orders',  icon: 'bell.fill'           },
  { name: 'explore', title: 'Active',  icon: 'list.clipboard.fill' },
  { name: 'profile', title: 'Account', icon: 'person.fill'         },
] as const;

// Screens that should hide the tab bar entirely
const HIDDEN_ON = new Set(['index', 'login', 'register']);

// ─── Custom tab bar ────────────────────────────────────────────────────────

function CaptainTabBar({ state, navigation }: BottomTabBarProps) {
  const insets  = useSafeAreaInsets();
  const { colors } = useTheme();
  const [pendingCount, setPendingCount] = useState(pendingCountStore.get());

  useEffect(() => pendingCountStore.subscribe(setPendingCount), []);

  const currentName = state.routes[state.index]?.name;
  if (HIDDEN_ON.has(currentName)) return null;

  return (
    <View
      style={[
        styles.bar,
        {
          bottom: Math.max(20, insets.bottom + 12),
          backgroundColor: colors.tabBar,
          borderColor: colors.tabBarBorder,
        },
      ]}
    >
      {TABS.map(tab => {
        const routeIndex = state.routes.findIndex(r => r.name === tab.name);
        if (routeIndex === -1) return null;

        const isFocused = state.index === routeIndex;
        const color = isFocused ? colors.tabActive : colors.tabInactive;

        const onPress = () => {
          if (Platform.OS === 'ios') {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }
          const event = navigation.emit({
            type: 'tabPress',
            target: state.routes[routeIndex].key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(tab.name);
          }
        };

        return (
          <TouchableOpacity
            key={tab.name}
            style={styles.tabItem}
            onPress={onPress}
            activeOpacity={0.75}
            accessibilityRole="tab"
            accessibilityState={{ selected: isFocused }}
            accessibilityLabel={tab.title}
          >
            {/* Active pill behind icon */}
            {isFocused && <View style={[styles.activePill, { backgroundColor: colors.tabActivePill }]} />}

            <View>
              <IconSymbol name={tab.icon} size={20} color={color} />
              {tab.name === 'orders' && pendingCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {pendingCount > 9 ? '9+' : pendingCount}
                  </Text>
                </View>
              )}
            </View>

            <Text
              style={[styles.label, { color }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
            >
              {tab.title}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// ─── Layout ────────────────────────────────────────────────────────────────

export default function TabLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      screenOptions={{ headerShown: false, freezeOnBlur: true }}
      sceneContainerStyle={{ backgroundColor: colors.bg }}
      detachInactiveScreens={false}
      tabBar={props => <CaptainTabBar {...props} />}
    >
      {/* Auth / utility screens — registered for routing, not shown in bar */}
      <Tabs.Screen name="index" />
      <Tabs.Screen name="login" />
      <Tabs.Screen name="register" />
      <Tabs.Screen name="cart" />

      {/* Visible tabs */}
      <Tabs.Screen name="home"    options={{ title: 'Home' }} />
      <Tabs.Screen name="orders"  options={{ title: 'Orders' }} />
      <Tabs.Screen name="explore" options={{ title: 'Active' }} />
      <Tabs.Screen name="profile" options={{ title: 'Account' }} />
    </Tabs>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: -5, right: -7,
    minWidth: 16, height: 16,
    borderRadius: 8,
    backgroundColor: '#EF4444',
    alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: { color: '#fff', fontSize: 9, fontWeight: '800' },

  bar: {
    position: 'absolute',
    left: 16,
    right: 16,
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#121217',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    shadowColor: '#000',
    shadowOpacity: 0.45,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 18,
    elevation: 14,
  },

  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 8,
    position: 'relative',
  },

  activePill: {
    position: 'absolute',
    top: 6,
    width: 40,
    height: 28,
    borderRadius: 10,
    backgroundColor: 'rgba(139,92,246,0.15)',
  },

  label: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.1,
    textAlign: 'center',
    width: '90%',
  },
});
