import { EnglishArticle, DictionaryEntry, VocabItem } from '../types';
import { DICTIONARY_ENTRIES } from '../data/dictionaryData';

export interface WordTranslationResult {
  originalText: string;
  cleanText: string;
  translation: string;
  partOfSpeechBadge: string;
  phonetic?: string;
  definitionEn?: string;
  exampleSentence?: string;
  isCustomVocab?: boolean;
}

export interface TextSegment {
  id: string;
  text: string;
  isClickable: boolean;
  cleanWord: string;
  translation: string;
  partOfSpeechBadge: string;
  phonetic?: string;
  definitionEn?: string;
  exampleSentence?: string;
  styleType: 'blue-clause' | 'red-action' | 'amber-compound' | 'vocab-highlight' | 'plain-word' | 'punctuation';
}

// Map English part of speech to Indonesian badge labels (like in screenshot: FRASA PENGHUBUNG, KATA BENDA, etc.)
export function formatPartOfSpeechBadge(pos?: string): string {
  if (!pos) return 'KOSAKATA';
  const clean = pos.toLowerCase().trim();
  if (clean.includes('frasa penghubung') || clean.includes('conjunction') || clean.includes('connecting')) return 'FRASA PENGHUBUNG';
  if (clean.includes('frasa kerja') || clean.includes('phrasal verb')) return 'FRASA KATA KERJA';
  if (clean.includes('frasa') || clean.includes('phrase')) return 'FRASA KATA';
  if (clean.includes('idiom')) return 'IDIOM';
  if (clean.includes('noun') || clean.includes('benda')) return 'KATA BENDA';
  if (clean.includes('verb') || clean.includes('kerja')) return 'KATA KERJA';
  if (clean.includes('adjective') || clean.includes('sifat') || clean.includes('adj')) return 'KATA SIFAT';
  if (clean.includes('adverb') || clean.includes('keterangan') || clean.includes('adv')) return 'KATA KETERANGAN';
  if (clean.includes('preposition') || clean.includes('depan')) return 'KATA DEPAN';
  if (clean.includes('pronoun') || clean.includes('ganti')) return 'KATA GANTI';
  return pos.toUpperCase();
}

// Fast lookup map for quick dictionary retrieval
const dictLookupMap = new Map<string, DictionaryEntry>();
for (const entry of DICTIONARY_ENTRIES) {
  const key = entry.word.toLowerCase().trim();
  if (!dictLookupMap.has(key)) {
    dictLookupMap.set(key, entry);
  }
}

// Common Indonesian title mappings for standard articles
export const ARTICLE_TITLE_TRANSLATIONS: Record<string, string> = {
  'The Garden Above the Library': 'Taman di Atas Perpustakaan',
  'Chimpanzees also like to follow trends, study shows': 'Simpanse Juga Suka Mengikuti Tren, Ungkap Penelitian',
  'Extreme heat is a killer. A recent heat wave shows how much more deadly it’s becoming': 'Panas Ekstrem Itu Mematikan: Gelombang Panas Menunjukkan Bahayanya yang Meningkat',
  'China posts 5.2% GDP growth for Q2': 'Tiongkok Catat Pertumbuhan PDB 5,2% pada Kuartal II',
  'Americans could pay more for these items from Mexico and the EU if Trump makes good on his latest tariff threats': 'Warga AS Bisa Membayar Lebih Mahal untuk Barang Ini Jika Kebijakan Tarif Diterapkan',
  'The pros and cons of mouth taping for sleep': 'Kelebihan dan Kekurangan Metode Menempelkan Selotip Mulut Saat Tidur',
  'Nearly half of teens say social media is bad for youth mental health, report finds': 'Hampir Separuh Remaja Menyebut Media Sosial Buruk Bagi Kesehatan Mental',
  '‘Cool’ people tend to have these six things in common, study finds': 'Orang-Orang \'Keren\' Cenderung Memiliki Enam Kesamaan Ini Menurut Studi',
  'Chinese swimmers dope-tested the most ahead of World Aquatics Championships': 'Perenang Tiongkok Paling Sering Dites Doping Jelang Kejuaraan Akuatik Dunia',
  'Nvidia’s Jensen Huang says AI could lead to job losses ‘if the world runs out of ideas’': 'Bos Nvidia Menyebut AI Bisa Pangkas Lapangan Kerja Jika Dunia Kehabisan Ide',
  'Microplastics are choking our waters. Could a sponge made of squid bones help remove them?': 'Mikroplastik Mengotori Perairan Kita: Bisakah Spons Tulang Cumi Membantu Membersihkannya?'
};

