import {NextResponse} from "next/server";
import {muisDataset,parseMuisRow} from "../../../v15/domain/muis-timetable";
export async function GET(request:Request){
 const date=new URL(request.url).searchParams.get("date")||"";
 if(!/^20\\d{2}-\\d{2}-\\d{2}$/.test(date)||date<"2026-01-01"||!Number.isFinite(Date.parse(date+"T00:00:00Z"))||new Date(date+"T00:00:00Z").toISOString().slice(0,10)!==date)return NextResponse.json({error:"Invalid date"},{status:400});
 try{
  const url=new URL("https://data.gov.sg/api/action/datastore_search");
  url.searchParams.set("resource_id",muisDataset);url.searchParams.set("filters",JSON.stringify({Date:date}));url.searchParams.set("limit","2");
  const res=await fetch(url,{next:{revalidate:86400},signal:AbortSignal.timeout(8000)});
  if(!res.ok)throw Error("Provider unavailable");
  const data=await res.json();const records=data?.result?.records;
  if(data.success!==true||!Array.isArray(records)||records.length!==1)throw Error("Date unavailable");
  const times=parseMuisRow(records[0],date);if(!times)throw Error("Invalid timetable");
  return NextResponse.json({country:"SG",timezone:"Asia/Singapore",date,source:"MUIS / data.gov.sg",sourceUrl:"https://data.gov.sg/datasets/"+muisDataset+"/view",times},{headers:{"Cache-Control":"public, s-maxage=86400, stale-while-revalidate=3600"}});
 }catch{return NextResponse.json({error:"Official timetable unavailable for this date"},{status:503});}
}
