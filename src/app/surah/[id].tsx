import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Animated,
  FlatList,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AyahActions } from '@/components/ayah-actions';
import { AyahCard } from '@/components/ayah-card';
import { AyahPicker } from '@/components/ayah-picker';
import { EmptyState } from '@/components/empty-state';
import { IconButton } from '@/components/icon-button';
import { MiniScrollbar } from '@/components/mini-scrollbar';
import { Screen } from '@/components/screen';
import { Separator } from '@/components/separator';
import { ARABIC_FONT, radius, spacing, typography } from '@/constants/theme';
import { useLibrary } from '@/contexts/library-context';
import { useSettings } from '@/contexts/settings-context';
import { useToast } from '@/contexts/toast-context';
import { getSurah, getSurahMeta, isSurahCached, type Ayah, type Surah, type SurahContent } from '@/data/quran';
import { useMiniScrollbar } from '@/hooks/use-mini-scrollbar';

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
  const { colors } = useSettings();
  const { progressBySurah, hydrated } = useLibrary();
  const insets = useSafeAreaInsets();
  const rawId = Array.isArray(params.id) ? params.id[0] : params.id;
  const rawAyah = Array.isArray(params.ayah) ? params.ayah[0] : params.ayah;
  const surahId = Number(rawId);
  const meta = useMemo(() => getSurahMeta(surahId), [surahId]);
  const [loaded, setLoaded] = useState<{ id: number; content: SurahContent } | null>(null);
  const surah = loaded?.id === surahId ? loaded.content : null;

  useEffect(() => {
    if (!meta) return undefined;

    let active = true;
    const timer = setTimeout(
      () => {
        const content = getSurah(surahId);
        if (active && content) {
          setLoaded({ id: surahId, content });
        }
      },
      isSurahCached(surahId) ? 0 : 350,
    );

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [meta, surahId]);

  const loadingScreen = (title: string) => (
    <Screen edges={['bottom']}>
      <View
        style={[
          styles.loadingHeader,
          {
            height: insets.top + 44,
            paddingTop: insets.top,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}>
        <View style={styles.readerHeaderRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Kembali"
            onPress={goBack}
            style={({ pressed }) => [
              styles.readerHeaderButton,
              { opacity: pressed ? 0.4 : 1 },
            ]}>
            <Ionicons name="chevron-back" size={25} color={colors.primary} />
          </Pressable>
          <Text
            numberOfLines={1}
            style={[styles.readerHeaderTitle, { color: colors.text }]}>
            {title}
          </Text>
          <View style={styles.readerHeaderButton} />
        </View>
      </View>
      <View style={styles.loading}>
        <ActivityIndicator color={colors.primary} />
      </View>
    </Screen>
  );

  if (!meta) {
    return (
      <Screen edges={['bottom']}>
        <Stack.Screen options={{ headerShown: true, title: 'Surah' }} />
        <EmptyState
          icon="alert-circle-outline"
          title="Surah tidak ditemukan"
          actionLabel="Kembali"
          onAction={goBack}
        />
      </Screen>
    );
  }

  if (!hydrated || !surah) {
    return loadingScreen(meta.name);
  }

  const parsedAyah = Number(rawAyah);
  const hasExplicitAyah =
    rawAyah != null &&
    String(rawAyah).trim() !== '' &&
    Number.isFinite(parsedAyah) &&
    parsedAyah > 0;
  const savedAyah = progressBySurah[surah.id]?.ayahNumber ?? 1;
  const desiredAyah = hasExplicitAyah ? parsedAyah : savedAyah;
  const initialAyah = Math.max(1, Math.min(Math.floor(desiredAyah), surah.ayahCount));

  return (
    <FadeIn key={`${surah.id}-${initialAyah}`}>
      <SurahReader surah={surah} initialAyah={initialAyah} />
    </FadeIn>
  );
}

function FadeIn({ children }: { children: ReactNode }) {
  const [opacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: 1,
      duration: 170,
      useNativeDriver: false,
    }).start();
  }, [opacity]);

  return <Animated.View style={[styles.fade, { opacity }]}>{children}</Animated.View>;
}

