export type Recitation = {
    id: string;
    title: string;
    cat: string;
    arab: string;
    latin: string;
    translation: string;
    book: string;
    num: string;
    n: number | null;
    note: string;
    grade: string;
    review: string;
    sourceUrl?: string;
};
export type RecitationFields = [
    title: string,
    cat: string,
    arab: string,
    latin: string,
    translation: string,
    book: string,
    num: string,
    n: number | null,
    note: string,
    grade?: string | null,
];
export type AddRecitation = (id: string, ...fields: RecitationFields) => void;
const refs: Record<string, string> = {
    ibnmajah: "Sunan Ibn Majah",
    quran: "Qur’an",
    bukhari: "Sahih al-Bukhari",
    muslim: "Sahih Muslim",
    tirmidhi: "Jamiʿ al-Tirmidhi",
    abudawud: "Sunan Abi Dawud",
};
const db: Recitation[] = [];
function requireDua(id: string): Recitation {
    const item = db.find((d) => d.id === id);
    if (!item) throw new Error("Missing source recitation: " + id);
    return item;
}
function dua(
    id: string,
    title: string,
    cat: string,
    arab: string,
    latin: string,
    translation: string,
    book: string,
    num: string,
    n: number | null,
    note: string,
    grade?: string | null,
) {
    db.push({
        id,
        title,
        cat,
        arab,
        latin,
        translation,
        book,
        num,
        n,
        note,
        grade:
            grade ||
            (book === "bukhari" || book === "muslim"
                ? "Sahih (collection)"
                : "Grading needs review"),
        review: "pending",
    });
}
dua(
    "wake",
    "Upon waking",
    "Everyday",
    "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ",
    "Alḥamdu lillāhi alladhī aḥyānā baʿda mā amātanā wa ilayhi an-nushūr.",
    "Praise belongs to Allah who restored us to life after causing us to die; to Him is the resurrection.",
    "bukhari",
    "6312",
    null,
    "When waking from sleep.",
);
dua(
    "sleep",
    "Before sleep",
    "Sleep",
    "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا",
    "Bismika Allāhumma amūtu wa aḥyā.",
    "In Your name, O Allah, I die and live.",
    "bukhari",
    "6324",
    null,
    "When lying down to sleep.",
);
dua(
    "toilet",
    "Before entering the bathroom",
    "Everyday",
    "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ",
    "Allāhumma innī aʿūdhu bika mina al-khubuthi wal-khabāʾith.",
    "O Allah, I seek Your protection from male and female devils.",
    "bukhari",
    "142",
    null,
    "Before entering the place of relieving oneself.",
);
dua(
    "exittoilet",
    "After leaving the bathroom",
    "Everyday",
    "غُفْرَانَكَ",
    "Ghufrānak.",
    "I seek Your forgiveness.",
    "abudawud",
    "30",
    null,
    "After leaving the bathroom.",
    "Sahih (al-Albani; verify before publication)",
);
dua(
    "mosquein",
    "Entering the mosque",
    "Everyday",
    "اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ",
    "Allāhumma iftaḥ lī abwāba raḥmatik.",
    "O Allah, open for me the doors of Your mercy.",
    "muslim",
    "713a",
    null,
    "When entering the mosque.",
);
dua(
    "mosqueout",
    "Leaving the mosque",
    "Everyday",
    "اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ",
    "Allāhumma innī asʾaluka min faḍlik.",
    "O Allah, I ask You for Your bounty.",
    "muslim",
    "713a",
    null,
    "When leaving the mosque.",
);
dua(
    "adhan",
    "After the Adhan",
    "Before Salah",
    "اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ وَالصَّلَاةِ الْقَائِمَةِ آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ",
    "Allāhumma rabba hādhihi ad-daʿwati at-tāmmah waṣ-ṣalāti al-qāʾimah, āti Muḥammadan al-wasīlata wal-faḍīlah, wabʿathhu maqāman maḥmūdan alladhī waʿadtah.",
    "O Allah, Lord of this perfect call and established prayer, grant Muhammad the means and excellence, and raise him to the praised station You promised him.",
    "bukhari",
    "614",
    null,
    "After hearing the Adhan.",
);
dua(
    "forgive",
    "Seeking forgiveness",
    "After Salah",
    "أَسْتَغْفِرُ اللَّهَ",
    "Astaghfirullāh.",
    "I seek Allah’s forgiveness.",
    "muslim",
    "591",
    3,
    "Immediately following the obligatory prayer.",
);
dua(
    "peace",
    "Allah is Peace",
    "After Salah",
    "اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ",
    "Allāhumma anta as-salāmu wa minka as-salām, tabārakta yā dhal-jalāli wal-ikrām.",
    "O Allah, You are Peace and peace comes from You. Blessed are You, Possessor of majesty and honour.",
    "muslim",
    "591",
    null,
    "After seeking forgiveness three times following Salah.",
);
dua(
    "subhan",
    "Glorify Allah",
    "After Salah",
    "سُبْحَانَ اللَّهِ",
    "Subḥānallāh.",
    "Glory be to Allah.",
    "muslim",
    "597a",
    33,
    "One authentic post-Salah sequence: 33, 33, 33, then the declaration of oneness.",
);
dua(
    "hamd",
    "Praise Allah",
    "After Salah",
    "الْحَمْدُ لِلَّهِ",
    "Alḥamdu lillāh.",
    "All praise belongs to Allah.",
    "muslim",
    "597a",
    33,
    "Continue the same post-Salah sequence.",
);
dua(
    "takbir",
    "Magnify Allah",
    "After Salah",
    "اللَّهُ أَكْبَرُ",
    "Allāhu akbar.",
    "Allah is greater.",
    "muslim",
    "597a",
    33,
    "Continue the same post-Salah sequence.",
);
dua(
    "tahlil",
    "Complete the remembrance",
    "After Salah",
    "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    "Lā ilāha illallāhu waḥdahu lā sharīka lah, lahul-mulku wa lahul-ḥamd, wa huwa ʿalā kulli shayʾin qadīr.",
    "None is worthy of worship except Allah alone, without partner. His is the dominion and praise; He has power over everything.",
    "muslim",
    "597a",
    1,
    "Completes the preceding 33/33/33 sequence.",
);
dua(
    "morningPraise",
    "Glorification and praise",
    "Morning / evening",
    "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
    "Subḥānallāhi wa biḥamdih.",
    "Glory and praise belong to Allah.",
    "muslim",
    "2692",
    100,
    "Morning and evening; read the source for the virtue.",
);
dua(
    "sayyid",
    "Master supplication for forgiveness",
    "Morning / evening",
    "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ وَأَبُوءُ لَكَ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",
    "Allāhumma anta rabbī lā ilāha illā anta, khalaqtanī wa anā ʿabduka, wa anā ʿalā ʿahdika wa waʿdika mā istaṭaʿtu, aʿūdhu bika min sharri mā ṣanaʿtu, abūʾu laka biniʿmatika ʿalayya wa abūʾu laka bidhanbī, faghfir lī fa innahu lā yaghfiru adh-dhunūba illā anta.",
    "O Allah, You are my Lord; none deserves worship but You. You created me and I am Your servant. I uphold Your covenant and promise as best I can. I seek refuge in You from my wrongs. I acknowledge Your favour and my sin, so forgive me, for only You forgive sins.",
    "bukhari",
    "6306",
    null,
    "Recited with conviction during the day and night.",
);
dua(
    "sleepSub",
    "Glorify Allah before sleep",
    "Sleep",
    "سُبْحَانَ اللَّهِ",
    "Subḥānallāh.",
    "Glory be to Allah.",
    "bukhari",
    "5361",
    33,
    "Part of the bedtime remembrance taught to Fatimah.",
);
dua(
    "sleepHamd",
    "Praise Allah before sleep",
    "Sleep",
    "الْحَمْدُ لِلَّهِ",
    "Alḥamdu lillāh.",
    "All praise belongs to Allah.",
    "bukhari",
    "5361",
    33,
    "Part of the bedtime remembrance.",
);
dua(
    "sleepTak",
    "Magnify Allah before sleep",
    "Sleep",
    "اللَّهُ أَكْبَرُ",
    "Allāhu akbar.",
    "Allah is greater.",
    "bukhari",
    "5361",
    34,
    "Part of the bedtime remembrance.",
);
dua(
    "food",
    "Before eating",
    "Everyday",
    "بِسْمِ اللَّهِ",
    "Bismillāh.",
    "In the name of Allah.",
    "bukhari",
    "5376",
    null,
    "Say Allah’s name, eat with the right hand and from what is near you.",
);
dua(
    "ruku",
    "Remembrance in Ruku",
    "Within Salah",
    "سُبْحَانَ رَبِّيَ الْعَظِيمِ",
    "Subḥāna rabbiyal-ʿaẓīm.",
    "Glory be to my Lord, the Magnificent.",
    "muslim",
    "772",
    null,
    "While bowing; no fixed count imposed by this reader.",
);
dua(
    "sujud",
    "Remembrance in Sujood",
    "Within Salah",
    "سُبْحَانَ رَبِّيَ الْأَعْلَى",
    "Subḥāna rabbiyal-aʿlā.",
    "Glory be to my Lord, the Most High.",
    "muslim",
    "772",
    null,
    "While prostrating. You may also make supplication; see Muslim 482.",
);
dua(
    "between",
    "Between the two prostrations",
    "Within Salah",
    "رَبِّ اغْفِرْ لِي رَبِّ اغْفِرْ لِي",
    "Rabbi ighfir lī, rabbi ighfir lī.",
    "My Lord, forgive me; my Lord, forgive me.",
    "abudawud",
    "874",
    null,
    "An authentic reported wording between prostrations.",
    "Sahih (al-Albani; verify before publication)",
);
dua(
    "salawat",
    "Send blessings upon the Prophet ﷺ",
    "Friday",
    "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ",
    "Allāhumma ṣalli ʿalā Muḥammad.",
    "O Allah, send blessings upon Muhammad.",
    "abudawud",
    "1047",
    null,
    "General salawat wording; the report encourages increasing blessings on Friday without a fixed count.",
    "Sahih (al-Albani; verify before publication)",
);
dua(
    "refuge",
    "Seeking refuge before Taslim",
    "Within Salah",
    "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ جَهَنَّمَ وَمِنْ عَذَابِ الْقَبْرِ وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ وَمِنْ شَرِّ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ",
    "Allāhumma innī aʿūdhu bika min ʿadhābi jahannam, wa min ʿadhābil-qabr, wa min fitnatil-maḥyā wal-mamāt, wa min sharri fitnatil-masīḥid-dajjāl.",
    "O Allah, protect me from the punishment of Hell and the grave, the trials of life and death, and the evil trial of the False Messiah.",
    "muslim",
    "588a",
    null,
    "After the final Tashahhud, before Taslim.",
);

