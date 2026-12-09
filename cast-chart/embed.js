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
  if(unlocked)q.push('mode=unlocked');if(part==='chart'||part==='entry')q.push('part='+part);var btn=el.getAttribute('data-button');if(btn)q.push('button='+encodeURIComponent(btn));
  f.src=BASE+(q.length?'?'+q.join('&'):'');f.title=part==='entry'?'Cast Your Earthstrology Chart: birth data':'Cast Your Earthstrology Chart';f.setAttribute('allow','clipboard-write; geolocation; web-share');f.setAttribute('loading','lazy');
  f.style.cssText='width:100%;height:'+(part==='entry'?96:1100)+'px;border:0;display:block';el.innerHTML='';el.appendChild(f)}
 function all(){var L=document.querySelectorAll('.earthstrology-chart');for(var i=0;i<L.length;i++)mount(L[i])}
 function frames(part){var out=[],L=document.querySelectorAll('.earthstrology-chart'+(part?'[data-part="'+part+'"]':'')+' iframe');for(var i=0;i<L.length;i++)out.push(L[i]);return out}
 var ASK={};
 window.addEventListener('message',function(e){var d=e.data;if(!d||(ORIGIN!=='*'&&e.origin!==ORIGIN))return;
  if(d.type==='earthstrology-cast-chart-height'){var L=frames();for(var i=0;i<L.length;i++)if(L[i].contentWindow===e.source){var min=L[i].parentNode.getAttribute('data-part')==='entry'?60:600;L[i].style.height=Math.max(min,d.height+4)+'px'}return}
  if(d.type==='earthstrology-cast-chart-scroll'){var Ls=frames();for(var k=0;k<Ls.length;k++)if(Ls[k].contentWindow===e.source){   /* after a cast, glide to the chart (Gemini, Dec 9) */
    var y=Ls[k].getBoundingClientRect().top+window.pageYOffset+(+d.top||0)-12;window.scrollTo({top:Math.max(0,y),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}return}
  if(d.type==='earthstrology-cast-request'){var C=frames('chart')[0];if(!C||!C.contentWindow){e.source.postMessage({type:'earthstrology-cast-result',id:d.id,ok:false,error:'The chart is still loading. Please try again.'},'*');return}
   ASK[d.id]=e.source;C.contentWindow.postMessage(d,'*');return}
  if(d.type==='earthstrology-cast-result'&&ASK[d.id]){var src=ASK[d.id];delete ASK[d.id];src.postMessage(d,'*');
   if(d.ok){var C2=frames('chart')[0];if(C2){var r=C2.getBoundingClientRect();if(r.top<0||r.top>window.innerHeight*0.6)C2.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}}}
 });
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',all);else all();
})();
