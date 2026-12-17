import json
import os
import re

# Load existing words to strictly avoid collisions
with open("existing_words.json") as f:
    existing_words = set(w.lower() for w in json.load(f))

print(f"Loaded {len(existing_words)} existing words to check against.")
