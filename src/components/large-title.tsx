import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { spacing, typography } from '@/constants/theme';
import { useSettings } from '@/contexts/settings-context';

type LargeTitleProps = {
  children: string;
  accessory?: ReactNode;
};

export function LargeTitle({ children, accessory }: LargeTitleProps) {
  const { colors } = useSettings();

  return (
    <View style={styles.row}>
      <Text
        accessibilityRole="header"
        style={[styles.title, { color: colors.text }]}>
        {children}
      </Text>
      {accessory}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  title: {
    fontSize: typography.largeTitle,
    fontWeight: '700',
    letterSpacing: 0.37,
  },
});
