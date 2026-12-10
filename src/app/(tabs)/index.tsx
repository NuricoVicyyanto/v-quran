import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { LargeTitle } from '@/components/large-title';
import { Screen } from '@/components/screen';
import { SearchField } from '@/components/search-field';
import { SectionHeader } from '@/components/section-header';
import { Separator } from '@/components/separator';
import { SurahListItem } from '@/components/surah-list-item';
import { radius, spacing, typography } from '@/constants/theme';
import { useLibrary } from '@/contexts/library-context';
import { useSettings } from '@/contexts/settings-context';
import { searchSurahs } from '@/data/quran';

export default function HomeScreen() {
  const { colors } = useSettings();
  const { lastRead, hydrated } = useLibrary();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => searchSurahs(query), [query]);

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
              { backgroundColor: colors.surface, opacity: pressed ? 0.6 : 1 },
            ]}>
            <View style={[styles.continueIcon, { backgroundColor: colors.primarySoft }]}>
              <Ionicons name="book" size={17} color={colors.primary} />
            </View>
            <View style={styles.continueText}>
              <Text style={[styles.continueTitle, { color: colors.text }]} numberOfLines={1}>
                {lastRead.surahName}
              </Text>
              <Text style={[styles.continueMeta, { color: colors.textSecondary }]}>
                Ayat {lastRead.ayahNumber}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={13} color={colors.textMuted} />
          </Pressable>
        </>
      ) : null}

      <SectionHeader title="Surah" caption={`${filtered.length}`} />
    </View>
  );

  return (
    <Screen>
      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={header}
        ItemSeparatorComponent={() => <Separator />}
        renderItem={({ item }) => (
          <SurahListItem surah={item} onPress={() => openSurah(item.id)} />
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
    </Screen>
  );
}

const styles = StyleSheet.create({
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
  },
  continueIcon: {
    width: 32,
    height: 32,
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
  footer: {
    height: spacing.xxxl,
  },
});
