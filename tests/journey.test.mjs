// Run with Node 22+: node --experimental-default-type=module tests/journey.test.mjs
import assert from 'node:assert/strict';
import {buildJourney,visibleJourney,journeyReady} from '../src/domain/journey.js';
import {prayerGuides} from '../src/data/prayer-guide.js';
import {prayerGuideHTML} from '../src/ui/journey.js';
const plans=['post','morning','evening','witr','wake','bedtime'].map(id=>({id,key:id,title:id,kind:'Remembrance',ids:['x']}));
const state=stage=>({t:{valid:true},stage,current:['Fajr','Dhuhr','Asr','Maghrib','Isha'].includes(stage)?stage:null,date:'2026-11-29',nightKey:'2026-11-28',weekday:'Sunday'});
const marks={},stats=()=>({left:1,total:1}),items=stage=>buildJourney(state(stage),plans,stats,k=>marks[k]||{});
const expected={Fajr:'Fajr-before,Fajr-fard,recite-post,recite-morning',Dhuhr:'Dhuhr-before,Dhuhr-fard,recite-post,Dhuhr-after',Asr:'Asr-before,Asr-fard,recite-post,recite-evening',Maghrib:'Maghrib-before,Maghrib-fard,recite-post,Maghrib-after,recite-evening',Isha:'Isha-fard,recite-post,Isha-after'};
for(const [stage,ids] of Object.entries(expected))assert.equal(items(stage).map(x=>x.id).join(),ids);
marks['2026-11-29|journey|Fajr-before']={skipped:true};
assert.equal(visibleJourney(items('Fajr')).primary.id,'Fajr-fard');
marks['2026-11-29|journey|Fajr-fard']={done:true};
assert.equal(visibleJourney(items('Fajr')).primary.id,'recite-post');
assert.equal(items('Fajr').find(x=>x.id==='Fajr-before')?.skipped,true);
assert.equal(items('Tahajjud')[0].guide,'night');
assert.equal(items('Duha').find(x=>x.guide==='duha').guide,'duha');
assert.equal(buildJourney({...state('Dhuhr'),weekday:'Friday'},plans,stats,()=>({})).some(x=>x.id==='Dhuhr-before'),false);
for(const id of Object.keys(prayerGuides)){
 const html=prayerGuideHTML({id,guide:id,kind:'Prayer'},{escape:String,source:(...x)=>x.join(' '),proofHTML:()=>'',prefs:{translit:true,translation:true}});
 assert.ok(html.includes('When to pray'));
 assert.ok(html.includes('التَّحِيَّاتُ'));
}
console.log('Journey tests passed');

for(const stage of ['Tahajjud','Night worship','Isha']){
 const result=items(stage);
 assert.ok(!result.some(x=>['recite-bedtime','recite-wake'].includes(x.id)));
}
assert.equal(items('Tahajjud').some(x=>x.id==='recite-witr'),false);
assert.equal(buildJourney({...state('Fajr'),min:355,t:{valid:true,Sunrise:360}},plans,stats,()=>({}))[0].id,'Fajr-fard');
assert.equal(buildJourney({...state('Sunrise')},plans,stats,()=>({})).some(x=>x.guide==='duha'),false);

const active=buildJourney(state('Dhuhr'),plans,stats,()=>({}));
assert.equal(journeyReady(active.find(x=>x.id==='Dhuhr-before'),active),true);
assert.equal(journeyReady(active.find(x=>x.id==='Dhuhr-fard'),active),true);
assert.equal(journeyReady(active.find(x=>x.id==='recite-post'),active),false);
const prayed=buildJourney(state('Dhuhr'),plans,stats,k=>({done:k.endsWith('Dhuhr-fard')}));
assert.equal(journeyReady(prayed.find(x=>x.id==='recite-post'),prayed),true);
assert.equal(journeyReady(prayed.find(x=>x.id==='Dhuhr-after'),prayed),true);
assert.equal(journeyReady(prayed.find(x=>x.id==='Dhuhr-fard'),prayed),false);
assert.equal(journeyReady({id:'extra'},prayed),false);

const fajrReady=visibleJourney(buildJourney(state('Fajr'),plans,stats,()=>({})));
assert.equal(fajrReady.primary.id,'Fajr-before');
assert.deepEqual(fajrReady.secondary.map(x=>x.id),['Fajr-fard','recite-morning']);
