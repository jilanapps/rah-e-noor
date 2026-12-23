/* ================= Rah-e-Noor v3.0 — redesign logic (approved 2026-12-05) =================
   Loaded after the legacy inline script. Legacy globals are reused; legacy functions that
   need new behaviour are replaced via window.<name> (function declarations are global props). */
(function(){
'use strict';
var W=window, D=document;
var PLAY_URL='https://play.google.com/store/apps/details?id=com.jilanapps.rahenoor';
var TAIL='\n\nRah-e-Noor app free download karein 👇\n'+PLAY_URL;
var NATIVE=!!(W.Android&&typeof Android.scheduleAzan==='function');
function q(s,r){return (r||D).querySelector(s);}
function qa(s,r){return Array.prototype.slice.call((r||D).querySelectorAll(s));}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function pad(n){return (n<10?'0':'')+n;}
function hm12(d){var h=d.getHours(),m=d.getMinutes(),ap=h>=12?'PM':'AM';h=h%12;if(!h)h=12;return h+':'+pad(m)+'|'+ap;}
function hm12p(d){var h=d.getHours(),m=d.getMinutes(),ap=h>=12?'PM':'AM';h=h%12;if(!h)h=12;return pad(h)+':'+pad(m)+'|'+ap;}
function t12(d){var p=hm12(d).split('|');return p[0]+' '+p[1];}
function safe(f){try{return f();}catch(e){if(W.console)console.warn('[v3]',e);}}

var ICO={
 fajr:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 18a5 5 0 00-10 0M12 2v7M4.2 10.2l1.4 1.4M1 18h2M21 18h2M18.4 11.6l1.4-1.4M23 22H1M8 6l4-4 4 4"/></svg>',
 sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/></svg>',
 asr:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v2M5.6 5.6l1.4 1.4M3 12h2M17 7l1.4-1.4M19 12h2M8 12a4 4 0 018 0"/><path d="M4 17h16M7 21h10"/></svg>',
 mag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 18a5 5 0 00-10 0M12 9V2M4.2 10.2l1.4 1.4M1 18h2M21 18h2M18.4 11.6l1.4-1.4M23 22H1M16 5l-4 4-4-4"/></svg>',
 moon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/></svg>',
 star:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8 5.8 21.3l2.4-7.4L2 9.4h7.6z"/></svg>',
 clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
 spkOn:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 010 7M19 5a10 10 0 010 14"/></svg>',
 spkOff:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5L6 9H2v6h4l5 4zM23 9l-6 6M17 9l6 6"/></svg>',
 pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-6.2-7-11a7 7 0 1114 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 12l5 5L20 7"/></svg>',
 bell:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0"/></svg>'
};
var PNAME={Fajr:'Fajr',Dhuhr:'Zuhr',Asr:'Asr',Maghrib:'Maghrib',Isha:'Isha',Sunrise:'Sunrise'};
var PUR={Fajr:'فجر',Dhuhr:'ظہر',Asr:'عصر',Maghrib:'مغرب',Isha:'عشاء',Sunrise:'طلوعِ آفتاب'};
var PIC={Fajr:ICO.fajr,Dhuhr:ICO.sun,Asr:ICO.asr,Maghrib:ICO.mag,Isha:ICO.moon};

/* ---------------- sheets ---------------- */
function openSheet(id){var e=$(id);if(!e)return;e.classList.add('open');safe(function(){__pushBack();});}
function closeSheet(id){var e=$(id);if(e)e.classList.remove('open');}
W.rnOpenSheet=openSheet;
qa('.sheet-ov').forEach(function(ov){ov.addEventListener('click',function(e){if(e.target===ov)ov.classList.remove('open');});});
qa('[data-close]').forEach(function(b){b.addEventListener('click',function(){closeSheet(b.dataset.close);});});
W.addEventListener('popstate',function(e){
  var s=q('.sheet-ov.open');
  if(s){s.classList.remove('open');e.stopImmediatePropagation();}
},true);

/* ---------------- share: every share carries the Play Store link ---------------- */
function withTail(text){
  text=String(text||'').replace(/\n*via Rah-e-Noor\s*$/,'');
  if(text.indexOf(PLAY_URL)>=0)return text;
  return text+TAIL;
}
W.rnWithTail=withTail;
var _oldShareText=W.shareText;
W.shareText=function(title,text){return _oldShareText(title,withTail(text));};
function shareImage(dataUrl,text,fname){
  text=withTail(text);
  if(W.Android&&typeof Android.shareImage==='function'){try{Android.shareImage(dataUrl,text);return;}catch(e){}}
  fetch(dataUrl).then(function(r){return r.blob();}).then(function(blob){
    var file=new File([blob],fname||'rah-e-noor.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]}))return navigator.share({files:[file],text:text});
    throw 0;
  }).catch(function(){
    saveImage(dataUrl,fname);
    setTimeout(function(){_oldShareText('Rah-e-Noor',text);},900);
  });
}
function saveImage(dataUrl,fname){
  if(W.Android&&typeof Android.saveImage==='function'){try{Android.saveImage(dataUrl,fname);return;}catch(e){}}
  var a=D.createElement('a');a.href=dataUrl;a.download=fname||'rah-e-noor.png';D.body.appendChild(a);a.click();setTimeout(function(){a.remove();},2000);
}

/* ---------------- theme ---------------- */
var _oldSetTheme=W.setTheme;
function themeIcon(){var i=$('themeIco');if(i)i.innerHTML=D.body.classList.contains('dark')?ICO.sun:ICO.moon;}
W.setTheme=function(t){_oldSetTheme(t);themeIcon();
  var m=D.querySelectorAll('meta[name=theme-color]');for(var i=0;i<m.length;i++)m[i].setAttribute('content',t==='dark'?'#0d1714':'#f7f1e3');};
safe(function(){W.setTheme(store.get('theme','light'));});
$('themeNavBtn').onclick=function(){W.setTheme(D.body.classList.contains('dark')?'light':'dark');};
$('themePill').onclick=function(){openDlg('themeDlg');};

/* ---------------- Hijri: Pakistan sighting default (= Umm-al-Qura/aladhan −1) ± user adjust ---------------- */
var PK_BASE=-1;
var HN_EN=['','Muharram','Safar','Rabi-ul-Awwal','Rabi-ul-Aakhir','Jumada-ul-Ula','Jumada-ul-Ukhra','Rajab',"Sha'ban",'Ramadan','Shawwal','Zil-Qadah','Zil-Hajj'];
var HN_UR=['','محرم','صفر','ربیع الاول','ربیع الآخر','جمادی الاولیٰ','جمادی الآخرۃ','رجب','شعبان','رمضان','شوال','ذوالقعدہ','ذوالحجہ'];
var GM_UR=['جنوری','فروری','مارچ','اپریل','مئی','جون','جولائی','اگست','ستمبر','اکتوبر','نومبر','دسمبر'];
function hAdj(){var a=store.get('hijriAdjPk',0);return Math.max(-2,Math.min(2,+a||0));}
var _hfmt2=null;try{_hfmt2=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',year:'numeric'});}catch(e){}
function rawH(dt){
  var ps=_hfmt2.formatToParts(dt);
  function g(n){for(var i=0;i<ps.length;i++)if(ps[i].type===n)return parseInt(String(ps[i].value).replace(/[^0-9]/g,''),10)||0;return 0;}
  return{y:g('year'),m:g('month'),d:g('day')};
}
var HOFF=function(){return PK_BASE+hAdj();};
/* hijriParts is used by the calendar: shift it so the calendar follows Pakistan sighting */
if(_hfmt2){W.hijriParts=function(dt){var x=new Date(dt.getTime());x.setDate(x.getDate()+HOFF());return rawH(x);};}
function todayH(){
  if(_hfmt2)return W.hijriParts(new Date());
  if(apiHijri){var mi=HN_EN.indexOf(apiHijri.month);return{y:+apiHijri.year,m:mi>0?mi:0,d:(+apiHijri.day)+HOFF()};}
  return null;
}
W.rnTodayH=todayH;
var UDIG='۰۱۲۳۴۵۶۷۸۹';function udig(x){return String(x).replace(/[0-9]/g,function(c){return UDIG[+c];});}
W.tick=function(){
  var now=new Date(),gd=$('gregDate');if(gd)gd.textContent=now.toLocaleDateString('en-GB',{weekday:'short',day:'2-digit',month:'short',year:'numeric'}).replace(/^(\w+) /,'$1, ');
  var hd=$('hijriDate');if(hd){var h=todayH();hd.textContent=h?udig(h.d)+' '+HN_UR[h.m]+' '+udig(h.y)+'ھ':'';hd.title=W.hijriText();}
  var gl=$('gmtLine');if(gl){var c=curLoc(),el=W._elevTxt,m='';
    if(el){var f=parseFloat(String(el).replace(/[^0-9.\-]/g,''));if(!isNaN(f))m=' · ↑ '+Math.round(/feet|ft/i.test(el)?f*0.3048:f)+' m';}
    gl.textContent=c?(c.lat.toFixed(3)+'° N · '+c.lon.toFixed(3)+'° E'+m):('GMT '+(-now.getTimezoneOffset()/60).toFixed(1)+m);}
};
W.hijriText=function(){var h=todayH();if(!h)return '';return h.d+' '+(HN_EN[h.m]||'')+' '+h.y+' AH';};
function hijriUr(){var h=todayH();if(!h)return '';return h.d+' '+(HN_UR[h.m]||'')+' '+h.y+'ھ';}
function renderAdj(){
  qa('#hijriAdjRow button,#hijriAdjRow2 button').forEach(function(b){b.classList.toggle('on',+b.dataset.adj===hAdj());});
}
qa('#hijriAdjRow button,#hijriAdjRow2 button').forEach(function(b){b.onclick=function(){
  store.set('hijriAdjPk',+b.dataset.adj);renderAdj();safe(tick);safe(function(){hcY=0;renderHCal();});renderUpcoming();renderSehri();
  toast('Hijri: '+W.hijriText());};});
W.renderHAdj=renderAdj;renderAdj();

/* ---------------- Hijri calendar + upcoming ---------------- */
var EVENTS_H=[[1,1,'Islamic New Year','اسلامی نیا سال'],[1,10,'Ashura (Yaum-e-Ashur)','یومِ عاشور'],[3,12,'Eid Milad-un-Nabi ﷺ','عید میلاد النبی ﷺ'],
 [7,27,'Shab-e-Meraj','شبِ معراج'],[8,15,'Shab-e-Barat','شبِ برات'],[9,1,'Ramadan begins','آغازِ رمضان'],[9,27,'Shab-e-Qadr (27th night)','شبِ قدر'],
 [10,1,'Eid-ul-Fitr','عید الفطر'],[12,9,'Yaum-e-Arafah','یومِ عرفہ'],[12,10,'Eid-ul-Adha','عید الاضحیٰ']];
W.renderHCal=function(){
  if(!_hfmt2){$('hcGrid').innerHTML='<div class="note">Calendar unavailable on this browser.</div>';return;}
  if(!hcY){var h0=todayH();hcY=h0.y;hcM=h0.m;}
  var first=gregOfHijri(hcY,hcM,1);
  var nm=hcM+1,ny=hcY;if(nm>12){nm=1;ny++;}
  var days=Math.max(29,Math.min(30,Math.round((gregOfHijri(ny,nm,1)-first)/864e5)));
  var th=todayH();
  $('hcTitle').innerHTML=HN_EN[hcM]+' '+hcY+' <span class="ur" style="font-size:13px;color:var(--gold)">'+HN_UR[hcM]+'</span>';
  var h=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(function(d){return '<div class="hdw">'+d+'</div>';}).join('');
  for(var i=0;i<first.getDay();i++)h+='<div class="hd hsp" style="visibility:hidden"></div>';
  for(var d=1;d<=days;d++){
    var g=new Date(first.getTime());g.setDate(g.getDate()+d-1);
    var isT=th&&th.y===hcY&&th.m===hcM&&th.d===d;
    var ev=(d>=13&&d<=15)||EVENTS_H.some(function(e){return e[0]===hcM&&e[1]===d;});
    var mon=(g.getDate()===1||d===1)?' '+g.toLocaleString('en',{month:'short'}):'';
    h+='<div class="hd'+(isT?' today':'')+(g.getDay()===5?' fri':'')+(ev?' ev':'')+'">'+d+'<small>'+g.getDate()+mon+'</small></div>';
  }
  $('hcGrid').innerHTML=h;
};
function renderUpcoming(){
  var box=$('hcUpcoming');if(!box||!_hfmt2)return;
  var th=todayH(),list=[];
  [th.y,th.y+1].forEach(function(y){EVENTS_H.forEach(function(e){
    var g=gregOfHijri(y,e[0],e[1]);var now=new Date();now.setHours(0,0,0,0);
    if(g>=now)list.push({g:g,e:e,y:y});});});
  /* Ayyam-e-Beez of the current / next month */
  var bm=th.d<=15?th.m:th.m+1,by=th.y;if(bm>12){bm=1;by++;}
  var bg=gregOfHijri(by,bm,13),n0=new Date();n0.setHours(0,0,0,0);
  if(bg>=n0)list.push({g:bg,e:[bm,13,'Ayyam-e-Beez roze (13–15)','ایامِ بیض'],y:by});
  list.sort(function(a,b){return a.g-b.g;});
  box.innerHTML=list.slice(0,6).map(function(x){
    var dd=Math.round((x.g-n0)/864e5);
    return '<div class="up-i"><div class="dd">'+x.g.getDate()+'<small>'+x.g.toLocaleString('en',{month:'short'})+'</small></div><div><b>'+esc(x.e[2])+'</b><div class="s">'+x.e[1]+' '+HN_EN[x.e[0]]+' '+x.y+' · '+(dd===0?'today':dd===1?'tomorrow':'in '+dd+' days')+'</div></div><span class="ur">'+x.e[3]+'</span></div>';
  }).join('')||'<div class="note">—</div>';
}
$('hcPrev').onclick=function(){hcM--;if(hcM<1){hcM=12;hcY--;}W.renderHCal();};
$('hcNext').onclick=function(){hcM++;if(hcM>12){hcM=1;hcY++;}W.renderHCal();};

/* ---------------- navigation ---------------- */
$('calNavBtn').onclick=function(){goPage('pg-cal');hcY=0;safe(W.renderHCal);safe(renderUpcoming);};
$('silentNavBtn').onclick=function(){renderSilent();openSheet('silentSheet');};
$('azanBellBtn').onclick=function(){renderAzanSheet();openSheet('azanSheet');};
$('locOpenBtn').onclick=function(){renderSaved();openSheet('locSheet');};
$('gpsBtn').onclick=function(){closeDlg('infoDlg');renderSaved();openSheet('locSheet');};
$('chgLocBtn').onclick=function(){closeDlg('infoDlg');renderSaved();openSheet('locSheet');setTimeout(function(){$('locSearch').focus();},250);};
$('citySel').onchange=function(e){var c=e.target.value,ll=CITY_LL[c];if(ll)setLocation({lat:ll[0],lon:ll[1],name:c},'city');};
qa('[data-go="saved"]').forEach(function(el){el.onclick=openSaved;});

/* ---------------- location (OSM Nominatim) ---------------- */
var NOM='https://nominatim.openstreetmap.org/';
var _nomLast=0,_nomQ=Promise.resolve();
function nomFetch(url){ /* max 1 request/second (Nominatim policy) */
  _nomQ=_nomQ.then(function(){
    var wait=Math.max(0,1100-(Date.now()-_nomLast));
    return new Promise(function(r){setTimeout(r,wait);});
  }).then(function(){_nomLast=Date.now();
    return fetch(url,{headers:{'Accept':'application/json'}}).then(function(r){if(!r.ok)throw new Error('http '+r.status);return r.json();});});
  var p=_nomQ;_nomQ=_nomQ.catch(function(){});return p;
}
function distName(a){var c=(a&&(a.county||a.state_district||a.city_district))||'';return c.replace(/\s*(District|Division|Tehsil)$/i,'').trim();}
function placeOf(a){return a&&(a.village||a.hamlet||a.town||a.city||a.suburb||a.neighbourhood||a.quarter||a.municipality)||'';}
function nameFrom(place,a){
  var dist=distName(a);
  if(!place)place=(a&&a.subdistrict||'').replace(/\s*(Saddar\s*)?Tehsil$/i,'').trim()||dist;
  if(!place)return '';
  return (dist&&dist.toLowerCase()!==place.toLowerCase())?place+', '+dist:place;
}
function reverseName(lat,lon){
  var key=(+lat).toFixed(4)+','+(+lon).toFixed(4),cache=store.get('geoCache',{});
  if(cache[key])return Promise.resolve(cache[key]);
  var zooms=[18,14,10],i=0,firstAddr=null;
  function step(){
    if(i>=zooms.length)return Promise.resolve(firstAddr?nameFrom('',firstAddr):'');
    var z=zooms[i++];
    return nomFetch(NOM+'reverse?format=jsonv2&addressdetails=1&accept-language=en&zoom='+z+'&lat='+lat+'&lon='+lon)
      .then(function(j){var a=j&&j.address;if(a&&!firstAddr)firstAddr=a;var p=placeOf(a);if(p)return nameFrom(p,a);return step();});
  }
  return step().then(function(n){if(n){var c=store.get('geoCache',{});var ks=Object.keys(c);if(ks.length>60)delete c[ks[0]];c[key]=n;store.set('geoCache',c);}return n;});
}
W.rnReverseName=reverseName;
function coordTxt(lat,lon){return (+lat).toFixed(4)+'°N, '+(+lon).toFixed(4)+'°E';}
function curLoc(){return store.get('rnLoc',null);}
function setLocation(loc,src,noName){
  loc={lat:+(+loc.lat).toFixed(6),lon:+(+loc.lon).toFixed(6),name:loc.name||'',src:src||'gps'};
  if(!loc.name)loc.name=coordTxt(loc.lat,loc.lon);
  store.set('rnLoc',loc);
  store.set('coords',{lat:loc.lat,lon:loc.lon,city:loc.name});store.set('locMode','gps');
  addSaved(loc);
  closeSheet('locSheet');
  safe(function(){setQibla(loc.lat,loc.lon,loc.name);});
  loadPrayers();
  if(!noName&&(src==='gps'||src==='pin')&&loc.name.indexOf('°')>0){
    reverseName(loc.lat,loc.lon).then(function(n){if(!n)return;var c=curLoc();if(c&&c.lat===loc.lat&&c.lon===loc.lon){c.name=n;store.set('rnLoc',c);
      store.set('coords',{lat:c.lat,lon:c.lon,city:n});renameSaved(c);showCity();renderSaved();}}).catch(function(){});
  }
}
W.rnSetLocation=setLocation;
function showCity(){var c=curLoc(),cl=$('cityLine');if(cl&&c)cl.textContent=c.name;}
function savedList(){return store.get('locSaved',[]);}
function addSaved(loc){var l=savedList().filter(function(x){return Math.abs(x.lat-loc.lat)>1e-4||Math.abs(x.lon-loc.lon)>1e-4;});
  l.unshift({lat:loc.lat,lon:loc.lon,name:loc.name});store.set('locSaved',l.slice(0,8));}
function renameSaved(loc){var l=savedList();l.forEach(function(x){if(Math.abs(x.lat-loc.lat)<1e-4&&Math.abs(x.lon-loc.lon)<1e-4)x.name=loc.name;});store.set('locSaved',l);}
function renderSaved(){
  var l=savedList(),c=curLoc(),box=$('locSaved');if(!box)return;
  box.innerHTML=l.length?l.map(function(x,i){var cur=c&&Math.abs(c.lat-x.lat)<1e-4&&Math.abs(c.lon-x.lon)<1e-4;
    return '<div class="res-i'+(cur?' cur':'')+'" data-si="'+i+'"><span class="pin">'+ICO.pin+'</span><div style="flex:1;min-width:0"><b>'+esc(x.name)+'</b><div>'+coordTxt(x.lat,x.lon)+(cur?' · current':'')+'</div></div><button class="x" data-sx="'+i+'" aria-label="Remove">×</button></div>';}).join('')
    :'<div class="note" style="margin:4px 2px 8px">No saved locations yet.</div>';
  qa('[data-si]',box).forEach(function(el){el.onclick=function(e){if(e.target.closest('[data-sx]'))return;var x=savedList()[+el.dataset.si];if(x)setLocation(x,'saved');};});
  qa('[data-sx]',box).forEach(function(b){b.onclick=function(){var l2=savedList();l2.splice(+b.dataset.sx,1);store.set('locSaved',l2);renderSaved();};});
}
function gpsLocate(silent){
  if(!navigator.geolocation){if(!silent)toast('GPS is browser par supported nahi — gaon/shehar search karein');return;}
  var btn=$('locGpsBtn');if(btn&&!silent){btn.disabled=true;btn.dataset.t=btn.innerHTML;btn.innerHTML='Locating… <span class="ur">تلاش</span>';}
  function done(){if(btn&&btn.dataset.t){btn.innerHTML=btn.dataset.t;btn.disabled=false;delete btn.dataset.t;}}
  navigator.geolocation.getCurrentPosition(function(p){
    done();var lat=p.coords.latitude,lon=p.coords.longitude;
    var cl=$('cityLine');if(cl)cl.textContent='Finding village…';
    reverseName(lat,lon).then(function(n){setLocation({lat:lat,lon:lon,name:n},'gps',true);},function(){setLocation({lat:lat,lon:lon,name:''},'gps');});
  },function(err){
    done();if(silent){if(!curLoc())loadPrayers();return;}
    toast(err.code===1?'Location ki ijazat nahi mili — search ya pin istemal karein':'GPS nahi mila — Location ON karein ya search karein',4200);
  },{timeout:20000,maximumAge:300000,enableHighAccuracy:true});
}
$('locGpsBtn').onclick=function(){gpsLocate(false);};
var _st=null;
$('locSearch').oninput=function(e){
  var v=e.target.value.trim();clearTimeout(_st);var box=$('locResults');
  if(v.length<3){box.innerHTML='';return;}
  box.innerHTML='<div class="note" style="margin:6px 2px">Searching…</div>';
  _st=setTimeout(function(){
    nomFetch(NOM+'search?format=jsonv2&addressdetails=1&accept-language=en&countrycodes=pk&limit=8&q='+encodeURIComponent(v)).then(function(rs){
      if(!rs||!rs.length){box.innerHTML='<div class="note" style="margin:6px 2px">Kuch nahi mila — spelling badal kar ya "Pin / lat-lng" se try karein.</div>';return;}
      box.innerHTML=rs.map(function(r,i){var a=r.address||{},nm=nameFrom(placeOf(a)||r.name,a)||r.name;
        return '<div class="res-i" data-ri="'+i+'"><span class="pin">'+ICO.pin+'</span><div style="flex:1;min-width:0"><b>'+esc(nm)+'</b><div>'+esc(r.display_name)+'</div></div></div>';}).join('');
      qa('[data-ri]',box).forEach(function(el){el.onclick=function(){var r=rs[+el.dataset.ri],a=r.address||{};
        setLocation({lat:r.lat,lon:r.lon,name:nameFrom(placeOf(a)||r.name,a)||r.name},'search');$('locSearch').value='';box.innerHTML='';};});
    }).catch(function(){box.innerHTML='<div class="note" style="margin:6px 2px">Internet darkar hai search ke liye.</div>';});
  },700);
};
$('locManualRow').onclick=function(){var m=$('locManual');m.style.display=m.style.display==='none'?'flex':'none';
  var c=curLoc();if(c){$('locLat').value=c.lat;$('locLon').value=c.lon;}};
$('locManualGo').onclick=function(){var la=parseFloat($('locLat').value),lo=parseFloat($('locLon').value);
  if(!(la>=-90&&la<=90&&lo>=-180&&lo<=180)){toast('Sahi latitude / longitude likhein');return;}
  setLocation({lat:la,lon:lo,name:''},'pin');};

/* loadPrayers wrapper: keep display name (village, district) instead of "…, Pakistan" */
var _oldLoad=W.loadPrayers;
W.loadPrayers=function(){return Promise.resolve(_oldLoad()).then(function(){applyAdj(PT);showCity();afterTimes();});};


/* ---------------- prayer time edit (user adjustment, minutes +/-) ---------------- */
function ptAdj(){var a=store.get('ptAdj',{})||{};var o={};PRAY5.forEach(function(k){var v=parseInt(a[k],10)||0;o[k]=Math.max(-120,Math.min(120,v));});return o;}
function adjMin(k){return ptAdj()[k]||0;}
function shiftHM(hm,mins){var p=String(hm).split(':');var t=((+p[0])*60+(+p[1])+mins)%1440;if(t<0)t+=1440;return pad(Math.floor(t/60))+':'+pad(t%60);}
function applyAdj(raw){
  if(!raw)return;
  W._ptRaw={};Object.keys(raw).forEach(function(k){W._ptRaw[k]=raw[k];});
  var a=ptAdj(),o={};
  Object.keys(raw).forEach(function(k){o[k]=(PRAY5.indexOf(k)>=0&&a[k])?shiftHM(raw[k],a[k]):raw[k];});
  PT=o;
}
W.rnPtAdj=ptAdj;W.rnApplyAdj=applyAdj;
function setAdj(k,v){
  var a=ptAdj();a[k]=Math.max(-120,Math.min(120,v));store.set('ptAdj',a);
  applyAdj(W._ptRaw||PT);
  W.renderPrayerRows();safe(W.updateRing);schedule();renderEditRows();
  var ash=$('azanSheet');if(ash&&ash.classList.contains('open'))renderAzanSheet();
}
function adjLabel(v){return v===0?'0':(v>0?'+'+v:''+v);}
function renderEditRows(){
  var box=$('ptEditRows');if(!box)return;var a=ptAdj();
  box.innerHTML=PRAY5.map(function(k){
    return '<div class="pte-row"><div class="pte-nm"><b>'+PNAME[k]+'</b> <span class="ur">'+PUR[k]+'</span><div class="pte-tm">'+t12(toDate(PT[k]))+(a[k]?' <span class="pte-badge">'+adjLabel(a[k])+' min</span>':'')+'</div></div>'+
    '<div class="pte-btns"><button data-adj="'+k+'" data-d="-5">-5</button><button data-adj="'+k+'" data-d="-1">-1</button><span class="pte-val">'+adjLabel(a[k])+'</span><button data-adj="'+k+'" data-d="1">+1</button><button data-adj="'+k+'" data-d="5">+5</button></div></div>';
  }).join('');
  qa('[data-adj]',box).forEach(function(b){b.onclick=function(){var k=b.dataset.adj;setAdj(k,adjMin(k)+(+b.dataset.d));};});
}
function buildEditSheet(){
  if($('ptEditSheet'))return;
  var st=D.createElement('style');
  st.textContent='.pte-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 2px;border-bottom:1px solid rgba(128,128,128,.18)}'+
  '.pte-nm b{font-size:16px}.pte-tm{font-size:13px;color:var(--muted);margin-top:2px}'+
  '.pte-badge{background:var(--gold,#c99a3a);color:#1a1405;border-radius:20px;padding:1px 8px;font-weight:700;font-size:11px}'+
  '.pte-btns{display:flex;align-items:center;gap:5px}.pte-btns button{min-width:40px;height:38px;border-radius:10px;border:1px solid rgba(128,128,128,.35);background:transparent;color:inherit;font-weight:700;font-size:14px;cursor:pointer}'+
  '.pte-val{min-width:38px;text-align:center;font-weight:800}'+
  '.ptedit-btn{border:1px solid rgba(128,128,128,.35);background:transparent;color:inherit;border-radius:20px;padding:4px 10px;font-size:12px;font-weight:700;cursor:pointer;margin-left:6px}';
  D.head.appendChild(st);
  var ov=D.createElement('div');ov.className='sheet-ov';ov.id='ptEditSheet';
  ov.innerHTML='<div class="sheet" role="dialog" aria-label="Edit prayer times"><div class="grab"></div>'+
  '<div class="row" style="justify-content:space-between"><div><b style="font-size:19px">Edit Prayer Times</b><div class="ur" style="font-size:14px;color:var(--muted);line-height:1.6">اوقاتِ نماز اپنی سہولت کے لیے آگے پیچھے کریں</div></div>'+
  '<button class="ibtn" data-close="ptEditSheet" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'+
  '<div class="note" style="margin:8px 0">Har namaz ka waqt minutes me aage (+) ya peeche (-) karein. Azan bhi isi edited waqt par aayegi. Ye setting sirf aap ke phone me save hoti hai.</div>'+
  '<div id="ptEditRows"></div>'+
  '<div class="row" style="gap:8px;margin-top:14px"><button class="btn" id="ptEditReset" style="flex:1">Reset — asal auqat</button><button class="btn p" data-close="ptEditSheet" style="flex:1">Done</button></div></div>';
  D.body.appendChild(ov);
  ov.addEventListener('click',function(e){if(e.target===ov)ov.classList.remove('open');});
  qa('[data-close]',ov).forEach(function(b){b.addEventListener('click',function(){ov.classList.remove('open');});});
  $('ptEditReset').onclick=function(){store.set('ptAdj',{});applyAdj(W._ptRaw||PT);W.renderPrayerRows();safe(W.updateRing);schedule();renderEditRows();toast('Prayer times reset — asal auqat wapas');};
  /* Edit button in prayer card header, next to Share */
  var share=$('ptShareBtn');
  if(share&&!$('ptEditBtn')){var eb=D.createElement('button');eb.className='btn sm';eb.id='ptEditBtn';eb.innerHTML='✎ Edit times';
    eb.onclick=function(){renderEditRows();openSheet('ptEditSheet');};
    share.parentNode.insertBefore(eb,share);}
}
safe(buildEditSheet);

/* ---------------- prayer rows, ring, chips ---------------- */
function aPrefs(){return azanPrefs();}
function pState(){return prayerState();}
W.renderPrayerRows=function(){
  var s=pState(),ap=aPrefs(),now=new Date(),school=store.get('school','1');
  var rows=PRAY5.map(function(k){
    var d=toDate(PT[k]),p=hm12(d).split('|'),on=ap[k]!==false,isNext=k===s.next,done=!isNext&&d<now;
    var sub={Fajr:'Sunrise '+t12(toDate(PT.Sunrise)),Dhuhr:'Dhuhr',Asr:(school==='1'?'Hanafi':"Shafi'i"),Maghrib:'Sunset',Isha:'Hanafi'}[k];
    if(isNext){var ms=d-now;if(ms<0)ms+=864e5;sub+=' · in '+Math.floor(ms/36e5)+'h '+pad(Math.floor(ms%36e5/6e4))+'m';}
    var av=adjMin(k);if(av)sub=(sub?sub+' · ':'')+adjLabel(av)+' min';
    return '<div class="pt'+(isNext?' next':'')+(done?' done':'')+'"><span class="ic">'+PIC[k]+'</span>'+
      '<div class="nm">'+PNAME[k]+(sub?'<small>'+sub+'</small>':'')+'</div><span class="urn">'+PUR[k]+'</span>'+
      '<span class="tm">'+p[0]+'<small>'+p[1]+'</small></span>'+
      '<button class="spk" data-ptedit="'+k+'" aria-label="Edit '+PNAME[k]+' time" title="Edit time">✎</button>'+
      '<button class="spk'+(on?'':' off')+'" data-azan="'+k+'" aria-label="Azan '+(on?'on':'off')+'" title="Azan on/off">'+(on?ICO.spkOn:ICO.spkOff)+'</button></div>';
  }).join('');
  var pr=$('ptimeRows');if(pr){pr.innerHTML=rows;
    qa('[data-azan]',pr).forEach(function(b){b.onclick=function(){var k=b.dataset.azan,p=aPrefs();p[k]=!(p[k]!==false);store.set('azan',p);
      W.renderPrayerRows();schedule();updChips();toast((p[k]?'🔈 Azan ON — ':'🔇 Azan OFF — ')+PNAME[k]);
      if(p[k])permNudge();};});
    qa('[data-ptedit]',pr).forEach(function(b){b.onclick=function(){renderEditRows();openSheet('ptEditSheet');};});}
  var or=$('otherRows');if(or)or.innerHTML=otherRows();
  var se=$('sehriTime'),it=$('iftarTime');if(se)se.textContent=t12(toDate(PT.Fajr));if(it)it.textContent=t12(toDate(PT.Maghrib));
  renderSehri();
};
function extraTimes(){
  var f=toDate(PT.Fajr),sr=toDate(PT.Sunrise),dh=toDate(PT.Dhuhr),mg=toDate(PT.Maghrib);
  var f2=new Date(f.getTime());f2.setDate(f2.getDate()+1);
  return{ishraq:new Date(sr.getTime()+20*6e4),chasht:new Date(sr.getTime()+(dh-sr)/4),zawal:new Date(dh.getTime()-10*6e4),
    dahwa:new Date(f.getTime()+(mg-f)/2),tahajjud:new Date(mg.getTime()+(f2-mg)*2/3),sehri:f,iftar:mg,sunrise:sr};
}
function otherRows(){
  var x=extraTimes();
  var rows=[[ICO.sun,'Sunrise','طلوعِ آفتاب',x.sunrise,''],[ICO.star,'Ishraq','اشراق',x.ishraq,'≈ Sunrise + 20 min'],
    [ICO.sun,'Chasht','چاشت',x.chasht,'approx'],[ICO.clock,'Dahwa-e-Kubra','ضحوۂ کبریٰ',x.dahwa,'Zawal starts — no namaz'],
    [ICO.clock,'Zawal','زوال',x.zawal,'≈ Zuhr − 10 min'],[ICO.moon,'Tahajjud','تہجد',x.tahajjud,'last third of night'],
    [ICO.fajr,'Sehri ends','سحری',x.sehri,''],[ICO.mag,'Iftar','افطار',x.iftar,'']];
  return rows.map(function(r){var p=hm12(r[3]).split('|');return '<div class="pt"><span class="ic">'+r[0]+'</span><div class="nm">'+r[1]+(r[4]?'<small>'+r[4]+'</small>':'')+'</div><span class="urn">'+r[2]+'</span><span class="tm">'+p[0]+'<small>'+p[1]+'</small></span></div>';}).join('');
}
function renderSehri(){
  var h=todayH(),card=$('sehriCard');if(!card)return;
  var show=h&&(h.m===9||(h.m===8&&h.d>=29));
  card.style.display=show?'block':'none';
  $('sehriHome').textContent=t12(toDate(PT.Fajr));$('iftarHome').textContent=t12(toDate(PT.Maghrib));
}
$('sehriShareBtn').onclick=function(){var c=curLoc();
  W.shareText('Sehri & Iftar','🌙 Sehri & Iftar • سحری و افطار\n'+(c?c.name+'\n':'')+new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})+' · '+W.hijriText()+'\n\nSehri ends: '+t12(toDate(PT.Fajr))+'\nIftar: '+t12(toDate(PT.Maghrib)));};
var CIRC=2*Math.PI*64;
W.updateRing=function(){
  try{
    var s=pState(),now=new Date(),nextD=s.nextD;
    var prevK=s.cur,prevD=toDate(PT[prevK]);if(prevD>now)prevD.setDate(prevD.getDate()-1);
    var frac=Math.min(1,Math.max(0,(now-prevD)/(nextD-prevD)));
    var pr=$('ringProg');if(pr)pr.setAttribute('stroke-dashoffset',(CIRC*(1-frac)).toFixed(1));
    var ms=Math.max(0,nextD-now),hh=Math.floor(ms/36e5),mm=Math.floor(ms%36e5/6e4),ss=Math.floor(ms%6e4/1e3);
    var rn=$('ringName');if(rn)rn.textContent=PNAME[s.next]+' in';
    var rt=$('ringTime');if(rt)rt.textContent=pad(hh)+':'+pad(mm)+':'+pad(ss);
    var ra=$('ringAt');if(ra)ra.textContent='at '+t12(nextD);
    var nn=$('nextName');if(nn&&nn.textContent!==PNAME[s.next]){nn.textContent=PNAME[s.next];$('nextUr').textContent=PUR[s.next]+(s.next==='Asr'?(store.get('school','1')==='1'?' · حنفی':' · شافعی/مالکی/حنبلی'):'');}
    var mk=now.getHours()+':'+now.getMinutes();
    if(W._v3min!==mk){W._v3min=mk;W.renderPrayerRows();webAzanCheck(now);}
  }catch(e){}
};
function updChips(){
  var sc=store.get('school','1'),m=store.get('method','1'),ap=aPrefs(),any=PRAY5.some(function(k){return ap[k]!==false;});
  $('chipAsr').textContent=sc==='1'?'Asr: Hanafi':"Asr: Shafi'i/Maliki/Hanbali";
  $('chipMethod').textContent=m==='3'?'MWL method':'Karachi method';
  var ca=$('chipAzan');ca.textContent=any?'Azan ON':'Azan OFF';ca.classList.toggle('off',!any);
}
W.renderPrayers=function(){W.renderPrayerRows();W.updateRing();updChips();};
$('pillFard').onclick=function(){$('pillFard').classList.add('on');$('pillOther').classList.remove('on');$('ptimeRows').style.display='';$('otherCard').style.display='none';};
$('pillOther').onclick=function(){$('pillOther').classList.add('on');$('pillFard').classList.remove('on');$('ptimeRows').style.display='none';$('otherCard').style.display='block';};

/* ---------------- azan: native scheduler (app closed) + web fallback ---------------- */
function offTimes(date,lat,lon,method,school){ /* calcOfflineTimes for an arbitrary date */
  if(method==='1'&&typeof rnDITimes==='function'){var ek='elev_'+(+lat).toFixed(2)+'_'+(+lon).toFixed(2);var o=rnDITimes(date,+lat,+lon,school,store.get(ek,0));return{Fajr:o.Fajr,Dhuhr:o.Dhuhr,Asr:o.Asr,Maghrib:o.Maghrib,Isha:o.Isha};}
  var D2R=Math.PI/180,R2D=180/Math.PI;function fixA(a){a%=360;return a<0?a+360:a;}function fixH(h){h%=24;return h<0?h+24:h;}
  var y=date.getFullYear(),m=date.getMonth()+1,day=date.getDate();if(m<=2){y-=1;m+=12;}
  var A=Math.floor(y/100),B=2-A+Math.floor(A/4),JD=Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+day+B-1524.5,Dd=JD-2451545.0;
  var g=fixA(357.529+0.98560028*Dd)*D2R,qq=fixA(280.459+0.98564736*Dd),L=fixA(qq+1.915*Math.sin(g)+0.020*Math.sin(2*g))*D2R,e=(23.439-0.00000036*Dd)*D2R;
  var RA=fixH(Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L))*R2D/15),decl=Math.asin(Math.sin(e)*Math.sin(L))*R2D,eqt=fixH(qq/15-RA);
  if(eqt>12)eqt-=24;
  var tz=-date.getTimezoneOffset()/60,noon=fixH(12+tz-lon/15-eqt),latR=lat*D2R,dR=decl*D2R;
  function angT(ang,mo){var c=(-Math.sin(ang*D2R)-Math.sin(latR)*Math.sin(dR))/(Math.cos(latR)*Math.cos(dR));var H=Math.acos(Math.min(1,Math.max(-1,c)))*R2D/15;return fixH(noon+(mo?-H:H));}
  var f=(school==='1'?2:1)+Math.tan(Math.abs(latR-dR)),asrA=Math.atan(1/f)*R2D,cA=(Math.sin(asrA*D2R)-Math.sin(latR)*Math.sin(dR))/(Math.cos(latR)*Math.cos(dR));
  return{Fajr:angT(18,true),Dhuhr:noon,Asr:fixH(noon+Math.acos(Math.min(1,Math.max(-1,cA)))*R2D/15),Maghrib:angT(0.833,false),Isha:angT(method==='3'?17:18,false)};
}
function eventsFor(nDays){
  var c=curLoc()||(function(){var ll=CITY_LL[store.get('city','Lahore')]||[31.5497,74.3436];return{lat:ll[0],lon:ll[1]};})();
  var method=store.get('method','1'),school=store.get('school','1'),ap=aPrefs(),sil=store.get('silentAtPrayer',false),dur=+store.get('silentDur',35)||35;
  var today=new Date();today.setHours(12,0,0,0);
  var base=offTimes(today,c.lat,c.lon,method,school),delta={};
  var rawPT=W._ptRaw||PT;
  PRAY5.forEach(function(k){var t=toDate(rawPT[k]);delta[k]=(t.getHours()+t.getMinutes()/60)-base[k];if(Math.abs(delta[k])>0.5)delta[k]=0;});
  var ev=[],now=Date.now();
  for(var i=0;i<nDays;i++){
    var day=new Date(today.getTime());day.setDate(day.getDate()+i);
    var ot=i===0?null:offTimes(day,c.lat,c.lon,method,school);
    PRAY5.forEach(function(k){
      var t;if(i===0)t=toDate(PT[k]).getTime();
      else{var h=ot[k]+delta[k],dd=new Date(day.getTime());dd.setHours(0,0,0,0);t=dd.getTime()+Math.round(h*60)*6e4+adjMin(k)*6e4;}
      if(t<=now-60000)return;
      var az=ap[k]!==false;
      if(az)ev.push({t:t,k:'azan',p:k});
      if(sil){var on=t+(az?5*6e4:0);ev.push({t:on,k:'silent_on',p:k,d:dur});ev.push({t:on+dur*6e4,k:'silent_off',p:k});}
    });
  }
  return ev;
}
function schedule(){
  if(!NATIVE||!ptOK)return;
  safe(function(){Android.scheduleAzan(JSON.stringify(eventsFor(3)));});
  renderAzanWarn();
}
W.rnSchedule=schedule;W.rnEventsFor=eventsFor;
function status(){if(!NATIVE)return null;try{return JSON.parse(Android.azanStatus());}catch(e){return null;}}
function permRows(st,box,incDnd){
  if(!box)return;var h='';
  if(!NATIVE){box.innerHTML='<div class="permrow"><span>Website par azan sirf tab bajegi jab page khula ho. <b>Android app</b> me app band ho tab bhi azan waqt par aati hai.</span></div>';return;}
  if(st&&st.notif===false)h+='<div class="permrow"><span><b>Notifications OFF</b> — azan ke liye zaroori</span><button class="btn sm p" data-perm="notif">Allow</button></div>';
  if(st&&st.exact===false)h+='<div class="permrow"><span><b>Alarms &amp; reminders</b> OFF — waqt par azan ke liye ON karein</span><button class="btn sm p" data-perm="exact">Allow</button></div>';
  if(incDnd&&st&&st.dnd===false)h+='<div class="permrow"><span><b>Do Not Disturb access</b> — phone silent karne ke liye</span><button class="btn sm p" data-perm="dnd">Allow</button></div>';
  box.innerHTML=h;
  qa('[data-perm]',box).forEach(function(b){b.onclick=function(){safe(function(){Android.openAzanSettings(b.dataset.perm);});};});
}
function renderAzanWarn(){
  var w=$('azanWarn');if(!w)return;var st=status(),ap=aPrefs(),any=PRAY5.some(function(k){return ap[k]!==false;});
  if(!NATIVE||!st||!any||(st.notif!==false&&st.exact!==false)){w.style.display='none';return;}
  w.style.display='block';
  w.innerHTML='<b>Azan setup adhoora hai</b> — '+(st.notif===false?'Notifications':'Alarms &amp; reminders')+' ki ijazat dein, warna app band hone par azan nahi aayegi. <span class="ur">اذان کے لیے اجازت دیں</span><br><button class="btn sm p" id="azanFixBtn">Fix now</button>';
  $('azanFixBtn').onclick=function(){renderAzanSheet();openSheet('azanSheet');};
}
function permNudge(){var st=status();if(st&&(st.notif===false||st.exact===false)){renderAzanSheet();openSheet('azanSheet');}}
function renderAzanSheet(){
  var ap=aPrefs(),box=$('azanToggles');
  box.innerHTML=PRAY5.map(function(k){var on=ap[k]!==false;
    return '<div class="opt"><span class="ic">'+PIC[k]+'</span><div class="b"><b>'+PNAME[k]+' <span class="ur" style="font-weight:400;color:var(--muted)">'+PUR[k]+'</span></b><div>'+t12(toDate(PT[k]))+(k==='Fajr'?' · same azan (Fajr azan file aane par alag)':'')+'</div></div><button class="tg'+(on?' on':'')+'" data-az="'+k+'" aria-label="'+k+' azan"></button></div>';}).join('');
  qa('[data-az]',box).forEach(function(b){b.onclick=function(){var k=b.dataset.az,p=aPrefs();p[k]=!(p[k]!==false);store.set('azan',p);b.classList.toggle('on',p[k]);
    W.renderPrayerRows();schedule();updChips();};});
  var st=status();permRows(st,$('azanPerm'),false);
  var n=$('azanNote');
  if(NATIVE&&st&&st.next){n.innerHTML='Next azan: <b>'+t12(new Date(st.next))+'</b> · same azan for all 5 prayers. App band ho tab bhi waqt par azan aayegi. <span class="ur">ایپ بند ہو تب بھی اذان</span>';}
}
var webAudio=null;
$('azanTestBtn').onclick=function(){
  if(NATIVE&&Android.testAzan){safe(function(){Android.testAzan('Asr');});toast('▶ Azan test — notification se awaz aayegi');return;}
  try{if(!webAudio)webAudio=new Audio('audio/azan.mp3');webAudio.currentTime=0;webAudio.play().catch(function(){toast('Audio play nahi hui');});}catch(e){}
};
$('azanStopBtn').onclick=function(){if(NATIVE&&Android.stopAzan)safe(function(){Android.stopAzan();});if(webAudio){webAudio.pause();}};
function webAzanCheck(now){ /* website / app-open fallback only (native handles the Android app) */
  if(NATIVE)return;var ap=aPrefs();
  PRAY5.forEach(function(k){if(ap[k]===false)return;var d=toDate(PT[k]);
    if(d.getHours()===now.getHours()&&d.getMinutes()===now.getMinutes()){var key='azan_'+k+'_'+now.toDateString();
      if(!store.get(key,false)){store.set(key,true);toast('🕌 <b>'+PNAME[k]+'</b> ka waqt ho gaya • <span class="ur">'+PUR[k]+'</span>',8000);
        try{if(!webAudio)webAudio=new Audio('audio/azan.mp3');webAudio.currentTime=0;webAudio.play().catch(function(){});}catch(e){}}}});
}
/* old JS-timer silent mode is replaced by the native scheduler in the app */
var _oldEvalSilent=W.evalSilent;
W.evalSilent=function(){if(NATIVE)return;try{_oldEvalSilent();}catch(e){}};

