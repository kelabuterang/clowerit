import json
import os
import sys

with open('/tmp/existing_words_with_p7.json') as f:
    existing = set(w.lower() for w in json.load(f))

sys.path.insert(0, 'scripts')
from data_p8_batch1 import deduped_p8_b1
from build_p8_complete import st_items
from data_p8_tz import p8_tz_items
from test_p5_writer import write_ts_file

combined = []
seen = set()

sources = [deduped_p8_b1, st_items, p8_tz_items]

for src in sources:
    for item in src:
        w = item[0]
        lw = w.lower()
        if lw not in existing and lw not in seen:
            seen.add(lw)
            combined.append(item)

print(f"Total deduplicated candidate items for Part 8: {len(combined)}")

# Slice to exactly 250
final_p8 = combined[:250]
print(f"Final Part 8 items to write: {len(final_p8)}")

# Write to src/data/oxfordPart8.ts
write_ts_file("src/data/oxfordPart8.ts", "oxfordPart8", final_p8)

# Save updated words
all_words_after_p8 = list(existing) + [it[0] for it in final_p8]
with open('/tmp/existing_words_with_p8.json', 'w') as f:
    json.dump(all_words_after_p8, f)

print(f"Saved /tmp/existing_words_with_p8.json with {len(all_words_after_p8)} words.")
