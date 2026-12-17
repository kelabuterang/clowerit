import json

with open('/tmp/existing_words_with_p6.json') as f:
    existing = set(w.lower() for w in json.load(f))

print(f"Total existing words before Part 7: {len(existing)}")