/* ---------------- silent sheet ---------------- */
function renderSilent(){
  var on=!!store.get('silentAtPrayer',false),dur=+store.get('silentDur',35)||35;
  $('silentTg').classList.toggle('on',on);
  qa('#silentDurs span').forEach(function(s){s.classList.toggle('on',+s.dataset.d===dur);});
  $('silentRestoreTxt').textContent=NATIVE?'Sound comes back after '+dur+' min — even if the app is closed':'Android app me kaam karta hai (website par nahi)';
  permRows(status(),$('silentPerm'),true);
  var sp=$('silentPerm');if(NATIVE){var st=status();if(st&&st.dnd!==false&&sp&&!sp.innerHTML)sp.innerHTML='';}
}
$('silentTg').onclick=function(){var v=!store.get('silentAtPrayer',false);store.set('silentAtPrayer',v);renderSilent();schedule();
  toast(v?'🔇 Namaz ke waqt silent ON':'🔇 Silent OFF');var st=status();if(v&&st&&st.dnd===false)toast('Do Not Disturb access dein — neeche "Allow" dabayein',4200);};
qa('#silentDurs span').forEach(function(s){s.onclick=function(){store.set('silentDur',+s.dataset.d);renderSilent();schedule();};});
$('silentNowBtn').onclick=function(){
  if(!NATIVE){toast('Silent sirf Android app me kaam karta hai');return;}
  var dur=+store.get('silentDur',35)||35;
  safe(function(){Android.silentNow(true);});
  var ev=eventsFor(3);ev.push({t:Date.now()+dur*6e4,k:'silent_off',p:'now'});
  safe(function(){Android.scheduleAzan(JSON.stringify(ev));});
  toast('🔇 Phone silent — '+dur+' min baad awaz wapas');closeSheet('silentSheet');
};
safe(function(){var t=$('silentToggle');if(t)t.onchange=function(e){store.set('silentAtPrayer',!!e.target.checked);schedule();};});

