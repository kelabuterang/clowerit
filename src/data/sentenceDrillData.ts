import { SentenceDrillItem } from '../types';

export const SENTENCE_DRILL_LIST: SentenceDrillItem[] = [
  {
    id: 'snt-1',
    indonesian: 'Sebuah studi baru mengungkapkan bahwa simpanse suka mengikuti tren sosial.',
    targetEnglish: 'A new study reveals that chimpanzees like to follow social trends.',
    acceptedVariations: [
      'A new study reveals that chimpanzees love to follow social trends.',
      'A recent study reveals that chimpanzees like to follow social trends.',
      'A new study shows that chimpanzees like to follow social trends.',
      'A recent study shows that chimpanzees love following social trends.'
    ],
    level: 'Beginner',
    grammarTopic: 'Simple Present Tense & Noun Clause (That-clause)',
    grammarExplanation: 'Gunakan Simple Present (S + V1/V-s) untuk fakta umum ilmiah (study reveals...). Klausa pelengkap diawali konjungsi "that" diikuti subjek jamak (chimpanzees like...).',
    vocabHints: [
      { indonesian: 'Studi baru', english: 'New study', type: 'Noun Phrase' },
      { indonesian: 'Mengungkapkan', english: 'Reveals / shows', type: 'Verb' },
      { indonesian: 'Simpanse', english: 'Chimpanzees', type: 'Noun (plural)' },
      { indonesian: 'Mengikuti tren sosial', english: 'Follow social trends', type: 'Verb Phrase' }
    ]
  },
  {
    id: 'snt-2',
    indonesian: 'Jika suhu global terus meningkat, gelombang panas akan menjadi jauh lebih mematikan.',
    targetEnglish: 'If global temperatures continue to rise, heatwaves will become much deadlier.',
    acceptedVariations: [
      'If global temperatures keep rising, heat waves will become far deadlier.',
      'If global temperature continues to rise, heatwaves will become much more deadly.',
      'If global temperatures continue rising, heat waves will be much more deadly.'
    ],
    level: 'Intermediate',
    grammarTopic: 'Conditional Sentence Type 1 (Real in Present/Future)',
    grammarExplanation: 'Rumus Conditional Type 1: [If + Simple Present (S + V1/V-s), S + will + V1]. Digunakan untuk menyatakan kemungkinan nyata di masa depan.',
    vocabHints: [
      { indonesian: 'Suhu global', english: 'Global temperatures', type: 'Noun Phrase' },
      { indonesian: 'Terus meningkat', english: 'Continue to rise / keep rising', type: 'Verb' },
      { indonesian: 'Gelombang panas', english: 'Heatwaves / heat waves', type: 'Noun' },
      { indonesian: 'Jauh lebih mematikan', english: 'Much deadlier / far more deadly', type: 'Comparative Adj' }
    ]
  },
  {
    id: 'snt-3',
    indonesian: 'Spons biodegradable tersebut dibuat dari tulang cumi-cumi dan serat kapas organik.',
    targetEnglish: 'The biodegradable sponge was made from squid bones and organic cotton fibers.',
    acceptedVariations: [
      'The biodegradable sponge is made of squid bones and organic cotton fiber.',
      'The biodegradable sponge was created from squid bones and organic cotton fibers.',
      'The biodegradable sponge is made from squid bones and cotton fibers.'
    ],
    level: 'Intermediate',
    grammarTopic: 'Passive Voice (Simple Past / Present: be + V3)',
    grammarExplanation: 'Rumus Passive Voice: [Subjek + be (is/was) + V3 (made/created) + by/from...]. Digunakan ketika fokus kalimat berada pada objek/hasil buatan.',
    vocabHints: [
      { indonesian: 'Spons ramah lingkungan', english: 'Biodegradable sponge', type: 'Noun Phrase' },
      { indonesian: 'Dibuat dari', english: 'Made from / made of', type: 'Passive Verb' },
      { indonesian: 'Tulang cumi-cumi', english: 'Squid bones', type: 'Noun Phrase' },
      { indonesian: 'Serat kapas organik', english: 'Organic cotton fibers', type: 'Noun Phrase' }
    ]
  },
  {
    id: 'snt-4',
    indonesian: 'Para ilmuwan telah menemukan bahwa bernapas melalui hidung dapat menurunkan tekanan darah.',
    targetEnglish: 'Scientists have found that breathing through the nose can lower blood pressure.',
    acceptedVariations: [
      'Scientists have discovered that nasal breathing can lower blood pressure.',
      'Researchers have found that breathing through the nose can reduce blood pressure.',
      'Scientists have discovered that breathing through your nose can decrease blood pressure.'
    ],
    level: 'Intermediate',
    grammarTopic: 'Present Perfect Tense & Gerund as Subject',
    grammarExplanation: 'Rumus Present Perfect: [S + have/has + V3 (have found)]. Pada anak kalimat, "breathing through the nose" berfungsi sebagai Gerund Subject (V-ing sebagai nomina).',
    vocabHints: [
      { indonesian: 'Para ilmuwan', english: 'Scientists / researchers', type: 'Noun (plural)' },
      { indonesian: 'Telah menemukan', english: 'Have found / have discovered', type: 'Present Perfect' },
      { indonesian: 'Bernapas melalui hidung', english: 'Breathing through the nose / nasal breathing', type: 'Gerund Phrase' },
      { indonesian: 'Menurunkan tekanan darah', english: 'Lower blood pressure', type: 'Verb Phrase' }
    ]
  },
  {
    id: 'snt-5',
    indonesian: 'Meskipun sebagian besar plastik sulit terurai, mikroba tertentu mampu mendegradasi polimer sintetis.',
    targetEnglish: 'Although most plastics are hard to decompose, certain microbes are able to degrade synthetic polymers.',
    acceptedVariations: [
      'Although most plastic is difficult to decompose, certain microbes can degrade synthetic polymers.',
      'Even though most plastics are difficult to degrade, specific microbes are capable of breaking down synthetic polymers.',
      'Although most plastics are hard to break down, certain bacteria can degrade synthetic polymers.'
    ],
    level: 'Advanced',
    grammarTopic: 'Concessive Clause (Although / Even though)',
    grammarExplanation: 'Rumus Concessive Clause: [Although + Clause (S + V), Main Clause (S + V)]. Menghubungkan dua klausa yang bertentangan atau menyatakan konsesi.',
    vocabHints: [
      { indonesian: 'Meskipun', english: 'Although / Even though', type: 'Conjunction' },
      { indonesian: 'Sulit terurai', english: 'Hard to decompose / difficult to break down', type: 'Adjective Phrase' },
      { indonesian: 'Mikroba tertentu', english: 'Certain microbes / specific microbes', type: 'Noun Phrase' },
      { indonesian: 'Mendegradasi polimer sintetis', english: 'Degrade synthetic polymers', type: 'Verb Phrase' }
    ]
  },
  {
    id: 'snt-6',
    indonesian: 'Kita harus tidur cukup setiap malam agar otak kita dapat membersihkan racun metabolisme.',
    targetEnglish: 'We should get enough sleep every night so that our brain can clear metabolic toxins.',
    acceptedVariations: [
      'We must get enough sleep every night so that our brain can flush out metabolic toxins.',
      'We have to sleep enough every night in order that our brain can remove metabolic waste.',
      'We should sleep adequately every night so that our brains can eliminate metabolic toxins.'
    ],
    level: 'Intermediate',
    grammarTopic: 'Modals of Necessity (Should/Must) & Purpose Clause (So that)',
    grammarExplanation: 'Gunakan modal "should/must + V1" untuk keharusan/anjuran. Konjungsi "so that + clause (can + V1)" digunakan untuk menyatakan tujuan (purpose).',
    vocabHints: [
      { indonesian: 'Harus tidur cukup', english: 'Should get enough sleep / must sleep enough', type: 'Modal Phrase' },
      { indonesian: 'Agar / supaya', english: 'So that / in order that', type: 'Conjunction of Purpose' },
      { indonesian: 'Membersihkan racun metabolisme', english: 'Clear metabolic toxins / flush out waste', type: 'Verb Phrase' }
    ]
  },
  {
    id: 'snt-7',
    indonesian: 'Remaja yang membatasi penggunaan media sosial cenderung memiliki kualitas tidur yang lebih baik.',
    targetEnglish: 'Teens who limit their social media use tend to have better sleep quality.',
    acceptedVariations: [
      'Teenagers who limit social media usage tend to have better sleep quality.',
      'Teens who reduce their social media use are likely to have better sleep quality.',
      'Adolescents who restrict social media use tend to get better sleep.'
    ],
    level: 'Advanced',
    grammarTopic: 'Relative / Adjective Clause with "Who" as Subject',
    grammarExplanation: 'Rumus Relative Clause: [Noun (Teens) + who + V (limit...) + Main Predicate (tend to have...)]. Relative pronoun "who" merujuk pada subjek manusia.',
    vocabHints: [
      { indonesian: 'Remaja', english: 'Teens / teenagers / adolescents', type: 'Noun' },
      { indonesian: 'Yang membatasi penggunaan media sosial', english: 'Who limit social media use', type: 'Relative Clause' },
      { indonesian: 'Cenderung memiliki', english: 'Tend to have', type: 'Verb Phrase' },
      { indonesian: 'Kualitas tidur lebih baik', english: 'Better sleep quality', type: 'Noun Phrase' }
    ]
  },
  {
    id: 'snt-8',
    indonesian: 'Jika perusahaan berinovasi secara berkelanjutan, kecerdasan buatan akan menciptakan lebih banyak lapangan kerja baru.',
    targetEnglish: 'If companies innovate sustainably, artificial intelligence will create more new jobs.',
    acceptedVariations: [
      'If companies continue to innovate, AI will create more new jobs.',
      'If businesses innovate continuously, artificial intelligence will generate more new employment opportunities.',
      'If companies innovate sustainably, AI will produce more new jobs.'
    ],
    level: 'Intermediate',
    grammarTopic: 'Conditional Sentence & Adverb of Manner (Sustainably)',
    grammarExplanation: 'Conditional Type 1 memadukan klausul syarat "If companies innovate (V1)..." dengan klausa hasil "AI will create (will + V1)...". Gunakan adverb of manner "-ly" untuk menerangkan kata kerja.',
    vocabHints: [
      { indonesian: 'Perusahaan berinovasi', english: 'Companies innovate', type: 'Subject + Verb' },
      { indonesian: 'Secara berkelanjutan', english: 'Sustainably / continuously', type: 'Adverb' },
      { indonesian: 'Kecerdasan buatan', english: 'Artificial intelligence / AI', type: 'Noun' },
      { indonesian: 'Menciptakan lapangan kerja baru', english: 'Create new jobs', type: 'Verb Phrase' }
    ]
  },
  {
    id: 'snt-9',
    indonesian: 'Kota pesisir menghadapi risiko banjir yang lebih tinggi karena tanahnya terus mengalami penurunan.',
    targetEnglish: 'Coastal cities face higher flood risks because the land continues to subside.',
    acceptedVariations: [
      'Coastal cities face higher flood risks because their ground is constantly sinking.',
      'Coastal cities are facing higher risk of flooding because the land keeps sinking.',
      'Coastal cities face higher flood risks due to continuous land subsidence.'
    ],
    level: 'Advanced',
    grammarTopic: 'Cause & Effect Clause (Because + Clause vs Due to + Noun)',
    grammarExplanation: 'Gunakan "because + Subject + Verb" (because the land continues to subside) atau "due to + Noun Phrase" (due to land subsidence) untuk menyatakan sebab akibat.',
    vocabHints: [
      { indonesian: 'Kota pesisir', english: 'Coastal cities', type: 'Noun Phrase' },
      { indonesian: 'Menghadapi risiko banjir', english: 'Face higher flood risks', type: 'Verb Phrase' },
      { indonesian: 'Karena', english: 'Because / due to', type: 'Conjunction' },
      { indonesian: 'Mengalami penurunan tanah', english: 'Subside / sink / undergo subsidence', type: 'Verb' }
    ]
  },
  {
    id: 'snt-10',
    indonesian: 'Orang yang memiliki kepribadian terbuka dan mandiri sering dianggap keren oleh lingkungan mereka.',
    targetEnglish: 'People who have open and autonomous personalities are often considered cool by their peers.',
    acceptedVariations: [
      'People who have open and autonomous personalities are often regarded as cool by their environment.',
      'Individuals who are open and independent are often seen as cool by their peers.',
      'People who possess open and autonomous traits are often considered cool.'
    ],
    level: 'Advanced',
    grammarTopic: 'Passive Voice with Adverb of Frequency (are often considered)',
    grammarExplanation: 'Pola kalimat: [S (People who...) + are (to be) + often (adverb) + considered (V3) + by agent]. Menggabungkan relative clause dan passive voice.',
    vocabHints: [
      { indonesian: 'Orang yang memiliki kepribadian terbuka', english: 'People who have open personalities', type: 'Relative Clause' },
      { indonesian: 'Mandiri', english: 'Autonomous / independent', type: 'Adjective' },
      { indonesian: 'Sering dianggap', english: 'Are often considered / regarded as', type: 'Passive Phrase' },
      { indonesian: 'Lingkungan / teman sebaya', english: 'Their peers / environment', type: 'Noun' }
    ]
  }
];