// Global common phrases and idioms dictionary
export const COMMON_PHRASE_DICTIONARY: Record<string, { translation: string; partOfSpeech: string }> = {
  'and fill the watering cans': { translation: 'dan mengisi kaleng penyiram', partOfSpeech: 'FRASA PENGHUBUNG' },
  'fill the watering cans': { translation: 'mengisi kaleng penyiram', partOfSpeech: 'FRASA KATA KERJA' },
  'watering cans': { translation: 'kaleng penyiram', partOfSpeech: 'KATA BENDA' },
  'watering can': { translation: 'kaleng penyiram', partOfSpeech: 'KATA BENDA' },
  'science room': { translation: 'ruang IPA / lab sains', partOfSpeech: 'KATA BENDA' },
  'third floor': { translation: 'lantai tiga', partOfSpeech: 'KATA BENDA' },
  'wooden stair': { translation: 'tangga kayu', partOfSpeech: 'KATA BENDA' },
  'wooden stairs': { translation: 'tangga kayu', partOfSpeech: 'KATA BENDA' },
  'wooden boxes': { translation: 'kotak-kotak kayu', partOfSpeech: 'KATA BENDA' },
  'wooden box': { translation: 'kotak kayu', partOfSpeech: 'KATA BENDA' },
  'herbs and flowers': { translation: 'tanaman herbal dan bunga', partOfSpeech: 'FRASA KATA' },
  'simple labels': { translation: 'label sederhana', partOfSpeech: 'FRASA KATA' },
  'cooking club': { translation: 'klub memasak', partOfSpeech: 'KATA BENDA' },
  'near the stairs': { translation: 'dekat tangga', partOfSpeech: 'FRASA KATA DEPAN' },
  'near the wall': { translation: 'di dekat dinding', partOfSpeech: 'FRASA KATA DEPAN' },
  'sports field': { translation: 'lapangan olahraga', partOfSpeech: 'KATA BENDA' },
  'busy sports field': { translation: 'lapangan olahraga yang ramai', partOfSpeech: 'FRASA KATA' },
  'tall trees': { translation: 'pohon-pohon tinggi', partOfSpeech: 'FRASA KATA' },
  'their sandwiches': { translation: 'roti lapis mereka', partOfSpeech: 'KATA BENDA' },
  'during lunch': { translation: 'selama jam makan siang', partOfSpeech: 'FRASA KATA DEPAN' },
  'cool air': { translation: 'udara sejuk', partOfSpeech: 'FRASA KATA' },
  'soft shade': { translation: 'keteduhan yang nyaman', partOfSpeech: 'FRASA KATA' },
  'rainy mornings': { translation: 'pagi hari yang hujan', partOfSpeech: 'FRASA KATA' },
  'wet garden': { translation: 'kebun yang basah', partOfSpeech: 'FRASA KATA' },
  'glass door': { translation: 'pintu kaca', partOfSpeech: 'KATA BENDA' },
  'short lessons': { translation: 'pelajaran-pelajaran singkat', partOfSpeech: 'FRASA KATA' },
  'soil and insects': { translation: 'tanah dan serangga', partOfSpeech: 'FRASA KATA' },
  'student volunteers': { translation: 'relawan siswa', partOfSpeech: 'KATA BENDA' },
  'dry leaves': { translation: 'daun-daun kering', partOfSpeech: 'FRASA KATA' },
  'compost bag': { translation: 'kantong kompos', partOfSpeech: 'KATA BENDA' },
  'tool shelf': { translation: 'rak perkakas', partOfSpeech: 'KATA BENDA' },
  'throughout the school year': { translation: 'sepanjang tahun ajaran', partOfSpeech: 'FRASA KETERANGAN' },
  'secret room': { translation: 'ruangan rahasia', partOfSpeech: 'KATA BENDA' },
  'noisy school': { translation: 'sekolah yang bising', partOfSpeech: 'FRASA KATA' },
  'middle of the city': { translation: 'tengah-tengah kota', partOfSpeech: 'FRASA KETERANGAN' },
  'in the middle of': { translation: 'di tengah-tengah', partOfSpeech: 'FRASA KATA DEPAN' },
  'rooftop garden': { translation: 'kebun atap gedung', partOfSpeech: 'KATA BENDA' },
  'leads to': { translation: 'menuju ke / mengarah ke', partOfSpeech: 'FRASA KATA KERJA' },
  'sits above': { translation: 'berada di atas', partOfSpeech: 'FRASA KATA KERJA' },
  'check the plants': { translation: 'memeriksa tanaman', partOfSpeech: 'FRASA KATA KERJA' },
  'look through': { translation: 'memandang melalui', partOfSpeech: 'FRASA KATA KERJA' },
  'carry dry leaves': { translation: 'membawa daun-daun kering', partOfSpeech: 'FRASA KATA KERJA' },
  'because of': { translation: 'karena / akibat', partOfSpeech: 'FRASA PENGHUBUNG' },
  'due to': { translation: 'disebabkan oleh / karena', partOfSpeech: 'FRASA PENGHUBUNG' },
  'in order to': { translation: 'agar / supaya', partOfSpeech: 'FRASA PENGHUBUNG' },
  'as well as': { translation: 'serta / dan juga', partOfSpeech: 'FRASA PENGHUBUNG' },
  'according to': { translation: 'menurut / berdasarkan', partOfSpeech: 'FRASA KATA DEPAN' }
};

