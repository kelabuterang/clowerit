import json
import os
import re

with open("existing_words.json") as f:
    existing_words = set(w.lower() for w in json.load(f))

def clean_id(word: str) -> str:
    cleaned = re.sub(r'[^a-zA-Z0-9]+', '-', word.lower()).strip('-')
    return f"dict-{cleaned}"

def validate_and_format_part(part_num: int, entries: list) -> str:
    assert len(entries) == 250, f"Part {part_num} must have exactly 250 entries, got {len(entries)}"
    
    seen_in_part = set()
    formatted_entries = []
    
    for item in entries:
        word = item["word"]
        lower_word = word.lower()
        
        if lower_word in existing_words:
            raise ValueError(f"Duplicate word found in existing database: '{word}'")
        if lower_word in seen_in_part:
            raise ValueError(f"Duplicate word found inside Part {part_num}: '{word}'")
            
        seen_in_part.add(lower_word)
        existing_words.add(lower_word)
        
        entry_id = clean_id(word)
        pos = item["partOfSpeech"]
        lvl = item["level"]
        phonetic = item["phonetic"]
        id_trans = item["indonesianTranslation"]
        def_id = item["detailedDefinition"]["indonesian"]
        def_en = item["detailedDefinition"]["english"]
        similar = item.get("similarWords", [])
        synonyms = item.get("synonyms", [])
        antonyms = item.get("antonyms", [])
        sentence = item["sentenceExample"]
        paragraph = item["paragraphExample"]
        
        formatted_entries.append(
            f"  {{\n"
            f"    id: {json.dumps(entry_id)},\n"
            f"    word: {json.dumps(word)},\n"
            f"    partOfSpeech: {json.dumps(pos)},\n"
            f"    level: {json.dumps(lvl)},\n"
            f"    phonetic: {json.dumps(phonetic)},\n"
            f"    indonesianTranslation: {json.dumps(id_trans)},\n"
            f"    detailedDefinition: {{\n"
            f"      indonesian: {json.dumps(def_id)},\n"
            f"      english: {json.dumps(def_en)}\n"
            f"    }},\n"
            f"    similarWords: {json.dumps(similar)},\n"
            f"    synonyms: {json.dumps(synonyms)},\n"
            f"    antonyms: {json.dumps(antonyms)},\n"
            f"    sentenceExample: {json.dumps(sentence)},\n"
            f"    paragraphExample: {json.dumps(paragraph)}\n"
            f"  }}"
        )
        
    ts_content = (
        "import { DictionaryEntry } from '../types';\n\n"
        f"export const oxfordPart{part_num}: DictionaryEntry[] = [\n"
        + ",\n".join(formatted_entries) + "\n"
        + "];\n"
    )
    return ts_content
