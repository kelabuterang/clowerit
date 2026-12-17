import json

with open('/tmp/existing_words.json') as f:
    existing = set(json.load(f))

print(f"Verified: {len(existing)} existing words loaded.")