// Common functional words dictionary for instant high-accuracy translation
const FUNCTION_WORDS_MAP: Record<string, { translation: string; pos: string }> = {
  the: { translation: 'itu / sang (penentu spesifik)', pos: 'ARTICLE' },
  a: { translation: 'sebuah / seorang / seekor', pos: 'ARTICLE' },
  an: { translation: 'sebuah / seorang / seekor', pos: 'ARTICLE' },
  my: { translation: 'saya / milikku', pos: 'PRONOUN' },
  our: { translation: 'kami / kita', pos: 'PRONOUN' },
  your: { translation: 'Anda / kamu', pos: 'PRONOUN' },
  their: { translation: 'mereka', pos: 'PRONOUN' },
  his: { translation: 'dia (laki-laki)', pos: 'PRONOUN' },
  her: { translation: 'dia (perempuan)', pos: 'PRONOUN' },
  its: { translation: '-nya (benda/hewan)', pos: 'PRONOUN' },
  this: { translation: 'ini', pos: 'DETERMINER' },
  that: { translation: 'itu', pos: 'DETERMINER' },
  these: { translation: 'ini (jamak)', pos: 'DETERMINER' },
  those: { translation: 'itu (jamak)', pos: 'DETERMINER' },
  is: { translation: 'adalah / berada', pos: 'VERB' },
  are: { translation: 'adalah / berada', pos: 'VERB' },
  was: { translation: 'adalah / berada (lampau)', pos: 'VERB' },
  were: { translation: 'adalah / berada (lampau jamak)', pos: 'VERB' },
  has: { translation: 'memiliki / mempunyai', pos: 'VERB' },
  have: { translation: 'memiliki / telah', pos: 'VERB' },
  had: { translation: 'memiliki / telah (lampau)', pos: 'VERB' },
  and: { translation: 'dan', pos: 'CONJUNCTION' },
  but: { translation: 'tetapi / namun', pos: 'CONJUNCTION' },
  or: { translation: 'atau', pos: 'CONJUNCTION' },
  because: { translation: 'karena', pos: 'CONJUNCTION' },
  so: { translation: 'jadi / sehingga', pos: 'CONJUNCTION' },
  in: { translation: 'di dalam / pada', pos: 'PREPOSITION' },
  on: { translation: 'di atas / pada', pos: 'PREPOSITION' },
  at: { translation: 'di / pada', pos: 'PREPOSITION' },
  to: { translation: 'ke / menuju / untuk', pos: 'PREPOSITION' },
  from: { translation: 'dari', pos: 'PREPOSITION' },
  for: { translation: 'untuk / selama', pos: 'PREPOSITION' },
  with: { translation: 'dengan / bersama', pos: 'PREPOSITION' },
  by: { translation: 'oleh / menjelang / dekat', pos: 'PREPOSITION' },
  about: { translation: 'tentang / mengenai', pos: 'PREPOSITION' },
  above: { translation: 'di atas (melayang/lebih tinggi)', pos: 'PREPOSITION' },
  beside: { translation: 'di samping / di sebelah', pos: 'PREPOSITION' },
  behind: { translation: 'di belakang', pos: 'PREPOSITION' },
  near: { translation: 'dekat / di dekat', pos: 'PREPOSITION' },
  along: { translation: 'di sepanjang', pos: 'PREPOSITION' },
  through: { translation: 'melalui / menembus', pos: 'PREPOSITION' },
  throughout: { translation: 'sepanjang / di seluruh', pos: 'PREPOSITION' },
  often: { translation: 'sering / kerap kali', pos: 'ADVERB' },
  usually: { translation: 'biasanya', pos: 'ADVERB' },
  always: { translation: 'selalu', pos: 'ADVERB' },
  never: { translation: 'tidak pernah', pos: 'ADVERB' },
  sometimes: { translation: 'kadang-kadang', pos: 'ADVERB' },
  there: { translation: 'di sana', pos: 'ADVERB' },
  here: { translation: 'di sini', pos: 'ADVERB' },
  small: { translation: 'kecil', pos: 'ADJECTIVE' },
  large: { translation: 'besar', pos: 'ADJECTIVE' },
  big: { translation: 'besar', pos: 'ADJECTIVE' },
  blue: { translation: 'biru', pos: 'ADJECTIVE' },
  white: { translation: 'putih', pos: 'ADJECTIVE' },
  yellow: { translation: 'kuning', pos: 'ADJECTIVE' },
  green: { translation: 'hijau', pos: 'ADJECTIVE' },
  quiet: { translation: 'tenang / hening', pos: 'ADJECTIVE' },
  busy: { translation: 'sibuk / ramai', pos: 'ADJECTIVE' },
  tall: { translation: 'tinggi', pos: 'ADJECTIVE' },
  short: { translation: 'pendek / singkat', pos: 'ADJECTIVE' },
  wet: { translation: 'basah', pos: 'ADJECTIVE' },
  dry: { translation: 'kering', pos: 'ADJECTIVE' },
  fresh: { translation: 'segar', pos: 'ADJECTIVE' },
  useful: { translation: 'berguna / bermanfaat', pos: 'ADJECTIVE' },
  bright: { translation: 'cerah / terang', pos: 'ADJECTIVE' },
  special: { translation: 'khusus / istimewa', pos: 'ADJECTIVE' },
  secret: { translation: 'rahasia', pos: 'ADJECTIVE' },
  noisy: { translation: 'bising / ramai gaduh', pos: 'ADJECTIVE' },
  school: { translation: 'sekolah', pos: 'NOUN' },
  garden: { translation: 'kebun / taman', pos: 'NOUN' },
  library: { translation: 'perpustakaan', pos: 'NOUN' },
  door: { translation: 'pintu', pos: 'NOUN' },
  locked: { translation: 'terkunci', pos: 'ADJECTIVE' },
  plants: { translation: 'tanaman-tanaman', pos: 'NOUN' },
  boxes: { translation: 'kotak-kotak', pos: 'NOUN' },
  mint: { translation: 'daun min', pos: 'NOUN' },
  walls: { translation: 'dinding-dinding', pos: 'NOUN' },
  bench: { translation: 'bangku panjang', pos: 'NOUN' },
  students: { translation: 'para siswa / murid', pos: 'NOUN' },
  friends: { translation: 'teman-teman', pos: 'NOUN' },
  insects: { translation: 'serangga-serangga', pos: 'NOUN' },
  leaves: { translation: 'daun-daun', pos: 'NOUN' },
  city: { translation: 'kota', pos: 'NOUN' }
};

