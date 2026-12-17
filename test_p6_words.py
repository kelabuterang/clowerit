import json

with open('/tmp/existing_words_with_p5.json') as f:
    existing = set(w.lower() for w in json.load(f))

# Let's test a word collection pipeline for Part 6, 7, 8
print(f"Base existing count (Parts 1-5): {len(existing)}")
