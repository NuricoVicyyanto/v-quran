import Ionicons from '@expo/vector-icons/Ionicons';
import * as Clipboard from 'expo-clipboard';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { AyahCard } from '@/components/ayah-card';
import { EmptyState } from '@/components/empty-state';
import { IconButton } from '@/components/icon-button';
import { Screen } from '@/components/screen';
import { Separator } from '@/components/separator';
import { ARABIC_FONT, radius, spacing, typography } from '@/constants/theme';
import { getAudioUrl } from '@/constants/quran';
import { useLibrary } from '@/contexts/library-context';
import { useSettings } from '@/contexts/settings-context';
import { useToast } from '@/contexts/toast-context';
import { getJuzRange, getSurah, type Ayah, type SurahContent } from '@/data/quran';

const BISMILLAH = 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ';

const VIEWABILITY_CONFIG = {
  itemVisiblePercentThreshold: 30,
  minimumViewTime: 150,
};

function goBack() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/');
  }
}

export default function SurahScreen() {
  const params = useLocalSearchParams<{ id?: string | string[]; ayah?: string | string[] }>();
  const rawId = Array.isArray(params.id) ? params.id[0] : params.id;
  const rawAyah = Array.isArray(params.ayah) ? params.ayah[0] : params.ayah;
  const surahId = Number(rawId);
  const surah = useMemo(() => getSurah(surahId), [surahId]);

  if (!surah) {
    return (
      <Screen edges={['bottom']}>
        <Stack.Screen options={{ title: 'Surah' }} />
        <EmptyState
          icon="alert-circle-outline"
          title="Surah tidak ditemukan"
          actionLabel="Kembali"
          onAction={goBack}
        />
      </Screen>
    );
  }

  const parsedAyah = Number(rawAyah);
  const initialAyah =
    Number.isFinite(parsedAyah) && parsedAyah > 0
      ? Math.min(Math.floor(parsedAyah), surah.ayahCount)
      : 1;

  return <SurahReader key={surah.id} surah={surah} initialAyah={initialAyah} />;
}

