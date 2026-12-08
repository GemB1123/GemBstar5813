/* Cast Your Earthstrology Chart: the WordPress embed (Gemini, Dec 8 2026). One widget, two modes.
   Paste into a Custom HTML block:
     <div class="earthstrology-chart"></div>                        (Free: the public Your Chart page)
     <div class="earthstrology-chart" data-mode="unlocked"></div>   (Unlocked: the email subscribers' page)
     <script src="https://gemb1123.github.io/GemBstar5813/cast-chart/embed.js" async></script>
   Each div becomes a frame holding the widget; the frame grows to the widget's height. */
(function(){
 var BASE='https://gemb1123.github.io/GemBstar5813/cast-chart/',s=document.currentScript;
 if(s&&s.src)BASE=s.src.replace(/embed\.js(\?.*)?$/,'');
 function mount(el){if(el.getAttribute('data-cc-done'))return;el.setAttribute('data-cc-done','1');
  var unlocked=String(el.getAttribute('data-mode')||'').toLowerCase()==='unlocked',f=document.createElement('iframe');
  f.src=BASE+(unlocked?'?mode=unlocked':'');f.title='Cast Your Earthstrology Chart';f.setAttribute('allow','clipboard-write');f.setAttribute('loading','lazy');
  f.style.cssText='width:100%;height:1100px;border:0;display:block';el.innerHTML='';el.appendChild(f)}
 function all(){var L=document.querySelectorAll('.earthstrology-chart');for(var i=0;i<L.length;i++)mount(L[i])}
 window.addEventListener('message',function(e){if(!e.data||e.data.type!=='earthstrology-cast-chart-height')return;
  var L=document.querySelectorAll('.earthstrology-chart iframe');for(var i=0;i<L.length;i++)if(L[i].contentWindow===e.source)L[i].style.height=Math.max(600,e.data.height+4)+'px'});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',all);else all();
})();
