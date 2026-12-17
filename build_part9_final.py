import json, re, os

with open('/tmp/all_existing_words_p1_p8.json') as f:
    existing = set(w.lower() for w in json.load(f))

with open('/tmp/initial_365_candidates.json') as f:
    items = json.load(f)

c_items = [it for it in items if it[0].upper().startswith('C')]

# deduplicate
seen = set()
unique_p9 = []
for it in c_items:
    lw = it[0].lower()
    if lw not in existing and lw not in seen:
        seen.add(lw)
        unique_p9.append(it)

print(f"Unique C items from candidates: {len(unique_p9)}")

# Extra C items with high quality
extra_c = [
    ("Careful", "adjective", "A2", "/ˈkeə.fəl/", "hati-hati cermat teliti",
     "Memberikan perhatian penuh agar terhindar dari bahaya, kerugian, atau kesalahan fatal.",
     "Making sure of avoiding potential danger, harm, or mistake; thorough and cautious.",
     ["Care", "Carefully", "Cautious"], ["Cautious", "Attentive", "Prudent", "Meticulous", "Vigilant"], ["Careless", "Reckless", "Rash", "Negligent"],
     "Be careful when pouring hot liquids into glass containers.",
     "The forensic accountant conducted a careful examination of every suspicious bank ledger."),

    ("Clarity", "noun", "B2", "/ˈklær.ə.ti/", "kejelasan kejernihan transparansi",
     "Kualitas mudah dipahami, bebas dari keraguan, atau kejernihan penglihatan dan pemikiran.",
     "The quality of being easily understood, clear to see, or free from ambiguity.",
     ["Clear", "Clarify", "Lucid"], ["Clearness", "Lucidity", "Precision", "Coherence", "Transparency"], ["Confusion", "Obscurity", "Ambiguity", "Vagueness"],
     "She spoke with remarkable clarity and confidence throughout the international symposium.",
     "The new policy guidelines were drafted to provide clarity regarding employee remote work entitlements."),

    ("Cooperate", "verb", "B1", "/kəʊˈɒp.ər.eɪt/", "bekerja sama berkolaborasi",
     "Bekerja bersama orang lain menuju tujuan atau hasil yang saling menguntungkan.",
     "Act jointly; work together towards the same end or common objective.",
     ["Cooperation", "Cooperative", "Collaborate"], ["Collaborate", "Assist", "Participate", "Unite", "Combine"], ["Compete", "Oppose", "Resist", "Obstruct"],
     "Local community groups and municipal officers agreed to cooperate on the river cleanup project.",
     "The two tech companies decided to cooperate closely on developing open-source artificial intelligence safety standards."),

    ("Coherent", "adjective", "B2", "/kəʊˈhɪə.rənt/", "koheren runtut logis bersatu padu",
     "Tersusun secara logis, konsisten, dan mudah dipahami sebagai satu kesatuan utuh.",
     "Logical and consistent; forming a unified whole that is easily comprehensible.",
     ["Coherence", "Cohesion", "Logical"], ["Logical", "Consistent", "Articulate", "Lucid", "Connected"], ["Incoherent", "Disjointed", "Confused", "Muddled"],
     "The thesis presented a coherent argument supported by extensive empirical field data.",
     "Despite the chaotic crisis, the mayor delivered a coherent public announcement that reassured anxious residents."),

    ("Companion", "noun", "B1", "/kəmˈpæn.jən/", "sahabat rekan pendamping",
     "Seseorang atau hewan peliharaan yang menemani atau menghabiskan waktu bersama seseorang.",
     "A person or animal with whom one spends a lot of time or with whom one travels.",
     ["Companionship", "Company", "Friend"], ["Partner", "Associate", "Friend", "Comrade", "Escort"], ["Stranger", "Enemy", "Foe", "Rival"],
     "Her golden retriever proved to be a loyal companion during solitary mountain hikes.",
     "Travelers often discover that the right companion turns an ordinary road trip into an unforgettable adventure."),

    ("Compassion", "noun", "B2", "/kəmˈpæʃ.ən/", "belas kasih kepedulian tulus empati",
     "Simpati dan kepedulian mendalam terhadap penderitaan atau kesusahan orang lain.",
     "Sympathetic pity and concern for the sufferings or misfortunes of others.",
     ["Compassionate", "Empathy", "Sympathy"], ["Sympathy", "Empathy", "Kindness", "Benevolence", "Tenderness"], ["Cruelty", "Indifference", "Callousness", "Coldness"],
     "Hospice nurses treat every terminally ill patient with utmost dignity and compassion.",
     "True leadership requires balancing rigorous organizational discipline with genuine compassion for human well-being."),

    ("Competent", "adjective", "B2", "/ˈkɒm.pɪ.tənt/", "kompeten cakap berdaya saing",
     "Memiliki keterampilan, pengetahuan, atau kualifikasi yang memadai untuk melakukan tugas dengan sukses.",
     "Having the necessary ability, knowledge, or skill to do something successfully.",
     ["Competence", "Compete", "Skilled"], ["Capable", "Adept", "Proficient", "Skilled", "Qualified"], ["Incompetent", "Incapable", "Unskilled", "Clueless"],
     "The company hired a competent legal attorney to review cross-border trade contracts.",
     "After rigorous pilot training, she proved to be a competent aviator in harsh crosswind conditions."),

    ("Complacent", "adjective", "C1", "/kəmˈpleɪ.sənt/", "berpuas diri lalai lengah",
     "Menunjukkan kepuasan diri yang tidak kritis terhadap diri sendiri atau pencapaian sendiri sehingga lengah.",
     "Showing smug or uncritical satisfaction with oneself or one's achievements; overly confident.",
     ["Complacency", "Smug", "Contented"], ["Smug", "Self-satisfied", "Contented", "Careless", "Unconcerned"], ["Vigilant", "Humble", "Discontented", "Ambitious"],
     "Market leaders must never become complacent in the face of rapid disruptive innovations.",
     "Winning the preliminary match made the athletic squad complacent, causing an upset defeat in the finals."),

    ("Composure", "noun", "B2", "/kəmˈpəʊ.ʒər/", "ketenangan ketabahan kendali diri",
     "Keadaan merasa tenang, terkendali, dan tidak gugup meskipun berada di bawah tekanan berat.",
     "The state of being calm and in control of oneself, especially in difficult situations.",
     ["Compose", "Composed", "Calmness"], ["Calmness", "Poise", "Serenity", "Self-control", "Equanimity"], ["Agitation", "Panic", "Anxiety", "Nervousness"],
     "The surgeon maintained total composure during the unexpectedly complex heart procedure.",
     "Despite aggressive media questioning, the spokesperson responded with admirable poise and composure."),

    ("Concise", "adjective", "B2", "/kənˈsaɪs/", "ringkas padat singkat padat",
     "Memberikan banyak informasi secara singkat dan jelas tanpa kata-kata yang tidak perlu.",
     "Giving a lot of information clearly and in a few words; brief and comprehensive.",
     ["Concisely", "Brevity", "Succinct"], ["Succinct", "Brief", "Compact", "Terse", "Pithy"], ["Wordy", "Verbose", "Prolix", "Lengthy"],
     "The executive requested a concise executive summary before the quarterly board meeting.",
     "Writing concise sentences improves readability and ensures that key arguments stand out vividly."),

    ("Condense", "verb", "B2", "/kənˈdens/", "memadatkan mengembunkan meringkas",
     "Membuat sesuatu menjadi lebih padat, ringkas, atau mengubah gas menjadi zat cair.",
     "Make something denser, more concentrated, or convert vapor to liquid.",
     ["Condensation", "Compress", "Shorten"], ["Compress", "Abbreviate", "Concentrate", "Distill", "Contract"], ["Expand", "Dilute", "Lengthen", "Disperse"],
     "Water vapor in the humid air will condense on cold window glass overnight.",
     "The editor asked the journalist to condense the six-page article into a single informative column."),

    ("Conform", "verb", "B2", "/kənˈfɔːm/", "menyesuaikan diri mematuhi aturan standar",
     "Mematuhi aturan, standar, atau hukum yang berlaku, atau berperilaku sesuai harapan kelompok.",
     "Comply with rules, standards, or laws; behave according to socially acceptable conventions.",
     ["Conformity", "Compliance", "Comply"], ["Comply", "Adhere", "Follow", "Adapt", "Yield"], ["Rebel", "Deviate", "Resist", "Flout"],
     "All manufactured toys must strictly conform to international safety regulations.",
     "Creative artists often refuse to conform to traditional stylistic conventions and trends."),

    ("Congenial", "adjective", "C1", "/kənˈdʒiː.ni.əl/", "ramah menyenangkan cocok serasi",
     "Menyenangkan karena selaras dengan selera atau minat seseorang; ramah dan bersahabat.",
     "Pleasant because of a personality, qualities, or interests that are similar to one's own.",
     ["Congeniality", "Friendly", "Pleasant"], ["Pleasant", "Agreeable", "Genial", "Harmonious", "Cordial"], ["Unpleasant", "Hostile", "Disagreeable", "Incompatible"],
     "They found a congenial working environment in the collaborative research laboratory.",
     "The host's congenial manner instantly made nervous foreign delegates feel welcome and relaxed."),

    ("Conscientious", "adjective", "B2", "/ˌkɒn.ʃiˈen.ʃəs/", "bersungguh-sungguh teliti berhati nurani",
     "Berharap melakukan hal yang benar, terutama bekerja dengan sangat teliti dan berhati-hati.",
     "Wishing to do what is right, especially to do one's work or duty thoroughly and well.",
     ["Conscience", "Diligent", "Painstaking"], ["Diligent", "Thorough", "Painstaking", "Scrupulous", "Meticulous"], ["Careless", "Slack", "Irresponsible", "Neglectful"],
     "A conscientious student always reviews lecture notes before attending laboratory sessions.",
     "Her conscientious approach to architectural safety ensured that the high-rise withstood earthquake tremors."),

    ("Conspire", "verb", "B2", "/kənˈspaɪər/", "bersekongkol bersekutu berkomplot",
     "Membuat rencana rahasia bersama untuk melakukan tindakan terlarang, atau peristiwa yang seolah bergabung merugikan.",
     "Make secret plans jointly to commit an unlawful or harmful act; events seemingly acting together.",
     ["Conspiracy", "Conspirator", "Plot"], ["Plot", "Scheme", "Collude", "Intrigue", "Machinate"], ["Aid", "Support", "Dissuade"],
     "Dissident officers attempted to conspire to overthrow the autocratic regional regime.",
     "Adverse weather and mechanical failures seemed to conspire against the expedition's summit push.")
]

for it in extra_c:
    lw = it[0].lower()
    if lw not in existing and lw not in seen:
        seen.add(lw)
        unique_p9.append(it)

print(f"Total unique C items after extra: {len(unique_p9)}")

# Let's slice to exactly 250 items
final_p9 = unique_p9[:250]
print(f"Final Part 9 count: {len(final_p9)}")

# Write to src/data/oxfordPart9.ts
from test_p5_writer import write_ts_file
write_ts_file("src/data/oxfordPart9.ts", "oxfordPart9", final_p9)

# Save used words
used_p9 = set(it[0].lower() for it in final_p9)
with open('/tmp/words_used_p9.json', 'w') as f:
    json.dump(list(used_p9), f)
