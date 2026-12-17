import json
import os
import sys

with open('/tmp/existing_words_with_p5.json') as f:
    existing = set(w.lower() for w in json.load(f))

sys.path.insert(0, 'scripts')
from data_p6_a import data_p6_a
from build_p6_b_list import candidates as p6_b_extra
from data_p6_final import p6_final_items
from data_p6_g import p6_g_items
from test_p5_writer import write_ts_file
from test_generator_helper import make_entry

p6_filler_8 = [
    make_entry("Granary", "noun", "B2", "/ˈɡræn.ɚ.i/", "lumbung gudang biji-bijian",
               "Gedung gudang khusus untuk menyimpan stok cadangan panen padi atau gandum.",
               "A storehouse for threshed grain or animal feed.",
               ["Silo", "Barn", "Storehouse"], ["Silo", "Storehouse", "Elevator", "Barn"], ["Field", "Plow"],
               "Farmers loaded sacks of harvested golden wheat into the dry municipal granary.",
               "Ancient empires built stone granaries along river trade routes to protect against seasonal famine."),

    make_entry("Granite", "noun", "B1", "/ˈɡræn.ɪt/", "batu granit keras kokoh",
               "Batuan beku vulkanik yang sangat keras, bertekstur butiran kasar, dan tahan lama.",
               "A very hard, granular, crystalline igneous rock consisting mainly of quartz.",
               ["Rock", "Stone", "Bedrock"], ["Igneous rock", "Bedrock", "Quartz stone"], ["Sand", "Clay", "Chalk"],
               "The civic library steps were carved from polished speckled grey granite.",
               "Granite kitchen countertops are prized by homeowners for their heat and scratch resistance."),

    make_entry("Graphic", "adjective", "B2", "/ˈɡræf.ɪk/", "gamblang jelas terperinci",
               "Memberikan gambaran visual yang sangat jelas, hidup, dan gamblang sampai detail terkecil.",
               "Giving a vivid and realistically detailed picture in speech or writing.",
               ["Vivid", "Detailed", "Explicit"], ["Vivid", "Picturesque", "Explicit", "Lively", "Realistic"], ["Vague", "Obscure", "Fuzzy"],
               "The news correspondent delivered a graphic description of the flood devastation.",
               "Medical textbooks contain high-resolution graphic diagrams illustrating human neural anatomy."),

    make_entry("Grasp", "verb", "B1", "/ɡræsp/", "menggenggam erat / memahami konsep",
               "Memegang sesuatu dengan erat dalam genggaman tangan; memahami konsep pikiran yang rumit.",
               "To seize and hold firmly; comprehend fully in mind.",
               ["Clutch", "Grip", "Comprehend"], ["Clutch", "Grip", "Hold", "Comprehend", "Fathom"], ["Release", "Drop", "Misunderstand"],
               "She grasped the child's hand tightly while crossing the crowded intersection.",
               "It took months of studying for the students to grasp the principles of quantum mechanics."),

    make_entry("Grateful", "adjective", "A2", "/ˈɡreɪt.fəl/", "bersyukur berterima kasih",
               "Merasa berterima kasih dan menghargai kebaikan atau pertolongan yang telah diterima.",
               "Feeling or showing an appreciation of kindness; thankful.",
               ["Thankful", "Appreciative", "Obliged"], ["Thankful", "Appreciative", "Indebted", "Obliged"], ["Ungrateful", "Unappreciative"],
               "We are deeply grateful to our neighbors who brought hot meals while we were sick.",
               "The rescued mountaineer shed tears of grateful relief when the emergency helicopter arrived."),

    make_entry("Gravity", "noun", "B1", "/ˈɡræv.ə.t̬i/", "gravitasi bumi / keseriusan genting",
               "Gaya tarik bumi terhadap benda-benda bermassa; keseriusan dan gawatnya suatu masalah.",
               "The force that attracts a body toward the center of the earth; extreme importance.",
               ["Attraction", "Weight", "Seriousness"], ["Gravitation", "Solemnity", "Severity", "Seriousness"], ["Levity", "Frivolity", "Weightlessness"],
               "Isaac Newton formulated mathematical laws explaining how planetary gravity operates.",
               "The prime minister addressed the nation with somber gravity regarding the financial crisis."),

    make_entry("Gregarious", "adjective", "C1", "/ɡrɪˈɡer.i.əs/", "suka bergaul ramah sosial",
               "Suka bergaul dengan orang lain, ramah, periang, dan menikmati berada di tengah kerumunan.",
               "Fond of company; sociable; living in flocks or colonies.",
               ["Sociable", "Outgoing", "Companionable"], ["Sociable", "Outgoing", "Extroverted", "Convivial", "Social"], ["Solitary", "Antisocial", "Introverted"],
               "She is an exceptionally gregarious hostess who loves throwing lively dinner parties.",
               "Dolphins are gregarious marine mammals that travel and hunt together in structured pods."),

    make_entry("Grievance", "noun", "B2", "/ˈɡriː.vəns/", "keluhan pengaduan ketidakadilan",
               "Perasaan tidak puas atau pengaduan resmi atas perlakuan yang dirasakan tidak adil.",
               "A real or imagined wrong or other cause for complaint or protest.",
               ["Complaint", "Injustice", "Objection"], ["Complaint", "Injustice", "Objection", "Resentment", "Gripe"], ["Satisfaction", "Praise", "Gratitude"],
               "Union representatives filed a formal grievance regarding hazardous factory heat conditions.",
               "A dedicated human resources ombudsman listens impartially to employee workplace grievances.")
]

combined = []
seen = set()

sources = [data_p6_a, p6_b_extra, p6_final_items, p6_g_items, p6_filler_8]

for src in sources:
    for item in src:
        w = item[0]
        lw = w.lower()
        if lw not in existing and lw not in seen:
            seen.add(lw)
            combined.append(item)

print(f"Total deduplicated candidate items for Part 6: {len(combined)}")

# Slice to exactly 250
final_p6 = combined[:250]
print(f"Final Part 6 items to write: {len(final_p6)}")

# Write to src/data/oxfordPart6.ts
write_ts_file("src/data/oxfordPart6.ts", "oxfordPart6", final_p6)

# Save updated words
all_words_after_p6 = list(existing) + [it[0] for it in final_p6]
with open('/tmp/existing_words_with_p6.json', 'w') as f:
    json.dump(all_words_after_p6, f)

print(f"Saved /tmp/existing_words_with_p6.json with {len(all_words_after_p6)} words.")