function quran(
    id: string,
    title: string,
    cat: string,
    arab: string,
    latin: string,
    meaning: string,
    num: string,
    n: number | null,
    note: string,
    evidence: string,
) {
    dua(id, title, cat, arab, latin, meaning, "quran", num, n, note, "Qur’an · " + evidence);
}
quran(
    "kursi",
    "Ayat al-Kursi",
    "Night recitation",
    "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ وَلَا يَئُودُهُ حِفْظُهُمَا وَهُوَ الْعَلِيُّ الْعَظِيمُ",
    "Allāhu lā ilāha illā huwa al-ḥayyul-qayyūm. Lā taʾkhudhuhu sinatun wa lā nawm. Lahu mā fis-samāwāti wa mā fil-arḍ. Man dhal-ladhī yashfaʿu ʿindahu illā bi-idhnih. Yaʿlamu mā bayna aydīhim wa mā khalfahum. Wa lā yuḥīṭūna bi-shayʾin min ʿilmihi illā bimā shāʾ. Wasiʿa kursiyyuhus-samāwāti wal-arḍ. Wa lā yaʾūduhu ḥifẓuhumā wa huwal-ʿaliyyul-ʿaẓīm.",
    "Allah: there is no deity worthy of worship except Him, the Ever-Living, the Sustainer. Neither drowsiness nor sleep overtakes Him. Everything in the heavens and earth belongs to Him. Who can intercede with Him except by His permission? He knows what lies before them and behind them. They grasp none of His knowledge except what He wills. His Kursi encompasses the heavens and earth. Preserving them does not tire Him. He is the Most High, the Magnificent.",
    "2:255",
    null,
    "Before sleeping.",
    "Bedtime practice: Sahih al-Bukhari 2311 (Sahih)",
);
quran(
    "ikhlas",
    "Surah Al-Ikhlas",
    "Night recitation",
    "قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ",
    "Qul huwallāhu aḥad. Allāhuṣ-ṣamad. Lam yalid wa lam yūlad. Wa lam yakun lahu kufuwan aḥad.",
    "Say: He is Allah, One. Allah, the One on whom all depend. He neither begets nor was begotten. None is comparable to Him.",
    "112:1–4",
    null,
    "For bedtime, recite all three surahs as a set, then blow into cupped hands and wipe the body; repeat the entire routine three times.",
    "Sahih al-Bukhari 5017 (Sahih)",
);
quran(
    "falaq",
    "Surah Al-Falaq",
    "Night recitation",
    "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا خَلَقَ ۝ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ",
    "Qul aʿūdhu birabbil-falaq. Min sharri mā khalaq. Wa min sharri ghāsiqin idhā waqab. Wa min sharrin-naffāthāti fil-ʿuqad. Wa min sharri ḥāsidin idhā ḥasad.",
    "Say: I seek refuge in the Lord of daybreak, from the evil of what He created, from the evil of darkness when it settles, from the evil of those who blow on knots, and from the evil of an envier when he envies.",
    "113:1–5",
    null,
    "Part of the three-surah bedtime routine.",
    "Sahih al-Bukhari 5017 (Sahih)",
);
quran(
    "nas",
    "Surah An-Nas",
    "Night recitation",
    "قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ",
    "Qul aʿūdhu birabbin-nās. Malikin-nās. Ilāhin-nās. Min sharril-waswāsil-khannās. Alladhī yuwaswisu fī ṣudūrin-nās. Minal-jinnati wan-nās.",
    "Say: I seek refuge in the Lord of humanity, the King of humanity, the God of humanity, from the evil of the whisperer who withdraws, who whispers into human hearts, from among jinn and humans.",
    "114:1–6",
    null,
    "Part of the three-surah bedtime routine.",
    "Sahih al-Bukhari 5017 (Sahih)",
);
quran(
    "baqarah285",
    "Al-Baqarah · verse 285",
    "Night recitation",
    "آمَنَ الرَّسُولُ بِمَا أُنْزِلَ إِلَيْهِ مِنْ رَبِّهِ وَالْمُؤْمِنُونَ كُلٌّ آمَنَ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ لَا نُفَرِّقُ بَيْنَ أَحَدٍ مِنْ رُسُلِهِ وَقَالُوا سَمِعْنَا وَأَطَعْنَا غُفْرَانَكَ رَبَّنَا وَإِلَيْكَ الْمَصِيرُ",
    "Āmanar-rasūlu bimā unzila ilayhi min rabbihi wal-muʾminūn. Kullun āmana billāhi wa malāʾikatihi wa kutubihi wa rusulih. Lā nufarriqu bayna aḥadin min rusulih. Wa qālū samiʿnā wa aṭaʿnā, ghufrānaka rabbanā wa ilaykal-maṣīr.",
    "The Messenger believes in what was sent down to him from his Lord, as do the believers. All believe in Allah, His angels, His books and His messengers. We make no distinction between any of His messengers. They say: We hear and obey. Grant us Your forgiveness, our Lord; to You is the return.",
    "2:285",
    null,
    "Recite this and the following verse at night.",
    "Sahih al-Bukhari 5009 (Sahih)",
);
quran(
    "baqarah286",
    "Al-Baqarah · verse 286",
    "Night recitation",
    "لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا اكْتَسَبَتْ رَبَّنَا لَا تُؤَاخِذْنَا إِنْ نَسِينَا أَوْ أَخْطَأْنَا رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَا إِصْرًا كَمَا حَمَلْتَهُ عَلَى الَّذِينَ مِنْ قَبْلِنَا رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِ وَاعْفُ عَنَّا وَاغْفِرْ لَنَا وَارْحَمْنَا أَنْتَ مَوْلَانَا فَانْصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ",
    "Lā yukallifullāhu nafsan illā wusʿahā. Lahā mā kasabat wa ʿalayhā maktasabat. Rabbanā lā tuʾākhidhnā in nasīnā aw akhṭaʾnā. Rabbanā wa lā taḥmil ʿalaynā iṣran kamā ḥamaltahu ʿalal-ladhīna min qablinā. Rabbanā wa lā tuḥammilnā mā lā ṭāqata lanā bih. Waʿfu ʿannā waghfir lanā warḥamnā. Anta mawlānā fanṣurnā ʿalal-qawmil-kāfirīn.",
    "Allah does not burden a soul beyond its capacity. It receives the good it earns and bears the evil it earns. Our Lord, do not hold us accountable if we forget or err. Our Lord, do not lay upon us a burden like that laid upon those before us. Our Lord, do not burden us with what we cannot bear. Pardon us, forgive us and have mercy on us. You are our Protector, so grant us victory over the disbelieving people.",
    "2:286",
    null,
    "Recite together with verse 285 at night.",
    "Sahih al-Bukhari 5009 (Sahih)",
);
dua(
    "fourwords",
    "Four beloved words",
    "Additional dhikr",
    "سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلَهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ",
    "Subḥānallāhi wal-ḥamdu lillāhi wa lā ilāha illallāhu wallāhu akbar.",
    "Glory be to Allah, praise belongs to Allah, none deserves worship except Allah, and Allah is greater.",
    "muslim",
    "2695",
    null,
    "General remembrance; no specific time or count assigned here.",
);
dua(
    "juwayriyah",
    "Morning remembrance taught to Juwayriyah",
    "Additional dhikr",
    "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ عَدَدَ خَلْقِهِ وَرِضَا نَفْسِهِ وَزِنَةَ عَرْشِهِ وَمِدَادَ كَلِمَاتِهِ",
    "Subḥānallāhi wa biḥamdihi ʿadada khalqihi wa riḍā nafsihi wa zinata ʿarshihi wa midāda kalimātih.",
    "Glory and praise belong to Allah, as numerous as His creation, according to His pleasure, as weighty as His Throne and as vast as the ink of His words.",
    "muslim",
    "2726a",
    3,
    "Reported in the morning, after Fajr.",
);