// Word stemming / lemmatization helper
function stemWord(word: string): string[] {
  const w = word.toLowerCase();
  const variations = [w];
  if (w.endsWith('ing')) variations.push(w.slice(0, -3), w.slice(0, -3) + 'e');
  if (w.endsWith('ed')) variations.push(w.slice(0, -2), w.slice(0, -1));
  if (w.endsWith('ies')) variations.push(w.slice(0, -3) + 'y');
  if (w.endsWith('es')) variations.push(w.slice(0, -2), w.slice(0, -1));
  if (w.endsWith('s')) variations.push(w.slice(0, -1));
  if (w.endsWith('ly')) variations.push(w.slice(0, -2));
  return Array.from(new Set(variations));
}

// Master lookup function
export function lookupWordOrPhrase(rawText: string, article?: EnglishArticle): WordTranslationResult {
  const clean = rawText.toLowerCase().replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '').trim();
  
  // 1. Check article custom phraseTranslations
  if (article?.phraseTranslations) {
    for (const [phrase, info] of Object.entries(article.phraseTranslations)) {
      if (clean === phrase.toLowerCase().trim()) {
        return {
          originalText: rawText,
          cleanText: clean,
          translation: info.translation,
          partOfSpeechBadge: formatPartOfSpeechBadge(info.partOfSpeech),
          isCustomVocab: true
        };
      }
    }
  }

  // 2. Check common phrase dictionary
  if (COMMON_PHRASE_DICTIONARY[clean]) {
    const item = COMMON_PHRASE_DICTIONARY[clean];
    return {
      originalText: rawText,
      cleanText: clean,
      translation: item.translation,
      partOfSpeechBadge: formatPartOfSpeechBadge(item.partOfSpeech)
    };
  }

  // 3. Check article vocabList / vocabulary
  const vocabItems = article?.vocabList || article?.vocabulary || [];
  for (const v of vocabItems) {
    if (v.word.toLowerCase() === clean || clean.includes(v.word.toLowerCase())) {
      return {
        originalText: rawText,
        cleanText: v.word,
        translation: v.indonesianMeaning || v.definitionId || v.definition || 'Kosakata penting artikel',
        partOfSpeechBadge: formatPartOfSpeechBadge(v.partOfSpeech),
        phonetic: v.phonetic || v.pronunciation,
        definitionEn: v.definitionEn,
        exampleSentence: v.exampleSentence,
        isCustomVocab: true
      };
    }
  }

  // 4. Check function words map
  if (FUNCTION_WORDS_MAP[clean]) {
    const item = FUNCTION_WORDS_MAP[clean];
    return {
      originalText: rawText,
      cleanText: clean,
      translation: item.translation,
      partOfSpeechBadge: formatPartOfSpeechBadge(item.pos)
    };
  }

  // 5. Check Oxford Dictionary
  const candidates = stemWord(clean);
  for (const cand of candidates) {
    const entry = dictLookupMap.get(cand);
    if (entry) {
      return {
        originalText: rawText,
        cleanText: entry.word,
        translation: entry.indonesianTranslation,
        partOfSpeechBadge: formatPartOfSpeechBadge(entry.partOfSpeech),
        phonetic: entry.phonetic,
        definitionEn: entry.detailedDefinition?.english
      };
    }
  }

  // 6. Fallback
  return {
    originalText: rawText,
    cleanText: clean,
    translation: `Kata: "${rawText}"`,
    partOfSpeechBadge: 'KOSAKATA'
  };
}

