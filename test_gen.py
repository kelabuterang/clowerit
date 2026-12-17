import json

with open('/tmp/existing_words.json') as f:
    existing = set(w.lower() for w in json.load(f))

# Helper to verify clean word addition
def verify_word(w, used):
    w_low = w.lower()
    if w_low in existing:
        return False, f"in existing ({w})"
    if w_low in used:
        return False, f"already used ({w})"
    return True, "ok"

used = set()
print("Verification helper ready.")