for (const id of ["ikhlas", "falaq", "nas"]) {
    const d = requireDua(id);
    db.push({
        ...d,
        id: id + "me",
        cat: "Morning / evening",
        n: 3,
        note: "Recite three times in the morning and evening.",
        grade: "Qur’an · Morning/evening practice: Sunan Abi Dawud 5082 (Hasan, al-Albani)",
    });
}

dua(
    "dominionMorning",
    "Morning — Allah’s dominion",
    "Morning",
    "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ",
    "Aṣbaḥnā wa aṣbaḥa al-mulku lillāh, wal-ḥamdu lillāh, lā ilāha illallāhu waḥdahu lā sharīka lah, lahul-mulku wa lahul-ḥamdu wa huwa ʿalā kulli shayʾin qadīr. Rabbi asʾaluka khayra mā fī hādhal-yawmi wa khayra mā baʿdah, wa aʿūdhu bika min sharri mā fī hādhal-yawmi wa sharri mā baʿdah. Rabbi aʿūdhu bika minal-kasali wa sūʾil-kibar. Rabbi aʿūdhu bika min ʿadhābin fin-nāri wa ʿadhābin fil-qabr.",
    "We have entered the morning, and sovereignty belongs to Allah. All praise is His. Only Allah deserves worship, without partner; His are sovereignty and praise, and He has power over all things. My Lord, grant me the good of this day and what follows, and protect me from their evil, from laziness and the hardships of old age, and from punishment in the Fire and the grave.",
    "muslim",
    "2723a",
    null,
    "Morning remembrance.",
    null,
);
dua(
    "dominionEvening",
    "Evening — Allah’s dominion",
    "Evening",
    "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ",
    "Amsaynā wa amsā al-mulku lillāh, wal-ḥamdu lillāh, lā ilāha illallāhu waḥdahu lā sharīka lah, lahul-mulku wa lahul-ḥamdu wa huwa ʿalā kulli shayʾin qadīr. Rabbi asʾaluka khayra mā fī hādhihil-laylati wa khayra mā baʿdahā, wa aʿūdhu bika min sharri mā fī hādhihil-laylati wa sharri mā baʿdahā. Rabbi aʿūdhu bika minal-kasali wa sūʾil-kibar. Rabbi aʿūdhu bika min ʿadhābin fin-nāri wa ʿadhābin fil-qabr.",
    "We have entered the evening, and sovereignty belongs to Allah. All praise is His. Only Allah deserves worship, without partner; His are sovereignty and praise, and He has power over all things. My Lord, grant me the good of this night and what follows, and protect me from their evil, from laziness and the hardships of old age, and from punishment in the Fire and the grave.",
    "muslim",
    "2723a",
    null,
    "Evening remembrance.",
    null,
);
dua(
    "byMorning",
    "By You we enter the morning",
    "Morning",
    "اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ",
    "Allāhumma bika aṣbaḥnā wa bika amsaynā wa bika naḥyā wa bika namūtu wa ilaykan-nushūr.",
    "O Allah, through You we reach morning and evening, live and die; to You is the resurrection.",
    "abudawud",
    "5068",
    null,
    "Morning wording.",
    "Sahih (al-Albani; review pending)",
);
dua(
    "byEvening",
    "By You we enter the evening",
    "Evening",
    "اللَّهُمَّ بِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ",
    "Allāhumma bika amsaynā wa bika naḥyā wa bika namūtu wa ilaykan-nushūr.",
    "O Allah, through You we reach evening, live and die; to You is the resurrection.",
    "abudawud",
    "5068",
    null,
    "Evening wording in this narration.",
    "Sahih (al-Albani; review pending)",
);
dua(
    "protection",
    "Protection through Allah’s name",
    "Morning / evening",
    "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
    "Bismillāhilladhī lā yaḍurru maʿasmihi shayʾun fil-arḍi wa lā fis-samāʾ, wa huwas-samīʿul-ʿalīm.",
    "In Allah’s name, with which nothing on earth or in heaven can harm; He hears and knows everything.",
    "abudawud",
    "5088",
    3,
    "Three times morning and evening.",
    "Sahih (al-Albani; review pending)",
);
dua(
    "wellbeing",
    "Pardon and well-being",
    "Morning / evening",
    "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ وَمِنْ خَلْفِي وَعَنْ يَمِينِي وَعَنْ شِمَالِي وَمِنْ فَوْقِي وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي",
    "Allāhumma innī asʾalukal-ʿafwa wal-ʿāfiyata fid-dunyā wal-ākhirah. Allāhumma innī asʾalukal-ʿafwa wal-ʿāfiyata fī dīnī wa dunyāya wa ahlī wa mālī. Allāhummastur ʿawrātī wa āmin rawʿātī. Allāhummaḥfaẓnī min bayni yadayya wa min khalfī wa ʿan yamīnī wa ʿan shimālī wa min fawqī wa aʿūdhu biʿaẓamatika an ughtāla min taḥtī.",
    "My Lord, grant pardon and safety in this life and the next, in my religion, worldly life, family and possessions. Conceal my vulnerabilities and reassure me in fear. Protect me on every side and from above; I seek refuge in Your greatness from being destroyed from below.",
    "abudawud",
    "5074",
    null,
    "Reported morning and evening.",
    "Sahih (al-Albani; review pending)",
);
dua(
    "unseen",
    "Refuge from the evil of the self",
    "Morning / evening",
    "اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ فَاطِرَ السَّمَاوَاتِ وَالْأَرْضِ رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ",
    "Allāhumma ʿālimal-ghaybi wash-shahādah, fāṭiras-samāwāti wal-arḍ, rabba kulli shayʾin wa malīkah, ash-hadu an lā ilāha illā ant, aʿūdhu bika min sharri nafsī wa min sharrish-shayṭāni wa shirkih.",
    "Allah, Knower of the hidden and visible, Creator of heaven and earth, Lord and King of everything, I testify that only You deserve worship. Protect me from my own evil and from Satan and his association of partners with You.",
    "abudawud",
    "5067",
    null,
    "Morning, evening and when going to bed.",
    "Sahih (al-Albani; review pending)",
);
dua(
    "health",
    "Health and protection from poverty",
    "Morning / evening",
    "اللَّهُمَّ عَافِنِي فِي بَدَنِي اللَّهُمَّ عَافِنِي فِي سَمْعِي اللَّهُمَّ عَافِنِي فِي بَصَرِي لَا إِلَهَ إِلَّا أَنْتَ، اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ لَا إِلَهَ إِلَّا أَنْتَ",
    "Allāhumma ʿāfinī fī badanī, Allāhumma ʿāfinī fī samʿī, Allāhumma ʿāfinī fī baṣarī, lā ilāha illā ant. Allāhumma innī aʿūdhu bika minal-kufri wal-faqr, wa aʿūdhu bika min ʿadhābil-qabr, lā ilāha illā ant.",
    "O Allah, preserve my body, hearing and sight. None deserves worship but You. Protect me from disbelief, poverty and punishment in the grave. None deserves worship but You.",
    "abudawud",
    "5090",
    3,
    "Three times morning and evening.",
    "Hasan (al-Albani; review pending)",
);
dua(
    "contentment",
    "Contentment with Allah, Islam and His Prophet",
    "Review required",
    "رَضِيتُ بِاللَّهِ رَبًّا وَبِالْإِسْلَامِ دِينًا وَبِمُحَمَّدٍ نَبِيًّا",
    "Raḍītu billāhi rabbā, wa bil-islāmi dīnā, wa bi-Muḥammadin nabiyyā.",
    "I am content with Allah as Lord, Islam as my religion and Muhammad as Prophet.",
    "abudawud",
    "5072",
    null,
    "Reported morning and evening; grading differs. Not included in automatic routines pending review.",
    "Grading disputed; scholarly review needed",
);
dua(
    "perfectWords",
    "Refuge in Allah’s perfect words",
    "Evening",
    "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
    "Aʿūdhu bikalimātillāhit-tāmmāti min sharri mā khalaq.",
    "I seek shelter in Allah’s perfect words from the evil of what He created.",
    "muslim",
    "2709a",
    null,
    "Evening report; no count imposed from this narration.",
    null,
);
dua(
    "noWithholder",
    "None can withhold what Allah gives",
    "After Salah",
    "اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ وَلَا مُعْطِيَ لِمَا مَنَعْتَ وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ",
    "Allāhumma lā māniʿa limā aʿṭayta wa lā muʿṭiya limā manaʿta wa lā yanfaʿu dhal-jaddi minkal-jadd.",
    "O Allah, nobody can prevent what You grant or grant what You withhold; worldly fortune cannot benefit its owner against You.",
    "muslim",
    "593a",
    null,
    "Following the obligatory prayer.",
    null,
);
dua(
    "sincereWorship",
    "Worship Allah alone",
    "After Salah",
    "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَلَا نَعْبُدُ إِلَّا إِيَّاهُ لَهُ النِّعْمَةُ وَلَهُ الْفَضْلُ وَلَهُ الثَّنَاءُ الْحَسَنُ، لَا إِلَهَ إِلَّا اللَّهُ مُخْلِصِينَ لَهُ الدِّينَ وَلَوْ كَرِهَ الْكَافِرُونَ",
    "Lā ilāha illallāhu waḥdahu lā sharīka lah, lahul-mulku wa lahul-ḥamdu wa huwa ʿalā kulli shayʾin qadīr. Lā ḥawla wa lā quwwata illā billāh. Lā ilāha illallāhu wa lā naʿbudu illā iyyāh, lahun-niʿmatu wa lahul-faḍlu wa lahuth-thanāʾul-ḥasan. Lā ilāha illallāhu mukhliṣīna lahud-dīna wa law karihal-kāfirūn.",
    "Allah alone deserves worship without partner; His are sovereignty and praise and He can do all things. No power or strength exists except through Allah. We worship Him alone. All blessings, bounty and beautiful praise belong to Him. We devote religion sincerely to Him, even if disbelievers dislike it.",
    "muslim",
    "594a",
    null,
    "Following the obligatory prayer.",
    null,
);
dua(
    "helpWorship",
    "Help me remember and worship You",
    "Within Salah",
    "اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ",
    "Allāhumma aʿinnī ʿalā dhikrika wa shukrika wa ḥusni ʿibādatik.",
    "O Allah, help me remember You, thank You and worship You well.",
    "abudawud",
    "1522",
    null,
    "At the end of prayer; scholars differ whether before or after salām.",
    "Sahih (al-Albani; review pending)",
);
dua(
    "sleepSubmit",
    "Entrust yourself to Allah",
    "Sleep",
    "اللَّهُمَّ أَسْلَمْتُ وَجْهِي إِلَيْكَ وَفَوَّضْتُ أَمْرِي إِلَيْكَ وَأَلْجَأْتُ ظَهْرِي إِلَيْكَ رَغْبَةً وَرَهْبَةً إِلَيْكَ لَا مَلْجَأَ وَلَا مَنْجَى مِنْكَ إِلَّا إِلَيْكَ اللَّهُمَّ آمَنْتُ بِكِتَابِكَ الَّذِي أَنْزَلْتَ وَبِنَبِيِّكَ الَّذِي أَرْسَلْتَ",
    "Allāhumma aslamtu wajhī ilayk, wa fawwaḍtu amrī ilayk, wa aljaʾtu ẓahrī ilayk, raghbatan wa rahbatan ilayk, lā maljaʾa wa lā manjā minka illā ilayk. Allāhumma āmantu bikitābikalladhī anzalt, wa binabiyyikalladhī arsalt.",
    "O Allah, I submit myself to You, entrust my affairs to You and rely upon You, hoping for and fearing You. There is no refuge or escape from You except to You. I believe in the Book You revealed and the Prophet You sent.",
    "bukhari",
    "6311",
    null,
    "After wudu, on the right side; make these your final words before sleep.",
    null,
);
dua(
    "sleepPraise",
    "Praise for provision and shelter",
    "Sleep",
    "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَكَفَانَا وَآوَانَا فَكَمْ مِمَّنْ لَا كَافِيَ لَهُ وَلَا مُؤْوِيَ",
    "Alḥamdu lillāhilladhī aṭʿamanā wa saqānā wa kafānā wa āwānā, fakam mimman lā kāfiya lahu wa lā muʾwī.",
    "Praise to Allah who fed us, gave us drink, sufficed us and sheltered us. Many have neither sufficiency nor shelter.",
    "muslim",
    "2715",
    null,
    "When going to bed.",
    null,
);
dua(
    "nightAwake",
    "Remembrance when waking at night",
    "Night waking",
    "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، الْحَمْدُ لِلَّهِ وَسُبْحَانَ اللَّهِ وَلَا إِلَهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ، اللَّهُمَّ اغْفِرْ لِي",
    "Lā ilāha illallāhu waḥdahu lā sharīka lah, lahul-mulku wa lahul-ḥamdu wa huwa ʿalā kulli shayʾin qadīr. Alḥamdu lillāh, wa subḥānallāh, wa lā ilāha illallāh, wallāhu akbar, wa lā ḥawla wa lā quwwata illā billāh. Allāhummaghfir lī.",
    "Allah alone deserves worship, without partner. His are dominion and praise; He can do everything. Praise and glory belong to Allah, none deserves worship but Him, Allah is greater, and no power or strength exists except through Him. O Allah, forgive me.",
    "bukhari",
    "1154",
    null,
    "If you wake during the night; then make dua or perform prayer.",
    null,
);
dua(
    "hawqala",
    "No power except through Allah",
    "Additional dhikr",
    "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
    "Lā ḥawla wa lā quwwata illā billāh.",
    "There is no power or strength except through Allah.",
    "bukhari",
    "6384",
    null,
    "General dhikr; a treasure of Paradise. No period-specific count.",
    null,
);
dua(
    "twoWords",
    "Two beloved phrases",
    "Additional dhikr",
    "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ سُبْحَانَ اللَّهِ الْعَظِيمِ",
    "Subḥānallāhi wa biḥamdih, subḥānallāhil-ʿaẓīm.",
    "Glory and praise be to Allah; glory be to Allah the Magnificent.",
    "bukhari",
    "6406",
    null,
    "General remembrance without an assigned time or count.",
    null,
);
dua(
    "guidance",
    "Guidance, piety and sufficiency",
    "Additional dua",
    "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى",
    "Allāhumma innī asʾalukal-hudā wat-tuqā wal-ʿafāfa wal-ghinā.",
    "O Allah, grant me guidance, piety, chastity and sufficiency.",
    "muslim",
    "2721a",
    null,
    "General supplication, not exclusive to a particular prayer.",
    null,
);
dua(
    "anxiety",
    "Refuge from anxiety and debt",
    "Additional dua",
    "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ وَالْعَجْزِ وَالْكَسَلِ وَالْبُخْلِ وَالْجُبْنِ وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ",
    "Allāhumma innī aʿūdhu bika minal-hammi wal-ḥazan, wal-ʿajzi wal-kasal, wal-bukhli wal-jubn, wa ḍalaʿid-dayni wa ghalabatir-rijāl.",
    "O Allah, protect me from worry, grief, helplessness, laziness, stinginess, cowardice, crushing debt and being overpowered by people.",
    "bukhari",
    "6369",
    null,
    "General supplication; no particular daily time assigned.",
    null,
);
dua(
    "goodBoth",
    "Good in both worlds",
    "Additional dua",
    "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
    "Rabbanā ātinā fid-dunyā ḥasanatan wa fil-ākhirati ḥasanatan wa qinā ʿadhāban-nār.",
    "Our Lord, grant us goodness here and in the Hereafter, and protect us from the Fire.",
    "quran",
    "2:201",
    null,
    "General dua; also reported in Sahih al-Bukhari 6389.",
    "Qur’an; Sahih al-Bukhari 6389",
);
dua(
    "yunus",
    "Supplication of Yunus",
    "Additional dua",
    "لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ",
    "Lā ilāha illā anta subḥānaka innī kuntu minaẓ-ẓālimīn.",
    "None deserves worship but You. Glory be to You. I have been among the wrongdoers.",
    "quran",
    "21:87",
    null,
    "General Qur’anic supplication, especially in distress.",
    "Qur’an",
);
dua(
    "knowledge",
    "Increase in knowledge",
    "Additional dua",
    "رَبِّ زِدْنِي عِلْمًا",
    "Rabbi zidnī ʿilmā.",
    "My Lord, increase me in knowledge.",
    "quran",
    "20:114",
    null,
    "General Qur’anic supplication.",
    "Qur’an",
);
dua(
    "steadfast",
    "Keep our hearts steadfast",
    "Additional dua",
    "رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِنْ لَدُنْكَ رَحْمَةً إِنَّكَ أَنْتَ الْوَهَّابُ",
    "Rabbanā lā tuzigh qulūbanā baʿda idh hadaytanā wa hab lanā min ladunka raḥmatan innaka antal-wahhāb.",
    "Our Lord, do not let our hearts turn away after You have guided us. Grant us mercy from Yourself; You are the Bestower.",
    "quran",
    "3:8",
    null,
    "General Qur’anic supplication.",
    "Qur’an",
);
dua(
    "parents",
    "Mercy for parents",
    "Additional dua",
    "رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا",
    "Rabbi irḥamhumā kamā rabbayānī ṣaghīrā.",
    "My Lord, have mercy on them as they raised me when I was small.",
    "quran",
    "17:24",
    null,
    "General Qur’anic supplication for parents.",
    "Qur’an",
);
dua(
    "afterWitr",
    "Glorification after Witr",
    "After Witr",
    "سُبْحَانَ الْمَلِكِ الْقُدُّوسِ",
    "Subḥānal-malikil-quddūs.",
    "Glory be to the King, the Most Holy.",
    "abudawud",
    "1430",
    3,
    "After finishing Witr, not after every Salah.",
    "Sahih (al-Albani; review pending)",
);
for (const id of ["ikhlas", "falaq", "nas"]) {
    const d = requireDua(id);
    db.push({
        ...d,
        id: id + "post",
        cat: "After Salah",
        n: null,
        note: "After completing Salah. No repetition count specified in this report.",
        grade: "Qur’an · Sunan Abi Dawud 1523 (Sahih, al-Albani; review pending)",
    });
}
dua(
    "fajrProvision",
    "Beneficial knowledge, provision and accepted deeds",
    "After Fajr",
    "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا وَرِزْقًا طَيِّبًا وَعَمَلًا مُتَقَبَّلًا",
    "Allāhumma innī asʾaluka ʿilman nāfiʿan, wa rizqan ṭayyiban, wa ʿamalan mutaqabbalan.",
    "O Allah, grant me knowledge that benefits, wholesome provision and deeds You accept.",
    "ibnmajah",
    "925",
    null,
    "After actually completing Fajr.",
    "Sahih (Darussalam; review pending)",
);
dua(
    "dailyTawhid",
    "Declaration of oneness throughout the day",
    "Daily dhikr",
    "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    "Lā ilāha illallāhu waḥdahu lā sharīka lah, lahul-mulku wa lahul-ḥamdu wa huwa ʿalā kulli shayʾin qadīr.",
    "Only Allah deserves worship, without partner. Sovereignty and praise belong to Him, and He is able to do everything.",
    "bukhari",
    "6403",
    100,
    "100 throughout a day, not 100 after every prayer.",
    null,
);
dua(
    "dailyRepent",
    "Daily seeking forgiveness",
    "Daily dhikr",
    "أَسْتَغْفِرُ اللَّهَ",
    "Astaghfirullāh.",
    "I ask Allah to forgive me.",
    "muslim",
    "2702a",
    100,
    "A daily practice, not a new count at each prayer.",
    null,
);
dua(
    "trustAllah",
    "Allah is sufficient for me",
    "Additional dua",
    "حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ",
    "Ḥasbiyallāhu lā ilāha illā huwa, ʿalayhi tawakkaltu wa huwa rabbul-ʿarshil-ʿaẓīm.",
    "Allah is sufficient for me. Only He deserves worship. I put my trust in Him, Lord of the magnificent Throne.",
    "quran",
    "9:129",
    null,
    "Qur’anic words of trust; no fixed sevenfold routine claimed here.",
    "Qur’an",
);
const noWithholder = requireDua("noWithholder"),
    oneness = requireDua("tahlil");
