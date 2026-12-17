import json
import os

with open("existing_words.json") as f:
    existing = set(json.load(f))

# Define helper to clean and structure each item
def make_entry(w, pos, lvl, ph, idTrans, defId, defEn, sim, syn, ant, exSen, exPar):
    return {
        "id": f"dict-{w.lower().replace(' ', '-')}",
        "word": w,
        "partOfSpeech": pos,
        "level": lvl,
        "phonetic": ph,
        "indonesianTranslation": idTrans,
        "detailedDefinition": {
            "indonesian": defId,
            "english": defEn
        },
        "similarWords": sim,
        "synonyms": syn,
        "antonyms": ant,
        "sentenceExample": exSen,
        "paragraphExample": exPar
    }
