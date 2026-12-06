import {NextResponse} from "next/server";
import {muisDataset,parseMuisRow} from "../../../v15/domain/muis-timetable";
import {providerZone} from "../../../v15/domain/provider-zones";
import {parseProviderDay} from "../../../v15/domain/provider-timetable";
export async function GET(request:Request){
 const params=new URL(request.url).searchParams,date=params.get("date")||"",city=params.get("city")||"Singapore";
 if(!/^20\d{2}-\d{2}-\d{2}$/.test(date)||date<"2026-01-01"||!Number.isFinite(Date.parse(date+"T00:00:00Z"))||new Date(date+"T00:00:00Z").toISOString().slice(0,10)!==date)return NextResponse.json({error:"Invalid date"},{status:400});
 const zone=providerZone(city);if(!zone)return NextResponse.json({error:"No verified zone mapping for this city"},{status:400});
 try{
  if(zone.country==="SG"){
   const url=new URL("https://data.gov.sg/api/action/datastore_search");
   url.searchParams.set("resource_id",muisDataset);url.searchParams.set("filters",JSON.stringify({Date:date}));url.searchParams.set("limit","2");
   const res=await fetch(url,{next:{revalidate:21600},signal:AbortSignal.timeout(8000)});
   if(!res.ok)throw Error("Provider unavailable");
   const data=await res.json(),records=data?.result?.records;
   if(data.success!==true||!Array.isArray(records)||records.length!==1)throw Error("Date unavailable");
   const times=parseMuisRow(records[0],date);if(!times)throw Error("Invalid timetable");
   return NextResponse.json({...zone,city,date,source:"MUIS / data.gov.sg",sourceUrl:"https://data.gov.sg/datasets/"+muisDataset+"/view",official:true,provisional:false,times},{headers:{"Cache-Control":"public, s-maxage=21600"}});
  }
  const url="https://simplesolat-data.netlify.app/prayer-times/"+zone.country+"/"+zone.zone+"/"+date.slice(0,7)+".json";
  const res=await fetch(url,{next:{revalidate:21600},signal:AbortSignal.timeout(8000)});
  if(!res.ok)throw Error("Provider unavailable");
  const result=parseProviderDay(await res.json(),date);if(!result)throw Error("Invalid timetable");
  return NextResponse.json({...zone,city,date,source:zone.authority+" via SimpleSolat",sourceUrl:url,official:false,...result},{headers:{"Cache-Control":"public, s-maxage=21600"}});
 }catch{return NextResponse.json({error:"Published timetable unavailable for this city and date"},{status:503});}
}
