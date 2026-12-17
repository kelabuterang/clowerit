import json, re, sys

with open('existing_words_p9.json') as f:
    existing = set(json.load(f))

# Define 250 words for Part 10: D, E, F, G, H
entries = []

def add(w, pos, lvl, ipa, id_trans, id_def, en_def, sim, syns, ants, snt, par):
    lw = w.lower().strip()
    if lw in existing:
        print(f"Skipping duplicate: {w}")
        return False
    entries.append((w, pos, lvl, ipa, id_trans, id_def, en_def, sim, syns, ants, snt, par))
    existing.add(lw)
    return True

# --- D WORDS (60 words) ---
add("Daunt", "verb", "C1", "/dɔːnt/", "menggentarkan / menakuti / melemahkan semangat",
    "Membuat seseorang merasa ragu, khawatir, atau kurang percaya diri.",
    "Make someone feel intimidated or apprehensive; discourage.",
    ["Daunting", "Undaunted"], ["Intimidate", "Discourage", "Dismay"], ["Encourage", "Inspire"],
    "The sheer height of the cliff did not daunt the experienced climbers.",
    "Facing a large expectant audience can daunt even seasoned public speakers.")

add("Declutter", "verb", "B2", "/ˌdiːˈklʌt.ər/", "merapikan / membereskan barang berantakan",
    "Menyingkirkan barang tidak perlu untuk membuat ruangan lebih rapi.",
    "Remove unnecessary items from an untidy or overcrowded space.",
    ["Clutter", "Tidy"], ["Organize", "Clear", "Streamline"], ["Clutter", "Disarrange"],
    "She spent Sunday trying to declutter her messy home office.",
    "Experts recommend that families declutter their living spaces to promote mental calmness.")

add("Defiance", "noun", "B2", "/dɪˈfaɪ.əns/", "pembangkangan / perlawanan terbuka",
    "Sikap perlawanan terbuka yang berani terhadap pihak berwenang.",
    "Open resistance; bold disobedience against established rules.",
    ["Defiant", "Defy"], ["Resistance", "Insubordination", "Opposition"], ["Submission", "Compliance"],
    "Protesters marched in open defiance of the midnight curfew.",
    "Her fearless defiance inspired factory workers across the nation to demand fair conditions.")

add("Defray", "verb", "C2", "/dɪˈfreɪ/", "menanggung biaya / melunasi pengeluaran",
    "Menyediakan dana untuk menutupi biaya atau pengeluaran tertentu.",
    "Provide money to pay for a cost or expense.",
    ["Defrayment", "Pay"], ["Cover", "Subsidize", "Finance"], ["Accumulate", "Charge"],
    "The grant helped defray tuition expenses for needy college students.",
    "Government subsidies defray hospital fees during public health crises.")

add("Deft", "adjective", "C1", "/deft/", "terampil / cekatan / tangkas",
    "Cepat dan terampil dalam menggerakkan tangan atau menangani situasi.",
    "Neatly skillful and quick in one's movements or handling of matters.",
    ["Deftly", "Deftness"], ["Skillful", "Agile", "Dexterous"], ["Clumsy", "Awkward"],
    "With a few deft brush strokes, the painter completed the portrait.",
    "The mediator showed deft handling of heated union wage negotiations.")

add("Degrade", "verb", "B2", "/dɪˈɡreɪd/", "menurunkan kualitas / merendahkan martabat",
    "Menyebabkan kualitas atau kehormatan seseorang atau sesuatu menurun drastis.",
    "Lower the quality of something or treat someone without respect.",
    ["Degradation", "Degrading"], ["Deteriorate", "Debase", "Corrupt"], ["Elevate", "Improve"],
    "Plastics take hundreds of years to degrade in natural environments.",
    "Managers must never use abusive language that serves to degrade team members.")

