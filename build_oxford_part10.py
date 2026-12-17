import sys, os, json, re

with open('existing_words_p9.json') as f:
    existing_words = set(json.load(f))

print(f"Loaded existing words: {len(existing_words)}")

def clean_id(w):
    return "dict-" + re.sub(r'[^a-z0-9]+', '-', w.lower()).strip('-')

def write_part(filepath, varname, items):
    lines = [
        "import { DictionaryEntry } from '../types';",
        "",
        f"export const {varname}: DictionaryEntry[] = ["
    ]
    seen = set()
    valid_items = []
    for item in items:
        w, pos, lvl, ipa, id_trans, id_def, en_def, sim, syns, ants, snt, par = item
        lw = w.lower().strip()
        if lw in existing_words:
            print(f"Collision with previous parts: {w}")
            continue
        if lw in seen:
            print(f"Duplicate in list: {w}")
            continue
        seen.add(lw)
        valid_items.append(item)
        cid = clean_id(w)
        lines.append("  {")
        lines.append(f"    id: {json.dumps(cid)},")
        lines.append(f"    word: {json.dumps(w)},")
        lines.append(f"    partOfSpeech: {json.dumps(pos)},")
        lines.append(f"    level: {json.dumps(lvl)},")
        lines.append(f"    phonetic: {json.dumps(ipa)},")
        lines.append(f"    indonesianTranslation: {json.dumps(id_trans)},")
        lines.append("    detailedDefinition: {")
        lines.append(f"      indonesian: {json.dumps(id_def)},")
        lines.append(f"      english: {json.dumps(en_def)},")
        lines.append("    },")
        lines.append(f"    similarWords: {json.dumps(sim)},")
        lines.append(f"    synonyms: {json.dumps(syns)},")
        lines.append(f"    antonyms: {json.dumps(ants)},")
        lines.append(f"    sentenceExample: {json.dumps(snt)},")
        lines.append(f"    paragraphExample: {json.dumps(par)},")
        lines.append("  },")
    lines.append("];")
    lines.append("")
    lines.append(f"export const OXFORD_{varname.upper()} = {varname};")
    lines.append(f"export default {varname};")
    lines.append("")
    
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write("\n".join(lines))
    print(f"Wrote {len(valid_items)} entries to {filepath}")
    return [it[0].lower().strip() for it in valid_items]

