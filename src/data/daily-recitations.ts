import type { Recitation } from "./recitations";
import { phrases } from "./prayer-guide";

// Collection order and counts checked against the supplied reference site on 2026-12-08.
// Classical Arabic, independent English meanings, existing reviewed text where available.
// An item appearing in the reference collection does not make its count obligatory.
export const adhkarReference = "https://dhikr-one-bice.vercel.app/";
const lwa = "https://lifewithallah.com/dhikr-dua/main-adhkar/";
const ref = (book: string, num: string) => "https://sunnah.com/" + book + ":" + num;
const qref = (num: string) => "https://quran.com/" + num.replace(":", "/").replace("–", "-");
type Fields = Pick<Recitation, "title" | "arab" | "latin" | "translation" | "book" | "num" | "n" | "note" | "grade"> & { sourceUrl?: string };

function make(id: string, cat: string, fields: Fields): Recitation {
    return { id, cat, review: "pending", ...fields };
}

const morningOrder = [
    "kursi", "ikhlas", "falaq", "nas", "asbahna-mulk", "bika-asbahna", "sayyid-istighfar",
    "ushhiduka", "ma-asbaha", "afini", "afwa", "alim-ghayb", "bismillah-yadurr", "raditu",
    "ya-hayyu", "fitrah", "rabbil-alamin", "hasbiyallah", "adada-khalqihi", "ilman-nafia",
    "tahlil", "subhanallah-100", "istighfar-100", "salawat",
] as const;
const eveningOrder = [
    "kursi", "ikhlas", "falaq", "nas", "baqarah-end", "asbahna-mulk", "bika-asbahna",
    "sayyid-istighfar", "ushhiduka", "ma-asbaha", "afini", "afwa", "alim-ghayb",
    "bismillah-yadurr", "raditu", "kalimat-tammat", "ya-hayyu", "fitrah", "rabbil-alamin",
    "hasbiyallah", "tahlil", "subhanallah-100", "istighfar-100", "salawat",
] as const;
export const referenceMorning = morningOrder.map((id) => "v17-m-" + id);
export const referenceEvening = eveningOrder.map((id) => "v17-e-" + id);

