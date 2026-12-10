import { Text } from 'react-native';

import type { HighlightPart } from '@/constants/quran';
import { splitHighlight } from '@/constants/quran';
import { useSettings } from '@/contexts/settings-context';

type HighlightTextProps = {
  text: string;
  query: string;
  style?: object;
  numberOfLines?: number;
};

export function HighlightText({ text, query, style, numberOfLines }: HighlightTextProps) {
  const { colors } = useSettings();
  const parts: HighlightPart[] = splitHighlight(text, query);

  return (
    <Text numberOfLines={numberOfLines} style={style}>
      {parts.map((part, index) =>
        part.match ? (
          <Text
            key={`${index}-${part.text}`}
            style={{ backgroundColor: colors.accentSoft, color: colors.text, fontWeight: '700' }}>
            {part.text}
          </Text>
        ) : (
          part.text
        ),
      )}
    </Text>
  );
}

