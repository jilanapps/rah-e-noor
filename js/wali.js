/* Rah-e-Noor v3.0.4 — "اللہ کا ولی بننے کا طریقہ" section + side menu.
   One entry tile -> page with group headings, each followed by a 2-column grid of
   square cards (heart top corner, name centred). Each card opens its own reading page
   in the existing reader overlay. All text is offline: Quran from data/js/quran (existing),
   existing app content (DUROODS, ADH_M/ADH_E, GUIDES), and verified texts in js/wali-data.js.
   Favourites: localStorage 'rnWaliFav'. No network, no new permissions. */
(function(){
  var $=function(id){return document.getElementById(id);};
  var WD=window.WALI_DATA||{};
  var HEART='<svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 21s-8-5-8-11a4.5 4.5 0 018-3 4.5 4.5 0 018 3c0 6-8 11-8 11z" fill="currentColor"/></svg>';
  var HEART_O='<svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 21s-8-5-8-11a4.5 4.5 0 018-3 4.5 4.5 0 018 3c0 6-8 11-8 11z" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  function esc(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
  function favs(){try{var a=JSON.parse(localStorage.getItem('rnWaliFav')||'null');if(a)return a;return JSON.parse(localStorage.getItem('rnTilFav')||'[]');}catch(e){return [];}}
  function setFavs(a){try{localStorage.setItem('rnWaliFav',JSON.stringify(a));}catch(e){}}
  function loadSurah(n){return fetch('data/quran/'+n+'.json').then(function(r){return r.json();});}
  function src(h){return '<div class="wali-src">'+h+'</div>';}


  /* ---------- improvements: counter, share, per-page tools, wird ticks, continue ---------- */
  var PLAYU='https://play.google.com/store/apps/details?id=com.jilanapps.rahenoor';
  var SHARE={}, shareN=0, CUR=null;
  function today(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
  function wird(){try{var w=JSON.parse(localStorage.getItem('rnWird')||'{}');if(w.date!==today())w={date:today(),done:[]};return w;}catch(e){return {date:today(),done:[]};}}
  function setWird(w){try{localStorage.setItem('rnWird',JSON.stringify(w));}catch(e){}}
  function num(c){var m=String(c||'').replace(/[۰-۹]/g,function(d){return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d);}).match(/\d+/);return m?+m[0]:0;}
  function itemHTML(o){
    var id='ws'+(shareN++);
    SHARE[id]=[o.title,o.ar,o.tr,o.ur,o.en,o.ref].filter(Boolean).join('\n')+'\n\nRah-e-Noor app download karein:\n'+PLAYU;
    var t=num(o.count);
    return '<div class="card wali-item">'+(o.title||o.count?'<div class="wali-it">'+(o.n?'<span class="sn">'+o.n+'</span> ':'')+(o.title?'<b>'+o.title+'</b>':'')+(o.count?' <span class="cnt">'+esc(o.count)+'</span>':'')+'</div>':'')+
      (o.ar?'<div class="ar" dir="rtl" lang="ar">'+o.ar+'</div>':'')+(o.tr?'<div class="tr">'+esc(o.tr)+'</div>':'')+
      (o.ur?'<div class="ur wali-ut wtr">'+o.ur+'</div>':'')+(o.en?'<div class="en-tr">'+esc(o.en)+'</div>':'')+(o.note?'<div class="note">'+o.note+'</div>':'')+(o.ref?src(o.ref):'')+
      '<div class="wali-acts">'+(t>1?'<button class="wcnt" data-t="'+t+'">0 / '+t+'</button>':'')+'<button class="wshare" data-s="'+id+'">Share</button></div></div>';
  }
  function decorate(k){
    CUR=k; var body=$('rdrBody'); if(!body)return;
    var w=wird(), done=w.done.indexOf(k)>=0;
    var bar=document.createElement('div'); bar.className='wali-bar';
    bar.innerHTML='<button data-a="m">A−</button><button data-a="p">A+</button><button data-a="tr">اردو</button><button data-a="en">English</button><button data-a="d" class="'+(done?'on':'')+'">'+(done?'✓ آج مکمل':'آج مکمل کریں')+'</button>';
    body.insertBefore(bar,body.firstChild);
    applyWF();
    bar.onclick=function(e){var b=e.target.closest('button');if(!b)return;var a=b.dataset.a;
      if(a==='m'||a==='p'){rdrFont=a==='p'?Math.min(160,rdrFont+10):Math.max(70,rdrFont-10);store.set('rdrFont',rdrFont);applyWF();}
      else if(a==='tr'){store.set('rnHideTr',!trHidden());applyTr();}
      else if(a==='en'){store.set('rnHideEn',!enHidden());applyTr();}
      else if(a==='d'){var w=wird(),i=w.done.indexOf(k);if(i>=0)w.done.splice(i,1);else w.done.push(k);setWird(w);b.classList.toggle('on',i<0);b.textContent=i<0?'✓ آج مکمل':'آج مکمل کریں';if(navigator.vibrate)navigator.vibrate(30);render();}};
    body.querySelectorAll('.wcnt').forEach(function(c){var n=0,t=+c.dataset.t;c.onclick=function(){n=n>=t?0:n+1;c.textContent=n+' / '+t;c.classList.toggle('full',n>=t);if(navigator.vibrate)navigator.vibrate(n>=t?200:25);};});
    body.querySelectorAll('.wshare').forEach(function(b){b.onclick=function(){if(typeof shareText==='function')shareText('Rah-e-Noor',SHARE[b.dataset.s]);};});
    var L=last(); if(L&&L.k===k&&L.top&&RESUME){var top=L.top;setTimeout(function(){body.scrollTop=top;},60);} RESUME=false;
    saveLast(k,0);
  }
  var RESUME=false;
  function applyWF(){var b=$('rdrBody');if(b)b.style.setProperty('--wf',(rdrFont/100).toFixed(2));}
  function last(){try{return JSON.parse(localStorage.getItem('rnWaliLast')||'null');}catch(e){return null;}}
  function saveLast(k,top){try{localStorage.setItem('rnWaliLast',JSON.stringify({k:k,top:top}));}catch(e){}}
  (function(){var b=document.getElementById('rdrBody');if(!b)return;var tm=0;b.addEventListener('scroll',function(){if(!CUR)return;clearTimeout(tm);tm=setTimeout(function(){saveLast(CUR,b.scrollTop);},250);});
    var oc=window.closeOv; if(typeof oc==='function')window.closeOv=function(){CUR=null;try{naStop();}catch(e){}var r=oc.apply(this,arguments);var p=document.getElementById('pg-wali');if(p&&p.classList.contains('active'))render();return r;};
    var rb=document.getElementById('rdrBack');if(rb)rb.onclick=function(){window.closeOv();};
    var rs=window.renderSurah;if(typeof rs==='function')window.renderSurah=function(d){var r=rs.apply(this,arguments);try{CUR=null;var bar=document.querySelector('#rdrBody .qbar');if(bar&&!bar.querySelector('.qtr')){var b=document.createElement('button');b.className='btn sm qtr';var b2=document.createElement('button');b2.className='btn sm qen';var up=function(){b.textContent='اردو: '+(trHidden()?'OFF':'ON');b2.textContent='English: '+(enHidden()?'OFF':'ON');};up();b.onclick=function(){store.set('rnHideTr',!trHidden());applyTr();up();};b2.onclick=function(){store.set('rnHideEn',!enHidden());applyTr();up();};bar.appendChild(b);bar.appendChild(b2);}}catch(e){}return r;};
  })();

  /* ---------- reading pages ---------- */
  function ayahBlock(title,sub,ayahs){
    return '<div class="card til-blk"><div class="til-bt">'+title+'</div>'+(sub?'<div class="note" style="text-align:center">'+sub+'</div>':'')+
      ayahs.map(function(a){return '<div class="ayah"><span class="ar'+(window.qIP&&window.qIP(a)?' ip':'')+'">'+(window.qAr?window.qAr(a):a.ar)+'</span><span class="an">'+a.n+'</span><div class="ur" style="margin-top:6px;line-height:2">'+(window.qUr?window.qUr(a):a.ur)+'</div>'+(a.en?'<div class="en-tr">'+esc(a.en)+'</div>':'')+'</div>';}).join('')+'</div>';
  }
  function openAfter(){
    openOv();
    rdrTitle('<span class="ur">نمازوں کے بعد مسنون قرآنی سورتیں</span>');
    rdrBody('<div class="note">Loading… <span class="ur">لوڈ ہو رہا ہے…</span></div>');
    Promise.all([loadSurah(2),loadSurah(112),loadSurah(113),loadSurah(114)]).then(function(d){
      var kursi=(d[0].ayahs||[]).filter(function(a){return a.n===255;});
      var h='<div class="card wali-hd">'+
        '<div class="ar" dir="rtl" lang="ar">مَنْ قَرَأَ آيَةَ الْكُرْسِيِّ فِي دُبُرِ كُلِّ صَلَاةٍ مَكْتُوبَةٍ لَمْ يَمْنَعْهُ مِنْ دُخُولِ الْجَنَّةِ إِلَّا أَنْ يَمُوتَ</div>'+
        '<div class="note">"Whoever recites the Verse of the Kursi right after each obligatory prayer will have nothing preventing him from entering Paradise except that he dies."</div>'+
        src('Sunan an-Nasa\u2019i al-Kubra 9928 (Abu Umamah رضی اللہ عنہ)')+
        '<div class="ur wali-ut">عقبہ بن عامر رضی اللہ عنہ کہتے ہیں کہ مجھے رسول اللہ صلی اللہ علیہ وسلم نے حکم دیا کہ میں ہر نماز کے بعد معوذات پڑھا کروں۔</div>'+
        src('Sunan Abi Dawud 1523 • Tirmidhi 2903 • Nasa\u2019i 1336')+'</div>';
      h+=ayahBlock('آیت الکرسی • Ayat-ul-Kursi','Surah Al-Baqarah 2:255',kursi);
      h+=ayahBlock('سورۃ الاخلاص • Al-Ikhlas','Surah 112',d[1].ayahs||[]);
      h+=ayahBlock('سورۃ الفلق • Al-Falaq','Surah 113',d[2].ayahs||[]);
      h+=ayahBlock('سورۃ الناس • An-Nas','Surah 114',d[3].ayahs||[]);
      h+='<div class="note" style="text-align:center;color:var(--gold)">Urdu: Fateh Muhammad Jalandhry • English: M. M. Pickthall (Tanzil.net) • Arabic: Tanzil Project • offline</div>';
      rdrBody(h);decorate('after');
    }).catch(function(){rdrBody('<div class="note">Data load nahi hua. App dobara kholein.</div>');});
  }
  function openAdhkar(list,title,KEY){
    openOv(); rdrTitle('<span class="ur">'+title+'</span>');
    rdrBody(list.map(function(x){return itemHTML({title:esc(x.t),count:x.c,ar:x.ar,tr:x.tr,en:x.en});}).join(''));decorate(KEY);
  }
  function openGuide(i,KEY,st){
    var g=(typeof GUIDES!=='undefined')?GUIDES[i]:null; if(!g)return;
    var n=g.steps.length; st=Math.max(0,Math.min(n-1,st||0));
    if(!$('readerOv').classList.contains('open'))openOv();
    rdrTitle(esc(g.t)+' • <span class="ur">'+g.u+'</span>');
    var s1=g.steps[st];
    var h=(st===0&&g.note?'<div class="maslak">'+g.note+'</div>':'')+
      '<div class="gstep-prog"><b>'+(st+1)+' / '+n+'</b><div class="wbar"><i style="width:'+Math.round((st+1)*100/n)+'%"></i></div></div>'+
      '<div class="card wali-item gstep"><div class="wali-it"><span class="sn">'+(st+1)+'</span> <b>'+esc(s1.t)+'</b> <span class="ur">'+s1.u+'</span></div>'+
      '<div class="ur wali-ut wtr">'+s1.du+'</div><div class="en-tr">'+s1.d+'</div>'+
      (s1.ar?'<div class="ar" dir="rtl" lang="ar">'+s1.ar+'</div><div class="tr">'+esc(s1.tr||'')+'</div>':'')+'</div>'+
      '<div class="gstep-nav"><button class="btn" id="gPrev"'+(st===0?' disabled':'')+'>← Pichla</button><button class="btn p" id="gNext">'+(st===n-1?'✓ Mukammal':'Agla →')+'</button></div>'+
      '<div class="gstep-dots">'+g.steps.map(function(x,k){return '<span class="'+(k===st?'on':k<st?'done':'')+'" data-gs="'+k+'"></span>';}).join('')+'</div>';
    rdrBody(h);decorate(KEY);
    $('gPrev').onclick=function(){openGuide(i,KEY,st-1);};
    $('gNext').onclick=function(){if(st===n-1){closeOv();return;}openGuide(i,KEY,st+1);};
    $('rdrBody').querySelectorAll('[data-gs]').forEach(function(d){d.onclick=function(){openGuide(i,KEY,+d.dataset.gs);};});
    var x0=0,b=$('rdrBody');b.ontouchstart=function(e){x0=e.touches[0].clientX;};b.ontouchend=function(e){var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>60){if(dx<0&&st<n-1)openGuide(i,KEY,st+1);else if(dx>0&&st>0)openGuide(i,KEY,st-1);}};
  }
  function openPanah(it){
    openOv(); rdrTitle('<span class="ur">'+esc(it.title_ur||it.title_en)+'</span>');
    if(it.key==='d'){
      Promise.all([loadSurah(112),loadSurah(113),loadSurah(114)]).then(function(d){
        var h='<div class="card wali-hd"><div class="note">Hadith ke alfaz:</div><div class="ar" dir="rtl" lang="ar">'+esc(it.ar)+'</div><div class="note">'+esc(it.benefit||'')+'</div>'+src(esc(it.reference||''))+
          '<div class="wali-acts"><button class="wcnt" data-t="3">0 / 3</button></div></div>';
        h+=ayahBlock('سورۃ الاخلاص','Surah 112',d[0].ayahs||[])+ayahBlock('سورۃ الفلق','Surah 113',d[1].ayahs||[])+ayahBlock('سورۃ الناس','Surah 114',d[2].ayahs||[]);
        rdrBody(h);decorate('p_d');});
      return;
    }
    rdrBody(itemHTML({title:esc(it.title_en||''),count:it.count,ar:esc(it.ar),ur:it.ur?esc(it.ur):'',note:it.when?esc(it.when):'',en:it.benefit||'',ref:esc(it.reference||'')}));
    decorate('p_'+it.key);
  }
  function openShajra(){
    var S=WD.shajra||[]; openOv();
    rdrTitle('<span class="ur">'+esc(WD.shajraTitle||'شجرہ')+'</span>');
    var h='<div class="card wali-shajra">'+S.map(function(x){return '<div class="sher"><span class="sn">'+x.n+'</span><div class="m">'+esc(x.l1)+'</div><div class="m">'+esc(x.l2)+'</div></div>';}).join('')+'</div>';
    if(WD.shajraNote)h+='<div class="card wali-item"><div class="ur wali-ut">'+esc(WD.shajraNote)+'</div>'+src(esc(WD.shajraSrc||''))+'</div>';
    rdrBody(h);decorate('shajra');
  }
  function wzSections(){var o=[],m={};(WD.wazifa||[]).forEach(function(x){var s=x.section||'الوظیفۃ الکریمۃ';if(!m[s]){m[s]=[];o.push(s);}m[s].push(x);});return o.map(function(s){return {s:s,items:m[s]};});}
  function openWazifa(sec,key){
    openOv();
    rdrTitle('<span class="ur">'+esc(sec.s)+'</span>');
    var h='<div class="wali-src" style="margin-bottom:6px">'+esc(WD.wazifaLabel||'Al-Wazifa-tul-Karima — Ala Hazrat Imam Ahmad Raza Khan')+'</div>'+
      sec.items.map(function(x){var m=/^\{(\d+)\}$/.exec(x.title_ur||'');return itemHTML({n:m?'﴾'+m[1]+'﴿':'',title:m?'':esc(x.title_ur||''),ar:esc(x.ar||''),count:x.count});}).join('');
    if(WD.wazifaSrc)h+=src(esc(WD.wazifaSrc));
    rdrBody(h);decorate(key);
  }
  function openDurood40(){
    var D=WD.durood40||{intro:[],forms:[]}; openOv();
    rdrTitle('<span class="ur">چالیس درود و سلام</span>');
    var h=(D.intro||[]).map(function(x){return '<div class="card wali-hd"><div class="ar" dir="rtl" lang="ar">'+esc(x.ar)+'</div>'+src(esc(x.ref))+'</div>';}).join('')+
      '<div class="wali-gh"><span class="ur">صِیَغُ الصلاۃ</span></div>'+
      D.forms.map(function(x,i){return itemHTML({n:'﴾'+(i+1)+'﴿',ar:esc(x.ar),ref:esc(x.ref+(x.book?' • '+x.book:''))});}).join('');
    rdrBody(h);decorate('durood40');
  }
  function openKhatam(){
    var K=WD.khatam||{items:[]}; openOv();
    rdrTitle('<span class="ur">'+esc(K.heading||'ختم شریف')+'</span>');
    var need=K.items.filter(function(x){return x.surah;}).map(function(x){return loadSurah(x.surah);});
    Promise.all(need).then(function(sd){var si=0;
      var h=K.items.map(function(x,i){
        if(x.surah){var d=sd[si++];return '<div class="card wali-item"><div class="wali-it"><span class="sn">﴾'+(i+1)+'﴿</span> <b class="ur">'+esc(x.instruction_ur||'')+'</b></div>'+((d.ayahs||[]).length>12?'<button class="tool-btn" data-surah="'+x.surah+'">📖 Surah '+x.surah+' kholein</button>':(d.ayahs||[]).map(function(a){return '<div class="ayah"><span class="ar">'+a.ar+'</span><span class="an">'+a.n+'</span></div>';}).join(''))+(x.count?'<div class="wali-acts"><button class="wcnt" data-t="'+x.count+'">0 / '+x.count+'</button></div>':'')+'</div>';}
        if(x.link)return '<div class="card wali-item"><div class="wali-it"><span class="sn">﴾'+(i+1)+'﴿</span> <b class="ur">'+esc(x.instruction_ur||'')+'</b></div><button class="tool-btn" data-link="'+x.link+'">قصیدہ غوثیہ کھولیں</button></div>';
        return itemHTML({n:'﴾'+(i+1)+'﴿',title:x.instruction_ur?'<span class="ur">'+esc(x.instruction_ur)+'</span>':'',ar:esc(x.ar||''),count:x.count?String(x.count):''});}).join('');
      h+=src(esc(K.src||''));
      if(WD.isal)h+='<div class="wali-gh"><span class="ur">'+esc(WD.isal.card)+'</span></div>'+isalHTML();
      rdrBody(h);decorate('khatam');
      $('rdrBody').querySelectorAll('[data-surah]').forEach(function(b){b.onclick=function(){openSurah(+b.dataset.surah);};});
      $('rdrBody').querySelectorAll('[data-link]').forEach(function(b){b.onclick=function(){if(ALL[b.dataset.link])ALL[b.dataset.link].o();};});
    });
  }
  function isalHTML(){
    var I=WD.isal; if(!I)return '';
    var id='ws'+(shareN++);
    SHARE[id]=[I.title,I.dua,I.names,I.end,I.src].filter(Boolean).join('\n\n')+'\n\nRah-e-Noor app download karein:\n'+PLAYU;
    return '<div class="card wali-item isal-card"><div class="wali-it"><b class="ur">'+esc(I.title)+'</b></div>'+
      '<div class="ur wali-ut" style="line-height:2.2">'+esc(I.dua)+'</div>'+
      '<div class="ur wali-ut" style="line-height:2.1;opacity:.85">'+esc(I.names)+'</div>'+
      '<div class="ur wali-ut" style="line-height:2.1;opacity:.85">'+esc(I.end)+'</div>'+
      src(esc(I.src))+'<div class="wali-acts"><button class="wshare" data-s="'+id+'">Share</button></div></div>';
  }
  function openIsal(){
    openOv();
    rdrTitle('<span class="ur">'+esc((WD.isal&&WD.isal.card)||'ایصالِ ثواب کی دعا')+'</span>');
    rdrBody(isalHTML());decorate('isal');
  }
  function openQaseeda(){
    var Q=WD.qaseeda||{ashaar:[]}; openOv();
    rdrTitle('<span class="ur">قصیدہ غوثیہ</span>');
    var h=(Q.attr?'<div class="card wali-hd"><div class="ur wali-ut">'+esc(Q.attr)+'</div></div>':'')+'<div class="card wali-shajra">'+Q.ashaar.map(function(x){return '<div class="sher"><span class="sn">'+x.n+'</span><div class="ar qs" dir="rtl" lang="ar">'+esc(x.ar1)+'</div><div class="ar qs" dir="rtl" lang="ar">'+esc(x.ar2)+'</div>'+(x.ur?'<div class="ur wali-ut wtr">'+esc(x.ur)+'</div>':'')+'</div>';}).join('')+'</div>';
    h+=src(esc(Q.src||''));
    rdrBody(h);decorate('qaseeda');
  }
  function openBurda(){
    var B=WD.burda||{fusool:[]}; openOv();
    rdrTitle('<span class="ur">قصیدہ بردہ شریف</span>');
    var W=B.waqia, h=(W?'<details class="card wali-hd wali-waqia" open><summary class="ur" style="font-weight:700;color:var(--gold);cursor:pointer;font-size:1.15em">'+esc(W.title)+'</summary>'+W.paras.map(function(t){return '<p class="ur wali-ut" dir="rtl" style="line-height:2.1;margin:.5em 0">'+esc(t)+'</p>';}).join('')+'<div class="note" dir="rtl">'+esc(W.src)+'</div></details>':'')+(B.refrain?'<div class="card wali-hd"><div class="ar" dir="rtl" lang="ar" style="color:var(--gold)">'+esc(B.refrain)+'</div><div class="note" style="text-align:center">(Parhne ka mamool refrain — Imam Busiri ke ashaar me shamil nahi)</div></div>':'')+(B.note?'<div class="note" style="text-align:center">'+esc(B.note)+'</div>':'');
    B.fusool.forEach(function(f){if(!f.ashaar.length)return;h+='<div class="wali-gh"><span class="ur">'+esc(f.h||'')+'</span></div><div class="card wali-shajra">'+f.ashaar.map(function(x){return '<div class="sher"><span class="sn">'+x.n+'</span><div class="ar qs" dir="rtl" lang="ar">'+esc(x.ar1)+'</div><div class="ar qs" dir="rtl" lang="ar">'+esc(x.ar2)+'</div>'+(x.ur?'<div class="ur wali-ut wtr">'+esc(x.ur)+'</div>':'')+'</div>';}).join('')+'</div>';});
    h+=src(esc(B.src||''));
    rdrBody(h);decorate('burda');
  }
  var NA={audio:null,i:-1,list:[],all:false};
  function naStop(){if(NA.audio){NA.audio.pause();}NA.all=false;document.querySelectorAll('.asma.playing').forEach(function(e){e.classList.remove('playing');});var b=$('naAll');if(b)b.textContent='▶ Play All';}
  function naPlay(i){
    var x=NA.list[i]; if(!x)return naStop();
    if(!x.au){if(NA.all)return naPlay(i+1);if(typeof toast==='function')toast('Is naam ki awaz maujood nahi');return;}
    if(NA.audio)NA.audio.pause();
    document.querySelectorAll('.asma.playing').forEach(function(e){e.classList.remove('playing');});
    var el=document.getElementById('na'+i);if(el){el.classList.add('playing');el.scrollIntoView({block:'center',behavior:'smooth'});}
    NA.i=i;NA.audio=new Audio(x.au);
    NA.audio.onended=function(){if(el)el.classList.remove('playing');if(NA.all)setTimeout(function(){naPlay(i+1);},350);};
    NA.audio.onerror=function(){if(NA.all)naPlay(i+1);};
    var p=NA.audio.play();if(p&&p.catch)p.catch(function(){});
  }
  function openNames(A,title,key){
    openOv(); NA.list=A.names; naStop();
    rdrTitle('<span class="ur">'+title+'</span>');
    var hasAu=A.names.some(function(x){return x.au;});
    var h=(A.hadith?'<div class="card wali-hd"><div class="note">'+esc(A.hadith)+'</div>'+src(esc(A.hadithRef||''))+'</div>':'')+
      (hasAu?'<div class="wali-acts" style="margin:6px 0 10px"><button class="wcnt" id="naAll">▶ Play All</button><button class="wshare" id="naStop">■ Stop</button></div>':'')+
      '<div class="asma-grid">'+A.names.map(function(x,i){return '<div class="asma" id="na'+i+'"><span class="sn">'+x.n+'</span>'+(x.au?'<button class="na-play" data-i="'+i+'" aria-label="Play">▶</button>':'')+'<div class="ar" dir="rtl" lang="ar">'+esc(x.ar)+'</div><div class="tr">'+esc(x.tr||'')+'</div>'+(x.m?'<div class="m wtr">'+esc(x.m)+'</div>':'')+(x.en?'<div class="en-tr">'+esc(x.en)+'</div>':'')+'</div>';}).join('')+'</div>';
    if(A.src)h+=src(esc(A.src)); if(A.audioCredit)h+=src(esc(A.audioCredit));
    rdrBody(h);decorate(key);
    var body=$('rdrBody');
    body.querySelectorAll('.na-play').forEach(function(b){b.onclick=function(ev){ev.stopPropagation();NA.all=false;naPlay(+b.dataset.i);};});
    var pa=$('naAll');if(pa)pa.onclick=function(){if(NA.all){naStop();return;}NA.all=true;pa.textContent='⏸ Pause';naPlay(NA.i>=0&&NA.i<NA.list.length-1?NA.i:0);};
    var ps=$('naStop');if(ps)ps.onclick=function(){naStop();NA.i=-1;};
  }
  function openAsma(){openNames(WD.asma||{names:[]},'اسماء الحسنیٰ — اللہ کے نام','asma');}
  function openAsmaNabi(){openNames(WD.asmaNabi||{names:[]},'اسماء النبی ﷺ — محمد ﷺ کے نام','asmaNabi');}


  /* ---------- groups ---------- */
  function groups(){
    var G=[];
    G.push({h:'تلاوت',e:'Tilawat',c:[
      {k:'after',u:'نمازوں کے بعد مسنون قرآنی سورتیں',o:openAfter},
      {k:'s36',u:'سورۃ یٰسٓ',o:function(){openSurah(36);}},
      {k:'s48',u:'سورۃ الفتح',o:function(){openSurah(48);}},
      {k:'s78',u:'سورۃ النبأ',o:function(){openSurah(78);}},
      {k:'s56',u:'سورۃ الواقعہ',o:function(){openSurah(56);}},
      {k:'s67',u:'سورۃ الملک',o:function(){openSurah(67);}},
      {k:'s32',u:'سورۃ السجدہ',o:function(){openSurah(32);}},
      {k:'s18',u:'سورۃ الکہف',o:function(){openSurah(18);}}]});
    var dc=[];if(typeof openDurood==='function')dc.push({k:'durood',u:'درودِ ابراہیمی',o:function(){openDurood();}});if(WD.durood40&&WD.durood40.forms&&WD.durood40.forms.length)dc.push({k:'durood40',u:WD.durood40.forms.length>=40?'چالیس درود و سلام':'درود و سلام کے صیغے',o:openDurood40});if(dc.length)G.push({h:'درود و سلام',e:'Durood o Salam',c:dc});
    var du=[];
    if(typeof ADH_M!=='undefined')du.push({k:'adhm',u:'صبح کے اذکار',o:function(){openAdhkar(ADH_M,'صبح کے اذکار','adhm');}});
    if(typeof ADH_E!=='undefined')du.push({k:'adhe',u:'شام کے اذکار',o:function(){openAdhkar(ADH_E,'شام کے اذکار','adhe');}});
    if(typeof GUIDES!=='undefined'&&GUIDES[1])du.push({k:'wudu',u:'وضو کا طریقہ',o:function(){openGuide(1,'wudu');}});
    if(du.length)G.push({h:'دعائیں',e:'Duain',c:du});
    if(WD.panah&&WD.panah.length)G.push({h:'اللہ کی پناہ',e:'Allah ki Panah',c:WD.panah.map(function(it){return {k:'p_'+it.key,u:it.title_ur||it.title_en,o:function(){openPanah(it);}};})});
    if(WD.wazifa&&WD.wazifa.length)G.push({h:'وظائف',e:'Wazaif',c:wzSections().map(function(sec,i){return {k:'wz'+i,u:sec.s,sub:'الوظیفۃ الکریمۃ',o:function(){openWazifa(sec,'wz'+i);}};})});
    if(WD.shajra&&WD.shajra.length)G.push({h:'شجرہ',e:'Shajra',c:[{k:'shajra',u:WD.shajraCard||'شجرہ',o:openShajra}]});
    var an=[];if(WD.asma&&WD.asma.names&&WD.asma.names.length)an.push({k:'asma',u:'اسماء الحسنیٰ',sub:'اللہ کے نام',o:openAsma});if(WD.asmaNabi&&WD.asmaNabi.names&&WD.asmaNabi.names.length)an.push({k:'asmaNabi',u:'اسماء النبی ﷺ',sub:'محمد ﷺ کے نام',o:openAsmaNabi});if(an.length)G.push({h:'اسماء',e:'Asma',c:an});
    if(WD.khatam&&WD.khatam.items&&WD.khatam.items.length)G.push({h:'ختم',e:'Khatam',c:[{k:'khatam',u:'ختم شریف',o:openKhatam}].concat(WD.isal?[{k:'isal',u:WD.isal.card,o:openIsal}]:[])});
    var mz=[];if(WD.qaseeda&&WD.qaseeda.ashaar&&WD.qaseeda.ashaar.length)mz.push({k:'qaseeda',u:'قصیدہ غوثیہ',o:openQaseeda});
    if(WD.burda&&WD.burda.fusool&&WD.burda.fusool.some(function(f){return f.ashaar.length;}))mz.push({k:'burda',u:'قصیدہ بردہ شریف',o:openBurda});
    if(mz.length)G.push({h:'منظومات',e:'Manzoomat',c:mz});
    var mu=[{k:'ptimes',u:'نماز کے اوقات',o:function(){goPage('pg-home');setTimeout(function(){var c=$('prayerCard');if(c)c.scrollIntoView({behavior:'smooth',block:'start'});},150);}}];
    if(typeof GUIDES!=='undefined'&&GUIDES[0])mu.push({k:'namaz',u:'نماز کا طریقہ',o:function(){openGuide(0,'namaz');}});
    if(typeof GUIDES!=='undefined'&&GUIDES[2])mu.push({k:'janaza',u:'نمازِ جنازہ کا طریقہ',o:function(){openGuide(2,'janaza');}});
    if(mu.length)G.push({h:'متفرق',e:'Mutafarriq',c:mu});
    return G;
  }
  var ALL={};
  function card(c,f,w){
    var on=f.indexOf(c.k)>=0, dn=w.done.indexOf(c.k)>=0;
    return '<div class="wali-card'+(dn?' done':'')+'" data-wk="'+c.k+'" data-q="'+esc(c.u+' '+(c.sub||''))+'" role="button"><button class="til-fav'+(on?' on':'')+'" data-wfav="'+c.k+'" aria-label="Favourite">'+(on?HEART:HEART_O)+'</button>'+(dn?'<span class="wali-tick">✓</span>':'')+'<div class="wali-n ur">'+c.u+'</div>'+(c.sub?'<div class="wali-sub ur">'+c.sub+'</div>':'')+'</div>';
  }
  var Q='';
  function render(){
    var box=$('waliGroups'); if(!box)return;
    var G=groups(), f=favs(), w=wird(); ALL={};
    G.forEach(function(g){g.c.forEach(function(c){ALL[c.k]=c;});});
    var total=Object.keys(ALL).length, dn=w.done.filter(function(k){return ALL[k];}).length;
    var h='<input type="text" id="waliSearch" placeholder="تلاش کریں… / Search" value="'+esc(Q)+'">';
    h+='<div class="wali-wird"><span class="ur">آج کا ورد</span> <b>'+dn+' / '+total+'</b><div class="wbar"><i style="width:'+(total?Math.round(dn*100/total):0)+'%"></i></div></div>';
    var L=last(); if(L&&ALL[L.k])h+='<div class="wali-cont" id="waliCont"><span class="ur">جاری رکھیں:</span> <b class="ur">'+ALL[L.k].u+'</b> ›</div>';
    var fl=f.filter(function(k){return ALL[k];});
    if(fl.length)h+='<div class="wali-gh"><span class="ur">پسندیدہ</span><small>Favourites</small></div><div class="wali-grid">'+fl.map(function(k){return card(ALL[k],f,w);}).join('')+'</div>';
    G.forEach(function(g){h+='<div class="wali-grp"><div class="wali-gh"><span class="ur">'+g.h+'</span><small>'+g.e+'</small></div><div class="wali-grid">'+g.c.map(function(c){return card(c,f,w);}).join('')+'</div></div>';});
    box.innerHTML=h;
    var si=$('waliSearch'); si.oninput=function(){Q=si.value;filt();}; filt();
    var cn=$('waliCont'); if(cn)cn.onclick=function(){RESUME=true;ALL[L.k].o();};
    box.querySelectorAll('[data-wfav]').forEach(function(b){b.onclick=function(ev){
      ev.stopPropagation(); var k=b.dataset.wfav, a=favs(), i=a.indexOf(k);
      if(i>=0)a.splice(i,1); else a.push(k); setFavs(a); if(navigator.vibrate)navigator.vibrate(20); render();};});
    box.querySelectorAll('[data-wk]').forEach(function(c){c.onclick=function(){var x=ALL[c.dataset.wk]; if(!x)return; if(/^s\d+$/.test(x.k))saveLast(x.k,0); x.o();};});
  }
  function filt(){
    var q=Q.trim().toLowerCase(), box=$('waliGroups');
    box.querySelectorAll('.wali-card').forEach(function(c){c.style.display=!q||c.dataset.q.toLowerCase().indexOf(q)>=0||c.closest('.wali-grp')&&c.closest('.wali-grp').querySelector('.wali-gh').innerText.toLowerCase().indexOf(q)>=0?'':'none';});
    box.querySelectorAll('.wali-grp').forEach(function(g){var any=[].some.call(g.querySelectorAll('.wali-card'),function(c){return c.style.display!=='none';});g.style.display=any?'':'none';});
  }
  window.rnWaliRender=render;

  /* ---------- side menu (hamburger) ---------- */
  var PLAY='https://play.google.com/store/apps/details?id=com.jilanapps.rahenoor';
  function openStore(){
    if(window.Android){location.href='market://details?id=com.jilanapps.rahenoor';}
    else window.open(PLAY,'_blank');
  }
  function ver(){return (typeof APP_VERSION!=='undefined'?APP_VERSION:'');}
  function dlg(id,html){
    var d=$(id); if(!d){d=document.createElement('div');d.className='dlg-ov';d.id=id;document.body.appendChild(d);}
    d.innerHTML='<div class="dlg" role="dialog">'+html+'<div class="btn-row" style="margin-top:12px"><button class="btn" data-cl="1" style="flex:1">← Band karein</button></div></div>';
    d.querySelector('[data-cl]').onclick=function(){closeDlg(id);};
    d.onclick=function(e){if(e.target===d)closeDlg(id);};
    openDlg(id); return d;
  }
  function trHidden(){return store.get('rnHideTr',false);}
  function enHidden(){return store.get('rnHideEn',false);}
  function applyTr(){document.body.classList.toggle('rn-notr',!!trHidden());document.body.classList.toggle('rn-noen',!!enHidden());}
  function tilSettings(){
    var d=dlg('rnTilDlg','<h3>Tilawat Settings • <span class="ur">تلاوت کی سیٹنگ</span></h3>'+
      '<div class="label">Font size • <span class="ur">فونٹ سائز</span></div>'+
      '<div class="btn-row"><button class="tool-btn" id="rnFm">A−</button><span id="rnFv" style="min-width:56px;text-align:center;align-self:center">'+rdrFont+'%</span><button class="tool-btn" id="rnFp">A+</button></div>'+
      '<div class="ar" id="rnFprev" dir="rtl" lang="ar" style="text-align:center;margin:8px 0">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</div>'+
      '<div class="label">Tarjuma • <span class="ur">ترجمہ</span></div>'+
      '<div class="btn-row"><button class="tool-btn" id="rnTrOn">Urdu: ON</button><button class="tool-btn" id="rnTrOff">Urdu: OFF</button></div>'+
      '<div class="btn-row" style="margin-top:6px"><button class="tool-btn" id="rnEnOn">English: ON</button><button class="tool-btn" id="rnEnOff">English: OFF</button></div>'+
      '<div class="label">Quran ki likhai • <span class="ur">قرآن کی لکھائی</span></div>'+
      '<div class="btn-row"><button class="tool-btn" id="rnScIp">Indo-Pak</button><button class="tool-btn" id="rnScUt">Uthmani</button></div>'+
      '<div class="label">Urdu tarjuma • <span class="ur">اردو ترجمہ</span></div>'+
      '<div class="btn-row"><button class="tool-btn" id="rnUkz">Kanz-ul-Iman</button><button class="tool-btn" id="rnUjl">Jalandhry</button></div>'+
      '<div class="note" id="rnQcred">Quran: Urdu — Kanz-ul-Iman (Imam Ahmed Raza Khan) ya Fateh Muhammad Jalandhry • English — M. M. Pickthall (offline)</div>'+
      '<div class="label">Night mode • <span class="ur">رات کا موڈ</span></div>'+
      '<div class="btn-row"><button class="tool-btn" id="rnNt">🌙 Night mode</button></div>');
    function upd(){d.querySelector('#rnFv').textContent=rdrFont+'%';d.querySelector('#rnFprev').style.fontSize=(1.6*rdrFont/100)+'em';
      d.querySelector('#rnTrOn').classList.toggle('on',!trHidden());d.querySelector('#rnTrOff').classList.toggle('on',!!trHidden());d.querySelector('#rnNt').classList.toggle('on',!!rdrNight);d.querySelector('#rnEnOn').classList.toggle('on',!enHidden());d.querySelector('#rnEnOff').classList.toggle('on',!!enHidden());
      var sc=store.get('qScript','ip'),ut=store.get('qUrTr','kz');d.querySelector('#rnScIp').classList.toggle('on',sc==='ip');d.querySelector('#rnScUt').classList.toggle('on',sc!=='ip');d.querySelector('#rnUkz').classList.toggle('on',ut==='kz');d.querySelector('#rnUjl').classList.toggle('on',ut!=='kz');}
    function setQ(k,v){store.set(k,v);upd();try{if(window.qRefresh)window.qRefresh();}catch(e){}}
    d.querySelector('#rnScIp').onclick=function(){setQ('qScript','ip');};d.querySelector('#rnScUt').onclick=function(){setQ('qScript','ut');};
    d.querySelector('#rnUkz').onclick=function(){setQ('qUrTr','kz');};d.querySelector('#rnUjl').onclick=function(){setQ('qUrTr','jl');};
    d.querySelector('#rnFm').onclick=function(){rdrFont=Math.max(70,rdrFont-10);store.set('rdrFont',rdrFont);try{applyRdrStyle();}catch(e){}upd();};
    d.querySelector('#rnFp').onclick=function(){rdrFont=Math.min(160,rdrFont+10);store.set('rdrFont',rdrFont);try{applyRdrStyle();}catch(e){}upd();};
    d.querySelector('#rnTrOn').onclick=function(){store.set('rnHideTr',false);applyTr();upd();};
    d.querySelector('#rnTrOff').onclick=function(){store.set('rnHideTr',true);applyTr();upd();};
    d.querySelector('#rnEnOn').onclick=function(){store.set('rnHideEn',false);applyTr();upd();};
    d.querySelector('#rnEnOff').onclick=function(){store.set('rnHideEn',true);applyTr();upd();};
    d.querySelector('#rnNt').onclick=function(){rdrNight=!rdrNight;store.set('rdrNight',rdrNight);try{applyRdrStyle();}catch(e){}upd();};
    upd();
  }
  function report(){
    var msg=encodeURIComponent('Rah-e-Noor v'+ver()+' — masla: ');
    dlg('rnRepDlg','<h3>Masla report karein • <span class="ur">مسئلہ رپورٹ کریں</span></h3>'+
      '<div class="note">Apna masla WhatsApp ya email par bhejein.</div>'+
      '<div class="btn-row" style="margin-top:8px"><a class="tool-btn" href="https://wa.me/923007379385?text='+msg+'">WhatsApp</a>'+
      '<a class="tool-btn" href="mailto:jilanappsofficial@gmail.com?subject='+encodeURIComponent('Rah-e-Noor v'+ver()+' masla')+'">Email</a></div>'+
      '<div class="note">jilanappsofficial@gmail.com</div>');
  }
  function about(){
    dlg('rnAbDlg','<h3>App se mutaliq • <span class="ur">ایپ سے متعلق</span></h3>'+
      '<div style="text-align:center"><img src="icon-192.png" alt="" style="width:64px;height:64px;border-radius:16px"><div style="font-weight:800;font-size:18px;margin-top:6px">Rah-e-Noor <span class="ur">راہِ نور</span></div>'+
      '<div class="note">Version '+ver()+'</div><div style="margin-top:6px">Dr Asif ne develop ki hai</div><div class="note">Jilan Apps Official</div></div>');
  }
  function share(){
    var t='Rah-e-Noor app download karein:\n'+PLAY;
    if(typeof shareText==='function')shareText('Rah-e-Noor',t);
  }
  var MENU=[
    {u:'تلاوت کی سیٹنگ',e:'Tilawat Settings',f:tilSettings},
    {u:'فونٹ سائز تبدیل کریں',e:'Font Size',f:tilSettings},
    {u:'ترجمہ کی سیٹنگ',e:'Tarjuma Settings',f:tilSettings},
    {u:'نوٹیفکیشن سیٹنگ',e:'Notification (Azan) Settings',f:function(){var b=$('azanBellBtn');if(b)b.click();}},
    {u:'تھیم تبدیل کریں',e:'Change Theme',f:function(){openDlg('themeDlg');}},
    {u:'ایپ شیئر کریں',e:'Share App',f:share},
    {u:'ایپ کو ریٹ کریں',e:'Rate App',f:openStore},
    {u:'اپڈیٹ کریں',e:'Update (Play Store)',f:openStore},
    {u:'مسئلہ رپورٹ کریں',e:'Report a Problem',f:report},
    {u:'ایپ سے متعلق',e:'About',f:about}
  ];
  function buildMenu(){
    var bar=document.querySelector('#rnHeader .appbar'); if(!bar||$('rnMenuBtn'))return;
    var b=document.createElement('button'); b.className='ibtn'; b.id='rnMenuBtn'; b.setAttribute('aria-label','Menu');
    b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
    bar.insertBefore(b,bar.firstChild);
    var ov=document.createElement('div'); ov.id='rnDrawer';
    ov.innerHTML='<div class="rd-panel"><div class="rd-top"><img src="icon-192.png" alt=""><div><b>Rah-e-Noor</b><div class="ur">راہِ نور</div></div></div>'+
      MENU.map(function(m,i){return '<button class="rd-it" data-mi="'+i+'"><span class="ur">'+m.u+'</span><small>'+m.e+'</small></button>';}).join('')+
      '<div class="rd-ver">Rah-e-Noor v'+ver()+' • Jilan Apps Official</div></div>';
    document.body.appendChild(ov);
    function close(){ov.classList.remove('open');}
    b.onclick=function(){ov.classList.add('open');};
    ov.onclick=function(e){if(e.target===ov)close();};
    ov.querySelectorAll('[data-mi]').forEach(function(x){x.onclick=function(){close();MENU[+x.dataset.mi].f();};});
  }

  /* ---------- Asr madhab switch (reuses existing 'school' setting + asrSel) ---------- */
  function syncMadhab(){var sc=store.get('school','1');document.querySelectorAll('.madhab-seg button').forEach(function(b){b.classList.toggle('on',b.dataset.sc===sc);});var a=$('asrSel');if(a)a.value=sc;}
  function setMadhab(sc){store.set('school',sc);syncMadhab();try{loadPrayers();}catch(e){}if(typeof toast==='function')toast(sc==='1'?'Asr: Hanafi':"Asr: Shafi'i / Maliki / Hanbali");}
  function madhabInit(){
    document.querySelectorAll('.madhab-seg').forEach(function(g){g.onclick=function(e){var b=e.target.closest('button');if(b)setMadhab(b.dataset.sc);};});
    var a=$('asrSel');if(a)a.addEventListener('change',syncMadhab);
    var ch=$('chipAsr');if(ch){ch.style.cursor='pointer';ch.onclick=function(){var d=dlg('rnMadDlg','<h3>Asr ka waqt • <span class="ur">عصر کا وقت</span></h3><div class="seg madhab-seg"><button data-sc="1">Hanafi <span class="ur">حنفی</span></button><button data-sc="0">Shafi\'i / Maliki / Hanbali</button></div><div class="note">Hanafi: saya 2 misl • Shafi\'i/Maliki/Hanbali: saya 1 misl</div>');d.querySelector('.madhab-seg').onclick=function(e){var b=e.target.closest('button');if(b)setMadhab(b.dataset.sc);};syncMadhab();};}
    syncMadhab();
  }
  function init(){applyTr();buildMenu();render();madhabInit();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init); else init();
})();
