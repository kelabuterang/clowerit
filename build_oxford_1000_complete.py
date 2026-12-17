# scripts/build_oxford_1000_complete.py
import re
import os
import json

existing = set()
for i in range(1, 9):
    path = f"src/data/oxfordPart{i}.ts"
    if os.path.exists(path):
        with open(path, "r", encoding="utf-8") as f:
            for m in re.findall(r'word:\s*"([^"]+)"', f.read()):
                existing.add(m.lower().strip())

print(f"Loaded {len(existing)} existing words from parts 1-8.")
