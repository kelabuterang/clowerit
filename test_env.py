# Generator for 1000 distinct vocabulary entries
import json
import os

with open('/tmp/existing_words.json') as f:
    existing_words = set(w.lower() for w in json.load(f))

print(f"Loaded {len(existing_words)} existing words to avoid.")