// Tokenize a paragraph into interactive words, compound phrases, and punctuation
export function tokenizeParagraphForReading(paragraph: string, article?: EnglishArticle): TextSegment[] {
  // Phrases to recognize and prioritize (longest phrases first)
  const phrasesToMatch: string[] = [
    'and fill the watering cans',
    'fill the watering cans',
    'watering cans',
    'watering can',
    'science room',
    'third floor',
    'wooden stair',
    'wooden stairs',
    'wooden boxes',
    'wooden box',
    'herbs and flowers',
    'simple labels',
    'cooking club',
    'near the stairs',
    'near the wall',
    'sports field',
    'busy sports field',
    'tall trees',
    'their sandwiches',
    'during lunch',
    'cool air',
    'soft shade',
    'rainy mornings',
    'wet garden',
    'glass door',
    'short lessons',
    'soil and insects',
    'student volunteers',
    'dry leaves',
    'compost bag',
    'tool shelf',
    'throughout the school year',
    'secret room',
    'noisy school',
    'in the middle of',
    'rooftop garden'
  ];

  if (article?.phraseTranslations) {
    for (const key of Object.keys(article.phraseTranslations)) {
      if (!phrasesToMatch.includes(key.toLowerCase())) {
        phrasesToMatch.push(key.toLowerCase());
      }
    }
  }

  // Sort phrases by length descending
  phrasesToMatch.sort((a, b) => b.length - a.length);

  const segments: TextSegment[] = [];
  let remaining = paragraph;
  let segId = 0;

  while (remaining.length > 0) {
    // Check if any multi-word phrase matches at the current position
    let matchedPhrase: string | null = null;
    const lowerRemaining = remaining.toLowerCase();

    for (const phrase of phrasesToMatch) {
      if (lowerRemaining.startsWith(phrase)) {
        // Ensure word boundary after match if last char is alphanumeric
        const nextChar = lowerRemaining[phrase.length];
        if (!nextChar || /[^a-z0-9]/.test(nextChar)) {
          matchedPhrase = remaining.slice(0, phrase.length);
          break;
        }
      }
    }

    if (matchedPhrase) {
      const translationInfo = lookupWordOrPhrase(matchedPhrase, article);
      segments.push({
        id: `seg-${segId++}`,
        text: matchedPhrase,
        isClickable: true,
        cleanWord: matchedPhrase,
        translation: translationInfo.translation,
        partOfSpeechBadge: translationInfo.partOfSpeechBadge,
        phonetic: translationInfo.phonetic,
        definitionEn: translationInfo.definitionEn,
        exampleSentence: translationInfo.exampleSentence,
        styleType: matchedPhrase.includes('watering cans') || matchedPhrase.includes('compost') || matchedPhrase.includes('science') || matchedPhrase.includes('floor')
          ? 'amber-compound'
          : 'vocab-highlight'
      });
      remaining = remaining.slice(matchedPhrase.length);
      continue;
    }

    // Match leading whitespace or punctuation
    const nonWordMatch = remaining.match(/^([,\.\!\?\;\:\—\-\"\(\)\s]+)/);
    if (nonWordMatch) {
      segments.push({
        id: `seg-${segId++}`,
        text: nonWordMatch[1],
        isClickable: false,
        cleanWord: '',
        translation: '',
        partOfSpeechBadge: '',
        styleType: 'punctuation'
      });
      remaining = remaining.slice(nonWordMatch[1].length);
      continue;
    }

    // Match next single word
    const wordMatch = remaining.match(/^([a-zA-Z0-9'\-]+)/);
    if (wordMatch) {
      const word = wordMatch[1];
      const translationInfo = lookupWordOrPhrase(word, article);
      
      // Determine style archetype
      const isVocab = article?.vocabList?.some(v => v.word.toLowerCase() === word.toLowerCase()) || translationInfo.isCustomVocab;
      let styleType: TextSegment['styleType'] = 'plain-word';
      
      if (isVocab) {
        styleType = 'vocab-highlight';
      } else if (translationInfo.partOfSpeechBadge === 'KATA KERJA' || translationInfo.partOfSpeechBadge === 'FRASA KATA KERJA') {
        styleType = 'red-action';
      } else if (translationInfo.partOfSpeechBadge === 'KATA BENDA' || translationInfo.partOfSpeechBadge === 'KATA GANTI') {
        styleType = 'blue-clause';
      }

      segments.push({
        id: `seg-${segId++}`,
        text: word,
        isClickable: true,
        cleanWord: word,
        translation: translationInfo.translation,
        partOfSpeechBadge: translationInfo.partOfSpeechBadge,
        phonetic: translationInfo.phonetic,
        definitionEn: translationInfo.definitionEn,
        exampleSentence: translationInfo.exampleSentence,
        styleType
      });
      remaining = remaining.slice(word.length);
      continue;
    }

    // Safety fallback: consume 1 character
    segments.push({
      id: `seg-${segId++}`,
      text: remaining[0],
      isClickable: false,
      cleanWord: '',
      translation: '',
      partOfSpeechBadge: '',
      styleType: 'punctuation'
    });
    remaining = remaining.slice(1);
  }

  return segments;
}

export function getArticleTitleTranslation(article: EnglishArticle): string {
  if (article.titleTranslation) return article.titleTranslation;
  if (ARTICLE_TITLE_TRANSLATIONS[article.title]) return ARTICLE_TITLE_TRANSLATIONS[article.title];
  // Fallback check matching partial or trimmed title
  const cleanTitle = article.title.trim();
  for (const [en, id] of Object.entries(ARTICLE_TITLE_TRANSLATIONS)) {
    if (cleanTitle.toLowerCase() === en.toLowerCase()) return id;
  }
  return 'Terjemahan Judul Artikel';
}

export function getArticleParagraphTranslations(article: EnglishArticle): string[] {
  if (article.contentTranslations && article.contentTranslations.length > 0) {
    return article.contentTranslations;
  }
  // Return empty array if not defined yet
  return [];
}
