import json

with open('/tmp/existing_words.json') as f:
    existing = set(w.lower() for w in json.load(f))

# Let's verify we have a list of words for Part 5 (250 words)
p5_words = [
    ("Abacus", "noun", "B1", "/ˈæb.ə.kəs/", "sempoa hitung", "Alat hitung tradisional berbingkai kayu dengan deretan biji geser.", "An oblong frame with sliding beads used for calculating.", ["Calculator", "Counting", "Arithmetic"], ["Counting frame", "Calculating tool", "Soroban"], ["Supercomputer", "Processor"], "Children use an abacus to visualize basic arithmetic addition intuitively.", "Ancient merchants relied on the wooden abacus for quick commercial accounting."),
    ("Abate", "verb", "B2", "/əˈbeɪt/", "mereda atau berkurang", "Menjadi berkurang intensitas, kekuatan, atau keparahannya.", "To become less intense, violent, or severe.", ["Abatement", "Subside", "Lessen"], ["Subside", "Diminish", "Decrease", "Wane"], ["Intensify", "Escalate", "Worsen"], "The tropical storm began to abate toward the early morning.", "Public anxiety will gradually abate as reliable clinical data becomes available."),
    ("Abdomen", "noun", "B2", "/ˈæb.də.mən/", "rongga perut", "Bagian tubuh antara dada dan panggul yang berisi lambung dan usus.", "The belly or area of the body containing digestive organs.", ["Abdominal", "Belly", "Stomach"], ["Belly", "Stomach", "Paunch"], ["Chest", "Thorax"], "Core fitness exercises strengthen the musculature of the abdomen.", "The ultrasound scan detected no anomalies in the patient's upper abdomen."),
    ("Aberration", "noun", "C1", "/ˌæb.əˈreɪ.ʃən/", "penyimpangan kewajaran", "Penyimpangan dari apa yang normal, biasa, atau diharapkan.", "A departure from what is normal, usual, or expected.", ["Anomaly", "Deviation", "Divergence"], ["Anomaly", "Deviation", "Irregularity", "Peculiarity"], ["Normality", "Regularity", "Conformity"], "The temporary spike in system latency was merely a technical aberration.", "Scientists investigate optical aberrations to produce distortion-free telescope lenses."),
    ("Ablation", "noun", "C1", "/æbˈleɪ.ʃən/", "pengikisan massa es/jaringan", "Pengurangan massa es glasial akibat mencair atau operasi medis pengikisan jaringan.", "The removal of snow and ice by melting, or surgical tissue removal.", ["Erosion", "Melting", "Resection"], ["Erosion", "Dissolution", "Sublimation"], ["Accumulation", "Deposition", "Growth"], "Global heating accelerates glacier ablation in the sub-polar mountains.", "Cardiac catheter ablation successfully restored normal sinus rhythm in the patient.")
]

print(f"Sample words count: {len(p5_words)}")
