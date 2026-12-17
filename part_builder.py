import json
import os
import re

with open("existing_words.json") as f:
    existing_words = set(w.lower() for w in json.load(f))

# Define clean_id
def clean_id(word: str) -> str:
    cleaned = re.sub(r'[^a-zA-Z0-9]+', '-', word.lower()).strip('-')
    return f"dict-{cleaned}"

def build_part_file(part_num: int, raw_tuples: list):
    assert len(raw_tuples) == 250, f"Expected 250 items, got {len(raw_tuples)}"
    
    seen = set()
    items = []
    
    for t in raw_tuples:
        w, pos, lvl, ipa, id_trans, def_id, def_en, syns, ants, sen, par = t
        w_low = w.lower()
        if w_low in existing_words:
            raise ValueError(f"Conflict with existing database: '{w}'")
        if w_low in seen:
            raise ValueError(f"Duplicate in batch: '{w}'")
        seen.add(w_low)
        existing_words.add(w_low)
        
        sim = syns[:2] if len(syns) >= 2 else syns
        
        items.append({
            "id": clean_id(w),
            "word": w,
            "partOfSpeech": pos,
            "level": lvl,
            "phonetic": ipa,
            "indonesianTranslation": id_trans,
            "detailedDefinition": {
                "indonesian": def_id,
                "english": def_en
            },
            "similarWords": sim,
            "synonyms": syns,
            "antonyms": ants,
            "sentenceExample": sen,
            "paragraphExample": par
        })
        
    lines = []
    lines.append("import { DictionaryEntry } from '../types';\n")
    lines.append(f"export const oxfordPart{part_num}: DictionaryEntry[] = [")
    
    for i, it in enumerate(items):
        comma = "," if i < len(items) - 1 else ""
        lines.append(f"  {{")
        lines.append(f"    id: {json.dumps(it['id'])},")
        lines.append(f"    word: {json.dumps(it['word'])},")
        lines.append(f"    partOfSpeech: {json.dumps(it['partOfSpeech'])},")
        lines.append(f"    level: {json.dumps(it['level'])},")
        lines.append(f"    phonetic: {json.dumps(it['phonetic'])},")
        lines.append(f"    indonesianTranslation: {json.dumps(it['indonesianTranslation'])},")
        lines.append(f"    detailedDefinition: {{")
        lines.append(f"      indonesian: {json.dumps(it['detailedDefinition']['indonesian'])},")
        lines.append(f"      english: {json.dumps(it['detailedDefinition']['english'])}")
        lines.append(f"    }},")
        lines.append(f"    similarWords: {json.dumps(it['similarWords'])},")
        lines.append(f"    synonyms: {json.dumps(it['synonyms'])},")
        lines.append(f"    antonyms: {json.dumps(it['antonyms'])},")
        lines.append(f"    sentenceExample: {json.dumps(it['sentenceExample'])},")
        lines.append(f"    paragraphExample: {json.dumps(it['paragraphExample'])}")
        lines.append(f"  }}{comma}")
        
    lines.append("];\n")
    
    out_file = f"src/data/oxfordPart{part_num}.ts"
    with open(out_file, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print(f"Successfully generated {out_file} with {len(items)} entries!")

print("Part builder utility loaded.")
