/**
 * Pure schedule policy, independent of DOM and storage.
 * Uses calculated time windows supplied by the existing clock.
 * Optional steps never gate obligatory prayer; completion is self-reported.
 */
export const dailyOrder=[
 ['Night','Tahajjud / night prayer','Witr'],
 ['Fajr','2 Sunnah before','2 fard','Post-Fajr dhikr','Morning adhkar'],
 ['Duha','Duha Salah'],
 ['Dhuhr','2 or 4 Sunnah before','4 fard','Post-Dhuhr dhikr','2 Sunnah after'],
 ['Asr','Optional prayer before','4 fard','Post-Asr dhikr','Evening adhkar'],
 ['Maghrib','Optional 2 before','3 fard','Post-Maghrib dhikr','2 Sunnah after','Evening adhkar if applicable'],
 ['Isha','4 fard','Post-Isha dhikr','2 Sunnah after','Night prayer / Witr','Bedtime adhkar']
];
export function buildJourney(s,plans,progress,mark){
 if(!s.t.valid)return [];
 const out=[],p=s.current,night=s.nightKey;
 const add=(id,title,kind,guide,optional=true,date=s.date)=>{
  const key=date+'|journey|'+id,r=mark(key);
  out.push({id,title,kind,guide,optional,key,done:!!r.done,skipped:optional&&!!r.skipped});
 };
 const recite=id=>{const plan=plans.find(x=>x.id===id);if(plan){const v=progress(plan);out.push({id:'recite-'+id,title:plan.title,kind:plan.kind,plan,key:plan.key,optional:true,done:v.left===0,remaining:v.left,total:v.total})}};
 const nightly=()=>{add('night','Night prayer / Tahajjud','Voluntary · pairs of 2 rakʿahs','night',true,night);add('witr','Witr','Night prayer · differing rulings','witr',true,night)};
 if(['Night worship','Tahajjud'].includes(s.stage)){nightly();recite('witr');recite('wake');recite('bedtime');return out}
 if(p){
  const friday=p==='Dhuhr'&&s.weekday==='Friday',date=p==='Isha'?night:s.date,id=p+'-fard';
  const prayed=!!mark(date+'|journey|'+id).done;
  // Before-prayer options cease being suggested after fard is confirmed.
  if(!prayed&&!friday){
   const before={Fajr:['Fajr Sunnah','Emphasised Sunnah · 2 rakʿahs'],Dhuhr:['Sunnah before Dhuhr','Emphasised Sunnah · 2 or 4'],Asr:['Voluntary before Asr','Optional · 4 rakʿahs'],Maghrib:['Voluntary before Maghrib','Optional · 2 rakʿahs']}[p];
   if(before)add(p+'-before',...before,p.toLowerCase()+'-before');
  }
  add(id,friday?'Jumuʿah / Dhuhr':p+' Salah',friday?'Obligatory · applicable Friday prayer':'Obligatory · '+({Fajr:2,Dhuhr:4,Asr:4,Maghrib:3,Isha:4}[p])+' rakʿahs',friday?'friday':p.toLowerCase(),false,date);
  recite('post');
  if(!friday&&['Dhuhr','Maghrib','Isha'].includes(p))add(p+'-after','Sunnah after '+p,'Emphasised Sunnah · 2 rakʿahs',p.toLowerCase()+'-after',true,date);
  if(friday)add('Friday-after','Sunnah after Friday prayer','After the prayer you performed','friday-after');
  if(p==='Fajr')recite('morning');
  if(p==='Asr'||p==='Maghrib')recite('evening');
  if(p==='Isha'&&prayed){nightly();recite('witr');recite('bedtime')}
  return out;
 }
 if(s.stage==='Duha')add('duha','Duha Salah','Voluntary · at least 2 rakʿahs','duha');
 recite('morning');recite('evening');return out;
}
/** Limit initial choices to three, always including unfinished fard. */
export function visibleJourney(items){
 const remaining=items.filter(x=>!x.done&&!x.skipped),primary=remaining[0]||null,secondary=remaining.slice(1,3);
 const fard=remaining.find(x=>!x.optional);
 if(fard&&fard!==primary&&!secondary.includes(fard))secondary.splice(1,1,fard);
 const shown=[primary,...secondary].filter(Boolean);
 return {primary,secondary,more:remaining.filter(x=>!shown.includes(x)),review:items.filter(x=>x.done||x.skipped)};
}
