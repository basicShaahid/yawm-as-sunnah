import {dailyOrder,visibleJourney} from '../domain/journey.js';
import {prayerGuides,phrases,steps} from '../data/prayer-guide.js';
// All timing and completion policy lives in the domain module, not markup.
/** Circular selector: one large action, two supporting actions, no clipped text.
 * Completion buttons sit outside the circles; native buttons support keyboard and touch.
 */
export function journeyHome({s,items,occasions=[],escape:e,periodLabel,fmt,clock,duration,preview,animate}){
 const {primary,secondary,more,review}=visibleJourney(items);
 const upcoming=Number.isFinite(s.upcomingMin)&&Number.isFinite(s.min)?duration(Math.max(0,s.upcomingMin-s.min)):'';
 const isNight=['Night worship','Tahajjud'].includes(s.stage);
 const glyphs={night:'<path d="M15 2a10 10 0 1 0 7 15A10 10 0 0 1 15 2z"/>',prayer:'<path d="M4 22V9l8-7 8 7v13zM9 22v-8l3-3 3 3v8"/>',dhikr:'<circle cx="12" cy="10" r="7" stroke-dasharray="1 3" stroke-width="3"/><path d="M12 17v5"/>',extra:'<path d="M12 2l2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7z"/>'};
 const circle=(x,large=false)=>{
  const extra=x.id==='extra',action=extra?'data-y14-more="1"':(x.plan?'data-journey-plan':'data-journey-prayer')+'="'+e(x.id)+'"';
  const glyph=extra?'extra':x.done?'complete':x.plan?'dhikr':['night','witr'].includes(x.guide)?'night':'prayer';
  const icon=glyph==='complete'?'<path d="m4 12 5 5L20 6"/>':glyphs[glyph];
  const desc=x.done?'Completed':x.skipped?'Not selected':x.remaining!==undefined?x.remaining+' remaining':x.kind;
  const percent=x.done?100:x.plan?Math.round(100*(x.total-x.remaining)/Math.max(1,x.total)):0;
  return '<button type="button" class="journey-orb '+(large?'orb-main':'orb-small')+(x.done?' orb-complete':'')+'" '+action+'><svg class="orb-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" class="orb-track"/>'+(percent?'<circle cx="50" cy="50" r="47" class="orb-fill" pathLength="100" stroke-dasharray="'+percent+' 100"/>':'')+'</svg><span class="orb-copy"><svg class="orb-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icon+'</svg><strong>'+e(x.title)+'</strong><span class="orb-description">'+e(desc)+'</span><span class="orb-link">'+(extra?'Explore ›':x.done?'Review ›':x.plan?'Read & recite ›':'Learn & pray ›')+'</span></span></button>';
 };
 const extra={id:'extra',title:'Additional Sunnah & duas',kind:'Optional remembrance'};
 const focus=primary||extra;
 const companions=secondary.slice();
 // Keep a completed step visible in gold when room permits, without hiding active choices.
 for(const x of review.filter(x=>x.done).slice().reverse()){if(companions.length>=2)break;companions.push(x)}
 if(companions.length<2&&focus!==extra)companions.push(extra);
 const companionIds=new Set(companions.map(x=>x.id));
 const reviews=review.filter(x=>!companionIds.has(x.id));
 const actions=primary&&!primary.plan&&!primary.done?'<div class="orb-actions"><button type="button" class="primary" data-journey-done="'+e(primary.id)+'">I have prayed</button>'+(primary.optional?'<button type="button" class="secondary" data-journey-skip="'+e(primary.id)+'">Not now</button>':'')+'</div>':'';
 const row=x=>'<button type="button" class="orb-list-row '+(x.done?'orb-row-complete':'')+'" '+(x.plan?'data-journey-plan':'data-journey-prayer')+'="'+e(x.id)+'"><span><strong>'+e(x.title)+'</strong><small>'+e(x.done?'Completed':x.skipped?'Not selected':x.kind)+'</small></span><span aria-hidden="true">›</span></button>';
 const times=s.t.valid?'<section class="home-timetable" aria-label="Today’s prayer times"><div class="home-times-heading"><h2>Today’s prayer times</h2><button class="home-times-link" data-nav="Salah">Prayer guide ›</button></div><div class="home-times-grid">'+['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'].map(p=>'<div class="home-time '+(s.stage===p?'current':'')+'"><span>'+p+'</span><strong>'+fmt(s.t[p])+'</strong></div>').join('')+'</div></section>':'<button class="primary" data-nav="Settings">Set prayer times</button>';
 const intro=!s.t.valid?'Set your location to begin.':isNight?'A quiet time for night worship. Prepare for Fajr when its time arrives.':primary?'Continue your worship journey, one step at a time.':'Alhamdulillah. Continue with optional remembrance if you wish.';
 return '<div class="journey-home worship-home y14-home"><section class="y14-greet"><p class="y14-salam" lang="ar" dir="rtl">السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ</p><h1>Welcome to Yawm as-Sunnah</h1><p>'+e(intro)+'</p></section>'+times+'<div class="y14-clockline"><span><span class="live-dot"></span>'+e(s.t.valid?periodLabel(s.stage,s):'Prayer times unavailable')+(preview?' · Preview':' · Now')+'</span><b id="clock">'+clock(s.min)+'</b></div>'+
 (s.t.valid?'<section class="journey-now '+(animate?'journey-enter':'')+'"><div class="journey-section-heading"><h2>'+(primary?'Your next step':'Continue remembering Allah')+'</h2></div><div class="journey-orbit"><div class="orb-primary-slot">'+circle(focus,true)+actions+'</div><div class="orb-companions">'+companions.map(x=>circle(x)).join('')+'</div></div>'+
 (more.length?'<details class="journey-fold"><summary>More for this period ('+more.length+')</summary>'+more.map(row).join('')+'</details>':'')+
 (reviews.length?'<details class="journey-fold"><summary>Review completed or skipped ('+reviews.length+')</summary>'+reviews.map(row).join('')+'</details>':'')+'</section>':'')+
 (s.t.valid?'<div class="journey-upcoming"><span>Up next</span><strong id="journeyNext">'+e(s.upcoming)+' · '+fmt(s.upcomingMin)+' · '+e(upcoming)+' remaining</strong>'+(isNight?'<small>Fajr Sunnah begins after true dawn, before Fajr Salah.</small>':'')+'</div>':'')+
 (occasions.length?'<details class="journey-fold"><summary>When it applies to you</summary>'+occasions.map(x=>'<button class="orb-list-row" type="button" data-journey-occasion="'+e(x.id)+'"><span><strong>'+e(x.title)+'</strong><small>'+e(x.desc)+'</small></span><span>›</span></button>').join('')+'</details>':'')+
 '<details class="journey-fold journey-day"><summary>View the full daily journey</summary>'+dailyOrder.map(([period,...tasks])=>'<div class="journey-period"><strong>'+e(period)+'</strong><p>'+tasks.map(e).join(' · ')+'</p></div>').join('')+'<p class="small">Overview only. Optional worship is never a prerequisite to obligatory Salah.</p></details><p class="y13-foot">Study before prayer. Prayer times are estimates; qualified scholarly review pending.</p></div>';
}
export function prayerGuideHTML(item,{escape:e,source,proofHTML,prefs}){
 const g=prayerGuides[item.guide];if(!g)return '';
 const ref=(book,num)=>book==='quran'?'<a href="https://quran.com/'+e(num.replace(':','/'))+'" target="_blank" rel="noopener">Qur’an '+e(num)+'</a>':source(book,num);
 const ph=i=>{const [title,arab,latin,meaning,book,num]=phrases[i];return '<div class="guide-phrase"><strong>'+e(title)+'</strong><div class="guide-arab" lang="ar" dir="rtl">'+e(arab)+'</div>'+(prefs.translit?'<p class="guide-latin">'+e(latin)+'</p>':'')+(prefs.translation?'<p>'+e(meaning)+'</p>':'')+'<div class="small">'+ref(book,num)+'</div></div>'};
 const pattern=g.count===1?'Follow your teacher’s Witr form; the common recitations below are for reference, not a complete Witr method.':g.count===2?'Rakʿah 1: standing, rukuʿ and two sujud. Rakʿah 2: repeat, then final sitting and salam.':g.count===3?'First two rakʿahs, first tashahhud, third rakʿah, final sitting and salam.':'First two rakʿahs, first tashahhud, third and fourth rakʿahs, final sitting and salam.';
 return '<div class="journey-guide"><div class="journey-guide-intro"><span class="tag">'+e(item.kind)+'</span><h2>'+e(g.title)+'</h2><h3>When to pray</h3><p>'+e(g.when)+'</p><h3>How many rakʿahs?</h3><p>'+e(g.units)+'</p><p class="guide-note">'+e(g.note)+'</p><p class="guide-note">Study before performing Salah. This is a common teaching pattern, not a full fiqh manual. Follow your imam or qualified teacher for details and differences.</p></div><section class="guide-structure"><h3>Prayer structure</h3><p>'+e(pattern)+'</p></section>'+
 (item.guide==='fajr-before'?'<details class="guide-step" open><summary>Reported Sunnah recitations for Fajr</summary><p>After Al-Fatihah in the first rakʿah:</p>'+ph(12)+'<p>After Al-Fatihah in the second rakʿah:</p>'+ph(13)+source('muslim','726')+'</details>':'')+
 (item.guide==='night'?'<details class="guide-step"><summary>Special opening dua for night prayer</summary><p>Ibn Abbas reported a longer opening supplication for Tahajjud. It praises Allah, affirms His promises and asks forgiveness. This is optional; the common opening supplication below is another choice.</p>'+source('bukhari','1120')+proofHTML('bukhari','1120')+'</details>':'')+
 '<section class="guide-steps"><h3>What to say, step by step</h3>'+steps.map(([title,instruction,ids],i)=>'<details class="guide-step" '+(i===0?'open':'')+'><summary><span class="guide-step-number">'+(i+1)+'</span>'+e(title)+'</summary><div class="guide-step-body"><p>'+e(instruction)+'</p>'+ids.map(ph).join('')+'</div></details>').join('')+'</section><details class="guide-step"><summary>Evidence & references</summary><div class="guide-step-body">'+g.refs.map(([book,num])=>'<div><p>'+ref(book,num)+'</p>'+(book!=='quran'?proofHTML(book,num):'')+'</div>').join('')+'</div></details><p class="small">Only record completion after you actually pray. The app does not certify prayer validity.</p><button class="primary guide-confirm" data-journey-confirm="'+e(item.id)+'">'+(item.done?'Return to journey':'I have completed this prayer')+'</button></div>';
}