add("Dehydrate", "verb", "B2", "/ˌdiː.haɪˈdreɪt/", "mengalami dehidrasi / menghilangkan cairan",
    "Kehilangan banyak cairan tubuh, atau mengeringkan makanan untuk pengawetan.",
    "Lose a large amount of water from the body, or remove moisture.",
    ["Dehydration", "Hydrate"], ["Parch", "Desiccate", "Dry"], ["Hydrate", "Moisten"],
    "Athletes must drink fluids so they do not dehydrate under the hot sun.",
    "Hikers pack dehydrated vegetables to reduce overall gear weight.")

add("Delectable", "adjective", "C1", "/dɪˈlek.tə.bəl/", "lezat / nikmat / menggoda selera",
    "Sangat enak untuk dimakan atau dinikmati.",
    "Extremely delicious and mouth-watering; delightful.",
    ["Delectability", "Delicious"], ["Delicious", "Savory", "Exquisite"], ["Unpalatable", "Distasteful"],
    "The bakery offered a delectable selection of fruit pastries.",
    "Guests at the banquet enjoyed a delectable dinner prepared by master chefs.")

add("Deleterious", "adjective", "C2", "/ˌdel.ɪˈtɪə.ri.əs/", "merusak / berbahaya bagi kesehatan",
    "Menyebabkan dampak buruk atau kerusakan perlahan pada tubuh atau lingkungan.",
    "Causing harm or damage over time; detrimental.",
    ["Deleteriousness", "Harmful"], ["Detrimental", "Harmful", "Inimical"], ["Beneficial", "Harmless"],
    "Chronic stress can have deleterious effects on heart health.",
    "Scientists studied the deleterious impact of toxic waste on lake ecosystems.")

add("Delineate", "verb", "C1", "/dɪˈlɪn.i.eɪt/", "menguraikan secara rinci / memetakan batas",
    "Menjelaskan secara terperinci atau menarik garis batas dengan jelas.",
    "Describe or portray precisely; indicate the exact boundary.",
    ["Delineation", "Outline"], ["Outline", "Depict", "Demarcate"], ["Obscure", "Confuse"],
    "The handbook clearly delineates the job responsibilities of each department.",
    "Surveyors used GPS technology to delineate the national park boundaries.")

add("Delirium", "noun", "C1", "/dɪˈlɪə.ri.əm/", "delirium / igauan demam / kegembiraan liar",
    "Keadaan linglung mengigau akibat sakit atau luapan kegembiraan luar biasa.",
    "An acutely disturbed state of mind marked by fever or intense excitement.",
    ["Delirious", "Frenzy"], ["Frenzy", "Confusion", "Hallucination"], ["Lucidity", "Clarity"],
    "The fever caused the patient to slip into mild delirium.",
    "Winning the tournament sent the hometown spectators into wild delirium.")

add("Delusion", "noun", "B2", "/dɪˈluː.ʒən/", "delusi / khayalan keliru / ilusi",
    "Keyakinan salah yang dipegang teguh meskipun bertentangan dengan kenyataan.",
    "A false belief held despite contrary evidence.",
    ["Delusional", "Delude"], ["Illusion", "Misconception", "Fantasy"], ["Reality", "Fact"],
    "He lived under the delusion that everyone admired his selfish behavior.",
    "Therapy helps individuals overcome harmful delusions and regain balance.")

add("Demeanor", "noun", "C1", "/dɪˈmiː.nər/", "sikap / tingkah laku / pembawaan diri",
    "Sikap lahiriah dan tingkah laku seseorang dalam berinteraksi.",
    "Outward behavior, bearing, or personal conduct.",
    ["Manner", "Bearing"], ["Bearing", "Conduct", "Mien"], ["Misbehavior", "Rudeness"],
    "Her calm demeanor helped soothe panicked clients during the outage.",
    "Diplomats are trained to maintain a polite demeanor in heated debates.")

add("Demolish", "verb", "B2", "/dɪˈmɒl.ɪʃ/", "meruntuhkan bangunan / membantah argumen",
    "Menghancurkan gedung sampai rata atau mematahkan teori sepenuhnya.",
    "Pull down a building completely or refute an argument thoroughly.",
    ["Demolition", "Destroy"], ["Destroy", "Flatten", "Raze"], ["Construct", "Erect"],
    "The city decided to demolish the unsafe bridge.",
    "The attorney presented decisive evidence to demolish the opponent's claim.")

