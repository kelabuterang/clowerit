# scripts/build_full_oxford_1000.py
import re
import os
import json

def get_existing_words():
    existing = set()
    for i in range(1, 9):
        path = f"src/data/oxfordPart{i}.ts"
        if os.path.exists(path):
            with open(path, "r", encoding="utf-8") as f:
                for m in re.findall(r'word:\s*"([^"]+)"', f.read()):
                    existing.add(m.lower().strip())
    return existing

existing_words = get_existing_words()
print(f"Loaded {len(existing_words)} existing words from Part 1 to Part 8.")

def format_entry(e):
    w_id = f"dict-{e['word'].lower().replace(' ', '-')}"
    return {
        "id": w_id,
        "word": e["word"],
        "partOfSpeech": e["partOfSpeech"],
        "level": e["level"],
        "phonetic": e["phonetic"],
        "indonesianTranslation": e["indonesianTranslation"],
        "detailedDefinition": {
            "indonesian": e["detailedDefinition"]["indonesian"],
            "english": e["detailedDefinition"]["english"]
        },
        "similarWords": e["similarWords"],
        "synonyms": e["synonyms"],
        "antonyms": e["antonyms"],
        "sentenceExample": e["sentenceExample"],
        "paragraphExample": e.get("paragraphExample", "")
    }

def write_part(file_path, part_num, entries):
    os.makedirs(os.path.dirname(file_path), exist_ok=True)
    with open(file_path, "w", encoding="utf-8") as f:
        f.write("import { DictionaryEntry } from '../types';\n\n")
        f.write(f"export const oxfordPart{part_num}: DictionaryEntry[] = [\n")
        for item in entries:
            f.write("  {\n")
            f.write(f'    id: {json.dumps(item["id"])},\n')
            f.write(f'    word: {json.dumps(item["word"])},\n')
            f.write(f'    partOfSpeech: {json.dumps(item["partOfSpeech"])},\n')
            f.write(f'    level: {json.dumps(item["level"])},\n')
            f.write(f'    phonetic: {json.dumps(item["phonetic"])},\n')
            f.write(f'    indonesianTranslation: {json.dumps(item["indonesianTranslation"])},\n')
            f.write('    detailedDefinition: {\n')
            f.write(f'      indonesian: {json.dumps(item["detailedDefinition"]["indonesian"])},\n')
            f.write(f'      english: {json.dumps(item["detailedDefinition"]["english"])}\n')
            f.write('    },\n')
            f.write(f'    similarWords: {json.dumps(item["similarWords"])},\n')
            f.write(f'    synonyms: {json.dumps(item["synonyms"])},\n')
            f.write(f'    antonyms: {json.dumps(item["antonyms"])},\n')
            f.write(f'    sentenceExample: {json.dumps(item["sentenceExample"])},\n')
            f.write(f'    paragraphExample: {json.dumps(item["paragraphExample"])}\n')
            f.write("  },\n")
        f.write("];\n\n")
        f.write(f"export const OXFORD_OXFORDPART{part_num} = oxfordPart{part_num};\n")
        f.write(f"export default oxfordPart{part_num};\n")
    print(f"Successfully generated {file_path} with {len(entries)} entries.")
