// Location metadata only; prayer times are fetched dynamically.
// Saudi cities and UAE zones: KACST / AWQAF metadata via SimpleSolat.
export type ProviderZone = {
    country: string;
    region: string;
    zone: string;
    latitude: number;
    longitude: number;
    timezone: string;
    authority: string;
};
export const providerZones: Record<string, ProviderZone> = {
    "Melbourne": {
        "country": "AU",
        "region": "Victoria",
        "zone": "AU1",
        "latitude": -37.8136,
        "longitude": 144.9631,
        "timezone": "Australia/Melbourne",
        "authority": "AlAdhan (calculated)"
    },
    "Geelong": {
        "country": "AU",
        "region": "Victoria",
        "zone": "AU2",
        "latitude": -38.1499,
        "longitude": 144.3617,
        "timezone": "Australia/Melbourne",
        "authority": "AlAdhan (calculated)"
    },
    "Bendigo": {
        "country": "AU",
        "region": "Victoria",
        "zone": "AU3",
        "latitude": -36.757,
        "longitude": 144.2794,
        "timezone": "Australia/Melbourne",
        "authority": "AlAdhan (calculated)"
    },
    "Sydney": {
        "country": "AU",
        "region": "New South Wales",
        "zone": "AU4",
        "latitude": -33.8688,
        "longitude": 151.2093,
        "timezone": "Australia/Sydney",
        "authority": "AlAdhan (calculated)"
    },
    "Newcastle": {
        "country": "AU",
        "region": "New South Wales",
        "zone": "AU5",
        "latitude": -32.9283,
        "longitude": 151.7817,
        "timezone": "Australia/Sydney",
        "authority": "AlAdhan (calculated)"
    },
    "Orange": {
        "country": "AU",
        "region": "New South Wales",
        "zone": "AU6",
        "latitude": -33.2839,
        "longitude": 149.1,
        "timezone": "Australia/Sydney",
        "authority": "AlAdhan (calculated)"
    },
    "Broken Hill": {
        "country": "AU",
        "region": "New South Wales",
        "zone": "AU7",
        "latitude": -31.95,
        "longitude": 141.45,
        "timezone": "Australia/Broken_Hill",
        "authority": "AlAdhan (calculated)"
    },
    "Lord Howe Island": {
        "country": "AU",
        "region": "New South Wales",
        "zone": "AU8",
        "latitude": -31.55,
        "longitude": 159.08,
        "timezone": "Australia/Lord_Howe",
        "authority": "AlAdhan (calculated)"
    },
    "Brisbane": {
        "country": "AU",
        "region": "Queensland",
        "zone": "AU9",
        "latitude": -27.4698,
        "longitude": 153.0251,
        "timezone": "Australia/Brisbane",
        "authority": "AlAdhan (calculated)"
    },
    "Cairns": {
        "country": "AU",
        "region": "Queensland",
        "zone": "AU10",
        "latitude": -16.9186,
        "longitude": 145.7781,
        "timezone": "Australia/Brisbane",
        "authority": "AlAdhan (calculated)"
    },
    "Gold Coast": {
        "country": "AU",
        "region": "Queensland",
        "zone": "AU11",
        "latitude": -28.0167,
        "longitude": 153.4,
        "timezone": "Australia/Brisbane",
        "authority": "AlAdhan (calculated)"
    },
    "Perth": {
        "country": "AU",
        "region": "Western Australia",
        "zone": "AU12",
        "latitude": -31.9523,
        "longitude": 115.8613,
        "timezone": "Australia/Perth",
        "authority": "AlAdhan (calculated)"
    },
    "Broome": {
        "country": "AU",
        "region": "Western Australia",
        "zone": "AU13",
        "latitude": -17.9614,
        "longitude": 122.2359,
        "timezone": "Australia/Perth",
        "authority": "AlAdhan (calculated)"
    },
    "Karratha": {
        "country": "AU",
        "region": "Western Australia",
        "zone": "AU14",
        "latitude": -20.7364,
        "longitude": 116.8463,
        "timezone": "Australia/Perth",
        "authority": "AlAdhan (calculated)"
    },
    "Eucla": {
        "country": "AU",
        "region": "Western Australia",
        "zone": "AU15",
        "latitude": -31.676,
        "longitude": 128.883,
        "timezone": "Australia/Eucla",
        "authority": "AlAdhan (calculated)"
    },
    "Adelaide": {
        "country": "AU",
        "region": "South Australia",
        "zone": "AU16",
        "latitude": -34.9285,
        "longitude": 138.6007,
        "timezone": "Australia/Adelaide",
        "authority": "AlAdhan (calculated)"
    },
    "Mount Gambier": {
        "country": "AU",
        "region": "South Australia",
        "zone": "AU17",
        "latitude": -37.829,
        "longitude": 140.78,
        "timezone": "Australia/Adelaide",
        "authority": "AlAdhan (calculated)"
    },
    "Hobart": {
        "country": "AU",
        "region": "Tasmania",
        "zone": "AU18",
        "latitude": -42.8821,
        "longitude": 147.3272,
        "timezone": "Australia/Hobart",
        "authority": "AlAdhan (calculated)"
    },
    "Launceston": {
        "country": "AU",
        "region": "Tasmania",
        "zone": "AU19",
        "latitude": -41.4332,
        "longitude": 147.1441,
        "timezone": "Australia/Hobart",
        "authority": "AlAdhan (calculated)"
    },
    "Darwin": {
        "country": "AU",
        "region": "Northern Territory",
        "zone": "AU20",
        "latitude": -12.4634,
        "longitude": 130.8456,
        "timezone": "Australia/Darwin",
        "authority": "AlAdhan (calculated)"
    },
    "Alice Springs": {
        "country": "AU",
        "region": "Northern Territory",
        "zone": "AU21",
        "latitude": -23.698,
        "longitude": 133.88,
        "timezone": "Australia/Darwin",
        "authority": "AlAdhan (calculated)"
    },
    "Canberra": {
        "country": "AU",
        "region": "ACT",
        "zone": "AU22",
        "latitude": -35.2809,
        "longitude": 149.13,
        "timezone": "Australia/Sydney",
        "authority": "AlAdhan (calculated)"
    },
    "Colombo": {
        "country": "LK",
        "region": "Western",
        "zone": "LK01",
        "latitude": 6.9271,
        "longitude": 79.8612,
        "timezone": "Asia/Colombo",
        "authority": "ACJU"
    },
    "Jaffna": {
        "country": "LK",
        "region": "Northern",
        "zone": "LK02",
        "latitude": 9.6615,
        "longitude": 80.0255,
        "timezone": "Asia/Colombo",
        "authority": "ACJU"
    },
    "Vavuniya": {
        "country": "LK",
        "region": "Northern",
        "zone": "LK03",
        "latitude": 8.7514,
        "longitude": 80.4971,
        "timezone": "Asia/Colombo",
        "authority": "ACJU"
    },
    "Mannar": {
        "country": "LK",
        "region": "Northern",
        "zone": "LK04",
        "latitude": 8.981,
        "longitude": 79.904,
        "timezone": "Asia/Colombo",
        "authority": "ACJU"
    },
    "Puttalam": {
        "country": "LK",
        "region": "North Western",
        "zone": "LK04",
        "latitude": 8.0362,
        "longitude": 79.8283,
        "timezone": "Asia/Colombo",
        "authority": "ACJU"
    },
    "Anuradhapura": {
        "country": "LK",
        "region": "North Central",
        "zone": "LK05",
        "latitude": 8.3114,
        "longitude": 80.4037,
        "timezone": "Asia/Colombo",
        "authority": "ACJU"
    },
    "Kurunegala": {
        "country": "LK",
        "region": "North Western",
        "zone": "LK06",
        "latitude": 7.4863,
        "longitude": 80.3623,
        "timezone": "Asia/Colombo",
        "authority": "ACJU"
    },
    "Kandy": {
        "country": "LK",
        "region": "Central",
        "zone": "LK07",
        "latitude": 7.2906,
        "longitude": 80.6337,
        "timezone": "Asia/Colombo",
        "authority": "ACJU"
    },
    "Batticaloa": {
        "country": "LK",
        "region": "Eastern",
        "zone": "LK08",
        "latitude": 7.7102,
        "longitude": 81.6924,
        "timezone": "Asia/Colombo",
        "authority": "ACJU"
    },
    "Trincomalee": {
        "country": "LK",
        "region": "Eastern",
        "zone": "LK09",
        "latitude": 8.5874,
        "longitude": 81.2152,
        "timezone": "Asia/Colombo",
        "authority": "ACJU"
    },
    "Badulla": {
        "country": "LK",
        "region": "Uva",
        "zone": "LK10",
        "latitude": 6.9934,
        "longitude": 81.055,
        "timezone": "Asia/Colombo",
        "authority": "ACJU"
    },
    "Ratnapura": {
        "country": "LK",
        "region": "Sabaragamuwa",
        "zone": "LK11",
        "latitude": 6.7056,
        "longitude": 80.3847,
        "timezone": "Asia/Colombo",
        "authority": "ACJU"
    },
    "Galle": {
        "country": "LK",
        "region": "Southern",
        "zone": "LK12",
        "latitude": 6.0535,
        "longitude": 80.221,
        "timezone": "Asia/Colombo",
        "authority": "ACJU"
    },
    "Hambantota": {
        "country": "LK",
        "region": "Southern",
        "zone": "LK13",
        "latitude": 6.124,
        "longitude": 81.1185,
        "timezone": "Asia/Colombo",
        "authority": "ACJU"
    },
    "Gampaha": {
        "country": "LK",
        "region": "Western",
        "zone": "LK01",
        "latitude": 7.0917,
        "longitude": 79.999,
        "timezone": "Asia/Colombo",
        "authority": "ACJU"
    },
    "Kalutara": {
        "country": "LK",
        "region": "Western",
        "zone": "LK01",
        "latitude": 6.5854,
        "longitude": 79.9607,
        "timezone": "Asia/Colombo",
        "authority": "ACJU"
    },
    "Matale": {
        "country": "LK",
        "region": "Central",
        "zone": "LK07",
        "latitude": 7.4675,
        "longitude": 80.6234,
        "timezone": "Asia/Colombo",
        "authority": "ACJU"
    },
    "Nuwara Eliya": {
        "country": "LK",
        "region": "Central",
        "zone": "LK07",
        "latitude": 6.9497,
        "longitude": 80.7891,
        "timezone": "Asia/Colombo",
        "authority": "ACJU"
    },
    "Matara": {
        "country": "LK",
        "region": "Southern",
        "zone": "LK12",
        "latitude": 5.9485,
        "longitude": 80.5353,
        "timezone": "Asia/Colombo",
        "authority": "ACJU"
    },
    "Polonnaruwa": {
        "country": "LK",
        "region": "North Central",
        "zone": "LK05",
        "latitude": 7.9403,
        "longitude": 81.0188,
        "timezone": "Asia/Colombo",
        "authority": "ACJU"
    },
    "Ampara": {
        "country": "LK",
        "region": "Eastern",
        "zone": "LK08",
        "latitude": 7.2975,
        "longitude": 81.682,
        "timezone": "Asia/Colombo",
        "authority": "ACJU"
    },
    "Monaragala": {
        "country": "LK",
        "region": "Uva",
        "zone": "LK10",
        "latitude": 6.8728,
        "longitude": 81.3507,
        "timezone": "Asia/Colombo",
        "authority": "ACJU"
    },
    "Kegalle": {
        "country": "LK",
        "region": "Sabaragamuwa",
        "zone": "LK11",
        "latitude": 7.2513,
        "longitude": 80.3464,
        "timezone": "Asia/Colombo",
        "authority": "ACJU"
    },
    "Mullaitivu": {
        "country": "LK",
        "region": "Northern",
        "zone": "LK03",
        "latitude": 9.2671,
        "longitude": 80.8142,
        "timezone": "Asia/Colombo",
        "authority": "ACJU"
    },
    "Kilinochchi": {
        "country": "LK",
        "region": "Northern",
        "zone": "LK03",
        "latitude": 9.3803,
        "longitude": 80.377,
        "timezone": "Asia/Colombo",
        "authority": "ACJU"
    },
    "Riyadh": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA1001",
        "latitude": 24.67,
        "longitude": 46.69,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Aflaj": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA9",
        "latitude": 22.22,
        "longitude": 46.656,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Hayr": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA150",
        "latitude": 24.404568,
        "longitude": 46.839516,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Hariq": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA23",
        "latitude": 23.62,
        "longitude": 46.52,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Kharj": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA28",
        "latitude": 24.15,
        "longitude": 47.32,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Ad Diriyah": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA4",
        "latitude": 24.74,
        "longitude": 46.58,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Ad Dilam": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA151",
        "latitude": 23.99649,
        "longitude": 47.138344,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Duwadimi": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA64",
        "latitude": 24.5,
        "longitude": 44.38,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Az Zulfi": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA49",
        "latitude": 26.3,
        "longitude": 44.82,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "As Sulayyil": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA48",
        "latitude": 20.47,
        "longitude": 45.57,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Uyaynah": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA191",
        "latitude": 24.9018,
        "longitude": 46.3865,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Ghat": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA19",
        "latitude": 26.03,
        "longitude": 44.95,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Quwaiiyah": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA22",
        "latitude": 24.05,
        "longitude": 45.25,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Majmaah": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA85",
        "latitude": 25.9,
        "longitude": 45.34,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Muzahimiyah": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA87",
        "latitude": 24.48,
        "longitude": 46.29,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Tumair": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA185",
        "latitude": 25.7134,
        "longitude": 45.8707,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Thadig": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA112",
        "latitude": 25.28,
        "longitude": 45.86,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Jalajil": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA186",
        "latitude": 25.6834,
        "longitude": 45.4592,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Huraymila": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA72",
        "latitude": 25.11,
        "longitude": 46.1,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Howtat Bani Tamim": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA71",
        "latitude": 23.49,
        "longitude": 46.86,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Hawtat Sudayr": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA187",
        "latitude": 25.5947,
        "longitude": 45.6184,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Rumah": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA95",
        "latitude": 25.56,
        "longitude": 47.17,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Rawdat Sudayr": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA188",
        "latitude": 25.6187,
        "longitude": 45.5543,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Sudus": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA193",
        "latitude": 24.993744,
        "longitude": 46.207878,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Shagra": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA105",
        "latitude": 25.26,
        "longitude": 45.26,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Dhurma": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA62",
        "latitude": 24.6,
        "longitude": 46.13,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Afif": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA5",
        "latitude": 23.91,
        "longitude": 42.92,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Layla": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA190",
        "latitude": 22.2899,
        "longitude": 46.7188,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Marat": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA152",
        "latitude": 25.0699,
        "longitude": 45.4639,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Malham": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA192",
        "latitude": 25.1625,
        "longitude": 46.3337,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Wadi ad-Dawasir": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA116",
        "latitude": 20.4722,
        "longitude": 44.783,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Ar Rayn": {
        "country": "SA",
        "region": "Riyadh",
        "zone": "SA197",
        "latitude": 23.542,
        "longitude": 45.5159,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Makkah": {
        "country": "SA",
        "region": "Makkah",
        "zone": "SA1002",
        "latitude": 21.426666,
        "longitude": 39.831666,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Adham": {
        "country": "SA",
        "region": "Makkah",
        "zone": "SA154",
        "latitude": 20.423,
        "longitude": 40.8624,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Jumum": {
        "country": "SA",
        "region": "Makkah",
        "zone": "SA26",
        "latitude": 21.63,
        "longitude": 39.7,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Khurma": {
        "country": "SA",
        "region": "Makkah",
        "zone": "SA29",
        "latitude": 21.91,
        "longitude": 42.02,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Taif": {
        "country": "SA",
        "region": "Makkah",
        "zone": "SA109",
        "latitude": 21.25,
        "longitude": 40.4,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Ardhiyat": {
        "country": "SA",
        "region": "Makkah",
        "zone": "SA157",
        "latitude": 19.41604388,
        "longitude": 41.74531637,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Qunfudhah": {
        "country": "SA",
        "region": "Makkah",
        "zone": "SA66",
        "latitude": 19.13,
        "longitude": 41.08,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Kamil": {
        "country": "SA",
        "region": "Makkah",
        "zone": "SA27",
        "latitude": 22.26,
        "longitude": 39.79,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Lith": {
        "country": "SA",
        "region": "Makkah",
        "zone": "SA30",
        "latitude": 20.15,
        "longitude": 40.28,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Turbah": {
        "country": "SA",
        "region": "Makkah",
        "zone": "SA114",
        "latitude": 21.23,
        "longitude": 41.65,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Thuwal": {
        "country": "SA",
        "region": "Makkah",
        "zone": "SA189",
        "latitude": 22.2758,
        "longitude": 39.1132,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Jeddah": {
        "country": "SA",
        "region": "Makkah",
        "zone": "SA74",
        "latitude": 21.5,
        "longitude": 39.17,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Khulais": {
        "country": "SA",
        "region": "Makkah",
        "zone": "SA82",
        "latitude": 22.11,
        "longitude": 39.31,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Dhahban": {
        "country": "SA",
        "region": "Makkah",
        "zone": "SA194",
        "latitude": 21.9309,
        "longitude": 39.116,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Rabigh": {
        "country": "SA",
        "region": "Makkah",
        "zone": "SA93",
        "latitude": 22.79,
        "longitude": 39.03,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Ranyah": {
        "country": "SA",
        "region": "Makkah",
        "zone": "SA96",
        "latitude": 21.28,
        "longitude": 42.82,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Maysan": {
        "country": "SA",
        "region": "Makkah",
        "zone": "SA155",
        "latitude": 20.74756002,
        "longitude": 40.85031999,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Muwayh": {
        "country": "SA",
        "region": "Makkah",
        "zone": "SA198",
        "latitude": 22.4341,
        "longitude": 41.7615,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Bahrah": {
        "country": "SA",
        "region": "Makkah",
        "zone": "SA199",
        "latitude": 21.4023,
        "longitude": 39.4631,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Madinah": {
        "country": "SA",
        "region": "Madinah",
        "zone": "SA1003",
        "latitude": 24.54,
        "longitude": 39.63,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Henakiyah": {
        "country": "SA",
        "region": "Madinah",
        "zone": "SA25",
        "latitude": 24.88,
        "longitude": 40.52,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Ula": {
        "country": "SA",
        "region": "Madinah",
        "zone": "SA38",
        "latitude": 26.55,
        "longitude": 37.96,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al 'Is": {
        "country": "SA",
        "region": "Madinah",
        "zone": "SA158",
        "latitude": 25.0598,
        "longitude": 38.1167,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Badr": {
        "country": "SA",
        "region": "Madinah",
        "zone": "SA50",
        "latitude": 23.78,
        "longitude": 38.8,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Khaybar": {
        "country": "SA",
        "region": "Madinah",
        "zone": "SA77",
        "latitude": 25.71,
        "longitude": 39.28,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Mahd Al Thahab": {
        "country": "SA",
        "region": "Madinah",
        "zone": "SA31",
        "latitude": 23.52,
        "longitude": 40.89,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Yanbu": {
        "country": "SA",
        "region": "Madinah",
        "zone": "SA118",
        "latitude": 24.09,
        "longitude": 38.07,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Wadi Al Fara": {
        "country": "SA",
        "region": "Madinah",
        "zone": "SA200",
        "latitude": 23.3127,
        "longitude": 39.7776,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Buraydah": {
        "country": "SA",
        "region": "Qassim",
        "zone": "SA1004",
        "latitude": 26.35,
        "longitude": 43.96,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Alasyah": {
        "country": "SA",
        "region": "Qassim",
        "zone": "SA14",
        "latitude": 26.77,
        "longitude": 44.22,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Badayea": {
        "country": "SA",
        "region": "Qassim",
        "zone": "SA15",
        "latitude": 26,
        "longitude": 43.73,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Bukayriyah": {
        "country": "SA",
        "region": "Qassim",
        "zone": "SA17",
        "latitude": 26.15,
        "longitude": 43.67,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Busur": {
        "country": "SA",
        "region": "Qassim",
        "zone": "SA195",
        "latitude": 26.2888,
        "longitude": 43.8612,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Ar Rass": {
        "country": "SA",
        "region": "Qassim",
        "zone": "SA42",
        "latitude": 25.86,
        "longitude": 43.48,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Ash Shimasiyah": {
        "country": "SA",
        "region": "Qassim",
        "zone": "SA107",
        "latitude": 26.3189,
        "longitude": 44.2574,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Mithnab": {
        "country": "SA",
        "region": "Qassim",
        "zone": "SA33",
        "latitude": 25.87,
        "longitude": 44.21,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "An Nabhaniyah": {
        "country": "SA",
        "region": "Qassim",
        "zone": "SA46",
        "latitude": 25.94,
        "longitude": 42.95,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Riyadh Al Khabra": {
        "country": "SA",
        "region": "Qassim",
        "zone": "SA100",
        "latitude": 26.04,
        "longitude": 43.55,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Dariyah": {
        "country": "SA",
        "region": "Qassim",
        "zone": "SA160",
        "latitude": 24.7225,
        "longitude": 42.9327,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Uqlat As Suqur": {
        "country": "SA",
        "region": "Qassim",
        "zone": "SA159",
        "latitude": 25.8311,
        "longitude": 42.1879,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Unayzah": {
        "country": "SA",
        "region": "Qassim",
        "zone": "SA89",
        "latitude": 26.09,
        "longitude": 43.97,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Uyun Al Jawa": {
        "country": "SA",
        "region": "Qassim",
        "zone": "SA90",
        "latitude": 26.51,
        "longitude": 43.62,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Quwarah": {
        "country": "SA",
        "region": "Qassim",
        "zone": "SA196",
        "latitude": 26.7716,
        "longitude": 43.4742,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Abanat": {
        "country": "SA",
        "region": "Qassim",
        "zone": "SA201",
        "latitude": 25.5057,
        "longitude": 42.8464,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Dammam": {
        "country": "SA",
        "region": "Eastern Province",
        "zone": "SA1005",
        "latitude": 26.44,
        "longitude": 50.1,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Jubail": {
        "country": "SA",
        "region": "Eastern Province",
        "zone": "SA75",
        "latitude": 27,
        "longitude": 49.66,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Khobar": {
        "country": "SA",
        "region": "Eastern Province",
        "zone": "SA80",
        "latitude": 26.26,
        "longitude": 50.21,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Khafji": {
        "country": "SA",
        "region": "Eastern Province",
        "zone": "SA76",
        "latitude": 28.42,
        "longitude": 48.49,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Dhahran": {
        "country": "SA",
        "region": "Eastern Province",
        "zone": "SA161",
        "latitude": 26.239291,
        "longitude": 50.040259,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Qatif": {
        "country": "SA",
        "region": "Eastern Province",
        "zone": "SA91",
        "latitude": 26.56,
        "longitude": 50,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Mubarraz": {
        "country": "SA",
        "region": "Eastern Province",
        "zone": "SA165",
        "latitude": 25.405807,
        "longitude": 49.548469,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Nairyah": {
        "country": "SA",
        "region": "Eastern Province",
        "zone": "SA37",
        "latitude": 27.47,
        "longitude": 48.47,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Hofuf": {
        "country": "SA",
        "region": "Eastern Province",
        "zone": "SA10",
        "latitude": 25.408,
        "longitude": 49.6132,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Abqaiq": {
        "country": "SA",
        "region": "Eastern Province",
        "zone": "SA2",
        "latitude": 25.93,
        "longitude": 49.66,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Tarut": {
        "country": "SA",
        "region": "Eastern Province",
        "zone": "SA164",
        "latitude": 26.57110001,
        "longitude": 50.07269982,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Hafar Al Batin": {
        "country": "SA",
        "region": "Eastern Province",
        "zone": "SA68",
        "latitude": 28.4,
        "longitude": 45.97,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Ras Tanura": {
        "country": "SA",
        "region": "Eastern Province",
        "zone": "SA97",
        "latitude": 26.71,
        "longitude": 50.07,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Qaryat Al Ulya": {
        "country": "SA",
        "region": "Eastern Province",
        "zone": "SA8",
        "latitude": 27.56,
        "longitude": 47.7,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Ahsa": {
        "country": "SA",
        "region": "Eastern Province",
        "zone": "SA202",
        "latitude": 24.1389,
        "longitude": 49.4277,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Udayd": {
        "country": "SA",
        "region": "Eastern Province",
        "zone": "SA203",
        "latitude": 24.147,
        "longitude": 50.919,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Bayda": {
        "country": "SA",
        "region": "Eastern Province",
        "zone": "SA204",
        "latitude": 26.361417,
        "longitude": 49.969591,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Ras Tannurah": {
        "country": "SA",
        "region": "Eastern Province",
        "zone": "SA209",
        "latitude": 26.7065,
        "longitude": 50.0528,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Abha": {
        "country": "SA",
        "region": "Asir",
        "zone": "SA1006",
        "latitude": 18.22,
        "longitude": 42.51,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Ahad Rafidah": {
        "country": "SA",
        "region": "Asir",
        "zone": "SA7",
        "latitude": 18.17,
        "longitude": 42.84,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Amwah": {
        "country": "SA",
        "region": "Asir",
        "zone": "SA170",
        "latitude": 18.7141,
        "longitude": 43.6591,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Birk": {
        "country": "SA",
        "region": "Asir",
        "zone": "SA171",
        "latitude": 18.2071,
        "longitude": 41.5363,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Harajah": {
        "country": "SA",
        "region": "Asir",
        "zone": "SA169",
        "latitude": 17.9204,
        "longitude": 43.3729,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Almajaridah": {
        "country": "SA",
        "region": "Asir",
        "zone": "SA34",
        "latitude": 19.13,
        "longitude": 41.93,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Namas": {
        "country": "SA",
        "region": "Asir",
        "zone": "SA36",
        "latitude": 19.14,
        "longitude": 42.14,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Bariq": {
        "country": "SA",
        "region": "Asir",
        "zone": "SA166",
        "latitude": 18.9305,
        "longitude": 41.9296,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Belqarn": {
        "country": "SA",
        "region": "Asir",
        "zone": "SA55",
        "latitude": 19.57,
        "longitude": 41.96,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Bishah": {
        "country": "SA",
        "region": "Asir",
        "zone": "SA56",
        "latitude": 20,
        "longitude": 42.6,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Tathleeth": {
        "country": "SA",
        "region": "Asir",
        "zone": "SA110",
        "latitude": 19.55,
        "longitude": 43.52,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Tanumah": {
        "country": "SA",
        "region": "Asir",
        "zone": "SA167",
        "latitude": 18.929,
        "longitude": 42.177,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Khamis Mushait": {
        "country": "SA",
        "region": "Asir",
        "zone": "SA78",
        "latitude": 18.31,
        "longitude": 42.73,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Rojal": {
        "country": "SA",
        "region": "Asir",
        "zone": "SA98",
        "latitude": 18.23,
        "longitude": 42.28,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Sarat Abidah": {
        "country": "SA",
        "region": "Asir",
        "zone": "SA104",
        "latitude": 18.08,
        "longitude": 43.14,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Tarib": {
        "country": "SA",
        "region": "Asir",
        "zone": "SA168",
        "latitude": 18.5667607,
        "longitude": 43.20690401,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Dhahran Al Janub": {
        "country": "SA",
        "region": "Asir",
        "zone": "SA60",
        "latitude": 17.69,
        "longitude": 43.51,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Muhayil": {
        "country": "SA",
        "region": "Asir",
        "zone": "SA84",
        "latitude": 18.54,
        "longitude": 42.05,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Farshah": {
        "country": "SA",
        "region": "Asir",
        "zone": "SA205",
        "latitude": 17.7532,
        "longitude": 43.1529,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Tabuk": {
        "country": "SA",
        "region": "Tabuk",
        "zone": "SA1007",
        "latitude": 28.4,
        "longitude": 36.58,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Umluj": {
        "country": "SA",
        "region": "Tabuk",
        "zone": "SA45",
        "latitude": 25.03,
        "longitude": 37.26,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Wajh": {
        "country": "SA",
        "region": "Tabuk",
        "zone": "SA44",
        "latitude": 26.23,
        "longitude": 36.47,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Tayma": {
        "country": "SA",
        "region": "Tabuk",
        "zone": "SA111",
        "latitude": 28.63,
        "longitude": 38.55,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Haql": {
        "country": "SA",
        "region": "Tabuk",
        "zone": "SA70",
        "latitude": 29.3,
        "longitude": 34.95,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Duba": {
        "country": "SA",
        "region": "Tabuk",
        "zone": "SA59",
        "latitude": 27.35,
        "longitude": 35.69,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Bada": {
        "country": "SA",
        "region": "Tabuk",
        "zone": "SA206",
        "latitude": 28.473,
        "longitude": 35.0278,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Hail": {
        "country": "SA",
        "region": "Hail",
        "zone": "SA1008",
        "latitude": 27.52,
        "longitude": 41.7,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Hait": {
        "country": "SA",
        "region": "Hail",
        "zone": "SA173",
        "latitude": 25.9933,
        "longitude": 40.4669,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "As Sulaymi": {
        "country": "SA",
        "region": "Hail",
        "zone": "SA174",
        "latitude": 26.2896,
        "longitude": 41.3661,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Ash Shamli": {
        "country": "SA",
        "region": "Hail",
        "zone": "SA177",
        "latitude": 26.858595,
        "longitude": 40.328537,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Ash Shinan": {
        "country": "SA",
        "region": "Hail",
        "zone": "SA43",
        "latitude": 27.17,
        "longitude": 42.44,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Ghazalah": {
        "country": "SA",
        "region": "Hail",
        "zone": "SA20",
        "latitude": 26.79,
        "longitude": 41.32,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Baqaa": {
        "country": "SA",
        "region": "Hail",
        "zone": "SA54",
        "latitude": 27.9,
        "longitude": 42.4,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Simira'": {
        "country": "SA",
        "region": "Hail",
        "zone": "SA176",
        "latitude": 26.49941,
        "longitude": 42.12939001,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Mawqaq": {
        "country": "SA",
        "region": "Hail",
        "zone": "SA175",
        "latitude": 27.378545,
        "longitude": 41.179762,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Arar": {
        "country": "SA",
        "region": "Northern Borders",
        "zone": "SA1009",
        "latitude": 30.99,
        "longitude": 41.02,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al 'Uwayqiliyah": {
        "country": "SA",
        "region": "Northern Borders",
        "zone": "SA178",
        "latitude": 30.361771,
        "longitude": 42.250924,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Rafha": {
        "country": "SA",
        "region": "Northern Borders",
        "zone": "SA94",
        "latitude": 29.63,
        "longitude": 43.5,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Turaif": {
        "country": "SA",
        "region": "Northern Borders",
        "zone": "SA115",
        "latitude": 31.68,
        "longitude": 38.66,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Jazan": {
        "country": "SA",
        "region": "Jazan",
        "zone": "SA1010",
        "latitude": 16.89,
        "longitude": 42.54,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Abu Arish": {
        "country": "SA",
        "region": "Jazan",
        "zone": "SA3",
        "latitude": 16.97,
        "longitude": 42.83,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Ahad Al Masarihah": {
        "country": "SA",
        "region": "Jazan",
        "zone": "SA6",
        "latitude": 16.7,
        "longitude": 42.95,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Alharth": {
        "country": "SA",
        "region": "Jazan",
        "zone": "SA24",
        "latitude": 16.78,
        "longitude": 43.22,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Addayer": {
        "country": "SA",
        "region": "Jazan",
        "zone": "SA18",
        "latitude": 17.34,
        "longitude": 43.14,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Aldarb": {
        "country": "SA",
        "region": "Jazan",
        "zone": "SA39",
        "latitude": 17.71,
        "longitude": 42.09,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Reeth": {
        "country": "SA",
        "region": "Jazan",
        "zone": "SA41",
        "latitude": 17.6,
        "longitude": 42.86,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "At Tuwal": {
        "country": "SA",
        "region": "Jazan",
        "zone": "SA181",
        "latitude": 16.528,
        "longitude": 42.9685,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Aridhah": {
        "country": "SA",
        "region": "Jazan",
        "zone": "SA13",
        "latitude": 17.04,
        "longitude": 43.09,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Edabi": {
        "country": "SA",
        "region": "Jazan",
        "zone": "SA11",
        "latitude": 17.24,
        "longitude": 42.95,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Baish": {
        "country": "SA",
        "region": "Jazan",
        "zone": "SA52",
        "latitude": 17.378,
        "longitude": 42.538,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Farasan Island": {
        "country": "SA",
        "region": "Jazan",
        "zone": "SA65",
        "latitude": 16.71,
        "longitude": 42.12,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Samtah": {
        "country": "SA",
        "region": "Jazan",
        "zone": "SA103",
        "latitude": 16.59,
        "longitude": 42.94,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Sabya": {
        "country": "SA",
        "region": "Jazan",
        "zone": "SA101",
        "latitude": 17.15,
        "longitude": 42.62,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Damad": {
        "country": "SA",
        "region": "Jazan",
        "zone": "SA61",
        "latitude": 17.1,
        "longitude": 42.78,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Fayfa": {
        "country": "SA",
        "region": "Jazan",
        "zone": "SA179",
        "latitude": 17.2473,
        "longitude": 43.1069,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Harub": {
        "country": "SA",
        "region": "Jazan",
        "zone": "SA180",
        "latitude": 17.435,
        "longitude": 42.8857,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Najran": {
        "country": "SA",
        "region": "Najran",
        "zone": "SA1011",
        "latitude": 17.52,
        "longitude": 44.2,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Kharkhir": {
        "country": "SA",
        "region": "Najran",
        "zone": "SA79",
        "latitude": 18.85,
        "longitude": 51.819,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Badr Al Janoub": {
        "country": "SA",
        "region": "Najran",
        "zone": "SA51",
        "latitude": 17.88,
        "longitude": 43.72,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Thar": {
        "country": "SA",
        "region": "Najran",
        "zone": "SA113",
        "latitude": 17.97,
        "longitude": 44.11,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Hubuna": {
        "country": "SA",
        "region": "Najran",
        "zone": "SA67",
        "latitude": 17.85,
        "longitude": 43.02,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Khbash": {
        "country": "SA",
        "region": "Najran",
        "zone": "SA81",
        "latitude": 17.6,
        "longitude": 45.066,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Sharorah": {
        "country": "SA",
        "region": "Najran",
        "zone": "SA106",
        "latitude": 17.49,
        "longitude": 47.11,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Yadamah": {
        "country": "SA",
        "region": "Najran",
        "zone": "SA117",
        "latitude": 18.53,
        "longitude": 44.21,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Bahah": {
        "country": "SA",
        "region": "Al Bahah",
        "zone": "SA1012",
        "latitude": 20.01,
        "longitude": 41.47,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Hajrah": {
        "country": "SA",
        "region": "Al Bahah",
        "zone": "SA182",
        "latitude": 20.1954,
        "longitude": 41.0722,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Aqiq": {
        "country": "SA",
        "region": "Al Bahah",
        "zone": "SA12",
        "latitude": 20.27,
        "longitude": 41.66,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Alqura": {
        "country": "SA",
        "region": "Al Bahah",
        "zone": "SA40",
        "latitude": 20.25,
        "longitude": 41.36,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Makhwah": {
        "country": "SA",
        "region": "Al Bahah",
        "zone": "SA32",
        "latitude": 19.78,
        "longitude": 41.43,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Almandaq": {
        "country": "SA",
        "region": "Al Bahah",
        "zone": "SA35",
        "latitude": 20.16,
        "longitude": 41.29,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Baljurashi": {
        "country": "SA",
        "region": "Al Bahah",
        "zone": "SA53",
        "latitude": 19.86,
        "longitude": 41.57,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Ghamid Az Zinad": {
        "country": "SA",
        "region": "Al Bahah",
        "zone": "SA183",
        "latitude": 19.6033,
        "longitude": 41.4813,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Qilwah": {
        "country": "SA",
        "region": "Al Bahah",
        "zone": "SA92",
        "latitude": 19.95,
        "longitude": 41.24,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Bani Hasan": {
        "country": "SA",
        "region": "Al Bahah",
        "zone": "SA207",
        "latitude": 20.051578,
        "longitude": 41.37405,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Sakaka": {
        "country": "SA",
        "region": "Al Jouf",
        "zone": "SA1013",
        "latitude": 29.97,
        "longitude": 40.2,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Al Qurayyat": {
        "country": "SA",
        "region": "Al Jouf",
        "zone": "SA21",
        "latitude": 31.33,
        "longitude": 37.34,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Dumah Al Jandal": {
        "country": "SA",
        "region": "Al Jouf",
        "zone": "SA63",
        "latitude": 29.81,
        "longitude": 39.87,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Tubarjal": {
        "country": "SA",
        "region": "Al Jouf",
        "zone": "SA184",
        "latitude": 30.50098005,
        "longitude": 38.22183997,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Suwayr": {
        "country": "SA",
        "region": "Al Jouf",
        "zone": "SA208",
        "latitude": 30.1147,
        "longitude": 40.3803,
        "timezone": "Asia/Riyadh",
        "authority": "KACST / Umm al-Qura"
    },
    "Abu Dhabi": {
        "country": "AE",
        "region": "Abu Dhabi",
        "zone": "AE1",
        "latitude": 24.4539,
        "longitude": 54.3773,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Dubai": {
        "country": "AE",
        "region": "Dubai",
        "zone": "AE32",
        "latitude": 25.2048,
        "longitude": 55.2708,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Sharjah": {
        "country": "AE",
        "region": "Sharjah",
        "zone": "AE33",
        "latitude": 25.3463,
        "longitude": 55.4209,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Ajman": {
        "country": "AE",
        "region": "Ajman",
        "zone": "AE41",
        "latitude": 25.4052,
        "longitude": 55.5136,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Umm Al Quwain": {
        "country": "AE",
        "region": "Umm Al Quwain",
        "zone": "AE44",
        "latitude": 25.5647,
        "longitude": 55.553,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Ras Al Khaimah": {
        "country": "AE",
        "region": "Ras Al Khaimah",
        "zone": "AE45",
        "latitude": 25.7895,
        "longitude": 55.9432,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Fujairah": {
        "country": "AE",
        "region": "Fujairah",
        "zone": "AE52",
        "latitude": 25.1288,
        "longitude": 56.3265,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Al Ain": {
        "country": "AE",
        "region": "Abu Dhabi",
        "zone": "AE2",
        "latitude": 24.1917,
        "longitude": 55.7606,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Zayed City": {
        "country": "AE",
        "region": "Abu Dhabi",
        "zone": "AE25",
        "latitude": 23.65154,
        "longitude": 53.70197,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Al-Ruwais": {
        "country": "AE",
        "region": "Abu Dhabi",
        "zone": "AE27",
        "latitude": 24.11214,
        "longitude": 52.74258,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Ghantoot": {
        "country": "AE",
        "region": "Abu Dhabi",
        "zone": "AE24",
        "latitude": 24.86473,
        "longitude": 54.90083,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Dalma Island": {
        "country": "AE",
        "region": "Abu Dhabi",
        "zone": "AE4",
        "latitude": 24.48051,
        "longitude": 52.31463,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Al Mirfa": {
        "country": "AE",
        "region": "Abu Dhabi",
        "zone": "AE14",
        "latitude": 24.10235,
        "longitude": 53.47906,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Liwa": {
        "country": "AE",
        "region": "Abu Dhabi",
        "zone": "AE11",
        "latitude": 23.13583,
        "longitude": 53.7881,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Al-Sila'": {
        "country": "AE",
        "region": "Abu Dhabi",
        "zone": "AE13",
        "latitude": 24.09652,
        "longitude": 51.75202,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Sweihan": {
        "country": "AE",
        "region": "Abu Dhabi",
        "zone": "AE31",
        "latitude": 24.38259,
        "longitude": 55.46774,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Al-Khaznah": {
        "country": "AE",
        "region": "Abu Dhabi",
        "zone": "AE19",
        "latitude": 24.14256,
        "longitude": 55.16035,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Al-Qou'": {
        "country": "AE",
        "region": "Abu Dhabi",
        "zone": "AE16",
        "latitude": 23.41519,
        "longitude": 55.42935,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Jebel Hafeet": {
        "country": "AE",
        "region": "Abu Dhabi",
        "zone": "AE15",
        "latitude": 24.05796,
        "longitude": 55.78086,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Al-Shiwayb": {
        "country": "AE",
        "region": "Abu Dhabi",
        "zone": "AE18",
        "latitude": 24.72747,
        "longitude": 55.77019,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Al-Dhahrah": {
        "country": "AE",
        "region": "Abu Dhabi",
        "zone": "AE17",
        "latitude": 23.96771,
        "longitude": 55.47764,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Das Island": {
        "country": "AE",
        "region": "Abu Dhabi",
        "zone": "AE6",
        "latitude": 25.14193,
        "longitude": 52.87754,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Hatta": {
        "country": "AE",
        "region": "Dubai",
        "zone": "AE60",
        "latitude": 24.79756,
        "longitude": 56.12064,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Nazwa": {
        "country": "AE",
        "region": "Dubai",
        "zone": "AE59",
        "latitude": 25.0053,
        "longitude": 55.66173,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Khor Fakkan": {
        "country": "AE",
        "region": "Sharjah",
        "zone": "AE36",
        "latitude": 25.34917,
        "longitude": 56.34781,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Al-Dhaid": {
        "country": "AE",
        "region": "Sharjah",
        "zone": "AE34",
        "latitude": 25.27092,
        "longitude": 55.87682,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Dibba Al-Hisn": {
        "country": "AE",
        "region": "Sharjah",
        "zone": "AE53",
        "latitude": 25.61774,
        "longitude": 56.26893,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Mleiha": {
        "country": "AE",
        "region": "Sharjah",
        "zone": "AE35",
        "latitude": 25.13518,
        "longitude": 55.8843,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Masfout": {
        "country": "AE",
        "region": "Ajman",
        "zone": "AE42",
        "latitude": 24.81543,
        "longitude": 56.0971,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Ghalilah": {
        "country": "AE",
        "region": "Ras Al Khaimah",
        "zone": "AE46",
        "latitude": 25.9975,
        "longitude": 56.07429,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Jebel Jais": {
        "country": "AE",
        "region": "Ras Al Khaimah",
        "zone": "AE50",
        "latitude": 25.84675,
        "longitude": 56.09867,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    },
    "Difta": {
        "country": "AE",
        "region": "Ras Al Khaimah",
        "zone": "AE48",
        "latitude": 25.26715,
        "longitude": 56.17784,
        "timezone": "Asia/Dubai",
        "authority": "AWQAF"
    }
};
export function providerZone(city: string) {
    return Object.hasOwn(providerZones, city) ? providerZones[city] : null;
}
