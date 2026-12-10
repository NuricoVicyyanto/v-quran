import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { HighlightText } from '@/components/highlight-text';
import { LargeTitle } from '@/components/large-title';
import { MiniScrollbar } from '@/components/mini-scrollbar';
import { Screen } from '@/components/screen';
import { SearchField } from '@/components/search-field';
import { SectionHeader } from '@/components/section-header';
import { Separator } from '@/components/separator';
import { SurahListItem } from '@/components/surah-list-item';
import { spacing, typography } from '@/constants/theme';
import { useSettings } from '@/contexts/settings-context';
import { searchAyahs, searchSurahs, type SearchResult } from '@/data/quran';
import { useMiniScrollbar } from '@/hooks/use-mini-scrollbar';

export default function SearchScreen() {
  const { colors } = useSettings();
  const [query, setQuery] = useState('');
  const trimmed = query.trim();
  const active = trimmed.length >= 2;
  const listRef = useRef<FlatList<SearchResult>>(null);
  const scrollToOffset = useCallback((offset: number) => {
    listRef.current?.scrollToOffset({ offset, animated: false });
  }, []);
  const {
    scrollY,
    contentHeight,
    viewportHeight,
    onScroll,
    onContentSizeChange,
    onLayout,
  } = useMiniScrollbar();

  const surahResults = useMemo(
    () => (active ? searchSurahs(trimmed).slice(0, 5) : []),
    [active, trimmed],
  );
  const ayahResults = useMemo(
    () => (active ? searchAyahs(trimmed, 100) : []),
    [active, trimmed],
  );

  const openAyah = (surahId: number, ayahNumber: number) => {
    router.push({
      pathname: '/surah/[id]',
      params: { id: String(surahId), ayah: String(ayahNumber) },
    });
  };

  const header = (
    <View>
      <LargeTitle>Cari</LargeTitle>

      <View style={styles.searchWrap}>
        <SearchField value={query} onChangeText={setQuery} placeholder="Kata kunci" />
      </View>

      {!active ? (
        <EmptyState icon="search" title="Cari ayat atau surah" />
      ) : null}

      {active && surahResults.length > 0 ? (
        <>
          <SectionHeader title="Surah" />
          {surahResults.map((surah, index) => (
            <View key={surah.id}>
              <SurahListItem
                surah={surah}
                compact
                onPress={() => openAyah(surah.id, 1)}
              />
              {index < surahResults.length - 1 ? <Separator /> : null}
            </View>
          ))}
        </>
      ) : null}

      {active ? (
        <SectionHeader
          title="Ayat"
          caption={`${ayahResults.length}${ayahResults.length >= 100 ? '+' : ''}`}
        />
      ) : null}
    </View>
  );

  return (
    <Screen>
      <View style={styles.flex}>
        <FlatList
          ref={listRef}
          data={ayahResults}
          keyExtractor={(item) => `${item.surah.id}:${item.ayahNumber}`}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          onScroll={onScroll}
          onContentSizeChange={onContentSizeChange}
          onLayout={onLayout}
          scrollEventThrottle={16}
          ListHeaderComponent={header}
          ItemSeparatorComponent={() => <Separator />}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${item.surah.name} ayat ${item.ayahNumber}`}
              onPress={() => openAyah(item.surah.id, item.ayahNumber)}
              style={({ pressed }) => [
                styles.result,
                { backgroundColor: pressed ? colors.surfaceMuted : 'transparent' },
              ]}>
              <View style={styles.resultText}>
                <Text style={[styles.resultMeta, { color: colors.textMuted }]}>
                  {item.surah.name} · {item.ayahNumber}
                </Text>
                <HighlightText
                  text={item.translation}
                  query={trimmed}
                  numberOfLines={2}
                  style={[styles.resultTranslation, { color: colors.textSecondary }]}
                />
              </View>
              <Ionicons name="chevron-forward" size={13} color={colors.textMuted} />
            </Pressable>
          )}
          ListEmptyComponent={
            active ? (
              <EmptyState
                icon="search"
                title="Tidak ditemukan"
                actionLabel="Reset"
                onAction={() => setQuery('')}
              />
            ) : undefined
          }
          ListFooterComponent={<View style={styles.footer} />}
        />
        <MiniScrollbar
          scrollY={scrollY}
          contentHeight={contentHeight}
          viewportHeight={viewportHeight}
          onScrollTo={scrollToOffset}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    paddingBottom: spacing.lg,
  },
  searchWrap: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xs,
  },
  result: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minHeight: 64,
  },
  resultText: {
    flex: 1,
    minWidth: 0,
  },
  resultMeta: {
    fontSize: typography.footnote,
    fontWeight: '500',
  },
  resultTranslation: {
    fontSize: typography.subhead,
    lineHeight: 21,
    marginTop: 3,
  },
  footer: {
    height: spacing.xxxl,
  },
});