/* ---------------- daily image (auto, typed backgrounds) ---------------- */
function bgFor(item,idx){var L=(W.RN_DI_BG&&W.RN_DI_BG[item.t])||[];if(!L.length)return '';return L[(diDayIndex()+idx)%L.length];}
function renderHomeDI(){
  var idx=diGetIndex(),it=DI_POOL[idx],el=$('homeDI');if(!el||!it)return;
  var bg=bgFor(it,idx);el.style.backgroundImage=bg?'url('+bg+')':'';
  el.innerHTML='<div class="fr"></div><div class="tx"><span class="tag">'+DI_TYPE_LABEL[it.t]+'</span><div class="a">'+esc(it.ar)+'</div><div class="u">'+esc(it.ur)+'</div><div class="rf">— '+esc(it.ref)+' —</div><div class="br"><img src="'+(W.RN_ICON||'icon-192.png')+'" alt="">RAH-E-NOOR · راہِ نور</div></div>';
  $('diTypePill').textContent=it.t==='hadith'?'Hadees':it.t==='dua'?'Dua':'Ayat';
}
function loadImg(src){return new Promise(function(res){var i=new Image();i.onload=function(){res(i);};i.onerror=function(){res(null);};i.src=src;});}
function fontsReady(){
  if(!D.fonts||!D.fonts.load)return Promise.resolve();
  return Promise.all(['30px AmiriQ','30px Nast','bold 30px Naskh','30px Naskh'].map(function(f){return D.fonts.load(f,'ابج').catch(function(){});})).catch(function(){});
}
function wrapLines(ctx,text,maxW){var words=String(text).split(/\s+/),lines=[],cur='';
  words.forEach(function(w){var t=cur?cur+' '+w:w;if(ctx.measureText(t).width>maxW&&cur){lines.push(cur);cur=w;}else cur=t;});if(cur)lines.push(cur);return lines;}
