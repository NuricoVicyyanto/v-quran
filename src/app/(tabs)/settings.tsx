import Constants from 'expo-constants';
import * as Haptics from 'expo-haptics';
import { useCallback, useRef } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { IosSwitch } from '@/components/ios-switch';
import { LargeTitle } from '@/components/large-title';
import { MiniScrollbar } from '@/components/mini-scrollbar';
import { Screen } from '@/components/screen';
import { SectionHeader } from '@/components/section-header';
import { Separator } from '@/components/separator';
import {
  ARABIC_FONT,
  ARABIC_SIZE_MAX,
  ARABIC_SIZE_MIN,
  radius,
  spacing,
  typography,
  type ThemeMode,
} from '@/constants/theme';
import { useLibrary } from '@/contexts/library-context';
import { useSettings } from '@/contexts/settings-context';
import { useToast } from '@/contexts/toast-context';
import { useMiniScrollbar } from '@/hooks/use-mini-scrollbar';

const THEMES: {
  value: ThemeMode;
  label: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
}[] = [
  { value: 'system', label: 'Sistem', icon: 'contrast-outline' },
  { value: 'light', label: 'Terang', icon: 'sunny-outline' },
  { value: 'cozy', label: 'Nyaman', icon: 'leaf-outline' },
  { value: 'dark', label: 'Gelap', icon: 'moon-outline' },
];

