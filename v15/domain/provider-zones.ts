// Explicit provider zones from SimpleSolat data/zones/*.yaml, checked 2026-12-07.
// Unmapped cities do not receive guessed zones. Candidate data is preview-only.
export const providerZones:Record<string,{country:string;zone:string;timezone:string;authority:string}> = {
 "Singapore": {
  "country": "SG",
  "zone": "SGP01",
  "timezone": "Asia/Singapore",
  "authority": "MUIS"
 },
 "Doha": {
  "country": "QA",
  "zone": "QA01",
  "timezone": "Asia/Qatar",
  "authority": "Qatar Ministry of Awqaf"
 },
 "Kuala Lumpur": {
  "country": "MY",
  "zone": "WLY01",
  "timezone": "Asia/Kuala_Lumpur",
  "authority": "JAKIM"
 },
 "Putrajaya": {
  "country": "MY",
  "zone": "WLY01",
  "timezone": "Asia/Kuala_Lumpur",
  "authority": "JAKIM"
 },
 "George Town (Penang)": {
  "country": "MY",
  "zone": "PNG01",
  "timezone": "Asia/Kuala_Lumpur",
  "authority": "JAKIM"
 },
 "Johor Bahru": {
  "country": "MY",
  "zone": "JHR02",
  "timezone": "Asia/Kuala_Lumpur",
  "authority": "JAKIM"
 },
 "Ipoh": {
  "country": "MY",
  "zone": "PRK02",
  "timezone": "Asia/Kuala_Lumpur",
  "authority": "JAKIM"
 },
 "Kota Bharu": {
  "country": "MY",
  "zone": "KTN01",
  "timezone": "Asia/Kuala_Lumpur",
  "authority": "JAKIM"
 },
 "Kuching": {
  "country": "MY",
  "zone": "SWK08",
  "timezone": "Asia/Kuching",
  "authority": "JAKIM"
 },
 "Kota Kinabalu": {
  "country": "MY",
  "zone": "SBH07",
  "timezone": "Asia/Kuching",
  "authority": "JAKIM"
 },
 "Jakarta": {
  "country": "ID",
  "zone": "DKI02",
  "timezone": "Asia/Jakarta",
  "authority": "Kemenag"
 },
 "Makassar": {
  "country": "ID",
  "zone": "SSL22",
  "timezone": "Asia/Makassar",
  "authority": "Kemenag"
 },
 "Jayapura": {
  "country": "ID",
  "zone": "PAP30",
  "timezone": "Asia/Jayapura",
  "authority": "Kemenag"
 },
 "Jeddah": {
  "country": "SA",
  "zone": "SA74",
  "timezone": "Asia/Riyadh",
  "authority": "KACST / Umm al-Qura"
 },
 "Makkah": {
  "country": "SA",
  "zone": "SA1002",
  "timezone": "Asia/Riyadh",
  "authority": "KACST / Umm al-Qura"
 },
 "Madinah": {
  "country": "SA",
  "zone": "SA1003",
  "timezone": "Asia/Riyadh",
  "authority": "KACST / Umm al-Qura"
 },
 "Dubai": {
  "country": "AE",
  "zone": "AE32",
  "timezone": "Asia/Dubai",
  "authority": "AWQAF"
 },
 "Sharjah": {
  "country": "AE",
  "zone": "AE33",
  "timezone": "Asia/Dubai",
  "authority": "AWQAF"
 },
 "Abu Dhabi": {
  "country": "AE",
  "zone": "AE1",
  "timezone": "Asia/Dubai",
  "authority": "AWQAF"
 },
 "Colombo": {
  "country": "LK",
  "zone": "LK01",
  "timezone": "Asia/Colombo",
  "authority": "ACJU"
 },
 "Kandy": {
  "country": "LK",
  "zone": "LK07",
  "timezone": "Asia/Colombo",
  "authority": "ACJU"
 },
 "Galle": {
  "country": "LK",
  "zone": "LK12",
  "timezone": "Asia/Colombo",
  "authority": "ACJU"
 },
 "Jaffna": {
  "country": "LK",
  "zone": "LK02",
  "timezone": "Asia/Colombo",
  "authority": "ACJU"
 },
 "Trincomalee": {
  "country": "LK",
  "zone": "LK09",
  "timezone": "Asia/Colombo",
  "authority": "ACJU"
 },
 "Bandar Seri Begawan": {
  "country": "BN",
  "zone": "BRN01",
  "timezone": "Asia/Brunei",
  "authority": "KHEU"
 },
 "Sarajevo": {
  "country": "BA",
  "zone": "BA77",
  "timezone": "Europe/Sarajevo",
  "authority": "IZ BiH / Vaktija"
 },
 "Istanbul": {
  "country": "TR",
  "zone": "TR9541",
  "timezone": "Europe/Istanbul",
  "authority": "Diyanet"
 },
 "Ankara": {
  "country": "TR",
  "zone": "TR9206",
  "timezone": "Europe/Istanbul",
  "authority": "Diyanet"
 },
 "Tirana": {
  "country": "AL",
  "zone": "AL11203",
  "timezone": "Europe/Tirane",
  "authority": "KMSH"
 }
};
export function providerZone(city:string){return Object.hasOwn(providerZones,city)?providerZones[city]:null;}
