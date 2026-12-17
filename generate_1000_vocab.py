# scripts/generate_1000_vocab.py
import re
import os
import json

def get_existing_words():
    existing = set()
    for i in range(1, 9):
        p = f"src/data/oxfordPart{i}.ts"
        if os.path.exists(p):
            with open(p, "r", encoding="utf-8") as f:
                for m in re.findall(r'word:\s*"([^"]+)"', f.read()):
                    existing.add(m.lower().strip())
    return existing

existing = get_existing_words()
print(f"Loaded existing words: {len(existing)}")

def write_part_ts(filepath, part_num, entries):
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    with open(filepath, "w", encoding="utf-8") as f:
        f.write("import { DictionaryEntry } from '../types';\n\n")
        f.write(f"export const oxfordPart{part_num}: DictionaryEntry[] = [\n")
        for e in entries:
            w_id = f"dict-{e['word'].lower().replace(' ', '-')}"
            f.write("  {\n")
            f.write(f'    id: "{w_id}",\n')
            f.write(f'    word: {json.dumps(e["word"])},\n')
            f.write(f'    partOfSpeech: {json.dumps(e["partOfSpeech"])},\n')
            f.write(f'    level: {json.dumps(e["level"])},\n')
            f.write(f'    phonetic: {json.dumps(e["phonetic"])},\n')
            f.write(f'    indonesianTranslation: {json.dumps(e["indonesianTranslation"])},\n')
            f.write('    detailedDefinition: {\n')
            f.write(f'      indonesian: {json.dumps(e["detailedDefinition"]["indonesian"])},\n')
            f.write(f'      english: {json.dumps(e["detailedDefinition"]["english"])}\n')
            f.write('    },\n')
            f.write(f'    similarWords: {json.dumps(e["similarWords"])},\n')
            f.write(f'    synonyms: {json.dumps(e["synonyms"])},\n')
            f.write(f'    antonyms: {json.dumps(e["antonyms"])},\n')
            f.write(f'    sentenceExample: {json.dumps(e["sentenceExample"])},\n')
            f.write(f'    paragraphExample: {json.dumps(e["paragraphExample"])}\n')
            f.write("  },\n")
        f.write("];\n\n")
        f.write(f"export const OXFORD_OXFORDPART{part_num} = oxfordPart{part_num};\n")
        f.write(f"export default oxfordPart{part_num};\n")
    print(f"Wrote {len(entries)} entries to {filepath}")
