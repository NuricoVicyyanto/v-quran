import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet } from 'react-native';

import { radius } from '@/constants/theme';
import { useSettings } from '@/contexts/settings-context';

type IconButtonProps = {
  name: React.ComponentProps<typeof Ionicons>['name'];
  onPress?: () => void;
  label: string;
  size?: number;
  iconSize?: number;
  variant?: 'plain' | 'soft' | 'filled';
  active?: boolean;
  disabled?: boolean;
};

export function IconButton({
  name,
  onPress,
  label,
  size = 36,
  iconSize = 19,
  variant = 'plain',
  active = false,
  disabled = false,
}: IconButtonProps) {
  const { colors } = useSettings();

  const backgroundColor =
    variant === 'filled'
      ? colors.primary
      : variant === 'soft'
        ? colors.surfaceMuted
        : 'transparent';
  const iconColor =
    variant === 'filled' ? '#FFFFFF' : active ? colors.primary : colors.textSecondary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [
        styles.button,
        {
          width: size,
          height: size,
          borderRadius: radius.pill,
          backgroundColor,
          opacity: disabled ? 0.35 : pressed ? 0.55 : 1,
        },
      ]}>
      <Ionicons name={name} size={iconSize} color={iconColor} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