add("Demur", "verb", "C2", "/dɪˈmɜːr/", "berkeberatan halus / ragu menyetujui",
    "Menunjukkan rasa ragu atau mengajukan keberatan secara santun.",
    "Raise doubts or objections; show reluctance to agree.",
    ["Demurral", "Hesitate"], ["Object", "Hesitate", "Protest"], ["Agree", "Consent"],
    "She politely demurred when asked to take over the controversial project.",
    "Several board members demurred at the proposal to reduce severance pay.")

add("Denounce", "verb", "B2", "/dɪˈnaʊns/", "mengecam keras / mencela di muka umum",
    "Menyatakan celaan secara terbuka terhadap perbuatan yang salah.",
    "Publicly declare to be wrong or evil; condemn strongly.",
    ["Denunciation", "Condemn"], ["Condemn", "Censure", "Criticize"], ["Praise", "Applaud"],
    "Community leaders stood up to denounce gang violence in the streets.",
    "The ambassador issued a formal statement to denounce human rights abuses.")

add("Depict", "verb", "B2", "/dɪˈpɪkt/", "melukiskan / menggambarkan / mencitrakan",
    "Menampilkan cerita atau gambaran melalui tulisan, lukisan, atau film.",
    "Represent by drawing, painting, or portraying in words.",
    ["Depiction", "Portray"], ["Portray", "Illustrate", "Render"], ["Distort", "Conceal"],
    "The documentary aims to depict the daily lives of marine biologists.",
    "Renaissance paintings depict historical events with vibrant colors and realism.")

add("Deplete", "verb", "B2", "/dɪˈpliːt/", "menguras persediaan / menipiskan sumber daya",
    "Mengurangi jumlah persediaan secara drastis hingga hampir habis.",
    "Use up the supply or resources of something significantly.",
    ["Depletion", "Exhaust"], ["Drain", "Exhaust", "Diminish"], ["Replenish", "Restore"],
    "Drought conditions continue to deplete underground water reservoirs.",
    "Excessive physical exertion can rapidly deplete bodily mineral reserves.")

add("Deplore", "verb", "C1", "/dɪˈplɔːr/", "menyesalkan / mengecam keras keprihatinan",
    "Menyatakan penyesalan mendalam atau rasa muak terhadap suatu hal buruk.",
    "Feel or express strong disapproval or deep regret about something.",
    ["Deplorable", "Regret"], ["Lament", "Decry", "Regret"], ["Applaud", "Praise"],
    "Teachers deplore the widespread use of mobile phones during classroom lectures.",
    "Humanitarian groups deplore the destruction of vital civilian infrastructure.")

add("Deploy", "verb", "B2", "/dɪˈplɔɪ/", "mengerahkan sarana / menempatkan pasukan",
    "Mengatur posisi pasukan atau sumber daya agar siap dipakai secara efektif.",
    "Move troops or resources into position for strategic action.",
    ["Deployment", "Position"], ["Station", "Mobilize", "Utilize"], ["Withdraw", "Recall"],
    "The emergency service will deploy rescue boats along the flooded river.",
    "Software companies deploy automatic updates to fix reported vulnerabilities.")

add("Deport", "verb", "B2", "/dɪˈpɔːt/", "mendeportasi orang asing / mengusir resmi",
    "Mengeluarkan orang asing dari negara secara hukum karena pelanggaran.",
    "Expel a foreigner from a country, typically for legal infractions.",
    ["Deportation", "Expel"], ["Expel", "Banish", "Exile"], ["Welcome", "Admit"],
    "The government moved to deport individuals involved in illegal smuggling.",
    "Courts examine immigration appeals before authorities can deport residents.")

add("Depose", "verb", "C1", "/dɪˈpəʊz/", "menggulingkan penguasa / mencopot jabatan",
    "Memberhentikan penguasa atau pejabat secara paksa dari kekuasaannya.",
    "Remove someone suddenly and forcefully from high office.",
    ["Deposition", "Oust"], ["Oust", "Dethrone", "Overthrow"], ["Install", "Crown"],
    "Rebel forces planned to depose the authoritarian dictator.",
    "Parliament held an emergency vote to depose the corrupt prime minister.")