export default function SettingsScreen() {
  const {
    colors,
    isDark,
    themeMode,
    setThemeMode,
    arabicSize,
    increaseArabicSize,
    decreaseArabicSize,
    showTranslation,
    setShowTranslation,
  } = useSettings();
  const { resetLibrary } = useLibrary();
  const { showToast } = useToast();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const scrollToOffset = useCallback((offset: number) => {
    scrollRef.current?.scrollTo({ y: offset, animated: false });
  }, []);
  const {
    scrollY,
    contentHeight,
    viewportHeight,
    onScroll,
    onContentSizeChange,
    onLayout,
  } = useMiniScrollbar();

  const version = Constants.expoConfig?.version ?? '1.0.0';
  const selectedBackground = isDark ? '#636366' : '#FFFFFF';

  const chooseTheme = (mode: ThemeMode) => {
    void Haptics.selectionAsync();
    setThemeMode(mode);
  };

  const reset = () => {
    Alert.alert('Hapus data bacaan?', undefined, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => {
          void resetLibrary();
          showToast('Dihapus');
        },
      },
    ]);
  };

  return (
    <Screen>
      <View style={styles.flex}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          onScroll={onScroll}
          onContentSizeChange={onContentSizeChange}
          onLayout={onLayout}
          scrollEventThrottle={16}>
        <LargeTitle>Pengaturan</LargeTitle>

        <SectionHeader title="Tampilan" />
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <View style={styles.themeRow}>
            <Text style={[styles.label, { color: colors.text }]}>Tema</Text>
            <View style={[styles.segment, { backgroundColor: colors.surfaceMuted }]}>
              {THEMES.map((theme) => {
                const selected = themeMode === theme.value;
                return (
                  <Pressable
                    key={theme.value}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => chooseTheme(theme.value)}
                    style={[
                      styles.segmentItem,
                      selected && styles.segmentSelected,
                      selected && { backgroundColor: selectedBackground },
                    ]}>
                    <Ionicons
                      name={theme.icon}
                      size={15}
                      color={selected ? colors.primary : colors.textMuted}
                    />
                    <Text
                      style={[
                        styles.segmentText,
                        { color: selected ? colors.text : colors.textSecondary },
                      ]}>
                      {theme.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Separator inset={spacing.lg} />

          <View style={styles.fontBlock}>
            <View style={styles.fontHeader}>
              <Text style={[styles.label, { color: colors.text }]}>Teks Arab</Text>
              <Text style={[styles.fontValue, { color: colors.textSecondary }]}>
                {arabicSize}px
              </Text>
            </View>

            <View style={[styles.arabicPreview, { backgroundColor: colors.surfaceMuted }]}>
              <Text
                style={[
                  styles.arabicPreviewText,
                  {
                    color: colors.arabic,
                    fontSize: arabicSize,
                    lineHeight: arabicSize * 1.9,
                  },
                ]}>
                بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
              </Text>
            </View>

            <View style={styles.fontControls}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Perkecil teks"
                disabled={arabicSize <= ARABIC_SIZE_MIN}
                onPress={() => {
                  void Haptics.selectionAsync();
                  decreaseArabicSize();
                }}
                style={({ pressed }) => [
                  styles.stepButton,
                  {
                    backgroundColor: colors.surfaceMuted,
                    opacity: arabicSize <= ARABIC_SIZE_MIN ? 0.35 : pressed ? 0.5 : 1,
                  },
                ]}>
                <Text style={[styles.stepText, { color: colors.text }]}>A−</Text>
              </Pressable>

              <View style={[styles.sizeTrack, { backgroundColor: colors.surfaceMuted }]}>
                <View
                  style={[
                    styles.sizeFill,
                    {
                      backgroundColor: colors.primary,
                      width: `${Math.max(
                        3,
                        Math.round(
                          ((arabicSize - ARABIC_SIZE_MIN) /
                            (ARABIC_SIZE_MAX - ARABIC_SIZE_MIN)) *
                            100,
                        ),
                      )}%` as `${number}%`,
                    },
                  ]}
                />
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Perbesar teks"
                disabled={arabicSize >= ARABIC_SIZE_MAX}
                onPress={() => {
                  void Haptics.selectionAsync();
                  increaseArabicSize();
                }}
                style={({ pressed }) => [
                  styles.stepButton,
                  {
                    backgroundColor: colors.surfaceMuted,
                    opacity: arabicSize >= ARABIC_SIZE_MAX ? 0.35 : pressed ? 0.5 : 1,
                  },
                ]}>
                <Text style={[styles.stepText, { color: colors.text }]}>A+</Text>
              </Pressable>
            </View>
          </View>

          <Separator inset={spacing.lg} />

          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <View style={[styles.rowIcon, { backgroundColor: colors.primarySoft }]}>
                <Ionicons name="language-outline" size={17} color={colors.primary} />
              </View>
              <View>
                <Text style={[styles.label, { color: colors.text }]}>Terjemahan</Text>
                <Text style={[styles.rowSub, { color: colors.textMuted }]}>
                  {showTranslation ? 'Aktif' : 'Nonaktif'}
                </Text>
              </View>
            </View>
            <IosSwitch
              value={showTranslation}
              onValueChange={(value) => {
                void Haptics.selectionAsync();
                setShowTranslation(value);
              }}
            />
          </View>
        </View>

        <SectionHeader title="Data" />
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <Pressable
            accessibilityRole="button"
            onPress={reset}
            style={({ pressed }) => [
              styles.deleteRow,
              { backgroundColor: pressed ? colors.surfaceMuted : 'transparent' },
            ]}>
            <View style={[styles.rowIcon, { backgroundColor: colors.dangerSoft }]}>
              <Ionicons name="trash-outline" size={17} color={colors.danger} />
            </View>
            <View style={styles.deleteText}>
              <Text style={[styles.label, { color: colors.danger }]}>Hapus data bacaan</Text>
              <Text style={[styles.rowSub, { color: colors.textMuted }]}>
                Bookmark & riwayat
              </Text>
            </View>
          </Pressable>
        </View>

        <SectionHeader title="Tentang" />
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <View style={styles.row}>
            <Text style={[styles.label, { color: colors.text }]}>Versi</Text>
            <Text style={[styles.value, { color: colors.textSecondary }]}>{version}</Text>
          </View>
        </View>

        <Text style={[styles.ornament, { color: colors.gold }]}>✦</Text>
        </ScrollView>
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
    paddingBottom: spacing.xxxl,
  },
  card: {
    marginHorizontal: spacing.lg,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowSub: {
    fontSize: typography.caption,
    marginTop: 1,
  },
  deleteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 56,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  deleteText: {
    flex: 1,
  },
  label: {
    fontSize: typography.body - 1,
    fontWeight: '400',
  },
  value: {
    fontSize: typography.body - 1,
  },
  themeRow: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    gap: spacing.sm,
  },
  segment: {
    flexDirection: 'row',
    borderRadius: radius.sm + 1,
    padding: 2,
  },
  segmentItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 6,
    borderRadius: radius.sm - 1,
  },
  segmentSelected: {
    shadowColor: '#000000',
    shadowOpacity: 0.08,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  segmentText: {
    fontSize: 11,
    fontWeight: '500',
  },
  fontBlock: {
    paddingBottom: spacing.md,
  },
  fontHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  fontValue: {
    fontSize: typography.footnote,
    fontVariant: ['tabular-nums'],
  },
  arabicPreview: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  arabicPreviewText: {
    fontFamily: ARABIC_FONT,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  fontControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  sizeTrack: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  sizeFill: {
    height: 4,
    borderRadius: 2,
  },
  stepButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    fontSize: typography.footnote,
    fontWeight: '600',
  },
  ornament: {
    textAlign: 'center',
    fontSize: 13,
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
});