export function buildDailyRecitations(existing: Recitation[]): Recitation[] {
    const find = (id: string) => {
        const item = existing.find((d) => d.id === id);
        if (!item) throw Error("Missing daily recitation " + id);
        return item;
    };
    const rows: Recitation[] = [];
    const put = (id: string, cat: string, fields: Fields) => rows.push(make(id, cat, fields));
    const from = (id: string, cat: string, base: string, n: number | null, overrides: Partial<Fields> = {}) => {
        const d = find(base);
        put(id, cat, {
            title: d.title, arab: d.arab, latin: d.latin, translation: d.translation,
            book: d.book, num: d.num, n, note: d.note, grade: d.grade,
            sourceUrl: d.sourceUrl || (d.book === "quran" ? qref(d.num) : ref(d.book, d.num)),
            ...overrides,
        });
    };
    for (const evening of [false, true]) {
        const cat = evening ? "Evening" : "Morning";
        const id = (name: string) => "v17-" + (evening ? "e-" : "m-") + name;
        const note = "Part of the selected " + cat.toLowerCase() + " collection; not a religious obligation.";
        const clone = (name: string, base: string, count: number, extra: Partial<Fields> = {}) =>
            from(id(name), cat, base, count, { note, ...extra });
        const add = (name: string, fields: Fields) => put(id(name), cat, fields);
        clone("kursi", "kursi", 1, {
            note: note + " See the morning/evening source for the reported virtue.",
            sourceUrl: qref("2:255"), grade: "Qur’an; occasion-specific report requires review",
        });
        for (const surah of ["ikhlas", "falaq", "nas"] as const) {
            const d = find(surah);
            clone(surah, surah, 3, {
                arab: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\n" + d.arab,
                latin: "Bismillāhir-raḥmānir-raḥīm. " + d.latin,
                note: note + " Abu Dawud 5082; Tirmidhi 3575.",
                grade: "Qur’an; three repetitions reported in Abu Dawud 5082",
            });
        }
        if (evening) {
            const a = find("baqarah285"), b = find("baqarah286");
            clone("baqarah-end", "baqarah285", 1, {
                title: "Last two verses of Al-Baqarah",
                arab: a.arab + "\n" + b.arab, latin: a.latin + "\n" + b.latin,
                translation: a.translation + "\n" + b.translation, num: "2:285–286",
                sourceUrl: qref("2:285–286"),
                note: "Recited at night (Bukhari 5009); included in the requested evening collection. Read both verses together.",
                grade: "Qur’an; authentic report about night recitation",
            });
        }
        clone("asbahna-mulk", evening ? "dominionEvening" : "dominionMorning", 1);
        clone("bika-asbahna", "byMorning", 1, evening ? {
            title: "By You we enter the evening",
            arab: "اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ",
            latin: "Allāhumma bika amsaynā, wa bika aṣbaḥnā, wa bika naḥyā, wa bika namūtu, wa ilaykal-maṣīr.",
            translation: "O Allah, through You we reach evening and morning; by You we live and die, and to You is our return.",
            book: "tirmidhi", num: "3391", sourceUrl: ref("tirmidhi", "3391"),
            grade: "Reported wording; compare Abu Dawud 5068",
        } : {});
        clone("sayyid-istighfar", "sayyid", 1);
        add("ushhiduka", {
            title: "Bear witness to Allah’s oneness",
            arab: "اللَّهُمَّ إِنِّي " + (evening ? "أَمْسَيْتُ" : "أَصْبَحْتُ") + " أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلَائِكَتَكَ، وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللَّهُ لَا إِلَهَ إِلَّا أَنْتَ وَحْدَكَ لَا شَرِيكَ لَكَ، وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ",
            latin: "Allāhumma innī " + (evening ? "amsaytu" : "aṣbaḥtu") + " ush-hiduka, wa ush-hidu ḥamalata ʿarshika, wa malāʾikataka, wa jamīʿa khalqika, annaka antal-lāhu lā ilāha illā anta waḥdaka lā sharīka lak, wa anna Muḥammadan ʿabduka wa rasūluk.",
            translation: "O Allah, as I enter this time I call You, the bearers of Your Throne, Your angels and all Your creation to witness that You alone deserve worship without partner, and Muhammad is Your servant and messenger.",
            book: "abudawud", num: "5069", n: 4, sourceUrl: ref("abudawud", "5069"),
            note: "Four repetitions in the reference collection. This report is graded weak by al-Albani; do not treat the count as established or required.",
            grade: "Disputed / weak (al-Albani)",
        });
        add("ma-asbaha", {
            title: "Thank Allah for His blessings",
            arab: "اللَّهُمَّ مَا " + (evening ? "أَمْسَى" : "أَصْبَحَ") + " بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ",
            latin: "Allāhumma mā " + (evening ? "amsā" : "aṣbaḥa") + " bī min niʿmatin aw bi-aḥadin min khalqika faminka waḥdaka lā sharīka lak, falakal-ḥamdu wa lakash-shukr.",
            translation: "O Allah, whatever blessing has reached me or any of Your creation comes from You alone, without partner. All praise and gratitude belong to You.",
            book: "abudawud", num: "5073", n: 1, sourceUrl: ref("abudawud", "5073"),
            note: "Included in the reference collection; Abu Dawud 5073 is graded weak by al-Albani.",
            grade: "Disputed / weak (al-Albani)",
        });
        clone("afini", "health", 3);
        clone("afwa", "wellbeing", 1);
        add("alim-ghayb", {
            title: "Refuge from evil within and around us",
            arab: "اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ، فَاطِرَ السَّمَاوَاتِ وَالْأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي، وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَى نَفْسِي سُوءًا، أَوْ أَجُرَّهُ إِلَى مُسْلِمٍ",
            latin: "Allāhumma ʿālimal-ghaybi wash-shahādah, fāṭiras-samāwāti wal-arḍ, rabba kulli shayʾin wa malīkah, ash-hadu an lā ilāha illā ant, aʿūdhu bika min sharri nafsī wa min sharrish-shayṭāni wa shirkih, wa an aqtarifa ʿalā nafsī sūʾan aw ajurrahu ilā Muslim.",
            translation: "O Allah, Knower of what is hidden and visible, Originator of the heavens and earth, Lord and Sovereign of everything, I testify that only You deserve worship. I seek Your refuge from my own evil, from Satan and his incitement to shirk, and from wronging myself or bringing harm to another Muslim.",
            book: "abudawud", num: "5067", n: 1, sourceUrl: ref("abudawud", "5067"),
            note: "The extended ending is reported in Tirmidhi 3529. The reference collection combines the reported wording.",
            grade: "Source-linked; extended wording review pending",
        });
        clone("bismillah-yadurr", "protection", 3);
        add("raditu", {
            title: "Contentment with Allah, Islam and the Prophet ﷺ",
            arab: "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا",
            latin: "Raḍītu billāhi rabbā, wa bil-islāmi dīnā, wa bi-Muḥammadin ṣallallāhu ʿalayhi wa sallama nabiyyā.",
            translation: "I am content with Allah as my Lord, Islam as my religion and Muhammad, peace and blessings be upon him, as my prophet.",
            book: "abudawud", num: "5072", n: 3, sourceUrl: ref("abudawud", "5072"),
            note: "Three repetitions follow the supplied collection; compare Tirmidhi 3389. Grading and the specific count require review.",
            grade: "Source-linked; grading differs",
        });
        if (evening) clone("kalimat-tammat", "perfectWords", 3, {
            note: "Three repetitions follow the supplied collection; the specific threefold evening report should be checked separately from Muslim 2709.",
            grade: "Authentic wording; specific repetition report pending review",
        });
        clone("ya-hayyu", "meLiving", 1);
        clone("fitrah", evening ? "fitrahEvening" : "fitrahMorning", 1, {
            note: evening ? find("fitrahEvening").note : note,
        });
        add("rabbil-alamin", {
            title: "Ask for the good of this " + (evening ? "night" : "day"),
            arab: (evening ? "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ رَبِّ الْعَالَمِينَ، اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَ هَذِهِ اللَّيْلَةِ: فَتْحَهَا، وَنَصْرَهَا، وَنُورَهَا، وَبَرَكَتَهَا، وَهُدَاهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِيهَا وَشَرِّ مَا بَعْدَهَا" : "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ رَبِّ الْعَالَمِينَ، اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَ هَذَا الْيَوْمِ: فَتْحَهُ، وَنَصْرَهُ، وَنُورَهُ، وَبَرَكَتَهُ، وَهُدَاهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِيهِ وَشَرِّ مَا بَعْدَهُ"),
            latin: evening ? "Amsaynā wa amsal-mulku lillāhi rabbil-ʿālamīn. Allāhumma innī asʾaluka khayra hādhihil-laylah, fatḥahā wa naṣrahā wa nūrahā wa barakatahā wa hudāhā, wa aʿūdhu bika min sharri mā fīhā wa sharri mā baʿdahā." : "Aṣbaḥnā wa aṣbaḥal-mulku lillāhi rabbil-ʿālamīn. Allāhumma innī asʾaluka khayra hādhal-yawm, fatḥahu wa naṣrahu wa nūrahu wa baratahu wa hudāhu, wa aʿūdhu bika min sharri mā fīhi wa sharri mā baʿdahu.",
            translation: "We have entered this " + (evening ? "night" : "day") + " and sovereignty belongs to Allah, Lord of the worlds. O Allah, I ask You for its good, its openings, help, light, blessings and guidance. I seek refuge in You from its evil and what follows it.",
            book: "abudawud", num: "5084", n: 1, sourceUrl: ref("abudawud", "5084"),
            note: "Included in the reference collection; the cited report is graded weak by al-Albani.",
            grade: "Disputed / weak (al-Albani)",
        });
        clone("hasbiyallah", "trustAllah", 7, {
            note: "Qur’an 9:129; the sevenfold morning/evening count is attributed to Abu al-Darda in Abu Dawud 5081, not an undisputed prophetic prescription.",
            grade: "Qur’an; specific count and attribution disputed",
            sourceUrl: qref("9:129"),
        });
        if (!evening) {
            clone("adada-khalqihi", "juwayriyah", 3);
            clone("ilman-nafia", "fajrProvision", 1, { note: "Reported after Fajr (Ibn Majah 925)." });
        }
        clone("tahlil", "dailyTawhid", evening ? 10 : 100, {
            title: "Affirm Allah’s oneness",
            note: evening ? "The reference collection assigns ten in the evening, citing al-Nasa’i, ʿAmal al-Yawm wa al-Laylah; the exact report and grading require review." : "Bukhari 6403 and Muslim 2691 give the hundredfold daily remembrance; the selected collection places it in the morning.",
            grade: evening ? "Authentic wording; evening-specific count pending review" : "Authentic daily remembrance",
            sourceUrl: evening ? adhkarReference : ref("bukhari", "6403"),
        });
        clone("subhanallah-100", "morningPraise", 100);
        add("istighfar-100", {
            title: "Seek forgiveness and repent",
            arab: "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ",
            latin: "Astaghfirullāha wa atūbu ilayh.",
            translation: "I ask Allah to forgive me and turn back to Him in repentance.",
            book: "bukhari", num: "6307", n: 100, sourceUrl: ref("bukhari", "6307"),
            note: "The reference collection includes one hundred in both morning and evening. Bukhari 6307 and Muslim 2702 concern daily repentance, not a required twice-daily quota.",
            grade: "Authentic general practice; selected collection count",
        });
        add("salawat", {
            title: "Send blessings upon the Prophet ﷺ",
            arab: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ",
            latin: "Allāhumma ṣalli wa sallim ʿalā nabiyyinā Muḥammad.",
            translation: "O Allah, bestow blessings and peace on our prophet Muhammad.",
            book: "reference", num: "Al-Tabarani via al-Mundhiri", n: 10, sourceUrl: adhkarReference,
            note: "General salawat is established in Qur’an 33:56. The tenfold morning/evening report cited by the reference is disputed; treat as a personal target.",
            grade: "General practice established; specific count disputed",
        });
    }

    // In-prayer remembrances are not unique prescriptions for each Sunnah Salah.
    for (const [id, title, sourceTitle, note] of [
        ["v17-before-salam", "Refuge before salam", "Refuge before salam", "A general supplication before salam, not specific to this Sunnah prayer."],
        ["v17-ruku", "Glorification in ruku", "Bowing", "In ruku; no new count imposed here."],
        ["v17-sujud", "Glorification in sujud", "Prostration", "In sujud; no new count imposed here."],
        ["v17-fajr-kafirun", "Surah Al-Kafirun", "Al-Kafirun", "A reported option in the first rakʿah of the Fajr Sunnah (Muslim 726)."],
    ]) {
        const p = phrases.find((p) => p[0] === sourceTitle);
        if (!p) throw Error("Missing prayer recitation " + sourceTitle);
        put(id, "Salah recitations", {
            title, arab: p[1], latin: p[2], translation: p[3], book: p[4], num: p[5],
            n: null, note, grade: "Source-linked", sourceUrl: p[4] === "quran" ? qref(p[5]) : ref(p[4], p[5]),
        });
    }
    from("v17-fajr-ikhlas", "Salah recitations", "ikhlas", null, {
        note: "A reported option in the second rakʿah of the Fajr Sunnah (Muslim 726).",
    });
    put("v17-tahajjud-opening", "Tahajjud", {
        title: "Opening supplication of night prayer",
        arab: "اللَّهُمَّ لَكَ الْحَمْدُ أَنْتَ قَيِّمُ السَّمَاوَاتِ وَالْأَرْضِ وَمَنْ فِيهِنَّ، وَلَكَ الْحَمْدُ لَكَ مُلْكُ السَّمَاوَاتِ وَالْأَرْضِ وَمَنْ فِيهِنَّ، وَلَكَ الْحَمْدُ أَنْتَ نُورُ السَّمَاوَاتِ وَالْأَرْضِ، وَلَكَ الْحَمْدُ أَنْتَ الْحَقُّ وَوَعْدُكَ الْحَقُّ وَلِقَاؤُكَ حَقٌّ وَقَوْلُكَ حَقٌّ وَالْجَنَّةُ حَقٌّ وَالنَّارُ حَقٌّ وَالنَّبِيُّونَ حَقٌّ وَمُحَمَّدٌ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ حَقٌّ وَالسَّاعَةُ حَقٌّ، اللَّهُمَّ لَكَ أَسْلَمْتُ وَبِكَ آمَنْتُ وَعَلَيْكَ تَوَكَّلْتُ وَإِلَيْكَ أَنَبْتُ وَبِكَ خَاصَمْتُ وَإِلَيْكَ حَاكَمْتُ، فَاغْفِرْ لِي مَا قَدَّمْتُ وَمَا أَخَّرْتُ وَمَا أَسْرَرْتُ وَمَا أَعْلَنْتُ، أَنْتَ الْمُقَدِّمُ وَأَنْتَ الْمُؤَخِّرُ، لَا إِلَهَ إِلَّا أَنْتَ",
        latin: "Allāhumma lakal-ḥamd, anta qayyimus-samāwāti wal-arḍi wa man fīhinn. Wa lakal-ḥamd, laka mulkus-samāwāti wal-arḍi wa man fīhinn. Wa lakal-ḥamd, anta nūrus-samāwāti wal-arḍ. Wa lakal-ḥamd, antal-ḥaqq, wa waʿdukal-ḥaqq, wa liqāʾuka ḥaqq, wa qawluka ḥaqq, wal-jannatu ḥaqq, wan-nāru ḥaqq, wan-nabiyyūna ḥaqq, wa Muḥammadun ṣallallāhu ʿalayhi wa sallama ḥaqq, was-sāʿatu ḥaqq. Allāhumma laka aslamtu, wa bika āmantu, wa ʿalayka tawakkaltu, wa ilayka anabtu, wa bika khāṣamtu, wa ilayka ḥākamtu. Faghfir lī mā qaddamtu wa mā akhkhartu, wa mā asrartu wa mā aʿlantu. Antal-muqaddimu wa antal-muʾakhkhir, lā ilāha illā ant.",
        translation: "O Allah, all praise is Yours: You sustain the heavens, earth and those within them. Their kingdom is Yours, and You are their light. You are the Truth, and Your promise, meeting with You, and Your speech are true. Paradise, Hell, the prophets, Muhammad and the Hour are true. I submit to You, believe in You, trust in You, turn to You, argue by Your aid and seek Your judgement. Forgive my past and future sins, secret and open. You bring forward and delay; none deserves worship except You.",
        book: "bukhari", num: "1120", n: null, sourceUrl: ref("bukhari", "1120"),
        note: "One reported opening supplication; alternative authentic openings exist.",
        grade: "Sahih al-Bukhari",
    });
    put("v17-duha-forgiveness", "Duha", {
        title: "Forgiveness after Duha",
        arab: "اللَّهُمَّ اغْفِرْ لِي وَتُبْ عَلَيَّ إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ",
        latin: "Allāhummaghfir lī wa tub ʿalayya innaka antat-tawwābur-raḥīm.",
        translation: "O Allah, forgive me and accept my repentance. You are the One who accepts repentance, the Merciful.",
        book: "adab", num: "619", n: 100, sourceUrl: ref("adab", "619"),
        note: "Reported after Duha in Al-Adab Al-Mufrad 619. It is a voluntary remembrance, not a condition of Duha.",
        grade: "Source-linked; scholarly review pending",
    });
    put("v17-witr-qunut", "Witr", {
        title: "Qunut supplication",
        arab: "اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ، وَعَافِنِي فِيمَنْ عَافَيْتَ، وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ، وَبَارِكْ لِي فِيمَا أَعْطَيْتَ، وَقِنِي شَرَّ مَا قَضَيْتَ، فَإِنَّكَ تَقْضِي وَلَا يُقْضَى عَلَيْكَ، وَإِنَّهُ لَا يَذِلُّ مَنْ وَالَيْتَ، تَبَارَكْتَ رَبَّنَا وَتَعَالَيْتَ",
        latin: "Allāhummah-dinī fīman hadayt, wa ʿāfinī fīman ʿāfayt, wa tawallanī fīman tawallayt, wa bārik lī fīmā aʿṭayt, wa qinī sharra mā qaḍayt, fa innaka taqḍī wa lā yuqḍā ʿalayk, wa innahu lā yadhillu man wālayt, tabārakta rabbanā wa taʿālayt.",
        translation: "O Allah, guide me with those You have guided, grant me well-being with those You have granted well-being, take me under Your care, bless what You have given me and protect me from the evil of what You have decreed. You decree and none decrees over You. Whoever You befriend is not humiliated. Blessed and Exalted are You, our Lord.",
        book: "abudawud", num: "1425", n: null, sourceUrl: ref("abudawud", "1425"),
        note: "During Witr when Qunut is applicable; schools differ on its timing and practice.",
        grade: "Reported from al-Hasan ibn Ali",
    });

    return rows;
}
