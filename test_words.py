import json

with open('/tmp/existing_words.json') as f:
    existing = set(w.lower() for w in json.load(f))

# Let's inspect words starting with various letters
print(f"Existing count: {len(existing)}")
