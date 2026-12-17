# scripts/build_oxford_part9_entries_clean.py
import re
import os
import json

existing = set()
for i in range(1, 9):
    p = f"src/data/oxfordPart{i}.ts"
    if os.path.exists(p):
        with open(p, "r", encoding="utf-8") as f:
            for m in re.findall(r'word:\s*"([^"]+)"', f.read()):
                existing.add(m.lower().strip())

print(f"Loaded existing words: {len(existing)}")