function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function drawDI(cv,idx){
  var it=DI_POOL[idx];if(!cv||!it)return Promise.resolve();
  var Wd=1080,H=1350;cv.width=Wd;cv.height=H;var ctx=cv.getContext('2d');
  return Promise.all([fontsReady(),loadImg(bgFor(it,idx)),loadImg(W.RN_ICON||'icon-192.png')]).then(function(r){
    var bg=r[1],icon=r[2];
    ctx.fillStyle='#0a3a2c';ctx.fillRect(0,0,Wd,H);
    if(bg){var s=Math.max(Wd/bg.width,H/bg.height),w=bg.width*s,h=bg.height*s;ctx.drawImage(bg,(Wd-w)/2,0,w,h);}
    var g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.28,'rgba(0,0,0,0)');g.addColorStop(.52,'rgba(4,22,16,.55)');g.addColorStop(1,'rgba(4,22,16,.94)');
    ctx.fillStyle=g;ctx.fillRect(0,0,Wd,H);
    ctx.strokeStyle='rgba(232,198,111,.8)';ctx.lineWidth=4;roundRect(ctx,24,24,Wd-48,H-48,28);ctx.stroke();
    ctx.strokeStyle='rgba(232,198,111,.38)';ctx.lineWidth=2;roundRect(ctx,38,38,Wd-76,H-76,20);ctx.stroke();
    ctx.textAlign='center';ctx.direction='rtl';
    /* measure from the bottom up */
    ctx.font='64px AmiriQ, Naskh, serif';var arL=wrapLines(ctx,it.ar,Wd-180);
    ctx.font='40px Nast, Naskh, serif';var urL=wrapLines(ctx,it.ur,Wd-200);
    var y=H-90;
    ctx.direction='ltr';ctx.font='600 26px sans-serif';ctx.fillStyle='rgba(255,255,255,.82)';
    var brand='RAH-E-NOOR  ·  راہِ نور';var bw=ctx.measureText(brand).width;
    if(icon)ctx.drawImage(icon,Wd/2-bw/2-52,y-32,40,40);ctx.fillText(brand,Wd/2+22,y);
    y-=70;ctx.direction='rtl';ctx.font='32px Naskh, serif';ctx.fillStyle='#e8c66f';ctx.fillText('— '+it.ref+' —',Wd/2,y);
    y-=30;ctx.font='40px Nast, Naskh, serif';ctx.fillStyle='#f3e7c7';
    for(var i=urL.length-1;i>=0;i--){y-=78;ctx.fillText(urL[i],Wd/2,y+40);}
    y-=10;ctx.font='64px AmiriQ, Naskh, serif';ctx.fillStyle='#fff';ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=16;
    for(var j=arL.length-1;j>=0;j--){y-=108;ctx.fillText(arL[j],Wd/2,y+60);}
    ctx.shadowBlur=0;
    var tag=DI_TYPE_LABEL[it.t];ctx.font='34px Nast, Naskh, serif';var tw=ctx.measureText(tag).width+56;y-=40;
    ctx.fillStyle='rgba(232,198,111,.94)';roundRect(ctx,Wd/2-tw/2,y-46,tw,66,33);ctx.fill();ctx.fillStyle='#2a1d05';ctx.fillText(tag,Wd/2,y);
  });
}
W.diRender=function(idx){drawDI($('diCanvas'),idx).then(function(){var it=DI_POOL[idx],c=$('diCaption');if(c&&it)c.innerHTML=DI_TYPE_EN[it.t]+' · <span class="ur">'+esc(it.ref)+'</span>';});};
function diText(it){return '🖼️ Rah-e-Noor — '+DI_TYPE_LABEL[it.t]+'\n'+it.ar+'\n'+it.ur+'\n('+it.ref+')';}
W.diShare=function(){var idx=diGetIndex(),cv=$('diCanvas');drawDI(cv,idx).then(function(){shareImage(cv.toDataURL('image/png'),diText(DI_POOL[idx]),'rah-e-noor-daily-'+diTodayStr()+'.png');});};
W.diDownload=function(){var idx=diGetIndex(),cv=$('diCanvas');drawDI(cv,idx).then(function(){saveImage(cv.toDataURL('image/png'),'rah-e-noor-daily-'+diTodayStr()+'.png');toast('✅ Tasveer save ho gayi');});};
safe(function(){$('diShare').onclick=W.diShare;$('diDownload').onclick=W.diDownload;
  $('diNew').onclick=function(){diSetIndex(diGetIndex()+1+Math.floor(Math.random()*(DI_POOL.length-1)));W.diRender(diGetIndex());renderHomeDI();};});
