import json
import re

with open('/tmp/existing_words.json') as f:
    existing_words = set(w.lower() for w in json.load(f))

used_words = set(existing_words)

# 250 curated distinct items for Part 5 (Academic, Cognitive, Science, Technology)
raw_entries = [
    # A
    ("Accelerate", "verb", "B2", "/əkˈsel.ə.reɪt/", "mempercepat laju reaksi/gerak",
     "Meningkatkan kecepatan pergerakan atau penyelesaian suatu proses.", "To increase speed or progress rapidly.",
     ["Acceleration", "Quicken", "Hasten"], ["Expedite", "Spur", "Quicken"], ["Decelerate", "Delay", "Retard"],
     "Technological innovations accelerate global clean energy transitions.",
     "Researchers work collaboratively to accelerate clinical vaccine development timelines."),

    ("Accumulate", "verb", "B2", "/əˈkjuː.mjə.leɪt/", "mengumpulkan secara bertahap",
     "Mengumpulkan atau menimbun sesuatu dalam jumlah bertahap.", "To gather or amass over time.",
     ["Accumulation", "Gather", "Amass"], ["Collect", "Hoard", "Store"], ["Disperse", "Dissipate", "Scatter"],
     "Dust particles accumulate quickly in unventilated workshops.",
     "Disciplined students accumulate extensive vocabularies by reading academic journals daily."),

    ("Accurate", "adjective", "B1", "/ˈæk.jɚ.ət/", "tepat dan teliti",
     "Sesuai dengan fakta kebenaran tanpa kesalahan sedikit pun.", "Correct, exact, and free from error.",
     ["Accuracy", "Exact", "Precise"], ["Precise", "Flawless", "Correct"], ["Inaccurate", "Faulty", "Erroneous"],
     "The digital sensor gave an accurate measurement of ocean salinity.",
     "Engineers require accurate orbital calculations to pilot deep space satellites safely."),

    ("Acoustic", "adjective", "B2", "/əˈkuː.stɪk/", "akustik / berkaitan dengan bunyi",
     "Berhubungan dengan sifat suara, gema, atau pendengaran.", "Relating to sound or hearing.",
     ["Acoustics", "Audio", "Sonic"], ["Auditory", "Sonic", "Phonic"], ["Silent", "Muted", "Inaudible"],
     "The new concert hall boasts exceptional acoustic insulation.",
     "Biologists deploy submerged acoustic recorders to detect whale vocalizations across oceans."),

    ("Acquire", "verb", "B2", "/əˈkwaɪ.ɚ/", "memperoleh keahlian / hak milik",
     "Mendapatkan sesuatu melalui upaya tekun atau transaksi formal.", "To obtain or develop an ability through effort.",
     ["Acquisition", "Attain", "Obtain"], ["Procure", "Gain", "Secure"], ["Lose", "Relinquish", "Forfeit"],
     "Bilingual children acquire cognitive flexibility naturally during early development.",
     "The university library plans to acquire rare historical cartography manuscripts."),

    ("Adjacent", "adjective", "B2", "/əˈdʒeɪ.sənt/", "bersebelahan langsung",
     "Berada sangat dekat atau berdampingan tanpa penghalang jauh.", "Very near, next to, or touching directly.",
     ["Adjacency", "Neighboring", "Adjoining"], ["Bordering", "Contiguous", "Next-door"], ["Distant", "Remote", "Separate"],
     "The laboratory is adjacent to the main chemistry auditorium.",
     "Architects designed a sunlit courtyard adjacent to the faculty research wing."),

    ("Adjust", "verb", "A2", "/əˈdʒʌst/", "menyesuaikan pengaturan",
     "Mengubah sesuatu sedikit agar lebih selaras atau berfungsi optimal.", "To change slightly to make more suitable.",
     ["Adjustment", "Adapt", "Modify"], ["Regulate", "Alter", "Fine-tune"], ["Derange", "Disarrange", "Upset"],
     "You should adjust your monitor height to prevent neck fatigue.",
     "Astronomers adjust optical focal lengths precisely when observing remote planetary orbits."),

    ("Adolescent", "noun", "B2", "/ˌæd.əˈles.ənt/", "remaja peralihan",
     "Seseorang yang berada dalam fase pertumbuhan dari anak menuju dewasa.", "A young person developing into an adult.",
     ["Adolescence", "Youth", "Teen"], ["Teenager", "Youth", "Minor"], ["Adult", "Senior", "Elder"],
     "The adolescent exhibited a remarkable aptitude for competitive mathematics.",
     "Pediatricians monitor adolescent hormonal development and sleep habits to ensure wellness."),

    ("Adopt", "verb", "B1", "/əˈdɑːpt/", "menerapkan metode baru",
     "Memilih untuk mulai mempraktikkan suatu sistem atau gagasan.", "To accept and start using a new method or policy.",
     ["Adoption", "Embrace", "Implement"], ["Embrace", "Utilize", "Champion"], ["Reject", "Discard", "Repudiate"],
     "Progressive schools adopt inquiry-driven science curricula.",
     "The municipality voted to adopt strict wastewater treatment protocols for factories."),

    ("Advocate", "verb", "B2", "/ˈæd.və.keɪt/", "menganjurkan secara vokal",
     "Menyuarakan pembelaan atau dukungan publik terhadap gagasan.", "To publicly support or recommend an idea.",
     ["Advocacy", "Support", "Champion"], ["Endorse", "Uphold", "Back"], ["Oppose", "Condemn", "Protest"],
     "Nutritionists advocate increasing dietary fiber to safeguard cardiovascular health.",
     "Civic organizations advocate equitable access to clean drinking water in rural townships."),

    ("Aesthetic", "adjective", "C1", "/esˈθet.ɪk/", "estetis artistik",
     "Berkaitan dengan apresiasi keindahan dan keselarasan bentuk seni.", "Relating to beauty or artistic appreciation.",
     ["Aesthetics", "Artistic", "Graceful"], ["Tasteful", "Visual", "Refined"], ["Grotesque", "Unsightly", "Drab"],
     "The modernist pavilion combines structural resilience with refined aesthetic minimalism.",
     "Contemporary industrial designers strive to balance tactile ergonomics with pure aesthetic grace."),

    ("Affection", "noun", "B2", "/əˈfek.ʃən/", "kasih sayang tulus",
     "Perasaan menyukai dan peduli mendalam terhadap orang lain.", "A gentle feeling of fondness or genuine liking.",
     ["Affectionate", "Warmth", "Tenderness"], ["Fondness", "Warmth", "Devotion"], ["Coldness", "Hostility", "Aloofness"],
     "The therapy dog offered unconditional affection to recovering hospital patients.",
     "Psychologists emphasize that secure parental affection instills lifelong emotional confidence."),

    ("Affluent", "adjective", "C1", "/ˈæf.lu.ənt/", "makmur berlimpah harta",
     "Memiliki kemakmuran finansial dan taraf hidup tinggi.", "Having an abundance of wealth and property.",
     ["Affluence", "Wealthy", "Opulent"], ["Prosperous", "Well-off", "Rich"], ["Impoverished", "Destitute", "Needy"],
     "The clinic was established in an affluent neighborhood to test premium health services.",
     "Development economists study how consumption patterns diverge between affluent and marginalized sectors."),

    ("Aggregate", "noun", "C1", "/ˈæɡ.rə.ɡət/", "agregat jumlah gabungan",
     "Kumpulan total yang dibentuk dari penggabungan aneka bagian.", "A whole formed by combining several separate elements.",
     ["Aggregation", "Composite", "Total"], ["Sum", "Cumulative", "Combined"], ["Component", "Individual", "Fragment"],
     "The national GDP report represents an aggregate of regional economic outputs.",
     "Meteorologists analyze aggregate weather data to model decadal rainfall variations."),

    ("Agile", "adjective", "B2", "/ˈædʒ.aɪl/", "lincah dan gesit",
     "Mampu bergerak atau berpikir secara cepat dan adaptif.", "Able to move or think quickly and easily.",
     ["Agility", "Nimble", "Flexible"], ["Supple", "Dexterous", "Lithe"], ["Clumsy", "Sluggish", "Awkward"],
     "The nimble gymnast executed an agile dismount off the high bar.",
     "Software engineering squads adopt agile methodologies to ship iterative product features rapidly."),

    ("Agriculture", "noun", "B1", "/ˈæɡ.rə.kʌl.tʃɚ/", "ilmu pertanian budidaya",
     "Kegiatan pengolahan tanah dan pemuliaan tanaman pangan.", "The practice or science of farming and cultivation.",
     ["Agricultural", "Farming", "Agronomy"], ["Cultivation", "Husbandry", "Farming"], ["Manufacturing", "Urbanization"],
     "Regenerative agriculture replenishes microbial biodiversity in depleted soils.",
     "Drip irrigation systems revolutionize arid agriculture by conserving scarce ground reserves."),

    ("Alienate", "verb", "C1", "/ˈeɪ.li.ə.neɪt/", "mengasingkan perasaan",
     "Menyebabkan orang merasa tersisih atau tidak diterima.", "To make someone feel isolated or estranged.",
     ["Alienation", "Estrange", "Isolate"], ["Isolate", "Distance", "Disconnect"], ["Reconcile", "Unite", "Integrate"],
     "Excessive authoritarian oversight will quickly alienate creative staff members.",
     "Sociologists study how digital echo chambers can alienate individuals from diverse civic dialogues."),

    ("Allege", "verb", "C1", "/əˈledʒ/", "menduga tanpa bukti final",
     "Menyatakan dugaan kesalahan sebelum ada putusan resmi.", "To claim someone has done wrong without final proof.",
     ["Allegation", "Assert", "Claim"], ["Contend", "Maintain", "Accuse"], ["Disprove", "Refute", "Exonerate"],
     "Investigative journalists allege widespread safety violations at the chemical facility.",
     "Regulators launched an independent inquiry after whistleblowers alleged bidding irregularities."),

    ("Allocate", "verb", "B2", "/ˈæl.ə.keɪt/", "mengalokasikan pembagian",
     "Menetapkan pembagian sumber dana untuk kebutuhan khusus.", "To distribute resources for a specific designated purpose.",
     ["Allocation", "Allot", "Assign"], ["Apportion", "Designate", "Earmark"], ["Withhold", "Confiscate", "Deprive"],
     "The university decided to allocate fresh endowment grants to clean energy research.",
     "Disaster response agencies allocate emergency food rations based on geographic vulnerability surveys."),

    ("Allure", "noun", "C1", "/əˈlʊr/", "daya pikat pesona",
     "Daya tarik memikat yang mengundang minat dan kagum.", "The quality of being powerfully attractive or fascinating.",
     ["Alluring", "Charm", "Fascination"], ["Magnetism", "Glamour", "Appeal"], ["Repulsion", "Aversion", "Distaste"],
     "The mystical allure of deep cavern exploration draws seasoned speleologists.",
     "Wise financial mentors caution investors against the seductive allure of speculative cryptocurrency bubbles."),

    ("Altitude", "noun", "B1", "/ˈæl.tə.tuːd/", "ketinggian elevasi",
     "Jarak vertikal suatu titik atau benda dari permukaan laut.", "The height of an object or point above sea level.",
     ["Elevation", "Height", "Stature"], ["Elevation", "Height", "Ceiling"], ["Depth", "Nadir", "Basement"],
     "Mountain climbers took rest days to acclimatize safely to high altitude.",
     "Unmanned weather balloons float at an altitude of thirty kilometers to record atmospheric pressure."),

    ("Altruism", "noun", "C1", "/ˈæl.tru.ɪ.zəm/", "altruisme tanpa pamrih",
     "Sikap mementingkan kebajikan orang lain di atas diri sendiri.", "Selfless concern for the well-being of others.",
     ["Altruistic", "Philanthropy", "Benevolence"], ["Selflessness", "Charity", "Kindness"], ["Selfishness", "Egoism", "Greed"],
     "Blood donation stands as a pure example of daily societal altruism.",
     "Behavioral economists investigate whether human altruism is strengthened by close communal cooperation."),

    ("Ambassador", "noun", "B2", "/æmˈbæs.ə.dɚ/", "duta besar diplomatik",
     "Pejabat tertinggi yang mewakili negaranya di luar negeri.", "An accredited diplomat sent as representative.",
     ["Embassy", "Diplomat", "Envoy"], ["Envoy", "Emissary", "Delegate"], ["Citizen", "Civilian", "Expatriate"],
     "The ambassador delivered a keynote speech honoring mutual cultural ties.",
     "Career ambassadors work behind the scenes to de-escalate maritime border disputes peacefully."),

    ("Ambient", "adjective", "B2", "/ˈæm.bi.ənt/", "melingkupi sekeliling",
     "Berada di atmosfer atau lingkungan yang mengelilingi objek.", "Relating to the immediate surrounding environment.",
     ["Ambiance", "Atmosphere", "Surrounding"], ["Surrounding", "Atmospheric", "Encompassing"], ["Isolated", "Detached", "Narrow"],
     "The library maintains soothing ambient lighting to facilitate prolonged concentration.",
     "Sophisticated IoT thermometers adjust greenhouse ventilation when ambient heat exceeds thirty degrees."),

    ("Ambiguous", "adjective", "B2", "/æmˈbɪɡ.ju.əs/", "bermakna ganda samar",
     "Dapat ditafsirkan lebih dari satu cara sehingga tidak pasti.", "Open to more than one interpretation; unclear.",
     ["Ambiguity", "Unclear", "Vague"], ["Equivocal", "Cryptic", "Obscure"], ["Clear", "Explicit", "Unambiguous"],
     "The committee found the proposed guidelines dangerously ambiguous.",
     "Legal drafters must avoid ambiguous pronouns that might trigger dispute during contractual litigation."),

    ("Amend", "verb", "B2", "/əˈmend/", "mengubah demi perbaikan",
     "Mengubah isi pasal atau naskah agar lebih adil dan tepat.", "To formally alter a law or text to improve it.",
     ["Amendment", "Revise", "Correct"], ["Modify", "Rectify", "Reform"], ["Worsen", "Corrupt", "Damage"],
     "Parliament met to amend the consumer privacy protection act.",
     "The board of directors voted to amend governance bylaws regarding executive term limits."),

    ("Ample", "adjective", "B2", "/ˈæm.pəl/", "cukup banyak melimpah",
     "Lebih dari cukup dalam ukuran, jumlah, atau kapasitas.", "Enough or more than enough in capacity or quantity.",
     ["Ampleness", "Plenty", "Generous"], ["Abundant", "Plentiful", "Copious"], ["Scarce", "Meager", "Insufficient"],
     "The research complex provides ample laboratory space for graduate scholars.",
     "Before embarking on the alpine trek, hikers secured ample provisions and water purification tablets."),

    ("Analogy", "noun", "B2", "/əˈnæl.ə.dʒi/", "analogi padanan perbandingan",
     "Perbandingan antara dua sistem untuk mempermudah pemahaman.", "A comparison showing similarity between two things.",
     ["Analogous", "Comparison", "Metaphor"], ["Parallel", "Likeness", "Resemblance"], ["Contrast", "Discrepancy", "Difference"],
     "The teacher used an electrical circuit analogy to explain water flow in pipes.",
     "A lucid conceptual analogy helps university students grasp abstract quantum mechanics principles intuitively."),

    ("Ancestor", "noun", "B1", "/ˈæn.ses.tɚ/", "leluhur asal mula",
     "Orang terdahulu dalam silsilah keluarga yang melahirkan keturunan.", "A person from whom one is descended.",
     ["Ancestry", "Forefather", "Lineage"], ["Forebear", "Predecessor", "Progenitor"], ["Descendant", "Offspring", "Heir"],
     "Genomic analysis revealed traits shared with an ancient common ancestor.",
     "Anthropologists trace oral folklore passed down across generations by nomadic ancestors."),

    ("Anchor", "noun", "B1", "/ˈæŋ.kɚ/", "jangkar penambat kapal",
     "Besi berat penahan kapal agar tetap stabil di tempatnya.", "A heavy device lowered to hold a vessel steady.",
     ["Anchorage", "Moor", "Secure"], ["Mooring", "Fastening", "Stabilizer"], ["Drift", "Floating", "Liberation"],
     "The ship dropped its heavy iron anchor in the sheltered cove.",
     "Consistent daily study routines serve as an emotional anchor during challenging university exam seasons."),

    ("Anecdote", "noun", "B2", "/ˈæn.ək.doʊt/", "anekdot kisah ringkas",
     "Kisah nyata pendek yang menarik, lucu, atau mengilustrasikan hal penting.", "A short, engaging account of a real incident.",
     ["Anecdotal", "Story", "Tale"], ["Narrative", "Account", "Mini-story"], ["Statistics", "Census", "Archive"],
     "The lecturer shared a witty anecdote from his field work in Kenya.",
     "While historical anecdotes enrich biographies, historians rely primarily on verified archival documentation."),

    ("Anguish", "noun", "C1", "/ˈæŋ.ɡwɪʃ/", "kepedihan jiwa mendalam",
     "Rasa sakit batin atau duka cita yang teramat berat.", "Severe physical or psychological pain and torment.",
     ["Agony", "Torment", "Heartache"], ["Torment", "Grief", "Despair"], ["Joy", "Ecstasy", "Serenity"],
     "The refugees recounted their anguish after fleeing war-torn homelands.",
     "Palliative care counselors provide empathetic support to soften families' existential anguish."),

    ("Animate", "verb", "B2", "/ˈæn.ə.meɪt/", "menghidupkan dinamika",
     "Memberi energi, kegembiraan, atau memvisualisasikan gerak.", "To bring vigor, liveliness, or motion to something.",
     ["Animation", "Invigorate", "Enliven"], ["Enliven", "Energize", "Inspire"], ["Deaden", "Stifle", "Depress"],
     "Passionate intellectual arguments animate the sociology colloquium.",
     "Digital illustrators animate three-dimensional assets to simulate realistic fluid dynamics in films."),

    ("Anonymous", "adjective", "B2", "/əˈnɑː.nə.məs/", "tanpa identitas nama",
     "Tidak mencantumkan atau merahasiakan nama asli sang pembuat.", "Having a name that is unrevealed or unknown.",
     ["Anonymity", "Unnamed", "Faceless"], ["Incognito", "Nameless", "Uncredited"], ["Identified", "Named", "Known"],
     "An anonymous donor pledged two million dollars to build the children's oncology ward.",
     "Academic peer review relies on anonymous reviewer comments to ensure unbiased evaluation of findings."),

    ("Anthem", "noun", "B1", "/ˈæn.θəm/", "lagu kebangsaan pemersatu",
     "Lagu kebanggaan resmi peneguh identitas masyarakat.", "An uplifting song symbolizing a country or institution.",
     ["Hymn", "Song", "Chant"], ["Chant", "Ballad", "Ode"], ["Silence", "Criticism", "Dissonance"],
     "Athletes wept with pride as their national anthem played at the Olympic podium.",
     "The stirring choral anthem was composed to celebrate the centennial of national independence."),

    ("Antibiotic", "noun", "B1", "/ˌæn.t̬i.baɪˈɑː.t̬ɪk/", "antibiotik antibakteri",
     "Zat farmasi pembasmi atau penghambat perkembangan bakteri.", "A therapeutic drug that kills or inhibits bacteria.",
     ["Antibacterial", "Medicine", "Pharmacology"], ["Antimicrobial", "Remedy", "Cure"], ["Virus", "Pathogen", "Microbe"],
     "The physician prescribed an oral antibiotic course for the chest infection.",
     "Medical boards urge strict diagnostic standards to prevent widespread antibiotic resistance among pathogens."),

    ("Anticipate", "verb", "B2", "/ænˈtɪs.ə.peɪt/", "mengantisipasi kemungkinan",
     "Mengetahui atau memprediksi potensi kejadian sebelum terjadi.", "To foresee, expect, and make preparatory arrangements for.",
     ["Anticipation", "Foresee", "Predict"], ["Expect", "Await", "Forecast"], ["Ignore", "Overlook", "Neglect"],
     "City transit managers anticipate heavy weekend football traffic.",
     "Meteorologists use supercomputers to anticipate typhoons and evacuate coastal settlements in advance."),

    ("Antidote", "noun", "B2", "/ˈæn.t̬i.doʊt/", "penawar racun spesifik",
     "Substansi pengurang racun atau penawar masalah rumit.", "A substance counteracting a poison or negative effect.",
     ["Countermeasure", "Remedy", "Cure"], ["Antitoxin", "Neutralizer", "Restorative"], ["Toxin", "Poison", "Venom"],
     "Hospital emergency staff keep snakebite antivenom antidote vials in refrigerated storage.",
     "Spending time in tranquil woodlands provides a wonderful antidote to modern digital exhaustion."),

    ("Antique", "noun", "B1", "/ænˈtiːk/", "benda antik bernilai",
     "Objek bernilai tinggi karena keaslian dan usianya yang tua.", "A collectible object valued for age and craftsmanship.",
     ["Antiquity", "Relic", "Vintage"], ["Heirloom", "Artifact", "Curio"], ["Novelty", "Gadget", "Modernity"],
     "The antique grandfather clock chimes musically every hour.",
     "Antique appraisers authenticated the sixteenth-century walnut chest before putting it up for auction."),

    ("Anxiety", "noun", "B1", "/æŋˈzaɪ.ə.t̬i/", "kecemasan kegelisahan",
     "Kondisi psikologis berupa kegelisahan dan rasa waswas.", "A state of feeling uneasy, worried, or apprehensive.",
     ["Anxious", "Worry", "Nervousness"], ["Apprehension", "Trepidation", "Unease"], ["Calmness", "Serenity", "Tranquility"],
     "Practicing mindfulness reduces acute anxiety before high-stakes exams.",
     "Clinical researchers assess how cognitive reframing reduces chronic generalized anxiety disorder symptoms."),

    ("Apex", "noun", "C1", "/ˈeɪ.peks/", "puncak keemasan",
     "Puncak tertinggi pencapaian prestasi atau bentuk fisik.", "The highest culmination or uppermost physical point.",
     ["Peak", "Pinnacle", "Summit"], ["Zenith", "Culmination", "Climax"], ["Bottom", "Nadir", "Base"],
     "The majestic falcon nested upon the rocky apex of the ridge.",
     "Earning the international architect prize marked the supreme apex of her pioneering studio practice."),

    ("Apparatus", "noun", "B2", "/ˌæp.əˈræt̬.əs/", "aparatus peralatan uji",
     "Perangkat mesin atau alat bantu eksperimen terpadu.", "Equipment designed for a specific scientific or technical task.",
     ["Equipment", "Instrument", "Device"], ["Mechanism", "Rig", "Gear"], ["Impediment", "Obstacle", "Barrier"],
     "Laboratory assistants assembled the glass titration apparatus.",
     "Deep-sea divers utilize specialized rebreather apparatus to explore abyssal marine trenches safely."),

    ("Apparel", "noun", "B2", "/əˈpær.əl/", "busana pakaian khusus",
     "Pakaian atau perlengkapan sandang rancangan tertentu.", "Clothing, attire, or garments worn for specific contexts.",
     ["Attire", "Clothing", "Garment"], ["Outfit", "Wardrobe", "Wear"], ["Nudity", "Bareness", "Exposure"],
     "Athletic apparel brands prioritize moisture-wicking and recyclable fabrics.",
     "The designer unveiled a capsule collection of winter apparel tailored from organic highland wool."),

    ("Appease", "verb", "C1", "/əˈpiːz/", "meredakan amarah",
     "Menuruti sebagian keinginan pihak penuntut agar suasana tenang.", "To pacify by acceding to grievances or demands.",
     ["Appeasement", "Pacify", "Placate"], ["Conciliate", "Mollify", "Assuage"], ["Provoke", "Enrage", "Antagonize"],
     "Management introduced flexible remote days to appease discontented software engineers.",
     "History demonstrates that attempting to appease aggressive military dictators rarely yields lasting peace."),

    ("Applaud", "verb", "B1", "/əˈplɑːd/", "bertepuk tangan memuji",
     "Menyatakan persetujuan atau kekaguman melalui tepukan tangan.", "To express approval or appreciation by clapping hands.",
     ["Applause", "Praise", "Cheer"], ["Acclaim", "Commend", "Salute"], ["Boo", "Heckle", "Hiss"],
     "The enthusiastic spectators stood to applaud the symphony's thrilling finale.",
     "Health advocates applaud new civic bans against synthetic trans fats in restaurant kitchens."),

    ("Applicant", "noun", "B1", "/ˈæp.lə.kənt/", "pelamar berkas pendaftar",
     "Individu yang mendaftar secara tertulis untuk suatu posisi.", "A candidate submitting a formal request for admission or work.",
     ["Candidate", "Application", "Seeker"], ["Contender", "Aspirant", "Petitioner"], ["Employer", "Recruiter", "Interviewer"],
     "Each qualified applicant attended a panel interview with university deans.",
     "More than three thousand competitive applicants sought entry into the prestigious aerospace fellowship."),

    ("Appraisal", "noun", "B2", "/əˈpreɪ.zəl/", "penilaian evaluasi harga",
     "Penetapan taksiran harga pasar atau evaluasi kinerja.", "A formal evaluation of monetary worth or performance.",
     ["Appraise", "Evaluation", "Assessment"], ["Valuation", "Estimation", "Review"], ["Neglect", "Disregard", "Omission"],
     "The bank demanded an independent appraisal before extending the mortgage.",
     "Annual workplace performance appraisals help employees align skill growth with team objectives."),

    ("Apprehend", "verb", "C1", "/ˌæp.rəˈhend/", "menangkap secara hukum",
     "Menangkap atau meringkus pihak terduga pelanggar hukum.", "To arrest or take into legal custody.",
     ["Apprehension", "Arrest", "Capture"], ["Detain", "Seize", "Collar"], ["Release", "Discharge", "Liberate"],
     "Federal marshals coordinated across states to apprehend the fugitive.",
     "Coast guard cutters intercepted suspicious cargo vessels to apprehend unauthorized fishing crews."),

    ("Apprentice", "noun", "B2", "/əˈpren.t̬ɪs/", "magang terampil",
     "Orang yang berguru keahlian khusus kepada seorang pakar.", "A person learning a skilled craft from an experienced master.",
     ["Apprenticeship", "Trainee", "Intern"], ["Novice", "Pupil", "Learner"], ["Master", "Expert", "Veteran"],
     "The apprentice glassblower learned to shape molten vases with steady hands.",
     "Modern industrial guilds offer apprentices subsidized vocational credentials alongside workplace mentoring.")
]

print(f"Loaded {len(raw_entries)} raw entries in part 5 seed.")