add("Derelict", "adjective", "C1", "/ˈder.ə.lɪkt/", "telantar / rusak terbengkalai",
    "Ditinggalkan tanpa perawatan sehingga berada dalam kondisi rusak parah.",
    "In very poor condition as a result of disuse and neglect.",
    ["Dereliction", "Abandoned"], ["Abandoned", "Dilapidated", "Decaying"], ["Maintained", "Renovated"],
    "The city purchased the derelict textile mill to build an urban park.",
    "We walked past several derelict buildings in the historic dock area.")

add("Deride", "verb", "C1", "/dɪˈraɪd/", "mencemooh / mengejek / mengolok-olok",
    "Menertawakan seseorang atau ide dengan nada menghina dan merendahkan.",
    "Express contempt for someone; ridicule or mock scornfully.",
    ["Derision", "Derisive"], ["Mock", "Ridicule", "Scorn"], ["Praise", "Respect"],
    "Skeptics derided the inventor's early attempts to build a horseless carriage.",
    "It is unfair to deride language learners who speak with a heavy accent.")

add("Derivative", "adjective", "C1", "/dɪˈrɪv.ə.tɪv/", "turunan / tidak orisinal / tiruan",
    "Berasal dari sumber lain dan tidak memiliki kebaruan ide murni.",
    "Imitative of the work of someone else and lacking originality.",
    ["Derivation", "Derive"], ["Unoriginal", "Imitative", "Secondary"], ["Original", "Novel"],
    "Critics described the new spy film as predictable and derivative.",
    "While the concept was somewhat derivative, the acting was superb.")

add("Descendant", "noun", "B2", "/dɪˈsen.dənt/", "keturunan / anak cucu / garis waris",
    "Orang yang lahir dari leluhur tertentu dalam silsilah keluarga.",
    "A person descended from a particular ancestor.",
    ["Descend", "Descent"], ["Offspring", "Progeny", "Heir"], ["Ancestor", "Forebear"],
    "He is a direct descendant of the eighteenth-century explorer.",
    "Ancient manuscripts were passed down to living descendants of the royal house.")

add("Desecrate", "verb", "C2", "/ˈdes.ɪ.kreɪt/", "menodai tempat suci / merusak makam",
    "Memperlakukan tempat atau benda suci dengan rasa tidak hormat yang kasar.",
    "Treat a sacred place or object with violent disrespect.",
    ["Desecration", "Profane"], ["Violate", "Profane", "Defile"], ["Sanctify", "Honor"],
    "Vandals were arrested for attempting to desecrate an ancient temple shrine.",
    "Strict laws protect historical burial grounds from those who seek to desecrate them.")

add("Desolate", "adjective", "B2", "/ˈdes.əl.ət/", "gersang sunyi / hampa duka",
    "Tempat sepi yang kosong dan suram, atau perasaan duka yang sangat mendalam.",
    "Bleak, dismal, and uninhabited; feeling empty and sad.",
    ["Desolation", "Bleak"], ["Barren", "Deserted", "Gloomy"], ["Lively", "Populated"],
    "The winter wind blew over the desolate salt flats.",
    "He felt desolate and alone after his dearest friend moved abroad.")

add("Despair", "noun", "B2", "/dɪˈspeər/", "keputusasaan / hilang harapan",
    "Kondisi batin ketika seseorang merasa tidak ada lagi harapan keluar.",
    "The complete absence of hope in a challenging situation.",
    ["Desperate", "Despondent"], ["Hopelessness", "Anguish", "Depression"], ["Hope", "Confidence"],
    "A feeling of cold despair washed over the lost wanderers.",
    "Supportive counselors help citizens find renewed hope amid deep despair.")

