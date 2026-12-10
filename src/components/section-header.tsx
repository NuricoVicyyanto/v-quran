import { StyleSheet, Text, View } from 'react-native';

import { spacing, typography } from '@/constants/theme';
import { useSettings } from '@/contexts/settings-context';

type SectionHeaderProps = {
  title: string;
  caption?: string;
};

export function SectionHeader({ title, caption }: SectionHeaderProps) {
  const { colors } = useSettings();

  return (
    <View style={styles.row}>
      <Text style={[styles.title, { color: colors.textMuted }]}>{title.toUpperCase()}</Text>
      {caption ? (
        <Text style={[styles.caption, { color: colors.textMuted }]}>{caption}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.sm,
  },
  title: {
    fontSize: typography.section,
    fontWeight: '500',
    letterSpacing: -0.08,
  },
  caption: {
    fontSize: typography.section,
    fontWeight: '400',
  },
});
