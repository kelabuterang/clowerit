# Part 5: 250 Academic, Scientific, Technological & Cognitive words
# All guaranteed distinct from existing 1040 words
import json

part5_raw = [
    # 1 - 25
    ("Accelerate", "verb", "B2", "/əkˈsel.ə.reɪt/", "mempercepat / meningkatkan laju",
     "Meningkatkan kecepatan suatu benda, reaksi, atau proses.", "To increase the speed of something or make it happen faster.",
     ["Acceleration", "Speed", "Quicken"], ["Quicken", "Expedite", "Hasten", "Spur"], ["Decelerate", "Delay", "Hinder"],
     "Technological innovation continues to accelerate economic development.",
     "Governments worldwide accelerate clean energy transitions to mitigate climate change risks."),

    ("Accumulate", "verb", "B2", "/əˈkjuː.mjə.leɪt/", "mengumpulkan / menumpuk seiring waktu",
     "Mengumpulkan atau menimbun sesuatu dalam jumlah bertahap.", "To collect a large number of things over a long period.",
     ["Accumulation", "Gather", "Collect"], ["Amass", "Gather", "Hoard", "Store"], ["Disperse", "Dissipate", "Scatter"],
     "Dust and toxic particles accumulate quickly in unventilated workshops.",
     "Students who read daily accumulate vast vocabularies without feeling overwhelmed."),

    ("Accurate", "adjective", "B1", "/ˈæk.jɚ.ət/", "akurat / tepat dan teliti",
     "Sesuai dengan fakta kebenaran atau ukuran yang sebenarnya.", "Correct, exact, and without any mistakes.",
     ["Accuracy", "Exact", "Precise"], ["Precise", "Exact", "Flawless", "Correct"], ["Inaccurate", "Faulty", "Erroneous"],
     "The lab thermometer provided an accurate measurement of water temperature.",
     "Engineers rely on accurate digital simulations before fabricating aerospace components."),

    ("Acoustic", "adjective", "B2", "/əˈkuː.stɪk/", "akustik / berkaitan dengan bunyi atau suara",
     "Berhubungan dengan sifat suara atau pendengaran.", "Relating to sound or the sense of hearing.",
     ["Acoustics", "Audio", "Sonic"], ["Auditory", "Sonic", "Phonic"], ["Silent", "Muted"],
     "The concert hall features outstanding acoustic engineering for classical symphonies.",
     "Researchers use underwater acoustic sensors to track migrating marine mammals."),

    ("Acquire", "verb", "B2", "/əˈkwaɪ.ɚ/", "memperoleh / mendapatkan keahlian atau barang",
     "Mendapatkan sesuatu melalui usaha atau pembelian.", "To buy or get something, or to develop an ability.",
     ["Acquisition", "Attain", "Obtain"], ["Obtain", "Attain", "Procure", "Secure"], ["Lose", "Relinquish", "Forfeit"],
     "Children easily acquire multiple languages during their early developmental years.",
     "The tech corporation announced plans to acquire a pioneering artificial intelligence startup."),

    ("Adjacent", "adjective", "B2", "/əˈdʒeɪ.sənt/", "bersebelahan / berdekatan langsung",
     "Sangat dekat atau berdampingan dengan sesuatu yang lain.", "Very near, next to, or touching something.",
     ["Adjacency", "Neighboring", "Beside"], ["Neighboring", "Adjoining", "Bordering", "Contiguous"], ["Distant", "Remote", "Separate"],
     "The library is adjacent to the main campus auditorium.",
     "Urban developers created a pedestrian promenade adjacent to the historic riverbank."),

    ("Adjust", "verb", "A2", "/əˈdʒʌst/", "menyesuaikan / mengatur ulang",
     "Mengubah sesuatu sedikit agar lebih cocok atau bekerja lebih baik.", "To change something slightly to make it more suitable.",
     ["Adjustment", "Adapt", "Modify"], ["Modify", "Adapt", "Regulate", "Alter"], ["Derange", "Disarrange"],
     "You can easily adjust the chair height for proper desk posture.",
     "Astronomers adjust optical telescope mirrors precisely to capture sharp distant galaxies."),

    ("Adolescent", "noun", "B2", "/ˌæd.əˈles.ənt/", "remaja / masa peralihan menuju dewasa",
     "Seseorang yang berada pada masa pubertas menuju dewasa.", "A young person who is developing into an adult.",
     ["Adolescence", "Youth", "Teen"], ["Teenager", "Youth", "Minor"], ["Adult", "Grown-up"],
     "The adolescent showed remarkable talent in competitive mathematical olympiads.",
     "Pediatricians monitor adolescent physical growth and cognitive development closely."),

    ("Adopt", "verb", "B1", "/əˈdɑːpt/", "mengadopsi / menerapkan gagasan atau metode baru",
     "Memilih untuk mulai menggunakan metode, gagasan, atau aturan tertentu.", "To accept or start using something new.",
     ["Adoption", "Embrace", "Implement"], ["Embrace", "Implement", "Espouse", "Utilize"], ["Reject", "Discard", "Repudiate"],
     "Modern schools adopt inquiry-based learning to foster student curiosity.",
     "The municipality voted to adopt strict recycling regulations to minimize landfill waste."),

    ("Advocate", "verb", "B2", "/ˈæd.və.keɪt/", "menganjurkan / membela gagasan secara terbuka",
     "Menyuarakan dukungan atau membela kebijakan tertentu di muka umum.", "To publicly support or suggest an idea, development, or way of doing something.",
     ["Advocacy", "Support", "Champion"], ["Champion", "Support", "Endorse", "Uphold"], ["Oppose", "Condemn", "Protest"],
     "Scientists strongly advocate renewable energy investments to curb global warming.",
     "Civic organizations advocate equal education access for rural children."),

    ("Aesthetic", "adjective", "C1", "/esˈθet.ɪk/", "estetis / berkaitan dengan keindahan seni",
     "Berhubungan dengan kenikmatan atau apresiasi keindahan.", "Relating to the enjoyment or study of beauty.",
     ["Aesthetics", "Artistic", "Taste"], ["Artistic", "Graceful", "Tasteful", "Visual"], ["Unsightly", "Grotesque", "Unappealing"],
     "The modern skyscraper seamlessly balances structural safety with aesthetic appeal.",
     "Interior designers emphasize both functional ergonomics and clean aesthetic minimalism."),

    ("Affection", "noun", "B2", "/əˈfek.ʃən/", "kasih sayang / kehangatan perasaan",
     "Perasaan menyukai atau peduli yang mendalam terhadap seseorang.", "A feeling of liking for a person or place.",
     ["Affectionate", "Warmth", "Love"], ["Fondness", "Warmth", "Tenderness", "Devotion"], ["Coldness", "Hostility", "Apathy"],
     "The elderly therapy dog showed immense affection toward hospitalized children.",
     "Sincere maternal affection plays a fundamental role in healthy child psychological resilience."),

    ("Affluent", "adjective", "C1", "/ˈæf.lu.ənt/", "makmur / kaya raya secara finansial",
     "Memiliki banyak uang dan standar hidup yang sangat tinggi.", "Having a lot of money or owning a lot of things.",
     ["Affluence", "Wealthy", "Prosperous"], ["Prosperous", "Wealthy", "Opulent", "Well-off"], ["Destitute", "Impoverished", "Poor"],
     "The university was situated in an affluent residential district surrounded by parks.",
     "Economists study how consumption patterns differ between affluent and working-class families."),

    ("Aggregate", "noun", "C1", "/ˈæɡ.rə.ɡət/", "agregat / kumpulan total dari beberapa bagian",
     "Jumlah total yang terbentuk dari penggabungan beberapa elemen.", "Something formed by adding together several amounts or things.",
     ["Aggregation", "Composite", "Total"], ["Accumulation", "Sum", "Composite", "Total"], ["Component", "Individual", "Fragment"],
     "The team won the football championship by a four-goal aggregate over two matches.",
     "National statistical agencies calculate aggregate household savings rates every quarter."),

    ("Agile", "adjective", "B2", "/ˈædʒ.aɪl/", "lincah / tangkas dalam bergerak atau berpikir",
     "Mampu bergerak atau berpikir secara cepat, fleksibel, dan cerdas.", "Able to move or think quickly and clearly.",
     ["Agility", "Nimble", "Flexible"], ["Nimble", "Dexterous", "Supple", "Lithe"], ["Clumsy", "Sluggish", "Rigid"],
     "The gymnast demonstrated an agile routine that impressed all international judges.",
     "Modern tech companies utilize agile software methodologies to respond quickly to market changes."),

    ("Agriculture", "noun", "B1", "/ˈæɡ.rə.kʌl.tʃɚ/", "pertanian / budidaya tanaman dan ternak",
     "Kegiatan bercocok tanam dan beternak untuk menghasilkan pangan.", "The practice or science of farming.",
     ["Agricultural", "Farming", "Agronomy"], ["Farming", "Cultivation", "Husbandry", "Agronomy"], ["Industry", "Urbanization"],
     "Sustainable agriculture protects topsoil from destructive erosion and chemical pollution.",
     "Ancient civilizations flourished along fertile river valleys through advanced agriculture."),

    ("Alienate", "verb", "C1", "/ˈeɪ.li.ə.neɪt/", "mengasingkan / menjauhkan diri dari orang lain",
     "Menyebabkan seseorang merasa tidak disukai atau bukan bagian dari kelompok.", "To cause someone to feel that they are not part of something.",
     ["Alienation", "Isolate", "Estrange"], ["Estrange", "Isolate", "Distance", "Disconnect"], ["Reconcile", "Unite", "Befriend"],
     "Arrogant behavior will inevitably alienate trustworthy colleagues.",
     "Immigrants can feel alienated when societal policies fail to provide inclusive cultural integration."),

    ("Allege", "verb", "C1", "/əˈledʒ/", "menduga / mendalilkan tanpa bukti final",
     "Menyatakan bahwa seseorang telah melakukan kesalahan sebelum terbukti.", "To state that someone has done something illegal or wrong without giving proof.",
     ["Allegation", "Assert", "Claim"], ["Claim", "Assert", "Contend", "Maintain"], ["Disprove", "Refute", "Deny"],
     "Prosecutors allege that the corporate executive concealed foreign financial accounts.",
     "Whistleblowers allege safety inspection records were falsified during plant renovations."),

    ("Allocate", "verb", "B2", "/ˈæl.ə.keɪt/", "mengalokasikan / membagikan sumber daya",
     "Memberikan sejumlah sumber daya untuk tujuan tertentu.", "To give something to someone as their share of a total amount.",
     ["Allocation", "Distribute", "Allot"], ["Allot", "Assign", "Distribute", "Apportion"], ["Withhold", "Confiscate", "Deny"],
     "The committee agreed to allocate emergency funds to storm-damaged hospitals.",
     "Managers allocate budget resources based on project risk assessments and strategic priorities."),

    ("Allure", "noun", "C1", "/əˈlʊr/", "daya pikat / pesona yang memikat",
     "Kualitas yang menarik atau memikat perhatian secara kuat.", "The quality of being attractive and exciting.",
     ["Alluring", "Charm", "Fascination"], ["Attraction", "Charm", "Fascination", "Magnetism"], ["Repulsion", "Aversion"],
     "The historical allure of Venice draws millions of curious travelers annually.",
     "Despite the undeniable allure of quick stock gains, disciplined investors prefer steady index funds."),

    ("Altitude", "noun", "B1", "/ˈæl.tə.tuːd/", "ketinggian di atas permukaan laut",
     "Tinggi suatu tempat atau objek diukur dari permukaan laut.", "The height of an object or place above sea level.",
     ["High", "Elevation", "Height"], ["Elevation", "Height", "Stature"], ["Depth", "Sea level"],
     "Climbers acclimatized slowly as they reached an altitude of four thousand meters.",
     "High altitude atmospheric balloons gather valuable climate data regarding stratospheric ozone layers."),

    ("Altruism", "noun", "C1", "/ˈæl.tru.ɪ.zəm/", "altruisme / sikap mementingkan kepentingan sesama",
     "Kesediaan membantu sesama tanpa mengharapkan imbalan pribadi.", "Willingness to do things that bring advantage to others even if it results in disadvantage for yourself.",
     ["Altruistic", "Benevolence", "Philanthropy"], ["Selflessness", "Philanthropy", "Benevolence", "Charity"], ["Egoism", "Selfishness", "Greed"],
     "Organ donors display exceptional altruism by saving strangers' lives unconditionally.",
     "Evolutionary biologists explore whether animal social altruism confers collective survival benefits."),

    ("Ambassador", "noun", "B2", "/æmˈbæs.ə.dɚ/", "duta besar / perwakilan diplomatik resmi",
     "Pejabat diplomatik tertinggi yang mewakili negaranya di luar negeri.", "An official diplomatic representative of a government.",
     ["Embassy", "Diplomat", "Envoy"], ["Diplomat", "Envoy", "Emissary", "Representative"], ["Citizen", "Civilian"],
     "The new ambassador presented diplomatic credentials to the head of state.",
     "Cultural ambassadors promote international understanding through art, music, and academic exchange."),

    ("Ambient", "adjective", "B2", "/ˈæm.bi.ənt/", "lingkungan sekitar / melingkupi sekitar",
     "Ada di lingkungan sekitar atau meliputi keadaan sekeliling.", "Existing or present in the surrounding area.",
     ["Ambiance", "Atmosphere", "Surrounding"], ["Surrounding", "Atmospheric", "Encompassing", "Circumambient"], ["Concentrated", "Isolated"],
     "The ambient room lighting created a calm environment conducive to reading.",
     "Sensors monitor ambient air quality near industrial zones to warn residents of particulate spikes."),

    ("Ambiguous", "adjective", "B2", "/æmˈbɪɡ.ju.əs/", "ambigu / bermakna ganda atau samar",
     "Memiliki lebih dari satu kemungkinan tafsiran sehingga tidak jelas.", "Having or expressing more than one possible meaning, sometimes intentionally.",
     ["Ambiguity", "Unclear", "Vague"], ["Equivocal", "Vague", "Enigmatic", "Obscure"], ["Clear", "Unambiguous", "Explicit"],
     "The legal contract contained ambiguous phrasing regarding warranty renewal deadlines.",
     "Diplomats carefully craft joint communiqués to avoid ambiguous commitments during peace summits.")
]

# We will generate up to 250 words for Part 5
print(f"Loaded {len(part5_raw)} initial words in part 5.")
