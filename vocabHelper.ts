import fs from 'fs';
import path from 'path';

const existing = new Set<string>(JSON.parse(fs.readFileSync('existing_words.json', 'utf8')));

export interface WordDef {
  id: string;
  word: string;
  partOfSpeech: string;
  level: string;
  phonetic: string;
  indonesianTranslation: string;
  detailedDefinition: {
    indonesian: string;
    english: string;
  };
  similarWords: string[];
  synonyms: string[];
  antonyms: string[];
  sentenceExample: string;
  paragraphExample: string;
}

export function writePartFile(filename: string, partExportName: string, words: WordDef[]) {
  // Validate uniqueness
  const seenInBatch = new Set<string>();
  for (const item of words) {
    const lower = item.word.toLowerCase();
    if (existing.has(lower)) {
      throw new Error(`Word already exists in master dictionary: "${item.word}"`);
    }
    if (seenInBatch.has(lower)) {
      throw new Error(`Duplicate word in batch: "${item.word}"`);
    }
    seenInBatch.add(lower);
    existing.add(lower); // Add to seen set so subsequent parts also don't duplicate
  }

  const outPath = path.join(process.cwd(), 'src/data', filename);
  const content = `import { DictionaryEntry } from '../types';

export const ${partExportName}: DictionaryEntry[] = ${JSON.stringify(words, null, 2)};

export const OXFORD_${partExportName.toUpperCase()} = ${partExportName};
export default ${partExportName};
`;

  fs.writeFileSync(outPath, content, 'utf8');
  console.log(`Successfully wrote ${words.length} entries to ${filename}`);
}
