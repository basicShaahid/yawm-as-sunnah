// Standalone catalog and discovery UI. The calling app supplies the existing prayer model,
// recitation database, and reader. No new religious timing rules are inferred here.
import {orderedTeachings} from '../data/hadith.js';

const definitions=[
 ['Main adhkar','Morning adhkar',d=>['Morning','Morning / evening'].includes(d.cat)],
 ['Main adhkar','Evening adhkar',d=>['Evening','Morning / evening'].includes(d.cat)],
 ['Main adhkar','After Salah',d=>['After Salah','After Salah variants','After Fajr','After Maghrib','End of Salah · timing differs'].includes(d.cat)],
 ['Main adhkar','Before sleep',d=>d.cat==='Sleep'||['kursi','ikhlas','falaq','nas'].includes(d.id)],
 ['Main adhkar','Night worship & Tahajjud',d=>['Night waking','After Witr'].includes(d.cat)||['baqarah285','baqarah286'].includes(d.id)],
 ['Main adhkar','Praises of Allah',d=>['Additional dhikr','Daily dhikr'].includes(d.cat)],
 ['Main adhkar','Qur’anic duas',d=>d.book==='quran'&&['Additional dua','Hardship'].includes(d.cat)],
 ['Main adhkar','Sunnah duas',d=>d.book!=='quran'&&d.cat==='Additional dua'],
 ['Main adhkar','Forgiveness',d=>['forgive','sayyid','dailyRepent','adam','forgiveFamily'].includes(d.id)],
 ['Main adhkar','Friday & salawat',d=>d.cat==='Friday'],
 ['Everyday occasions','Waking up',d=>d.id==='wake'],
 ['Everyday occasions','Lavatory & wudu',d=>['toilet','exittoilet','wuduWitness'].includes(d.id)],
 ['Everyday occasions','Home',d=>d.id==='leaveHome'],
 ['Everyday occasions','Adhan & mosque',d=>['adhan','mosquein','mosqueout'].includes(d.id)],
 ['Everyday occasions','Food & drink',d=>d.id==='food'],
 ['Everyday occasions','Health & protection',d=>d.cat==='Health and protection'],
 ['Everyday occasions','Hardship & ease',d=>d.cat==='Hardship'||['anxiety','musaEase','patience','yunus'].includes(d.id)],
 ['Everyday occasions','Family',d=>['parents','family','forgiveFamily'].includes(d.id)],
 ['Everyday occasions','Nature',d=>d.id==='rain'],
 ['Special occasions','Ramadan',d=>d.cat==='Ramadan']
];
export function categories(db){
 const groups=definitions.map(([section,title,test])=>({section,title,items:db.filter(d=>d.cat!=='Review required'&&test(d))})).filter(g=>g.items.length);
 const assigned=new Set(groups.flatMap(g=>g.items.map(d=>d.id)));
 const other=db.filter(d=>!assigned.has(d.id)&&d.cat!=='Review required');
 if(other.length)groups.push({section:'Everyday occasions',title:'Other supplications',items:other});
 const pending=db.filter(d=>d.cat==='Review required');
 if(pending.length)groups.push({section:'Further review',title:'Entries awaiting verification',items:pending});
 return groups;
}
const textMatch=(q,normalize,parts)=>!q||normalize(parts.join(' ')).includes(normalize(q).trim());
const glyphs=['☀','☾','◇','✧','◉','✦'];
export function libraryBody({db,selected,query,escape,normalize,refs}){
 const groups=categories(db),g=groups.find(g=>g.title===selected);
 const match=d=>textMatch(query,normalize,[d.title,d.arab,d.latin,d.translation,d.note,d.cat,refs[d.book],d.num,...groups.filter(g=>g.items.includes(d)).map(g=>g.title)]);
 const card=d=>'<button type="button" class="catalog-entry" data-dua="'+escape(d.id)+'"><span class="tag">'+escape(d.cat)+'</span><strong>'+escape(d.title)+'</strong><span class="catalog-arab" lang="ar" dir="rtl">'+escape(d.arab)+'</span><span class="small">'+escape((refs[d.book]||d.book)+' '+d.num)+'</span><span class="catalog-open">Read & recite ›</span></button>';
 if(query.trim()||g){
  const items=(g?g.items:db).filter(match);
  return '<div class="catalog-subhead">'+(g?'<button class="secondary" data-v135-category="">‹ All categories</button>':'')+'<h2>'+escape(g?.title||'Search results')+'</h2><span class="small">'+items.length+' entries</span></div><div class="catalog-entries">'+(items.map(card).join('')||'<p class="small">No matching duas.</p>')+'</div>';
 }
 return [...new Set(groups.map(g=>g.section))].map(section=>'<section class="catalog-section"><h2>'+escape(section)+'</h2><div class="catalog-grid">'+groups.filter(g=>g.section===section).map((g,i)=>'<button type="button" class="catalog-category" data-v135-category="'+escape(g.title)+'"><span class="catalog-glyph" aria-hidden="true">'+glyphs[i%glyphs.length]+'</span><strong>'+escape(g.title)+'</strong><span class="small">'+g.items.length+' recitations</span><span class="catalog-open">Open collection ›</span></button>').join('')+'</div></section>').join('');
}
export function exploreItems({db,plans,actions,stage,query,normalize,refs,topicMap}){
 const q=query.trim(),search=!!q;
 const eligible=plans.filter(p=>!p.conditional),timed=new Set(eligible.flatMap(p=>p.ids));
 const general=db.filter(d=>['Additional dua','Additional dhikr','Daily dhikr'].includes(d.cat)&&d.id!=='juwayriyah');
 const duas=(search?db.filter(d=>d.cat!=='Review required'):[...db.filter(d=>timed.has(d.id)),...general]).filter((d,i,a)=>a.findIndex(x=>x.id===d.id)===i).filter(d=>textMatch(q,normalize,[d.title,d.arab,d.latin,d.translation,d.note,d.cat,refs[d.book],d.num,...Object.keys(topicMap).filter(k=>topicMap[k].includes(d.id))])).map(d=>({type:'dua',d,timed:timed.has(d.id)}));
 const acts=actions.filter(t=>textMatch(q,normalize,[t.title,t.desc,t.kind,t.ref?.join(' ')])).map(t=>({type:'action',t}));
 const hadith=orderedTeachings(stage,search).filter(h=>textMatch(q,normalize,[h.title,h.summary,h.tags,'Sahih al-Bukhari',h.n])).map(h=>({type:'hadith',h}));
 // Time-specific items appear first. Interleave content types instead of randomizing them.
 // This is a finite collection: each source record occurs at most once per view.
 const result=[];
 const queues=[hadith,duas,acts];while(queues.some(q=>q.length))for(const q of queues)if(q.length)result.push(q.shift());
 return result;
}
export function exploreBody({items,escape,refs}){
 const card=x=>{
  if(x.type==='hadith'){const h=x.h;return '<article class="discovery-tile discovery-hadith"><span class="tag">Did you know? · Sahih hadith</span><span class="discovery-glyph" aria-hidden="true">✧</span><h3>'+escape(h.title)+'</h3><p>'+escape(h.summary)+'</p><p class="small">Summary · Sahih al-Bukhari '+h.n+'</p><button class="secondary" data-v135-hadith="'+h.n+'">Read Arabic hadith ›</button><a href="https://sunnah.com/bukhari:'+h.n+'" target="_blank" rel="noopener noreferrer">Full narration & translation ↗</a><div class="hadith-text" data-hadith-text="'+h.n+'" hidden></div></article>'}
  if(x.type==='action'){const t=x.t;return '<button class="discovery-tile discovery-action" data-task="'+escape(t.id)+'"><span class="tag">Sunnah / worship guidance</span><span class="discovery-glyph" aria-hidden="true">◇</span><h3>'+escape(t.title)+'</h3><p>'+escape(t.desc)+'</p>'+(t.ref?'<span class="small">'+escape((refs[t.ref[0]]||t.ref[0])+' '+t.ref[1])+'</span>':'')+'<span class="catalog-open">Read guidance ›</span></button>'}
  const d=x.d;return '<button class="discovery-tile discovery-dua" data-v135-dua="'+escape(d.id)+'"><span class="tag">'+escape(x.timed?'Relevant now · '+d.cat:d.cat)+'</span><h3>'+escape(d.title)+'</h3><span class="discovery-arab" lang="ar" dir="rtl">'+escape(d.arab)+'</span><p>'+escape(d.translation)+'</p><span class="small">'+escape(d.note)+'</span><span class="small">'+escape((refs[d.book]||d.book)+' '+d.num)+'</span><span class="catalog-open">Read dua ›</span></button>';
 };
 return '<div class="discovery-grid">'+(items.map(card).join('')||'<p class="small">No matching content. Try a different search or browse the Dua library.</p>')+'</div>';
}