function SurahReader({ surah, initialAyah }: { surah: SurahContent; initialAyah: number }) {
  const {
    colors,
    arabicSize,
    increaseArabicSize,
    decreaseArabicSize,
    showTranslation,
    setShowTranslation,
    reciterId,
  } = useSettings();
  const { toggleBookmark, isBookmarked, saveLastRead, recordReadingSession } = useLibrary();
  const { showToast } = useToast();

  const player = useAudioPlayer();
  const status = useAudioPlayerStatus(player);
  const listRef = useRef<FlatList<Ayah>>(null);
  const [playingAyah, setPlayingAyah] = useState<number | null>(null);
  const [highlightAyah, setHighlightAyah] = useState<number | null>(
    initialAyah > 1 ? initialAyah : null,
  );
  const visibleAyah = useRef(initialAyah);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finishedAyah = useRef<number | null>(null);
  const juzRange = useMemo(() => getJuzRange(surah), [surah]);

  const persistLastRead = useCallback(
    (ayahNumber: number) => {
      void saveLastRead({
        surahId: surah.id,
        surahName: surah.name,
        ayahNumber,
        ayahCount: surah.ayahCount,
      });
    },
    [saveLastRead, surah],
  );

  useEffect(() => {
    void setAudioModeAsync({ playsInSilentMode: true }).catch(() => undefined);
  }, []);

  useEffect(() => {
    persistLastRead(initialAyah);
    void recordReadingSession({
      surahId: surah.id,
      surahName: surah.name,
      ayahNumber: initialAyah,
      ayahCount: surah.ayahCount,
    });
    visibleAyah.current = initialAyah;

    if (initialAyah > 1) {
      const timer = setTimeout(() => {
        listRef.current?.scrollToIndex({
          index: initialAyah - 1,
          viewPosition: 0.16,
          animated: false,
        });
      }, 180);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [initialAyah, persistLastRead, recordReadingSession, surah]);

  useEffect(() => {
    if (highlightAyah == null) return;
    const timer = setTimeout(() => setHighlightAyah(null), 2600);
    return () => clearTimeout(timer);
  }, [highlightAyah]);

  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      persistLastRead(visibleAyah.current);
    };
  }, [persistLastRead]);

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: { isViewable: boolean; item: Ayah }[] }) => {
      const first = viewableItems.find((token) => token.isViewable && token.item)?.item;
      if (!first || first.number === visibleAyah.current) return;

      visibleAyah.current = first.number;
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        persistLastRead(first.number);
      }, 1400);
    },
    [persistLastRead],
  );

  const playAyah = useCallback(
    (ayahNumber: number) => {
      void Haptics.selectionAsync();

      if (playingAyah === ayahNumber && !status.error) {
        if (status.playing) {
          player.pause();
        } else {
          player.play();
        }
        return;
      }

      setPlayingAyah(ayahNumber);
      finishedAyah.current = null;
      player.replace(getAudioUrl(surah.id, ayahNumber, reciterId));
      player.play();
    },
    [player, playingAyah, reciterId, status.error, status.playing, surah.id],
  );

  const playCurrent = useCallback(() => {
    void Haptics.selectionAsync();
    if (playingAyah != null && !status.error) {
      if (status.playing) player.pause();
      else player.play();
      return;
    }
    playAyah(visibleAyah.current);
  }, [playAyah, player, playingAyah, status.error, status.playing]);

  useEffect(() => {
    const subscription = player.addListener('playbackStatusUpdate', (nextStatus) => {
      if (!nextStatus.didJustFinish) {
        finishedAyah.current = null;
        return;
      }
      if (playingAyah == null || finishedAyah.current === playingAyah) return;
      finishedAyah.current = playingAyah;

      if (playingAyah < surah.ayahCount) {
        const next = playingAyah + 1;
        setPlayingAyah(next);
        player.replace(getAudioUrl(surah.id, next, reciterId));
        player.play();
        listRef.current?.scrollToIndex({ index: next - 1, viewPosition: 0.2, animated: true });
      } else {
        setPlayingAyah(null);
      }
    });

    return () => subscription.remove();
  }, [player, playingAyah, reciterId, surah]);

  const handleCopy = async (ayah: Ayah) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await Clipboard.setStringAsync(
      `${ayah.text}\n\n${ayah.translation}\n\n(QS. ${surah.name}: ${ayah.number})`,
    );
    showToast('Disalin');
  };

  const handleShare = async (ayah: Ayah) => {
    try {
      await Share.share({
        message: `${ayah.text}\n\n${ayah.translation}\n\n(QS. ${surah.name}: ${ayah.number})`,
      });
    } catch {
      // Dibatalkan pengguna.
    }
  };

  const handleBookmark = async (ayah: Ayah) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const added = await toggleBookmark({
      surahId: surah.id,
      surahName: surah.name,
      ayahNumber: ayah.number,
      arabic: ayah.text,
      translation: ayah.translation,
    });
    showToast(added ? 'Tersimpan' : 'Dihapus');
  };

  const juzLabel =
    juzRange.start == null
      ? null
      : juzRange.end != null && juzRange.end !== juzRange.start
        ? `Juz ${juzRange.start}–${juzRange.end}`
        : `Juz ${juzRange.start}`;

  const meta = [`${surah.ayahCount} ayat`, juzLabel].filter(Boolean).join(' · ');

  const listHeader = (
    <View>
      <View style={styles.heading}>
        <Text style={[styles.arabicName, { color: colors.text }]}>{surah.arabicName}</Text>
        <Text style={[styles.meta, { color: colors.textSecondary }]}>
          {surah.meaning} · {meta}
        </Text>
      </View>

      <View style={styles.toolbar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={status.playing ? 'Jeda' : 'Putar surah'}
          onPress={playCurrent}
          style={({ pressed }) => [
            styles.playButton,
            { backgroundColor: colors.primary, opacity: pressed ? 0.75 : 1 },
          ]}>
          {playingAyah != null && (status.isBuffering || !status.isLoaded) && !status.error ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Ionicons
              name={playingAyah != null && status.playing ? 'pause' : 'play'}
              size={20}
              color="#FFFFFF"
            />
          )}
        </Pressable>

        <IconButton
          name="language"
          label={showTranslation ? 'Sembunyikan terjemahan' : 'Tampilkan terjemahan'}
          variant="soft"
          active={showTranslation}
          onPress={() => {
            void Haptics.selectionAsync();
            setShowTranslation(!showTranslation);
          }}
        />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Perkecil teks"
          onPress={() => {
            void Haptics.selectionAsync();
            decreaseArabicSize();
          }}
          style={({ pressed }) => [
            styles.fontButton,
            { backgroundColor: colors.surfaceMuted, opacity: pressed ? 0.55 : 1 },
          ]}>
          <Text style={[styles.fontText, { color: colors.text }]}>A−</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Perbesar teks"
          onPress={() => {
            void Haptics.selectionAsync();
            increaseArabicSize();
          }}
          style={({ pressed }) => [
            styles.fontButton,
            { backgroundColor: colors.surfaceMuted, opacity: pressed ? 0.55 : 1 },
          ]}>
          <Text style={[styles.fontText, { color: colors.text }]}>A+</Text>
        </Pressable>
      </View>

      {status.error ? (
        <Text style={[styles.error, { color: colors.danger }]}>Audio gagal diputar</Text>
      ) : null}

      {surah.id !== 1 && surah.id !== 9 ? (
        <View style={styles.bismillah}>
          <Text
            style={[
              styles.bismillahText,
              { color: colors.text, fontSize: arabicSize * 0.96, lineHeight: arabicSize * 1.9 },
            ]}>
            {BISMILLAH}
          </Text>
        </View>
      ) : null}
    </View>
  );

  return (
    <Screen edges={['bottom']}>
      <Stack.Screen options={{ title: surah.name }} />
      <FlatList
        ref={listRef}
        data={surah.ayahs}
        keyExtractor={(item) => String(item.number)}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={listHeader}
        ItemSeparatorComponent={() => <Separator inset={spacing.lg} />}
        initialNumToRender={Math.min(surah.ayahCount, Math.max(10, initialAyah + 2))}
        maxToRenderPerBatch={10}
        windowSize={9}
        viewabilityConfig={VIEWABILITY_CONFIG}
        onViewableItemsChanged={onViewableItemsChanged}
        onScrollToIndexFailed={(info) => {
          listRef.current?.scrollToOffset({
            offset: Math.max(0, info.averageItemLength * info.index),
            animated: false,
          });
        }}
        renderItem={({ item }) => (
          <AyahCard
            surah={surah}
            ayah={item}
            arabicSize={arabicSize}
            showTranslation={showTranslation}
            bookmarked={isBookmarked(surah.id, item.number)}
            highlighted={highlightAyah === item.number}
            playing={playingAyah === item.number && status.playing}
            loadingAudio={
              playingAyah === item.number &&
              !status.error &&
              (status.isBuffering || !status.isLoaded)
            }
            onToggleBookmark={() => {
              void handleBookmark(item);
            }}
            onCopy={() => handleCopy(item)}
            onShare={() => handleShare(item)}
            onPlay={() => playAyah(item.number)}
          />
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.xs,
    paddingBottom: spacing.xxxl,
  },
  heading: {
    alignItems: 'center',
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  arabicName: {
    fontFamily: ARABIC_FONT,
    fontSize: 36,
    lineHeight: 58,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  meta: {
    fontSize: typography.footnote,
    marginTop: 2,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  playButton: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fontButton: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fontText: {
    fontSize: typography.footnote,
    fontWeight: '600',
  },
  error: {
    textAlign: 'center',
    fontSize: typography.footnote,
    marginTop: spacing.sm,
  },
  bismillah: {
    alignItems: 'center',
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  bismillahText: {
    fontFamily: ARABIC_FONT,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
});