noWithholder.arab = oneness.arab + "، " + noWithholder.arab;
noWithholder.latin = oneness.latin + " " + noWithholder.latin;
noWithholder.translation = oneness.translation + " " + noWithholder.translation;
// V7: preserve authentic variants as alternatives, not cumulative obligations.
const getDua = (id: string): Recitation | undefined => db.find((d) => d.id === id);
const cloneDua = (
    id: string,
    newId: string,
    cat: string,
    props: Partial<Omit<Recitation, "id" | "cat">>,
) => db.push({ ...requireDua(id), id: newId, cat, ...props });
cloneDua("kursi", "kursiPost", "After Salah", {
    n: 1,
    note: "After the obligatory prayer. This recommendation is separate from the bedtime narration.",
    grade: "Qur’an · al-Nasa’i, Amal al-Yawm wa-l-Laylah 100; Sahih according to Ibn Hibban and al-Albani (review pending)",
});
cloneDua("subhan", "subhan34set", "After Salah variants", {
    n: 33,
    num: "596a",
    note: "Alternative sequence: 33, 33, 34. Choose this OR the 33, 33, 33 plus tahlil sequence.",
});
cloneDua("hamd", "hamd34set", "After Salah variants", {
    n: 33,
    num: "596a",
    note: "Second part of the alternative sequence.",
});
cloneDua("takbir", "takbir34set", "After Salah variants", {
    n: 34,
    num: "596a",
    note: "Final part of the alternative sequence; no additional tahlil needed to complete this particular sequence.",
});
Object.assign(requireDua("helpWorship"), {
    cat: "End of Salah · timing differs",
    note: "Reported at the end of every prayer. Scholars differ on whether to recite before or after Taslim. Use your school’s guidance; not a mandatory post-prayer recitation.",
});
dua(
    "endRefuge",
    "Protection from trials and frailty",
    "End of Salah · timing differs",
    "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْبُخْلِ وَأَعُوذُ بِكَ مِنَ الْجُبْنِ وَأَعُوذُ بِكَ مِنْ أَنْ أُرَدَّ إِلَى أَرْذَلِ الْعُمُرِ وَأَعُوذُ بِكَ مِنْ فِتْنَةِ الدُّنْيَا وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ",
    "Allāhumma innī aʿūdhu bika minal-bukhl, wa aʿūdhu bika minal-jubn, wa aʿūdhu bika min an uradda ilā ardhalil-ʿumur, wa aʿūdhu bika min fitnatid-dunyā, wa aʿūdhu bika min ʿadhābil-qabr.",
    "O Allah, shelter me from stinginess, cowardice, being returned to a feeble old age, the trials of this world and the punishment of the grave.",
    "bukhari",
    "6365",
    null,
    "Reported at the end of prayer (see also Bukhari 2822). Exact placement is subject to interpretation; not a fixed after-Taslim requirement.",
);
dua(
    "fajrTen",
    "Declare Allah’s oneness ten times",
    "After Fajr",
    "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ يُحْيِي وَيُمِيتُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    "Lā ilāha illallāhu waḥdahu lā sharīka lah, lahul-mulku wa lahul-ḥamdu yuḥyī wa yumītu wa huwa ʿalā kulli shayʾin qadīr.",
    "None is worthy of worship except Allah alone, without partner. All sovereignty and praise are His. He gives life and causes death, and has power over everything.",
    "tirmidhi",
    "3474",
    10,
    "After Fajr, while still seated and before speaking, as stated in this report.",
    "Hasan (Darussalam); al-Tirmidhi: hasan gharib sahih. Review pending.",
);
dua(
    "fireGeneral",
    "Ask for protection from the Fire",
    "Additional dua",
    "اللَّهُمَّ أَجِرْنِي مِنَ النَّارِ",
    "Allāhumma ajirnī minan-nār.",
    "O Allah, grant me refuge from the Fire.",
    "abudawud",
    "5079",
    null,
    "A permissible general request. The specific sevenfold Fajr/Maghrib report is graded weak by al-Albani; no fixed timing or count is assigned here.",
    "Specific report: Da’if (al-Albani); general supplication, not a prescribed routine.",
);
requireDua("byEvening").note +=
    " This wording follows Abu Dawud 5068 (other narrations have variants).";
