import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  type ViewStyle,
  type TextStyle,
} from 'react-native';
import { useTheme } from '@/lib/theme';

type Variant = 'primary' | 'danger' | 'outline' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
}

const SIZE_CONTAINER: Record<Size, ViewStyle> = {
  sm: { paddingHorizontal: 10, paddingVertical: 6,  borderRadius: 7  },
  md: { paddingHorizontal: 14, paddingVertical: 9,  borderRadius: 8  },
  lg: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10 },
};

const SIZE_TEXT: Record<Size, TextStyle> = {
  sm: { fontSize: 11 },
  md: { fontSize: 13 },
  lg: { fontSize: 14 },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
}: ButtonProps) {
  const { colors } = useTheme();

  const containerStyle: ViewStyle = (() => {
    switch (variant) {
      case 'primary': return { backgroundColor: colors.accent };
      case 'danger':  return { backgroundColor: colors.danger };
      case 'outline': return { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.accent };
      case 'ghost':   return { backgroundColor: colors.accentBg };
    }
  })();

  const textColor: string = (() => {
    switch (variant) {
      case 'primary': return '#ffffff';
      case 'danger':  return '#ffffff';
      case 'outline': return colors.accent;
      case 'ghost':   return colors.accent;
    }
  })();

  return (
    <TouchableOpacity
      style={[
        styles.base,
        containerStyle,
        SIZE_CONTAINER[size],
        fullWidth && styles.fullWidth,
        (disabled || loading) && styles.disabled,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.72}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <Text style={[styles.text, { color: textColor }, SIZE_TEXT[size]]}>
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: { flex: 1 },
  disabled:  { opacity: 0.4 },
  text: {
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