add("Despondent", "adjective", "C1", "/dɪˈspɒn.dənt/", "murung berputus asa / patah semangat",
    "Merasa sangat sedih dan kehilangan semangat akibat kegagalan.",
    "In low spirits from loss of hope or courage; dejected.",
    ["Despondency", "Dejected"], ["Dejected", "Disheartened", "Downcast"], ["Optimistic", "Cheerful"],
    "The applicant felt despondent after receiving multiple job rejections.",
    "Friends visited regularly to ensure he did not remain despondent after surgery.")

add("Destitute", "adjective", "C1", "/ˈdes.tɪ.tʃuːt/", "sangat miskin / melarat tanpa harta",
    "Tidak memiliki sarana penghidupan atau kebutuhan pokok untuk hidup.",
    "Extremely poor and lacking basic means to live.",
    ["Destitution", "Poor"], ["Impoverished", "Penniless", "Indigent"], ["Affluent", "Wealthy"],
    "Charity groups provided warm winter coats to destitute families.",
    "The sudden factory closure left hundreds of workers destitute without severance.")

add("Detach", "verb", "B2", "/dɪˈtætʃ/", "melepaskan sambungan / memisahkan diri",
    "Mencopot sesuatu dari benda induknya atau memisahkan perasaan.",
    "Disconnect or separate something from a larger whole.",
    ["Detached", "Detachment"], ["Disconnect", "Disengage", "Uncouple"], ["Attach", "Fasten"],
    "You can easily detach the wireless microphone from its charging stand.",
    "Surgeons must remain calm and detach emotionally during life-or-death procedures.")

add("Detain", "verb", "B2", "/dɪˈteɪn/", "menahan / memperlambat / mengurung sementara",
    "Menahan seseorang di bawah wewenang hukum atau menunda perjalanan.",
    "Keep someone in custody or delay them from proceeding.",
    ["Detention", "Detainee"], ["Confine", "Hold", "Delay"], ["Release", "Free"],
    "Customs officers decided to detain the traveler for luggage inspection.",
    "A sudden traffic bottleneck detained us on the way to the airport.")

add("Deter", "verb", "B2", "/dɪˈtɜːr/", "mencegah / mengurungkan niat seseorang",
    "Membuat orang enggan melakukan sesuatu dengan menunjukkan risiko atau sanksi.",
    "Discourage someone from doing something by showing consequences.",
    ["Deterrent", "Deterrence"], ["Discourage", "Dissuade", "Prevent"], ["Encourage", "Incite"],
    "Bright street lighting helps deter criminal behavior in the alleyway.",
    "Fears of bad weather did not deter the hikers from starting their ascent.")

add("Deterrent", "noun", "B2", "/dɪˈter.ənt/", "sarana penangkal / penghambat kejahatan",
    "Hal yang berfungsi mencegah orang melakukan tindakan merugikan.",
    "Something that discourages or restrains action through fear of results.",
    ["Deter", "Prevention"], ["Disincentive", "Obstacle", "Curb"], ["Incentive", "Inducement"],
    "Security cameras act as an effective deterrent against shoplifting.",
    "High fines serve as a deterrent to companies dumping toxic effluents.")

add("Detour", "noun", "B2", "/ˈdiː.tʊər/", "jalan memutar / rute pengalihan",
    "Rute memutar yang diambil karena jalan utama ditutup sementara.",
    "A roundabout route taken when the direct road is blocked.",
    ["Bypass", "Diversion"], ["Diversion", "Bypass", "Alternative"], ["Direct route", "Shortcut"],
    "Roadworks forced morning drivers to take a five-mile countryside detour.",
    "Taking an unplanned detour through the old village revealed charming bakeries.")

add("Detriment", "noun", "C1", "/ˈdet.rɪ.mənt/", "kerugian / dampak buruk merugikan",
    "Kondisi atau tindakan yang membawa kerusakan atau kerugian bagi pihak tertentu.",
    "The state of being harmed; a cause of injury or damage.",
    ["Detrimental", "Damage"], ["Harm", "Damage", "Disadvantage"], ["Benefit", "Advantage"],
    "Working excessive overtime can work to the detriment of health.",
    "They prioritized rapid expansion to the detriment of product testing.")

