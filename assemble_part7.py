import json
import os
import sys

with open('/tmp/existing_words_with_p6.json') as f:
    existing = set(w.lower() for w in json.load(f))

sys.path.insert(0, 'scripts')
from build_part7 import p7_words as p7_h
from data_p7_i_j_k import p7_ijk_words
from data_p7_l_m import p7_lm_words
from data_p7_m_extra import p7_m_extra
from data_p7_finish import p7_finish_34
from test_p5_writer import write_ts_file

combined = []
seen = set()

sources = [p7_h, p7_ijk_words, p7_lm_words, p7_m_extra, p7_finish_34]

for src in sources:
    for item in src:
        w = item[0]
        lw = w.lower()
        if lw not in existing and lw not in seen:
            seen.add(lw)
            combined.append(item)

print(f"Total deduplicated candidate items for Part 7: {len(combined)}")

# Slice to exactly 250
final_p7 = combined[:250]
print(f"Final Part 7 items to write: {len(final_p7)}")

# Write to src/data/oxfordPart7.ts
write_ts_file("src/data/oxfordPart7.ts", "oxfordPart7", final_p7)

# Save updated words
all_words_after_p7 = list(existing) + [it[0] for it in final_p7]
with open('/tmp/existing_words_with_p7.json', 'w') as f:
    json.dump(all_words_after_p7, f)

print(f"Saved /tmp/existing_words_with_p7.json with {len(all_words_after_p7)} words.")