var _oldInitDI=W.initDailyImage;
W.initDailyImage=function(){_oldInitDI();safe(function(){$('diShare').onclick=W.diShare;$('diDownload').onclick=W.diDownload;
  $('diNew').onclick=function(){diSetIndex(diGetIndex()+1+Math.floor(Math.random()*(DI_POOL.length-1)));W.diRender(diGetIndex());renderHomeDI();};});};
$('diHomeShare').onclick=W.diShare;$('diHomeSave').onclick=W.diDownload;
$('diHomeExpand').onclick=function(){goPage('pg-dailyimg');W.initDailyImage();};

/* ---------------- prayer-times share card (approved design) ---------------- */
function urDigitsDate(d){return pad(d.getDate())+' '+GM_UR[d.getMonth()]+' '+d.getFullYear()+'ء';}
function drawShareCard(){
  var cv=$('shareCanvas'),ctx=cv.getContext('2d'),Wd=1080,H=1920,c=curLoc(),x=extraTimes(),sc=store.get('school','1');
  return Promise.all([fontsReady(),loadImg(W.RN_ICON||'icon-192.png')]).then(function(r){
    var icon=r[1];
    ctx.fillStyle='#0d3b2e';ctx.fillRect(0,0,Wd,H);
    var g=ctx.createLinearGradient(0,60,0,1860);g.addColorStop(0,'#0f4a39');g.addColorStop(1,'#0b3127');
    roundRect(ctx,60,60,960,1800,40);ctx.fillStyle=g;ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#d4af37';ctx.stroke();
    ctx.textAlign='center';ctx.direction='rtl';
    ctx.font='bold 84px Naskh, serif';ctx.fillStyle='#f3d27a';var tw=ctx.measureText('راہِ نور').width;
    if(icon){ctx.save();roundRect(ctx,Wd/2+tw/2-130+150,135,120,120,28);ctx.clip();ctx.drawImage(icon,Wd/2+tw/2+20,135,120,120);ctx.restore();}
    ctx.fillText('راہِ نور',Wd/2-70,225);
    ctx.font='bold 44px Naskh, serif';ctx.fillStyle='#fff';
    ctx.fillText(urDigitsDate(new Date())+'  |  '+hijriUr(),Wd/2,340);
    ctx.font='bold 40px Naskh, sans-serif';ctx.fillStyle='#cfe8dc';ctx.direction=(c&&/[\u0600-\u06FF]/.test(c.name))?'rtl':'ltr';
    ctx.fillText(c?c.name+(c.name.indexOf('Pakistan')<0?', Pakistan':''):'Pakistan',Wd/2,410);ctx.direction='rtl';
    ctx.font='bold 46px Naskh, serif';ctx.fillStyle='#f3d27a';ctx.fillText('نماز کے اوقات',Wd/2,500);
    var cells=[['فجر',toDate(PT.Fajr)],['طلوعِ آفتاب',x.sunrise],['اشراق',x.ishraq],['ضحوۂ کبریٰ',x.dahwa],['ظہر',toDate(PT.Dhuhr)],['عصر ('+(sc==='1'?'حنفی':'شافعی')+')',toDate(PT.Asr)],['مغرب',toDate(PT.Maghrib)],['عشاء',toDate(PT.Isha)]];
    var cw=(960-100-26)/2,ch=200,x0=110,y0=545;
    cells.forEach(function(cl,i){var col=i%2,row=Math.floor(i/2);var cx=x0+(1-col)*(cw+26),cy=y0+row*(ch+26); /* rtl: first cell on the right */
      roundRect(ctx,cx,cy,cw,ch,28);ctx.fillStyle='rgba(255,255,255,.08)';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='rgba(212,175,55,.5)';ctx.stroke();
      ctx.direction='rtl';ctx.font='bold 50px Naskh, serif';ctx.fillStyle='#fff';ctx.fillText(cl[0],cx+cw/2,cy+78);
      var p=hm12p(cl[1]).split('|');ctx.direction='ltr';ctx.font='bold 64px sans-serif';ctx.fillStyle='#f3d27a';var w1=ctx.measureText(p[0]).width;
      ctx.font='bold 30px sans-serif';var w2=ctx.measureText(' '+p[1]).width;var sx=cx+cw/2-(w1+w2)/2;
      ctx.textAlign='left';ctx.font='bold 64px sans-serif';ctx.fillStyle='#f3d27a';ctx.fillText(p[0],sx,cy+160);
      ctx.font='bold 30px sans-serif';ctx.fillStyle='#fff';ctx.fillText(' '+p[1],sx+w1,cy+160);ctx.textAlign='center';});
    ctx.direction='rtl';ctx.strokeStyle='#d4af37';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(110,1600);ctx.lineTo(970,1600);ctx.stroke();
    ctx.font='bold 36px Naskh, serif';ctx.fillStyle='#cfe8dc';ctx.fillText('راہِ نور ایپ میں پڑھیں کتاب',Wd/2,1660);
    ctx.font='bold 42px Naskh, serif';ctx.fillStyle='#f3d27a';ctx.fillText('التحفظ لعقيدة ختم النبوة والرد لفتنتہ القاديانيتہ',Wd/2,1725);
    ctx.font='bold 36px Naskh, serif';ctx.fillStyle='#cfe8dc';ctx.fillText('(تحفظِ عقیدۂ ختمِ نبوت اور فتنۂ قادیانیت کا رد)',Wd/2,1782);
    ctx.font='bold 30px Naskh, serif';ctx.fillText('مصنف: ڈاکٹر محمد آصف امین عطاری',Wd/2,1830);
  });
}
W.rnDrawShareCard=drawShareCard;
function ptText(){var c=curLoc(),s='🕌 Namaz ke Auqat • نماز کے اوقات\n'+(c?c.name+'\n':'')+new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})+' · '+W.hijriText()+'\n';
  PRAY5.forEach(function(k){s+='\n'+PNAME[k]+': '+t12(toDate(PT[k]));});return s;}
