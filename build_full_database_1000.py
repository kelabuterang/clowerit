# scripts/build_full_database_1000.py
import re
import os
import sys

def get_existing():
    existing = set()
    for i in range(1, 9):
        p = f"src/data/oxfordPart{i}.ts"
        if os.path.exists(p):
            with open(p, "r", encoding="utf-8") as f:
                for m in re.findall(r'word:\s*"([^"]+)"', f.read()):
                    existing.add(m.lower().strip())
    return existing

print("Testing get_existing...")
existing = get_existing()
print(f"Total existing words in 1-8: {len(existing)}")