add("Deviate", "verb", "B2", "/ˈdiː.vi.eɪt/", "menyimpang dari aturan / melenceng",
    "Menjauh dari standar, norma baku, atau tujuan yang telah ditetapkan.",
    "Depart from an established route, rule, or acceptable standard.",
    ["Deviation", "Deviant"], ["Diverge", "Stray", "Depart"], ["Conform", "Adhere"],
    "Pilots are instructed never to deviate from their flight plan without notice.",
    "The author decided to deviate from traditional detective story tropes.")

add("Devious", "adjective", "C1", "/ˈdiː.vi.əs/", "licik / penuh tipu muslihat / berliku",
    "Menggunakan akal bulus dan cara curang untuk mencapai maksud pribadi.",
    "Using dishonest or underhanded tactics to achieve one's goals.",
    ["Deviously", "Deviousness"], ["Deceitful", "Cunning", "Scheming"], ["Honest", "Frank"],
    "He used devious accounting maneuvers to hide company losses.",
    "Beware of devious email links designed to steal login credentials.")

add("Devise", "verb", "B2", "/dɪˈvaɪz/", "merancang / menciptakan metode baru",
    "Menyusun atau menciptakan peralatan atau sistem baru dengan pemikiran cerdas.",
    "Plan or invent a mechanism or strategy with careful thought.",
    ["Device", "Deviser"], ["Conceive", "Formulate", "Invent"], ["Improvise", "Neglect"],
    "Scientists worked together to devise a water purification device.",
    "The coach devised a defensive strategy that silenced the opposing offense.")

add("Devoid", "adjective", "C1", "/dɪˈvɔɪd/", "hampa sama sekali / kosong tanpa isi",
    "Sama sekali tidak mengandung atau memiliki unsur tertentu yang diharapkan ada.",
    "Entirely lacking or empty of a specified quality or thing.",
    ["Empty", "Void"], ["Empty", "Barren", "Free from"], ["Full", "Abundant"],
    "The surface of the moon is completely devoid of breathable oxygen.",
    "Her reply was curt and devoid of any warm emotion or warmth.")

add("Devout", "adjective", "B2", "/dɪˈvaʊt/", "saleh / taat beribadah / tulus berkomitmen",
    "Menunjukkan ketaatan mendalam terhadap agama atau keyakinan hidup.",
    "Having or showing deep religious feeling or dedicated commitment.",
    ["Devotion", "Devoted"], ["Pious", "Reverent", "Dedicated"], ["Irreligious", "Casual"],
    "The devout pilgrim walked barefoot toward the mountain cathedral.",
    "She has been a devout supporter of animal welfare charities for decades.")

add("Dexterity", "noun", "C1", "/dekˈster.ə.ti/", "ketangkasan / kelincahan gerak tangan",
    "Kemampuan bergerak terampil dan lincah, khususnya dengan jari jemari.",
    "Skill in performing tasks with hands or quick mental adaptability.",
    ["Dexterous", "Agility"], ["Agility", "Adroitness", "Nimbleness"], ["Clumsiness", "Awkwardness"],
    "Knitting delicate lace patterns requires patience and manual dexterity.",
    "The violinist showed amazing dexterity across all four strings.")

add("Didactic", "adjective", "C2", "/daɪˈdæk.tɪk/", "bersifat mendidik / menggurui kaku",
    "Bertujuan memberikan ajaran moral, sering kali secara berlebihan.",
    "Intended to instruct or lecture, especially in a moralizing way.",
    ["Didactically", "Instructive"], ["Instructive", "Pedagogic", "Moralizing"], ["Uninformative", "Subtle"],
    "Fables are often didactic stories designed to teach children moral virtues.",
    "Critics felt the movie became too didactic toward the final act.")

