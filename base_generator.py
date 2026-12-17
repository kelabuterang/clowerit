import json
import os
import re

with open('/tmp/existing_words.json') as f:
    existing_words = set(w.lower() for w in json.load(f))

used_words = set(existing_words)

def clean_id(word):
    return "dict-" + re.sub(r'[^a-z0-9]+', '-', word.lower()).strip('-')

def create_ts_file(filepath, export_name, entries):
    lines = [
        "import { DictionaryEntry } from '../types';",
        "",
        f"export const {export_name}: DictionaryEntry[] = ["
    ]
    for e in entries:
        lines.append("  {")
        lines.append(f'    id: {json.dumps(e["id"])},')
        lines.append(f'    word: {json.dumps(e["word"])},')
        lines.append(f'    partOfSpeech: {json.dumps(e["partOfSpeech"])},')
        lines.append(f'    level: {json.dumps(e["level"])},')
        lines.append(f'    phonetic: {json.dumps(e["phonetic"])},')
        lines.append(f'    indonesianTranslation: {json.dumps(e["indonesianTranslation"])},')
        lines.append('    detailedDefinition: {')
        lines.append(f'      indonesian: {json.dumps(e["detailedDefinition"]["indonesian"])},')
        lines.append(f'      english: {json.dumps(e["detailedDefinition"]["english"])}')
        lines.append('    },')
        lines.append(f'    similarWords: {json.dumps(e["similarWords"])},')
        lines.append(f'    synonyms: {json.dumps(e["synonyms"])},')
        lines.append(f'    antonyms: {json.dumps(e["antonyms"])},')
        lines.append(f'    sentenceExample: {json.dumps(e["sentenceExample"])},')
        lines.append(f'    paragraphExample: {json.dumps(e["paragraphExample"])}')
        lines.append("  },")
    lines.append("];")
    lines.append("")
    lines.append(f"export const {export_name.upper()} = {export_name};")
    lines.append(f"export default {export_name};")
    lines.append("")

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write("\n".join(lines))
    print(f"Successfully generated {filepath} with {len(entries)} entries.")

print("Base generator ready.")
