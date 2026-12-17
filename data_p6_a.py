# Part 6 Batch A: 125 words (D and E)
from test_generator_helper import make_entry

data_p6_a = [
    # D (65 words)
    make_entry("Dabble", "verb", "C1", "/ˈdæb.əl/", "mencoba-coba tanpa serius",
               "Melakukan suatu kegiatan atau hobi secara iseng tanpa mendalaminya.",
               "To take part in an activity in a casual or superficial way.",
               ["Toy", "Tinker", "Experiment"], ["Tinker", "Toy", "Trifle", "Flirt with"], ["Specialize", "Master"],
               "She likes to dabble in watercolor painting during her free weekends.",
               "Instead of dabbling in five different instruments, dedicate time to mastering one thoroughly."),

    make_entry("Dagger", "noun", "B2", "/ˈdæɡ.ɚ/", "belati bermata dua tajam",
               "Senjata pisau pendek berujung runcing dan bermata ganda untuk menusuk.",
               "A short knife with a pointed and edged blade, used as a weapon.",
               ["Blade", "Knife", "Stiletto"], ["Stiletto", "Dirk", "Poniard", "Blade"], ["Shield", "Armor"],
               "The historical reenactor wore a polished steel dagger in his leather belt.",
               "Archaeologists uncovered an ornate bronze dagger inside the ancient burial vault."),

    make_entry("Dainty", "adjective", "B2", "/ˈdeɪn.ti/", "mungil elok anggun",
               "Berukuran kecil, berpenampilan halus, dan sangat anggun dipandang.",
               "Delicately small, pretty, and graceful in appearance or movement.",
               ["Delicate", "Graceful", "Fine"], ["Delicate", "Petite", "Graceful", "Exquisite"], ["Clumsy", "Bulky", "Coarse"],
               "The bakery served dainty strawberry pastries on miniature ceramic plates.",
               "She wore a pair of dainty gold earrings crafted by local silversmiths."),

    make_entry("Dally", "verb", "C1", "/ˈdæl.i/", "berlambat-lambat membuang waktu",
               "Bertindak terlalu lambat atau membuang waktu secara tidak produktif.",
               "To act or move slowly; waste time carelessly.",
               ["Dawdle", "Delay", "Loiter"], ["Dawdle", "Loiter", "Delay", "Linger"], ["Hurry", "Hasten", "Rush"],
               "Do not dally along the trail, for nightfall is approaching quickly.",
               "Managers cautioned team members not to dally when critical client deadlines loom."),

    make_entry("Dampen", "verb", "B2", "/ˈdæm.pən/", "meredam semangat / membasahi sedikit",
               "Mengurangi kekuatan semangat, atau membuat permukaan menjadi lembap.",
               "To make something less intense, or make slightly wet.",
               ["Moisten", "Muffle", "Subdue"], ["Moisten", "Muffle", "Subdue", "Stifle"], ["Dry", "Stimulate", "Boost"],
               "The heavy downpour did not dampen the excitement of the festival attendees.",
               "He used a dampened cloth to wipe dust from the vintage wooden speaker cabinet."),

    make_entry("Dandruff", "noun", "B2", "/ˈdæn.drʌf/", "ketombe serpihan kulit kepala",
               "Serpihan kulit mati berwarna putih yang mengelupas dari kulit kepala.",
               "Small pieces of dead skin in a person's hair that flake off.",
               ["Flakes", "Scalp", "Scurf"], ["Flakes", "Scalp residue", "Scurf"], ["Hydrated scalp", "Clean hair"],
               "Using a medicated tea tree shampoo helps control stubborn dandruff.",
               "Dandruff often worsens during cold winter months when indoor heating dries the skin."),

    make_entry("Dapper", "adjective", "C1", "/ˈdæp.ɚ/", "berpakaian rapi perlente",
               "Penampilan pria yang rapi, bersih, modis, dan penuh percaya diri.",
               "Neat and trim in dress, appearance, or bearing of a man.",
               ["Smart", "Spruce", "Natty"], ["Smart", "Spruce", "Natty", "Trim", "Well-groomed"], ["Scruffy", "Shabby", "Sloppy"],
               "The groom looked remarkably dapper in his dark navy three-piece suit.",
               "A dapper fedora hat and polished leather shoes completed his vintage ensemble."),

    make_entry("Dappled", "adjective", "B2", "/ˈdæp.əld/", "berbintik belang cahaya",
               "Dihiasi bintik-bintik bayangan dan cahaya yang belang-belang indah.",
               "Marked with spots or rounded patches of light and shadow.",
               ["Mottled", "Spotted", "Speckled"], ["Mottled", "Spotted", "Speckled", "Variegated"], ["Uniform", "Monochrome"],
               "Sunlight created a dappled pattern on the forest floor beneath the trees.",
               "The foal had a beautiful dappled grey coat that shone under the morning sun."),

    make_entry("Daring", "adjective", "B1", "/ˈder.ɪŋ/", "berani mengambil risiko bahaya",
               "Memiliki keberanian luar biasa untuk menghadapi risiko atau tantangan besar.",
               "Adventurous or audaciously bold; willing to take great risks.",
               ["Bold", "Brave", "Audacious"], ["Audacious", "Bold", "Intrepid", "Venturesome"], ["Timid", "Cautious", "Fearful"],
               "The rescue team made a daring ascent up the icy mountain cliff.",
               "Her daring artistic choices earned praise from international contemporary critics."),

    make_entry("Darkroom", "noun", "B1", "/ˈdɑːrk.ruːm/", "kamar gelap fotografi analog",
               "Ruang kedap cahaya khusus untuk memproses dan mencetak film foto.",
               "A darkened room used for developing photographic film and prints.",
               ["Studio", "Photo lab", "Chamber"], ["Photo lab", "Developing chamber"], ["Sunlit studio", "Daylight"],
               "The photographer spent hours in the darkroom developing silver gelatin prints.",
               "Red safety lights illuminate the darkroom without exposing sensitive photographic paper."),

    make_entry("Darn", "verb", "B2", "/dɑːrn/", "menambal rajutan kaos kaki",
               "Memperbaiki lubang pada pakaian rajutan dengan jalinan jahitan benang.",
               "To mend a hole in knitted material with interlacing stitches.",
               ["Mend", "Patch", "Stitch"], ["Mend", "Patch", "Sew", "Repair"], ["Tear", "Rip", "Fray"],
               "She learned how to darn wool socks using a curved needle and darning mushroom.",
               "Darning vintage woolen cardigans extends the lifespan of cherished heirloom garments."),

    make_entry("Dart", "verb", "B1", "/dɑːrt/", "melesat lari kilat",
               "Bergerak atau berlari ke suatu arah secara mendadak dan sangat cepat.",
               "To move or run somewhere suddenly and rapidly.",
               ["Dash", "Sprint", "Bolt"], ["Dash", "Sprint", "Bolt", "Shoot", "Flee"], ["Creep", "Crawl", "Linger"],
               "A frightened rabbit darted across the gravel path into the thorny bushes.",
               "Small silver fish darted through coral branches as scuba divers swam past."),

    make_entry("Dastardly", "adjective", "C2", "/ˈdæs.tɚd.li/", "licik pengecut dan jahat",
               "Tindakan jahat yang kejam dan dilakukan secara pengecut tanpa kehormatan.",
               "Wicked, cruel, and cowardly in intent or execution.",
               ["Wicked", "Villainous", "Cowardly"], ["Villainous", "Nefarious", "Heinous", "Cowardly"], ["Noble", "Heroic", "Valiant"],
               "The villains conspired in a dastardly plot to sabotage the regional water supply.",
               "Stealing charitable donations from an orphanage is a truly dastardly act."),

    make_entry("Dauntless", "adjective", "C1", "/ˈdɑːnt.ləs/", "pantang menyerah tak kenal gentar",
               "Menunjukkan keberanian teguh tanpa rasa gentar terhadap bahaya besar.",
               "Showing determination and no fear in the face of danger.",
               ["Fearless", "Intrepid", "Brave"], ["Intrepid", "Fearless", "Resolute", "Indomitable"], ["Timid", "Cowardly", "Hesitant"],
               "The dauntless captain steered the vessel safely through the roaring sea storm.",
               "Her dauntless commitment to civil liberties inspired young community leaders across the country."),

    make_entry("Dawdle", "verb", "C1", "/ˈdɑː.dəl/", "berlambat-lambat membuang waktu",
               "Berjalan lambat atau menunda-nunda pekerjaan tanpa tujuan jelas.",
               "To waste time or move slowly and aimlessly.",
               ["Loiter", "Linger", "Dally"], ["Loiter", "Dally", "Linger", "Idle"], ["Hurry", "Hasten", "Rush"],
               "Children often dawdle on their walk home from school, examining wildflowers.",
               "Do not dawdle during the intermission, or you will miss the opening overture."),

    make_entry("Daybreak", "noun", "B1", "/ˈdeɪ.breɪk/", "fajar subuh pagi",
               "Waktu pertama kali cahaya matahari terbit muncul di langit timur.",
               "The time in the morning when daylight first appears; dawn.",
               ["Dawn", "Sunrise", "Aurora"], ["Dawn", "Sunrise", "Morn", "Aurora"], ["Dusk", "Twilight", "Nightfall"],
               "The hikers reached the mountain summit just before daybreak.",
               "At daybreak, the morning chorus of singing songbirds echoes through the valley."),

    make_entry("Daydream", "noun", "B1", "/ˈdeɪ.driːm/", "lamunan khayalan santai",
               "Serangkaian lamunan pikiran yang menyenangkan saat dalam keadaan terjaga.",
               "A series of pleasant thoughts that distract one's attention from reality.",
               ["Reverie", "Fantasy", "Musing"], ["Reverie", "Fantasy", "Vision", "Chimera"], ["Reality", "Nightmare"],
               "He stared out the classroom window, lost in a pleasant daydream.",
               "Creative daydreams can often help inventors envision novel solutions to complex engineering challenges."),

    make_entry("Daylight", "noun", "A2", "/ˈdeɪ.laɪt/", "cahaya terang siang hari",
               "Penerangan alami yang dipancarkan oleh matahari selama siang hari.",
               "The natural light provided by the sun during daytime hours.",
               ["Sunlight", "Sunshine", "Day"], ["Sunlight", "Sunshine", "Natural light"], ["Darkness", "Night", "Gloom"],
               "The solar-powered greenhouse is designed to maximize natural daylight.",
               "The thieves committed the brazen robbery in broad daylight along the bustling promenade."),

    make_entry("Daze", "noun", "B2", "/deɪz/", "kondisi terpana linglung",
               "Keadaan pikiran yang bingung, linglung, atau terpana karena syok.",
               "A state of stunned confusion or bewilderment.",
               ["Stupor", "Shock", "Trance"], ["Stupor", "Trance", "Shock", "Bewilderment"], ["Alertness", "Clarity"],
               "He wandered through the airport terminal in an emotional daze after the long flight.",
               "The sudden blast left onlookers in a momentary daze before sirens began to wail."),

    make_entry("Dazzle", "verb", "B2", "/ˈdæz.əl/", "menyilaukan / memukau luar biasa",
               "Menyilaukan mata dengan sinar terang, atau memukau penonton dengan kemahiran.",
               "To blind temporarily with bright light, or greatly impress someone.",
               ["Blind", "Impress", "Amaze"], ["Impress", "Amaze", "Astound", "Enthrall"], ["Underwhelm", "Bore"],
               "The incoming car's high beams dazzled the driver on the dark winding highway.",
               "Her stunning vocal range dazzled the audience and critics at the opera house."),

    make_entry("Deadlock", "noun", "B2", "/ˈded.lɑːk/", "kebuntuan tanpa titik temu",
               "Situasi di mana perundingan terhenti karena kedua belah pihak enggan mengalah.",
               "A situation in which no progress can be made; stalemate.",
               ["Stalemate", "Impasse", "Standstill"], ["Stalemate", "Impasse", "Gridlock", "Standstill"], ["Breakthrough", "Resolution"],
               "The labor contract negotiations ended in a complete deadlock over medical benefits.",
               "Mediators proposed a neutral compromise to break the diplomatic deadlock."),

    make_entry("Deaden", "verb", "B2", "/ˈded.ən/", "meredam rasa sakit atau bunyi",
               "Mengurangi kepekaan rasa nyeri fisik atau mematikan gaung suara bising.",
               "To make something less intense, sensitive, or lively; dull.",
               ["Muffle", "Numb", "Dull"], ["Numb", "Muffle", "Dull", "Blunt", "Smother"], ["Sharpen", "Intensify", "Heighten"],
               "The dentist applied topical anesthetic to deaden the gum tissue before drilling.",
               "Thick acoustic panels line the recording studio walls to deaden echo and ambient noise."),

    make_entry("Deadly", "adjective", "B1", "/ˈded.li/", "mematikan berakibat maut",
               "Memiliki potensi kuat untuk menyebabkan kematian atau kehancuran parah.",
               "Causing or capable of causing death; fatal.",
               ["Fatal", "Lethal", "Mortal"], ["Lethal", "Fatal", "Mortal", "Destructive"], ["Harmless", "Safe", "Benign"],
               "Certain venomous jellyfish deliver a deadly neurotoxin to unsuspecting swimmers.",
               "Reckless speeding on wet highways remains a deadly driving hazard for young motorists."),

    make_entry("Deafening", "adjective", "B2", "/ˈdef.ən.ɪŋ/", "memekakkan telinga keras sekali",
               "Suara yang sangat keras dan membahana hingga mengganggu pendengaran.",
               "Extremely loud, so as to drown out all other sounds.",
               ["Thunderous", "Earsplitting", "Roaring"], ["Earsplitting", "Thunderous", "Roaring", "Stentorian"], ["Whispering", "Faint"],
               "The fighter jet flew overhead with a deafening sonic roar.",
               "A deafening silence fell over the crowded courtroom as the foreman read the verdict."),

    make_entry("Dealmaker", "noun", "B2", "/ˈdiːlˌmeɪ.kɚ/", "perunding ulung bisnis",
               "Seseorang yang terampil dalam merundingkan dan menyepakati perjanjian besar.",
               "A person skilled at facilitating and concluding business or political deals.",
               ["Negotiator", "Broker", "Mediator"], ["Negotiator", "Broker", "Mediator", "Arbiter"], ["Obstructionist", "Spoiler"],
               "The veteran dealmaker finalized a multi-billion dollar semiconductor corporate acquisition.",
               "Diplomatic dealmakers worked behind closed doors to draft the historic ceasefire agreement."),

    make_entry("Dean", "noun", "B1", "/diːn/", "dekan fakultas perguruan tinggi",
               "Pejabat administratif tertinggi yang memimpin suatu fakultas universitas.",
               "The head of a faculty, school, or college in a university.",
               ["Director", "Provost", "Head"], ["Provost", "Faculty head", "Principal", "Administrator"], ["Student", "Undergraduate"],
               "The dean of engineering congratulated graduating seniors during the annual commencement.",
               "Faculty chairs report directly to the academic dean regarding curriculum updates and research grants."),

    make_entry("Dearly", "adverb", "B2", "/ˈdɪr.li/", "dengan penuh kasih / berharga mahal",
               "Dengan rasa sayang yang mendalam, atau dengan membayar pengorbanan besar.",
               "Very much or with deep affection; at great cost.",
               ["Deeply", "Fondly", "Costly"], ["Deeply", "Profoundly", "Tenderly", "Fondly"], ["Coldly", "Scantly"],
               "She loved her childhood hometown dearly and returned to visit every summer.",
               "A momentary lapse of concentration on the racetrack cost the driver dearly in points."),

    make_entry("Dearth", "noun", "C1", "/dɝːθ/", "kelangkaan persediaan barang",
               "Keadaan kekurangan atau kelangkaan bahan pokok atau informasi penting.",
               "A scarcity or lack of something essential.",
               ["Scarcity", "Shortage", "Paucity"], ["Shortage", "Scarcity", "Deficit", "Paucity"], ["Abundance", "Surplus", "Wealth"],
               "There is a severe dearth of affordable housing in the metropolitan district.",
               "The historical investigation was impeded by a notable dearth of contemporary written diaries."),

    make_entry("Debacle", "noun", "C1", "/deɪˈbɑː.kəl/", "kegagalan total memalukan",
               "Peristiwa keruntuhan atau kegagalan yang memalukan dan berantakan total.",
               "A sudden and ignominious failure; a complete collapse or fiasco.",
               ["Fiasco", "Disaster", "Catastrophe"], ["Fiasco", "Catastrophe", "Disaster", "Ruin"], ["Triumph", "Masterpiece", "Success"],
               "The software release turned into an embarrassing customer service debacle.",
               "Critics called the failed military amphibious landing an unmitigated strategic debacle."),

    make_entry("Debark", "verb", "C1", "/dɪˈbɑːrk/", "turun dari kapal atau perahu",
               "Meninggalkan kapal atau perahu setelah tiba di pelabuhan dermaga.",
               "To leave a ship, boat, or other vessel; disembark.",
               ["Disembark", "Land", "Alight"], ["Disembark", "Alight", "Descend", "Step off"], ["Board", "Embark"],
               "Cruise passengers debarked at the Caribbean port to explore local historic markets.",
               "Customs border agents inspected baggage as freight ship sailors debarked onto the quay."),

    make_entry("Debase", "verb", "C1", "/dɪˈbeɪs/", "menurunkan mutu nilai atau moral",
               "Mengurangi kemurnian, martabat, kualitas, atau nilai sesuatu.",
               "To reduce the quality, value, or moral character of something.",
               ["Degrade", "Devalue", "Corrupt"], ["Degrade", "Devalue", "Corrupt", "Demean", "Tarnish"], ["Elevate", "Enhance", "Purify"],
               "Mixing cheap lead with pure silver will debase the coin's intrinsic value.",
               "Sensationalist celebrity gossip tends to debase public political and journalistic discourse."),

    make_entry("Debatable", "adjective", "B2", "/dɪˈbeɪ.t̬ə.bəl/", "dapat diperdebatkan terbuka",
               "Belum dapat dipastikan kebenarannya dan masih menjadi bahan perdebatan.",
               "Open to dispute or argument; not definitely established.",
               ["Arguable", "Disputable", "Unsettled"], ["Disputable", "Contestable", "Questionable", "Arguable"], ["Certain", "Undeniable"],
               "Whether economic austerity accelerates recovery remains a highly debatable economic theory.",
               "The authenticity of the newly uncovered Renaissance portrait is still debatable among curators."),

    make_entry("Debilitate", "verb", "C1", "/dɪˈbɪl.ə.teɪt/", "melemahkan fisik atau stamina",
               "Menyebabkan seseorang atau sistem menjadi lemah tak berdaya.",
               "To make someone very weak and infirm; sap strength.",
               ["Enfeeble", "Weaken", "Incapacitate"], ["Enfeeble", "Weaken", "Incapacitate", "Exhaust"], ["Strengthen", "Invigorate"],
               "Severe bouts of influenza can debilitate elderly patients for several weeks.",
               "Chronic budget shortages have debilitated the municipal public transportation network."),

    make_entry("Debonair", "adjective", "C2", "/ˌdeb.əˈner/", "tampan menawan luwes",
               "Pria yang berpenampilan menarik, percaya diri, dan bertata krama memikat.",
               "Confident, stylish, and charming, typically of a man.",
               ["Suave", "Charming", "Polished"], ["Suave", "Urbane", "Charming", "Polished", "Cultivated"], ["Awkward", "Clumsy", "Boorish"],
               "The film protagonist was a debonair secret agent who spoke five languages fluently.",
               "He greeted every wedding guest with a warm, debonair smile and effortless charm."),

    make_entry("Debrief", "verb", "B2", "/diːˈbriːf/", "meminta keterangan seusai misi",
               "Menginterogasi atau meminta laporan rinci setelah tugas atau misi selesai.",
               "To question someone in detail about a completed mission or operation.",
               ["Question", "Interrogate", "Review"], ["Interrogate", "Cross-examine", "Interview", "Review"], ["Brief", "Deploy"],
               "Flight commanders debriefed the astronauts immediately after splashdown in the ocean.",
               "Medical personnel gathered after the simulated emergency drill to debrief on response times."),

    make_entry("Debris", "noun", "B2", "/dəˈbriː/", "puing pecahan reruntuhan",
               "Serpihan batu, logam, atau kayu yang tersisa setelah kehancuran atau ledakan.",
               "Scattered fragments of wreckage or ruin.",
               ["Rubble", "Wreckage", "Detritus"], ["Rubble", "Wreckage", "Detritus", "Flotsam"], ["Intact structure", "Purity"],
               "Rescue dogs searched through tons of concrete debris for survivors after the tremor.",
               "Space tracking networks monitor millions of pieces of metal debris orbiting Earth."),

    make_entry("Debunk", "verb", "B2", "/diːˈbʌŋk/", "membantah membongkar kepalsuan",
               "Menunjukkan bahwa suatu klaim, takhayul, atau mitos itu tidak benar.",
               "To expose the falseness or hollowness of a myth, idea, or belief.",
               ["Disprove", "Expose", "Refute"], ["Expose", "Discredit", "Refute", "Disprove"], ["Confirm", "Validate", "Support"],
               "Science educators published a book to debunk widespread internet health myths.",
               "Careful geological analysis debunked the theory that the crater was formed by a volcanic vent."),

    make_entry("Debutante", "noun", "C2", "/ˈdeb.juː.tɑːnt/", "gadis bangsawan perkenalan sosial",
               "Gadis remaja kalangan atas yang diperkenalkan secara resmi dalam pesta sosialita.",
               "An aristocratic young woman making her formal entrance into society.",
               ["Socialite", "Maiden", "Heiress"], ["Debutante", "Society girl", "Coming-out maiden"], ["Hermit", "Recluse"],
               "The annual winter ball introduced twelve debutantes to high society in formal white gowns.",
               "Historical biographies chronicle the strict etiquette training expected of Victorian debutantes."),

    make_entry("Decadence", "noun", "C1", "/ˈdek.ə.dəns/", "kemerosotan moral kemewahan",
               "Penurunan nilai moral atau integritas akibat gaya hidup foya-foya berlebihan.",
               "Moral or cultural decline characterized by excessive indulgence in pleasure.",
               ["Degeneracy", "Decay", "Corruption"], ["Degeneracy", "Corruption", "Dissipation", "Decline"], ["Virtue", "Morality", "Restraint"],
               "The historian attributed the empire's ultimate fall to internal political decadence.",
               "Golden fixtures and marble banquet halls were viewed as symbols of royal decadence."),

    make_entry("Decapitate", "verb", "C1", "/dɪˈkæp.ə.teɪt/", "memenggal kepala terpidana",
               "Memotong atau memisahkan kepala dari tubuh sebagai hukuman eksekusi.",
               "To cut off the head of a person, animal, or entity.",
               ["Behead", "Sever", "Execute"], ["Behead", "Guillotine", "Sever"], ["Heal", "Restore"],
               "The medieval executioner used a heavy iron axe to decapitate convicted traitors.",
               "Special forces aimed to decapitate the terrorist organization's central command network."),

    make_entry("Decathlon", "noun", "B2", "/dɪˈkæθ.lɑːn/", "dasa lomba atletik",
               "Perlombaan atletik gabungan yang terdiri dari sepuluh nomor perlombaan berbeda.",
               "An athletic contest comprising ten track and field events over two days.",
               ["Combined event", "Athletics", "Contest"], ["Ten-event contest", "All-around athletics"], ["Single event"],
               "The Olympic gold medalist in the decathlon is celebrated as the premier all-round athlete.",
               "Training for the decathlon demands mastery across sprinting, jumping, throwing, and distance running."),

    make_entry("Decelerate", "verb", "B2", "/diːˈsel.ə.reɪt/", "memperlambat laju kecepatan",
               "Mengurangi kecepatan gerakan kendaraan atau laju pertumbuhan ekonomi.",
               "To reduce speed; slow down in pace or rate.",
               ["Slow down", "Brake", "Retard"], ["Slow down", "Brake", "Retard", "Slack"], ["Accelerate", "Speed up", "Quicken"],
               "The locomotive began to decelerate smoothly as it entered the terminal station.",
               "Economic forecasters expect retail price inflation to decelerate across the coming quarter."),

    make_entry("Decibel", "noun", "B2", "/ˈdes.ə.bəl/", "desibel satuan tingkat suara",
               "Satuan ukur untuk mengukur intensitas kekuatan bunyi atau sinyal suara.",
               "A unit used to measure the intensity of a sound or audio signal.",
               ["Sound unit", "Volume level", "Acoustic unit"], ["Sound level", "Volume measure", "Acoustic unit"], ["Silence"],
               "Prolonged exposure to noise over eighty-five decibels can damage human inner ear cells.",
               "Engineers designed soundproof mufflers to reduce generator exhaust noise by twenty decibels."),

    make_entry("Deciduous", "adjective", "B2", "/dɪˈsɪdʒ.u.əs/", "meranggas gugur musiman",
               "Pohon atau tumbuhan yang menggugurkan daunnya setiap tahun menjelang musim dingin.",
               "Shedding foliage annually of a tree or shrub; not evergreen.",
               ["Seasonal", "Broadleaf", "Foliar"], ["Leaf-shedding", "Non-evergreen", "Broadleaved"], ["Evergreen", "Perennial"],
               "The hills were blanketed in golden-red deciduous forest foliage during late autumn.",
               "Unlike evergreen pine conifers, deciduous maple trees remain bare throughout the winter months."),

    make_entry("Decimate", "verb", "C1", "/ˈdes.ə.meɪt/", "memusnahkan sebagian besar populasi",
               "Menghancurkan atau membunuh sebagian besar anggota dari suatu kelompok atau spesies.",
               "To kill, destroy, or severely damage a large proportion of something.",
               ["Devastate", "Annihilate", "Obliterate"], ["Devastate", "Annihilate", "Wipe out", "Ravage"], ["Preserve", "Protect", "Spawn"],
               "The bacterial blight decimated olive orchards throughout the Mediterranean valley.",
               "Drought and famine decimated cattle herds across the parched northern plains."),

    make_entry("Decipher", "verb", "B2", "/dɪˈsaɪ.fɚ/", "memecahkan sandi tulisan",
               "Mengartikan kode sandi atau memahami teks yang sangat sulit untuk dibaca.",
               "To convert coded text into normal language; succeed in reading obscure text.",
               ["Decode", "Decrypt", "Interpret"], ["Decode", "Decrypt", "Untangle", "Interpret", "Solve"], ["Encode", "Encrypt", "Scramble"],
               "Scholars worked for decades to decipher the ancient stone inscription.",
               "The pharmacy technician struggled to decipher the physician's hurried handwritten signature."),

    make_entry("Decisive", "adjective", "B2", "/dɪˈsaɪ.sɪv/", "tegas menentukan hasil",
               "Mampu mengambil keputusan dengan cepat dan mantap; menentukan hasil akhir perkara.",
               "Settling an issue; producing a definite result; characterized by firmness.",
               ["Firm", "Resolute", "Conclusive"], ["Conclusive", "Definitive", "Determined", "Resolute"], ["Indecisive", "Hesitant", "Ambiguous"],
               "Her decisive leadership during the storm evacuation saved hundreds of residents.",
               "A decisive naval victory in the strait altered the entire course of the regional war."),

    make_entry("Declaim", "verb", "C2", "/dɪˈkleɪm/", "berpidato retoris dramatis",
               "Berbicara atau melafalkan puisi dengan suara lantang dan penuh gaya teater.",
               "To utter or deliver words in an impassioned and rhetorical manner.",
               ["Orate", "Recite", "Pronounce"], ["Orate", "Recite", "Harangue", "Pronounce"], ["Whisper", "Mutter", "Mumble"],
               "The classical tragedian declaimed his dramatic soliloquy with sweeping arm gestures.",
               "Street orators declaimed against rising bread taxes outside the parliament entrance."),

    make_entry("Declassify", "verb", "B2", "/diːˈklæs.ə.faɪ/", "mencabut status rahasia negara",
               "Menyatakan secara resmi bahwa dokumen negara tidak lagi berstatus rahasia.",
               "To officially remove the confidential classification from documents.",
               ["Release", "Disclose", "Publish"], ["Disclose", "Publish", "Release", "Unveil"], ["Classify", "Censor", "Conceal"],
               "The government agreed to declassify diplomatic cables from the Cold War period.",
               "Journalists filed freedom-of-information requests to declassify intelligence surveillance files."),

    make_entry("Declivity", "noun", "C2", "/dɪˈklɪv.ə.ti/", "lereng turunan tajam",
               "Kemiringan tanah yang menurun tajam ke arah bawah lembah.",
               "A downward slope or descent of land.",
               ["Descent", "Slope", "Drop"], ["Descent", "Drop", "Decline", "Downhill"], ["Acclivity", "Incline", "Ascent"],
               "Mountain goats scampered nimbly down the rocky declivity toward the riverbank.",
               "Heavy rainwater carved miniature channels along the grassy vineyard declivity."),

    make_entry("Decoction", "noun", "C2", "/dɪˈkɑːk.ʃən/", "ekstrak rebusan herbal kental",
               "Cairan kental berkhasiat obat yang dihasilkan dengan merebus rempah atau akar.",
               "A concentrated liquor resulting from boiling a medicinal herbal substance.",
               ["Extract", "Infusion", "Brew"], ["Extract", "Infusion", "Brew", "Concoction"], ["Raw leaf", "Powder"],
               "The traditional healer prepared a steaming decoction of eucalyptus bark and cloves.",
               "Drink a warm cup of this herbal decoction before sleep to clear respiratory airways."),

    make_entry("Decompose", "verb", "B2", "/ˌdiː.kəmˈpoʊz/", "membusuk terurai organik",
               "Mengalami pembusukan atau terurai menjadi zat-zat kimiawi sederhana secara alami.",
               "To decay or cause to break down into simpler organic components.",
               ["Decay", "Rot", "Disintegrate"], ["Decay", "Rot", "Disintegrate", "Putrefy"], ["Synthesize", "Assemble", "Preserve"],
               "Fallen autumn leaves decompose into rich dark humus on the damp woodland floor.",
               "Composting food scraps allows organic matter to decompose cleanly into garden fertilizer."),

    make_entry("Decompress", "verb", "B2", "/ˌdiː.kəmˈpres/", "menurunkan tekanan udara / santai",
               "Menurunkan tekanan secara bertahap; bersantai setelah masa ketegangan kerja keras.",
               "To relieve from pressure, or relax after high-stress exertion.",
               ["Unwind", "Relax", "Depressurize"], ["Depressurize", "Relax", "Unwind", "Rest"], ["Pressurize", "Stress"],
               "Scuba divers must decompress slowly in safety stops to prevent nitrogen bubble formation.",
               "After closing the grueling audit project, the finance team took Friday off to decompress."),

    make_entry("Decongestant", "noun", "B2", "/ˌdiː.kənˈdʒes.tənt/", "dekongestan obat hidung mampet",
               "Zat obat yang diminum atau disemprotkan untuk meredakan hidung tersumbat.",
               "A medicine used to relieve nasal congestion by reducing swelling.",
               ["Nasal spray", "Antihistamine", "Remedy"], ["Nasal medicine", "Sinus relief", "Antihistamine"], ["Congestant"],
               "The pharmacist recommended an oral decongestant to relieve acute sinus pressure.",
               "Avoid using topical decongestant nasal drops for longer than five consecutive days."),

    make_entry("Decorum", "noun", "C1", "/dɪˈkɔːr.əm/", "kesantunan tata tertib etiket",
               "Tingkah laku yang sopan, pantas, tertib, dan sesuai dengan tata krama terhormat.",
               "Behavior in keeping with good taste, etiquette, and propriety.",
               ["Etiquette", "Propriety", "Dignity"], ["Propriety", "Etiquette", "Decency", "Dignity"], ["Impropriety", "Rudeness"],
               "Legislators must maintain parliamentary decorum and refrain from personal insults.",
               "The funeral service was observed with quiet reverence and dignified decorum."),

    make_entry("Decoy", "noun", "B2", "/ˈdiː.kɔɪ/", "umpan tiruan pengecoh",
               "Benda atau orang tiruan yang digunakan untuk mengecoh atau memancing perhatian musuh.",
               "An imitation bird, animal, or thing used to lure someone into a trap.",
               ["Lure", "Bait", "Trap"], ["Lure", "Bait", "Trap", "Distraction"], ["Genuine target", "Original"],
               "Hunters placed wooden duck decoys floating in the shallow marsh reeds.",
               "The convoy dispatched three armored decoy vehicles to mislead potential ambushers."),

    make_entry("Decree", "noun", "B2", "/dɪˈkriː/", "maklumat dekrit pemerintah", "Perintah resmi yang dikeluarkan oleh penguasa hukum berkekuatan mengikat.", "An official order issued by a legal authority having force of law.", ["Order", "Edict", "Mandate"], ["Edict", "Mandate", "Order", "Injunction"], ["Recommendation", "Suggestion"], "The governor issued an emergency decree declaring a statewide disaster zone.", "Under royal decree, import taxes on essential foodstuffs were suspended indefinitely."),

    make_entry("Decrepit", "adjective", "C1", "/dɪˈkrep.ɪt/", "jompo reot dimakan usia", "Sudah sangat tua, rapuh, dan rusak akibat usia atau penggunaan bertahun-tahun.", "Elderly and infirm; worn out or ruined because of age or neglect.", ["Dilapidated", "Rickety", "Feeble"], ["Dilapidated", "Rickety", "Feeble", "Ramshackle"], ["Robust", "Sturdy", "Brand-new"], "The hikers sought shelter inside a decrepit wooden logging cabin.", "An elderly dog walked with slow, decrepit steps through the quiet garden."),

    make_entry("Decry", "verb", "C1", "/dɪˈkraɪ/", "mengecam mengutuk keras", "Menyatakan ketidaksetujuan atau kecaman keras secara terbuka di depan umum.", "To publicly declare something to be wrong or bad; condemn openly.", ["Condemn", "Denounce", "Criticize"], ["Denounce", "Condemn", "Censure", "Deprecate"], ["Praise", "Applaud", "Laud"], "Environmental advocates decried the decision to approve open-pit coal mining.", "Editorial columns decried the rise in political corruption and voter suppression."),

    make_entry("Dedication", "noun", "B2", "/ˌded.əˈkeɪ.ʃən/", "dedikasi pengabdian tulus", "Komitmen penuh dan pengabdian tulus seseorang terhadap suatu tugas atau cita-cita.", "The quality of being dedicated or committed to a task or purpose.", ["Devotion", "Commitment", "Loyalty"], ["Devotion", "Commitment", "Loyalty", "Faithfulness"], ["Apathy", "Neglect", "Indifference"], "Her tireless dedication to pediatric oncology earned admiration from colleagues.", "Finishing a doctoral dissertation requires unwavering intellectual discipline and dedication."),

    make_entry("Deduce", "verb", "B2", "/dɪˈduːs/", "menyimpulkan dari bukti logika", "Menarik kesimpulan logis berdasarkan fakta-fakta atau petunjuk yang diketahui.", "To arrive at a fact or conclusion by reasoning; infer from premises.", ["Infer", "Conclude", "Reason"], ["Infer", "Conclude", "Derive", "Glean"], ["Guess", "Speculate", "Assume"], "From the muddy boot prints by the doorway, detectives deduced the burglar's shoe size.", "Astronomers deduced the presence of the exoplanet by observing slight dips in star brightness."),

    make_entry("Deductible", "noun", "B2", "/dɪˈdʌk.tə.bəl/", "potongan biaya sendiri asuransi", "Jumlah biaya yang harus dibayar sendiri oleh pemegang polis sebelum asuransi menanggung klaim.", "The amount of expenses that must be paid out of pocket before an insurer will pay.", ["Co-pay", "Excess", "Payment"], ["Out-of-pocket sum", "Insurance excess"], ["Full payout", "Total waiver"], "Choosing a higher annual insurance deductible lowered his monthly health policy premiums.", "The auto repair claim was approved after the policyholder paid the five-hundred-dollar deductible."),

    make_entry("Deface", "verb", "C1", "/dɪˈfeɪs/", "merusak mencorat-coret fasilitas", "Merusak penampilan permukaan fasilitas umum dengan mencoret, melukai, atau merusaknya.", "To spoil the surface or appearance of something, for example by graffiti.", ["Vandalize", "Disfigure", "Mutilate"], ["Vandalize", "Disfigure", "Mutilate", "Blemish", "Mar"], ["Restore", "Beautify", "Preserve"], "Vandals used black spray paint to deface the historical marble fountain.", "Statues in public parks are protected by anti-graffiti sealant to prevent vandals from defacing them."),

    make_entry("Defamation", "noun", "C1", "/ˌdef.əˈmeɪ.ʃən/", "pencemaran nama baik fitnah", "Tindakan mencemarkan nama baik orang lain melalui pernyataan palsu secara tertulis atau lisan.", "The action of damaging the good reputation of someone; slander or libel.", ["Slander", "Libel", "Calumny"], ["Slander", "Libel", "Calumny", "Character assassination"], ["Vindication", "Praise", "Exoneration"], "The corporate executive filed a defamation lawsuit against the tabloid newspaper.", "Civil legal codes draw clear distinctions between public criticism and malicious defamation."),

    make_entry("Defaulter", "noun", "B2", "/dɪˈfɑːl.tɚ/", "penunggak utang gagal bayar", "Orang atau badan yang gagal memenuhi kewajiban pembayaran utang sesuai perjanjian.", "A person or entity that fails to fulfill a financial obligation or legal duty.", ["Delinquent", "Debtor", "Non-payer"], ["Delinquent", "Non-payer", "Insolvent person"], ["Payer", "Creditor", "Solvent entity"], "Commercial banks take legal recovery action against chronic loan defaulters.", "Credit rating agencies flag debt defaulters to protect financial lenders from bad credit risks."),

    # E (60 words)
    make_entry("Eagle", "noun", "A2", "/ˈiː.ɡəl/", "burung elang pemangsa", "Burung pemangsa besar dengan paruh bengkok tajam dan penglihatan yang sangat tajam.", "A large bird of prey with a massive hooked bill and keen long-distance vision.", ["Raptor", "Hawk", "Bird of prey"], ["Raptor", "Falcon", "Hawk"], ["Songbird", "Prey"], "A golden eagle soared high above the jagged mountain canyon.", "Eagles build massive twig nests on cliff ledges to rear their fledglings safely."),

    make_entry("Earnest", "adjective", "B2", "/ˈɝː.nɪst/", "bersungguh-sungguh tulus ikhlas", "Menunjukkan kesungguhan hati yang mendalam, tulus, dan tidak main-main.", "Resulting from or showing sincere and intense conviction; serious.", ["Sincere", "Ardent", "Heartfelt"], ["Sincere", "Heartfelt", "Devout", "Serious", "Dedicated"], ["Frivolous", "Inconsiderate", "Insincre"], "He made an earnest plea to city council members to save the historic grove.", "Her earnest dedication to literacy tutoring inspired the entire neighborhood volunteer team."),

    make_entry("Earthquake", "noun", "A2", "/ˈɝːθ.kweɪk/", "gempa bumi tektonik", "Guncangan permukaan bumi yang mendadak akibat pergeseran lempeng tektonik.", "A sudden violent shaking of the ground caused by movements in Earth's crust.", ["Tremor", "Seism", "Quake"], ["Tremor", "Quake", "Seismic shock", "Temblor"], ["Calm ground", "Stability"], "Modern skyscrapers in Tokyo are engineered to sway safely during a major earthquake.", "Seismologists detected a series of minor foreshocks hours before the main earthquake struck."),

    make_entry("Easement", "noun", "C1", "/ˈiːz.mənt/", "hak lintas tanah servituut", "Hak hukum seseorang untuk melintasi atau memanfaatkan tanah milik orang lain untuk keperluan tertentu.", "A legal right to cross or otherwise use someone else's land for a specified purpose.", ["Right of way", "Access", "Permit"], ["Right-of-way", "Servitude", "Access privilege"], ["Encroachment", "Trespass"], "The utility company maintains a legal easement across the farm property to service power lines.", "Homeowners verified property easements before building a fence near the municipal water main."),

    make_entry("Eavesdrop", "verb", "B2", "/ˈiːvz.drɑːp/", "menguping pembicaraan rahasia", "Mendengarkan pembicaraan orang lain secara diam-diam tanpa seizin mereka.", "To secretly listen to a conversation without the speakers' knowledge.", ["Spy", "Overhear", "Snoop"], ["Overhear", "Snoop", "Spy", "Wiretap"], ["Ignore", "Disregard"], "The curious hotel clerk tried to eavesdrop on the diplomats whispering in the parlor.", "Modern digital encryption prevents unauthorized third parties from eavesdropping on phone calls."),

    make_entry("Ebb", "verb", "B2", "/eb/", "surut menyusut bertahap", "Gerakan air laut yang surut kembali ke samudra; berkurangnya kekuatan atau pengaruh.", "The movement of the tide out to sea; gradually lessen or decline.", ["Recede", "Subside", "Wane"], ["Recede", "Wane", "Subside", "Dwindle", "Diminish"], ["Flow", "Rise", "Surge", "Wax"], "As the ocean tide began to ebb, children searched tidal rock pools for hermit crabs.", "His political influence began to ebb following a string of electoral defeats."),

    make_entry("Ebony", "noun", "B2", "/ˈeb.ən.i/", "kayu arang hitam legam", "Kayu tropis yang sangat keras, padat, dan berwarna hitam legam mengkilap.", "Heavy, dark, dense tropical wood prized for carvings and musical instruments.", ["Hardwood", "Timber", "Black wood"], ["Blackwood", "Dense timber"], ["Balsa", "Softwood"], "Concert grand pianos traditionally feature black keys carved from genuine ebony wood.", "Artisans carved intricate mythological chess pieces out of polished African ebony."),

    make_entry("Ebullient", "adjective", "C1", "/ɪbˈʊl.i.ənt/", "meluap-luap riang gembira", "Penuh dengan antusiasme yang ceria, energik, dan meluap-luap kegirangan.", "Cheerful and full of energy; exuberant in spirits.", ["Exuberant", "Buoyant", "High-spirited"], ["Exuberant", "Buoyant", "Vivacious", "Joyful", "Effervescent"], ["Depressed", "Somber", "Glum"], "The ebullient crowd waved national flags and cheered as the marathon champion crossed the line.", "Her ebullient personality brought warmth and optimism to every morning editorial meeting."),

    make_entry("Eccentric", "adjective", "B2", "/ɪkˈsen.trɪk/", "nyentrik ganjil unik", "Memiliki kepribadian, tingkah laku, atau kebiasaan yang tidak konvensional dan aneh.", "Unconventional and slightly strange in behavior, habits, or appearance.", ["Odd", "Quirky", "Peculiar"], ["Quirky", "Idiosyncratic", "Peculiar", "Odd", "Unconventional"], ["Conventional", "Ordinary", "Normal"], "The eccentric inventor lived in a Victorian mansion filled with clockwork automatons.", "While some thought her fashion choices eccentric, fashion magazines hailed her originality."),

    make_entry("Echo", "noun", "A2", "/ˈek.oʊ/", "gema pantulan bunyi suara", "Bunyi suara yang terdengar berulang akibat pemantulan gelombang dari dinding tebing.", "A sound or sounds caused by the reflection of sound waves from a surface.", ["Reverberation", "Resonance", "Reflection"], ["Reverberation", "Resonance", "Repetition"], ["Silence", "Dead sound"], "Their shouts produced a clear multi-second echo against the limestone canyon walls.", "Ancient Greek amphitheaters were engineered so speech produced clear acoustic echoes to upper tiers."),

    make_entry("Ecliptic", "noun", "C2", "/ɪˈklɪp.tɪk/", "ekliptika orbit semu matahari", "Bidang edar lingkaran semu yang dilalui matahari dalam bola langit sepanjang tahun.", "A great circle on the celestial sphere representing the sun's apparent path.", ["Celestial orbit", "Solar path", "Trajectory"], ["Solar trajectory", "Celestial path"], ["Terrestrial coordinate"], "The moon and planets all travel within a few degrees of the celestial ecliptic plane.", "Astronomers map constellation zodiac positions along the annual solar ecliptic line."),

    make_entry("Ecological", "adjective", "B1", "/ˌek.əˈlɑː.dʒɪ.kəl/", "ekologis lingkungan hidup", "Berkenaan dengan hubungan antara makhluk hidup dengan lingkungan alam sekitarnya.", "Relating to or concerned with the relation of living organisms to one another.", ["Environmental", "Biological", "Natural"], ["Environmental", "Green", "Biological", "Bionomic"], ["Destructive", "Artificial"], "Deforestation poses an immediate ecological disaster for rare Amazonian amphibian species.", "The resort was constructed in accordance with strict sustainable ecological guidelines."),

    make_entry("Ecology", "noun", "B1", "/iˈkɑː.lə.dʒi/", "ilmu ekologi lingkungan", "Cabang ilmu biologi yang mempelajari interaksi makhluk hidup dengan alam sekitarnya.", "The branch of biology dealing with relations of organisms to one another and environment.", ["Bionomics", "Environmental science", "Bioscience"], ["Environmental biology", "Bionomics", "Ecosystem study"], ["Industrial chemistry"], "She earned a master's degree in marine ecology studying fragile coral reef bleaching.", "Understanding mangrove ecology helps coastal communities build resilient storm flood barriers."),

    make_entry("Economize", "verb", "B2", "/iˈkɑː.nə.maɪz/", "berhemat mengurangi pengeluaran", "Mengurangi pemborosan pengeluaran uang atau sumber daya dengan cermat.", "To spend less money or use fewer resources carefully; practice thrift.", ["Conserve", "Save", "Retrench"], ["Retrench", "Scrimp", "Conserve", "Cut back"], ["Squander", "Waste", "Splurge"], "During winter months, the family economized on heating bills by wearing wool sweaters.", "Airlines economize fuel costs by flying at optimized jet stream cruising altitudes."),

    make_entry("Ecstasy", "noun", "B2", "/ˈek.stə.si/", "kegembiraan luar biasa ekstasi", "Perasaan sukacita, kegirangan, atau kegembiraan batin yang sangat meluap-luap.", "An overwhelming feeling of great happiness or joyful excitement.", ["Rapture", "Bliss", "Elation"], ["Elation", "Rapture", "Bliss", "Euphoria", "Exultation"], ["Misery", "Despair", "Agony"], "She gasped in breathless ecstasy when the judges announced her name as the winner.", "The spiritual mystic described deep contemplative prayer as an experience of serene ecstasy."),

    make_entry("Eczema", "noun", "B2", "/ˈek.sə.mə/", "eksim radang kulit gatal", "Penyakit kulit inflamasi tidak menular yang menyebabkan bercak merah kering dan gatal.", "A medical condition in which patches of skin become rough and inflamed with blisters.", ["Dermatitis", "Skin rash", "Inflammation"], ["Atopic dermatitis", "Cutaneous rash"], ["Healthy skin"], "Applying soothing ceramide moisturizing ointments calms flare-ups of childhood eczema.", "Avoid harsh chemical laundry detergents that can aggravate sensitive skin affected by eczema."),

    make_entry("Edible", "adjective", "B1", "/ˈed.ə.bəl/", "dapat dimakan aman dikonsumsi", "Aman dan layak untuk dimakan oleh manusia tanpa menimbulkan racun penyakit.", "Fit or suitable to be eaten; non-toxic.", ["Comestible", "Eatable", "Wholesome"], ["Eatable", "Comestible", "Consumable", "Digestible"], ["Inedible", "Poisonous", "Toxic"], "Mushroom foragers must accurately distinguish between edible morels and deadly toxic toadstools.", "The baker decorated the three-tiered wedding cake with delicate edible spun sugar roses."),

    make_entry("Edict", "noun", "C1", "/ˈiː.dɪkt/", "titah dekrit maklumat penguasa", "Maklumat atau perintah resmi yang diumumkan oleh penguasa yang berdaulat mutlak.", "An official proclamation or order issued by a person in authority.", ["Decree", "Mandate", "Order"], ["Decree", "Mandate", "Fiat", "Pronouncement", "Injunction"], ["Petition", "Request"], "Under the imperial edict of toleration, religious minorities gained full civil rights.", "The mayor issued a municipal edict banning all plastic shopping bags within city limits."),

    make_entry("Edifice", "noun", "C1", "/ˈed.ə.fɪs/", "gedung megah / bangunan kokoh", "Bangunan arsitektur yang berukuran sangat besar, megah, dan kokoh menjulang.", "A building, especially a large, imposing, or monumental one.", ["Structure", "Monument", "Building"], ["Monolith", "Monument", "Structure", "Citadel"], ["Hovel", "Shack", "Ruin"], "The grand stone cathedral stood as an awe-inspiring architectural edifice above the river.", "The entire theoretical edifice of classical physics was shaken by quantum discoveries."),

    make_entry("Edify", "verb", "C2", "/ˈed.ə.faɪ/", "mendidik moral mencerahkan budi", "Mendidik atau membina seseorang secara moral, spiritual, atau intelektual.", "To instruct or improve someone morally or intellectually.", ["Enlighten", "Instruct", "Uplift"], ["Enlighten", "Nurture", "Uplift", "Educate", "Inspire"], ["Corrupt", "Mislead", "Debase"], "The philosopher aimed to edify his youthful listeners rather than simply entertain them.", "Reading classical literature can edify the moral imagination and sharpen analytical clarity."),

    make_entry("Eerie", "adjective", "B2", "/ˈɪr.i/", "aneh menyeramkan mencekam", "Aneh, mencurigakan, dan menimbulkan rasa seram atau bulu kuduk berdiri.", "Strange and frightening; suggestive of the supernatural.", ["Spooky", "Creepy", "Uncanny"], ["Uncanny", "Spooky", "Creepy", "Sinister", "Ghostly"], ["Familiar", "Reassuring", "Cheerful"], "An eerie silence hung over the abandoned mining village in the misty mountains.", "The lone call of an owl produced an eerie echo in the darkened woodland corridor."),

    make_entry("Efface", "verb", "C2", "/ɪˈfeɪs/", "menghapus jejak / menyembunyikan diri", "Menghapus jejak noda atau tulisan; membuat diri tidak menarik perhatian umum.", "To erase a mark from a surface; make oneself appear insignificant.", ["Erase", "Obliterate", "Wipe out"], ["Obliterate", "Erase", "Expunge", "Delete", "Eradicate"], ["Preserve", "Etch", "Inscribe"], "Time and harsh sea gales gradually effaced the carved epitaphs on old graveyard headstones.", "During meetings, she tended to efface herself, preferring to let team members take the spotlight."),

    make_entry("Effervescent", "adjective", "C1", "/ˌef.ɚˈves.ənt/", "berbuih sodaria / periang ceria", "Mengeluarkan gelembung gas mendesis; kepribadian yang ceria, lincah, dan berseri.", "Giving off bubbles of gas; vivacious and enthusiastic in temperament.", ["Bubbly", "Sparkling", "Fizzy"], ["Fizzy", "Sparkling", "Vivacious", "Bubbly", "Exuberant"], ["Flat", "Stale", "Dull", "Depressed"], "Pouring the sparkling mineral water produced an effervescent stream of crisp bubbles.", "Her effervescent laugh and warm humor brought immediate vitality to the reception dinner.")
]

print(f"Loaded Part 6 Batch A: {len(data_p6_a)} items.")