add("Diffident", "adjective", "C2", "/ˈdɪf.ɪ.dənt/", "pemalu / rendah diri / kurang percaya diri",
    "Merasa ragu terhadap kemampuan sendiri sehingga enggan menonjolkan diri.",
    "Modest or shy because of a lack of self-confidence.",
    ["Diffidence", "Timid"], ["Timid", "Shy", "Hesitant"], ["Confident", "Assertive"],
    "The diffident pupil whispered his answer nervously to the teacher.",
    "With gentle encouragement from her team, she outgrew her diffident demeanor.")

add("Diffuse", "verb", "C1", "/dɪˈfjuːz/", "menyebarkan partikel / meredakan ketegangan",
    "Menyebar luas ke seluruh ruangan atau menurunkan kadar ketegangan.",
    "Spread widely throughout an area or reduce conflict and friction.",
    ["Diffusion", "Disperse"], ["Disperse", "Scatter", "Disseminate"], ["Concentrate", "Intensify"],
    "The warm smell of baked cookies began to diffuse through the hallway.",
    "A humorous remark helped diffuse the tense dispute between the negotiators.")

add("Digress", "verb", "C1", "/daɪˈɡres/", "menyimpang dari topik pembicaraan",
    "Keluar sejenak dari pokok pembicaraan utama saat berpidato atau menulis.",
    "Leave the main subject temporarily in speech or text.",
    ["Digression", "Stray"], ["Deviate", "Stray", "Wander"], ["Focus", "Adhere"],
    "Allow me to digress for a moment to explain an interesting historical fact.",
    "Good writers avoid digressing into irrelevant background details.")

add("Dilapidated", "adjective", "C1", "/dɪˈlæp.ɪ.deɪ.tɪd/", "bobrok / rusak reyot termakan usia",
    "Gedung atau fasilitas yang rusak parah akibat tidak pernah dirawat.",
    "In a state of disrepair as a result of age or neglect.",
    ["Dilapidation", "Decay"], ["Run-down", "Decaying", "Ramshackle"], ["Pristine", "Maintained"],
    "They restored a dilapidated barn into a modern art studio.",
    "The city demolished several dilapidated cottages near the waterfront.")

add("Dilatory", "adjective", "C2", "/ˈdɪl.ə.tər.i/", "lamban sengaja / mengulur-ulur waktu",
    "Cenderung menunda-nunda tindakan untuk memperlambat proses tertentu.",
    "Slow to act; intended to cause intentional delay.",
    ["Delay", "Procrastinate"], ["Tardy", "Sluggish", "Procrastinating"], ["Prompt", "Expeditious"],
    "The company's dilatory response to customer complaints hurt its image.",
    "Defense lawyers used dilatory maneuvers to buy time before the trial.")

add("Dilemma", "noun", "B2", "/dɪˈlem.ə/", "dilema / pilihan sulit di antara dua hal",
    "Kondisi sulit di mana seseorang harus memilih salah satu dari dua opsi yang sama-sama berat.",
    "A situation requiring a choice between equally unfavorable options.",
    ["Quandary", "Predicament"], ["Predicament", "Quandary", "Perplexity"], ["Solution", "Easy choice"],
    "She faced a painful dilemma between staying near family or studying abroad.",
    "Ethical dilemmas frequently arise in modern biomedical experimentation.")

add("Dilettante", "noun", "C2", "/ˌdɪl.əˈtæn.ti/", "penikmat sambilan / orang belajar sepotong",
    "Orang yang menekuni seni atau ilmu hanya sekadar hobi tanpa pendalaman sejati.",
    "A person with an amateur or superficial interest in an art or topic.",
    ["Amateur", "Dabbler"], ["Amateur", "Dabbler", "Novice"], ["Professional", "Master"],
    "He was considered a dilettante who dabbled in poetry without serious study.",
    "Genuine artists resented being grouped with fashionable society dilettantes.")

add("Diminutive", "adjective", "C1", "/dɪˈmɪn.jə.tɪv/", "mungil / kecil sekali fisiknya",
    "Berukuran tubuh atau bentuk jauh lebih kecil daripada ukuran biasa.",
    "Extremely or remarkably small in physical size.",
    ["Diminish", "Tiny"], ["Tiny", "Miniature", "Petite"], ["Gigantic", "Enormous"],
    "The diminutive Chihuahua barked fiercely at the mail carrier.",
    "Despite his diminutive size, the gymnast performed breathtaking flips.")

