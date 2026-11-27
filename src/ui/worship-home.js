// Pure homepage component. Time and recitation progress are supplied by the application.
// No prayer calculations or religious content are defined in this UI module.

/** @typedef {{id:string,title:string,ids:string[],key:string,conditional:boolean}} Plan */
/** @typedef {{finished:number,left:number,total:number}} Progress */

/** @param {Plan|undefined} post @param {Plan|undefined} adhkar @param {(plan:Plan)=>number} remaining @param {boolean} current */
export function priorityFor(post,adhkar,remaining,current){
  if(post&&current&&remaining(post)>0)return 1;
  if(adhkar&&remaining(adhkar)>0)return 2;
  return 3;
}

const icons={
  1:'<path d="M3 21h18M5 21V10l7-7 7 7v11M10 21v-6h4v6M12 1v2"/>',
  2:'<path d="M3 18h18M5 14a7 7 0 0 1 14 0M12 2v4M3 7l3 3M21 7l-3 3"/>',
  3:'<path d="M12 2l2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7L12 2Z"/>'
};

function circle({n,main,plan,stage,stats,record,escape}){
  const extra=n===3,available=extra||!!plan,v=plan?stats(plan):null,r=plan?record(plan):null,complete=v&&v.left===0;
  const title=n===1?'Post-Salah dhikr & duas':n===2?(plan?plan.title:'Morning / evening adhkar'):'Additional Sunnah & duas';
  const subtitle=n===1&&plan?(plan.conditional?'After Isha, if applicable':stage==='Dhuhr'?'After Dhuhr / Jumuʿah':'After '+stage+' Salah'):'';
  const cta=!available?'Not available now':extra?'Explore practices':complete?'Review':r.started?'Resume':n===1?'I have prayed · begin':'Begin adhkar';
  const action=extra?'data-y14-more="1"':plan?'data-y13-start="'+escape(plan.id)+'"':'disabled';
  const percent=v?Math.round(100*v.finished/Math.max(1,v.total)):0;
  return '<button type="button" class="worship-circle '+(main?'is-primary':'is-secondary')+'" '+action+' aria-label="'+escape(title+(subtitle?' · '+subtitle:'')+' · '+cta+(v?' · '+v.left+' remaining':''))+'">'+
    '<svg class="worship-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" class="ring-track"/>'+(v?'<circle cx="50" cy="50" r="47" class="ring-fill" pathLength="100" stroke-dasharray="'+percent+' 100"/>':'')+'</svg>'+
    '<span class="circle-content"><svg class="circle-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[n]+'</svg><span class="circle-title">'+escape(title)+'</span>'+
    (main&&subtitle?'<span class="circle-sub">'+escape(subtitle)+'</span>':'')+
    (v?'<span class="circle-progress">'+(complete?'Completed':v.left+' remaining')+'</span>':'')+
    '<span class="circle-action">'+escape(cta)+(available?' <span aria-hidden="true">›</span>':'')+'</span></span></button>';
}

export function renderWorshipHome({s,plans,stats,record,escape,periodLabel,fmt,clock,duration,preview,animate}){
  const post=plans.find(p=>p.id==='post'),adhkar=plans.find(p=>p.id==='morning'||p.id==='evening');
  const priority=priorityFor(post,adhkar,p=>stats(p).left,!!s.current);
  const intro=!s.t.valid?'Set your local prayer times to begin.':priority===1?'Let us remember Allah after '+periodLabel(s.current,s)+'. Pray first if you have not yet done so.':priority===2?'Continue with your '+adhkar.title.toLowerCase()+'.':(post||adhkar)&&[post,adhkar].filter(Boolean).every(p=>stats(p).left===0)?'Alhamdulillah. Continue with optional remembrance if you wish.':'Choose remembrance and Sunnah practices appropriate to this time.';
  const items=[1,2,3],order=[priority,...items.filter(n=>n!==priority)];
  const clockLabel=s.t.valid?periodLabel(s.stage,s)+(preview?' · Preview':' · Now'):'Prayer times unavailable';
  const times=s.t.valid?'<details class="y14-time-details" id="day-overview"><summary>Today’s prayer times</summary><div class="y13-timegrid">'+['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'].map(p=>'<div class="'+(p===s.stage?'current':'')+'">'+p+'<strong>'+fmt(s.t[p])+'</strong></div>').join('')+'</div><button class="y13-quiet-link" data-nav="Salah">Prayer guidance ›</button></details>':'<button class="y13-btn secondary" data-nav="Settings">Set local prayer times ›</button>';
  return '<div class="y14-home worship-home"><section class="y14-greet"><p class="y14-salam" lang="ar" dir="rtl">السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ</p><h1>Welcome to Yawm as-Sunnah</h1><p>'+escape(intro)+'</p></section><div class="y14-clockline"><span><span class="live-dot"></span>'+escape(clockLabel)+'</span><b id="clock">'+clock(s.min)+'</b></div><div class="worship-orbit '+(animate?'orbit-enter':'')+'" id="period-guide" aria-label="Choose your worship">'+order.map(n=>circle({n,main:n===priority,plan:n===1?post:n===2?adhkar:null,stage:s.stage,stats,record,escape})).join('')+'</div><p class="y14-next" id="y13Next">'+(s.t.valid?'Next: '+escape(s.upcoming)+' at '+fmt(s.upcomingMin)+' · '+duration(s.upcomingMin-s.min)+' remaining':'Set your location in Settings.')+'</p>'+times+'<p class="y13-foot">Suggested reading order, not an obligation. Prayer times are estimates; adhkar timing details differ. Progress is private to this tab.</p></div>';
}
