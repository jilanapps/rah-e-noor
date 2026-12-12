/* Rah-e-Noor 3.0.4 — Quran plus (2026-12-09, Dr Asif: "5,6 k ilawa sab lagao")
   1) Indo-Pak script (DigitalKhatt IndoPak font OFL-1.1 + DigitalKhatt text MIT), Uthmani still selectable
   2) Kanz-ul-Iman Urdu offline (Tanzil ur.kanzuliman), Jalandhry still selectable
   3) Para (juz) index (Tanzil quran-data.js), go to surah:ayat, search inside Quran text
   4) Tilawat player: prev/next ayat, seek bar, resume from where stopped
   Data fields per ayat (data/js/quran/N.js): ar (Tanzil Uthmani), ip (Indo-Pak), ur (Jalandhry), kz (Kanz-ul-Iman), en (Pickthall). */
(function(){
'use strict';
var W=window,D=document;
function g(id){return D.getElementById(id);}
function S(k,d){try{return store.get(k,d);}catch(e){return d;}}
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function tst(m){try{toast(m);}catch(e){}}

/* ---------- settings + helpers used by the renderers ---------- */
W.qIP=function(a){return S('qScript','ip')!=='ut'&&!!(a&&a.ip);};
W.qAr=function(a){return W.qIP(a)?a.ip:(a?a.ar:'');};
W.qUr=function(a){return (S('qUrTr','kz')!=='jl'&&a&&a.kz)?a.kz:(a?a.ur:'');};
W.qCredit=function(){
  var kz=S('qUrTr','kz')!=='jl', ip=S('qScript','ip')!=='ut';
  return (kz?'Tarjuma: Kanz-ul-Iman — Imam Ahmed Raza Khan <span class="ur">کنزالایمان</span>'
            :'Tarjuma: Fateh Muhammad Jalandhry <span class="ur">فتح محمد جالندھری</span>')+
    ' (Tanzil.net) • English: M. M. Pickthall • Arabic: '+(ip?'Indo-Pak (DigitalKhatt)':'Uthmani (Tanzil Project)')+' • 📴 offline';
};
function pgNote(){var n=g('qpPgNote');if(n)n.innerHTML=S('qUrTr','kz')!=='jl'
  ?'Tarjuma: <b>Kanz-ul-Iman</b> — Imam Ahmed Raza Khan <span class="ur">کنزالایمان</span> • 📴 offline'
  :'Tarjuma: <b>Fateh Muhammad Jalandhry</b> <span class="ur">فتح محمد جالندھری</span> • 📴 offline';}
W.qRefresh=function(){
  pgNote();
  try{var ov=g('readerOv'),QA=W.QA;
    if(ov&&ov.classList.contains('open')&&QA&&QA.sn&&surahCache[QA.sn]&&g('qpPlayer')){
      var top=g('rdrBody').scrollTop;W.renderSurah(surahCache[QA.sn]);g('rdrBody').scrollTop=top;}
  }catch(e){}
};

/* ---------- css ---------- */
var css='@font-face{font-family:DKIP;src:url(fonts/DigitalKhattIndoPak.woff2) format("woff2");font-display:swap}'+
 '.ar.ip{font-family:DKIP,AmiriQ,Naskh,serif;line-height:2.25;font-size:1.08em}'+
 '.qp-box{margin:8px 0}.qp-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0}'+
 '.qp-row input{flex:1;min-width:0;width:auto;margin:0;padding:10px 12px;font-size:14px}.qp-row input.qp-n{flex:0 0 60px;width:60px;padding:10px 4px;text-align:center}.qp-row .tool-btn{min-height:40px;padding:0 10px;white-space:nowrap}'+
 '.qp-res{max-height:none}.qp-hit{padding:9px 10px;border:1px solid var(--border);border-radius:12px;margin:6px 0;cursor:pointer}'+
 '.qp-hit .k{font-weight:700;font-size:13px;color:var(--gold)}.qp-hit .t{margin-top:4px;line-height:1.9}'+
 '.qp-hit .t.ar.ip{font-size:1.15em}.qp-para .surah .an.ar.ip{font-size:1.05em}'+
 '.qp-player{display:flex;flex-wrap:wrap;gap:6px;align-items:center;width:100%;margin-top:6px;padding-top:6px;border-top:1px dashed var(--border)}'+
 '.qp-player .btn{min-height:32px;padding:0 10px}.qp-player input[type=range]{flex:1 1 70px;min-width:60px;margin:0;accent-color:var(--em,#0f5a44)}'+
 '.qp-player .qp-tm{font-size:11.5px;color:var(--muted);min-width:64px;text-align:center;white-space:nowrap}'+
 '.qp-resume{display:block;width:100%;margin:6px 0;text-align:left}';
var st=D.createElement('style');st.textContent=css;D.head.appendChild(st);

/* ---------- data ---------- */
var JUZ=[[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],
 [18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]];
function loadS(n){return fetch('data/quran/'+n+'.json').then(function(r){return r.json();});}
function meta(){return W.surahListCache||(typeof surahListCache!=='undefined'?surahListCache:null)||[];}
function ensureMeta(){
  if(meta().length)return Promise.resolve(meta());
  return fetch('data/quran/meta.json').then(function(r){return r.json();}).then(function(lm){
    try{surahListCache=lm.map(function(s){return {number:s.n,name:s.name,englishName:s.en,englishNameTranslation:s.tr,numberOfAyahs:s.ayas,revelationType:s.rev};});}catch(e){}
    return meta();});
}
function sName(n){var m=meta().filter(function(s){return s.number===n;})[0];return m?m.englishName:'Surah '+n;}
function goAyah(s,a){try{pendingAyah=a>1?a:null;}catch(e){}openSurah(s);}
function firstWords(t,k){return String(t||'').split(/\s+/).slice(0,k||3).join(' ');}

/* ---------- normalisation for search ---------- */
var DIAC=/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u0640\u034F\u200C-\u200F\u202A-\u202E]/g;
function norm(t){
  return String(t||'').replace(DIAC,'')
    .replace(/[\u0671\u0622\u0623\u0625]/g,'\u0627').replace(/[\u0649\u06CC\u064A\u0626\u06D2]/g,'\u064A')
    .replace(/\u06A9/g,'\u0643').replace(/[\u0629\u06C0\u06C1\u06BE\u06D5]/g,'\u0647').replace(/\u0624/g,'\u0648')
    .replace(/[^\u0600-\u06FFa-z0-9\s]/gi,' ').replace(/\s+/g,' ').trim().toLowerCase();
}

/* ---------- tools block (Quran page + reader list) ---------- */
var ALL=null,ALLP=null;
function loadAll(prog){
  if(ALL)return Promise.resolve(ALL);
  if(ALLP)return ALLP;
  var out=[],n=0;
  ALLP=new Promise(function(res,rej){
    function next(){
      n++;if(n>114){ALL=out;res(out);return;}
      loadS(n).then(function(d){out[n]=d;if(prog)prog(n);next();},function(e){ALLP=null;rej(e);});
    }
    next();
  });
  return ALLP;
}
function tools(box,px){
  if(!box)return;
  var r=S('qResume',null);
  box.innerHTML='<div class="qp-box">'+
    (r&&r.s?'<button class="btn sm p qp-resume" id="'+px+'Res">▶ Tilawat wahin se: Surah '+esc(r.s)+' · Ayat '+esc(r.a)+' <span class="ur">جہاں چھوڑا تھا وہیں سے</span></button>':'')+
    '<div class="qp-row"><button class="tool-btn" id="'+px+'ParaB">📚 Para • <span class="ur">پارے</span></button>'+
      '<input class="qp-n" id="'+px+'GS" type="number" inputmode="numeric" min="1" max="114" placeholder="Surah">'+
      '<input class="qp-n" id="'+px+'GA" type="number" inputmode="numeric" min="1" placeholder="Ayat">'+
      '<button class="tool-btn" id="'+px+'Go">Go ›</button></div>'+
    '<div class="qp-row"><input type="search" id="'+px+'Q" placeholder="Quran me talash: Arabi / اردو / English">'+
      '<button class="tool-btn" id="'+px+'QB">🔍</button></div>'+
    '<div id="'+px+'Out" class="qp-res"></div></div>';
  var out=g(px+'Out');
  if(g(px+'Res'))g(px+'Res').onclick=function(){resume();};
  g(px+'ParaB').onclick=function(){
    if(out.dataset.v==='para'){out.innerHTML='';out.dataset.v='';return;}
    out.dataset.v='para';paraList(out);
  };
  g(px+'Go').onclick=function(){
    var s=parseInt(g(px+'GS').value,10),a=parseInt(g(px+'GA').value||'1',10);
    ensureMeta().then(function(){
      var m=meta().filter(function(x){return x.number===s;})[0];
      if(!m){tst('Surah number 1 se 114 tak likhein');return;}
      if(!(a>=1&&a<=m.numberOfAyahs)){tst(m.englishName+' me '+m.numberOfAyahs+' ayat hain');return;}
      goAyah(s,a);
    });
  };
  function doS(){out.dataset.v='q';search(g(px+'Q').value,out);}
  g(px+'QB').onclick=doS;
  g(px+'Q').onkeydown=function(e){if(e.key==='Enter')doS();};
}
function paraList(out){
  ensureMeta().then(function(){
    out.innerHTML='<div class="label">Para • <span class="ur">پارے</span> (30)</div><div class="qp-para">'+JUZ.map(function(j,i){
      return '<div class="surah" data-ps="'+j[0]+'" data-pa="'+j[1]+'"><div class="num">'+(i+1)+'</div><div><div class="nm">Para '+(i+1)+' • <span class="ur">پارہ '+(i+1)+'</span></div>'+
        '<div class="mt">'+esc(sName(j[0]))+' '+j[0]+':'+j[1]+'</div></div><div class="an ar" id="qpPw'+i+'"></div></div>';}).join('')+'</div>';
    out.querySelectorAll('[data-ps]').forEach(function(el){el.onclick=function(){goAyah(+el.dataset.ps,+el.dataset.pa);};});
    JUZ.forEach(function(j,i){loadS(j[0]).then(function(d){var a=(d.ayahs||[])[j[1]-1],e=g('qpPw'+i);
      if(a&&e){e.textContent=firstWords(W.qAr(a),3);if(W.qIP(a))e.classList.add('ip');}});});
  });
}
function search(q,out){
  var nq=norm(q);
  if(nq.length<2){out.innerHTML='<div class="note">Kam az kam 2 huroof likhein.</div>';return;}
  out.innerHTML='<div class="note" id="qpProg">Quran load ho raha hai… 0/114</div>';
  ensureMeta().then(function(){return loadAll(function(n){var p=g('qpProg');if(p)p.textContent='Quran load ho raha hai… '+n+'/114';});}).then(function(all){
    var hits=[],max=150,total=0,isLat=/^[a-z0-9\s]+$/.test(nq);
    for(var s=1;s<=114;s++){var A=(all[s]||{}).ayahs||[];
      for(var i=0;i<A.length;i++){var a=A[i],f=null;
        if(isLat){if(norm(a.en).indexOf(nq)>=0)f='en';}
        else if(norm(a.ar).indexOf(nq)>=0||norm(a.ip).indexOf(nq)>=0)f='ar';
        else if(norm(W.qUr(a)).indexOf(nq)>=0)f='ur';
        else if(norm(a.kz).indexOf(nq)>=0||norm(a.ur).indexOf(nq)>=0)f='ur2';
        if(f){total++;if(hits.length<max)hits.push([s,a,f]);}
      }}
    if(!hits.length){out.innerHTML='<div class="note">Kuch nahi mila. <span class="ur">کچھ نہیں ملا۔</span></div>';return;}
    out.innerHTML='<div class="note">'+total+' ayat mili'+(total>max?' (pehli '+max+' dikhayi hain)':'')+'</div>'+hits.map(function(h){
      var s=h[0],a=h[1],f=h[2],t,cls;
      if(f==='en'){t=a.en;cls='en-tr';}
      else if(f==='ar'){t=W.qAr(a);cls='ar'+(W.qIP(a)?' ip':'');}
      else if(f==='ur'){t=W.qUr(a);cls='ur';}
      else{t=(norm(a.kz).indexOf(nq)>=0?a.kz:a.ur);cls='ur';}
      if(t.length>220)t=t.slice(0,220)+'…';
      return '<div class="qp-hit" data-hs="'+s+'" data-ha="'+a.n+'"><div class="k">'+esc(sName(s))+' '+s+':'+a.n+'</div><div class="t '+cls+'" dir="'+(f==='en'?'ltr':'rtl')+'">'+esc(t)+'</div></div>';
    }).join('');
    out.querySelectorAll('[data-hs]').forEach(function(el){el.onclick=function(){goAyah(+el.dataset.hs,+el.dataset.ha);};});
  }).catch(function(){out.innerHTML='<div class="note">Quran load nahi hua, dobara koshish karein.</div>';});
}

/* ---------- Quran page + reader surah list ---------- */
pgNote();
tools(g('qpTools'),'qpA');
var oq=W.openQuran;
if(typeof oq==='function')W.openQuran=function(){
  var r=oq.apply(this,arguments);
  try{var inp=g('surahSearch');if(inp&&!g('qpTools2')){var d=D.createElement('div');d.id='qpTools2';inp.parentNode.insertBefore(d,inp);tools(d,'qpB');}}catch(e){}
  return r;
};
var oip=W.initQuranPage;
if(typeof oip==='function')W.initQuranPage=function(){var r=oip.apply(this,arguments);try{tools(g('qpTools'),'qpA');pgNote();}catch(e){}return r;};

/* ---------- player: prev/next, seek, resume ---------- */
function fmt(t){t=Math.max(0,Math.floor(t||0));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');}
function au(){try{return curAudio;}catch(e){return null;}}
function auBtn(){try{return curAudioBtn;}catch(e){return null;}}
function curAy(){var b=auBtn(),row=b&&b.closest?b.closest('.ayah'):null;return row&&row.id?parseInt(row.id.replace('ay',''),10):0;}
function nAy(){var QA=W.QA;var c=QA&&surahCache[QA.sn];return c?c.ayahs.length:0;}
function playAt(a,t){
  var QA=W.QA;if(!QA||!W.qPlayFrom)return;
  QA.mode=QA.mode||'full';W.qPlayFrom(a);
  var x=au();if(x&&t>0){x.addEventListener('loadedmetadata',function(){try{x.currentTime=Math.min(t,(x.duration||t)-0.3);}catch(e){}},{once:true});}
}
function resume(){
  var r=S('qResume',null);if(!r||!r.s)return;
  var QA=W.QA,ov=g('readerOv');
  if(QA&&QA.sn===r.s&&ov&&ov.classList.contains('open')&&g('ay'+r.a)){playAt(r.a,r.t);return;}
  if(QA){QA.mode='full';QA.pendingStart=r.a;}
  W.__qpSeekT=r.t||0;
  goAyah(r.s,r.a);
}
var prevRS=W.renderSurah;
W.renderSurah=function(d){
  var pa=null;try{pa=pendingAyah;}catch(e){}
  var res=prevRS.apply(this,arguments);
  if(pa>1)setTimeout(function(){try{var t=g('ay'+pa),bd=g('rdrBody'),qb=bd.querySelector('.qbar');if(!t)return;
    var off=t.getBoundingClientRect().top-bd.getBoundingClientRect().top-(qb?qb.offsetHeight+12:0);bd.scrollTop+=off;}catch(e){}},420);
  try{
    var bar=D.querySelector('#rdrBody .qbar'),n=d.meta.number,r=S('qResume',null);
    if(bar&&!g('qpPlayer')){
      var p=D.createElement('div');p.className='qp-player';p.id='qpPlayer';
      p.innerHTML='<button class="btn sm" id="qpPrev" aria-label="Pichli ayat">⏮</button><button class="btn sm p" id="qpPP" aria-label="Play/Pause">⏯</button><button class="btn sm" id="qpNext" aria-label="Agli ayat">⏭</button>'+
        '<input type="range" id="qpSeek" min="0" max="100" step="0.1" value="0" aria-label="Seek"><span class="qp-tm" id="qpTm">0:00/0:00</span>'+
        (r&&r.s===n&&r.a>1?'<button class="btn sm" id="qpRes">▶ Ayat '+r.a+' se jaari</button>':'');
      bar.appendChild(p);
      g('qpPrev').onclick=function(){var a=curAy()||1;playAt(Math.max(1,a-1));};
      g('qpNext').onclick=function(){var a=curAy()||0;if(a<nAy()||!a)playAt(a+1);};
      g('qpPP').onclick=function(){var x=au(),b=auBtn();
        if(x&&b&&D.body.contains(b)){if(x.paused){var pr=x.play();if(pr&&pr.catch)pr.catch(function(){});b.textContent='⏸';}else{x.pause();b.textContent='🔊';}}
        else playAt(1);};
      g('qpSeek').oninput=function(){var x=au();if(x&&isFinite(x.duration)){x.currentTime=+this.value;}};
      if(g('qpRes'))g('qpRes').onclick=function(){playAt(r.a,r.t);};
    }
    if(W.__qpSeekT){var t=W.__qpSeekT;W.__qpSeekT=0;
      setTimeout(function(){var x=au();if(x&&t>0){var f=function(){try{x.currentTime=Math.min(t,(x.duration||t)-0.3);}catch(e){}};if(x.readyState>=1)f();else x.addEventListener('loadedmetadata',f,{once:true});}},700);}
  }catch(e){}
  return res;
};
var lastSave=0;
setInterval(function(){
  var x=au(),sk=g('qpSeek'),tm=g('qpTm');if(!sk||!x)return;
  var b=auBtn();if(!b||!D.body.contains(b))return;
  if(isFinite(x.duration)&&x.duration>0){sk.max=x.duration;if(D.activeElement!==sk)sk.value=x.currentTime;}
  var a=curAy(),N=nAy();
  if(tm)tm.textContent=fmt(x.currentTime)+'/'+fmt(x.duration)+(a?' · '+a+'/'+N:'');
  if(!x.paused&&a&&W.QA&&W.QA.sn&&Date.now()-lastSave>1500){lastSave=Date.now();
    try{store.set('qResume',{s:W.QA.sn,a:a,t:Math.floor(x.currentTime)});}catch(e){}}
},400);
})();