$('ptShareBtn').onclick=function(){drawShareCard().then(function(){openSheet('shareSheet');});};
$('shareCardGo').onclick=function(){shareImage($('shareCanvas').toDataURL('image/png'),ptText(),'rah-e-noor-prayer-times.png');};
$('shareCardSave').onclick=function(){saveImage($('shareCanvas').toDataURL('image/png'),'rah-e-noor-prayer-times-'+diTodayStr()+'.png');toast('✅ Saved');};

/* ---------------- newsfeed bookmarks + saved list ---------------- */
function nfItem(kind){
  if(kind==='naseehat')return{t:'Aaj ki Naseehat',x:todayTip()};
  if(kind==='ayat'){var a=todayAyat();return{t:'Aaj ki Ayat',x:a.ar+'\n'+a.ur+'\n— '+a.ref};}
  if(kind==='hadith'&&dailyHD)return{t:'Hadith of the Day',x:dailyHD.ar+'\n'+dailyHD.en+(dailyHD.ur?'\n'+dailyHD.ur:'')+'\n— '+dailyHD.ref};
  if(kind==='dua'&&dailyDD)return{t:'Dua of the Day',x:dailyDD.ar+'\n'+dailyDD.tr+'\n'+dailyDD.t+' — '+dailyDD.en+(dailyDD.ur?'\n'+dailyDD.ur:'')};
  return null;
}
function savedItems(){return store.get('rnSaved',[]);}
function isSaved(it){return it&&savedItems().some(function(s){return s.x===it.x;});}
function paintBm(){qa('[data-bmk-nf]').forEach(function(b){b.classList.toggle('on',isSaved(nfItem(b.dataset.bmkNf)));});}
qa('[data-bmk-nf]').forEach(function(b){b.onclick=function(){var it=nfItem(b.dataset.bmkNf);if(!it)return;var l=savedItems();
  if(isSaved(it)){l=l.filter(function(s){return s.x!==it.x;});toast('Bookmark hata diya');}
  else{l.unshift({t:it.t,x:it.x,d:new Date().toDateString()});toast('🔖 Saved — Quick Access → Saved');}
  store.set('rnSaved',l.slice(0,100));paintBm();};});
