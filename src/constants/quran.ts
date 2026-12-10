export type Reciter = {  id: string;
  name: string;
  folder: string;
};

export const RECITERS: Reciter[] = [
  { id: 'alafasy', name: 'Mishary Rashid Alafasy', folder: 'Alafasy_128kbps' },
  { id: 'abdulbasit', name: 'Abdul Basit Murattal', folder: 'Abdul_Basit_Murattal_192kbps' },
  { id: 'husary', name: 'Mahmoud Khalil Al-Husary', folder: 'Husary_128kbps' },
  { id: 'minshawi', name: 'Muhammad Al-Minshawi', folder: 'Minshawy_Murattal_128kbps' },
];

export const DEFAULT_RECITER = RECITERS[0].id;

export function getReciter(id: string): Reciter {
  return RECITERS.find((reciter) => reciter.id === id) ?? RECITERS[0];
}

export function getAudioUrl(surahId: number, ayahNumber: number, reciterId: string): string {
  const reciter = getReciter(reciterId);
  const surah = String(surahId).padStart(3, '0');
  const ayah = String(ayahNumber).padStart(3, '0');
  return `https://everyayah.com/data/${reciter.folder}/${surah}${ayah}.mp3`;
}

export type HighlightPart = {
  text: string;
  match: boolean;
};

/** Splits text into normal/matched parts for search highlighting. */
export function splitHighlight(text: string, query: string): HighlightPart[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [{ text, match: false }];

  const haystack = text.toLowerCase();
  const parts: HighlightPart[] = [];
  let cursor = 0;

  while (cursor < text.length) {
    const found = haystack.indexOf(needle, cursor);
    if (found === -1) {
      parts.push({ text: text.slice(cursor), match: false });
      break;
    }
    if (found > cursor) {
      parts.push({ text: text.slice(cursor, found), match: false });
    }
    parts.push({ text: text.slice(found, found + needle.length), match: true });
    cursor = found + needle.length;
  }

  return parts.length ? parts : [{ text, match: false }];
}