function SurahReader({ surah, initialAyah }: { surah: SurahContent; initialAyah: number }) {
  const {
    colors,
    arabicSize,
    increaseArabicSize,
    decreaseArabicSize,
    showTranslation,
    setShowTranslation,
  } = useSettings();
  const { toggleBookmark, isBookmarked, saveLastRead, recordReadingSession } = useLibrary();
  const { showToast } = useToast();
  const insets = useSafeAreaInsets();
  const headerHeight = insets.top + 44;
  const {
    scrollY,
    contentHeight,
    viewportHeight,
    onScroll: trackScroll,
    onContentSizeChange: trackContentSize,
    onLayout: trackLayout,
  } = useMiniScrollbar();

  useKeepAwake();

  const [headerAnim] = useState(() => new Animated.Value(1));
  const [headerVisible, setHeaderVisible] = useState(true);
  const headerVisibleRef = useRef(true);
  const lastScrollY = useRef(0);

  const listRef = useRef<FlatList<Ayah>>(null);
  const [highlightAyah, setHighlightAyah] = useState<number | null>(
    initialAyah > 1 ? initialAyah : null,
  );
  const [currentAyah, setCurrentAyah] = useState(initialAyah);
  const [actionAyah, setActionAyah] = useState<Ayah | null>(null);
  const [pickerVisible, setPickerVisible] = useState(false);
  const visibleAyah = useRef(initialAyah);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollRetry = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingInitialScroll = useRef<number | null>(initialAyah > 1 ? initialAyah : null);
  const initialScrollSettledRef = useRef(initialAyah <= 1);
  const reachedEndRef = useRef(false);
  const nextSurah = getSurahMeta(surah.id + 1);
  const previousSurah = getSurahMeta(surah.id - 1);

  const navigateToSurah = useCallback((id: number) => {
    router.replace({
      pathname: '/surah/[id]',
      params: { id: String(id) },
    });
  }, []);

  const scrollToAyah = useCallback((ayahNumber: number, animated = true) => {
    listRef.current?.scrollToIndex({
      index: Math.max(0, ayahNumber - 1),
      viewPosition: 0.12,
      animated,
    });
  }, []);

  const scrollToOffset = useCallback((offset: number) => {
    listRef.current?.scrollToOffset({ offset, animated: false });
  }, []);

  const setHeaderShown = useCallback(
    (visible: boolean) => {
      if (headerVisibleRef.current === visible) return;
      headerVisibleRef.current = visible;
      setHeaderVisible(visible);
      Animated.timing(headerAnim, {
        toValue: visible ? 1 : 0,
        duration: 200,
        useNativeDriver: false,
      }).start();
    },
    [headerAnim],
  );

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

  const markReachedEnd = useCallback(() => {
    if (reachedEndRef.current) return;
    reachedEndRef.current = true;
    visibleAyah.current = surah.ayahCount;
    setCurrentAyah(surah.ayahCount);
    persistLastRead(surah.ayahCount);
  }, [persistLastRead, surah.ayahCount]);

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      trackScroll(event);
      const { contentOffset, layoutMeasurement, contentSize } = event.nativeEvent;
      const y = contentOffset.y;
      const delta = y - lastScrollY.current;
      lastScrollY.current = y;

      if (y + layoutMeasurement.height >= contentSize.height - 24) {
        markReachedEnd();
      }

      if (y <= 4) {
        setHeaderShown(true);
      } else if (delta > 6 && y > headerHeight) {
        setHeaderShown(false);
      } else if (delta < -6) {
        setHeaderShown(true);
      }
    },
    [headerHeight, markReachedEnd, setHeaderShown, trackScroll],
  );

  useEffect(() => {
    persistLastRead(initialAyah);
    void recordReadingSession({
      surahId: surah.id,
      surahName: surah.name,
      ayahNumber: initialAyah,
      ayahCount: surah.ayahCount,
    });
    visibleAyah.current = initialAyah;
  }, [initialAyah, persistLastRead, recordReadingSession, surah]);

  useEffect(() => {
    return () => {
      if (scrollRetry.current) clearTimeout(scrollRetry.current);
    };
  }, []);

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
      if (!initialScrollSettledRef.current) return;

      const numbers = viewableItems
        .filter((token) => token.isViewable && token.item)
        .map((token) => token.item.number);
      if (!numbers.length) return;

      const lastVisible = Math.max(...numbers);
      if (lastVisible >= surah.ayahCount) {
        markReachedEnd();
        return;
      }

      if (reachedEndRef.current) return;

      const first = Math.min(...numbers);
      if (first === visibleAyah.current) return;

      visibleAyah.current = first;
      setCurrentAyah(first);
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        persistLastRead(first);
      }, 1400);
    },
    [markReachedEnd, persistLastRead, surah.ayahCount],
  );

  const handleSwipe = useCallback(
    (direction: 'next' | 'previous') => {
      const target = direction === 'next' ? nextSurah : previousSurah;
      if (!target) return;
      void Haptics.selectionAsync();
      navigateToSurah(target.id);
    },
    [navigateToSurah, nextSurah, previousSurah],
  );

  const swipeGesture = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX([-30, 30])
        .failOffsetY([-20, 20])
        .onEnd((event) => {
          if (event.translationX < -70) {
            runOnJS(handleSwipe)('next');
          } else if (event.translationX > 70) {
            runOnJS(handleSwipe)('previous');
          }
        }),
    [handleSwipe],
  );

  const handleContentSizeChange = useCallback(
    (width: number, height: number) => {
      trackContentSize(width, height);
      const target = pendingInitialScroll.current;
      if (!target) return;
      pendingInitialScroll.current = null;
      setTimeout(() => {
        scrollToAyah(target, false);
        setTimeout(() => {
          initialScrollSettledRef.current = true;
        }, 500);
      }, 200);
    },
    [scrollToAyah, trackContentSize],
  );

  const handleJump = useCallback(
    (ayahNumber: number) => {
      setPickerVisible(false);
      const target = Math.min(Math.max(1, ayahNumber), surah.ayahCount);
      router.replace({
        pathname: '/surah/[id]',
        params: { id: String(surah.id), ayah: String(target) },
      });
    },
    [surah.id, surah.ayahCount],
  );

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

  const handleLongPress = useCallback((ayah: Ayah) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setActionAyah(ayah);
  }, []);

  const meta = `${surah.ayahCount} ayat`;

  const listHeader = (
    <View>
      <View style={styles.heading}>
        <Text style={[styles.arabicName, { color: colors.text }]}>{surah.arabicName}</Text>
        <Text style={[styles.meta, { color: colors.textSecondary }]}>
          {surah.meaning} · {meta}
        </Text>
        <View
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 1, max: surah.ayahCount, now: currentAyah }}
          style={[styles.progressTrack, { backgroundColor: colors.surfaceMuted }]}>
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: colors.primary,
                width: `${Math.max(2, Math.round((currentAyah / surah.ayahCount) * 100))}%`,
              },
            ]}
          />
        </View>
      </View>

      <View style={styles.toolbar}>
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

        <IconButton
          name="list-outline"
          label="Lompat ke ayat"
          variant="soft"
          onPress={() => {
            void Haptics.selectionAsync();
            setPickerVisible(true);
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

      {surah.id !== 1 && surah.id !== 9 ? (
        <View style={styles.bismillah}>
          <View style={styles.bismillahRule}>
            <View
              style={[
                styles.bismillahLine,
                styles.bismillahRuleLine,
                { backgroundColor: colors.goldSoft },
              ]}
            />
            <Text style={[styles.bismillahStar, { color: colors.gold }]}>✦</Text>
            <View
              style={[
                styles.bismillahLine,
                styles.bismillahRuleLine,
                { backgroundColor: colors.goldSoft },
              ]}
            />
          </View>

          <Text
            style={[
              styles.bismillahText,
              { color: colors.text, fontSize: arabicSize * 1.02, lineHeight: arabicSize * 1.95 },
            ]}>
            {BISMILLAH}
          </Text>

          <View
            style={[
              styles.bismillahLine,
              styles.bismillahLineBottom,
              { backgroundColor: colors.goldSoft },
            ]}
          />
        </View>
      ) : null}
    </View>
  );

  return (
    <Screen edges={['bottom']}>
      <GestureDetector gesture={swipeGesture}>
        <View style={styles.flex}>
          <FlatList
          ref={listRef}
          data={surah.ayahs}
          keyExtractor={(item) => String(item.number)}
          contentContainerStyle={[styles.content, { paddingTop: headerHeight }]}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={listHeader}
          ItemSeparatorComponent={() => <Separator inset={spacing.lg} />}
          initialNumToRender={
            initialAyah > 1 ? Math.min(surah.ayahCount, initialAyah + 2) : 12
          }
          maxToRenderPerBatch={8}
          updateCellsBatchingPeriod={40}
          windowSize={7}
          removeClippedSubviews={Platform.OS === 'android'}
          viewabilityConfig={VIEWABILITY_CONFIG}
          onViewableItemsChanged={onViewableItemsChanged}
          onContentSizeChange={handleContentSizeChange}
          onLayout={trackLayout}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          onScrollToIndexFailed={(info) => {
            listRef.current?.scrollToOffset({
              offset: Math.max(0, info.averageItemLength * info.index),
              animated: false,
            });
            if (scrollRetry.current) clearTimeout(scrollRetry.current);
            scrollRetry.current = setTimeout(() => {
              listRef.current?.scrollToIndex({
                index: info.index,
                viewPosition: 0.12,
                animated: false,
              });
            }, 300);
          }}
          renderItem={({ item }) => (
            <AyahCard
              ayah={item}
              arabicSize={arabicSize}
              showTranslation={showTranslation}
              bookmarked={isBookmarked(surah.id, item.number)}
              highlighted={highlightAyah === item.number}
              onLongPress={handleLongPress}
            />
          )}
          ListFooterComponent={
            previousSurah || nextSurah ? (
              <View style={styles.footer}>
                <View style={styles.footerRule}>
                  <View style={[styles.footerLine, { backgroundColor: colors.border }]} />
                  <Text style={[styles.footerOrnament, { color: colors.gold }]}>✦</Text>
                  <View style={[styles.footerLine, { backgroundColor: colors.border }]} />
                </View>

                <View
                  style={[
                    styles.navCard,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}>
                  {previousSurah ? (
                    <SurahNavRow
                      target={previousSurah}
                      direction="previous"
                      onPress={() => navigateToSurah(previousSurah.id)}
                    />
                  ) : null}
                  {previousSurah && nextSurah ? <Separator inset={spacing.md} /> : null}
                  {nextSurah ? (
                    <SurahNavRow
                      target={nextSurah}
                      direction="next"
                      onPress={() => navigateToSurah(nextSurah.id)}
                    />
                  ) : null}
                </View>
              </View>
            ) : undefined
          }
        />
          <MiniScrollbar
            scrollY={scrollY}
            contentHeight={contentHeight}
            viewportHeight={viewportHeight}
            topOffset={insets.top + 8}
            onScrollTo={scrollToOffset}
          />
        </View>
      </GestureDetector>

      <View
        pointerEvents="none"
        style={[
          styles.statusBarScrim,
          { height: insets.top, backgroundColor: colors.background },
        ]}
      />

      <Animated.View
        pointerEvents={headerVisible ? 'auto' : 'none'}
        style={[
          styles.readerHeader,
          {
            height: headerHeight,
            paddingTop: insets.top,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
            opacity: headerAnim,
            transform: [
              {
                translateY: headerAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-headerHeight, 0],
                }),
              },
            ],
          },
        ]}>
        <View style={styles.readerHeaderRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Kembali"
            onPress={goBack}
            style={({ pressed }) => [
              styles.readerHeaderButton,
              { opacity: pressed ? 0.4 : 1 },
            ]}>
            <Ionicons name="chevron-back" size={25} color={colors.primary} />
          </Pressable>

          <Text
            numberOfLines={1}
            style={[styles.readerHeaderTitle, { color: colors.text }]}>
            {surah.name}
          </Text>

          <View style={styles.readerHeaderButton} />
        </View>
      </Animated.View>

      <AyahPicker
        visible={pickerVisible}
        surahName={surah.name}
        ayahCount={surah.ayahCount}
        currentAyah={currentAyah}
        onSelect={handleJump}
        onClose={() => setPickerVisible(false)}
      />

      <AyahActions
        ayah={actionAyah}
        surahName={surah.name}
        bookmarked={
          actionAyah ? isBookmarked(surah.id, actionAyah.number) : false
        }
        onClose={() => setActionAyah(null)}
        onBookmark={() => {
          if (actionAyah) void handleBookmark(actionAyah);
        }}
        onCopy={() => {
          if (actionAyah) void handleCopy(actionAyah);
        }}
        onShare={() => {
          if (actionAyah) void handleShare(actionAyah);
        }}
      />
    </Screen>
  );
}