add("Discern", "verb", "C1", "/dɪˈsɜːn/", "mengenali / melihat dengan teliti / membedakan",
    "Mampu mengenali atau memahami sesuatu dengan penglihatan atau akal pikiran.",
    "Perceive or recognize something clearly with the senses or intellect.",
    ["Discernment", "Discerning"], ["Perceive", "Distinguish", "Differentiate"], ["Overlook", "Miss"],
    "It was difficult to discern the harbor lights through the thick ocean fog.",
    "A wise leader can discern between sincere criticism and malicious attacks.")

add("Disciple", "noun", "B2", "/dɪˈsaɪ.pəl/", "murid setia / pengikut ajaran guru",
    "Orang yang berguru dan mengabdi pada ajaran seorang tokoh atau pemikir.",
    "A follower or pupil of a philosopher, religious teacher, or leader.",
    ["Discipleship", "Follower"], ["Follower", "Pupil", "Adherent"], ["Leader", "Opponent"],
    "The young sculptor was a dedicated disciple of Auguste Rodin.",
    "Philosophers gathered around Socrates as enthusiastic young disciples.")

add("Disclaim", "verb", "C1", "/dɪsˈkleɪm/", "menyangkal keterlibatan / melepaskan tanggung jawab",
    "Menyatakan tidak bertanggung jawab atau menolak hak kepemilikan atas sesuatu.",
    "Refuse to acknowledge responsibility or claim.",
    ["Disclaimer", "Disown"], ["Deny", "Repudiate", "Renounce"], ["Acknowledge", "Accept"],
    "The airline disclaimed responsibility for items left unattended in the terminal.",
    "The author hurried to disclaim rumors about the cancellation of her next book.")

add("Discomfit", "verb", "C2", "/dɪsˈkʌm.fɪt/", "membuat canggung / membuat salah tingkah",
    "Membuat seseorang merasa gelisah, malu, atau serba salah di depan umum.",
    "Make someone feel uneasy, embarrassed, or confused.",
    ["Discomfiture", "Unnerve"], ["Embarrass", "Disconcert", "Fluster"], ["Reassure", "Soothe"],
    "The hostile questions seemed to discomfit the inexperienced spokesperson.",
    "She was not easily discomfited by blunt comments from the review panel.")

add("Discord", "noun", "C1", "/ˈdɪs.kɔːd/", "perselisihan / ketidaksesuaian nada suara",
    "Pertengkaran atau ketidakharmonisan antarorang, atau kombinasi nada sumbang.",
    "Lack of agreement between people or tension in sound.",
    ["Discordant", "Friction"], ["Strife", "Conflict", "Dissonance"], ["Harmony", "Accord"],
    "Political discord threatened to stall progress on regional development projects.",
    "The modern piece contained brief moments of discord before settling into melody.")

add("Discourse", "noun", "C1", "/ˈdɪs.kɔːs/", "wacana / bahasan ilmiah mendalam",
    "Pembicaraan atau tulisan terstruktur yang membahas topik serius secara luas.",
    "Spoken or written communication or debate on an intellectual topic.",
    ["Discussion", "Debate"], ["Debate", "Dialogue", "Treatise"], ["Silence", "Monologue"],
    "Academic discourse surrounding environmental sustainability has intensified.",
    "The conference offered rich discourse on the future of medical robotics.")

add("Discredit", "verb", "B2", "/dɪˈskred.ɪt/", "mencoreng nama baik / meragukan kebenaran",
    "Merusak reputasi seseorang atau membuktikan bahwa suatu teori tidak benar.",
    "Harm the good reputation of someone or cause doubt on an idea.",
    ["Discredited", "Disgrace"], ["Disgrace", "Disprove", "Tarnish"], ["Honor", "Validate"],
    "Rivals attempted to discredit his scientific discoveries through biased blogs.",
    "New forensic evidence discredited the suspect's original alibi.")

print(f"Total entries so far: {len(entries)}")

