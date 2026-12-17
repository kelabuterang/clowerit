import { DictionaryEntry } from '../types';
import { oxfordPart1 } from './oxfordPart1';
import { oxfordPart2 } from './oxfordPart2';
import { oxfordPart3 } from './oxfordPart3';
import { oxfordPart4 } from './oxfordPart4';
import { oxfordPart5 } from './oxfordPart5';
import { oxfordPart6 } from './oxfordPart6';
import { oxfordPart7 } from './oxfordPart7';
import { oxfordPart8 } from './oxfordPart8';
import { oxfordPart9 } from './oxfordPart9';
import { oxfordPart10 } from './oxfordPart10';
import { oxfordPart11 } from './oxfordPart11';
import { oxfordPart12 } from './oxfordPart12';

export const OXFORD_PART_1 = oxfordPart1;
export const OXFORD_PART_2 = oxfordPart2;
export const OXFORD_PART_3 = oxfordPart3;
export const OXFORD_PART_4 = oxfordPart4;
export const OXFORD_PART_5 = oxfordPart5;
export const OXFORD_PART_6 = oxfordPart6;
export const OXFORD_PART_7 = oxfordPart7;
export const OXFORD_PART_8 = oxfordPart8;
export const OXFORD_PART_9 = oxfordPart9;
export const OXFORD_PART_10 = oxfordPart10;
export const OXFORD_PART_11 = oxfordPart11;
export const OXFORD_PART_12 = oxfordPart12;

export const DICTIONARY_ENTRIES: DictionaryEntry[] = [
  ...oxfordPart1,
  ...oxfordPart2,
  ...oxfordPart3,
  ...oxfordPart4,
  ...oxfordPart5,
  ...oxfordPart6,
  ...oxfordPart7,
  ...oxfordPart8,
  ...oxfordPart9,
  ...oxfordPart10,
  ...oxfordPart11,
  ...oxfordPart12,
];

export const oxford1040Vocabulary = DICTIONARY_ENTRIES;
export const oxford2040Vocabulary = DICTIONARY_ENTRIES;
export const oxford3000Vocabulary = DICTIONARY_ENTRIES;
export const oxford3040Vocabulary = DICTIONARY_ENTRIES;

export default DICTIONARY_ENTRIES;
