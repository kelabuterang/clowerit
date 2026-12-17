# scripts/generate_1000_oxford.py
import re
import json
import os

def load_existing():
    existing = set()
    for i in range(1, 9):
        path = f"src/data/oxfordPart{i}.ts"
        if os.path.exists(path):
            with open(path, "r", encoding="utf-8") as f:
                for m in re.findall(r'word:\s*"([^"]+)"', f.read()):
                    existing.add(m.lower().strip())
    return existing

existing_words = load_existing()
print(f"Loaded {len(existing_words)} existing words.")