for (const id of ["ikhlaspost", "falaqpost", "naspost"]) {
    requireDua(id).n = 1;
    requireDua(id).note =
        "Recite after completing Salah. One reading in this guide; the narration does not specify a numerical count.";
}
for (const id of ["peace", "noWithholder", "sincereWorship"]) requireDua(id).n = 1;
cloneDua("fajrTen", "maghribTen", "After Maghrib", {
    num: "3534",
    note: "Ten times after Maghrib. Al-Tirmidhi calls the report hasan gharib and notes uncertainty concerning direct hearing; other reports support this practice. Review pending.",
    grade: "Hasan (Darussalam); chain qualification noted by al-Tirmidhi",
});
dua(
    "wuduWitness",
    "Testimony after wudu",
    "Everyday",
    "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ",
    "Ash-hadu an lā ilāha illallāhu waḥdahu lā sharīka lah, wa ash-hadu anna Muḥammadan ʿabduhu wa rasūluh.",
    "I testify that Allah alone deserves worship, with no partner, and that Muhammad is His servant and messenger.",
    "muslim",
    "234b",
    null,
    "Recite after completing wudu, whenever it occurs.",
);
dua(
    "sleepMercy",
    "Ask for mercy and protection before sleep",
    "Sleep",
    "بِاسْمِكَ رَبِّي وَضَعْتُ جَنْبِي وَبِكَ أَرْفَعُهُ إِنْ أَمْسَكْتَ نَفْسِي فَارْحَمْهَا وَإِنْ أَرْسَلْتَهَا فَاحْفَظْهَا بِمَا تَحْفَظُ بِهِ عِبَادَكَ الصَّالِحِينَ",
    "Bismika rabbī waḍaʿtu janbī wa bika arfaʿuh, in amsakta nafsī farḥamhā wa in arsaltahā faḥfaẓhā bimā taḥfaẓu bihi ʿibādakaṣ-ṣāliḥīn.",
    "In Your name, my Lord, I lay down and by You I rise. If You take my soul, grant it mercy; if You return it, guard it as You guard Your righteous servants.",
    "bukhari",
    "6320",
    null,
    "When going to bed, after dusting the bedding as described in the hadith.",
);
const insideIds = new Set(db.filter((d) => d.cat === "Within Salah").map((d) => d.id));
for (let i = db.length - 1; i >= 0; i--) if (insideIds.has(db[i].id)) db.splice(i, 1);

