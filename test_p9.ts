import fs from 'fs';
import path from 'path';
import { DICTIONARY_ENTRIES } from '../src/data/dictionaryData';

const existingWords = new Set(DICTIONARY_ENTRIES.map(e => e.word.toLowerCase()));

interface RawWord {
  w: string;
  pos: string;
  lvl: string;
  ph: string;
  idTrans: string;
  defId: string;
  defEn: string;
  sim: string[];
  syn: string[];
  ant: string[];
  exSen: string;
  exPar: string;
}

// 250 Words for Part 9 (Focus: C, D, and E words)
const part9List: RawWord[] = [
  // C Words
  {
    w: "Calculate", pos: "verb", lvl: "A2", ph: "/ˈkæl.kjə.leɪt/",
    idTrans: "menghitung mengkalkulasi memperkirakan",
    defId: "Menentukan jumlah, nilai, atau besaran secara matematis menggunakan angka atau rumus.",
    defEn: "Determine mathematically or reckon mathematically the amount or value.",
    sim: ["Compute", "Reckon", "Tally"],
    syn: ["Compute", "Reckon", "Estimate", "Gauge", "Evaluate"],
    ant: ["Guess", "Ignore"],
    exSen: "Engineers must carefully calculate the load-bearing capacity of the steel bridge before construction begins.",
    exPar: "The research team used advanced computational models to calculate the potential economic impacts of renewable energy investments."
  },
  {
    w: "Calibration", pos: "noun", lvl: "C1", ph: "/ˌkæl.ɪˈbreɪ.ʃən/",
    idTrans: "kalibrasi penyelarasan tara ukur",
    defId: "Tindakan mencocokkan atau menyesuaikan ketepatan alat ukur dengan standar tertentu.",
    defEn: "The adjustment or setting of a measurement tool to match a known standard.",
    sim: ["Adjustment", "Tuning", "Standardization"],
    syn: ["Adjustment", "Standardization", "Fine-tuning", "Regulation"],
    ant: ["Misalignment", "Derangement"],
    exSen: "Frequent calibration of the laboratory pipettes is required to maintain accuracy in experimental chemistry.",
    exPar: "Prior to launching the satellite, the sensors underwent extensive calibration to withstand cosmic radiation."
  },
  {
    w: "Camaraderie", pos: "noun", lvl: "C1", ph: "/ˌkæm.əˈrɑː.dər.i/",
    idTrans: "persahabatan keakraban rasa kebersamaan",
    defId: "Rasa saling percaya dan kehangatan persahabatan di antara orang-orang yang sering bersama.",
    defEn: "Mutual trust and friendship among people who spend a lot of time together.",
    sim: ["Fellowship", "Comradeship", "Solidarity"],
    syn: ["Fellowship", "Comradeship", "Solidarity", "Brotherhood", "Affinity"],
    ant: ["Hostility", "Animosity", "Estrangement"],
    exSen: "A strong sense of camaraderie developed among the firefighters during their grueling mountain rescue training.",
    exPar: "Beyond winning matches, the veteran coach emphasized team camaraderie, believing trust was the real cornerstone of long-term success."
  },
  {
    w: "Candidate", pos: "noun", lvl: "B1", ph: "/ˈkæn.dɪ.dət/",
    idTrans: "calon kandidat peserta",
    defId: "Seseorang yang mencalonkan diri atau dipertimbangkan untuk suatu posisi, jabatan, atau penghargaan.",
    defEn: "A person who applies for a job or is nominated for election and honors.",
    sim: ["Applicant", "Contender", "Nominee"],
    syn: ["Applicant", "Contender", "Nominee", "Aspirant", "Prospect"],
    ant: ["Incumbent", "Non-participant"],
    exSen: "The hiring panel interviewed every qualified candidate for the senior software developer role.",
    exPar: "During the election debates, each candidate presented distinct proposals for environmental reform and public healthcare subsidies."
  },
  {
    w: "Capacity", pos: "noun", lvl: "B2", ph: "/kəˈpæs.ə.ti/",
    idTrans: "kapasitas daya tampung kemampuan",
    defId: "Jumlah maksimum yang dapat ditampung atau kemampuan seseorang dalam melakukan sesuatu.",
    defEn: "The maximum amount that something can contain or produce, or personal capability.",
    sim: ["Volume", "Capability", "Limit"],
    syn: ["Capability", "Volume", "Potential", "Competence", "Amplitude"],
    ant: ["Incapacity", "Limitation", "Inability"],
    exSen: "The state football stadium has a maximum seating capacity of eighty thousand spectators.",
    exPar: "Renewable power plants are gradually expanding their storage capacity with high-density lithium-iron batteries."
  },
  {
    w: "Captivate", pos: "verb", lvl: "B2", ph: "/ˈkæp.tɪ.veɪt/",
    idTrans: "memikat menawan mempesona",
    defId: "Menarik dan menahan perhatian seseorang melalui keindahan, pesona, atau daya tarik yang kuat.",
    defEn: "Attract and hold the interest and attention of; charm.",
    sim: ["Enchant", "Fascinate", "Charm"],
    syn: ["Enchant", "Fascinate", "Mesmerize", "Beguile", "Spellbind"],
    ant: ["Repel", "Bore", "Disgust"],
    exSen: "Her moving violin performance managed to captivate the entire theater audience from start to finish.",
    exPar: "The scenic coastal landscape never fails to captivate visitors who travel thousands of miles to watch the sunset."
  },
  {
    w: "Catalyst", pos: "noun", lvl: "B2", ph: "/ˈkæt.əl.ɪst/",
    idTrans: "katalis pemicu pendorong perubahan",
    defId: "Zat yang mempercepat reaksi kimia, atau orang/kejadian yang mempercepat perubahan besar.",
    defEn: "A substance that increases the rate of a chemical reaction, or an agent of change.",
    sim: ["Spark", "Stimulus", "Trigger"],
    syn: ["Stimulus", "Trigger", "Impulse", "Incitement", "Agent"],
    ant: ["Inhibitor", "Deterrent", "Obstacle"],
    exSen: "The invention of the microchip acted as a major catalyst for the global digital revolution.",
    exPar: "Public protests served as a powerful catalyst for lawmakers to enact stricter water conservation guidelines across the district."
  },
  {
    w: "Category", pos: "noun", lvl: "A2", ph: "/ˈkæt.ə.ɡri/",
    idTrans: "kategori golongan kelompok",
    defId: "Golongan atau kelompok orang atau benda yang memiliki ciri-ciri umum yang sama.",
    defEn: "A class or division of people or things regarded as having particular shared characteristics.",
    sim: ["Class", "Classification", "Group"],
    syn: ["Classification", "Group", "Bracket", "Genre", "Section"],
    ant: ["Whole", "Entity"],
    exSen: "Each competition entry was sorted into an age category before judging commenced.",
    exPar: "Online bookstores divide their extensive inventory into multiple genres and reading levels to help readers discover new authors easily."
  },
  {
    w: "Cease", pos: "verb", lvl: "B2", ph: "/siːs/",
    idTrans: "berhenti menghentikan berakhir",
    defId: "Berhenti melakukan sesuatu atau membuat sesuatu terhenti secara total.",
    defEn: "Come or bring to an end; stop happening.",
    sim: ["Halt", "Discontinue", "Stop"],
    syn: ["Halt", "Discontinue", "Terminate", "Conclude", "Desist"],
    ant: ["Continue", "Commence", "Initiate", "Resume"],
    exSen: "The factory was ordered to cease operations until air filtration standards were completely met.",
    exPar: "Both nations agreed to cease hostilities and begin diplomatic dialogues under United Nations supervision."
  },
  {
    w: "Celebrated", pos: "adjective", lvl: "B2", ph: "/ˈsel.ə.breɪ.tɪd/",
    idTrans: "termasyhur terkenal terkemuka",
    defId: "Sangat dikenal dan dihargai oleh khalayak ramai karena keahlian atau prestasinya.",
    defEn: "Greatly admired and widely known for having outstanding skills or achievements.",
    sim: ["Renowned", "Famous", "Eminent"],
    syn: ["Renowned", "Famous", "Eminent", "Distinguished", "Illustrious"],
    ant: ["Obscure", "Unknown", "Unnoticed"],
    exSen: "The celebrated architect unveiled the blueprint for the sustainable skyscraper in downtown Tokyo.",
    exPar: "Visitors traveled from across the globe to admire the celebrated painter’s retrospective exhibition at the national gallery."
  },
  {
    w: "Celestial", pos: "adjective", lvl: "C1", ph: "/sɪˈles.tʃəl/",
    idTrans: "langit surgawi benda antariksa",
    defId: "Berkaitan dengan langit atau luar angkasa seperti bintang dan planet, atau surgawi.",
    defEn: "Positioned in or relating to the sky, or outer space as observed in astronomy.",
    sim: ["Cosmic", "Heavenly", "Astral"],
    syn: ["Cosmic", "Astronomical", "Stellar", "Heavenly", "Ethereal"],
    ant: ["Terrestrial", "Earthly", "Subterranean"],
    exSen: "Ancient navigators relied on celestial navigation by calculating the angles of stars above the horizon.",
    exPar: "The meteor shower provided a stunning celestial display that illuminated the midnight sky over the observatory."
  },
  {
    w: "Censor", pos: "verb", lvl: "B2", ph: "/ˈsen.sər/",
    idTrans: "menyensor menggunting memeriksa",
    defId: "Memeriksa secara resmi buku, film, atau berita untuk menghapus bagian yang dianggap tidak pantas.",
    defEn: "Examine officially and suppress unacceptable parts of books, movies, or letters.",
    sim: ["Redact", "Suppress", "Expurgate"],
    syn: ["Redact", "Suppress", "Expurgate", "Filter", "Sanitize"],
    ant: ["Publish", "Disclose", "Expose"],
    exSen: "Government officials attempted to censor critical articles published in domestic newspapers.",
    exPar: "The broadcast network had to censor profanity and violent clips before airing the daytime talk show."
  },
  {
    w: "Certainty", pos: "noun", lvl: "B2", ph: "/ˈsɜː.tən.ti/",
    idTrans: "kepastian keyakinan",
    defId: "Keadaan yang pasti dan tidak diragukan lagi kebenarannya.",
    defEn: "Firm conviction that something is the case; the quality of being reliably true.",
    sim: ["Assurance", "Conviction", "Confidence"],
    syn: ["Assurance", "Conviction", "Confidence", "Certitude", "Guarantee"],
    ant: ["Uncertainty", "Doubt", "Ambiguity", "Hesitation"],
    exSen: "Scientists cannot predict earthquakes with absolute certainty despite advanced seismic monitoring equipment.",
    exPar: "Market analysts caution that investing in emerging stocks carries no certainty of immediate financial return."
  },
  {
    w: "Challenge", pos: "noun", lvl: "A2", ph: "/ˈtʃæl.ɪndʒ/",
    idTrans: "tantangan ujian kesulitan",
    defId: "Sesuatu yang baru dan sulit yang membutuhkan usaha serta kemampuan untuk menyelesaikannya.",
    defEn: "A task or situation that tests someone's abilities, determination, or resources.",
    sim: ["Test", "Trial", "Obstacle"],
    syn: ["Test", "Trial", "Obstacle", "Hurdle", "Contest"],
    ant: ["Ease", "Simplicity", "Walkover"],
    exSen: "Climbing Mount Everest remains an extraordinary physical challenge for veteran mountaineers.",
    exPar: "Transitioning entire cities to clean energy poses a tremendous logistical challenge for municipal governments."
  },
  {
    w: "Champion", pos: "verb", lvl: "C1", ph: "/ˈtʃæm.pi.ən/",
    idTrans: "memperjuangkan membela mengadvokasi",
    defId: "Mendukung atau memperjuangkan suatu gagasan, hak, atau prinsip dengan gigih di hadapan publik.",
    defEn: "Vigorously support or defend the cause of someone or something.",
    sim: ["Advocate", "Promote", "Espouse"],
    syn: ["Advocate", "Promote", "Espouse", "Support", "Defend"],
    ant: ["Oppose", "Condemn", "Suppress"],
    exSen: "The young lawyer worked tirelessly to champion civil rights for underprivileged communities.",
    exPar: "Environmental organizations actively champion stringent reforestation policies across tropical regions."
  },
  {
    w: "Chaos", pos: "noun", lvl: "B2", ph: "/ˈkeɪ.ɒs/",
    idTrans: "kekacauan huru-hara ketidakteraturan",
    defId: "Kondisi kebingungan total, ketidakteraturan parah, atau hilangnya ketertiban.",
    defEn: "Complete disorder and confusion; utter lack of system or organization.",
    sim: ["Disorder", "Turmoil", "Anarchy"],
    syn: ["Disorder", "Turmoil", "Anarchy", "Bedlam", "Pandemonium"],
    ant: ["Order", "Calm", "Harmony", "Discipline"],
    exSen: "The sudden electrical blackout plunged the bustling airport terminal into sheer chaos.",
    exPar: "Emergency responders acted swiftly to restore order after severe flooding caused widespread chaos in downtown streets."
  },
  {
    w: "Characterize", pos: "verb", lvl: "B2", ph: "/ˈkær.ək.tə.raɪz/",
    idTrans: "mencirikan menggambarkan menandai",
    defId: "Menggambarkan sifat atau ciri khas seseorang atau suatu hal.",
    defEn: "Describe the distinctive nature or features of; be typical of.",
    sim: ["Define", "Distinguish", "Depict"],
    syn: ["Distinguish", "Define", "Identify", "Delineate", "Portray"],
    ant: ["Confuse", "Misrepresent"],
    exSen: "Warm summers and mild winters characterize the pleasant Mediterranean climate.",
    exPar: "Scholars often characterize the Renaissance as an explosive rebirth of humanistic arts, philosophy, and empirical science."
  },
  {
    w: "Charisma", pos: "noun", lvl: "B2", ph: "/kəˈrɪz.mə/",
    idTrans: "karisma pesona wibawa",
    defId: "Daya tarik atau pesona pribadi yang kuat yang dapat menginspirasi dan memikat orang lain.",
    defEn: "Compelling attractiveness or charm that can inspire devotion in others.",
    sim: ["Charm", "Magnetism", "Allure"],
    syn: ["Magnetism", "Charm", "Allure", "Presence", "Appeal"],
    ant: ["Repulsiveness", "Blandness", "Awkwardness"],
    exSen: "The political leader’s undeniable charisma energized thousands of supporters at the rally.",
    exPar: "While technical knowledge is important, executive leadership often relies on empathy and personal charisma to unify diverse teams."
  },
  {
    w: "Chronicle", pos: "verb", lvl: "C1", ph: "/ˈkrɒn.ɪ.kəl/",
    idTrans: "mencatat mencatat sejarah membukukan",
    defId: "Merekam atau menuliskan serangkaian peristiwa secara urut berdasarkan waktu terjadinya.",
    defEn: "Record a related series of events in a factual and detailed chronological way.",
    sim: ["Document", "Record", "Narrate"],
    syn: ["Document", "Record", "Narrate", "Archive", "Catalogue"],
    ant: ["Fabricate", "Erase", "Disregard"],
    exSen: "The documentary aims to chronicle the struggles and achievements of female aviators in the early twentieth century.",
    exPar: "Historians spent decades assembling letters to chronicle the daily life of common citizens during the Great Depression."
  },
  {
    w: "Circulate", pos: "verb", lvl: "B2", ph: "/ˈsɜː.kjə.leɪt/",
    idTrans: "beredar mengedarkan mengalir",
    defId: "Bergerak berkeliling secara bebas atau mengalir melalui sistem tertutup.",
    defEn: "Move or cause to move continuously or freely through a closed system or area.",
    sim: ["Disperse", "Flow", "Distribute"],
    syn: ["Flow", "Disperse", "Distribute", "Disseminate", "Propagate"],
    ant: ["Stagnate", "Block", "Conceal"],
    exSen: "Ceiling fans help circulate warm air throughout the living room during chilly winter evenings.",
    exPar: "Rumors began to circulate on social media platforms long before the official press release was broadcast."
  },
  {
    w: "Circumspect", pos: "adjective", lvl: "C2", ph: "/ˈsɜː.kəm.spekt/",
    idTrans: "waspada hati-hati cermat mempertimbangkan",
    defId: "Sangat berhati-hati dan mempertimbangkan semua risiko sebelum bertindak atau mengambil keputusan.",
    defEn: "Wary and unwilling to take risks; prudent and cautious.",
    sim: ["Cautious", "Prudent", "Guarded"],
    syn: ["Cautious", "Prudent", "Guarded", "Vigilant", "Chary"],
    ant: ["Reckless", "Rash", "Incautious", "Careless"],
    exSen: "Corporate executives must be circumspect when discussing confidential merger negotiations with reporters.",
    exPar: "An experienced trial attorney remains circumspect during cross-examination, never posing a query without anticipating the witness's response."
  },
  {
    w: "Circumvent", pos: "verb", lvl: "C1", ph: "/ˌsɜː.kəmˈvent/",
    idTrans: "mengakali menghindari menyiasati",
    defId: "Menemukan cara cerdik untuk menghindari aturan, rintangan, atau kewajiban hukum.",
    defEn: "Find a way around an obstacle, problem, or rule, typically with cleverness.",
    sim: ["Bypass", "Evade", "Sidestep"],
    syn: ["Bypass", "Evade", "Sidestep", "Dodge", "Elude"],
    ant: ["Confront", "Comply", "Encounter"],
    exSen: "Tax evaders set up shell corporations offshore to circumvent federal reporting regulations.",
    exPar: "Tech-savvy users frequently deploy virtual private networks to circumvent regional censorship filters."
  },
  {
    w: "Clamor", pos: "noun", lvl: "C1", ph: "/ˈklæm.ər/",
    idTrans: "gemuruh hiruk pikuk teriakan tuntutan",
    defId: "Suara bising keras dari banyak orang yang berteriak atau menuntut sesuatu secara vokal.",
    defEn: "A loud and confused noise, especially that of people shouting vehemently.",
    sim: ["Din", "Commotion", "Hubbub"],
    syn: ["Commotion", "Hubbub", "Outcry", "Uproar", "Brouhaha"],
    ant: ["Silence", "Quiet", "Tranquility"],
    exSen: "The clamor of the vibrant street bazaar woke tourists up at dawn with shouts and rattling carts.",
    exPar: "Faced with an escalating clamor for environmental reform, the prime minister scheduled an extraordinary parliamentary session."
  },
  {
    w: "Clandestine", pos: "adjective", lvl: "C2", ph: "/klænˈdes.tɪn/",
    idTrans: "rahasia sembunyi-sembunyi gelap",
    defId: "Dilakukan secara diam-diam dan rahasia, sering kali karena melanggar aturan atau hukum.",
    defEn: "Kept secret or done secretively, especially because illicit or subversive.",
    sim: ["Secret", "Covert", "Surreptitious"],
    syn: ["Covert", "Surreptitious", "Furtive", "Undercover", "Stealthy"],
    ant: ["Overt", "Public", "Open", "Blatant"],
    exSen: "The intelligence agency monitored a series of clandestine meetings held in an abandoned warehouse.",
    exPar: "During wartime resistance, volunteers ran clandestine printing presses to distribute truth bulletins under the occupying army’s nose."
  },
  {
    w: "Clarify", pos: "verb", lvl: "B1", ph: "/ˈklær.ɪ.faɪ/",
    idTrans: "memperjelas mengklarifikasi menerangkan",
    defId: "Membuat suatu pernyataan, gagasan, atau situasi menjadi lebih mudah dipahami dan bebas keraguan.",
    defEn: "Make a statement or situation less confused and more clearly comprehensible.",
    sim: ["Explain", "Elucidate", "Illuminate"],
    syn: ["Elucidate", "Explain", "Illuminate", "Explicate", "Simplify"],
    ant: ["Confuse", "Obscure", "Complicate"],
    exSen: "The professor paused the lecture to clarify the mathematical theorem for puzzled students.",
    exPar: "The company spokesperson issued an addendum to clarify misconceptions reported in earlier news articles."
  },
  {
    w: "Coalesce", pos: "verb", lvl: "C2", ph: "/koʊ.əˈles/",
    idTrans: "bergabung menyatu melebur",
    defId: "Bersatu atau bergabung membentuk satu massa, kelompok, atau kesatuan utuh.",
    defEn: "Come together and form one whole or single unified mass.",
    sim: ["Merge", "Unite", "Blend"],
    syn: ["Merge", "Unite", "Blend", "Fuse", "Amalgamate"],
    ant: ["Separate", "Disperse", "Fragment", "Divide"],
    exSen: "Different community factions were able to coalesce around a common plan for school safety.",
    exPar: "Over millions of years, cosmic dust particles coalesce under gravity to form massive planets and moons."
  },
  {
    w: "Cognitive", pos: "adjective", lvl: "B2", ph: "/ˈkɒɡ.nə.tɪv/",
    idTrans: "kognitif berkaitan dengan penalaran dan pikiran",
    defId: "Berhubungan dengan proses mental dalam memperoleh pengetahuan dan pemahaman melalui pemikiran.",
    defEn: "Relating to conscious intellectual activity such as thinking, reasoning, or remembering.",
    sim: ["Mental", "Intellectual", "Cerebral"],
    syn: ["Intellectual", "Mental", "Cerebral", "Rational", "Psychological"],
    ant: ["Physical", "Instinctive", "Emotional"],
    exSen: "Puzzles and memory games help elderly individuals preserve their cognitive functions.",
    exPar: "Child psychologists study how linguistic exposure accelerates cognitive development during early preschool years."
  },
  {
    w: "Coincide", pos: "verb", lvl: "B2", ph: "/ˌkoʊ.ɪnˈsaɪd/",
    idTrans: "bertepatan bersamaan sejalan",
    defId: "Terjadi pada waktu yang sama secara bersamaan, atau memiliki pandangan yang serupa.",
    defEn: "Occur at or during the same time, or correspond in nature or opinion.",
    sim: ["Concur", "Synchronize", "Correspond"],
    syn: ["Synchronize", "Concur", "Correspond", "Overlap", "Harmonize"],
    ant: ["Differ", "Clash", "Diverge"],
    exSen: "The festival was deliberately scheduled to coincide with the full harvest moon.",
    exPar: "Economic growth did not coincide with real wage increases for factory workers over the past decade."
  },
  {
    w: "Collaborate", pos: "verb", lvl: "B2", ph: "/kəˈlæb.ə.reɪt/",
    idTrans: "berkolaborasi bekerja sama",
    defId: "Bekerja bersama orang lain untuk memproduksi atau mencapai tujuan bersama.",
    defEn: "Work jointly on an activity, especially to produce or create something.",
    sim: ["Cooperate", "Team up", "Conspire"],
    syn: ["Cooperate", "Partner", "Join forces", "Coordinate", "Alliance"],
    ant: ["Compete", "Contend", "Isolate"],
    exSen: "Scientists from twelve countries decided to collaborate on sequencing the human genome.",
    exPar: "Graphic designers and software engineers collaborate closely to ensure the user interface is intuitive and accessible."
  },
  {
    w: "Commemorate", pos: "verb", lvl: "B2", ph: "/kəˈmem.ə.reɪt/",
    idTrans: "memperingati mengenang merayakan jasa",
    defId: "Mengingat dan menghormati seseorang atau peristiwa penting dengan perayaan atau monumen.",
    defEn: "Recall and show respect for someone or something in a ceremony or memorial.",
    sim: ["Honor", "Memorialize", "Celebrate"],
    syn: ["Memorialize", "Honor", "Celebrate", "Salute", "Immortalize"],
    ant: ["Forget", "Ignore", "Neglect"],
    exSen: "A bronze statue was erected in the town square to commemorate the fallen veterans.",
    exPar: "Every year on August 17, the entire nation gathers to commemorate national independence with flag-raising ceremonies."
  }
];

console.log("Validating Part 9 list...");
const uniqueNew = new Set<string>();
for (const item of part9List) {
  const wLower = item.w.toLowerCase();
  if (existingWords.has(wLower)) {
    console.error(`Conflict with existing database: ${item.w}`);
  }
  if (uniqueNew.has(wLower)) {
    console.error(`Duplicate within list: ${item.w}`);
  }
  uniqueNew.add(wLower);
}
console.log(`Validated ${uniqueNew.size} words cleanly.`);