function openSaved(){
  var l=savedItems();rdrTitle('🔖 Saved • <span class="ur">محفوظ</span>');
  rdrBody(l.length?l.map(function(s,i){return '<div class="card"><div class="row" style="justify-content:space-between"><b>'+esc(s.t)+'</b><span class="note" style="margin:0">'+esc(s.d)+'</span></div><div style="white-space:pre-line;margin-top:6px">'+esc(s.x)+'</div><div class="row" style="gap:8px;margin-top:10px"><button class="btn sm p" data-svs="'+i+'">Share</button><button class="btn sm" data-svd="'+i+'">Remove</button></div></div>';}).join('')
    :'<div class="note">Abhi kuch save nahi kiya. Newsfeed card par bookmark dabayein.</div>');
  openOv();
  qa('[data-svs]',$('rdrBody')).forEach(function(b){b.onclick=function(){var s=savedItems()[+b.dataset.svs];if(s)W.shareText(s.t,s.t+'\n\n'+s.x);};});
  qa('[data-svd]',$('rdrBody')).forEach(function(b){b.onclick=function(){var l2=savedItems();l2.splice(+b.dataset.svd,1);store.set('rnSaved',l2);paintBm();openSaved();};});
}
W.renderNewsfeed=function(){
  try{var a=todayAyat(),el=$('ayatTxt');if(el)el.innerHTML='<div class="ar" style="font-size:20px;color:var(--em)">'+a.ar+'</div><div class="ur" style="font-size:14.5px">'+a.ur+'</div><div class="note" style="margin-top:2px">— '+esc(a.ref)+'</div>';}catch(e){}
  try{var t=todayDuaTime(),el2=$('duaTimeTxt');if(el2)el2.innerHTML='<b>'+t.t+'</b> — '+t.d;}catch(e){}
};
safe(W.renderNewsfeed);
/* hadith / dua share buttons on home: rebind through the new share */
$('shareHadithBtn').onclick=function(){var it=nfItem('hadith');if(it)W.shareText(it.t,'📜 '+it.t+' • آج کی حدیث\n\n'+it.x);};
$('shareDuaBtn').onclick=function(){var it=nfItem('dua');if(it)W.shareText(it.t,'🤲 '+it.t+' • آج کی دعا\n\n'+it.x);};

/* ---------------- checklist ---------------- */
W.renderChk=function(){
  var s=chkState(),box=$('chkList');if(!box)return;
  box.innerHTML=CHK.map(function(c){var on=s.done.indexOf(c[0])>=0;
    return '<div class="ck'+(on?' on':'')+'" data-ck="'+c[0]+'" role="checkbox" aria-checked="'+on+'"><span class="box">'+ICO.check+'</span><span class="n">'+c[1]+' <span class="ur">'+c[2]+'</span></span><span class="p">+'+c[3]+'</span></div>';}).join('');
  var pts=CHK.filter(function(c){return s.done.indexOf(c[0])>=0;}).reduce(function(a,c){return a+c[3];},0);
  $('chkCount').textContent=s.done.length+'/'+CHK.length;$('chkPts').textContent=pts;$('chkBar').style.width=(s.done.length/CHK.length*100)+'%';
  var days=store.get('chkDays',[]),today=new Date().toDateString();
  if(s.done.length&&days.indexOf(today)<0){days.push(today);store.set('chkDays',days.slice(-400));}
  if(!s.done.length&&days.indexOf(today)>=0){days=days.filter(function(d){return d!==today;});store.set('chkDays',days);}
  var n=0,d=new Date();if(days.indexOf(d.toDateString())<0)d.setDate(d.getDate()-1);
  while(days.indexOf(d.toDateString())>=0){n++;d.setDate(d.getDate()-1);}
  $('chkStreak').textContent=n?n+' day streak':'Streak 0';
  qa('[data-ck]',box).forEach(function(el){el.onclick=function(){var st=chkState(),id=el.dataset.ck;
    st.done=st.done.indexOf(id)>=0?st.done.filter(function(x){return x!==id;}):st.done.concat([id]);store.set('chk',st);W.renderChk();};});
};

