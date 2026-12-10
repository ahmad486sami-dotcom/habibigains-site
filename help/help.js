/* Help Center search: filters the article index embedded in /help/ (no server, works offline). */
(function(){
  var q=document.getElementById('hc-q'),out=document.getElementById('hc-results'),I=window.HC_INDEX;
  if(!q||!out||!I)return;
  function norm(s){return (s||'').toLowerCase().normalize('NFKD').replace(/[ً-ٟ]/g,'')}
  function run(){
    var v=norm(q.value).trim();out.innerHTML='';
    if(v.length<2){out.hidden=true;return}
    var ar=document.documentElement.lang==='ar',words=v.split(/\s+/);
    var hits=I.map(function(a){var hay=norm(a.en+' '+a.ar+' '+a.t),title=norm(a.en+' '+a.ar),s=0;
      words.forEach(function(w){if(title.indexOf(w)>-1)s+=3;else if(hay.indexOf(w)>-1)s+=1;else s-=10});return{a:a,s:s}})
      .filter(function(h){return h.s>0}).sort(function(x,y){return y.s-x.s}).slice(0,8);
    if(!hits.length){var p=document.createElement('p');p.className='hc-note';p.textContent=ar?'ما لقينا شي. جرّب كلمة ثانية أو راسلنا على hello@habibigains.store':'No results. Try another word, or email hello@habibigains.store';out.appendChild(p)}
    hits.forEach(function(h){var a=document.createElement('a');a.className='hc-row';a.href=h.a.u;
      var b=document.createElement('b');b.textContent=ar?h.a.ar:h.a.en;var s=document.createElement('small');s.textContent=ar?h.a.ca:h.a.c;
      a.appendChild(b);a.appendChild(s);out.appendChild(a)});
    out.hidden=false;
  }
  q.addEventListener('input',run);document.addEventListener('hg-lang',run);
  var m=/[?&]q=([^&]+)/.exec(location.search);if(m){q.value=decodeURIComponent(m[1].replace(/\+/g,' '));run()}
})();
