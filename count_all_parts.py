import re
import glob

files = sorted(glob.glob("src/data/oxfordPart*.ts"))
total = 0
all_words = set()

for f in files:
    with open(f) as fp:
        content = fp.read()
    # Find word: "..."
    words = re.findall(r'word:\s*"([^"]+)"', content)
    print(f"{f}: {len(words)} entries")
    total += len(words)
    for w in words:
        all_words.add(w.lower())

print(f"Total entries across all parts: {total}")
print(f"Total distinct words: {len(all_words)}")
