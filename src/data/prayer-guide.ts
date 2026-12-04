// Prayer content separated from scheduling and rendering. Original English meanings; sources retained. Study before prayer; not a complete fiqh manual.
export type Reference=[book:string,number:string];
export type PrayerGuide={title:string;when:string;units:string;note:string;count:number;refs:Reference[]};
type GuideRow=[id:string,title:string,when:string,units:string,note:string,count:number,refs:Reference[]];
const guideRows:GuideRow[]=[
  [
    "night",
    "Night prayer / Tahajjud",
    "After Isha and before true dawn; the final third is especially virtuous. Tahajjud commonly refers to night prayer after sleep.",
    "2 rakʿahs at a time; repeat as able.",
    "No fixed surah is required. Recite calmly, lengthen recitation or prostration as able and make dua in sujud. Do not repeat Witr if already prayed. Leave enough time for Fajr.",
    2,
    [
      [
        "bukhari",
        "990"
      ],
      [
        "bukhari",
        "1145"
      ],
      [
        "bukhari",
        "1120"
      ],
      [
        "muslim",
        "482"
      ]
    ]
  ],
  [
    "witr",
    "Witr",
    "After Isha, before true dawn.",
    "Odd number of rakʿahs; the report describes one rakʿah to conclude the night prayer.",
    "Scholars differ on Witr's status, number, qunut and form. Follow the method taught by your qualified teacher. Do not repeat Witr in one night.",
    1,
    [
      [
        "bukhari",
        "990"
      ],
      [
        "abudawud",
        "1439"
      ]
    ]
  ],
  [
    "fajr-before",
    "Fajr Sunnah",
    "After true dawn (Fajr adhan if correctly timed), before the obligatory Fajr.",
    "2 short rakʿahs.",
    "Al-Kafirun and Al-Ikhlas are a reported option after Al-Fatihah in the first and second rakʿahs respectively. Other authentic recitations exist. Do not delay the congregation or risk missing Fajr.",
    2,
    [
      [
        "muslim",
        "725a"
      ],
      [
        "muslim",
        "726"
      ]
    ]
  ],
  [
    "fajr",
    "Fajr Salah",
    "From true dawn until sunrise.",
    "2 obligatory rakʿahs.",
    "Normally audible recitation for the imam or person praying alone; follow the imam as a congregant.",
    2,
    [
      [
        "bukhari",
        "757"
      ],
      [
        "bukhari",
        "772"
      ]
    ]
  ],
  [
    "duha",
    "Duha Salah",
    "After the sun has risen sufficiently, before its zenith. The app uses a conservative buffer; consult your mosque.",
    "At least 2 rakʿahs.",
    "No specific surah is prescribed.",
    2,
    [
      [
        "muslim",
        "720"
      ],
      [
        "bukhari",
        "1178"
      ]
    ]
  ],
  [
    "dhuhr-before",
    "Sunnah before Dhuhr",
    "After Dhuhr begins, before fard.",
    "2 or 4 rakʿahs are reported.",
    "The example is a pair; follow your taught method. Do not delay fard.",
    2,
    [
      [
        "bukhari",
        "1180"
      ],
      [
        "tirmidhi",
        "415"
      ]
    ]
  ],
  [
    "dhuhr",
    "Dhuhr Salah",
    "After the sun passes its zenith, before Asr.",
    "4 obligatory rakʿahs.",
    "Normally quiet recitation.",
    4,
    [
      [
        "bukhari",
        "759"
      ]
    ]
  ],
  [
    "dhuhr-after",
    "Sunnah after Dhuhr",
    "After actually praying Dhuhr.",
    "2 emphasised Sunnah rakʿahs.",
    "Four are also reported; not four extra on top of the usual two.",
    2,
    [
      [
        "bukhari",
        "1180"
      ],
      [
        "abudawud",
        "1269"
      ]
    ]
  ],
  [
    "asr-before",
    "Voluntary prayer before Asr",
    "After Asr begins and before actually praying fard.",
    "4 voluntary rakʿahs are encouraged in a report graded Hasan.",
    "Follow your taught method. Do not offer ordinary voluntary prayer after Asr.",
    2,
    [
      [
        "tirmidhi",
        "430"
      ]
    ]
  ],
  [
    "asr",
    "Asr Salah",
    "From the calculated Asr start until sunset.",
    "4 obligatory rakʿahs.",
    "Normally quiet recitation. Do not unnecessarily delay until sunset.",
    4,
    [
      [
        "bukhari",
        "759"
      ]
    ]
  ],
  [
    "maghrib-before",
    "Voluntary prayer before Maghrib",
    "After sunset and before the obligatory Maghrib, if time permits.",
    "2 optional rakʿahs.",
    "Scholars differ on this practice. Do not delay the congregation.",
    2,
    [
      [
        "bukhari",
        "1183"
      ]
    ]
  ],
  [
    "maghrib",
    "Maghrib Salah",
    "After sunset, before Isha begins.",
    "3 obligatory rakʿahs.",
    "Normally audible in the first two, quiet in the third.",
    3,
    [
      [
        "bukhari",
        "757"
      ],
      [
        "bukhari",
        "772"
      ]
    ]
  ],
  [
    "maghrib-after",
    "Sunnah after Maghrib",
    "After actually praying Maghrib.",
    "2 emphasised Sunnah rakʿahs.",
    "Pray separately from the fard.",
    2,
    [
      [
        "bukhari",
        "1180"
      ]
    ]
  ],
  [
    "isha",
    "Isha Salah",
    "After Isha begins. Pray before the midpoint of the night where possible; scholars distinguish preferred and later times.",
    "4 obligatory rakʿahs.",
    "Normally audible in the first two, quiet in the last two.",
    4,
    [
      [
        "muslim",
        "612a"
      ],
      [
        "bukhari",
        "757"
      ]
    ]
  ],
  [
    "isha-after",
    "Sunnah after Isha",
    "After actually praying Isha.",
    "2 emphasised Sunnah rakʿahs.",
    "Pray separately from the fard.",
    2,
    [
      [
        "bukhari",
        "1180"
      ]
    ]
  ],
  [
    "friday",
    "Jumuʿah / Dhuhr",
    "At the applicable Friday prayer time.",
    "Jumuʿah: 2 congregational rakʿahs after khutbah; ordinary Dhuhr: 4.",
    "Attend Jumuʿah if required; otherwise pray Dhuhr. Follow your imam. This example uses ordinary Dhuhr and is not a manual for conducting Jumuʿah.",
    4,
    [
      [
        "quran",
        "62:9"
      ],
      [
        "bukhari",
        "757"
      ]
    ]
  ],
  [
    "friday-after",
    "Sunnah after Friday prayer",
    "After actually completing Jumuʿah or Dhuhr.",
    "After Jumuʿah, two at home or four are reported. After ordinary Dhuhr, the usual two Sunnah apply.",
    "Follow your qualified teacher.",
    2,
    [
      [
        "bukhari",
        "1180"
      ],
      [
        "muslim",
        "881a"
      ]
    ]
  ]
];
export const prayerGuides:Record<string,PrayerGuide>=Object.fromEntries(guideRows.map(([id,title,when,units,note,count,refs])=>[id,{title,when,units,note,count,refs}]));
export type Phrase=[title:string,arabic:string,transliteration:string,meaning:string,book:string,reference:string];
export const phrases:Phrase[]=[
  [
    "Opening takbir",
    "اللَّهُ أَكْبَرُ",
    "Allāhu akbar.",
    "Allah is greater.",
    "bukhari",
    "757"
  ],
  [
    "Opening dua",
    "اللَّهُمَّ بَاعِدْ بَيْنِي وَبَيْنَ خَطَايَايَ كَمَا بَاعَدْتَ بَيْنَ الْمَشْرِقِ وَالْمَغْرِبِ، اللَّهُمَّ نَقِّنِي مِنْ خَطَايَايَ كَمَا يُنَقَّى الثَّوْبُ الْأَبْيَضُ مِنَ الدَّنَسِ، اللَّهُمَّ اغْسِلْنِي مِنْ خَطَايَايَ بِالْمَاءِ وَالثَّلْجِ وَالْبَرَدِ",
    "Allāhumma bāʿid baynī wa bayna khaṭāyāya kamā bāʿadta baynal-mashriqi wal-maghrib. Allāhumma naqqinī min khaṭāyāya kamā yunaqqath-thawbul-abyaḍu minad-danas. Allāhummaghsilnī min khaṭāyāya bil-māʾi wath-thalji wal-barad.",
    "O Allah, distance me from my sins as You distanced east from west. Cleanse me of sins as a white garment is cleansed of dirt. Wash away my sins with water, snow and hail.",
    "bukhari",
    "744"
  ],
  [
    "Al-Fatihah",
    "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nالْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ\nالرَّحْمَٰنِ الرَّحِيمِ\nمَالِكِ يَوْمِ الدِّينِ\nإِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ\nاهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ\nصِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ",
    "Bismillāhir-raḥmānir-raḥīm. Al-ḥamdu lillāhi rabbil-ʿālamīn. Ar-raḥmānir-raḥīm. Māliki yawmid-dīn. Iyyāka naʿbudu wa iyyāka nastaʿīn. Ihdinaṣ-ṣirāṭal-mustaqīm. Ṣirāṭalladhīna anʿamta ʿalayhim, ghayril-maghḍūbi ʿalayhim wa laḍ-ḍāllīn.",
    "In Allah’s name, the Most Merciful, the Especially Merciful. Praise belongs to Allah, Lord of all worlds, the Most Merciful, the Especially Merciful, Master of Judgement Day. You alone we worship and You alone we ask for help. Guide us to the straight path, the path of those You favoured, not those who incurred anger or went astray.",
    "quran",
    "1"
  ],
  [
    "Bowing",
    "سُبْحَانَ رَبِّيَ الْعَظِيمِ",
    "Subḥāna rabbiyal-ʿaẓīm.",
    "Glory be to my Lord, the Magnificent.",
    "muslim",
    "772"
  ],
  [
    "Rising",
    "سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ",
    "SamiʿAllāhu liman ḥamidah.",
    "Allah hears the one who praises Him.",
    "bukhari",
    "789"
  ],
  [
    "Praise on rising",
    "رَبَّنَا وَلَكَ الْحَمْدُ",
    "Rabbanā wa lakal-ḥamd.",
    "Our Lord, praise belongs to You.",
    "bukhari",
    "789"
  ],
  [
    "Prostration",
    "سُبْحَانَ رَبِّيَ الْأَعْلَى",
    "Subḥāna rabbiyal-aʿlā.",
    "Glory be to my Lord, the Most High.",
    "muslim",
    "772"
  ],
  [
    "Between prostrations",
    "رَبِّ اغْفِرْ لِي رَبِّ اغْفِرْ لِي",
    "Rabbi ighfir lī, rabbi ighfir lī.",
    "My Lord, forgive me; my Lord, forgive me.",
    "abudawud",
    "874"
  ],
  [
    "Tashahhud",
    "التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ",
    "At-taḥiyyātu lillāhi waṣ-ṣalawātu waṭ-ṭayyibāt. As-salāmu ʿalayka ayyuhan-nabiyyu wa raḥmatullāhi wa barakātuh. As-salāmu ʿalaynā wa ʿalā ʿibādillāhiṣ-ṣāliḥīn. Ashhadu an lā ilāha illAllāh wa ashhadu anna Muḥammadan ʿabduhu wa rasūluh.",
    "All greetings, prayers and pure words belong to Allah. Peace, mercy and blessings of Allah be upon you, O Prophet. Peace be upon us and Allah’s righteous servants. I bear witness that none deserves worship except Allah and that Muhammad is His servant and messenger.",
    "bukhari",
    "831"
  ],
  [
    "Salawat Ibrahimiyyah",
    "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ",
    "Allāhumma ṣalli ʿalā Muḥammadin wa ʿalā āli Muḥammad kamā ṣallayta ʿalā āli Ibrāhīm innaka ḥamīdun majīd. Allāhumma bārik ʿalā Muḥammadin wa ʿalā āli Muḥammad kamā bārakta ʿalā āli Ibrāhīm innaka ḥamīdun majīd.",
    "O Allah, send blessings upon Muhammad and his family as You sent blessings upon Ibrahim’s family. You are Praiseworthy, Glorious. O Allah, bless Muhammad and his family as You blessed Ibrahim’s family. You are Praiseworthy, Glorious.",
    "bukhari",
    "3370"
  ],
  [
    "Refuge before salam",
    "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ جَهَنَّمَ وَمِنْ عَذَابِ الْقَبْرِ وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ وَمِنْ شَرِّ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ",
    "Allāhumma innī aʿūdhu bika min ʿadhābi jahannama wa min ʿadhābil-qabri wa min fitnatil-maḥyā wal-mamāti wa min sharri fitnatil-masīḥid-dajjāl.",
    "O Allah, I seek refuge in You from Hell’s punishment, the punishment of the grave, the trials of life and death, and the evil trial of the false messiah.",
    "muslim",
    "588a"
  ],
  [
    "Salam",
    "السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ",
    "As-salāmu ʿalaykum wa raḥmatullāh.",
    "Peace and Allah’s mercy be upon you.",
    "abudawud",
    "996"
  ],
  [
    "Al-Kafirun",
    "قُلْ يَا أَيُّهَا الْكَافِرُونَ\nلَا أَعْبُدُ مَا تَعْبُدُونَ\nوَلَا أَنْتُمْ عَابِدُونَ مَا أَعْبُدُ\nوَلَا أَنَا عَابِدٌ مَا عَبَدْتُمْ\nوَلَا أَنْتُمْ عَابِدُونَ مَا أَعْبُدُ\nلَكُمْ دِينُكُمْ وَلِيَ دِينِ",
    "Qul yā ayyuhal-kāfirūn. Lā aʿbudu mā taʿbudūn. Wa lā antum ʿābidūna mā aʿbud. Wa lā ana ʿābidun mā ʿabadtum. Wa lā antum ʿābidūna mā aʿbud. Lakum dīnukum wa liya dīn.",
    "Say: O disbelievers, I do not worship what you worship, nor do you worship what I worship. I will not worship what you worshipped, nor will you worship what I worship. You have your religion and I have mine.",
    "quran",
    "109"
  ],
  [
    "Al-Ikhlas",
    "قُلْ هُوَ اللَّهُ أَحَدٌ\nاللَّهُ الصَّمَدُ\nلَمْ يَلِدْ وَلَمْ يُولَدْ\nوَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ",
    "Qul huwAllāhu aḥad. Allāhuṣ-ṣamad. Lam yalid wa lam yūlad. Wa lam yakun lahu kufuwan aḥad.",
    "Say: He is Allah, One. Allah, the One all depend upon. He neither begets nor was born, and none is comparable to Him.",
    "quran",
    "112"
  ]
];
export const steps:[title:string,instructions:string,phraseIndices:number[]][]=[
  [
    "Prepare & begin",
    "Have wudu, face the qiblah, cover appropriately and intend the prayer in your heart. Stand if able. Raise your hands and begin with takbir. No spoken intention is prescribed here.",
    [
      0
    ]
  ],
  [
    "Opening supplication (optional)",
    "After the opening takbir, before Qur’an. This is one reported wording; alternatives exist.",
    [
      1
    ]
  ],
  [
    "Standing & Qur’an",
    "Recite Al-Fatihah, then Amin. Recite another portion of Qur’an in the first two rakʿahs. Al-Fatihah alone in later fard rakʿahs is reported (Bukhari 759). Follow your imam and teacher on recitation as a follower.",
    [
      2
    ]
  ],
  [
    "Rukuʿ",
    "Say Allāhu akbar as you bow, become still, then glorify Allah. Repeating three times is a common practice.",
    [
      3
    ]
  ],
  [
    "Rise from bowing",
    "Stand upright and settle. The imam or individual says the first phrase; a follower responds with praise, according to the taught method.",
    [
      4,
      5
    ]
  ],
  [
    "First sujud",
    "Say Allāhu akbar as you descend into prostration. Be still and glorify Allah; you may also supplicate.",
    [
      6
    ]
  ],
  [
    "Sit, then second sujud",
    "Say Allāhu akbar, sit calmly and ask forgiveness. Say Allāhu akbar and make a second prostration with its glorification. This completes a rakʿah. Stand for the next if applicable.",
    [
      7
    ]
  ],
  [
    "Tashahhud",
    "Sit after the second rakʿah and in the final sitting. In a three- or four-rakʿah prayer, rise after the first sitting according to your taught method.",
    [
      8
    ]
  ],
  [
    "Final sitting & salawat",
    "In the last sitting, send blessings upon the Prophet ﷺ. One authentic wording follows.",
    [
      9
    ]
  ],
  [
    "Dua before salam",
    "Seek refuge from these four trials before ending the prayer. Other authentic duas may also be made.",
    [
      10
    ]
  ],
  [
    "End the prayer",
    "Give salam to the right and left according to the taught method (Muslim 582). Return to the app after actually praying.",
    [
      11
    ]
  ]
];