function SurahNavRow({
  target,
  direction,
  onPress,
}: {
  target: Surah;
  direction: 'previous' | 'next';
  onPress: () => void;
}) {
  const { colors } = useSettings();
  const isNext = direction === 'next';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Surah ${isNext ? 'selanjutnya' : 'sebelumnya'}, ${target.name}`}
      onPress={onPress}
      style={({ pressed }) => [styles.navRow, { opacity: pressed ? 0.6 : 1 }]}>
      {!isNext ? (
        <View style={[styles.navArrow, { backgroundColor: colors.primarySoft }]}>
          <Ionicons name="arrow-back" size={15} color={colors.primary} />
        </View>
      ) : null}

      <View style={styles.navText}>
        <Text style={[styles.navLabel, { color: colors.textMuted }]}>
          {isNext ? 'Selanjutnya' : 'Sebelumnya'}
        </Text>
        <Text numberOfLines={1} style={[styles.navName, { color: colors.text }]}>
          {target.name}
        </Text>
      </View>

      <Text numberOfLines={1} style={[styles.navArabic, { color: colors.textSecondary }]}>
        {target.arabicName}
      </Text>

      {isNext ? (
        <View style={[styles.navArrow, { backgroundColor: colors.primarySoft }]}>
          <Ionicons name="arrow-forward" size={15} color={colors.primary} />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingHeader: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  fade: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  statusBarScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 15,
  },
  readerHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  readerHeaderRow: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
  },
  readerHeaderButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  readerHeaderTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: typography.body,
    fontWeight: '600',
  },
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
  progressTrack: {
    width: 96,
    height: 3,
    borderRadius: 2,
    marginTop: spacing.sm,
    overflow: 'hidden',
  },
  progressFill: {
    height: 3,
    borderRadius: 2,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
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
  bismillah: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.sm,
  },
  bismillahRule: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.md,
  },
  bismillahLine: {
    height: StyleSheet.hairlineWidth,
  },
  bismillahRuleLine: {
    flex: 1,
  },
  bismillahLineBottom: {
    width: 44,
    marginTop: spacing.md,
  },
  bismillahStar: {
    fontSize: 15,
  },
  bismillahText: {
    fontFamily: ARABIC_FONT,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  footer: {
    paddingHorizontal: spacing.xs,
    paddingTop: spacing.xxl,
  },
  footerRule: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    width: 144,
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  footerLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
  },
  footerOrnament: {
    fontSize: 13,
  },
  navCard: {
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  navText: {
    flex: 1,
    minWidth: 0,
  },
  navLabel: {
    fontSize: typography.footnote,
    fontWeight: '500',
  },
  navName: {
    fontSize: typography.body,
    fontWeight: '600',
    marginTop: 1,
  },
  navArabic: {
    fontFamily: ARABIC_FONT,
    fontSize: 20,
    lineHeight: 30,
    writingDirection: 'rtl',
  },
  navArrow: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
