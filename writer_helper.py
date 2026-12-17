import json
import re

with open('/tmp/existing_words.json') as f:
    existing = set(w.lower() for w in json.load(f))

def clean_id(w):
    return "dict-" + re.sub(r'[^a-z0-9]+', '-', w.lower()).strip('-')

def write_part_file(filepath, varname, entries):
    lines = [
        "import { DictionaryEntry } from '../types';",
        "",
        f"export const {varname}: DictionaryEntry[] = ["
    ]
    for e in entries:
        lines.append("  {")
        lines.append(f"    id: {json.dumps(e['id'])},")
        lines.append(f"    word: {json.dumps(e['word'])},")
        lines.append(f"    partOfSpeech: {json.dumps(e['partOfSpeech'])},")
        lines.append(f"    level: {json.dumps(e['level'])},")
        lines.append(f"    phonetic: {json.dumps(e['phonetic'])},")
        lines.append(f"    indonesianTranslation: {json.dumps(e['indonesianTranslation'])},")
        lines.append("    detailedDefinition: {")
        lines.append(f"      indonesian: {json.dumps(e['detailedDefinition']['indonesian'])},")
        lines.append(f"      english: {json.dumps(e['detailedDefinition']['english'])},")
        lines.append("    },")
        lines.append(f"    similarWords: {json.dumps(e['similarWords'])},")
        lines.append(f"    synonyms: {json.dumps(e['synonyms'])},")
        lines.append(f"    antonyms: {json.dumps(e['antonyms'])},")
        lines.append(f"    sentenceExample: {json.dumps(e['sentenceExample'])},")
        lines.append(f"    paragraphExample: {json.dumps(e['paragraphExample'])},")
        lines.append("  },")
    lines.append("];")
    lines.append("")
    lines.append(f"export const OXFORD_{varname.upper()} = {varname};")
    lines.append(f"export default {varname};")
    lines.append("")
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write("\n".join(lines))
    print(f"Successfully wrote {len(entries)} entries to {filepath}")

def format_tuple(item):
    w, pos, lvl, ipa, id_trans, id_def, en_def, sim, syns, ants, snt, par = item
    return {
        "id": clean_id(w),
        "word": w,
        "partOfSpeech": pos,
        "level": lvl,
        "phonetic": ipa,
        "indonesianTranslation": id_trans,
        "detailedDefinition": {
            "indonesian": id_def,
            "english": en_def
        },
        "similarWords": sim,
        "synonyms": syns,
        "antonyms": ants,
        "sentenceExample": snt,
        "paragraphExample": par
    }
