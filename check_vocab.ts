import fs from 'fs';
import path from 'path';
import { DICTIONARY_ENTRIES } from '../src/data/dictionaryData';

const existingWords = new Set(DICTIONARY_ENTRIES.map(e => e.word.toLowerCase()));
console.log(`Existing unique words: ${existingWords.size}`);
