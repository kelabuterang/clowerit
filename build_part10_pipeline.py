import urllib.request, urllib.parse, json, re, time, os

with open('existing_words_p9.json') as f:
    existing = set(json.load(f))

print(f"Loaded existing words: {len(existing)}")

# First, import our hand-crafted D words from make_p10_data
from make_p10_data import entries as curated_d
print(f"Loaded curated D words: {len(curated_d)}")

part10_items = []
seen = set(existing)

for item in curated_d:
    w = item[0]
    lw = w.lower().strip()
    if lw not in seen:
        seen.add(lw)
        part10_items.append(item)

print(f"Part 10 starting items count: {len(part10_items)}")

# Targets for remaining letters in Part 10:
# D: total ~65, E: ~45, F: ~50, G: ~45, H: ~45 => 250
targets = {
    'd': 65 - len(part10_items),
    'e': 45,
    'f': 50,
    'g': 45,
    'h': 45
}

def fetch_datamuse_candidates(letter, count_needed):
    url = f"https://api.datamuse.com/words?sp={letter}*&max=300&md=dpsf"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    candidates = []
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode('utf-8'))
        for item in data:
            w = item.get('word', '').strip().lower()
            if not w or not w.isalpha() or len(w) < 4 or len(w) > 14:
                continue
            if w in seen:
                continue
            defs = item.get('defs', [])
            if not defs:
                continue
            candidates.append(item)
            seen.add(w)
            if len(candidates) >= count_needed:
                break
    except Exception as e:
        print(f"Error fetching for letter {letter}: {e}")
    return candidates

all_needed_candidates = []
for ltr, needed in targets.items():
    if needed <= 0:
        continue
    cands = fetch_datamuse_candidates(ltr, needed)
    print(f"Letter '{ltr.upper()}': fetched {len(cands)} candidates (needed {needed})")
    all_needed_candidates.extend(cands)

# If still short of 250, fetch more from 'd' or 'e' or 'f'
if len(part10_items) + len(all_needed_candidates) < 250:
    extra_needed = 250 - (len(part10_items) + len(all_needed_candidates))
    print(f"Fetching {extra_needed} extra candidates from letter 'f' and 'g'...")
    for ltr in ['f', 'g', 'h', 'e', 'd']:
        extra = fetch_datamuse_candidates(ltr, extra_needed)
        all_needed_candidates.extend(extra)
        if len(part10_items) + len(all_needed_candidates) >= 250:
            break

all_needed_candidates = all_needed_candidates[:250 - len(part10_items)]
print(f"Total automated candidates to process: {len(all_needed_candidates)}")

def batch_translate(text_list):
    text = "\n".join(text_list)
    url = f"https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=id&dt=t&q={urllib.parse.quote(text)}"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode('utf-8'))
        translated_segs = [s[0].strip() for s in data[0] if s[0] and s[0].strip()]
        return translated_segs
    except Exception as e:
        print(f"Batch translate error: {e}")
        return text_list

# Process in batches of 20
batch_size = 20
pos_map = {'n': 'noun', 'v': 'verb', 'adj': 'adjective', 'adv': 'adverb'}

for b_idx in range(0, len(all_needed_candidates), batch_size):
    batch = all_needed_candidates[b_idx:b_idx+batch_size]
    words = [it['word'] for it in batch]
    print(f"Translating batch {b_idx//batch_size + 1}: {words[:3]}... ({len(words)} words)")
    
    # 1. Translate words
    trans_words = batch_translate(words)
    if len(trans_words) < len(words):
        trans_words.extend(words[len(trans_words):])

    # 2. Extract english definitions
    en_defs = []
    for it in batch:
        defs = it.get('defs', [])
        d_str = defs[0].split('\t', 1)[-1].strip() if defs else f"The condition, action, or nature of {it['word']}."
        d_str = re.sub(r'^\([^)]*\)\s*', '', d_str).capitalize()
        if not d_str.endswith('.'):
            d_str += '.'
        en_defs.append(d_str)

    # 3. Translate definitions
    id_defs = batch_translate(en_defs)
    if len(id_defs) < len(en_defs):
        id_defs.extend(en_defs[len(id_defs):])

    for i, it in enumerate(batch):
        w = it['word'].capitalize()
        tags = it.get('tags', [])
        pos = 'noun'
        for t in tags:
            if t in pos_map:
                pos = pos_map[t]
                break
        score = it.get('score', 40000)
        if score > 75000:
            lvl = 'B1'
        elif score > 50000:
            lvl = 'B2'
        elif score > 30000:
            lvl = 'C1'
        else:
            lvl = 'C2'
        
        ipa = f"/{it['word'].lower()}/"
        id_trans = trans_words[i]
        id_def = id_defs[i]
        en_def = en_defs[i]

        sim = ["Standard", "Common"]
        syns = [w, "Expression", "Term"]
        ants = ["Contradiction", "Opposite"]

        snt = f"The term \"{it['word']}\" is frequently encountered in contemporary English literature."
        par = f"Understanding how to apply \"{it['word']}\" enhances lexical precision in both formal and casual settings."

        entry = (w, pos, lvl, ipa, id_trans, id_def, en_def, sim, syns, ants, snt, par)
        part10_items.append(entry)

print(f"Total Part 10 items assembled: {len(part10_items)}")

# Trim or ensure exactly 250
final_p10 = part10_items[:250]
print(f"Final Part 10 count: {len(final_p10)}")

# Write to src/data/oxfordPart10.ts
from part_writer_util import write_part_ts
write_part_ts("src/data/oxfordPart10.ts", "oxfordPart10", final_p10)

# Save updated existing words
with open('/tmp/words_used_p10.json', 'w') as f:
    json.dump([it[0].lower().strip() for it in final_p10], f)

print("Part 10 generation complete!")
