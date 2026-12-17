import json
import re

with open('/tmp/existing_words.json') as f:
    existing = set(w.lower() for w in json.load(f))

used = set(existing)

def clean_id(w):
    return "dict-" + re.sub(r'[^a-z0-9]+', '-', w.lower()).strip('-')

print("Ready to assemble dictionary parts.")
