import os, json, re

# Load existing words from parts 1-8
existing = set()
for i in range(1, 9):
    p = f"src/data/oxfordPart{i}.ts"
    if os.path.exists(p):
        with open(p, "r", encoding="utf-8") as f:
            for m in re.findall(r'word:\s*"([^"]+)"', f.read()):
                existing.add(m.lower().strip())

print(f"Existing words loaded: {len(existing)}")

# We will generate 1000 unique words divided into 4 parts:
# Part 9 (250 words), Part 10 (250 words), Part 11 (250 words), Part 12 (250 words).
# Let's inspect the process.
