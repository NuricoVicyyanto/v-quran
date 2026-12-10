import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { spacing, typography } from '@/constants/theme';
import { useSettings } from '@/contexts/settings-context';

type EmptyStateProps = {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ icon, title, description, actionLabel, onAction }: EmptyStateProps) {
  const { colors } = useSettings();

  return (
    <View style={styles.container}>
      <Ionicons name={icon} size={42} color={colors.textMuted} />
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {description ? (
        <Text style={[styles.description, { color: colors.textSecondary }]}>{description}</Text>
      ) : null}
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          style={({ pressed }) => ({ opacity: pressed ? 0.4 : 1, padding: spacing.sm })}>
          <Text style={[styles.action, { color: colors.primary }]}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: spacing.xxxl,
    paddingTop: 120,
  },
  title: {
    fontSize: typography.headline,
    fontWeight: '600',
    marginTop: spacing.md,
    textAlign: 'center',
  },
  description: {
    fontSize: typography.footnote,
    lineHeight: 18,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  action: {
    fontSize: typography.body - 1,
    fontWeight: '500',
  },
});
