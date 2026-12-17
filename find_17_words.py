import re
import glob

all_words = set()
for f in sorted(glob.glob("src/data/oxfordPart*.ts")):
    with open(f) as fp:
        words = re.findall(r'word:\s*"([^"]+)"', fp.read())
        for w in words:
            all_words.add(w.lower())

candidates = [
    "Yearling", "Yule", "Yesteryear", "Zealotry", "Zestful", "Zirconium", "Zodiacal",
    "Wavelength", "Wayfarer", "Weathered", "Weightless", "Wellspring", "Westbound", "Workforce", "Worshipful",
    "Yarn", "Yeast", "Yelp", "Yieldable", "Yokel", "Youngster", "Zen", "Zeppelin", "Zigzag", "Zinc", "Zest"
]

fresh = [c for c in candidates if c.lower() not in all_words]
print(f"Fresh count: {len(fresh)}")
print("Selected 17:", fresh[:17])
