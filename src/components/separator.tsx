import { StyleSheet, View } from 'react-native';

import { spacing } from '@/constants/theme';
import { useSettings } from '@/contexts/settings-context';

type SeparatorProps = {
  inset?: number;
};

export function Separator({ inset = spacing.lg }: SeparatorProps) {
  const { colors } = useSettings();

  return (
    <View
      style={[styles.line, { backgroundColor: colors.border, marginLeft: inset }]}
    />
  );
}

const styles = StyleSheet.create({
  line: {
    height: StyleSheet.hairlineWidth,
  },
});
