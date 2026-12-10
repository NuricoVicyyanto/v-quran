import surahList from '../../assets/data/surahs.json';
import { surahLoaders } from './registry.generated';

export type Surah = {
  id: number;
  name: string;
  arabicName: string;
  meaning: string;
  ayahCount: number;
};

export type Ayah = {
  number: number;
  text: string;
  translation: string;
  juz: number | null;
  page: number | null;
};

export type SurahContent = Surah & {
  ayahs: Ayah[];
};

export type SearchEntry = [surahId: number, ayahNumber: number, translation: string];

export type SearchResult = {
  surah: Surah;
  ayahNumber: number;
  translation: string;
};

export const surahs = surahList as Surah[];

export const TOTAL_AYAHS = surahs.reduce((total, surah) => total + surah.ayahCount, 0);

const contentCache = new Map<number, SurahContent>();
let searchIndexCache: SearchEntry[] | null = null;

export function getSurah(id: number): SurahContent | undefined {
  const cached = contentCache.get(id);
  if (cached) return cached;

  const loader = surahLoaders[id];
  if (!loader) return undefined;

  const content = loader() as SurahContent;
  contentCache.set(id, content);
  return content;
}

export function getSurahMeta(id: number): Surah | undefined {
  return surahs.find((surah) => surah.id === id);
}

export function getSearchIndex(): SearchEntry[] {
  if (!searchIndexCache) {
    // Loaded lazily so the initial bundle/startup stays light.
    searchIndexCache = require('../../assets/data/search-index.json') as SearchEntry[];
  }
  return searchIndexCache;
}

let normalizedIndexCache: { entry: SearchEntry; haystack: string }[] | null = null;

function getNormalizedIndex() {
  if (!normalizedIndexCache) {
    normalizedIndexCache = getSearchIndex().map((entry) => ({
      entry,
      haystack: entry[2].toLowerCase(),
    }));
  }
  return normalizedIndexCache;
}

export function searchAyahs(query: string, limit = 80): SearchResult[] {
  const needle = query.trim().toLowerCase();
  if (needle.length < 2) return [];

  const results: SearchResult[] = [];
  for (const { entry, haystack } of getNormalizedIndex()) {
    if (!haystack.includes(needle)) continue;

    const [surahId, ayahNumber, translation] = entry;
    const surah = getSurahMeta(surahId);
    if (!surah) continue;

    results.push({ surah, ayahNumber, translation });
    if (results.length >= limit) break;
  }
  return results;
}

export function searchSurahs(query: string): Surah[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return surahs;
  return surahs.filter(
    (surah) =>
      surah.name.toLowerCase().includes(needle) ||
      surah.meaning.toLowerCase().includes(needle) ||
      surah.arabicName.includes(query.trim()) ||
      String(surah.id) === needle,
  );
}

export function getJuzRange(content: SurahContent): { start: number | null; end: number | null } {
  const juzs = content.ayahs.map((ayah) => ayah.juz).filter((juz): juz is number => juz != null);
  if (!juzs.length) return { start: null, end: null };
  return { start: Math.min(...juzs), end: Math.max(...juzs) };
}