/* ---------------- kalima carousel on home ---------------- */
var KAL=KALIMAS.concat(IMAN),kIdx=0;
function renderKal(){
  var k=KAL[kIdx],box=$('homeKalima');if(!box||!k)return;
  var tabs=KAL.map(function(x,i){return '<span data-ki="'+i+'" class="'+(i===kIdx?'on':'')+'">'+(i<6?(i+1)+(['st','nd','rd','th','th','th'][i])+' Kalima':x.n)+'</span>';}).join('');
  box.innerHTML='<div class="tabs">'+tabs+'</div><div class="kt">'+esc(k.n)+' <span class="ur">'+esc(k.u)+'</span></div><div class="ar">'+k.ar+'</div><div class="tr">'+esc(k.tr)+'</div><div class="en">'+esc(k.en)+'</div><div class="dots">'+KAL.map(function(x,i){return '<i data-ki="'+i+'" class="'+(i===kIdx?'on':'')+'"></i>';}).join('')+'</div>';
  qa('[data-ki]',box).forEach(function(e){e.onclick=function(){kIdx=+e.dataset.ki;renderKal();var t=q('.tabs .on',box);if(t&&t.scrollIntoView)t.scrollIntoView({inline:'center',block:'nearest'});};});
}
(function(){var box=$('homeKalima');if(!box)return;var sx=0;
  box.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;},{passive:true});
  box.addEventListener('touchend',function(e){var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50){kIdx=(kIdx+(dx<0?1:-1)+KAL.length)%KAL.length;renderKal();}},{passive:true});})();

/* ---------------- Quran audio: single ayah, full surah, continuous (next surah) ---------------- */
var QA={mode:'',sn:0,list:[],i:-1};
var cont=store.get('qCont',false);
var _oldRender=W.renderSurah;
W.renderSurah=function(d){
  _oldRender(d);
  var m=d.meta,n=m.number,body=$('rdrBody');QA.sn=n;
  var bar=D.createElement('div');bar.className='qbar';
  bar.innerHTML='<button class="btn sm p" id="qFull">▶ Full surah</button><button class="btn sm" id="qStop">■ Stop</button><button class="btn sm'+(cont?' p':'')+'" id="qCont">⟳ Continuous: '+(cont?'ON':'OFF')+'</button><span class="st" id="qSt">Single ayat: 🔊 dabayein · Full surah: shuru se akhir tak · Continuous: agli surah khud chalegi</span>';
  body.insertBefore(bar,body.firstChild);
  $('qFull').onclick=function(){playFrom(1);};
  $('qStop').onclick=stopQ;
  $('qCont').onclick=function(){cont=!cont;store.set('qCont',cont);this.classList.toggle('p',cont);this.textContent='⟳ Continuous: '+(cont?'ON':'OFF');};
  if(QA.mode&&QA.pendingStart){var st=QA.pendingStart;QA.pendingStart=0;setTimeout(function(){playFrom(st);},300);}
};
function ayBtn(a){return D.querySelector('#ay'+a+' .audio-btn');}
function playFrom(a){
  var b=ayBtn(a);if(!b){ /* end of surah */
    if(cont&&QA.sn<114){QA.mode='cont';QA.pendingStart=1;openSurah(QA.sn+1);return;}
    stopQ();return;}
  QA.mode=QA.mode||'full';QA.i=a;
  qa('.ayah.playing').forEach(function(e){e.classList.remove('playing');});
  var row=$('ay'+a);if(row){row.classList.add('playing');row.scrollIntoView({block:'center',behavior:'smooth'});}
  var st=$('qSt');if(st)st.textContent='▶ Surah '+QA.sn+' · Ayat '+a+(cont?' · continuous':'');
  playUrl(b.dataset.mp3,b,function(){if(QA.mode)playFrom(a+1);});
}
function stopQ(){QA.mode='';QA.pendingStart=0;if(curAudio)curAudio.pause();if(curAudioBtn)curAudioBtn.textContent='🔊';qa('.ayah.playing').forEach(function(e){e.classList.remove('playing');});var st=$('qSt');if(st)st.textContent='Stopped';}
function playUrl(url,btn,onend){
  try{
    if(curAudio)curAudio.pause();if(curAudioBtn)curAudioBtn.textContent='🔊';
    curAudio=new Audio(url);curAudioBtn=btn;btn.textContent='⏸';
    curAudio.onended=function(){btn.textContent='🔊';if(onend)onend();};
    curAudio.onerror=function(){btn.textContent='🔊';toast('Audio ke liye internet darkar hai');QA.mode='';};
    var p=curAudio.play();if(p&&p.catch)p.catch(function(){btn.textContent='🔊';});
  }catch(e){btn.textContent='🔊';}
}
W.toggleAudio=function(url,btn){
  if(curAudio&&!curAudio.paused&&curAudioBtn===btn){curAudio.pause();btn.textContent='🔊';QA.mode='';return;}
  var row=btn.closest('.ayah'),a=row?parseInt(row.id.replace('ay',''),10):0;
  if(cont&&a){QA.mode='cont';playFrom(a);return;}
  QA.mode='';qa('.ayah.playing').forEach(function(e){e.classList.remove('playing');});
  playUrl(url,btn,null);
};
W.qPlayFrom=playFrom;W.qStop=stopQ;W.QA=QA;
var _oldCloseOv=W.closeOv;W.closeOv=function(){stopQ();_oldCloseOv();};
safe(function(){$('rdrBack').onclick=W.closeOv;});

var SPL={'Sahih al-Bukhari':'ب','Sahih Muslim':'م','Riyad-us-Saliheen':'ر','Hisn-ul-Muslim':'ح','Tafheem-ul-Quran':'ت','Sirat-ul-Jinan':'ص','Bahar-e-Shariat':'ش','Faizan-e-Sunnat':'ف','Seerat-un-Nabi':'س','Tafsir Ibn Kathir':'ك','Bulugh al-Maram':'ل'};
var SPINE={Hadith:'#6b3e1f',Ethics:'#3f4f7a',Duas:'#1f6f78',Tafsir:'#0f5a44',Fiqh:'#7a2e2e',Sunnah:'#2f6b3a',Seerah:'#8a2f3a'};
W.renderLib=function(qq){qq=(qq||'').toLowerCase();
  var list=BOOKS.filter(function(b){return (b.t+b.au+b.c+b.d).toLowerCase().indexOf(qq)>=0;});
  $('libList').innerHTML=list.length?list.map(function(b){var ar=SPL[b.t]||b.t.charAt(0);
    return '<div class="book"><div class="spine" style="background:'+(SPINE[b.c]||'#0f5a44')+'">'+esc(ar)+'</div><div style="flex:1;min-width:0"><div class="t">'+esc(b.t)+'</div><div class="au">'+esc(b.au)+'</div><div class="d">'+esc(b.d)+'</div><div class="ps"><span class="pill">'+esc(b.c)+'</span>'+(b.u?' <button class="tool-btn" data-bookurl="'+esc(b.u)+'">📖 Read online</button>':'')+'</div></div></div>';}).join('')
    :'<div class="note">No books found. <span class="ur">کوئی کتاب نہیں ملی۔</span></div>';
  qa('[data-bookurl]',$('libList')).forEach(function(el){el.onclick=function(){window.open(el.dataset.bookurl,'_blank');};});
};
safe(function(){W.renderLib('');$('libSearch').oninput=function(e){W.renderLib(e.target.value);};});

/* ---------------- hero only on the home page (sub pages as in the mockup) ---------------- */
function syncHero(){var h=$('pg-home');D.body.classList.toggle('sub',!!h&&!h.classList.contains('active'));}
var _oldGoPage=W.goPage;W.goPage=function(pg){_oldGoPage(pg);syncHero();};
$('mainNav').addEventListener('click',function(){setTimeout(syncHero,0);});
W.addEventListener('popstate',function(){setTimeout(syncHero,0);});

/* ---------------- after times load ---------------- */
function afterTimes(){W.renderPrayers();schedule();renderAzanWarn();}

/* ---------------- boot ---------------- */
safe(themeIcon);
safe(syncHero);
safe(W.renderChk);
safe(renderKal);
safe(paintBm);
safe(renderHomeDI);
safe(function(){hcY=0;W.renderHCal();});
safe(renderUpcoming);
safe(tick);
safe(function(){var c=curLoc();
  if(!c){var old=store.get('coords',null);
    if(store.get('locMode','')==='gps'&&old&&old.lat){c={lat:+old.lat,lon:+old.lon,name:old.city&&old.city!=='GPS location'?old.city:'',src:'gps'};
      if(!c.name)c.name=coordTxt(c.lat,c.lon);store.set('rnLoc',c);addSaved(c);
      reverseName(c.lat,c.lon).then(function(n){if(n){c.name=n;store.set('rnLoc',c);store.set('coords',{lat:c.lat,lon:c.lon,city:n});renameSaved(c);showCity();}}).catch(function(){});}
  }
  if(c){safe(function(){setQibla(c.lat,c.lon,c.name);});W.loadPrayers();}
  else{W.loadPrayers();gpsLocate(true);} /* first run: city default while GPS finds the village */
});
setInterval(function(){W.loadPrayers();},30*60*1000);
D.addEventListener('visibilitychange',function(){if(!D.hidden){safe(renderAzanWarn);safe(tick);}});
W.rnV3=true;
})();
