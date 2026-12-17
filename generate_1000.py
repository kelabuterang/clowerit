# scripts/generate_1000.py
import re
import json
import os
import sys

# Load existing 2040 words to guarantee zero overlap
existing_words = set()
for i in range(1, 9):
    path = f"src/data/oxfordPart{i}.ts"
    if os.path.exists(path):
        with open(path, "r", encoding="utf-8") as f:
            content = f.read()
            matches = re.findall(r'word:\s*"([^"]+)"', content)
            for m in matches:
                existing_words.add(m.lower().strip())

print(f"Loaded {len(existing_words)} existing words from parts 1-8.")
