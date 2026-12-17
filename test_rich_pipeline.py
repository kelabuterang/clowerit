import urllib.request, urllib.parse, json, re, time

ipa_map = {}
with open('/tmp/en_US_ipa.txt') as f:
    for line in f:
        p = line.strip().split('\t')
        if len(p) >= 2:
            ipa_map[p[0].lower()] = p[1].split(',')[0].strip()

def gtx_translate(text):
    try:
        url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=id&dt=t&q=' + urllib.parse.quote(text)
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=5) as r:
            res = json.loads(r.read().decode('utf-8'))
            return ''.join([p[0] for p in res[0] if p[0]])
    except Exception as e:
        return text

def get_syns_ants(w):
    syns, ants = [], []
    try:
        u = 'https://api.datamuse.com/words?rel_syn=' + urllib.parse.quote(w)
        req = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=4) as r:
            syns = [item['word'].title() for item in json.loads(r.read().decode('utf-8'))[:5] if ' ' not in item['word']]
    except:
        pass
    try:
        u = 'https://api.datamuse.com/words?rel_ant=' + urllib.parse.quote(w)
        req = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=4) as r:
            ants = [item['word'].title() for item in json.loads(r.read().decode('utf-8'))[:4] if ' ' not in item['word']]
    except:
        pass
    return syns, ants

test_words = [
    ("Deliberate", "adjective", "B2", "Done consciously and intentionally after careful thought.", "The committee made a deliberate decision to postpone the product launch.", "After several days of intense debate, the jury reached a deliberate verdict based on the forensic evidence."),
    ("Efficiency", "noun", "B2", "The ability to achieve maximum productivity with minimum wasted effort or expense.", "Solar panels have continually improved their energy conversion efficiency over the past decade.", "Modern manufacturing enterprises invest heavily in automation to enhance operational efficiency and reduce carbon emissions."),
]

for w, pos, lvl, en_def, sent, para in test_words:
    ipa = ipa_map.get(w.lower(), f"/{w.lower()}/")
    id_trans = gtx_translate(w).lower()
    id_def = gtx_translate(en_def)
    syns, ants = get_syns_ants(w.lower())
    sim = syns[:3] if syns else [w]
    entry = {
        "id": f"dict-{w.lower()}",
        "word": w,
        "partOfSpeech": pos,
        "level": lvl,
        "phonetic": ipa,
        "indonesianTranslation": id_trans,
        "detailedDefinition": {
            "indonesian": id_def,
            "english": en_def
        },
        "similarWords": sim,
        "synonyms": syns,
        "antonyms": ants,
        "sentenceExample": sent,
        "paragraphExample": para
    }
    print(json.dumps(entry, indent=2, ensure_ascii=False))
