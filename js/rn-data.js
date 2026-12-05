/* Rah-e-Noor v3.0 — bundled data loader.
   Android WebView blocks fetch() on file:// pages, so every local data/*.json file is also
   shipped as data/js/*.js (a <script> that calls __rnd(path,data)). This shim makes
   fetch('data/...json') resolve from the script version first, then falls back to real fetch. */
(function(){
  var cache={}, waiters={};
  window.__rnd=function(path,data){cache[path]=data;var w=waiters[path];if(w){delete waiters[path];w.forEach(function(f){f(data);});}};
  function loadScript(path){
    return new Promise(function(res,rej){
      if(cache[path]!==undefined)return res(cache[path]);
      (waiters[path]=waiters[path]||[]).push(res);
      var s=document.createElement('script');
      s.src='data/js/'+path.replace(/^data\//,'').replace(/\.json$/,'.js');
      s.async=true;
      s.onerror=function(){delete waiters[path];rej(new Error('script load failed'));};
      document.head.appendChild(s);
    });
  }
  var realFetch=window.fetch?window.fetch.bind(window):null;
  window.rnLoadData=loadScript;
  window.fetch=function(input,init){
    var url=typeof input==='string'?input:(input&&input.url)||'';
    var m=/^(?:\.\/)?(data\/[^?#]+\.json)(?:[?#].*)?$/.exec(url);
    if(m){
      var path=m[1];
      return loadScript(path).then(function(d){
        return {ok:true,status:200,json:function(){return Promise.resolve(d);},text:function(){return Promise.resolve(JSON.stringify(d));}};
      },function(){ return realFetch?realFetch(input,init):Promise.reject(new Error('offline')); });
    }
    return realFetch?realFetch(input,init):Promise.reject(new Error('no fetch'));
  };
})();
