import json
import sys
sys.path.insert(0, 'scripts')
from test_generator_helper import make_entry
from test_p5_writer import write_ts_file

extra_17 = [
    make_entry("Yearling", "noun", "B2", "/ˈjɪr.lɪŋ/", "hewan setahun anak ternak",
               "Hewan ternak (seperti kuda atau domba) yang telah berusia antara satu hingga dua tahun.",
               "An animal, especially a sheep, calf, or foal, that is a year old or in its second year.",
               ["Colt", "Calf", "Juvenile animal"], ["Colt", "Foal", "Juvenile", "Calf"], ["Adult animal"],
               "The rancher prepared the yearling colt for basic halter training in the corral.",
               "Yearling sheep graze on lush upland spring pastures alongside their mothers."),

    make_entry("Yule", "noun", "B2", "/juːl/", "natal pesta musim dingin yule",
               "Musim perayaan hari Natal atau perayaan titik balik matahari musim dingin tradisional.",
               "Christmas, or the period celebrating the winter solstice.",
               ["Christmas", "Yuletide", "Winterfest"], ["Yuletide", "Noel", "Christmas", "Winter solstice"], ["Midsummer"],
               "Families gathered around the blazing hearth to sing traditional carols and celebrate Yule.",
               "A fragrant pine Yule log was brought into the dining hall according to ancient custom."),

    make_entry("Yesteryear", "noun", "C1", "/ˈjes.tɚ.jɪr/", "masa lalu zaman dahulu kala",
               "Masa lampau atau tahun-tahun sebelumnya yang dikenang dengan rasa nostalgia mendalam.",
               "Last year or the past, typically regarded with nostalgia.",
               ["The past", "Former times", "Bygone days"], ["Past", "Antiquity", "Bygone era", "History"], ["Future", "Present", "Tomorrow"],
               "Vintage black-and-white photographs evoked the elegant fashions of yesteryear.",
               "Old steam locomotives recall the romantic railway travel of yesteryear."),

    make_entry("Zealotry", "noun", "C2", "/ˈzel.ə.tri/", "sikap fanatik ekstremisme buta",
               "Semangat fanatisme yang berlebihan dan tidak kenal kompromi dalam membela ideologi.",
               "Fanatical and uncompromising pursuit of religious, political, or other ideals.",
               ["Fanaticism", "Extremism", "Dogmatism"], ["Fanaticism", "Extremism", "Intolerance", "Bigotry", "Militancy"], ["Tolerance", "Moderation", "Openness"],
               "Political zealotry prevented any bipartisan compromise on the annual budget.",
               "Historians warned that ideological zealotry often blinds leaders to practical reality."),

    make_entry("Zestful", "adjective", "B2", "/ˈzest.fəl/", "penuh semangat antusias riang",
               "Menunjukkan antusiasme, semangat hidup, dan energi positif yang menyenangkan.",
               "Characterized by great enthusiasm and energy; spirited.",
               ["Enthusiastic", "Spirited", "Vibrant"], ["Spirited", "Lively", "Vibrant", "Exuberant", "Ebullient"], ["Apathetic", "Lethargic", "Lifeless"],
               "She gave a zestful performance that energized the entire theatre audience.",
               "His zestful approach to hiking made even the steepest trails feel exciting."),

    make_entry("Zirconium", "noun", "B2", "/zɝːˈkoʊ.ni.əm/", "zirkonium logam tahan karat",
               "Unsur logam transisi berwarna abu-abu perak yang sangat tahan terhadap korosi kimiawi.",
               "A lustrous grey-white strong transition metal that resembles hafnium and titanium.",
               ["Metal element", "Alloy element", "Mineral"], ["Lustrous metal", "Alloy constituent", "Refractory metal"], ["Non-metal"],
               "Zirconium alloys are widely used to clad radioactive fuel rods in nuclear reactors.",
               "Synthetic cubic zirconia jewelry simulates the brilliant optical refraction of real diamond."),

    make_entry("Zodiacal", "adjective", "B2", "/zoʊˈdaɪ.ə.kəl/", "berkenaan zodiak rasi bintang",
               "Berkaitan dengan zodiak atau jalur lintasan dua belas rasi bintang di langit malam.",
               "Relating to the zodiac or astronomical constellations along the ecliptic.",
               ["Astrological", "Constellation-related", "Celestial"], ["Constellational", "Astronomical", "Celestial"], ["Terrestrial"],
               "Under clear desert skies, observers photographed faint triangular zodiacal light at twilight.",
               "Ancient Babylonian stone tablets recorded detailed zodiacal observations of planetary paths."),

    make_entry("Wavelength", "noun", "B2", "/ˈweɪv.leŋθ/", "panjang gelombang frekuensi sama",
               "Jarak antara dua puncak gelombang; atau kesamaan pola pikir dalam berkomunikasi akrab.",
               "The distance between successive crests of a wave; a person's mindset.",
               ["Frequency", "Wave cycle", "Wavelength"], ["Frequency", "Harmonic", "Vibration", "Spectrum"], ["Particle"],
               "Blue light has a shorter wavelength and higher energy than red light in the visible spectrum.",
               "The two research colleagues immediately got along because they were on the same intellectual wavelength."),

    make_entry("Wayfarer", "noun", "C1", "/ˈweɪˌfer.ɚ/", "musafir pengembara pejalan kaki",
               "Seorang pengelana atau pejalan kaki yang menempuh perjalanan jauh dari satu tempat ke tempat lain.",
               "A person who travels on foot; wanderer.",
               ["Traveler", "Wanderer", "Pilgrim"], ["Pilgrim", "Wanderer", "Pedestrian", "Nomad", "Itinerant"], ["Dweller", "Inhabitant", "Local"],
               "The roadside tavern offered warm porridge and bed straw to weary highland wayfarers.",
               "A lonely wayfarer crossed the desert dunes guided only by the North Star."),

    make_entry("Weathered", "adjective", "B2", "/ˈweð.ɚd/", "lapuk teruji cuaca tahan banting",
               "Berubah warna atau aus karena terpapar angin dan hujan; atau wajah yang tampak matang teruji zaman.",
               "Worn by long exposure to the atmosphere; experienced and resilient.",
               ["Aged", "Eroded", "Seasoned"], ["Seasoned", "Eroded", "Battered", "Gnarled", "Hardened"], ["Fresh", "Unexposed", "Pristine"],
               "The weathered barn siding had turned a silver-gray hue after seventy harsh winters.",
               "The old sea captain had a weathered face etched with deep laugh lines from the salt winds."),

    make_entry("Weightless", "adjective", "B2", "/ˈweɪt.ləs/", "tanpa bobot melayang di udara",
               "Tidak memiliki berat yang terukur; berada dalam kondisi melayang bebas dari gravitasi.",
               "Having no weight; not experiencing the effects of gravity.",
               ["Unweighted", "Floating", "Zero-gravity"], ["Buoyant", "Floating", "Light", "Ethereal"], ["Heavy", "Ponderous", "Massive"],
               "Astronauts inside the International Space Station enjoy the thrill of drifting weightless.",
               "The dancer's leaps were so effortless that she appeared virtually weightless across the stage."),

    make_entry("Wellspring", "noun", "C1", "/ˈwel.sprɪŋ/", "sumber mata air sumber melimpah",
               "Sumber mata air murni; atau sumber inspirasi dan kearifan yang tak pernah kering.",
               "An original and bountiful source of something.",
               ["Source", "Fountainhead", "Origin"], ["Fountainhead", "Origin", "Cradle", "Reservoir", "Spring"], ["Outflow", "Drain", "Sink"],
               "Her childhood bedtime fairy stories became a lifetime wellspring of creative inspiration for her novels.",
               "Ancient Greek philosophy is regarded as a primary wellspring of Western democratic thought."),

    make_entry("Westbound", "adjective", "B1", "/ˈwest.baʊnd/", "menuju ke arah barat",
               "Bergerak, bepergian, atau mengarah menuju ke arah mata angin barat.",
               "Traveling or leading toward the west.",
               ["Westward", "Going west", "Westerly"], ["Westward", "Westerly", "Heading west"], ["Eastbound"],
               "Traffic along the westbound lane of the interstate highway was backed up for miles.",
               "The legendary historic pioneer trails guided westbound settlers toward the Pacific coast."),

    make_entry("Workforce", "noun", "B2", "/ˈwɝːk.fɔːrs/", "tenaga kerja angkatan kerja pegawai",
               "Seluruh jumlah orang yang bekerja atau siap bekerja dalam suatu perusahaan atau negara.",
               "The people engaged in or available for work, either in a country or company.",
               ["Personnel", "Staff", "Employees"], ["Staff", "Employees", "Manpower", "Personnel", "Labor force"], ["Management", "Executives"],
               "The tech manufacturer announced plans to train its entire workforce in artificial intelligence tools.",
               "Women now comprise more than half of the national professional workforce in education and medicine."),

    make_entry("Worshipful", "adjective", "C2", "/ˈwɝː.ʃɪp.fəl/", "penuh takzim terhormat",
               "Merasa atau menunjukkan rasa hormat dan pemujaan yang mendalam; gelar resmi walikota di Inggris.",
               "Feeling or showing reverence and adoration; honorable as a formal title.",
               ["Reverent", "Devout", "Adoring"], ["Reverent", "Adoring", "Venerating", "Devout", "Humble"], ["Disrespectful", "Irreverent", "Scornful"],
               "The pilgrim bowed with worshipful silence before the ancient monastery altar relic.",
               "In British civic traditions, the mayor is formally addressed as The Worshipful the Mayor."),

    make_entry("Yarn", "noun", "B1", "/jɑːrn/", "benang pintal / dongeng cerita pelaut",
               "Benang yang dipintal untuk menenun atau merajut; atau kisah dongeng petualangan yang dibesar-besarkan.",
               "Spun thread used for knitting, weaving, or sewing; a long or rambling story.",
               ["Thread", "Fiber", "Tale"], ["Thread", "Fiber", "Skein", "Tale", "Anecdote"], ["Fact"],
               "Grandmother bought skeins of soft merino wool yarn to knit warm winter mittens for the children.",
               "The seasoned sailor spun an entertaining yarn about encountering a giant squid in the Pacific."),

    make_entry("Yeast", "noun", "B1", "/jiːst/", "ragi pengembang fermentasi kue",
               "Mikroorganisme bersel tunggal yang digunakan untuk fermentasi bir dan mengembangkan adonan roti.",
               "A microscopic fungus consisting of single oval cells that reproduce by budding, used in baking and brewing.",
               ["Leaven", "Ferment", "Barm"], ["Leaven", "Fermenting agent", "Barm", "Enzyme"], ["Inhibitor"],
               "Warm milk and a teaspoon of active dry yeast made the sourdough bread dough rise doubled in size.",
               "Breweries rely on specialized strains of lager yeast to ferment malted barley sugars into beer.")
]

# Load current p8 items
import re
with open("src/data/oxfordPart8.ts") as f:
    text = f.read()

# Instead of parsing, let's just reassemble part 8 with the extra 17 items
from data_p8_batch1 import deduped_p8_b1
from build_p8_complete import st_items
from data_p8_tz import p8_tz_items

with open('/tmp/existing_words_with_p7.json') as f:
    existing = set(w.lower() for w in json.load(f))

combined = []
seen = set()

sources = [deduped_p8_b1, st_items, p8_tz_items, extra_17]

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

write_ts_file("src/data/oxfordPart8.ts", "oxfordPart8", final_p8)
print("Successfully wrote oxfordPart8.ts with 250 items!")
