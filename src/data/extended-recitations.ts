import type {Recitation,RecitationFields,AddRecitation} from './recitations';
// Independently worded English renderings; Arabic checked against cited Qur’an or hadith.
// These optional entries never modify the prescribed Home collections.
const verses:[string,string,string,string,string,string][]=[
  [
    "accept",
    "Acceptance of good deeds",
    "2:127",
    "رَبَّنَا تَقَبَّلْ مِنَّا إِنَّكَ أَنْتَ السَّمِيعُ الْعَلِيمُ",
    "Rabbanā taqabbal minnā innaka anta as-samīʿul-ʿalīm.",
    "Our Lord, accept from us; You alone hear and know all."
  ],
  [
    "submission",
    "A family devoted to Allah",
    "2:128",
    "رَبَّنَا وَاجْعَلْنَا مُسْلِمَيْنِ لَكَ وَمِنْ ذُرِّيَّتِنَا أُمَّةً مُسْلِمَةً لَكَ وَأَرِنَا مَنَاسِكَنَا وَتُبْ عَلَيْنَا إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ",
    "Rabbanā wajʿalnā muslimayni laka wa min dhurriyyatinā ummatan muslimatan laka wa arinā manāsikanā wa tub ʿalaynā innaka anta at-tawwābur-raḥīm.",
    "Our Lord, make us both submit to You and raise from our descendants a community submitting to You. Show us our rites and accept our repentance; You accept repentance and are merciful."
  ],
  [
    "faithForgive",
    "Forgiveness and protection from the Fire",
    "3:16",
    "رَبَّنَا إِنَّنَا آمَنَّا فَاغْفِرْ لَنَا ذُنُوبَنَا وَقِنَا عَذَابَ النَّارِ",
    "Rabbanā innanā āmannā faghfir lanā dhunūbanā wa qinā ʿadhāban-nār.",
    "Our Lord, we believe, so forgive our sins and protect us from the punishment of the Fire."
  ],
  [
    "witness",
    "Faith and following the messenger",
    "3:53",
    "رَبَّنَا آمَنَّا بِمَا أَنْزَلْتَ وَاتَّبَعْنَا الرَّسُولَ فَاكْتُبْنَا مَعَ الشَّاهِدِينَ",
    "Rabbanā āmannā bimā anzalta wattabaʿnā ar-rasūla faktubnā maʿash-shāhidīn.",
    "Our Lord, we believe in what You revealed and follow the messenger; record us among the witnesses."
  ],
  [
    "creation",
    "Reflecting on creation",
    "3:191",
    "رَبَّنَا مَا خَلَقْتَ هَذَا بَاطِلًا سُبْحَانَكَ فَقِنَا عَذَابَ النَّارِ",
    "Rabbanā mā khalaqta hādhā bāṭilan subḥānaka faqinā ʿadhāban-nār.",
    "Our Lord, You did not create this without purpose. Glory be to You; protect us from the Fire’s punishment."
  ],
  [
    "righteousEnd",
    "Forgiveness and a righteous end",
    "3:193",
    "رَبَّنَا فَاغْفِرْ لَنَا ذُنُوبَنَا وَكَفِّرْ عَنَّا سَيِّئَاتِنَا وَتَوَفَّنَا مَعَ الْأَبْرَارِ",
    "Rabbanā faghfir lanā dhunūbanā wa kaffir ʿannā sayyiʾātinā wa tawaffanā maʿal-abrār.",
    "Our Lord, forgive our sins, erase our misdeeds and let us die among the righteous."
  ],
  [
    "promise",
    "Allah’s promise",
    "3:194",
    "رَبَّنَا وَآتِنَا مَا وَعَدْتَنَا عَلَى رُسُلِكَ وَلَا تُخْزِنَا يَوْمَ الْقِيَامَةِ إِنَّكَ لَا تُخْلِفُ الْمِيعَادَ",
    "Rabbanā wa ātinā mā waʿadtanā ʿalā rusulika wa lā tukhzinā yawmal-qiyāmah innaka lā tukhliful-mīʿād.",
    "Our Lord, grant us what You promised through Your messengers and do not disgrace us on Resurrection Day; You never break Your promise."
  ],
  [
    "truthfulEntry",
    "Truthful entrance and departure",
    "17:80",
    "رَبِّ أَدْخِلْنِي مُدْخَلَ صِدْقٍ وَأَخْرِجْنِي مُخْرَجَ صِدْقٍ وَاجْعَلْ لِي مِنْ لَدُنْكَ سُلْطَانًا نَصِيرًا",
    "Rabbi adkhilnī mudkhala ṣidqin wa akhrijnī mukhraja ṣidqin wajʿal lī min ladunka sulṭānan naṣīrā.",
    "My Lord, grant me a truthful entrance and departure, and give me supporting authority from You."
  ],
  [
    "blessedLanding",
    "A blessed place of arrival",
    "23:29",
    "رَبِّ أَنْزِلْنِي مُنْزَلًا مُبَارَكًا وَأَنْتَ خَيْرُ الْمُنْزِلِينَ",
    "Rabbi anzilnī munzalan mubārakan wa anta khayrul-munzilīn.",
    "My Lord, bring me to a blessed place of arrival; You are the best to bring one to a place of rest."
  ],
  [
    "hellProtection",
    "Protection from Hell",
    "25:65",
    "رَبَّنَا اصْرِفْ عَنَّا عَذَابَ جَهَنَّمَ إِنَّ عَذَابَهَا كَانَ غَرَامًا",
    "Rabbanā iṣrif ʿannā ʿadhāba jahannama inna ʿadhābahā kāna gharāmā.",
    "Our Lord, turn Hell’s punishment away from us; its punishment is enduring."
  ],
  [
    "paradise",
    "Inheritance of Paradise",
    "26:85",
    "وَاجْعَلْنِي مِنْ وَرَثَةِ جَنَّةِ النَّعِيمِ",
    "Wajʿalnī min warathati jannatin-naʿīm.",
    "Make me among the inheritors of the Garden of Delight."
  ],
  [
    "familyGratitude",
    "Gratitude and righteous descendants",
    "46:15",
    "رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ الَّتِي أَنْعَمْتَ عَلَيَّ وَعَلَى وَالِدَيَّ وَأَنْ أَعْمَلَ صَالِحًا تَرْضَاهُ وَأَصْلِحْ لِي فِي ذُرِّيَّتِي إِنِّي تُبْتُ إِلَيْكَ وَإِنِّي مِنَ الْمُسْلِمِينَ",
    "Rabbi awziʿnī an ashkura niʿmataka allatī anʿamta ʿalayya wa ʿalā wālidayya wa an aʿmala ṣāliḥan tarḍāhu wa aṣliḥ lī fī dhurriyyatī innī tubtu ilayka wa innī minal-muslimīn.",
    "My Lord, enable me to thank You for Your favour to me and my parents, to do good that pleases You, and to have righteous descendants. I repent to You and submit to You."
  ],
  [
    "offspring",
    "Righteous offspring",
    "3:38",
    "رَبِّ هَبْ لِي مِنْ لَدُنْكَ ذُرِّيَّةً طَيِّبَةً إِنَّكَ سَمِيعُ الدُّعَاءِ",
    "Rabbi hab lī min ladunka dhurriyyatan ṭayyibatan innaka samīʿud-duʿāʾ.",
    "My Lord, grant me good offspring from Yourself; You hear supplication."
  ],
  [
    "zakariya",
    "Zakariya’s prayer for a child",
    "21:89",
    "رَبِّ لَا تَذَرْنِي فَرْدًا وَأَنْتَ خَيْرُ الْوَارِثِينَ",
    "Rabbi lā tadharnī fardan wa anta khayrul-wārithīn.",
    "My Lord, do not leave me alone, and You are the best of inheritors."
  ],
  [
    "idols",
    "Protection from idol worship",
    "14:35",
    "وَاجْنُبْنِي وَبَنِيَّ أَنْ نَعْبُدَ الْأَصْنَامَ",
    "Wajnubnī wa baniyya an naʿbudal-aṣnām.",
    "Keep me and my children away from worshipping idols."
  ],
  [
    "believers",
    "A heart free of resentment",
    "59:10",
    "رَبَّنَا اغْفِرْ لَنَا وَلِإِخْوَانِنَا الَّذِينَ سَبَقُونَا بِالْإِيمَانِ وَلَا تَجْعَلْ فِي قُلُوبِنَا غِلًّا لِلَّذِينَ آمَنُوا رَبَّنَا إِنَّكَ رَءُوفٌ رَحِيمٌ",
    "Rabbanā ighfir lanā wa li-ikhwāninā alladhīna sabaqūnā bil-īmān wa lā tajʿal fī qulūbinā ghillan lilladhīna āmanū rabbanā innaka raʾūfun raḥīm.",
    "Our Lord, forgive us and our brothers who preceded us in faith. Leave no resentment in our hearts toward believers. Our Lord, You are kind and merciful."
  ],
  [
    "trial",
    "Protection from trials and forgiveness",
    "60:5",
    "رَبَّنَا لَا تَجْعَلْنَا فِتْنَةً لِلَّذِينَ كَفَرُوا وَاغْفِرْ لَنَا رَبَّنَا إِنَّكَ أَنْتَ الْعَزِيزُ الْحَكِيمُ",
    "Rabbanā lā tajʿalnā fitnatan lilladhīna kafarū waghfir lanā rabbanā innaka anta al-ʿazīzul-ḥakīm.",
    "Our Lord, do not make us a trial for those who disbelieve, and forgive us. You are the Mighty, the Wise."
  ],
  [
    "light",
    "Completion of our light",
    "66:8",
    "رَبَّنَا أَتْمِمْ لَنَا نُورَنَا وَاغْفِرْ لَنَا إِنَّكَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    "Rabbanā atmim lanā nūranā waghfir lanā innaka ʿalā kulli shayʾin qadīr.",
    "Our Lord, complete our light for us and forgive us; You have power over everything."
  ],
  [
    "asiyah",
    "A home near Allah in Paradise",
    "66:11",
    "رَبِّ ابْنِ لِي عِنْدَكَ بَيْتًا فِي الْجَنَّةِ",
    "Rabbi ibni lī ʿindaka baytan fil-jannah.",
    "My Lord, build me a house near You in Paradise."
  ],
  [
    "nuh",
    "Forgiveness for parents and believers",
    "71:28",
    "رَبِّ اغْفِرْ لِي وَلِوَالِدَيَّ وَلِمَنْ دَخَلَ بَيْتِيَ مُؤْمِنًا وَلِلْمُؤْمِنِينَ وَالْمُؤْمِنَاتِ",
    "Rabbi ighfir lī wa liwālidayya wa liman dakhala baytiya muʾminan wa lil-muʾminīna wal-muʾmināt.",
    "My Lord, forgive me, my parents, whoever enters my home as a believer, and believing men and women."
  ]
];
const occasions:[id:string,...fields:RecitationFields][]=[
  [
    "sneeze",
    "After sneezing",
    "Sneezing",
    "الْحَمْدُ لِلَّهِ",
    "Alḥamdu lillāh.",
    "All praise belongs to Allah.",
    "bukhari",
    "6224",
    null,
    "When you sneeze."
  ],
  [
    "sneezeReply",
    "Responding to a sneeze",
    "Sneezing",
    "يَرْحَمُكَ اللَّهُ",
    "Yarḥamukallāh.",
    "May Allah have mercy on you.",
    "bukhari",
    "6224",
    null,
    "When someone sneezes and praises Allah."
  ],
  [
    "sneezeThanks",
    "Reply to the person who prayed for you",
    "Sneezing",
    "يَهْدِيكُمُ اللَّهُ وَيُصْلِحُ بَالَكُمْ",
    "Yahdīkumu-llāhu wa yuṣliḥu bālakum.",
    "May Allah guide you and set your affairs right.",
    "bukhari",
    "6224",
    null,
    "After someone responds to your sneeze with Yarḥamukallāh."
  ],
  [
    "mealEnd",
    "Praise after eating",
    "Food & drink",
    "الْحَمْدُ لِلَّهِ كَثِيرًا طَيِّبًا مُبَارَكًا فِيهِ غَيْرَ مَكْفِيٍّ وَلَا مُوَدَّعٍ وَلَا مُسْتَغْنًى عَنْهُ رَبَّنَا",
    "Alḥamdu lillāhi kathīran ṭayyiban mubārakan fīhi ghayra makfiyyin wa lā muwaddaʿin wa lā mustaghnan ʿanhu rabbanā.",
    "Abundant, pure and blessed praise belongs to Allah; our Lord, we never cease to need You.",
    "bukhari",
    "5458",
    null,
    "After finishing a meal. English is an approximate rendering."
  ],
  [
    "travelStart",
    "Supplication when setting out on a journey",
    "Travel",
    "سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ اللَّهُمَّ إِنَّا نَسْأَلُكَ فِي سَفَرِنَا هَذَا الْبِرَّ وَالتَّقْوَى وَمِنَ الْعَمَلِ مَا تَرْضَى اللَّهُمَّ هَوِّنْ عَلَيْنَا سَفَرَنَا هَذَا وَاطْوِ عَنَّا بُعْدَهُ اللَّهُمَّ أَنْتَ الصَّاحِبُ فِي السَّفَرِ وَالْخَلِيفَةُ فِي الْأَهْلِ اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ وَعْثَاءِ السَّفَرِ وَكَآبَةِ الْمَنْظَرِ وَسُوءِ الْمُنْقَلَبِ فِي الْمَالِ وَالْأَهْلِ",
    "Subḥāna alladhī sakhkhara lanā hādhā wa mā kunnā lahu muqrinīn wa innā ilā rabbinā lamunqalibūn. Allāhumma innā nasʾaluka fī safarinā hādhā al-birra wat-taqwā wa minal-ʿamali mā tarḍā. Allāhumma hawwin ʿalaynā safaranā hādhā waṭwi ʿannā buʿdah. Allāhumma anta aṣ-ṣāḥibu fis-safari wal-khalīfatu fil-ahl. Allāhumma innī aʿūdhu bika min waʿthāʾis-safari wa kaʾābatil-manẓari wa sūʾil-munqalabi fil-māli wal-ahl.",
    "Glory to the One who made this conveyance available to us, which we could not master ourselves; to our Lord we return. O Allah, grant us righteousness, piety and deeds pleasing to You on this journey. Make the journey easy and shorten its distance. You are our companion in travel and the guardian of our family. I seek refuge in You from travel hardship, distressing sights and an unhappy return to wealth and family.",
    "muslim",
    "1342",
    null,
    "When setting out on a journey, say Allāhu akbar three times before this supplication, as reported in the narration."
  ],
  [
    "travelReturn",
    "When returning from travel",
    "Travel",
    "آيِبُونَ تَائِبُونَ عَابِدُونَ لِرَبِّنَا حَامِدُونَ",
    "Āyibūna tāʾibūna ʿābidūna lirabbinā ḥāmidūn.",
    "Returning, repenting, worshipping and praising our Lord.",
    "muslim",
    "1342",
    null,
    "This phrase is added to the travel remembrance on returning; see the full narration."
  ]
];
export function extendRecitations(db:Recitation[],dua:AddRecitation):number{
 let added=0;
 for(const [id,title,ref,arab,latin,meaning] of verses){if(db.some(d=>d.book==='quran'&&d.num===ref))continue;dua('v137-'+id,title,'Additional dua',arab,latin,meaning,'quran',ref,null,'Qur’anic supplication (excerpt where applicable). General dua; no fixed hour or count.','Qur’an');added++}
 for(const [id,...fields] of occasions){if(db.some(d=>d.id==='v137-'+id))continue;dua('v137-'+id,...fields);added++}
 return added;
}
