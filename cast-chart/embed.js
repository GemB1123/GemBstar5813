/* Cast Your Earthstrology Chart: the WordPress embed (Gemini, Dec 8 2026). One widget, two modes.
   Paste into a Custom HTML block:
     <div class="earthstrology-chart"></div>                        (Free: the public Your Chart page)
     <div class="earthstrology-chart" data-mode="unlocked"></div>   (Unlocked: the email subscribers' page)
     <script src="https://gemb1123.github.io/GemBstar5813/cast-chart/embed.js" async></script>
   Each div becomes a frame holding the widget; the frame grows to the widget's height.

   Split layout (Gemini, Dec 8): give one div data-part="chart" and another data-part="entry" and place them anywhere on the page
   (for example a large chart on the left, the data entry and mailing list on the right). The entry frame's casts are relayed to the
   chart frame, and the answer back. data-mode goes on the chart div.
   data-button="Cast Your Earthstrology Chart" on the entry div renames its button. The chart frame may ask for the visitor's location
   (only when they tap Relocate, then Use My Location). */
(function(){
 var BASE='https://gemb1123.github.io/GemBstar5813/cast-chart/',s=document.currentScript;
 if(s&&s.src)BASE=s.src.replace(/embed\.js(\?.*)?$/,'');
 var ORIGIN;try{ORIGIN=new URL(BASE,location.href).origin}catch(e){ORIGIN='*'}
 function mount(el){if(el.getAttribute('data-cc-done'))return;el.setAttribute('data-cc-done','1');
  var unlocked=String(el.getAttribute('data-mode')||'').toLowerCase()==='unlocked',part=String(el.getAttribute('data-part')||'').toLowerCase(),f=document.createElement('iframe'),q=[];
  if(unlocked)q.push('mode=unlocked');if(part==='chart'||part==='entry')q.push('part='+part);var btn=el.getAttribute('data-button');if(btn)q.push('button='+encodeURIComponent(btn));if(/^https?:\/\//i.test(el.getAttribute('data-cast-url')||''))q.push('cast=1');if(OPENQ&&part!=='entry')q.push('open=1');if(el.getAttribute('data-view')==='bi')q.push('view=bi');var cn=el.getAttribute('data-cast-new')||'';if(/^https:\/\//i.test(cn))q.push('castnew='+encodeURIComponent(cn));if(el.getAttribute('data-join'))q.push('join=1');
  f.src=BASE+(q.length?'?'+q.join('&'):'');f.title=part==='entry'?'Cast Your Earthstrology Chart: birth data':'Cast Your Earthstrology Chart';f.setAttribute('allow','clipboard-write; geolocation; web-share');f.setAttribute('loading','lazy');
  f.style.cssText='width:100%;height:'+(part==='entry'?96:1100)+'px;border:0;display:block';el.innerHTML='';el.appendChild(f)}
 function all(){var L=document.querySelectorAll('.earthstrology-chart');for(var i=0;i<L.length;i++)mount(L[i])}
 function frames(part){var out=[],L=document.querySelectorAll('.earthstrology-chart'+(part?'[data-part="'+part+'"]':'')+' iframe');for(var i=0;i<L.length;i++)out.push(L[i]);return out}
 var ASK={};
 /* desktop (Gemini, Dec 9): tell the chart how tall the window is, so the chart and its Geocentric · Tropical · Placidus line fit on screen */
 function desk(){return window.matchMedia&&matchMedia('(min-width:900px) and (pointer:fine)').matches}
 /* height of menu bars pinned to the top of the host page (WordPress admin bar, Twenty Seventeen menu that sticks on scroll, any fixed/sticky header) so the glide stops below them (Gemini, Dec 9) */
 function bar(){var h=0,a=document.getElementById('wpadminbar');if(a&&getComputedStyle(a).position==='fixed')h+=a.offsetHeight;
  var n=document.querySelector('.navigation-top');if(n){if(window.matchMedia&&matchMedia('(min-width:48em)').matches)h+=n.offsetHeight}   /* Twenty Seventeen pins its menu only on wider screens */else{var L=document.querySelectorAll('header,nav,.site-header,.elementor-sticky');for(var i=0;i<L.length;i++){var p=getComputedStyle(L[i]).position,r=L[i].getBoundingClientRect();if((p==='fixed'||p==='sticky')&&r.top<=h+2&&r.height<240){h=Math.max(h,r.bottom)}}}return h}
 function view(f){try{f.contentWindow.postMessage({type:'earthstrology-host-view',vh:window.innerHeight-bar(),desk:desk()},'*')}catch(e){}}
 window.addEventListener('resize',function(){var L=frames();for(var i=0;i<L.length;i++)if(L[i].parentNode.getAttribute('data-part')!=='entry')view(L[i])});
 /* the page glides to The Sky Now (desktop and phones) once it is drawn, unless the visitor has already scrolled */
 /* a refresh restores the old scroll spot, so only the visitor's own scrolling cancels the glide (Gemini, Dec 9) */
 var TOUCHED=false;['wheel','touchstart','keydown','mousedown'].forEach(function(t){window.addEventListener(t,function(){TOUCHED=true},{passive:true,once:true})});
 var OPENQ=location.hash==='#cast';   /* came from the homepage Cast Your Chart button: the widget opens its entry window and glides there itself */
 function opening(f){if(TOUCHED||OPENQ)return;   /* phones too (Gemini, Dec 9) */setTimeout(function(){if(TOUCHED)return;var y=f.getBoundingClientRect().top+window.pageYOffset-bar()-8;
  if(y<=20)return;var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!rm&&f.parentNode&&/^https?:\/\//i.test(f.parentNode.getAttribute('data-cast-url')||'')){slowTo(y,6000);return}   /* homepage: a very slow glide (Gemini, Dec 9) */
  window.scrollTo({top:y,behavior:rm?'auto':'smooth'})},900)}
 /* gentle ease-in-out scroll over ms; the visitor's own scrolling stops it */
 function slowTo(y,ms){var y0=window.pageYOffset,d=y-y0,t0=0;function st(t){if(TOUCHED)return;if(!t0)t0=t;var k=Math.min(1,(t-t0)/ms),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;window.scrollTo(0,y0+d*e);if(k<1)requestAnimationFrame(st)}requestAnimationFrame(st)}
 window.addEventListener('message',function(e){var d=e.data;if(!d||(ORIGIN!=='*'&&e.origin!==ORIGIN))return;
  if(d.type==='earthstrology-cast-chart-height'){var L=frames();for(var i=0;i<L.length;i++)if(L[i].contentWindow===e.source){var isEntry=L[i].parentNode.getAttribute('data-part')==='entry',min=isEntry?60:600;L[i].style.height=Math.max(min,d.height+4)+'px';
    if(!isEntry){view(L[i]);if(d.ready&&!L[i].getAttribute('data-cc-scrolled')){L[i].setAttribute('data-cc-scrolled','1');opening(L[i])}}}return}
  /* homepage Cast Your Chart button and the Add Your Transits button (Gemini, Dec 9): the page's own attributes say where they go */
  if(d.type==='earthstrology-open-cast'||d.type==='earthstrology-join'){var Lx=frames();for(var x=0;x<Lx.length;x++)if(Lx[x].contentWindow===e.source){var host=Lx[x].parentNode;
    if(d.type==='earthstrology-open-cast'){var u=host.getAttribute('data-cast-url')||'';if(/^https?:\/\//i.test(u))location.href=u.split('#')[0]+'#cast'}   /* #cast = arrive with the entry window open (Gemini, Dec 9) */
    else{var j=host.getAttribute('data-join')||'';if(j.charAt(0)==='#'){var t=document.querySelector(j);if(t){var ty=t.getBoundingClientRect().top+window.pageYOffset-bar()-16;window.scrollTo({top:Math.max(0,ty),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}}else if(/^https?:\/\//i.test(j))location.href=j}}return}
  if(d.type==='earthstrology-cast-chart-scroll'){var Ls=frames();for(var k=0;k<Ls.length;k++)if(Ls[k].contentWindow===e.source){   /* after a cast, glide to the chart (Gemini, Dec 9) */
    var y=Ls[k].getBoundingClientRect().top+window.pageYOffset+(+d.top||0)-bar()-12;window.scrollTo({top:Math.max(0,y),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}return}
  if(d.type==='earthstrology-cast-request'){var C=frames('chart')[0];if(!C||!C.contentWindow){e.source.postMessage({type:'earthstrology-cast-result',id:d.id,ok:false,error:'The chart is still loading. Please try again.'},'*');return}
   ASK[d.id]=e.source;C.contentWindow.postMessage(d,'*');return}
  if(d.type==='earthstrology-cast-result'&&ASK[d.id]){var src=ASK[d.id];delete ASK[d.id];src.postMessage(d,'*');
   if(d.ok){var C2=frames('chart')[0];if(C2){var r=C2.getBoundingClientRect();if(r.top<0||r.top>window.innerHeight*0.6)C2.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}}}
 });
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',all);else all();
})();
