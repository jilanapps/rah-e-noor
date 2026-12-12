/* Rah-e-Noor 3.0.4 — Quran Mushaf view + Makki/Madani badge + reader bottom bar (2026-12-09, Dr Asif: "Ye sary laga k live kar do")
   A) Mushaf view: ayat in a decorated frame, one frame per ruku, header: Para • Ruku • Ayat range.
      Ruku + Para data: Tanzil.net quran-data.js (Quran Metadata v1.0, CC BY 3.0).
   B) Surah list: Makki / Madani badge (from surah meta revelationType) + heart (Pasandeeda).
   C) Reader bottom bar: Jari rakhein / Bookmark / Pasandeeda (saved locally).
   Own design — no third-party app text, audio, font or graphics. */
(function(){
'use strict';
var W=window,D=document;
function g(id){return D.getElementById(id);}
function S(k,d){try{return store.get(k,d);}catch(e){return d;}}
function P(k,v){try{store.set(k,v);}catch(e){}}
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function tst(m){try{toast(m);}catch(e){}}
var RK=[[1],[1,8,21,30,40,47,60,62,72,83,87,97,104,113,122,130,142,148,153,164,168,177,183,189,197,211,217,222,229,232,236,243,249,254,258,261,267,274,282,284],[1,10,21,31,42,55,64,72,81,92,102,110,121,130,144,149,156,172,181,190],[1,11,15,23,26,34,43,51,60,71,77,88,92,97,101,105,113,116,127,135,142,153,163,172],[1,6,12,20,27,35,44,51,57,67,78,87,94,101,109,116],[1,11,21,31,42,51,56,61,71,83,91,95,101,111,122,130,141,145,151,155],[1,11,26,32,40,48,54,59,65,73,85,94,100,109,127,130,142,148,152,158,163,172,182,189],[1,11,20,29,38,45,49,59,65,70],[1,7,17,25,30,38,43,60,67,73,81,90,100,111,119,123],[1,11,21,31,41,54,61,71,83,93,104],[1,9,25,36,50,61,69,84,96,110],[1,7,21,30,36,43,50,58,69,80,94,105],[1,8,19,27,32,38],[1,7,13,22,28,35,42],[1,16,26,45,61,80],[1,10,22,26,35,41,51,61,66,71,77,84,90,101,111,120],[1,11,23,31,41,53,61,71,78,85,94,101],[1,13,18,23,32,45,50,54,60,71,83,102],[1,16,41,51,66,83],[1,25,55,77,90,105,116,129],[1,11,30,42,51,76,94],[1,11,23,26,34,39,49,58,65,73],[1,23,33,51,78,93],[1,11,21,27,35,41,51,58,62],[1,10,21,35,45,61],[1,10,34,53,70,105,123,141,160,176,192],[1,15,32,45,59,67,83],[1,14,22,29,43,51,61,76],[1,14,23,31,45,52,64],[1,11,20,28,41,54],[1,12,20],[1,12,23],[1,9,21,28,35,41,53,59,69],[1,10,22,31,37,46],[1,8,15,27,38],[1,13,33,51,68],[1,22,75,114,139],[1,15,27,41,65],[1,10,22,32,42,53,64,71],[1,10,21,28,38,51,61,69,79],[1,9,19,26,33,45],[1,10,20,30,44],[1,16,26,36,46,57,68],[1,30,43],[1,12,22,27],[1,11,21,27],[1,12,20,29],[1,11,18,27],[1,11],[1,16,30],[1,24,47],[1,29],[1,26,33],[1,23,41],[1,26,46],[1,39,75],[1,11,20,26],[1,7,14],[1,11,18],[1,7],[1,10],[1,9],[1,9],[1,11],[1,8],[1,8],[1,15],[1,34],[1,38],[1,36],[1,21],[1,20],[1,20],[1,32],[1,31],[1,23],[1,41],[1,31],[1,27],[1],[1],[1],[1],[1],[1],[1],[1],[1],[1],[1],[1],[1],[1],[1],[1],[1],[1],[1],[1],[1],[1],[1],[1],[1],[1],[1],[1],[1],[1],[1],[1],[1],[1],[1]];
var JUZ=[[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],
 [18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]];
function paraOf(s,a){var p=1;for(var i=0;i<30;i++){var j=JUZ[i];if(s>j[0]||(s===j[0]&&a>=j[1]))p=i+1;else break;}return p;}
function ud(n){return String(n).replace(/[0-9]/g,function(d){return String.fromCharCode(0x06F0+(+d));});}
function meta(){try{return surahListCache||[];}catch(e){return [];}}
function sMeta(n){return meta().filter(function(s){return s.number===n;})[0]||null;}
function sName(n){var m=sMeta(n);return m?m.englishName:'Surah '+n;}
function goAyah(s,a){try{pendingAyah=a>1?a:null;}catch(e){}openSurah(s);}
function isMk(rev){return /mec|mak/i.test(rev||'');}
function favs(){var f=S('qFav',[]);return Array.isArray(f)?f:[];}
function isFav(n){return favs().indexOf(n)>=0;}
function togFav(n){var f=favs();if(f.indexOf(n)>=0){f=f.filter(function(x){return x!==n;});tst('Pasandeeda se hata di');}else{f.push(n);tst('Pasandeeda me shamil ♥');}P('qFav',f);return f.indexOf(n)>=0;}

/* ---------- css ---------- */
var css=
'.mq-badge{display:inline-block;font-size:10.5px;font-weight:700;padding:1px 7px;border-radius:999px;margin-left:6px;vertical-align:2px;border:1px solid}'+
'.mq-badge.mk{color:#8a5a12;background:#fbf0d6;border-color:#e6cf97}.mq-badge.md{color:#0f5a44;background:#e2efe8;border-color:#b7d6c6}'+
'body.dark .mq-badge.mk,.theme-dark .mq-badge.mk{color:#f0d48a;background:#2c2817;border-color:#5a4a20}body.dark .mq-badge.md,.theme-dark .mq-badge.md{color:#7fe0bd;background:#183a2f;border-color:#2b5a49}'+
'.mq-heart{flex:none;width:34px;height:34px;border-radius:50%;border:1px solid var(--border);background:var(--surface);color:#c0392b;font-size:17px;line-height:1;cursor:pointer;margin-left:6px;padding:0}'+
'.mq-heart.on{background:#fdecea;border-color:#f1b5ad}'+
'.mq-frame{position:relative;margin:14px 2px 18px;padding:10px;border-radius:14px;background:var(--surface);'+
 'border:2px solid var(--gold);box-shadow:0 0 0 4px var(--surface),0 0 0 5px var(--gold2),0 6px 18px rgba(0,0,0,.06)}'+
'.mq-frame:before{content:"";position:absolute;inset:5px;border:1px solid var(--gold2);border-radius:10px;pointer-events:none;'+
 'background:linear-gradient(var(--gold) 0 0) top left/14px 2px no-repeat,linear-gradient(var(--gold) 0 0) top left/2px 14px no-repeat,'+
 'linear-gradient(var(--gold) 0 0) top right/14px 2px no-repeat,linear-gradient(var(--gold) 0 0) top right/2px 14px no-repeat,'+
 'linear-gradient(var(--gold) 0 0) bottom left/14px 2px no-repeat,linear-gradient(var(--gold) 0 0) bottom left/2px 14px no-repeat,'+
 'linear-gradient(var(--gold) 0 0) bottom right/14px 2px no-repeat,linear-gradient(var(--gold) 0 0) bottom right/2px 14px no-repeat}'+
'.mq-hd{position:relative;display:flex;justify-content:space-between;align-items:center;gap:6px;margin:2px 2px 6px;padding:6px 10px;border-radius:9px;'+
 'background:linear-gradient(135deg,var(--em2),var(--em));color:#fff;direction:rtl}'+
'.mq-hd b{font-family:Nast,Naskh,serif;font-weight:400;font-size:15px;line-height:1.9}'+
'.mq-hd .c{color:var(--gold2)}'+
'.mq-sub{position:relative;text-align:center;font-size:11px;color:var(--muted);margin:0 0 4px}'+
'.mq-text{position:relative;direction:rtl;text-align:justify;text-align-last:center;padding:4px 8px 8px;font-size:1.55em;line-height:2.35;color:var(--text)}'+
'.mq-text .ar.ip,.mq-text.ip{font-family:DKIP,AmiriQ,Naskh,serif}.mq-text.ut{font-family:AmiriQ,Naskh,serif}'+
'.mq-a{cursor:pointer;border-radius:6px;transition:background .2s}.mq-a.sel{background:var(--gold-soft)}.mq-a.play{background:var(--em-soft);box-shadow:0 0 0 2px var(--em-soft)}'+
'.mq-n{display:inline-grid;place-items:center;min-width:1.55em;height:1.55em;margin:0 .18em;padding:0 .15em;border-radius:50%;border:1.5px solid var(--gold);'+
 'color:var(--em);font-family:Naskh,serif;font-size:.5em;line-height:1;vertical-align:.35em;background:var(--gold-soft)}'+
'#rdrBody.night .mq-frame{background:#16120c}#rdrBody.night .mq-text{color:#f5ecd4}'+
'#rdrBody.mq-on .ayah{display:none}#rdrBody.mq-on .mq-rk{display:none}#rdrBody:not(.mq-on) #mqView{display:none}'+
'.mq-act{position:sticky;top:0;z-index:3;display:none;gap:6px;align-items:center;flex-wrap:wrap;justify-content:center;padding:8px;margin:6px 0;border-radius:12px;background:var(--surface);border:1px solid var(--gold2);box-shadow:var(--shadow)}'+
'.mq-act.on{display:flex}.mq-act .k{font-weight:700;color:var(--gold);font-size:13px}'+
'.mq-rk{display:flex;justify-content:space-between;align-items:center;gap:6px;margin:14px 0 4px;padding:6px 10px;border-radius:10px;background:var(--em-soft);color:var(--em);font-size:12px;font-weight:600;border:1px solid var(--border)}'+
'.mq-rk .ur{font-size:14px}'+
'.mq-credit{font-size:11px;color:var(--muted);text-align:center;margin:6px 0 4px}'+
'#mqBar{display:none;flex:none;justify-content:space-around;gap:4px;padding:6px 8px calc(6px + env(safe-area-inset-bottom,0px));background:var(--surface);border-top:1px solid var(--border);box-shadow:0 -4px 14px rgba(0,0,0,.06)}'+
'#mqBar.on{display:flex}#mqBar button{flex:1;max-width:150px;display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:0;color:var(--muted);font-size:11.5px;font-weight:600;padding:4px 2px;border-radius:12px;cursor:pointer}'+
'#mqBar button svg{width:22px;height:22px}#mqBar button .ur{font-size:12px;line-height:1.5}#mqBar button.on{color:var(--em);background:var(--em-soft)}'+
'.mq-li{display:flex;align-items:center;gap:10px;padding:11px 10px;border:1px solid var(--border);border-radius:12px;margin:7px 0;background:var(--surface);cursor:pointer}'+
'.mq-li .ic{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:var(--em-soft);color:var(--em);font-weight:700}'+
'.mq-li .tx{flex:1;min-width:0}.mq-li .tx b{display:block}.mq-li .tx small{display:block;color:var(--muted)}.mq-li .tx .ar{font-size:1.05em;line-height:2;direction:rtl;text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';
var st=D.createElement('style');st.textContent=css;D.head.appendChild(st);

/* ---------- B) surah list: badge + heart ---------- */
function decorate(box){
  if(!box)return;
  box.querySelectorAll('.surah[data-s]').forEach(function(el){
    if(el.querySelector('.mq-badge'))return;
    var n=+el.dataset.s,m=sMeta(n);if(!m)return;
    var nm=el.querySelector('.nm');
    if(nm){var b=D.createElement('span');var mk=isMk(m.revelationType);b.className='mq-badge '+(mk?'mk':'md');
      b.textContent=mk?'مکی Makki':'مدنی Madani';nm.appendChild(b);}
    var h=D.createElement('button');h.className='mq-heart'+(isFav(n)?' on':'');h.setAttribute('aria-label','Pasandeeda');
    h.textContent=isFav(n)?'♥':'♡';
    h.onclick=function(e){e.stopPropagation();var on=togFav(n);
      D.querySelectorAll('.surah[data-s="'+n+'"] .mq-heart').forEach(function(x){x.classList.toggle('on',on);x.textContent=on?'♥':'♡';});};
    el.appendChild(h);
  });
}
['renderSurahList','renderSurahListPg'].forEach(function(fn){
  var o=W[fn];if(typeof o!=='function')return;
  W[fn]=function(){var r=o.apply(this,arguments);try{decorate(g(fn==='renderSurahList'?'surahList':'surahListPg'));}catch(e){}return r;};
});
try{decorate(g('surahListPg'));}catch(e){}

/* ---------- A) mushaf view + ruku markers ---------- */
var mqOn=S('qView','mushaf')!=='list';
function frames(n,ay){
  var starts=(RK[n-1]||[1]),R=starts.length,out=[];
  for(var r=0;r<R;r++){var a1=starts[r],a2=(r+1<R?starts[r+1]-1:ay.length);out.push({r:r+1,R:R,a1:a1,a2:a2});}
  return out;
}
function hdr(n,f){
  var p1=paraOf(n,f.a1),p2=paraOf(n,f.a2);
  return {ur:'پارہ '+ud(p1)+(p2!==p1?'–'+ud(p2):''),rk:'رکوع '+ud(f.r)+' / '+ud(f.R),ay:'آیات '+ud(f.a1)+(f.a2!==f.a1?'–'+ud(f.a2):''),
    en:'Para '+p1+(p2!==p1?'–'+p2:'')+' · Ruku '+f.r+'/'+f.R+' · Ayat '+f.a1+(f.a2!==f.a1?'–'+f.a2:'')+' of '+''};
}
function build(d){
  var body=g('rdrBody'),m=d.meta,n=m.number,ay=d.ayahs||[];if(!body||!ay.length)return;
  var first=body.querySelector('.ayah');if(!first)return;
  var ip=W.qIP?W.qIP(ay[0]):false;
  var fr=frames(n,ay),h='<div class="mq-act" id="mqAct"><span class="k" id="mqActK"></span>'+
    '<button class="btn sm p" id="mqActPlay">🔊 Suno</button><button class="btn sm" id="mqActBm">🔖 Bookmark</button><button class="btn sm" id="mqActX">✕</button></div>';
  fr.forEach(function(f){
    var x=hdr(n,f);
    h+='<div class="mq-frame"><div class="mq-hd"><b>'+x.ur+'</b><b class="c">'+x.rk+'</b><b>'+x.ay+'</b></div>'+
      '<div class="mq-sub">'+x.en.replace(' of ','')+' · '+(isMk(m.revelationType)?'Makki':'Madani')+'</div><div class="mq-text '+(ip?'ip':'ut')+'">';
    for(var a=f.a1;a<=f.a2;a++){var o=ay[a-1];if(!o)continue;
      h+='<span class="mq-a" data-a="'+a+'">'+esc(W.qAr?W.qAr(o):o.ar)+'</span><span class="mq-n">'+ud(a)+'</span> ';}
    h+='</div></div>';
  });
  h+='<div class="mq-credit">Ruku &amp; Para: Tanzil.net (CC BY 3.0) • Tarjuma ke liye "☰ Tarjuma" dabayein</div>';
  var v=D.createElement('div');v.id='mqView';v.innerHTML=h;
  first.parentNode.insertBefore(v,first);
  /* ruku markers in tarjuma (list) view */
  fr.forEach(function(f){var row=g('ay'+f.a1);if(!row)return;var x=hdr(n,f);
    var mk=D.createElement('div');mk.className='mq-rk';
    mk.innerHTML='<span>'+x.en.replace(' of ','')+'</span><span class="ur">'+x.ur+' • '+x.rk+'</span>';
    row.parentNode.insertBefore(mk,row);});
  /* toggle button */
  var bar=body.querySelector('.qbar');
  if(bar&&!g('mqTog')){var t=D.createElement('button');t.className='btn sm';t.id='mqTog';bar.insertBefore(t,bar.firstChild);
    var up=function(){t.textContent=mqOn?'☰ Tarjuma':'📖 Mushaf';body.classList.toggle('mq-on',mqOn);};
    t.onclick=function(){var ca=curTop();mqOn=!mqOn;P('qView',mqOn?'mushaf':'list');up();
      if(ca>1){var el=mqOn?v.querySelector('.mq-a[data-a="'+ca+'"]'):g('ay'+ca);if(el)el.scrollIntoView({block:'start'});}
      W.__mqHold=Date.now();};up();
    var hb=D.createElement('button');hb.className='btn sm';hb.id='mqFavB';
    var uh=function(){var on=isFav(n);hb.textContent=(on?'♥':'♡')+' Pasandeeda';hb.classList.toggle('p',on);};uh();
    hb.onclick=function(){togFav(n);uh();};bar.insertBefore(hb,t.nextSibling);}
  else body.classList.toggle('mq-on',mqOn);
  /* tap an ayah in mushaf */
  var sel=0;
  v.addEventListener('click',function(e){
    var s=e.target.closest?e.target.closest('.mq-a'):null;if(!s)return;e.stopPropagation();
    v.querySelectorAll('.mq-a.sel').forEach(function(x){x.classList.remove('sel');});
    sel=+s.dataset.a;s.classList.add('sel');
    g('mqActK').textContent=sName(n)+' '+n+':'+sel;g('mqAct').classList.add('on');
    var bm=S('bm',[]),k=n+':'+sel;g('mqActBm').textContent=(bm.indexOf(k)>=0?'📌 Bookmarked':'🔖 Bookmark');
  });
  g('mqActX').onclick=function(e){e.stopPropagation();g('mqAct').classList.remove('on');v.querySelectorAll('.mq-a.sel').forEach(function(x){x.classList.remove('sel');});};
  g('mqActPlay').onclick=function(e){e.stopPropagation();var b=D.querySelector('#ay'+sel+' .audio-btn');if(b&&W.toggleAudio)W.toggleAudio(b.dataset.mp3,b);};
  g('mqActBm').onclick=function(e){e.stopPropagation();var b=D.querySelector('#ay'+sel+' .bm-btn');if(b&&typeof toggleBm==='function'){toggleBm(b.dataset.bmk,b);
    var bm=S('bm',[]);this.textContent=(bm.indexOf(n+':'+sel)>=0?'📌 Bookmarked':'🔖 Bookmark');}};
  /* scroll to pending ayah in mushaf */
  setTimeout(function(){try{var pa=W.__mqPA;W.__mqPA=0;if(mqOn&&pa>1){var t=v.querySelector('.mq-a[data-a="'+pa+'"]');if(t){t.classList.add('sel');t.scrollIntoView({block:'center'});}}}catch(e){}},460);
}
var prevRS=W.renderSurah;
W.renderSurah=function(d){
  try{W.__mqPA=pendingAyah||0;}catch(e){W.__mqPA=0;}
  var r=prevRS.apply(this,arguments);
  W.__mqRT=Date.now();
  try{build(d);}catch(e){console.error('mushaf',e);}
  barSync();
  return r;
};

/* playing highlight + last-read position */
var lastPlay=0,lastSave=0;
setInterval(function(){
  var body=g('rdrBody');if(!body)return;var v=g('mqView');if(!v)return;
  var row=body.querySelector('.ayah.playing'),a=row?parseInt(row.id.replace('ay',''),10):0;
  if(!a){try{if(curAudio&&!curAudio.paused&&curAudioBtn&&body.contains(curAudioBtn)){var rr=curAudioBtn.closest('.ayah');if(rr)a=parseInt(rr.id.replace('ay',''),10);}}catch(e){}}
  if(a!==lastPlay){v.querySelectorAll('.mq-a.play').forEach(function(x){x.classList.remove('play');});
    if(a){var s=v.querySelector('.mq-a[data-a="'+a+'"]');if(s){s.classList.add('play');if(mqOn)s.scrollIntoView({block:'center',behavior:'smooth'});}}
    lastPlay=a;}
},500);
function curTop(){
  var body=g('rdrBody');if(!body)return 0;
  var top=body.getBoundingClientRect().top+60,els=mqOn?body.querySelectorAll('#mqView .mq-a'):body.querySelectorAll('.ayah');
  for(var i=0;i<els.length;i++){var r=els[i].getBoundingClientRect();if(r.bottom>top)return mqOn?+els[i].dataset.a:parseInt(els[i].id.replace('ay',''),10);}
  return 0;
}
function saveTop(){
  var body=g('rdrBody'),QA=W.QA;if(!body||!QA||!QA.sn||!g('qpPlayer'))return;
  if(W.__mqHold&&Date.now()-W.__mqHold<800)return;
  if(body.scrollTop<5&&W.__mqRT&&Date.now()-W.__mqRT<1500)return;
  var top=body.getBoundingClientRect().top+60,a=0,els=mqOn?body.querySelectorAll('#mqView .mq-a'):body.querySelectorAll('.ayah');
  for(var i=0;i<els.length;i++){var r=els[i].getBoundingClientRect();if(r.bottom>top){a=mqOn?+els[i].dataset.a:parseInt(els[i].id.replace('ay',''),10);break;}}
  if(a)P('qLastAy',{s:QA.sn,a:a,ts:Date.now()});
}
D.addEventListener('scroll',function(e){if(e.target&&e.target.id==='rdrBody'&&Date.now()-lastSave>600){lastSave=Date.now();saveTop();}},true);

/* ---------- C) bottom bar ---------- */
var IC={
 res:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 4h7a3 3 0 013 3v14a2 2 0 00-2-2H2zM22 4h-7a3 3 0 00-3 3v14a2 2 0 012-2h8z"/><path d="M15 9l3 2-3 2z" fill="currentColor"/></svg>',
 bm:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/></svg>',
 fav:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 00-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 000-7.8z"/></svg>'};
var ov=g('readerOv'),bar=D.createElement('div');bar.id='mqBar';
bar.innerHTML='<button id="mqBRes">'+IC.res+'<span>Jari rakhein</span><span class="ur">جاری رکھیں</span></button>'+
 '<button id="mqBBm">'+IC.bm+'<span>Bookmark</span><span class="ur">بک مارک</span></button>'+
 '<button id="mqBFav">'+IC.fav+'<span>Pasandeeda</span><span class="ur">پسندیدہ</span></button>';
if(ov)ov.appendChild(bar);
function isQuranView(){var b=g('rdrBody');return !!(b&&(b.querySelector('#surahList')||b.querySelector('#qpPlayer')||b.querySelector('#mqList')));}
function barSync(){var on=isQuranView();bar.classList.toggle('on',on);
  var l=g('mqList');['mqBRes','mqBBm','mqBFav'].forEach(function(id){var b=g(id);if(b)b.classList.toggle('on',!!(l&&l.dataset.v===id));});}
var bodyEl=g('rdrBody');
if(bodyEl&&W.MutationObserver)new MutationObserver(function(){barSync();}).observe(bodyEl,{childList:true});
function listView(id,title,html){
  try{if(W.qStop&&W.QA&&W.QA.mode)W.qStop();}catch(e){}
  rdrTitle(title);rdrBody('<div id="mqList" data-v="'+id+'">'+html+'</div>');barSync();
}
function arOf(s,a,cb){fetch('data/quran/'+s+'.json').then(function(r){return r.json();}).then(function(d){var o=(d.ayahs||[])[a-1];cb(o?(W.qAr?W.qAr(o):o.ar):'',o&&W.qIP?W.qIP(o):false);}).catch(function(){});}
function fill(box){box.querySelectorAll('[data-fs]').forEach(function(el){arOf(+el.dataset.fs,+el.dataset.fa,function(t,ip){var x=el.querySelector('.ar');if(x){x.textContent=String(t).split(/\s+/).slice(0,6).join(' ');if(ip)x.classList.add('ip');}});});}
function ensureMeta(cb){if(meta().length){cb();return;}
  fetch('data/quran/meta.json').then(function(r){return r.json();}).then(function(lm){try{surahListCache=lm.map(function(s){return {number:s.n,name:s.name,englishName:s.en,englishNameTranslation:s.tr,numberOfAyahs:s.ayas,revelationType:s.rev};});}catch(e){}cb();}).catch(cb);}
g('mqBRes').onclick=function(){ensureMeta(function(){
  var la=S('qLastAy',null),lr=S('lastRead',null),pr=S('qResume',null),h='<div class="label">Jari rakhein • <span class="ur">جاری رکھیں</span></div>',any=false;
  if(la&&la.s){any=true;h+='<div class="mq-li" data-go="r" data-fs="'+la.s+'" data-fa="'+la.a+'"><div class="ic">📖</div><div class="tx"><b>Parhna jari • <span class="ur">قرآن پڑھنا</span></b><small>'+esc(sName(la.s))+' '+la.s+':'+la.a+'</small><div class="ar"></div></div><div>›</div></div>';}
  else if(lr&&lr.surah){any=true;h+='<div class="mq-li" data-go="l"><div class="ic">📖</div><div class="tx"><b>Parhna jari • <span class="ur">قرآن پڑھنا</span></b><small>'+esc(sName(lr.surah))+' (Surah '+lr.surah+')</small></div><div>›</div></div>';}
  if(pr&&pr.s){any=true;var t=Math.max(0,pr.t|0);h+='<div class="mq-li" data-go="p" data-fs="'+pr.s+'" data-fa="'+pr.a+'"><div class="ic">▶</div><div class="tx"><b>Tilawat sunna jari • <span class="ur">تلاوت سننا</span></b><small>'+esc(sName(pr.s))+' '+pr.s+':'+pr.a+' · '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')+'</small><div class="ar"></div></div><div>›</div></div>';}
  if(!any)h+='<div class="note">Abhi koi surah nahi parhi. Surah kholein, phir yahan se wahin wapas aa sakte hain.</div>';
  listView('mqBRes','📖 Jari rakhein • <span class="ur">جاری رکھیں</span>',h);
  var box=g('mqList');fill(box);
  box.querySelectorAll('[data-go]').forEach(function(el){el.onclick=function(){var k=el.dataset.go;
    if(k==='r')goAyah(la.s,la.a);else if(k==='l')openSurah(lr.surah);
    else if(k==='p'){var r=S('qResume',null);if(!r)return;if(W.QA){W.QA.mode='full';W.QA.pendingStart=r.a;}W.__qpSeekT=r.t||0;goAyah(r.s,r.a);}};});
});};
g('mqBBm').onclick=function(){ensureMeta(function(){
  var bm=S('bm',[]),h='<div class="label">🔖 Bookmarks ('+bm.length+')</div>';
  if(!bm.length)h+='<div class="note">Koi bookmark nahi. Ayat ke saath 🔖 dabayein, ya Mushaf me ayat par tap karke "Bookmark" dabayein.</div>';
  h+=bm.slice().reverse().map(function(k){var p=k.split(':'),s=+p[0],a=+p[1];
    return '<div class="mq-li" data-bs="'+s+'" data-ba="'+a+'" data-fs="'+s+'" data-fa="'+a+'"><div class="ic">🔖</div><div class="tx"><b>'+esc(sName(s))+' '+s+':'+a+'</b><div class="ar"></div></div><div>›</div></div>';}).join('');
  listView('mqBBm','🔖 Bookmarks • <span class="ur">بک مارک</span>',h);
  var box=g('mqList');fill(box);
  box.querySelectorAll('[data-bs]').forEach(function(el){el.onclick=function(){goAyah(+el.dataset.bs,+el.dataset.ba);};});
});};
g('mqBFav').onclick=function(){ensureMeta(function(){
  var f=favs(),h='<div class="label">♥ Pasandeeda surtein ('+f.length+')</div>';
  if(!f.length)h+='<div class="note">Abhi koi pasandeeda surah nahi. Surah ki fehrist me ♡ dabayein.</div>';
  h+='<div id="mqFavL">'+f.map(function(n){var m=sMeta(n)||{};
    return '<div class="surah" data-s="'+n+'"><div class="num">'+n+'</div><div><div class="nm">'+esc(m.englishName||('Surah '+n))+'</div><div class="mt">'+esc(m.englishNameTranslation||'')+' • '+(m.numberOfAyahs||'')+' ayat</div></div><div class="an ar">'+esc(m.name||'')+'</div></div>';}).join('')+'</div>';
  listView('mqBFav','♥ Pasandeeda • <span class="ur">پسندیدہ</span>',h);
  var box=g('mqFavL');decorate(box);
  box.querySelectorAll('.surah[data-s]').forEach(function(el){el.onclick=function(){openSurah(+el.dataset.s);};});
});};
barSync();
})();
