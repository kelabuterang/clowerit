import json
import re

with open('/tmp/existing_words.json') as f:
    existing = set(w.lower() for w in json.load(f))

# We can import data_p5_a (124 words)
from scripts.data_p5_a import data_p5_a

# Clean data_p5_a items
clean_p5_a = []
seen = set()
for item in data_p5_a:
    w = item[0]
    lw = w.lower()
    if lw not in existing and lw not in seen:
        seen.add(lw)
        clean_p5_a.append(item)

print(f"Clean p5_a count: {len(clean_p5_a)}")
