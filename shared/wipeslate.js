/* WIPE THE SLATE, TWO CLICKS (Gemini, Dec 30, every World and app that uses chart data). The first click turns the button into a red
   "Wipe the Slate?"; the second click wipes. It disarms by itself after 5 seconds, on Escape, or on a click anywhere else.
   How to use it, in any World:
     - mark the button (or menu row) with data-ea-wipe, e.g. <button data-ea-wipe data-act="...">Wipe the Slate</button>;
       its own click handler runs only on the SECOND click, so the World keeps its own wipe code;
     - or give it no handler and set EAWipe.onWipe = () => { ...clear this World's charts, Recents and relocation... }.
   In the Device, Main sets EAWipe.onWipe to its one shared slate (clearAll), so every World inside the Device wipes the same slate.
   EAWipe.sel lists extra selectors that count as Wipe the Slate buttons (Main adds its own). Stand-alone apps include this file and
   set their own onWipe. window.EAWipe = {sel, onWipe, armed(el), disarm()} */
(function(){if(window.EAWipe)return;
 const W=window.EAWipe={sel:['[data-ea-wipe]'],onWipe:null,armed:el=>!!(el&&el.classList.contains('ea-wipe-armed')),disarm};let cur=null,tm=0;
 const st=document.createElement('style');st.textContent='.ea-wipe-armed,.ea-wipe-armed *{color:#ff5a4f!important}.ea-wipe-armed{border-color:#ff5a4f!important;box-shadow:0 0 0 1px #ff5a4f55 inset}';(document.head||document.documentElement).appendChild(st);
 const swap=(el,q)=>{const tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;while((n=tw.nextNode()))if(/Wipe the Slate/i.test(n.nodeValue)){n.nodeValue=q?n.nodeValue.replace(/(Wipe the Slate)(?!\?)/i,'$1?'):n.nodeValue.replace(/(Wipe the Slate)\?/i,'$1');return}};
 function disarm(){if(cur){cur.classList.remove('ea-wipe-armed');swap(cur,false);cur.removeAttribute('aria-live')}cur=null;clearTimeout(tm)}
 function arm(el){disarm();cur=el;el.classList.add('ea-wipe-armed');swap(el,true);el.setAttribute('title','Click again to wipe the slate: every chart and Recents are cleared');tm=setTimeout(disarm,5000)}
 addEventListener('click',e=>{const el=e.target.closest&&e.target.closest(W.sel.join(','));
  if(!el){disarm();return}
  if(el!==cur||!document.contains(el)){e.preventDefault();e.stopImmediatePropagation();arm(el);return}
  disarm();if(typeof W.onWipe==='function'&&el.hasAttribute('data-ea-wipe')&&!el.dataset.act&&!el.dataset.qm){e.preventDefault();e.stopImmediatePropagation();W.onWipe()}},true);
 addEventListener('keydown',e=>{if(e.key==='Escape')disarm()},true);
})();
