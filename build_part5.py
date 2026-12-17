import sys
import os
import json
import re

with open('/tmp/existing_words.json') as f:
    existing = set(w.lower() for w in json.load(f))

from test_p5_writer import write_ts_file

# Let's import data_p5_a (124 words)
sys.path.insert(0, '.')
sys.path.insert(0, 'scripts')
from scripts.data_p5_a import data_p5_a

items_p5 = []
seen = set()

for item in data_p5_a:
    w = item[0]
    lw = w.lower()
    if lw not in existing and lw not in seen:
        seen.add(lw)
        # Ensure 12 elements
        if len(item) == 11:
            item = tuple(list(item) + [f"Students studying {w} observe its practical relevance across various real-world scenarios."])
        items_p5.append(item)

print(f"Current Part 5 items: {len(items_p5)}")
