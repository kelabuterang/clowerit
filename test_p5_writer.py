import sys
import json
import re

def write_ts_file(filepath, varname, items):
    lines = [
        "import { DictionaryEntry } from '../types';",
        "",
        f"export const {varname}: DictionaryEntry[] = ["
    ]
    for item in items:
        w, pos, lvl, ipa, id_trans, id_def, en_def, sim, syns, ants, snt, par = item
        clean_id = "dict-" + re.sub(r'[^a-z0-9]+', '-', w.lower()).strip('-')
        lines.append("  {")
        lines.append(f"    id: {json.dumps(clean_id)},")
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
    print(f"Wrote {len(items)} items to {filepath}")

print("Writer helper ready.")
