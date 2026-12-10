import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { LargeTitle } from '@/components/large-title';
import { MiniScrollbar } from '@/components/mini-scrollbar';
import { Screen } from '@/components/screen';
import { SearchField } from '@/components/search-field';
import { SectionHeader } from '@/components/section-header';
import { Separator } from '@/components/separator';
import { SurahListItem } from '@/components/surah-list-item';
import { ARABIC_FONT, radius, spacing, typography } from '@/constants/theme';
import { useLibrary } from '@/contexts/library-context';
import { useSettings } from '@/contexts/settings-context';
import { searchSurahs, getSurahMeta, type Surah } from '@/data/quran';
import { useMiniScrollbar } from '@/hooks/use-mini-scrollbar';

export default function HomeScreen() {
  const { colors } = useSettings();
  const { lastRead, hydrated, progressBySurah } = useLibrary();
  const [query, setQuery] = useState('');
  const listRef = useRef<FlatList<Surah>>(null);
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

  const filtered = useMemo(() => searchSurahs(query), [query]);
  const lastReadSurah = lastRead ? getSurahMeta(lastRead.surahId) : undefined;

  const openSurah = (id: number, ayah?: number) => {
    router.push({
      pathname: '/surah/[id]',
      params: ayah ? { id: String(id), ayah: String(ayah) } : { id: String(id) },
    });
  };

  const header = (
    <View>
      <LargeTitle>Al-Qur’an</LargeTitle>

      <View style={styles.searchWrap}>
        <SearchField value={query} onChangeText={setQuery} placeholder="Cari surah" />
      </View>

      {hydrated && lastRead ? (
        <>
          <SectionHeader title="Lanjutkan" />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Lanjutkan bacaan"
            onPress={() => openSurah(lastRead.surahId, lastRead.ayahNumber)}
            style={({ pressed }) => [
              styles.continueRow,
              {
                backgroundColor: colors.primarySoft,
                borderColor: colors.border,
                opacity: pressed ? 0.7 : 1,
              },
            ]}>
            <View style={[styles.continueIcon, { backgroundColor: colors.surface }]}>
              <Ionicons name="book" size={17} color={colors.primary} />
            </View>

            <View style={styles.continueText}>
              <Text
                style={[styles.continueTitle, { color: colors.text }]}
                numberOfLines={1}>
                {lastRead.surahName}
              </Text>
              <Text style={[styles.continueMeta, { color: colors.textSecondary }]}>
                Ayat {lastRead.ayahNumber} dari {lastRead.ayahCount}
              </Text>
            </View>

            {lastReadSurah ? (
              <Text
                numberOfLines={1}
                style={[styles.continueArabic, { color: colors.textSecondary }]}>
                {lastReadSurah.arabicName}
              </Text>
            ) : null}

            <View style={[styles.continueArrow, { backgroundColor: colors.surface }]}>
              <Ionicons name="arrow-forward" size={14} color={colors.primary} />
            </View>
          </Pressable>
        </>
      ) : null}

      <SectionHeader title="Surah" caption={`${filtered.length}`} />
    </View>
  );

  return (
    <Screen>
      <View style={styles.flex}>
        <FlatList
          ref={listRef}
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          onScroll={onScroll}
          onContentSizeChange={onContentSizeChange}
          onLayout={onLayout}
          scrollEventThrottle={16}
          ListHeaderComponent={header}
          ItemSeparatorComponent={() => <Separator />}
          renderItem={({ item }) => (
            <SurahListItem
              surah={item}
              progressAyah={progressBySurah[item.id]?.ayahNumber}
              onPress={() => openSurah(item.id)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon="search"
              title="Tidak ditemukan"
              actionLabel="Reset"
              onAction={() => setQuery('')}
            />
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
  continueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginHorizontal: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  continueIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueText: {
    flex: 1,
    minWidth: 0,
  },
  continueTitle: {
    fontSize: typography.body - 1,
    fontWeight: '600',
  },
  continueMeta: {
    fontSize: typography.footnote,
    marginTop: 1,
  },
  continueArabic: {
    fontFamily: ARABIC_FONT,
    fontSize: 20,
    lineHeight: 30,
    writingDirection: 'rtl',
  },
  continueArrow: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    height: spacing.xxxl,
  },
});