dua(
    ...[
        "distress",
        "Supplication during distress",
        "Hardship",
        "لَا إِلَهَ إِلَّا اللَّهُ الْعَظِيمُ الْحَلِيمُ، لَا إِلَهَ إِلَّا اللَّهُ رَبُّ الْعَرْشِ الْعَظِيمِ، لَا إِلَهَ إِلَّا اللَّهُ رَبُّ السَّمَاوَاتِ وَرَبُّ الْأَرْضِ وَرَبُّ الْعَرْشِ الْكَرِيمِ",
        "Lā ilāha illallāhul-ʿaẓīmul-ḥalīm. Lā ilāha illallāhu rabbul-ʿarshil-ʿaẓīm. Lā ilāha illallāhu rabbus-samāwāti wa rabbul-arḍi wa rabbul-ʿarshil-karīm.",
        "None is worthy of worship except Allah, the Magnificent, the Forbearing; Lord of the mighty Throne; Lord of the heavens, earth and noble Throne.",
        "muslim",
        "2730a",
        null,
        "When experiencing distress.",
        "Sahih (collection)",
    ],
);
dua(
    ...[
        "leaveHome",
        "Leaving home",
        "Everyday",
        "بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
        "Bismillāhi tawakkaltu ʿalallāh, lā ḥawla wa lā quwwata illā billāh.",
        "In Allah’s name, I rely upon Allah. There is no power or strength except through Allah.",
        "abudawud",
        "5095",
        null,
        "When leaving home.",
        "Sahih (al-Albani)",
    ],
);
dua(
    ...[
        "rain",
        "Beneficial rain",
        "Everyday",
        "صَيِّبًا نَافِعًا",
        "Ṣayyiban nāfiʿā.",
        "O Allah, make it beneficial rain.",
        "bukhari",
        "1032",
        null,
        "When rain falls.",
        "Sahih (collection)",
    ],
);
dua(
    ...[
        "painName",
        "Allah’s name when in pain",
        "Health and protection",
        "بِسْمِ اللَّهِ",
        "Bismillāh.",
        "In the name of Allah.",
        "muslim",
        "2202",
        3,
        "Place your hand where it hurts, say this three times, then the next supplication seven times. Seek medical care when needed.",
        "Sahih (collection)",
    ],
);
dua(
    ...[
        "painRefuge",
        "Seeking refuge from pain",
        "Health and protection",
        "أَعُوذُ بِاللَّهِ وَقُدْرَتِهِ مِنْ شَرِّ مَا أَجِدُ وَأُحَاذِرُ",
        "Aʿūdhu billāhi wa qudratihi min sharri mā ajidu wa uḥādhir.",
        "I seek refuge in Allah and His power from the harm I feel and fear.",
        "muslim",
        "2202",
        7,
        "After saying Bismillah three times as described in the preceding entry.",
        "Sahih (collection)",
    ],
);
dua(
    ...[
        "laylatPardon",
        "Seeking pardon on Laylat al-Qadr",
        "Ramadan",
        "اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي",
        "Allāhumma innaka ʿafuwwun tuḥibbul-ʿafwa faʿfu ʿannī.",
        "O Allah, You are Pardoning and love to pardon, so pardon me.",
        "ibnmajah",
        "3850",
        null,
        "Seek Laylat al-Qadr in the last ten nights; no fixed repetition count.",
        "Sahih (Darussalam)",
    ],
);
dua(
    ...[
        "lifeRectify",
        "Set my affairs right",
        "Additional dua",
        "اللَّهُمَّ أَصْلِحْ لِي دِينِيَ الَّذِي هُوَ عِصْمَةُ أَمْرِي وَأَصْلِحْ لِي دُنْيَايَ الَّتِي فِيهَا مَعَاشِي وَأَصْلِحْ لِي آخِرَتِيَ الَّتِي فِيهَا مَعَادِي وَاجْعَلِ الْحَيَاةَ زِيَادَةً لِي فِي كُلِّ خَيْرٍ وَاجْعَلِ الْمَوْتَ رَاحَةً لِي مِنْ كُلِّ شَرٍّ",
        "Allāhumma aṣliḥ lī dīniyalladhī huwa ʿiṣmatu amrī, wa aṣliḥ lī dunyāyallatī fīhā maʿāshī, wa aṣliḥ lī ākhiratiyallatī fīhā maʿādī, wajʿalil-ḥayāta ziyādatan lī fī kulli khayr, wajʿalil-mawta rāḥatan lī min kulli sharr.",
        "O Allah, set right my religion which safeguards my affairs, my worldly life in which I live, and my Hereafter to which I return. Make life an increase in every good and death a relief from every evil.",
        "muslim",
        "2720",
        null,
        "General supplication.",
        "Sahih (collection)",
    ],
);
dua(
    ...[
        "bedName",
        "Ask Allah to protect your soul",
        "Sleep",
        "اللَّهُمَّ خَلَقْتَ نَفْسِي وَأَنْتَ تَوَفَّاهَا لَكَ مَمَاتُهَا وَمَحْيَاهَا إِنْ أَحْيَيْتَهَا فَاحْفَظْهَا وَإِنْ أَمَتَّهَا فَاغْفِرْ لَهَا اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَافِيَةَ",
        "Allāhumma khalaqta nafsī wa anta tawaffāhā, laka mamātuhā wa maḥyāhā, in aḥyaytahā faḥfaẓhā wa in amattahā faghfir lahā. Allāhumma innī asʾalukal-ʿāfiyah.",
        "O Allah, You created my soul and You take it. Its death and life belong to You. If You keep it alive, protect it; if You cause it to die, forgive it. O Allah, I ask You for well-being.",
        "muslim",
        "2712",
        null,
        "When going to sleep.",
        "Sahih (collection)",
    ],
);
dua(
    ...[
        "musaEase",
        "Ease my task",
        "Additional dua",
        "رَبِّ اشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِي أَمْرِي ۝ وَاحْلُلْ عُقْدَةً مِنْ لِسَانِي ۝ يَفْقَهُوا قَوْلِي",
        "Rabbi ishraḥ lī ṣadrī, wa yassir lī amrī, waḥlul ʿuqdatan min lisānī, yafqahū qawlī.",
        "My Lord, expand my chest, ease my task, and untie the knot from my tongue so they understand my speech.",
        "quran",
        "20:25–28",
        null,
        "Supplication of Musa; general use.",
        "Qur’an",
    ],
);
dua(
    ...[
        "musaProvision",
        "In need of Your goodness",
        "Additional dua",
        "رَبِّ إِنِّي لِمَا أَنْزَلْتَ إِلَيَّ مِنْ خَيْرٍ فَقِيرٌ",
        "Rabbi innī limā anzalta ilayya min khayrin faqīr.",
        "My Lord, I am in need of whatever good You send down to me.",
        "quran",
        "28:24",
        null,
        "Supplication of Musa; general use.",
        "Qur’an",
    ],
);
dua(
    ...[
        "family",
        "Righteous family",
        "Additional dua",
        "رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا",
        "Rabbanā hab lanā min azwājinā wa dhurriyyātinā qurrata aʿyunin wajʿalnā lil-muttaqīna imāmā.",
        "Our Lord, grant us comfort in our spouses and descendants, and make us examples for the mindful of You.",
        "quran",
        "25:74",
        null,
        "General supplication for family.",
        "Qur’an",
    ],
);
dua(
    ...[
        "adam",
        "Forgive our wrongdoing",
        "Additional dua",
        "رَبَّنَا ظَلَمْنَا أَنْفُسَنَا وَإِنْ لَمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ",
        "Rabbanā ẓalamnā anfusanā wa in lam taghfir lanā wa tarḥamnā lanakūnanna minal-khāsirīn.",
        "Our Lord, we have wronged ourselves. Unless You forgive and have mercy on us, we will surely be among the losers.",
        "quran",
        "7:23",
        null,
        "Supplication of Adam and his spouse.",
        "Qur’an",
    ],
);
dua(
    ...[
        "patience",
        "Grant us patience",
        "Additional dua",
        "رَبَّنَا أَفْرِغْ عَلَيْنَا صَبْرًا وَثَبِّتْ أَقْدَامَنَا وَانْصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ",
        "Rabbanā afrigh ʿalaynā ṣabran wa thabbit aqdāmanā wanṣurnā ʿalal-qawmil-kāfirīn.",
        "Our Lord, pour patience upon us, steady our feet and grant us victory over the disbelieving people.",
        "quran",
        "2:250",
        null,
        "Qur’anic supplication in the context of facing an opposing army.",
        "Qur’an",
    ],
);
dua(
    ...[
        "gratitude",
        "Help me be grateful",
        "Additional dua",
        "رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ الَّتِي أَنْعَمْتَ عَلَيَّ وَعَلَىٰ وَالِدَيَّ وَأَنْ أَعْمَلَ صَالِحًا تَرْضَاهُ وَأَدْخِلْنِي بِرَحْمَتِكَ فِي عِبَادِكَ الصَّالِحِينَ",
        "Rabbi awziʿnī an ashkura niʿmatakallatī anʿamta ʿalayya wa ʿalā wālidayya wa an aʿmala ṣāliḥan tarḍāhu wa adkhilnī biraḥmatika fī ʿibādikaṣ-ṣāliḥīn.",
        "My Lord, inspire me to thank You for Your blessings upon me and my parents, to do good that pleases You, and admit me by Your mercy among Your righteous servants.",
        "quran",
        "27:19",
        null,
        "Supplication of Sulayman.",
        "Qur’an",
    ],
);
dua(
    ...[
        "ibrahimPrayer",
        "Establish prayer",
        "Additional dua",
        "رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِنْ ذُرِّيَّتِي رَبَّنَا وَتَقَبَّلْ دُعَاءِ",
        "Rabbijʿalnī muqīmaṣ-ṣalāti wa min dhurriyyatī rabbanā wa taqabbal duʿāʾ.",
        "My Lord, make me and my descendants steadfast in prayer. Our Lord, accept my supplication.",
        "quran",
        "14:40",
        null,
        "Supplication of Ibrahim.",
        "Qur’an",
    ],
);
dua(
    ...[
        "forgiveFamily",
        "Forgiveness for family and believers",
        "Additional dua",
        "رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ",
        "Rabbanā ighfir lī wa liwālidayya wa lil-muʾminīna yawma yaqūmul-ḥisāb.",
        "Our Lord, forgive me, my parents and the believers on the Day of Reckoning.",
        "quran",
        "14:41",
        null,
        "Supplication of Ibrahim; apply relevant Islamic guidance concerning supplication for the deceased.",
        "Qur’an",
    ],
);
dua(
    ...[
        "mercy",
        "Mercy and right guidance",
        "Additional dua",
        "رَبَّنَا آتِنَا مِنْ لَدُنْكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا",
        "Rabbanā ātinā min ladunka raḥmatan wa hayyiʾ lanā min amrinā rashadā.",
        "Our Lord, grant us mercy from Yourself and prepare right guidance for us in our affairs.",
        "quran",
        "18:10",
        null,
        "Supplication of the companions of the cave.",
        "Qur’an",
    ],
);
dua(
    ...[
        "sufficient",
        "Allah is sufficient for us",
        "Additional dua",
        "حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ",
        "Ḥasbunallāhu wa niʿmal-wakīl.",
        "Allah is sufficient for us, and He is the best disposer of affairs.",
        "quran",
        "3:173",
        null,
        "General remembrance and trust in Allah.",
        "Qur’an",
    ],
);
dua(
    ...[
        "ayub",
        "When afflicted",
        "Hardship",
        "أَنِّي مَسَّنِيَ الضُّرُّ وَأَنْتَ أَرْحَمُ الرَّاحِمِينَ",
        "Annī massaniyaḍ-ḍurru wa anta arḥamur-rāḥimīn.",
        "Harm has touched me, and You are the Most Merciful of those who show mercy.",
        "quran",
        "21:83",
        null,
        "Supplication of Ayyub; general use.",
        "Qur’an",
    ],
);
dua(
    ...[
        "calamity",
        "When calamity strikes",
        "Hardship",
        "إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ",
        "Innā lillāhi wa innā ilayhi rājiʿūn.",
        "We belong to Allah and to Him we return.",
        "quran",
        "2:156",
        null,
        "When afflicted by a calamity.",
        "Qur’an",
    ],
);
// V11: additional morning/evening narrations, independently referenced.
refs.ahmad = "Musnad Ahmad";
refs.nasaikubra = "Al-Nasa’i · Al-Sunan al-Kubra";
dua(
    "meTawhid",
    "Affirm Allah’s oneness",
    "Morning / evening",
    "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    "Lā ilāha illallāhu waḥdahu lā sharīka lah, lahul-mulku wa lahul-ḥamdu wa huwa ʿalā kulli shayʾin qadīr.",
    "None is worthy of worship except Allah alone, without partner. His is the dominion and praise, and He has power over everything.",
    "abudawud",
    "5077",
    null,
    "Reported for morning and evening; this is distinct from the daily hundred-fold remembrance.",
    "Sahih (al-Albani)",
);
dua(
    "meLiving",
    "Seek help through Allah’s mercy",
    "Morning / evening",
    "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ",
    "Yā Ḥayyu yā Qayyūm, biraḥmatika astaghīth, aṣliḥ lī shaʾnī kullahu wa lā takilnī ilā nafsī ṭarfata ʿayn.",
    "O Ever-Living, O Sustainer, I seek relief through Your mercy. Set all my affairs right and do not leave me to myself even for the blink of an eye.",
    "nasaikubra",
    "10405",
    null,
    "Instruction to Fatimah for morning and evening.",
    "Hasan chain (al-Albani, al-Silsilah al-Sahihah 227)",
);
requireDua("meLiving").sourceUrl = "https://dorar.net/h/CRWdWiqR?osoul=1";
dua(
    "fitrahMorning",
    "Renew faith upon waking",
    "Morning",
    "أَصْبَحْنَا عَلَى فِطْرَةِ الْإِسْلَامِ وَعَلَى كَلِمَةِ الْإِخْلَاصِ وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ",
    "Aṣbaḥnā ʿalā fiṭratil-islām, wa ʿalā kalimatil-ikhlāṣ, wa ʿalā dīni nabiyyinā Muḥammadin ṣallallāhu ʿalayhi wa sallam, wa ʿalā millati abīnā Ibrāhīma ḥanīfan musliman wa mā kāna minal-mushrikīn.",
    "We have entered the morning upon the natural disposition of Islam, the declaration of sincerity, the religion of our Prophet Muhammad, peace and blessings be upon him, and the way of our father Ibrahim, upright and submitting to Allah, not among those who associate partners with Him.",
    "ahmad",
    "15363",
    null,
    "Morning wording; the report also mentions evening.",
    "Source-linked; related report authenticated by Shuʿayb al-Arnaʾut (21144)",
);
requireDua("fitrahMorning").sourceUrl = "https://dorar.net/h/HZGfjICU?osoul=1";
cloneDua("fitrahMorning", "fitrahEvening", "Evening", {
    title: "Renew faith in the evening",
    arab: requireDua("fitrahMorning").arab.replace("أَصْبَحْنَا", "أَمْسَيْنَا"),
    latin: requireDua("fitrahMorning").latin.replace("Aṣbaḥnā", "Amsaynā"),
    translation: requireDua("fitrahMorning").translation.replace("morning", "evening"),
    note: "Evening adaptation of the morning wording; the related report says to say similarly in the evening. Scholarly review pending.",
});
const ids = (cat: string) => db.filter((d) => d.cat === cat).map((d) => d.id),
    post = [
        "forgive",
        "peace",
        "noWithholder",
        "sincereWorship",
        "subhan",
        "hamd",
        "takbir",
        "tahlil",
        "kursiPost",
        "ikhlaspost",
        "falaqpost",
        "naspost",
    ],
    morn = [...ids("Morning / evening"), ...ids("Morning")],
    eve = [...ids("Morning / evening"), ...ids("Evening")],
    sleep = ids("Sleep").filter((x) => x !== "sleepSubmit");

export { refs, db, dua, quran, getDua, ids, post, morn, eve, sleep };
