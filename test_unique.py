import json

with open('/tmp/existing_words.json') as f:
    existing = set(w.lower() for w in json.load(f))

print("Existing words:", len(existing))
