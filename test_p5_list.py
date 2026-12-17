import json

with open('/tmp/existing_words.json') as f:
    existing = set(w.lower() for w in json.load(f))

# Let's inspect words in Part 5
print("Test p5 list")
