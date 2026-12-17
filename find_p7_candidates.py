import json

with open('/tmp/existing_words_with_p7.json') as f:
    existing = set(w.lower() for w in json.load(f))

candidates = [
    # H
    "Harrowing", "Hasten", "Headstrong", "Hearthstone", "Hearty", "Hedgerow", "Heedless", "Heirloom", "Helmsman", "Hemisphere",
    # I
    "Iconography", "Idolize", "Ignite", "Illiterate", "Illuminate", "Illusionist", "Illustrate", "Imbibe", "Imitate", "Immersion",
    "Immigrant", "Immunize", "Impactful", "Impair", "Impart", "Impassive", "Impatient", "Impeccable", "Impenetrable", "Imperious",
    "Impervious", "Impetuosity", "Implore", "Imponderable", "Impostor", "Impoverish", "Imprecise", "Impressionable", "Improvise",
    # J
    "Jackpot", "Jagged", "Jamboree", "Janitor", "Jarring", "Jeopardy", "Jester", "Jettison", "Jigsaw", "Jubilee",
    # K
    "Kaleidoscopic", "Keepstake", "Kettle", "Keynote", "Kilowatt", "Kinfolk", "Kindred", "Kinesiology", "Kiosk", "Kneel",
    # L
    "Laborious", "Labyrinthine", "Lace", "Laggard", "Lair", "Lamppost", "Landmark", "Landscape", "Landslide", "Lane",
    # M
    "Maelstrom", "Magnanimity", "Magnification", "Majestic", "Malcontent", "Malleability", "Mandatory", "Manifestation", "Manifold"
]

fresh = []
for c in candidates:
    if c.lower() not in existing:
        fresh.append(c)
        existing.add(c.lower())

print(f"Fresh found: {len(fresh)}")
print("Sample fresh:", fresh[:34])
