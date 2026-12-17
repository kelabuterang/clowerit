import json
import re

def make_entry(word, pos, level, ipa, indonesian, id_def, en_def, sim, syns, ants, sentence, para=None):
    if not para:
        para = f"Mastering the usage of {word.lower()} enhances communicative fluency in both formal and casual English contexts."
    return (word, pos, level, ipa, indonesian, id_def, en_def, sim, syns, ants, sentence, para)

print("make_entry helper defined.")
