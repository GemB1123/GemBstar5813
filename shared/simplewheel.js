/* Simple Wheel (Painter World, Gemini, Nov 13 2026): one easy-to-read chart wheel that every World and app can use,
   on a phone or a desktop. Our own look (Gemini asked that it not resemble other apps): a zodiac ring of alternating
   silver and titanium segments with Ana's glyphs (the ring Kepler made for Planetary Tables), house cusp degrees just
   outside the ring, large planet degree / sign / minutes, and a small aspect circle in the center.
   Tap the aspect circle to go Major > Minor > Symmetry; double tap to make it large (planets then show glyphs only).
   Planets take the element color of the sign they are in (the Color Rule).

   window.EAWheel.svg(chart, opts) returns an <svg> string.
     chart: {pos:{Sun:lon, ...}, ret:{Mercury:true, ...}, cusps:[ , c1 .. c12 ] or null (+ .noAngles, .even, .asc, .mc)}
       cusps.asc / cusps.mc: the true Ascendant and Midheaven. Where they are not the 1st and 10th cusps (Whole Sign, Equal) the
       AS-DS and MC-IC axes are still drawn at their own degrees, with the arrowheads (Gemini, Nov 18, global)
     opts (all optional):
       planets  list of bodies to draw (default Sun..Pluto plus the true North and South Nodes; add Fortune, Spirit to show them; AS and MC are drawn from the cusps)
       chart.dec {Sun:deg, ...} optional declinations, shown in the hover box with degrees, minutes, and seconds
       glyph    k => inner SVG of a planet glyph in a -15..15 box, stroked with currentColor (Device: PLG)
       sign     (i,x,y,size,color) => SVG of sign glyph i (Device: agSvg, Ana's glyphs)
       aspects  p => [{a,b,angle,color,minor}]  (Device: the shared aspect set); false for none
       aspectTypes {conjunction: 8, quincunx: 3, septile: false, ...} (by key or angle; orb in degrees, true = default orb, false = off)
                used when aspects is not given; EAWheel.ASPECTS lists every type with its default orb (minor types start off)
       cusps.hideAS / cusps.hideMC  leave out that angle: no axis, arrow or aspects to it (the house cusps stay) (Gemini, Dec 1)
       cuspRing false drops the house cusp ring (it is dropped by itself for Whole Sign, Natural Zodiac and other houses on 0° of each sign: cusps.even)
       signBold 0 (default) | px: extra thickness for sign glyphs
       houseColor / houseOpacity: color and opacity (0..1) of the house cusp lines (not the axes)
       aspectAngles false leaves AS and MC out of the aspects
       earth    false (default) | 'small' | 'large': an Earth over the center of the aspect circle; earthSVG(r) draws it (centered at 0,0, radius r), else a plain blue disc
       pictures p => [{a,b,c,color}]  midpoint pictures, drawn instead of aspects (Symmetry)
       setLabel short name of the aspect set (e.g. 'Major'), for screen readers; showSetLabel:true also writes it at the foot of the aspect circle
       big      true draws the large aspect circle
       rays     [keys] draw these bodies' Seven Rays (sextiles, squares, trines, opposition) instead of the aspects (Gemini, Dec 20)
       cuspBand 16 (default): width of the cusp degree ring when it sits inside the sign ring or alone (Simple Wheel); cuspScale 1: its text size.
                Phones (Gemini, Dec 20): a wider band and bigger cusp text, e.g. cuspBand 26, cuspScale 1.45; the planets move toward the center by themselves
       cuspRing 'blue' fills the cusp ring with the chart blue (white degrees and minutes, element-colored signs); cuspSep 'gold' a gold circle under it;
                hubR / hubW set the house number ring's outer radius and width (Gemini, Dec 20, phone wheel after AstroGold)
       focus    [keys] selected bodies: only aspects that touch one of them are drawn (Gemini, Dec 20, global; empty = all)
       pins     [{a,b,color}] longitudes of aspects to lift: drawn over the Earth with a glow, other aspect lines dimmed (Aspect Grid pins, Nov 25)
       theme    'light' (default) or 'dark'
       colors   overrides for any theme color: {bg, rim:[4 stops, Sun-side gold to night gray: the outer bezel], bezel:[4 stops, Mercury to iron], cuspBand:[light, dark] (the ring with the cusp degrees), cuspInk, metLight (a pale metal band: dark ink all the way round, for Print), cuspEl:[4],
                (opts.cuspRing default 'metal' (Gemini, Nov 13: the default look): that ring takes the bezel's Mercury-to-iron gradient, always light at the top (the nonagesimal side) and dark at the bottom; 'silver' = flat silver / near-black band; Houses Only uses it on the outer band) ringFill:[fire, earth, air, water] (dark: colored ring, white glyphs; or 12 colors, Aries first, one per Sign: AstroSynth's Chromatic Signs, Dec 4), ringA, ringB, rinkA, rinkB, ringEdge, house, line, axis, ink, soft, ret, aspBg, el:[fire, earth, air, water]}
                rinkA / rinkB 'el' = sign glyphs in their element color
       ringStyle 'signs' (default: zodiac ring, house cusps on the wheel) or 'houses' (no sign ring: house cusp degrees on the outer band)
       decans   false | 'chaldean' (Traditional) | 'element' (Traditional By Element) | 'modern'; bounds false | 'egyptian' | 'ptolemaic'
                (thin rings with each part's guide; single wheels only)
       label    accessible name
   planetColors 'gold' (default: shiny gold with a soft glow, AstroSynth's gold), 'planet' (AstroMaps colors, dark-tuned), 'element'; sign glyphs keep their element colors (signColors:'planet' to follow the planet), or {Sun:'#..', ...}
   chart.rings  [{pos, ret, label, color}, ...] up to two more charts drawn in rings outside the main one (bi- and tri-wheels);
                chart.label names the main chart. EAWheel.legend(chart, opts) returns a small HTML legend (dot + label per ring).
   window.EAWheel.attach(root, {tap, dbl}) also turns on pinch to zoom (touch screens only) for every wheel under root: the wheel grows over the page
     as the top layer, body.eawz is set while zoomed (apps open their containers' overflow), pinch back to full size or EAWheel.zoomReset() ends it.
   window.EAWheel.attach(root, {tap, dbl}) listens once on root for taps on the aspect circle ([data-eaw="asp"]):
     tap() after a single tap (or Enter), dbl() after a double tap (or Shift+Enter); planet(name, ring, event) when a planet is tapped
     (ring 0 = main chart, 1-2 = outer rings), so each app can open its planet info box.
   Other Worlds: build {pos, ret, cusps} from your own ephemeris and pass the glyph and sign providers you have. */
(function(){
const ELC=['#a8382f','#2f6b53','#9a7333','#33408f'];   /* fire, earth, air, water, deepened from the wheel colors so they read on paper */
const ELD=['#c0675c','#6f9a86','#c9a96e','#7d86c2'];   /* on a dark wheel: the Main wheel colors (fire #77322d, earth #3e5f56, air #c7a16d, water #363a7d) lifted just enough to read on navy, not neon (Gemini, Nov 13) */
/* planet colors: 'element' (the Color Rule), 'gold' (all one gold), 'planet' (each planet its own color, from AstroMaps; Saturn and Pluto
   rethought for dark: Saturn antique sand instead of grey, Pluto plum instead of dark grey, so neither disappears on navy) */
/* Metals + Starlight Glow (Gemini and Ana, Dec 10): the seven traditional planets wear their alchemical metals, the outer planets are
   starlight blues; each glyph glows softly in its own color (PGL), the North Node is gold with a silver glow, the South Node silver with a gold glow */
const PCD={Sun:'#f2c14e',Moon:'#dfe4ee',Mercury:'#b8e6ef',Venus:'#e59a6c',Mars:'#e0675a',Jupiter:'#a9bede',Saturn:'#9ea3b4',Uranus:'#7fd4ff',Neptune:'#98c4fa',Pluto:'#646ca8',Node:'#f2c14e',SNode:'#dfe4ee',Chiron:'#a796c4',Lilith:'#6e5f8c'};
const PGL={Node:'#dfe4ee',SNode:'#f2c14e'};
const PCL={Sun:'#b07c00',Moon:'#6c7480',Mercury:'#2186cc',Venus:'#1f8f45',Mars:'#d0201a',Jupiter:'#d96a00',Saturn:'#6f747c',Uranus:'#1f4fd8',Neptune:'#0d9488',Pluto:'#4d545e',Node:'#7b4fc4',SNode:'#7b4fc4'};
/* Decans (faces) and Bounds (Egyptian terms) with their guides, as [guide, start, end] in zodiac degrees.
   Chaldean faces start with Mars at 0 Aries; triplicity decans take the guides of the signs of the same element in order.
   Egyptian bounds as in the Time Lords World (worlds/time-lords/tlmath.js). */
const CHD=['Saturn','Jupiter','Mars','Sun','Venus','Mercury','Moon'],GD=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const GDM=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Pluto','Jupiter','Saturn','Uranus','Neptune'];
/* Gemini's three decan choices (shared with Sky Mode, Po, Nov 13): Traditional = Chaldean faces; Traditional By Element and Modern =
   decan d of sign s takes the Guide of sign (s+4d)%12, with traditional or modern Guides */
const DEC={chaldean:Array.from({length:36},(_,i)=>[CHD[(2+i)%7],i*10,i*10+10]),element:Array.from({length:36},(_,i)=>[GD[(Math.floor(i/3)+4*(i%3))%12],i*10,i*10+10]),modern:Array.from({length:36},(_,i)=>[GDM[(Math.floor(i/3)+4*(i%3))%12],i*10,i*10+10])};
const BT=[[['Jupiter',6],['Venus',12],['Mercury',20],['Mars',25],['Saturn',30]],[['Venus',8],['Mercury',14],['Jupiter',22],['Saturn',27],['Mars',30]],[['Mercury',6],['Jupiter',12],['Venus',17],['Mars',24],['Saturn',30]],[['Mars',7],['Venus',13],['Mercury',19],['Jupiter',26],['Saturn',30]],[['Jupiter',6],['Venus',11],['Saturn',18],['Mercury',24],['Mars',30]],[['Mercury',7],['Venus',17],['Jupiter',21],['Mars',28],['Saturn',30]],[['Saturn',6],['Mercury',14],['Jupiter',21],['Venus',28],['Mars',30]],[['Mars',7],['Venus',11],['Mercury',19],['Jupiter',24],['Saturn',30]],[['Jupiter',12],['Venus',17],['Mercury',21],['Saturn',26],['Mars',30]],[['Mercury',7],['Jupiter',14],['Venus',22],['Saturn',26],['Mars',30]],[['Mercury',7],['Venus',13],['Jupiter',20],['Mars',25],['Saturn',30]],[['Venus',12],['Jupiter',16],['Mercury',19],['Mars',28],['Saturn',30]]];
/* Ptolemaic bounds, Tetrabiblos I.21 (Robbins), as lengths per sign (Po, Sky Mode) */
const PT='Ju6 Ve8 Me7 Ma5 Sa4|Ve8 Me7 Ju7 Sa2 Ma6|Me7 Ju6 Ve7 Ma6 Sa4|Ma6 Ju7 Me7 Ve7 Sa3|Sa6 Me7 Ve6 Ju6 Ma5|Me7 Ve6 Ju5 Sa6 Ma6|Sa6 Ve5 Me5 Ju8 Ma6|Ma6 Ju8 Ve7 Me6 Sa3|Ju8 Ve6 Me5 Sa6 Ma5|Ve6 Me6 Ju7 Sa6 Ma5|Sa6 Me6 Ve8 Ju5 Ma5|Ve8 Ju6 Me6 Ma5 Sa5',AB={Ju:'Jupiter',Ve:'Venus',Me:'Mercury',Ma:'Mars',Sa:'Saturn'};
const BND={egyptian:BT.flatMap((s,i)=>s.map(([g,e],j)=>[g,i*30+(j?s[j-1][1]:0),i*30+e])),
 ptolemaic:PT.split('|').flatMap((x,i)=>{let a=i*30;return x.split(' ').map(t=>{const e=a+ +t.slice(2),r=[AB[t.slice(0,2)],a,e];a=e;return r})})};
const SGN=['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'],PGT={Sun:'☉',Moon:'☽',Mercury:'☿',Venus:'♀',Mars:'♂',Jupiter:'♃',Saturn:'♄',Uranus:'♅',Neptune:'♆',Pluto:'♇',Node:'☊',SNode:'☋',Fortune:'⊗',Spirit:'⊕'};
/* the Nodes and the Parts (Fortune, Spirit) are drawn only when an app lists them in opts.planets: default off everywhere (Gemini, Nov 16) */
const DEF_PL=['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto','Node','SNode'];   /* Gemini, Nov 18 (global): both TRUE Nodes on by default (apps pass true-node longitudes; hide via opts.planets); Fortune and Spirit stay off */
const THEMES={
 light:{bg:'#f7f8fa',ringA:'#8f939c',ringB:'#4c5059',rinkA:'#2e3036',rinkB:'#c3c7cf',ringEdge:'#6f737c',house:'#eceef2',line:'#a3a8b2',axis:'#2e3240',ink:'#1d2027',soft:'#5b616d',ret:'#b3261e',aspBg:'#ffffff',gold:'#b08524',goldHi:'#dcb24c',goldLo:'#6e4f0c',glow:.3,ringCols:['#6b7280','#2f5fb3'],band:'#e4e7ed',xrA:'#eef0f4',xrB:'#e0e3ea',xrInk:'#3a3f4c',bezel:['#eef1f4','#c7cdd4','#8a8986','#4b4a48'],rim:['#fff3c8','#e6bf5c','#7d6a45','#3a3a3d'],cuspBand:['#2c2f35','#15171b'],cuspInk:'#ffffff',cuspEl:ELD,pl:PCL,el:ELC},
 dark:{bg:'#0b0f26',ringA:'#1c2348',ringB:'#28305e',ringFill:['#77322d','#3e5f56','#a8875a','#363a7d'],rinkA:'#ffffff',rinkB:'#ffffff',ringEdge:'#c9b27a',house:'#141a3a',line:'#c9b27a99',axis:'#f3e7c4',ink:'#f3e7c4',soft:'#c9b27a',ret:'#ff9a8a',aspBg:'#0e1430',gold:'#f5c35c',goldHi:'#ffe9ad',goldLo:'#cf962c',glow:.75,ringCols:['#d6dae2','#8fb8ff'],band:'#1a2147',xrA:'#141a3a',xrB:'#1b2246',xrInk:'#d9c79a',bezel:['#eef1f4','#c7cdd4','#8a8986','#4b4a48'],rim:['#fff3c8','#e6bf5c','#7d6a45','#3a3a3d'],cuspBand:['#e6e9ee','#a9afb8'],cuspInk:'#14161b',cuspEl:ELC,pl:PCD,el:ELD}};
/* glyph spacing in degrees per wheel mode (Gemini, Nov 16: more room, above all on bi- and tri-wheels) */
const GAP={big:8.5,full:14.5,compact:13,bi:13.5,tri:12};
const n360=x=>((x%360)+360)%360,f=n=>n.toFixed(1),rad=d=>d*Math.PI/180;
/* aspect types with default orbs (Gemini, Nov 13: turn any aspect type on or off and choose its orb).
   opts.aspectTypes {angle: orb | false} overrides any row; a row with on:false starts off (minor types). */
const ASPECTS=[
 {angle:0,key:'conjunction',name:'Conjunction',orb:8,color:'#6b6150',on:true},
 {angle:180,key:'opposition',name:'Opposition',orb:8,color:'#c0392b',on:true},
 {angle:120,key:'trine',name:'Trine',orb:8,color:'#2f55c4',on:true},
 {angle:90,key:'square',name:'Square',orb:8,color:'#c0392b',on:true},
 {angle:60,key:'sextile',name:'Sextile',orb:6,color:'#2f55c4',on:true},
 {angle:150,key:'quincunx',name:'Quincunx',orb:3,color:'#2e8b57',minor:true},
 {angle:30,key:'semisextile',name:'Semisextile',orb:2,color:'#2e8b57',minor:true},
 {angle:45,key:'semisquare',name:'Semisquare',orb:2,color:'#c0392b',minor:true},
 {angle:135,key:'sesquisquare',name:'Sesquisquare',orb:2,color:'#c0392b',minor:true},
 {angle:72,key:'quintile',name:'Quintile',orb:2,color:'#7b3fa0',minor:true},
 {angle:144,key:'biquintile',name:'Biquintile',orb:2,color:'#7b3fa0',minor:true},
 {angle:360/7,key:'septile',name:'Septile',orb:1,color:'#c2508a',minor:true},
 {angle:40,key:'novile',name:'Novile',orb:1,color:'#b8902a',minor:true}];
/* the built-in aspect finder: types {angle|key: orb | true | false}; angles false leaves out AS and MC */
function findAspects(p,types,angles){const T=types||{},on=[];
 for(const A of ASPECTS){let v=T[A.key];if(v===undefined)v=T[A.angle];if(v===undefined)v=T[f(A.angle)];if(v===undefined)v=A.on?A.orb:false;if(v===false||v==null)continue;on.push([A,v===true?A.orb:+v])}
 const L=Object.keys(p).filter(k=>angles!==false||(k!=='AS'&&k!=='MC')),out=[];
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const d=Math.abs(n360(p[L[i]]-p[L[j]]+180)-180);let best=null;
  for(const [A,o] of on){const e=Math.abs(d-A.angle);if(e<=o&&(!best||e<best.orb))best={a:L[i],b:L[j],angle:A.angle,name:A.name,color:A.color,minor:!!A.minor,orb:e}}
  if(best)out.push(best)}return out}
/* spread glyphs apart: keep each at least gap degrees from its neighbours, moving as little as possible */
function spread(L,gap){L.sort((a,b)=>a.l-b.l);L.forEach(x=>x.d=x.l);const n=L.length;if(n<2)return;if(n*gap>=360){L.forEach((x,i)=>x.d=L[0].l+i*360/n);return}
 /* start after the widest empty arc so a cluster never straddles the seam, then merge any glyphs closer than gap into a group
    spaced gap apart around its members' mean; repeat until no group touches the next */
 let w=0,wi=0;for(let i=0;i<n;i++){const g=n360(L[(i+1)%n].l-L[i].l);if(g>w){w=g;wi=(i+1)%n}}
 const A=L.slice(wi).concat(L.slice(0,wi)).map(x=>({x,l:x.l}));for(let i=1;i<n;i++)while(A[i].l<A[i-1].l)A[i].l+=360;
 /* TIGHT ONES MOVE, LONE ONES STAY (Gemini, Dec 31: "Mercury and Sun glyphs closer to one another and right of their ticks so Moon can be
    aligned with hers"): a glyph whose true neighbour is within 3° (or half a gap, if less) is part of a tight knot and weighs 1; a lone glyph weighs 40,
    so when a knot bumps a lone glyph, the knot slides off its ticks as a compact group and the lone glyph keeps (nearly) its own tick */
 A.forEach((a,i)=>{const pv=i>0?a.l-A[i-1].l:Infinity,nx=i<n-1?A[i+1].l-a.l:Infinity;a.w=Math.min(pv,nx)<Math.min(3,gap*.5)?1:40});
 let G=A.map(a=>[a]);const pos=g=>{const k=(g.length-1)/2,W=g.reduce((s,a)=>s+a.w,0),c=g.reduce((s,a,i)=>s+a.w*(a.l-(i-k)*gap),0)/W;g.forEach((a,i)=>a.d=c+(i-k)*gap)};G.forEach(pos);
 for(let it=0;it<n*2;it++){let hit=-1;for(let i=0;i<G.length-1;i++)if(G[i+1][0].d-G[i][G[i].length-1].d<gap-1e-6){hit=i;break}if(hit<0)break;G.splice(hit,2,G[hit].concat(G[hit+1]));pos(G[hit])}
 A.forEach(a=>a.x.d=a.d)}
/* each wheel gets its own gradient and filter ids, so two wheels on one page keep their own colors */
let UID=0;
/* chart glyph colors by kind (Gemini, Nov 23, global): gold for the birth chart (or event), silver for transits, blue for progressions,
   green for solar arcs. A ring takes r.color, else the color of r.kind ('natal','transit','progressed','solararc'), else the theme's
   ring colors (silver, then blue). The main chart, the innermost, keeps its gold. */
const KIND={natal:{dark:'#f5c35c',light:'#b08524'},transit:{dark:'#d6dae2',light:'#6b7280'},progressed:{dark:'#8fb8ff',light:'#2f5fb3'},solararc:{dark:'#86d9a5',light:'#2e8b57'}};
function ringCol(r,i,th,rc){return r.color||(KIND[r.kind]&&KIND[r.kind][th==='dark'?'dark':'light'])||(rc||[])[i]}
function svg(chart,opts){const u='w'+(++UID).toString(36),o=svg0(chart,opts).replace(/(id="|url\(#)(eaw(?:bz|gg|glow|bold|cb|cm|er))\b/g,'$1$2'+u);return opts&&opts.facingNorth?mirror(o):o}
/* Facing North (Gemini, Nov 22, global, for southern-hemisphere charts): in the south the Sun and Moon arc across the northern sky, so
   someone facing them sees the east on the right with the Midheaven overhead. opts.facingNorth mirrors the whole wheel left to right
   about its center (Ascendant on the right); words, degree numbers, planet glyphs and sign images are turned back so they still read.
   Planet balls (data-ph) are NOT turned back: their sunlit phases mirror with the sky, as seen facing North (Gemini, Dec 9).
   The app shows the tick box only for southern places and remembers it (after the Moon app's mirrorSVG, PR #136). */
function mirror(o){const m=o.match(/^<svg[^>]*>/);if(!m)return o;let b=o.slice(m[0].length,o.lastIndexOf('</svg>'));
 b=b.replace(/<g transform="translate\(([-\d.]+) ([-\d.]+)\)( scale\([-\d.]+\))?"/g,(q,x,y,sc)=>`<g transform="translate(${x} ${y})${sc||''} scale(-1 1)"`);
 b=b.replace(/<text([^>]*?) x="([-\d.]+)"([^>]*)>/g,(q,a,x,c)=>{if(/transform=/.test(a+c))return q;const sw=t=>t.replace(/text-anchor="(start|end)"/,(z,v)=>`text-anchor="${v==='start'?'end':'start'}"`);return `<text${sw(a)} x="${x}"${sw(c)} transform="matrix(-1 0 0 1 ${(2*x).toFixed(2)} 0)">`});
 b=b.replace(/<image([^>]*?) x="([-\d.]+)"([^>]*?) width="([-\d.]+)"/g,(q,a,x,c,w)=>/transform=|data-ph=/.test(a+c)?q:`<image${a} x="${x}"${c} width="${w}" transform="matrix(-1 0 0 1 ${(2*x+ +w).toFixed(2)} 0)"`);
 return m[0]+'<g transform="scale(-1 1)">'+b+'</g></svg>'}
function svg0(chart,opts){opts=opts||{};const T0=THEMES[opts.theme]||THEMES.light,C=opts.colors||{},T=Object.assign({},T0,C,{el:T0.el.map((c,i)=>(C.el&&C.el[i])||c)}),P=chart.pos||{},RX=chart.ret||{},cu=chart.cusps||null;
 const mix=(c,w,k)=>'#'+[1,3,5].map(j=>Math.round(parseInt(c.slice(j,j+2),16)*(1-k)+w*k).toString(16).padStart(2,'0')).join('');
 if(C.gold&&/^#[0-9a-f]{6}$/i.test(C.gold)){if(!C.goldHi)T.goldHi=mix(C.gold,255,.55);if(!C.goldLo)T.goldLo=mix(C.gold,0,.25)}   /* a picked gold keeps its shine */
 const angles=cu&&!cu.noAngles,rot=opts.rotate!=null?+opts.rotate:cu?cu[1]:0,big=!!opts.big,PINS=!!(opts.pins&&opts.pins.length),
  /* the axes to draw: the 1st and 10th cusps, or the true AS and MC given with the cusps (Whole Sign, Equal: Gemini, Nov 18, global) */
  AXA=cu&&!cu.noAxes&&!cu.hideAS?(cu.asc!=null?cu.asc:angles?cu[1]:null):null,AXM=cu&&!cu.noAxes&&!cu.hideMC?(cu.mc!=null?cu.mc:angles?cu[10]:null):null,   /* cusps.hideAS / cusps.hideMC: that angle's axis, arrow and aspects are left out (Displayed Planets, Gemini Dec 1) */   /* cusps.noAxes: no AS or MC drawn even when the true angles ride along (Natural Zodiac, Gemini Nov 29) */
 
  dAx=(a,b)=>Math.abs(n360(a-b+180)-180),onAx=l=>[AXA,AXM].some(v=>v!=null&&(dAx(l,v)<1e-6||dAx(l,v+180)<1e-6));
 const xy=(lon,r)=>{const t=rad(180+lon-rot);return [r*Math.cos(t),-r*Math.sin(t)]};
 /* bezel 199..190, then the outer ring 190..168: the zodiac (style 'signs') or the house cusps (style 'houses', no sign ring);
    optional Decans and Bounds rings with their guides (13 each), then house cusp degree / sign / minutes on the wheel
    (signs style), planets down to RH, house numbers RH..RI, aspects inside RI. Double tap makes the aspect circle large. */
 const sty=opts.ringStyle||'signs',uni=!(chart.rings&&chart.rings.some(r=>r&&r.pos)),xr=uni?[opts.decans?'dec':null,opts.bounds?'bnd':null].filter(Boolean):[];   /* Decans and Bounds only on a single wheel (Gemini, Nov 13) */
 /* Signs off (Gemini, Nov 24): the rings inside (decans, bounds, the cusp ring, the planets) move out to the outer edge, no gap */
 const RB=194.5,R0=190,R1=sty!=='houses'&&opts.signRing===false?R0:sty==='houses'&&opts.cuspRingW?R0-opts.cuspRingW:168,RX0=R1-13*xr.length,CBW=opts.cuspBand||16,RC=RX0-CBW/2,NCB=sty!=='houses'&&(!cu||opts.cuspRing===false||cu.even||cu.slice(1,13).every(c=>Math.abs(n360(c+1e-7)%30)<1e-6)),RP=sty==="houses"||NCB?RX0:RX0-CBW,RI=big?Math.min(128,RP-12):opts.hubR?opts.hubR-(opts.hubW||14):56,RH=big||opts.houseNums===false?RI:opts.hubR||70;   /* opts.houseNums:false hides the House Numbers ring; the planets take its room (Gemini, Dec 1) */   /* opts.hubR: a smaller house number ring (two planet rings trial, Gemini Nov 26: keep the size of space) */
 const glyph=opts.glyph,sign=opts.sign,ink=T.ink;
 const sg=(i,x,y,sz,col)=>sign?sign(i,x,y,sz,col):`<text x="${f(x)}" y="${f(y)}" text-anchor="middle" dominant-baseline="central" font-size="${sz}" fill="${col}">${SGN[i]}︎</text>`;
 const pg=(k,x,y,sz,col)=>{const g=glyph&&glyph(k);return g?`<g transform="translate(${f(x)} ${f(y)}) scale(${(sz/30).toFixed(3)})" fill="none" stroke="${col}" color="${col.startsWith('url')?T.gold:col}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${g}</g>`:`<text x="${f(x)}" y="${f(y)}" text-anchor="middle" dominant-baseline="central" font-size="${sz}" fill="${col}">${PGT[k]||k}︎</text>`};
 /* degree numbers (Gemini, Nov 18, global, from the Solar Return applet): sized to the sign glyphs beside them (opts.degScale, default .8 of the
   old size) and one weight lighter; planet degrees (dg) are white on a dark wheel, not the cream of the angle lines, with a thin halo in the
   wheel's background so a cusp or angle line under them never hides them (opts.degHalo:false turns the halo off) */
const txd=(T,o,s,x,y,sz,col,w,dg)=>{const k=o.degScale==null?.8:o.degScale,c=dg&&col===T.ink&&o.theme==='dark'?'#ffffff':col;
 const t=tx(s,x,y,f(sz*k),c,w?w-100:w);return dg&&o.degHalo!==false?t.replace('<text ',`<text stroke="${T.bg}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke" `):t};
/* aspect lines (Gemini, Nov 19, every chart; the Solar Return's style): the tighter the orb the thicker the line, an aspect between the
   right signs (a trine from Pisces to Scorpio) heavier than one across a sign line; trines and sextiles in the water signs' blue, squares and
   oppositions in the fire signs' red, taken from the wheel. opts.aspectStyle:'plain' keeps an app's own colors and widths; an aspect that
   already carries a width keeps it */
const ASPC={dark:{60:'#6f78d6',120:'#6f78d6',90:'#cc5a4e',180:'#cc5a4e'},light:{60:'#33408f',120:'#33408f',90:'#a8382f',180:'#a8382f'}};
function aspStyle(A,pp,dark){const pa=pp[A.a],pb=pp[A.b];if(pa==null||pb==null)return A;const ang=+A.angle,sep=Math.abs(((pa-pb)%360+540)%360-180),orb=A.orb!=null?+A.orb:Math.abs(sep-ang);
 const D=ASPECTS.find(x=>x.angle===ang),mx=A.maxOrb||(D&&D.orb)||8,t=Math.max(0,1-orb/mx),d=((Math.floor(n360(pa)/30)-Math.floor(n360(pb)/30))%12+12)%12,k=Math.round(ang/30)%12,ins=d===k||d===(12-k)%12;
 const c=ASPC[dark?'dark':'light'][ang];if(c&&!A.minor)A.color=c;if(A.width==null){const q=Math.pow(t,1.5);A.width=(A.minor?.3+.95*q:.3+1.9*q)*(ins?1:.55)}   /* Gemini, Dec 16: wide orbs much thinner (t^1.5; the edge of the orb is a hairline, exact unchanged) */A.inSign=ins;return A}
const tx=(s,x,y,sz,col,w)=>`<text x="${f(x)}" y="${f(y)}" text-anchor="middle" dominant-baseline="central" font-size="${sz}" fill="${col}" font-family="Inter,system-ui,sans-serif"${w?` font-weight="${w}"`:''}>${s}</text>`;
 const dms=l=>{const m=Math.floor(n360(l)*60+.5)%21600;return {s:Math.floor(m/1800),d:Math.floor(m/60)%30,m:m%60}};
 const rink=i=>{const v=i%2?T.rinkB:T.rinkA;return v==='el'?T.el[i%4]:v};
 /* the bezel's lightest side faces the Sun, so the day and night sides of the chart read at a glance (Gemini, Nov 13) */
 /* the Solar bezel (Gemini, Nov 19, global): the outer rim is bright gold on the Sun's side fading to dark gray on the deepest night side (colors.rim);
    the cusp ring keeps the silver Mercury-to-iron colors.bezel. A custom colors.bezel without colors.rim still recolors both. */
 const sun=P.Sun!=null?xy(P.Sun,200):[-141,-141];
 let h=`<svg class="eaw" viewBox="-200 -200 400 400" data-rh="${f(RH)}" data-rx="${f(RX0)}" width="100%" height="100%" role="img" aria-label="${(opts.label||'Chart wheel').replace(/"/g,'&quot;')}" style="font-family:Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums">`;
 const CB=[].concat(T.cuspBand||[T.band||T.house]);if(CB.length<2)CB.push(CB[0]);const BLU=opts.cuspRing==='blue',MET=opts.cuspRing!=='silver'&&!BLU,ME=sty==='houses'?R0:RX0,cIn=T.cuspInk||null,cEl=T.cuspEl||T.el;
 h+=`<defs><linearGradient id="eawbz" gradientUnits="userSpaceOnUse" x1="${f(sun[0])}" y1="${f(sun[1])}" x2="${f(-sun[0])}" y2="${f(-sun[1])}">${(C.rim||C.bezel||T.rim).map((c,i)=>`<stop offset="${[0,.3,.6,1][i]}" stop-color="${c}"/>`).join('')}</linearGradient><linearGradient id="eawcb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${CB[0]}"/><stop offset="1" stop-color="${CB[1]}"/></linearGradient><linearGradient id="eawcm" gradientUnits="userSpaceOnUse" x1="0" y1="${f(-ME)}" x2="0" y2="${f(ME)}">${T.bezel.map((c,i)=>`<stop offset="${[0,.3,.6,1][i]}" stop-color="${c}"/>`).join('')}</linearGradient><linearGradient id="eawgg" gradientUnits="userSpaceOnUse" x1="0" y1="-14" x2="0" y2="14"><stop offset="0" stop-color="${T.goldHi}"/><stop offset=".5" stop-color="${T.gold}"/><stop offset="1" stop-color="${T.goldLo}"/></linearGradient><filter id="eawglow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur in="SourceAlpha" stdDeviation="1.6" result="b"/><feFlood flood-color="${T.gold}" flood-opacity="${T.glow}"/><feComposite in2="b" operator="in" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter><filter id="eawph" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2.2"/></filter><filter id="eawph2" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation=".9"/></filter><filter id="eawbold" x="-20%" y="-20%" width="140%" height="140%"><feMorphology operator="dilate" radius="${+opts.signBold||0}"/></filter></defs><circle r="${R0}" fill="${T.bg}"/>`;
 /* bezel: a thin metal rim around the zodiac ring (after Gemini's AstroSynth wheel, Nov 13) */
 h+=`<circle r="${RB}" fill="none" stroke="url(#eawbz)" stroke-width="9"/><circle r="${RB+4.4}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width=".8"/><circle r="${R0+.4}" fill="none" stroke="#000" stroke-opacity=".5" stroke-width=".9"/>`;
 /* sign glyphs are drawn bolder on the ring and in the planet positions (Gemini, Nov 13) */
 /* sign glyphs: no extra thickening by default (Gemini, Nov 15: they looked puffy); opts.signBold adds it back */
 const sgb=(i,x,y,sz,col)=>opts.signBold?`<g filter="url(#eawbold)">${sg(i,x,y,sz,col)}</g>`:sg(i,x,y,sz,col);
 /* zodiac ring: twelve segments, alternating, with the sign glyphs (style 'signs') */
 const seg=(a0,a1,r0,r1,fill,sw)=>{const A=xy(a0,r0),B=xy(a0,r1),Cc=xy(a1,r1),D=xy(a1,r0);return `<path d="M${f(A[0])} ${f(A[1])}L${f(B[0])} ${f(B[1])}A${r1} ${r1} 0 0 0 ${f(Cc[0])} ${f(Cc[1])}L${f(D[0])} ${f(D[1])}A${r0} ${r0} 0 0 1 ${f(A[0])} ${f(A[1])}Z" fill="${fill}" stroke="${T.ringEdge}" stroke-width="${sw||.6}"/>`};
 if(sty==='houses')h+=MET?`<circle r="${R0}" fill="${T.bg}"/><circle r="${f((R0+R1)/2)}" fill="none" stroke="url(#eawcm)" stroke-width="${f(R0-R1)}"/>`:`<circle r="${R0}" fill="${T.band||T.house}"/>`+(T.inner?`<circle r="${R1}" fill="${T.inner}"/>`:'');   /* colors.inner: the house field inside a plain cusp ring (Simple chart, Gemini Dec 9) */
 else if(opts.signRing!==false)for(let i=0;i<12;i++){const A=xy(i*30,R0),B=xy(i*30,R1),Cc=xy(i*30+30,R1),D=xy(i*30+30,R0),g=xy(i*30+15,(R0+R1)/2);
  h+=`<path d="M${f(A[0])} ${f(A[1])}L${f(B[0])} ${f(B[1])}A${R1} ${R1} 0 0 0 ${f(Cc[0])} ${f(Cc[1])}L${f(D[0])} ${f(D[1])}A${R0} ${R0} 0 0 1 ${f(A[0])} ${f(A[1])}Z" fill="${T.ringFill?T.ringFill[i%T.ringFill.length]:i%2?T.ringB:T.ringA}" stroke="${T.ringEdge}" stroke-width=".6"/>`+sgb(i,g[0],g[1],14,rink(i))}
 /* Decans and Bounds rings: thin rings with each part's guide glyph (Gemini, Nov 13) */
 const XT=opts.xrTint!=null?+opts.xrTint:.33;   /* decan and bound segments take a veil of their sign's color (Gemini, Nov 24: between plain and full element color); opts.xrTint 0 = plain */
 xr.forEach((kind,j)=>{const r0=R1-13*j,r1=r0-13,parts=kind==='dec'?(DEC[opts.decans]||DEC.chaldean):(BND[opts.bounds]||BND.egyptian);
  parts.forEach(([g,a0,a1],n)=>{h+=seg(a0,a1,r0,r1,n%2?T.xrB:T.xrA,.4);if(XT>0){const si=Math.floor(n360((a0+a1)/2)/30),sc=T.ringFill?T.ringFill[si%T.ringFill.length]:T.el[si%4];h+=`<g opacity="${XT}">`+seg(a0,a1,r0,r1,sc,0)+'</g>'}const m=xy((a0+a1)/2,(r0+r1)/2);h+=pg(g,m[0],m[1],8.5,T.xrInk)})});
 h+=`<circle r="${R1}" fill="none" stroke="${T.ringEdge}" stroke-width="1"/>`+(xr.length?`<circle r="${RX0}" fill="none" stroke="${T.ringEdge}" stroke-width=".8"/>`:'')+`<circle r="${RP}" fill="none" stroke="${T.line}" stroke-width=".6"/>`;
 /* the house cusp ring: silver on a dark wheel with black cusp degrees, dark gray on a light wheel with white (Gemini, Nov 13) */
 if(sty!=='houses'&&RX0>RP)h+=`<circle r="${f((RX0+RP)/2)}" fill="none" stroke="${BLU?(T.ringA||T.band):`url(#${MET?'eawcm':'eawcb'})`}" stroke-width="${f(RX0-RP)}"/><circle r="${RP}" fill="none" stroke="${opts.cuspSep==='gold'?T.gold:T.ringEdge}" stroke-width="${opts.cuspSep==='gold'?1.6:.6}"/>`;   /* PHONE WHEEL (Gemini, Dec 20, after AstroGold): cuspRing:'blue' fills the cusp ring with the chart's own blue, cuspSep:'gold' draws a gold circle between it and the planets */
 /* the sky behind the planets (Gemini, Nov 23): opts.sky(R) returns stars, Milky Way, and constellations as SVG centered on the wheel, to fill
    the planet zone out to radius R, turned so its ecliptic longitudes match the wheel's (the app supplies it; the Device uses its own sky) */
 /* eclR: the radius where the main chart's glyphs sit, so the sky's ecliptic (and Latitude) lines up with the planets (Gemini, Nov 23) */
 const nb0=big?1:1+Math.min(2,(chart.rings||[]).filter(r=>r&&r.pos).length),H0=(RP-RH)/nb0,RING=!big&&nb0===1&&!!opts.degOnly&&(opts.latDots==null||opts.latDots==='ring'),RING2=!big&&nb0===2&&!!opts.ring2,W2=opts.ring2W||22,SKO=RING?RP-(opts.ringW||26):RING2?RP-2*W2:RP-H0*(nb0-1),
  eclR0=!big&&(opts.eclMid!==false||RING2)?(RH+SKO)/2:RP-H0*(nb0-1)-(nb0===1?(opts.eclIn||16):11),
  eclR=!big&&!RING2&&nb0===1&&opts.houseNums===false&&opts.skyEdge>0?Math.max(eclR0,SKO*opts.skyEdge):eclR0;   /* SKY FILLS (Gemini, Dec 1): with no house number ring the sky is sized so its stars reach the outer edge (opts.skyEdge = the sky's ecliptic radius over its outer radius); the ecliptic follows the sky */
 /* SKY ROOM (Gemini, Nov 24, GLOBAL): the ecliptic always sits halfway between the nearest circles inside (the house number ring) and outside
    (the zodiac ring, or the innermost added ring: decans, bounds, cusp labels, or another chart's ring). Adding rings shrinks the sky to fit that
    band instead of covering it, and the sky is clipped to the band. When the band is narrower than opts.skyMin (60), there is not room for stars
    and constellations, so they are not drawn (the ecliptic line still is). opts.eclMid:false puts the ecliptic back on the glyph ring. */
 /* GLYPH RING (Gemini, Nov 24, GLOBAL default: "definitely a go"): with Latitude balls the glyphs and degrees get their own ring on the far outside by the placement
    dashes, and the sky (ecliptic, stars, balls) moves in to the new inner circle; stars under the house number ring are lost (no planet goes there) */
 if(opts.sky&&!big&&nb0>1&&opts.skyBackdrop&&!RING2){const sk=opts.sky(RP,eclR,true);if(sk)h+=`<g pointer-events="none">${sk}</g>`}   /* SKY BACKDROP (trial, Gemini, Nov 26): with added rings the sky fills the whole planet zone behind every ring, its ecliptic on the inner chart's glyph ring */
 else if(opts.sky&&!big){const room=RING||RING2||SKO-RH>=(opts.skyMin||60),sk=opts.sky(SKO,eclR,room);if(sk)h+=`<g pointer-events="none">${sk}</g>`;if(RING2){const SV='#cfd5de',GD='#d8b25a';h+=`<circle r="${f(RP-W2/2)}" fill="none" stroke="${SV}" stroke-opacity=".13" stroke-width="${f(W2)}"/><circle r="${f(RP-1.5*W2)}" fill="none" stroke="${GD}" stroke-opacity=".13" stroke-width="${f(W2)}"/><circle r="${f(RP-W2)}" fill="none" stroke="${T.line}" stroke-width=".7"/>`}   /* each chart's glyph ring gets a faint tint: transits silver outside, natal gold inside */
 if(RING||RING2)h+=`<circle r="${f(SKO)}" fill="none" stroke="${T.line}" stroke-width=".7"/>`}
 else if(opts.sky){const sk=opts.sky(RP,eclR,true);if(sk)h+=`<g pointer-events="none">${sk}</g>`}
 if(opts.sky&&!big)h+=`<g data-eawsky="${f(rot)},${f(eclR)},${f(RH)},${f(SKO)}" style="display:none"></g>`;if(opts.sky&&!big&&opts.skyMarks){const mk=opts.skyMarks(eclR);if(mk&&mk.length)h+=`<g pointer-events="none">`+mk.map(m=>{const p=xy(m.lon,Math.max(RH+3,Math.min(SKO-3,eclR+m.sh)));return `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${m.hot?5.2:4}" fill="none" stroke="#f0cf7a" stroke-width="${m.hot?1.1:.7}" opacity="${m.hot?1:.75}"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="${m.hot?8:6.5}" fill="none" stroke="#f0cf7a" stroke-width=".4" opacity="${m.hot?.6:.35}"/>`}).join('')+'</g>'}   /* Star Info: the star(s) in the open box are ringed (Gemini, Nov 29) */   /* for star clicks (Star Info, Nov 29): the wheel's turn and sky radii */
 if(opts.moonPath&&!big&&nb0===1){let d='';for(let l=0;l<=360;l+=2){const sh=+opts.moonPath(l,eclR)||0,r=Math.max(RH+2,Math.min(SKO-.5,eclR+sh)),p=xy(l,r);d+=(l?'L':'M')+f(p[0])+' '+f(p[1])}h+=`<path d="${d}Z" fill="none" stroke="#d3d7df" stroke-width=".38" stroke-opacity=".85" pointer-events="none"><title>The Moon's path: it crosses the ecliptic at the Nodes, north of it after the North Node, south of it after the South Node</title></path>`}   /* Moon Path on the Simple wheel (Gemini, Nov 29: the button did nothing here) */
 if(opts.equator&&!big&&nb0===1){let d='',up=false;for(let l=0;l<=360;l+=2){const r=eclR+(+opts.equator(l,eclR)||0);if(r<RH+2||r>SKO-.5){up=false;continue}const p=xy(l,r);d+=(up?'L':'M')+f(p[0])+' '+f(p[1]);up=true}if(d)h+=`<path d="${d}" fill="none" stroke="#4f8dff" stroke-width=".7" stroke-opacity=".9" stroke-linejoin="round" pointer-events="none"><title>The celestial equator: Earth's equator on the sky. It crosses the ecliptic at 0 Aries and 0 Libra, the equinoxes</title></path>`}   /* EQUATOR (Gemini, Dec 15): blue, in Wheel Display beside Ecliptic and Moon Path; leaves a gap where it runs past the sky */
 if(!big)h+=`<circle r="${RH}" fill="${T.house}" stroke="${T.line}" stroke-width=".8"/>`;
 /* house cusps: lines through the planet zone, cusp degree / sign / minutes just outside the zodiac ring, numbers in the house ring */
 /* a stellium too big for its house widens the house (Gemini, Nov 24, the AstroGold way): its glyphs keep (nearly) their size, the block runs
    past the next cusp, and that cusp line bends around the block's far side. Cusp lines go in as placeholders, finished once the bands know. */
 const CUSPL={},BENT={},AXW=opts.axisWidth||1.2;   /* angular cusp lines 1.2 (Gemini, Nov 24: 1.8 was too thick beside the 0.7 cusps) */
 /* CUSP LABELS KEEP THEIR SPACE (Gemini, Dec 20, global): a cusp whose neighbors are close writes its degree, sign and minutes smaller,
    so a little room always stays between the labels on the ring; down to 55% of the full size */
 const CFIT={},NOMIN={};if(cu){const hs0=sty==='houses',CK0=(hs0?opts.cuspTextScale:opts.cuspScale)||1,rc0=hs0?(R0+R1)/2:RC,ext=(hs0?4.2*(opts.cuspGap||CK0*CK0):4.4*CK0)+(hs0?11:9.5)*CK0*1.15/rc0*57.3;
  for(let i=1;i<=12;i++){const g=Math.min(n360(cu[i%12+1]-cu[i]),n360(cu[i]-cu[(i+10)%12+1]));const ft=(g-3)/(2*ext);if(ft<1&&opts.cuspDropMin){NOMIN[i]=1;CFIT[i]=Math.max(.5,Math.min(1,(g-3)/(2*ext*.62)))}else CFIT[i]=Math.max(.5,Math.min(1,ft))}   /* opts.cuspDropMin (Gemini, Dec 20): a crowded cusp drops its arc minutes (degree rounded) and keeps its size */const one=Math.min(...Object.values(CFIT));for(const k in CFIT)CFIT[k]=one}   /* ONE SIZE (Gemini, Dec 20): when close cusps need smaller labels, every cusp label on the chart takes that same size */
 if(cu){for(let i=1;i<=12;i++){const ax=(i===1||i===4||i===7||i===10)?(angles&&!cu.even&&!((i===1||i===7)&&cu.hideAS)&&!((i===4||i===10)&&cu.hideMC))||onAx(cu[i]):false,a=xy(cu[i],RP),b=xy(cu[i],RI),a0=xy(cu[i],R1);
   const lx=ax||opts.cuspsLikeAxes;   /* opts.cuspsLikeAxes (Simple, Gemini Dec 9): every house cusp drawn like the angles */
   const hc=ax?(lx?T.axis:T.line):(opts.houseColor||(lx?T.axis:T.line)),ho=ax?1:(opts.houseOpacity??1);   /* House Color and House Opacity (Gemini, Dec 31, global, from the Observatory): the house cusps only; the AS-DS and MC-IC axes keep their own look */
   CUSPL[i]={a,b,ax,st:`stroke="${hc}" stroke-width="${ax?AXW:lx?.5:.7}"${ho!==1?` opacity="${ho}"`:''}`};h+=`\u0001C${i}\u0001<line x1="${f(a0[0])}" y1="${f(a0[1])}" x2="${f(a[0])}" y2="${f(a[1])}" stroke="${hc}" stroke-width="${ax?AXW:lx?.5:.7}" opacity="${(.35*ho).toFixed(3)}"/>`;
   /* cusp labels (Gemini, Nov 23: "Always deg on left, minutes on right"): Degree, Sign, Minutes read left to right on every cusp, as in
       AstroGold, whichever way the wheel turns (Facing North too). The 1st and 7th cusps (AS and DS) stack degree above, minutes below
       ("1st and 7th... degrees above, minutes below") */
   const hs=sty==='houses',CK=((hs?opts.cuspTextScale:opts.cuspScale)||1)*(CFIT[i]||1),rc=hs?(R0+R1)/2:RC,sp0=hs?4.2*(opts.cuspGap||CK*CK):4.4*CK,q=dms(cu[i]),e0=xy(cu[i]-sp0,rc),e1=xy(cu[i]+sp0,rc),dx=e1[0]-e0[0],dy=e1[1]-e0[1],sp=((i===1||i===7)&&!cu.even?dy<0:Math.abs(dx)>.02*Math.abs(dy)?dx<0:dy<0)?-sp0:sp0,pd=xy(cu[i]-sp,rc),
    /* the metal cusp ring is light at the top and dark at the bottom, so its text turns white past the middle */
    dk=MET&&!T.metLight&&(pd[1]+ME)/(2*ME)>.55,cI=BLU?(opts.theme==='dark'?'#ffffff':T.ink):MET?(dk?'#ffffff':'#14161b'):hs?(opts.cuspTextInk==='el'?cEl[q.s%4]:opts.cuspTextInk||null):cIn,cE=BLU?T.el:MET?(dk?ELD:ELC):hs?T.el:cEl,ps=xy(cu[i]-.1,rc),pm=xy(cu[i]+sp,rc),cc=ax?T.axis:T.soft;
   if(hs&&!(ax&&opts.ringAxes===false)){const t0=xy(cu[i],R0),t1=xy(cu[i],R1);h+=`<line x1="${f(t0[0])}" y1="${f(t0[1])}" x2="${f(t1[0])}" y2="${f(t1[1])}" stroke="${ax?T.axis:T.ringEdge}" stroke-width="${ax?1.6:.6}" opacity=".5"/>`}
   if(!NCB&&NOMIN[i]){const p1=xy(cu[i]-sp*.6,rc),p2=xy(cu[i]+sp*.45,rc);h+=txd(T,opts,Math.min(29,q.d+(q.m>=30?1:0))+'°',p1[0],p1[1],(hs?11:9.5)*CK,cI||(ax?T.axis:ink),ax&&!BLU?800:600)+sgb(q.s,p2[0],p2[1],(hs?13:10.5)*CK,cE[q.s%4])}
   else if(!NCB)h+=txd(T,opts,q.d+'°',pd[0],pd[1],(hs?11:9.5)*CK,cI||(ax?T.axis:ink),ax&&!BLU?800:600)+sgb(q.s,ps[0],ps[1],(hs?13:10.5)*CK,cE[q.s%4])+tx(String(q.m).padStart(2,'0')+'′',pm[0],pm[1],(hs?9:8)*CK,cI||cc,ax&&!BLU?700:400);   /* phone wheel (blue cusp ring): the angles are not bold, so their numbers breathe (Gemini, Dec 20) */
   if(!big&&opts.houseNums!==false){const nx=cu[i%12+1],mid=cu[i]+n360(nx-cu[i])/2,n=xy(mid,(RH+RI)/2);h+=tx(i,n[0],n[1],opts.houseNumSize||8.5,T.soft,600)}}   /* opts.houseNumSize: smaller house numbers on phones (Gemini, Dec 20) */
  /* Gemini, Nov 18 (global): arrowheads on the AS and MC ends of the angle lines, as on the Device wheel, instead of dots */
  /* an AS or MC axis that is not a cusp: its own line, across the planet zone and faintly out to the zodiac ring */
  [AXA,AXA!=null?AXA+180:null,AXM,AXM!=null?AXM+180:null].forEach(l=>{if(l==null||!(cu.asc!=null||cu.mc!=null))return;if([1,4,7,10].some(i=>dAx(cu[i],l)<1e-6&&((angles&&!cu.even)||onAx(cu[i]))))return;
   const a=xy(l,RP),b=xy(l,RI),a0=xy(l,R1);h+=`<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${T.axis}" stroke-width="${AXW}"/><line x1="${f(a0[0])}" y1="${f(a0[1])}" x2="${f(a[0])}" y2="${f(a[1])}" stroke="${T.axis}" stroke-width="${AXW}" opacity=".35"/>`});
  [[AXA,'AS'],[AXM,'MC']].forEach(([l,t])=>{if(l==null)return;const tp=xy(l,RP-1),bs=xy(l,RP-11),L=Math.hypot(tp[0],tp[1])||1,nx=-tp[1]/L*4.2,ny=tp[0]/L*4.2;
   h+=`<path d="M${f(tp[0])} ${f(tp[1])}L${f(bs[0]+nx)} ${f(bs[1]+ny)}L${f(bs[0]-nx)} ${f(bs[1]-ny)}Z" fill="${T.axis}"><title>${t}</title></path>`})
  /* ANGLE HOVER (Gemini, Dec 18, global): the AS, DS, MC and IC ends of the axes are hover targets like the planets (data-pl AS|DS|MC|IC, data-ang);
     an unseen wide stroke from the inner circle out to the zodiac ring, drawn under the planets so a planet on an angle keeps its own box. Off unless opts.angleHover, so each World turns it on once its own hover and tap handlers know AS, DS, MC and IC */
  if(opts.angleHover)[[AXA,'AS'],[AXA!=null?AXA+180:null,'DS'],[AXM,'MC'],[AXM!=null?AXM+180:null,'IC']].forEach(([l,t])=>{if(l==null)return;const a=xy(l,R1),b=xy(l,RI);
   h+=`<line class="eawang" data-pl="${t}" data-ang="1" data-lon="${n360(l).toFixed(5)}" data-ring="0" x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="#000" stroke-opacity="0" stroke-width="9" style="pointer-events:stroke;cursor:help"><title>${({AS:'Ascendant',DS:'Descendant',MC:'Midheaven',IC:'Imum Coeli'})[t]}</title></line>`})
  /* CUSP HOVER (Gemini, Dec 20, global): the other eight house cusps are hover and tap targets too (data-pl C2..C12, data-ang, data-lon), for their full place, declination and semi-arcs */
  if(opts.cuspHover&&cu&&!cu.even)for(let i=1;i<=12;i++){if(i%3===1)continue;const l=cu[i],a=xy(l,RX0),b=xy(l,RI);
   h+=`<line class="eawang" data-pl="C${i}" data-ang="1" data-lon="${n360(l).toFixed(5)}" data-ring="0" x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="#000" stroke-opacity="0" stroke-width="9" style="pointer-events:stroke;cursor:help"><title>Cusp of the ${i}th House</title></line>`}}
 else for(let i=0;i<12;i++){const a=xy(i*30,RP),b=xy(i*30,RI);h+=`<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${T.line}" stroke-width=".6"/>`}
 /* planets: a dot on the ring at the exact degree, then glyph, degree, sign and minutes toward the center */
 const pm=opts.planetColors||T.pcol||'gold',shiny=pm==='gold'&&opts.shiny!==false,col=k=>pm==='gold'?T.gold:pm==='planet'?((C.pl&&C.pl[k])||T.pl[k]||T.gold):typeof pm==='object'?(pm[k]||T.gold):T.el[Math.floor(n360(P[k])/30)%4];
 /* sign glyphs keep their own (element) colors whatever the planet colors are (Gemini, Nov 13) */
 const scol=s=>opts.signColors==='planet'?null:T.el[s%4];
 const SN=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
 /* bi- and tri-wheels (Gemini, Nov 13): chart.rings = [{pos, ret, label, color}, ...] are drawn in bands outside the main chart,
    the last one outermost; each ring's glyphs take its color so the legend dot matches. The main chart stays innermost. */
 const rings=big?[]:(chart.rings||[]).filter(r=>r&&r.pos).slice(0,2),nb=1+rings.length,H=RING2?W2:(RP-RH)/nb;
 /* TWO PLANET RINGS (trial, Gemini, Nov 26): on a biwheel each chart gets its own thin glyph ring on the outside (natal inside, transits outside),
    the sky fills everything inside them, and both charts mark their true places among the stars with circles. opts.ring2Style 'planet' colors
    every glyph and circle by planet, natal circles with a gold glow and transit circles with a silver one; otherwise natal is gold, transits silver. */
 /* PLANET TEXTURES IN GOLDEN GLOW (Gemini, Nov 29; opts.ballPic(name, ring) gives {url, ext} or null): the true-place ball becomes the
    textured, sunlit planet inside a soft golden disc; halo is the glow color (gold, or silver for transits on two planet rings) */
 const LIT=(c,t)=>{const m=/^#([0-9a-f]{6})$/i.exec(String(c));if(!m)return c;const n=parseInt(m[1],16),q=x=>Math.round(x+(255-x)*t);return '#'+[n>>16,n>>8&255,n&255].map(v=>q(v).toString(16).padStart(2,'0')).join('')};   /* a lighter tint of an aspect color: highlighted aspects glow brighter (Gemini, Nov 29) */
 const BALLD={};const TBALL=(k,ri,d,halo,tit)=>{const p=opts.ballPic&&opts.ballPic(k,ri);if(!p||!p.url)return null;const r=3.3,e=r*(p.ext||1),X=f(d[0]),Y=f(d[1]);BALLD[k+'|'+ri]={x:d[0],y:d[1],dist:p.dist};
  return `<circle cx="${X}" cy="${Y}" r="7.4" fill="${halo}" opacity=".22"/><circle cx="${X}" cy="${Y}" r="5.2" fill="${halo}" opacity=".38"/><image href="${p.url}" data-ph="1"${p.flip?` transform="matrix(-1 0 0 1 ${f(2*d[0])} 0)"`:''} x="${f(d[0]-e)}" y="${f(d[1]-e)}" width="${f(2*e)}" height="${f(2*e)}"/><circle cx="${X}" cy="${Y}" r="${f(r+.35)}" fill="none" stroke="${halo}" stroke-width=".6" opacity=".9"><title>${tit}</title></circle>`};
 const BALLS=[],R2P=RING2&&opts.ring2Style==='planet',pcK=k=>(C.pl&&C.pl[k])||T.pl[k]||T.gold;
 const RCOL=T.ringCols||[];
 /* hover: name, degree minute second, sign, retrograde, and declination when the app gives it (Gemini, Nov 16) */
 const PN={Node:'North Node',SNode:'South Node',Fortune:'Part of Fortune',Spirit:'Part of Spirit'},
  hov=(x,Pp,ri)=>{const v=n360(Pp[x.k]),t=Math.round(v*3600)%1296000,d=Math.floor(t/3600)%30,m=Math.floor(t/60)%60,sc=t%60,dc=((ri?((chart.rings||[])[ri-1]||{}).dec:chart.dec)||{})[x.k],
   rx=((ri?((chart.rings||[])[ri-1]||{}).ret:chart.ret)||{})[x.k];
   return `${PN[x.k]||x.k} ${d}° ${SN[Math.floor(t/108000)%12]} ${String(m).padStart(2,'0')}′ ${String(sc).padStart(2,'0')}″${rx?' retrograde':''}${dc!=null?` · Dec ${dc<0?'−':'+'}${Math.floor(Math.abs(dc))}°${String(Math.floor(Math.abs(dc)%1*60)).padStart(2,'0')}′`:''}`};
 const band=(Pp,RXp,t,ci,main,ri)=>{if(RING2&&!main&&opts.ring2Style!=='planet')ci='#cfd5de';const list=((ri?((chart.rings||[]).filter(r=>r&&r.pos)[ri-1]||{}).planets:chart.planets)||opts.planets||DEF_PL)   /* each chart on the wheel may show its own planets: chart.planets, rings[i].planets (Gemini, Nov 25) */.filter(k=>Pp[k]!=null).map(k=>({k,l:n360(Pp[k])}));
  const mode=big?'big':RING2?'compact':nb===1?(RP-RH<(RING||opts.centerLabels===false?75:46)?'compact':'full'):nb===2?'bi':'tri';
  /* Gemini, Nov 24: degree, sign, and minutes sit closer to the planet and to each other (still with breathing room; tightened again Nov 24 evening), freeing room for stellium cusp bends */
  const R={big:{g:140},full:{g:t-16,d:t-29.5,s:t-42.5,m:t-55,gs:22,ds:13.5,ss:13.5,ms:10.5},compact:{g:t-12,d:t-24.5,s:t-36.5,gs:19,ds:12.5,ss:12},bi:{g:t-11,d:t-25,s:t-35,gs:17,ds:11,ss:10},tri:{g:t-9,d:t-20.5,gs:14.5,ds:9.5}}[mode];
  /* opts.glyphScale (Solar Return, Gemini Nov 18: "everything smaller for breathing room"; default .85 for every chart, global) shrinks glyphs, numbers and ticks;
     opts.ticksOnDivider puts an outer ring's ticks on the circle it shares with the chart inside it, and mirrors that ring's
     stack so its glyphs sit beside their ticks (both rings' ticks on one circle, Gemini Nov 18; on by default, ticksOnDivider:false turns it off) */
  /* glyph shrink cap (Gemini, Nov 24: "How small are we willing to go?"): a crowded house shrinks its glyphs to 90% at the least; past that the house widens */
  const GMIN=opts.glyphMin||.9,GS=opts.glyphScale==null?.85:opts.glyphScale,inv=!main&&!RING2&&opts.ticksOnDivider!==false,tb=inv?t-H:t,TL=((RING&&main)||RING2?3.5:nb>1?5:6.5)*GS;
  /* degree only (Gemini, Nov 24): with stars or constellations on, the main chart shows just the degree with each planet; no sign or minutes */
  const DO=RING2||main&&!!opts.degOnly&&(mode==='full'||mode==='compact');if(DO){delete R.s;delete R.ss;delete R.m;delete R.ms}
  if(DO&&RING){R.g=t-(opts.ringG||11);R.gs=opts.ringGs||19;R.d=t-(opts.ringD||21);R.ds=opts.ringDs||9.5}
  if(RING2){R.g=t-W2*.4;R.gs=opts.ring2Gs||18;R.d=t-W2*.8;R.ds=opts.ring2Ds||9.5}   /* degrees beside each glyph, not toward the center (Gemini, Nov 26) */   /* glyph ring (Gemini, Nov 24): glyphs right by the outer edge, degrees tucked close under them */
  if(GS!==1)for(const k of ['gs','ds','ss','ms'])if(R[k])R[k]*=GS;
  if(GS!==1&&!R.gs)R.gs=17*GS;
  if(inv)for(const k of ['g','d','s','m'])if(R[k])R[k]=tb+(t-R[k]);
  /* centered units in a narrow band (Gemini, Dec 1: "plenty of room for longitudes if the pointers go away"): degree, sign, and minutes draw a little closer to the glyph so the minutes stay */
  if(main&&mode==='full'&&!RING&&!RING2&&!DO&&opts.centerLabels!==false){const pad=.62*(R.gs+R.ms),sp=R.g-R.m,room=t-RH-4-pad;if(room<sp){const k=Math.max(.82,room/sp);for(const q of ['d','s','m'])R[q]=R.g-(R.g-R[q])*k}}
  /* spacing (Gemini, Nov 16: as close as possible without overlap, so a conjunction still looks like one): the widest piece of the
     glyph stack, measured as an angle at its own radius, plus a hair; inner rings sit at a smaller radius so they get more */
  const CEN0=main&&!RING&&!(typeof RING2!=='undefined'&&RING2)&&!DO&&opts.centerLabels!==false&&(mode==='full'||mode==='compact'),SD0=CEN0?(()=>{const out=R.g+(R.gs||17)*.62,inn=mode==='full'?R.m-R.ms*.62:R.s-R.ss*.62;return Math.max(RH+2-inn,(t+RH)/2-(out+inn)/2)})():0,
   /* NO OVERLAP IN CENTERED UNITS (Gemini, Dec 1: "when there's this much space, let's avoid any font overlap"): each piece is measured at the radius it is really drawn at, after centering */
   GW=[[R.gs||17,R.g,1.1],[R.ds,R.d,1.75],[R.ss,R.s,1.1],[R.ms,R.m,1.85]].filter(a=>a[0]&&a[1]).map(([z,r,w])=>z*w/Math.max(20,r+SD0)*57.3),gap=mode==='big'?GAP.big:RING2?R.gs*1.05/R.g*57.3+.6:Math.max(...GW)+.6;
  spread(list,gap);

  /* keep each glyph and its degree stack off the cusp lines (Gemini, Nov 15: Sun on the AS, Jupiter on the DS): a planet within m
     degrees of a cusp slides to the side it is on (the open side when it sits exactly on it); its tick stays on the true degree */
  /* then relax: cusps push glyphs off their lines and glyphs push each other apart again, so moving off a cusp never lands a glyph
     on its neighbour (Gemini, Nov 16: natal Sun and Uranus overlapped on a biwheel) */
  /* CLOSE TO THE MARKER (Gemini, Dec 15, GLOBAL: "place planets closer to their markers as a general rule"): a glyph keeps off a cusp line
     only by half its own width plus a hair, measured at the radius it is drawn at, never a fixed 4-5.5 degrees; small glyphs (degree only,
     the glyph ring) now sit right beside the cusp and their tick */
  const HM=mode==='big'?99:Math.max(...GW)/2+.8;
  {const gp=gap,m=RING2?(opts.ring2Margin||3):Math.min({big:4,full:5.5,compact:5,bi:4.5,tri:4}[mode],HM),C=cu?cu.slice(1,13).map(n360):[],dd=(a,b)=>((a-b+540)%360)-180,n=list.length;
   /* STELLIUM (Gemini, Nov 18, GLOBAL): a house too full to hold its planets (Venus at 4° Leo crowded against the 2nd cusp) grows into
      the next house: the glyph held against that cusp crosses it and sits in the neighboring space, its leader line points back to the
      true degree. opts.stellium:false turns this off. No frame around the group (Gemini, Nov 23: "No need to draw this box"); opts.stelFrame:true brings it back */
   const over=()=>{const B=list.slice().sort((a,b)=>n360(a.d)-n360(b.d)),O=[];for(let i=0;i<n&&n>1;i++){const A1=B[i],A2=B[(i+1)%n];if(n360(A2.d-A1.d)<gp-.3)O.push(A1,A2)}
    /* also too full when the glyphs only fit by sitting back on a cusp line (the last relax pass pushed one there; Leo, Nov 18) */
    list.forEach(x=>{if(C.some(c=>Math.abs(dd(x.d,c))<m-.3))O.push(x)});return O.length?O:null};
   /* each try is scored by how much glyphs still overlap; the best try is the one drawn */
   const sc=()=>{const B=list.slice().sort((a,b)=>n360(a.d)-n360(b.d));let t=0;for(let i=0;i<n&&n>1;i++)t+=Math.max(0,gp-n360(B[(i+1)%n].d-B[i].d));list.forEach(x=>C.forEach(c=>{t+=Math.max(0,m-Math.abs(dd(x.d,c)))}));
    /* and as few glyphs as possible moved out of their own house */
    const hs=l=>{let b=-1,bd=361;C.forEach((c,i)=>{const e=n360(l-c);if(e<bd){bd=e;b=i}});return b};list.forEach(x=>{if(hs(x.d)!==hs(x.l))t+=1});return t};let best=null;
   for(let tries=0;tries<=n;tries++){
   if(C.length&&n*gp<330)for(let it=0;it<60;it++){let moved=false;
    list.forEach(x=>{for(const c of C){const e=dd(x.d,c);if(Math.abs(e)>=m-1e-6)continue;
     if(!x.cs){let sg=Math.sign(dd(x.l,c))||Math.sign(e);if(!sg){const o=list.filter(y=>y!==x).map(y=>dd(y.d,c));sg=o.filter(v=>v>0&&v<15).length>o.filter(v=>v<0&&v>-15).length?-1:1}x.cs={};x.cs[c]=sg}
     const sg=(x.cs[c]!=null?x.cs[c]:(x.cs[c]=Math.sign(e)||1));x.d=n360(c+sg*m);moved=true}});
    const B=list.slice().sort((a,b)=>n360(a.d)-n360(b.d));
    for(let i=0;i<n&&n>1;i++){const A1=B[i],A2=B[(i+1)%n],sp=n360(A2.d-A1.d);if(sp<gp-1e-6){const k=(gp-sp)/2;A1.d=n360(A1.d-k);A2.d=n360(A2.d+k);moved=true}}
    if(!moved)break}
   {const v=sc();if(!best||v<best.v-1e-6)best={v,ds:list.map(x=>x.d)}}
   const o=C.length&&n*gp<330&&opts.stellium!==false?over():null;if(!o)break;let flip=null;
   for(const x of o)if(x.cs)for(const c of Object.keys(x.cs)){if(Math.abs(dd(x.d,+c))<m+.5&&!(x.fl&&x.fl[c])){flip=[x,c];break}}
   if(!flip)break;const [fx,fc]=flip;fx.fl=fx.fl||{};fx.fl[fc]=1;fx.cs[fc]=-fx.cs[fc];list.forEach(x=>{x.d=x.l})}
   if(best)list.forEach((x,i)=>{x.d=best.ds[i]});
   /* a cusp push can jump a glyph past its neighbor; hand the drawn places back out in true zodiac order so glyphs never swap (Leo, Nov 18) */
   if(best&&n>1){const cut=a=>{const B=a.slice().sort((p,q)=>p-q);let w=-1,wi=0;for(let i=0;i<B.length;i++){const g=n360(B[(i+1)%B.length]-B[i]);if(g>w){w=g;wi=(i+1)%B.length}}return B.slice(wi).concat(B.slice(0,wi))};
    const L=list.slice().sort((p,q)=>p.l-q.l);let w=-1,wi=0;for(let i=0;i<n;i++){const g=n360(L[(i+1)%n].l-L[i].l);if(g>w){w=g;wi=(i+1)%n}}
    const LO=L.slice(wi).concat(L.slice(0,wi)),D=cut(list.map(x=>n360(x.d)));let k0=0,bd=1e9;for(let k=0;k<n;k++){let t=0;LO.forEach((x,i)=>{t+=Math.abs(((D[(i+k)%n]-x.l+540)%360)-180)});if(t<bd){bd=t;k0=k}}
    LO.forEach((x,i)=>{x.d=D[(i+k0)%n]})}}
  /* HOUSE LOCK (Gemini, Nov 23, GLOBAL; replaces the Nov 18 rule that let a full house grow into the next one): every planet's glyph stays
     inside its own house. A house first gives up its cusp margin; if it is still too full, that house's glyph stacks shrink (to 90% at
     most) so its planets fit between its cusps. Ticks stay on the true degree. opts.houseLock:false turns this off */
  /* ANGLE FENCES (Gemini, Dec 5, GLOBAL: Venus at 6 Cancer drawn past the IC at 18 Cancer in a whole sign chart looked like Venus in Leo):
     when the AS, DS, MC, or IC line runs through a house rather than along its cusp (whole sign, equal, Zero Aries), that line is a wall too:
     a glyph is never drawn on the far side of an angle from its true degree */
  if(cu&&opts.houseLock!==false&&mode!=='big'){const CS0=cu.slice(1,13).map(n360),FX=[AXA,AXA!=null?AXA+180:null,AXM,AXM!=null?AXM+180:null].filter(v=>v!=null).map(n360),
    CS=CS0.concat(FX.filter(a=>CS0.every(c=>Math.abs(((a-c+540)%360)-180)>.5))).sort((a,b)=>a-b),NB=CS.length,hs=l=>{let b=-1,bd=361;CS.forEach((c,i)=>{const e=n360(l-c);if(e<bd){bd=e;b=i}});return b},
    mg=RING2?(opts.ring2Margin||3):Math.min({full:5.5,compact:5,bi:4.5,tri:4}[mode]||4,HM),HG={};list.forEach(x=>{x.sc=1;(HG[hs(x.l)]=HG[hs(x.l)]||[]).push(x)});
   const lay=(g0,k)=>{const g=g0.slice(),c0=CS[k],wid=n360(CS[(+k+1)%NB]-c0),n2=g.length;g.sort((p,q)=>n360(p.l-c0+wid/2)-n360(q.l-c0+wid/2));   /* a planet just outside the house (cusp hugger) sorts to the near end */
    const raw=(wid-.8)/(n2*gap),blk=(raw<.6||(raw<.85&&n2>=4))&&n2>=3&&main&&(mode==='full'||mode==='compact'||mode==='bi')&&opts.stellium!==false,fz=FX.some(f=>Math.abs(((f-c0+540)%360)-180)<.6||Math.abs(((f-c0-wid+540)%360)-180)<.6),sc=Math.max(fz&&n2>1&&!blk?Math.min(GMIN,.62):GMIN,Math.min(1,raw)),gp=gap*sc,mh=Math.max(gp/2+.4,Math.min(mg,(wid-(n2-1)*gp)/2)),lo=mh,hi=wid-mh,P=g.map(x=>{const v=n360(x.l-c0);return v>wid+(360-wid)/2?v-360:v});
    /* TIGHT ONES MOVE, LONE ONES STAY (Gemini, Dec 31: "Mercury and Sun glyphs closer to one another and right of their ticks so Moon can be
       aligned with hers"): glyphs at least gp apart in zodiac order, as close to their true degrees as can be, where a glyph in a tight knot
       (a true neighbour within 3 degrees) weighs 1 and a lone glyph weighs 40, so a knot slides off its ticks as a compact group and a lone
       glyph keeps its own tick. Weighted pool-adjacent-violators on E = D - i*gp, then kept inside the house */
    const Wt=P.map((v,i)=>Math.min(i>0?v-P[i-1]:Infinity,i<n2-1?P[i+1]-v:Infinity)<Math.min(3,gp)?1:40),
     GQ=P.map((v,i)=>i&&DO&&v-P[i-1]<Math.min(3,gp)?gp*.82:gp),CU=[];GQ.forEach((q,i)=>CU.push(i?CU[i-1]+q:0));   /* with degrees only, a tight pair sits a little closer (Gemini, Dec 31: "closer to one another"); full stacks keep their room so minutes never touch */
    const blks=[];P.forEach((v,i)=>{blks.push({s:(v-CU[i])*Wt[i],w:Wt[i],n:1});while(blks.length>1&&blks[blks.length-2].s/blks[blks.length-2].w>blks[blks.length-1].s/blks[blks.length-1].w){const b=blks.pop(),a2=blks[blks.length-1];a2.s+=b.s;a2.w+=b.w;a2.n+=b.n}});
    const hiE=hi-CU[n2-1];let D=[];blks.forEach(b=>{const e=b.s/b.w;for(let j=0;j<b.n;j++)D.push(e)});
    D=hiE<lo?P.map((v,i)=>n2>1?lo+i*(hi-lo)/(n2-1):(lo+hi)/2):D.map((e,i)=>Math.min(Math.max(e,lo),hiE)+CU[i]);
    if(D[0]<lo){const sp=n2>1?(hi-lo)/(n2-1):0;D=D.map((v,i)=>n2>1?lo+i*sp:(lo+hi)/2)}
    return {g,D,sc,blk,c0,cost:g.reduce((t,x,i)=>t+Math.abs(D[i]-P[i]),0)}};
   /* CUSP HUGGERS (Gemini, Dec 15: Mercury at 27 Sag just past the 6th cusp pushed the Sun onto Lilith's marker and Mercury onto the Sun's):
      a planet within 1.5 degrees of its house cusp may be drawn just across that cusp, in the neighbor house, when that moves the glyphs
      less off their true degrees overall and the glyph still lands in its own sign. Its tick stays on the true degree. opts.cuspHug:false turns it off */
   if(opts.cuspHug!==false&&NB>1){const HUG=1.5,sgn=v=>Math.floor(n360(v)/30);
    for(const x of list.slice()){const k=hs(x.l),c0=CS[k],c1=CS[(k+1)%NB],a=n360(x.l-c0),z=n360(c1-x.l),own=HG[k];if(own.length<2)continue;
     const to=a<=HUG?(k-1+NB)%NB:z<=HUG?(k+1)%NB:null;if(to==null)continue;const nb=HG[to]||[],rest=own.filter(y=>y!==x);
     const before=lay(own,k).cost+(nb.length?lay(nb,to).cost:0),L2=lay(nb.concat([x]),to),after=(rest.length?lay(rest,k).cost:0)+L2.cost,xi=L2.g.indexOf(x);
     if(after<before-1&&sgn(L2.c0+L2.D[xi])===sgn(x.l)){HG[k]=rest;HG[to]=nb.concat([x])}}}
   for(const k of Object.keys(HG)){if(!HG[k].length)continue;const {g,D,sc,blk,c0}=lay(HG[k],+k);g.forEach((x,i)=>{x.d=n360(c0+D[i]);x.sc=sc;x.blk=blk;x.fz=sc<GMIN})}   /* FENCED SQUEEZE (Leo, Dec 15): a slot between a cusp and an angle line too narrow for its glyphs (Neptune 1 and Saturn 8 Aries under an MC at 11 Aries) lets those glyphs shrink below the 90% floor, to 62% at most, so they sit side by side instead of on top of each other */
   /* glyphs pulled back into their house can now crowd a neighbor house's glyph across the cusp; the margins above keep them apart */}
  if(cu&&opts.stellium!==false&&list.length>2){const dd=(a,b)=>((a-b+540)%360)-180,mm=Math.min({big:4,full:5.5,compact:5,bi:4.5,tri:4}[mode],HM),CS=cu.slice(1,13).map(n360),hs=l=>{let b=-1,bd=361;CS.forEach((c,i)=>{const e=n360(l-c);if(e<bd){bd=e;b=i}});return b};
   const B=list.slice().sort((a,b)=>n360(a.d)-n360(b.d)),n=B.length;let w=-1,wi=0;for(let i=0;i<n;i++){const g=n360(B[(i+1)%n].d-B[i].d);if(g>w){w=g;wi=(i+1)%n}}
   const S=B.slice(wi).concat(B.slice(0,wi)),G=[[S[0]]];for(let i=1;i<n;i++){const sp=n360(S[i].d-S[i-1].d),cx=CS.some(c=>n360(c-S[i-1].d)<sp);if(sp<gap*1.35||(cx&&sp<gap+2*mm+.5))G[G.length-1].push(S[i]);else G.push([S[i]])}
   const rr=[[R.g,R.gs||17*GS],[R.d,R.ds],[R.s,R.ss],[R.m,R.ms]].filter(a=>a[0]&&a[1]),ro=Math.max(...rr.map(a=>a[0]+a[1]*.62)),ri0=Math.min(...rr.map(a=>a[0]-a[1]*.62));
   /* STELLIUM BLOCK (proposal, Gemini Nov 23, after AstroGold; opts.stellium:'block'): three or more crowded planets are drawn as a block
      of parallel rows, one row per planet (glyph, degree, sign, minutes), all pointing toward the center along the group's middle angle and
      stacked shoulder to shoulder in zodiac order, kept inside the planets' own house when it fits; each glyph's tick still marks its true
      degree with a thin leader, and the block is framed */
   if(main&&(mode==='full'||mode==='compact'||mode==='bi'))for(const g of Object.values(list.reduce((o,x)=>{(o[hs(x.l)]=o[hs(x.l)]||[]).push(x);return o},{}))){if(g.length<3||!(opts.stellium==='block'||g.some(x=>x.blk)))continue;
     /* rows follow the rim like AstroGold's (Gemini, Nov 23, from the Feb 1962 Aquarius stellium): every row points at the center along the
        block's middle angle, its glyph sits on the glyph circle (a staircase, not a box), and rows shrink until the whole stack fits between the
        house's cusps, so no planet ever looks like it is in the next house */
     const hk=hs(g[0].l),c0=CS[hk],wid=n360(CS[(hk+1)%12]-c0);g.sort((p,q)=>n360(p.l-c0)-n360(q.l-c0));
     const n2=g.length,rh0=(R.gs||17*GS)*1.06,Ln=ro-ri0,lim=Math.max(1,wid/2-1.2),
      spanA=rh=>{const k=rh/rh0,rO=R.g+(ro-R.g)*k,om=(n2-1)/2*rh+rh*.55;if(om>=rO*.9)return 99;const sq=Math.sqrt(rO*rO-om*om);return Math.max(Math.asin(om/rO),Math.atan2(om,Math.max(1,sq-Ln*k)))*57.3};
     let rowH=rh0;while(rowH>rh0*GMIN+1e-9&&spanA(rowH)>lim)rowH=Math.max(rh0*GMIN,rowH*.98);const over=spanA(rowH)>lim;   /* at most 10% smaller (GMIN); past that the house widens */
     const hwA=spanA(rowH)+1.2,ca=c0+g.reduce((s0,x)=>s0+n360(x.l-c0),0)/n2;let c2=ca;
     if(wid>=2*hwA){const e0=ca-c0;if(e0<hwA)c2=c0+hwA;else if(e0>wid-hwA)c2=c0+wid-hwA}else{const AN=[0,3,6,9],aS=AN.includes(hk)&&(angles&&!cu.even),aE=AN.includes((hk+1)%12)&&(angles&&!cu.even);c2=aS&&!aE?c0+hwA:aE&&!aS?c0+wid-hwA:c0+wid/2;
       /* Gemini, Nov 24: bent cusps must never cross; if keeping clear of the angle would bend two or more other cusps, center the block on
          its house and let the angle bend too */
       if(aS!==aE&&CS.filter(cv=>Math.abs(dd(cv,c2))<hwA-.05).length>=2)c2=c0+wid/2}
     /* too big for the house (Gemini, Nov 24): the AS and MC lines bend as little as possible, so when one of the house's cusps is an angle the
        block keeps clear of it and runs on into the next house instead (only that ordinary cusp bends); otherwise it is centered and both bend */
     const t=rad(180+c2-rot),v=[-Math.sin(t),-Math.cos(t)],hr=rowH/2,kk=rowH/rh0,rO=R.g+(ro-R.g)*kk,rI=R.g-(R.g-ri0)*kk;
     g.forEach((x,i)=>{const o=(i-(n2-1)/2)*rowH;x.bk={c:c2,o,v,sh:rO-Math.sqrt(Math.max(0,rO*rO-o*o))};x.sc=kk});
     const ptA=(x,r,dt)=>{const p0=xy(c2,r-x.bk.sh);return [p0[0]+v[0]*(x.bk.o+dt),p0[1]+v[1]*(x.bk.o+dt)]},OU=[],IN=[];
     g.forEach(x=>{OU.push(ptA(x,rO+1,-hr),ptA(x,rO+1,hr));IN.push(ptA(x,rI-2,-hr),ptA(x,rI-2,hr))});
     if(over){g.forEach(x=>{x.bk.over=1});
      /* every cusp that crosses the block bends around it (Gemini, Nov 24: both sides of a stellium when needed, and the crowded houses of
         far-north charts): the cusp runs parallel along the edge between the rows on either side of its degree, so each planet stays in
         its own house. Before the first row or after the last it hugs that row (Mars side, Sun side). */
      CS.forEach((cv,j)=>{const e=dd(cv,c2);if(Math.abs(e)>=hwA-.05)return;const k=g.filter(x=>dd(x.l,cv)<0).length,
       z=g[Math.min(n2-1,Math.max(0,k===0?0:k-1))],ob=k===0?g[0].bk.o-hr*.5:k===n2?g[n2-1].bk.o+hr*.5:(g[k-1].bk.o+g[k].bk.o)/2,NB=[g[Math.max(0,k-1)],g[Math.min(n2-1,k)]],
       q=r=>{const p0=xy(c2,r-z.bk.sh);return [p0[0]+v[0]*ob,p0[1]+v[1]*ob]};BENT[j+1]={far:[q(rO),q(rI)],all:OU.concat(IN),edge:k===0||k===n2,
        near:NB.map(x=>{const r=R.g-(R.g-(R.g+(mode==='full'?10:7)*GS))*kk,p0=xy(c2,r-x.bk.sh);return [p0[0]+v[0]*x.bk.o,p0[1]+v[1]*x.bk.o]}),lifts:g.map(x=>{const r=R.g-(R.g-(R.g+(mode==='full'?10:7)*GS))*kk,p0=xy(c2,r-x.bk.sh);return [xy(x.l,tb-TL),[p0[0]+v[0]*x.bk.o,p0[1]+v[1]*x.bk.o]]})}})}
     if(opts.stelFrame)h+=`<path class="eaw-stel" d="M${OU.concat(IN.reverse()).map(p0=>f(p0[0])+' '+f(p0[1])).join('L')}Z" fill="${T.soft}" fill-opacity=".06" stroke="${T.soft}" stroke-opacity=".55" stroke-width=".7" stroke-linejoin="round"/>`}
   if(list.some(x=>x.bk)&&(opts.houseLock===false||!cu||list.some(x=>x.bk&&x.bk.over))){const BK=[];   /* with the house lock every block already sits inside its own house */list.forEach(x=>{if(x.bk&&!BK.some(b=>b.c===x.bk.c))BK.push({c:x.bk.c,hw:Math.asin(Math.min(1,(Math.abs(x.bk.o)+(R.gs||17*GS)*.53*2)/R.g))*57.3})});
    list.forEach(x=>{if(x.bk)return;BK.forEach(b=>{const hw2=Math.max(...list.filter(y=>y.bk&&y.bk.c===b.c).map(y=>Math.asin(Math.min(1,(Math.abs(y.bk.o)+(R.gs||17*GS)*.6)/(R.m||R.s||R.d||R.g)))*57.3))+gap*.5,e=dd(x.d,b.c);if(Math.abs(e)<hw2)x.d=n360(b.c+(Math.sign(e)||1)*hw2)})})
    /* glyphs pushed aside by a block keep their spacing from each other, in zodiac order (Anu, Nov 24: Mercury and the Node landed on one spot) */
    BK.forEach(b=>{[1,-1].forEach(sg=>{const S=list.filter(x=>!x.bk&&Math.sign(dd(x.d,b.c))===sg&&Math.abs(dd(x.d,b.c))<90).sort((p,q)=>Math.abs(dd(p.d,b.c))-Math.abs(dd(q.d,b.c)));for(let i=1;i<S.length;i++){const e0=Math.abs(dd(S[i-1].d,b.c)),e1=Math.abs(dd(S[i].d,b.c));if(e1>=e0+gap)continue;const x=S[i],kx=hs(x.l);let tg=n360(b.c+sg*(e0+gap));
     /* Leo, Nov 24: never push a glyph past its house's cusp; shrink the gap to fit (down to GMIN), else stop it just inside the cusp */
     if(hs(x.d)===kx&&hs(tg)!==kx){const t2=n360(b.c+sg*(e0+gap*GMIN));tg=hs(t2)===kx?t2:n360(sg>0?CS[(kx+1)%12]-gap*GMIN*.5:CS[kx]+gap*GMIN*.5);x.sc=Math.min(x.sc||1,GMIN)}
     x.d=tg}})})}
   for(const g of G){if(opts.stellium==='block'||g.some(x=>x.bk)||g.length<3||!g.some(x=>hs(x.d)!==hs(x.l)))continue;const a0=g[0].d-gap*.5,a1=a0+n360(g[g.length-1].d-g[0].d)+gap,lg=a1-a0>180?1:0;
    const p0=xy(a0,ro),p1=xy(a1,ro),p2=xy(a1,ri0),p3=xy(a0,ri0);
    if(opts.stelFrame)h+=`<path class="eaw-stel" d="M${f(p0[0])} ${f(p0[1])}A${f(ro)} ${f(ro)} 0 ${lg} 0 ${f(p1[0])} ${f(p1[1])}L${f(p2[0])} ${f(p2[1])}A${f(ri0)} ${f(ri0)} 0 ${lg} 1 ${f(p3[0])} ${f(p3[1])}Z" fill="${T.soft}" fill-opacity=".06" stroke="${T.soft}" stroke-opacity=".55" stroke-width=".7" stroke-linejoin="round"/>`}}
  /* OUT OF MANY, ONE (Gemini, Nov 24, GLOBAL): when any glyph on a ring has to shrink, every planet on that ring shrinks by the same
     amount, so the wheel keeps one glyph size; never below GMIN (90%). opts.oneSize:false lets each house shrink on its own */
  if(opts.oneSize!==false&&list.length){const m=Math.max(GMIN,Math.min(...list.map(x=>x.sc||1)));if(m<1)list.forEach(x=>{if(!x.fz)x.sc=m})}
  /* Latitude (Gemini, Nov 23): opts.latShift(name, eclR) moves each planet's glyph stack in or out from the ecliptic by its latitude (one chart only) */
  if(main&&nb===1&&opts.latShift)list.forEach(x=>{x.ls=+opts.latShift(x.k,eclR)||0});
  if(RING2)list.forEach(x=>{x.ls=opts.latShiftFor?+opts.latShiftFor(ri||0,x.k,eclR)||0:0});
  const cf=R2P?pcK:main?col:()=>ci,sh=main&&shiny,at=(x,r)=>{if(!x.bk)return xy(x.d,r);r=R.g-(R.g-r)*(x.sc||1);const p0=xy(x.bk.c,r-x.bk.sh);return [p0[0]+x.bk.v[0]*x.bk.o,p0[1]+x.bk.v[1]*x.bk.o]};
  list.forEach(x=>{const q=dms(x.l),c=cf(x.k),rx=RXp[x.k],sd=inv?1:-1;
   /* a short tick, not a dot, marks the exact placement (Gemini, Nov 15: global) */
   {const k0=xy(x.l,tb),k1=xy(x.l,tb+sd*TL),kc=String(c).startsWith('url')?T.gold:c;h+=`<line x1="${f(k0[0])}" y1="${f(k0[1])}" x2="${f(k1[0])}" y2="${f(k1[1])}" stroke="${kc}" stroke-width="${f((nb>1?1.4:1.8)*(.4+.6*GS))}" stroke-linecap="${opts.ticksOnDivider!==false&&nb>1?'butt':'round'}"/>`}
   let g=at(x,R.g),SD=0,lift='';const xk=x.sc||1,gs=(R.gs||17*GS)*xk,CEN=main&&!RING&&!RING2&&!DO&&opts.centerLabels!==false&&(mode==='full'||mode==='compact'),LAT=!CEN&&(RING2||(x.ls!=null||DO)&&main&&(mode==='full'||mode==='compact'));if(LAT&&x.ls==null)x.ls=0;
   /* ONE UNIT, CENTERED (Gemini, Dec 1, global): with no sky ring, each glyph and its longitude (degree, sign, minutes) are one block, centered in the space between the outer ring's inner edge (Signs or Cusps, whichever borders the planets) and the House numbers ring */
   if(CEN){const out=R.g+gs*.62,inn=mode==='full'?R.m-R.ms*xk*.62:R.s-R.ss*xk*.62;SD=Math.max(RH+2-inn,(t+RH)/2-(out+inn)/2);g=at(x,R.g+SD)}   /* with stars on and Latitude off, every glyph sits on the ecliptic, In Zodiaco (Gemini, Nov 24) */
   /* LATITUDE (Gemini, Nov 24: "let's try only moving the glyph"): with Latitude on, only the glyph moves to its true place among the stars,
      measured out (north) or in (south) from the halfway ecliptic. Its degree, sign, and minutes keep their row but drop to just outside the
      house number ring, out of the glyphs' way, joined to the glyph by a thin dotted lift. A glyph that would leave the room stops at the edge
      with a small arrow pointing farther (Pluto, far north of the ecliptic). */
   if(LAT&&(RING||RING2)){const TRR=eclR+x.ls,tr=Math.max(RH+2,Math.min(SKO-.5,TRR)),d=xy(x.l,tr),bc=String(c).startsWith('url')?T.gold:c,halo=main?T.gold:(ci||T.soft);if(RING2)BALLS.push({x:d[0],y:d[1],k:x.k,main});
    lift=TBALL(x.k,ri||0,d,R2P?halo:(main?T.gold:halo),`${x.k}: true place among the stars`)||(R2P?`<circle cx="${f(d[0])}" cy="${f(d[1])}" r="5.6" fill="${halo}" opacity=".28"/><circle cx="${f(d[0])}" cy="${f(d[1])}" r="3.9" fill="none" stroke="${halo}" stroke-width="1.1"/><circle cx="${f(d[0])}" cy="${f(d[1])}" r="2.5" fill="${bc}"><title>${x.k}${main?'':' ('+((rings[(ri||1)-1]||{}).label||'outer chart')+')'}: true place among the stars</title></circle>`:`<circle cx="${f(d[0])}" cy="${f(d[1])}" r="5.2" fill="${bc}" opacity=".22"/><circle cx="${f(d[0])}" cy="${f(d[1])}" r="3.4" fill="${bc}" opacity=".35"/><circle cx="${f(d[0])}" cy="${f(d[1])}" r="2.2" fill="${bc}"><title>${x.k}: true place among the stars</title></circle>`);
    if(TRR>SKO-.5||TRR<RH+2){const o=TRR>SKO?1:-1,t0=xy(x.l,tr+o*5.5),t1=xy(x.l,tr+o*9.5),ux=(t1[0]-t0[0])/4,uy=(t1[1]-t0[1])/4,w=2.4;lift+=`<path d="M${f(t1[0])} ${f(t1[1])}L${f(t0[0]-uy*w)} ${f(t0[1]+ux*w)}L${f(t0[0]+uy*w)} ${f(t0[1]-ux*w)}Z" fill="${bc}" opacity=".9"><title>${x.k} is farther ${o>0?'north':'south'} of the ecliptic than the wheel shows</title></path>`}}
   else if(LAT){const inn=DO?R.d:mode==='full'?R.m:R.s,innS=(DO?R.ds:mode==='full'?R.ms:R.ss)*xk;SD=RH+innS*.62+2-inn;
    const top=R.d+SD+R.ds*xk*.6,TRR=eclR+x.ls,rr=opts.latDots&&DO?Math.min(SKO-2,TRR)-gs*.82:TRR,lo=DO?RH+(R.g-R.d)+R.ds*xk*.6+1:top+gs*.62+1,hi=opts.latEdge==="ring"?RP-gs*.62:SKO-1.5,rc=Math.max(lo,Math.min(hi,rr)),
     raw=r=>{if(!x.bk)return xy(x.d,r);const p0=xy(x.bk.c,r-x.bk.sh);return [p0[0]+x.bk.v[0]*x.bk.o,p0[1]+x.bk.v[1]*x.bk.o]};
    if(DO)SD=rc-R.g;   /* degree only: the degree rides just under its glyph, so no lift is needed; no pointer lines to the ticks either (Gemini, Nov 24: degree and order make it obvious) */
    g=raw(rc);if(opts.latDots&&DO){const tr=Math.min(SKO-2,TRR),d=xy(x.l,tr),bc=String(c).startsWith('url')?T.gold:c;lift+=TBALL(x.k,ri||0,d,T.gold,`${x.k}: true place among the stars`)||(`<circle cx="${f(d[0])}" cy="${f(d[1])}" r="5.2" fill="${bc}" opacity=".22"/><circle cx="${f(d[0])}" cy="${f(d[1])}" r="3.4" fill="${bc}" opacity=".35"/><circle cx="${f(d[0])}" cy="${f(d[1])}" r="2.2" fill="${bc}"><title>${x.k}: true place among the stars</title></circle>`)}   /* Latitude balls (Gemini, Nov 24, mockup): a glowing ball at the true place among the stars, the glyph just inside it, no pointer lines */
    if(x.k==='Pluto'&&rc===rr&&!opts.latDots&&opts.plutoAnchor!==false)g=[g[0],g[1]+gs*.28];   /* Pluto's circle (the top of the glyph) marks the true spot (Gemini, Nov 24) */if(!DO&&rc-gs*.6-top>2){const a=raw(rc-gs*.6),b=raw(top);lift=`<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${c}" stroke-width=".5" opacity=".4"/>`}   /* solid and faint, never dashed (Gemini, Dec 31, global, from the Observatory) */
    x._top=raw(rc+gs*.6);
    if(rr>hi+.5||rr<RH){const o=rr>hi?1:-1,t0=raw(rc+o*gs*.62),t1=raw(rc+o*gs*1.02),L=Math.hypot(t1[0]-t0[0],t1[1]-t0[1])||1,ux=(t1[0]-t0[0])/L,uy=(t1[1]-t0[1])/L,w=gs*.22;
     lift+=`<path d="M${f(t1[0])} ${f(t1[1])}L${f(t0[0]-uy*w)} ${f(t0[1]+ux*w)}L${f(t0[0]+uy*w)} ${f(t0[1]-ux*w)}Z" fill="${String(c).startsWith('url')?T.gold:c}" opacity=".9"><title>${x.k} is farther ${rr>hi?'north':'south'} of the ecliptic than the wheel shows</title></path>`}}
   if(LAT){const t2=xy(x.l,tb+sd*TL),e=x._top;h+=lift?`<g class="eawlift" data-pl="${x.k}" data-ring="${ri||0}" data-bk="${x.k}|${ri||0}" style="cursor:pointer">${lift}</g>`:''}   /* Gemini, Nov 29: a click on a planet's true place among the stars opens Planet Info, like its glyph */
   /* no pointer lines anywhere (Gemini, Dec 1, global): the ticks on the ring are all we need */
   /* NO POINTERS (Gemini, Dec 1, global): the long lines from a glyph to its ring tick are gone; the position dashes show the spot */
   h+=`<g class="eawp" data-pl="${x.k}" data-ring="${ri||0}"><title>${hov(x,Pp,ri)}</title><circle class="eawhit" cx="${f(g[0])}" cy="${f(g[1])}" r="${f(gs*.62)}" fill="#000" fill-opacity="0" pointer-events="all"/>`+(sh?`<g filter="url(#eawglow)">${pg(x.k,g[0],g[1],gs,'url(#eawgg)')}</g>`:(main&&pm==='planet'&&T.glow>.5&&C.glow!==0&&!String(c).startsWith('url')?(gc=>`<g opacity=".5" filter="url(#eawph)">${pg(x.k,g[0],g[1],gs,gc)}</g><g opacity=".5" filter="url(#eawph2)">${pg(x.k,g[0],g[1],gs,gc)}</g>`)(PGL[x.k]||c):'')+pg(x.k,g[0],g[1],gs,c));
   /* Gemini, Dec 16: a clear disc behind each glyph catches clicks in the glyph's gaps, so Planet Info opens as easily from the glyph as from the planet */
   if(DO){let d=at(x,R.g-Math.max(R.g-R.d,gs*.56+R.ds*xk*.62)+SD);if(RING2){   /* degrees beside the glyph when its neighbor leaves room (Gemini, Nov 26), on the later-degree side first; in a crowded run they tuck under the glyph */
     const need=(gs*.5+R.ds*xk*1.3+gs*.5)/R.g*57.3,ds=list.filter(y=>y!==x).map(y=>((y.d-x.d+540)%360)-180),nx=Math.min(360,...ds.filter(v=>v>=0)),pv=Math.min(360,...ds.filter(v=>v<0).map(v=>-v)),side=nx>=need?1:pv>=2*need?-1:0;   /* the earlier side only when the earlier neighbor's own degree can't be there too (Leo, Dec 15) */
     if(side){const a=at(x,R.g),b=xy(x.d+side,R.g),c0=xy(x.d,R.g),tx0=b[0]-c0[0],ty0=b[1]-c0[1],L=Math.hypot(tx0,ty0)||1,o=gs*.5+R.ds*xk*.62;d=[a[0]+tx0/L*o,a[1]+ty0/L*o]}}   /* degree only rounds: 30 minutes or more goes up (Gemini, Nov 24), held at 29 so it never reads as the next sign */h+=txd(T,opts,Math.min(29,q.d+(q.m>=30?1:0))+'°',d[0],d[1],R.ds*xk,rx?T.ret:ink,700,1)}
   else if(mode==='full'){const d=at(x,R.d+SD),s2=at(x,R.s+SD),m=at(x,R.m+SD);h+=txd(T,opts,q.d+'°',d[0],d[1],R.ds*xk,rx?T.ret:ink,700,1)+sgb(q.s,s2[0],s2[1],R.ss*xk,scol(q.s)||c)+tx(String(q.m).padStart(2,'0')+'′',m[0],m[1],R.ms*xk,rx?T.ret:opts.theme==='dark'?'#ffffff':ink,500)}   /* minutes in the same ink as the degrees (white on dark wheels), with more room between degree, sign and minutes (Gemini, Dec 20, global) */
   else if(mode==='bi'||mode==='compact'){const d=at(x,R.d+SD),s2=at(x,R.s+SD);h+=txd(T,opts,Math.min(29,q.d+(q.m>=30?1:0))+'°',d[0],d[1],R.ds*xk,rx?T.ret:ink,700,1)+sgb(q.s,s2[0],s2[1],R.ss*xk,scol(q.s)||c)}
   else if(mode==='tri'){const d=xy(x.d,R.d);h+=txd(T,opts,Math.min(29,q.d+(q.m>=30?1:0))+'°',d[0],d[1],R.ds*xk,rx?T.ret:ink,700,1)}
   else if(rx){const d=xy(x.d,R.g-12);h+=tx('℞',d[0],d[1],7,T.ret,700)}
   h+='</g>'});return list};
 rings.forEach((r,i)=>{const t=RP-H*(rings.length-1-i);h+=`<circle r="${f(t-H)}" fill="none" stroke="${T.line}" stroke-width=".6"/>`;band(r.pos,r.ret||{},t,ringCol(r,i,opts.theme,RCOL)||T.soft,false,i+1)});
 const L=band(P,RX,RP-H*rings.length,null,true);
 /* MEETINGS (Gemini, Nov 26: "special large silver-gold gradient indicators for transiting occultations"): when a transit's circle lands on
    a natal circle among the stars (closer than opts.meetPx, 6), a large ring shading from silver to gold surrounds the pair so neither hides the other */
 if(RING2&&opts.meetings!==false){const MP=opts.meetPx||6,TN=(chart.rings||[]).filter(r=>r&&r.pos)[0]||{};let mh='';
  BALLS.filter(b=>!b.main&&!(TN.noMeet||[]).includes(b.k)).forEach(t=>BALLS.filter(b=>b.main).forEach(n=>{const dd=Math.hypot(t.x-n.x,t.y-n.y);if(dd>=MP)return;   /* rings[i].noMeet: slow bodies of a progressed or arc ring (Gemini, Dec 18) */
   const cx=(t.x+n.x)/2,cy=(t.y+n.y)/2,ux=dd>.3?(t.x-n.x)/dd:1,uy=dd>.3?(t.y-n.y)/dd:0;
   mh+=`<g class="eaw-meet"><title>${(TN.label||'Transits')} ${t.k} meets natal ${n.k} among the stars</title><circle cx="${f(cx)}" cy="${f(cy)}" r="11" fill="url(#eawmeetg)" opacity=".22"/><circle cx="${f(cx)}" cy="${f(cy)}" r="8.6" fill="none" stroke="url(#eawmeets)" stroke-width="1.8"/>`+
    (opts.ballPic?(TBALL(n.k,0,[cx-ux*3.6,cy-uy*3.6],T.gold,`natal ${n.k}`)||'')+(TBALL(t.k,1,[cx+ux*3.6,cy+uy*3.6],'#cfd5de',`${TN.label||'Transits'} ${t.k}`)||''):'')+(opts.ballPic?'':`<circle cx="${f(cx-ux*2.3)}" cy="${f(cy-uy*2.3)}" r="2.4" fill="${T.gold}"/><circle cx="${f(cx+ux*2.3)}" cy="${f(cy+uy*2.3)}" r="2.4" fill="#e4e8ee"/>`)+'</g>'}));
  if(mh)h+=`<defs><radialGradient id="eawmeetg"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="${T.gold}"/><stop offset="1" stop-color="${T.gold}" stop-opacity="0"/></radialGradient><linearGradient id="eawmeets" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef1f5"/><stop offset=".5" stop-color="#b9c0ca"/><stop offset="1" stop-color="${T.gold}"/></linearGradient></defs>`+mh}
 /* aspect circle: tap for the next aspect set, double tap to make it large */
 const pp={};L.forEach(x=>pp[x.k]=x.l);if(angles){const tA=cu.asc!=null?cu.asc:cu.even?null:cu[1],tM=cu.mc!=null?cu.mc:cu.even?null:cu[10];if(tA!=null&&!cu.hideAS)pp.AS=n360(tA);if(tM!=null&&!cu.hideMC)pp.MC=n360(tM)}   /* ASPECT POINTS (Gemini, Nov 30, global rule): aspects go to the true AS and MC only; a Whole Sign house cusp (the Whole Sign 10th) is never a chart point. Without the true angles, an even (Whole Sign) chart gets no AS or MC aspects. */
 const at=k=>pp[k]!=null?xy(pp[k],RI-2):null;
 h+=`<g data-eaw="asp" tabindex="0" role="button" aria-label="Aspects${opts.setLabel?': '+opts.setLabel:''}. Click for the next aspect set, double-click to change the Earth" style="cursor:pointer;touch-action:pan-y;outline:none"><title>Click: next aspects (Standard, 7 Rays, Vibrational Astrology, Symmetry, None). Double-click: Earth small, large, or none.</title><circle r="${RI}" fill="${T.aspBg}" stroke="${T.line}" stroke-width="1"/>`;
 if(opts.pictures){for(const q of opts.pictures(pp)||[]){const a=at(q.a),b=at(q.b),c=at(q.c);if(!a||!b||!c)continue;h+=`<path d="M${f(a[0])} ${f(a[1])}L${f(c[0])} ${f(c[1])}L${f(b[0])} ${f(b[1])}" fill="none" stroke="${q.color||T.axis}" stroke-width="${big?1.2:.9}" opacity="${PINS?.2:.8}"/>`}}
 else if(opts.rays&&opts.rays.length){   /* SEVEN RAYS (Gemini, Dec 20): instead of its aspects, a selected planet casts its seven rays (both sextiles, both squares,
   both trines and the opposition) to the degrees they reach, whether or not a planet is there; a soft dot marks each ray's degree */
  const RAYS=[[60,'Sextile','#6f78d6'],[-60,'Sextile','#6f78d6'],[90,'Square','#cc5a4e'],[-90,'Square','#cc5a4e'],[120,'Trine','#6f78d6'],[-120,'Trine','#6f78d6'],[180,'Opposition','#cc5a4e']],SGL=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
  for(const k of opts.rays){if(pp[k]==null)continue;const a=at(k);h+=`<circle cx="${f(a[0])}" cy="${f(a[1])}" r="3.2" fill="${T.gold}"><title>${k}</title></circle>`;
   for(const [d,n,c] of RAYS){const l=n360(pp[k]+d),b=xy(l,RI-2),dg=Math.floor(l%30),mn=Math.floor(l%1*60);
    h+=`<g class="eawray"><title>${k} ${n} ray · ${dg}°${String(mn).padStart(2,'0')}′ ${SGL[Math.floor(l/30)%12]}</title><line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${c}" stroke-width="${big?1.8:1.3}" stroke-linecap="round"/><circle cx="${f(b[0])}" cy="${f(b[1])}" r="4.4" fill="${c}" opacity=".3"/><circle cx="${f(b[0])}" cy="${f(b[1])}" r="2.3" fill="${c}"/></g>`}}}
 else if(opts.aspects!==false){for(const A of (opts.aspects||(q=>findAspects(q,opts.aspectTypes,opts.aspectAngles)))(pp)||[]){if(!A.angle)continue;if(opts.focus&&opts.focus.length&&!opts.focus.includes(A.a)&&!opts.focus.includes(A.b))continue;   /* SELECTED PLANETS (Gemini, Dec 20, global): only aspects touching a selected body */const a=at(A.a),b=at(A.b);if(!a||!b)continue;
  if(opts.aspectStyle!=='plain')aspStyle(A,pp,opts.theme==='dark');
  h+=`<line class="eawa"${PINS?' opacity=".22"':''} x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${A.color||T.line}" stroke-width="${f((A.width!=null?A.width:A.minor?.6:1.1)*(big?1.4:1))}"><title>${A.a} ${A.name||A.angle+'°'} ${A.b}${A.orb!=null?' · orb '+Math.floor(A.orb)+'°'+String(Math.round(A.orb%1*60)).padStart(2,'0')+"'":''}</title></line>`}}
 /* the Earth in the center, over the aspect lines (Gemini, Nov 13): Small or Large; Large still leaves a ring of aspect lines */
 if(opts.earth){const er=f(RI*(opts.earth==='large'?.6:.3));h+=`<g pointer-events="none">${opts.earthSVG?opts.earthSVG(+er):`<circle r="${er}" fill="#24497e" stroke="${T.ringEdge}" stroke-width=".8"/>`}</g>`
  /* GOLD EARTH RING (Gemini, Dec 21, global, "a special Christmas present"): the Earth is wrapped in a gold ring like the outer bezel,
     bright on the Sun's side and darker on the night side, so it stands out against the aspect lines. opts.earthRing:false leaves it off */
  if(opts.earthRing!==false){const k=+er/200,rw=opts.earth==='large'?1.6:1.1,rr=+er+rw/2,th=Math.atan2(sun[1],sun[0]),gp=P.Sun!=null?(opts.earthGap!=null?+opts.earthGap:17)*Math.PI/180:0,   /* THE SUN AS A JEWEL (Gemini, Dec 21, final pick 17°): the ring stops short of the overhead Sun on either side (opts.earthGap, degrees each way); plain ends, no taper */
   arcD=(r,st)=>gp?`<path d="M${f(r*Math.cos(th+gp))} ${f(r*Math.sin(th+gp))}A${f(r)} ${f(r)} 0 1 1 ${f(r*Math.cos(th-gp))} ${f(r*Math.sin(th-gp))}" fill="none" ${st}/>`:`<circle r="${f(r)}" fill="none" ${st}/>`,rim=opts.earthRing==='gold'?['#f7dd8e','#e6bf5c','#e6bf5c','#c9a24a']:C.rim||C.bezel||T.rim;   /* 'gold' = full gold all around; default = the bezel's gold to dark */
   h+=`<defs><linearGradient id="eawer" gradientUnits="userSpaceOnUse" x1="${f(sun[0]*k)}" y1="${f(sun[1]*k)}" x2="${f(-sun[0]*k)}" y2="${f(-sun[1]*k)}">${rim.map((c,i)=>`<stop offset="${[0,.3,.6,1][i]}" stop-color="${c}"/>`).join('')}</linearGradient></defs><g pointer-events="none">${arcD(rr,`stroke="url(#eawer)" stroke-width="${rw}" stroke-linecap="round"`)}${arcD(rr+rw/2+.25,`stroke="#000" stroke-opacity=".45" stroke-width=".5"`)}${arcD(rr-rw/2-.2,`stroke="#000" stroke-opacity=".35" stroke-width=".4"`)}</g>`}}
 /* pinned aspects (Gemini, Nov 25, from the Aspect Grid; Anu's Solar Return look): drawn over the Earth with a soft glow, the rest dimmed */
 if(PINS){h+=`<g class="eawpin" pointer-events="none">`+opts.pins.map(q=>{const a=xy(q.a,RI-2),b=xy(q.b,RI-2),c=q.color||T.gold,lc=LIT(c,.3),hc=LIT(c,.7),L=`x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}"`;return `<line ${L} stroke="${c}" stroke-width="${big?18:14}" stroke-opacity=".2" stroke-linecap="round"/><line ${L} stroke="${lc}" stroke-width="${big?9:7}" stroke-opacity=".45" stroke-linecap="round"/><line ${L} stroke="${lc}" stroke-width="${big?3.8:3}" stroke-linecap="round"/><line ${L} stroke="${hc}" stroke-width="${big?1.2:.9}" stroke-opacity=".75" stroke-linecap="round"/><circle cx="${f(a[0])}" cy="${f(a[1])}" r="5" fill="${lc}" opacity=".35"/><circle cx="${f(b[0])}" cy="${f(b[1])}" r="5" fill="${lc}" opacity=".35"/><circle cx="${f(a[0])}" cy="${f(a[1])}" r="2.8" fill="${lc}"/><circle cx="${f(b[0])}" cy="${f(b[1])}" r="2.8" fill="${lc}"/>`}).join('')+`</g>`}
 /* the set name is spoken to screen readers, not written on the chart (Gemini, Nov 15); showSetLabel writes it */
 if(opts.setLabel&&opts.showSetLabel)h+=`<text x="0" y="${f(RI*.72)}" text-anchor="middle" dominant-baseline="central" font-size="${big?9:7}" fill="${T.soft}" stroke="${T.aspBg}" stroke-width="2.5" paint-order="stroke" font-family="Inter,system-ui,sans-serif" font-weight="600">${opts.setLabel}</text>`;
 h=h.replace(/\u0001C(\d+)\u0001/g,(m,i)=>{const c=CUSPL[i];if(!c)return '';const B=BENT[i];if(B){   /* Gemini, Nov 24: from the house number ring the cusp runs out along its true line, steps sideways on a diagonal, runs PARALLEL to
   its true line past the block, steps back on a diagonal, and finishes along its true line to its degree on the zodiac ring; on the AS and MC lines the step back meets the arrowhead's
   feathers, not its tip, and the first turn waits until it has cleared the house number ring by a little */
  const rb=Math.hypot(c.b[0],c.b[1]),ra=Math.hypot(c.a[0],c.a[1]),u=[c.b[0]/rb,c.b[1]/rb],nv=[-u[1],u[0]],dot=(p,q)=>p[0]*q[0]+p[1]*q[1];
  const sf=B.far.map(p=>dot(p,nv)),sg=Math.sign(sf[0]+sf[1])||1,D=sg*(Math.max(...sf.map(v=>v*sg))+(B.edge?1:0)),pr=B.all.map(p=>dot(p,u)),r1=Math.min(...pr)-3,r2=Math.max(...pr)+3;
  const k=Math.abs(D),top=c.ax?ra-10:ra-3,q1=Math.max(RH+5,rb+3,Math.min(r1-k,r1-2)),q2=Math.min(top,Math.max(r2+k,r2+2)),P=(r,o)=>[u[0]*r+nv[0]*o,u[1]*r+nv[1]*o];
  /* Gemini, Nov 24: the step back must not slice through a planet's lift (the thin leader from its tick to its glyph): the parallel run
     carries on outward until the step back and the rest of the line clear every lift, and only then cuts back over */
  /* Gemini, Nov 24 (later): the step back hugs the planets: it starts as soon as the parallel run has passed the nearest glyphs ("closer to Mars"),
     cuts diagonally back to the cusp's true line, and the cusp then runs out along its own radius to the zodiac ring */
  let rs=Math.min(q2-Math.min(k,Math.max(1,q2-r2)),r2,top-k*.8),qe=q2;
  if(B.near&&B.near.length){const nt=Math.max(...B.near.map(p=>dot(p,u)))+1.5;rs=Math.max(r1+2,Math.min(top-1,nt));qe=Math.min(c.ax?top:ra-2,rs+k*.75);if(c.ax)qe=Math.max(qe,q2)}
  const pts=[c.b,P(q1,0),P(Math.max(q1+Math.min(k,Math.max(1,r1-q1)),r1),D),P(rs,D),P(qe,0),c.a];
  return `<path d="M${pts.map(p=>f(p[0])+' '+f(p[1])).join('L')}" fill="none" ${c.st} stroke-linejoin="round"/>`}return `<line x1="${f(c.a[0])}" y1="${f(c.a[1])}" x2="${f(c.b[0])}" y2="${f(c.b[1])}" ${c.st}/>`});
 h=occult(h,BALLD);
 return h+'</g></svg>'}
/* one listener per root: a single tap waits a moment so a double tap is not read as two taps */
/* pinch to zoom on phones (Gemini, Nov 13: an imperative wherever the wheel appears on mobile): two fingers zoom about their
   midpoint, one finger pans while zoomed; touch only, no zoom on a computer (Gemini, Nov 13); the view survives re-renders */
/* pinch to zoom (Gemini, Nov 15: a global rule): the wheel itself grows, over the tables and chart text, as the top layer.
   It scales the <svg> with a CSS transform about the pinch point; body.eawz is set while zoomed so each app can open up its
   containers' overflow. Pinch back to full size or double tap the zoomed wheel to end the zoom (unzoomed, double tap is the Earth cycle), or call EAWheel.zoomReset(). */
const ZV={k:1,x:0,y:0};
function zApply(sv){if(ZV.k===1){sv.style.transform='';sv.style.zIndex='';sv.style.position='';sv.style.transformOrigin='';return}
 sv.style.transformOrigin='50% 50%';sv.style.position='relative';sv.style.zIndex='1000';sv.style.transform=`translate(${f(ZV.x)}px,${f(ZV.y)}px) scale(${ZV.k.toFixed(3)})`}
function zState(){const on=ZV.k>1;if(document.body)document.body.classList.toggle('eawz',on)}
function zoomable(){const root=document;if(root.__eawz)return;root.__eawz=1;   /* one listener for the page, whatever root attach() was given */
 const pts=new Map();let st=null;
 const sv=()=>root.querySelectorAll?root.querySelectorAll('svg.eaw'):[];
 const all=()=>{sv().forEach(zApply);zState()};
 new MutationObserver(()=>{if(ZV.k!==1)sv().forEach(s=>{if(!s.style.transform)zApply(s)})}).observe(root.documentElement||root,{childList:true,subtree:true});
 /* the svg's resting center on screen (its box minus the current shift) */
 /* a = screen px per CSS px (the page may be scaled, e.g. the Device stage), so finger moves map to the transform */
 const sc=s=>{const r=s.getBoundingClientRect(),w=s.clientWidth||r.width/ZV.k;return r.width/ZV.k/w||1};
 const ctr=(s,a)=>{const r=s.getBoundingClientRect();return [r.left+r.width/2-ZV.x*a,r.top+r.height/2-ZV.y*a]};
 /* Gemini, Nov 19 (global, from Anu's Solar Return fix): one finger on the wheel scrolls the page (touch-action pan-y), two fingers
    pinch-zoom it above everything; once zoomed (body.eawz) the wheel takes every touch, so one finger pans it. Touch events, not pointer
    events, because the browser cancels a pointer it has started scrolling with before the second finger lands */
 const load=e=>{pts.clear();for(const t of e.touches)pts.set(t.identifier,[t.clientX,t.clientY])};let tgt=null;
 /* Gemini, Nov 21: double tap the zoomed wheel to put it back to its original size (unzoomed, double tap stays the Earth cycle) */
 let tap0=null,last=null;
 root.addEventListener('touchstart',e=>{const s=e.target.closest&&e.target.closest('svg.eaw');if(!s&&!pts.size)return;if(s)tgt=s;load(e);st=null;
  tap0=ZV.k>1&&e.touches.length===1?{t:Date.now(),x:e.touches[0].clientX,y:e.touches[0].clientY,moved:false}:null},{capture:true,passive:true});
 root.addEventListener('touchmove',e=>{if(!pts.size)return;const s=tgt||sv()[0];if(!s)return;load(e);const P=[...pts.values()];
  if(P.length>=2){const d=Math.hypot(P[0][0]-P[1][0],P[0][1]-P[1][1]),mx=(P[0][0]+P[1][0])/2,my=(P[0][1]+P[1][1])/2;if(e.cancelable)e.preventDefault();
   if(!st||st.n!==2){const a=sc(s),c=ctr(s,a);st={n:2,d,k:ZV.k,c,a,p:[(mx-c[0]-ZV.x*a)/ZV.k,(my-c[1]-ZV.y*a)/ZV.k]};return}
   ZV.k=Math.max(1,Math.min(6,st.k*d/st.d));if(ZV.k<1.03){ZV.k=1;ZV.x=0;ZV.y=0}else{ZV.x=(mx-st.c[0]-st.p[0]*ZV.k)/st.a;ZV.y=(my-st.c[1]-st.p[1]*ZV.k)/st.a}all()}
  else if(ZV.k>1){if(e.cancelable)e.preventDefault();if(tap0&&Math.hypot(P[0][0]-tap0.x,P[0][1]-tap0.y)>12)tap0.moved=true;if(!st||st.n!==1){st={n:1,c:P[0],x:ZV.x,y:ZV.y,a:sc(s)};return}ZV.x=st.x+(P[0][0]-st.c[0])/st.a;ZV.y=st.y+(P[0][1]-st.c[1])/st.a;all()}},{capture:true,passive:false});
 const up=e=>{load(e);st=null;if(!pts.size)tgt=null;
  if(e.type==='touchend'&&tap0&&!tap0.moved&&!e.touches.length&&Date.now()-tap0.t<300&&ZV.k>1){const now=Date.now();
   if(last&&now-last.t<350&&Math.hypot(tap0.x-last.x,tap0.y-last.y)<40){last=null;ZV.sup=now;if(e.cancelable)e.preventDefault();zoomReset()}else last={t:now,x:tap0.x,y:tap0.y}}
  else if(e.type==='touchend'&&(!tap0||tap0.moved))last=null;tap0=null};root.addEventListener('touchend',up,true);root.addEventListener('touchcancel',up,true);
 /* the wheel lets the page scroll under one finger until it is zoomed */
 if(root.head&&!root.getElementById('eaw-touch')){const st0=root.createElement('style');st0.id='eaw-touch';st0.textContent='svg.eaw{touch-action:pan-y}body.eawz svg.eaw{touch-action:none}';root.head.appendChild(st0)}}
function zoomReset(){ZV.k=1;ZV.x=0;ZV.y=0;document.querySelectorAll('svg.eaw').forEach(zApply);zState()}
function attach(root,cb){if(root)zoomable(root);if(!root||root.__eaw){if(root)root.__eaw=cb;return}root.__eaw=cb;let tm=null;
 root.addEventListener('click',e=>{const pl=e.target.closest&&e.target.closest('g.eawp');
  /* tap a planet: cb.planet(name, ring, event), ring 0 = the main chart, 1 and 2 the outer rings (Gemini, Nov 16: a planet info box) */
  if(pl&&root.__eaw.planet){e.preventDefault();root.__eaw.planet(pl.dataset.pl,+pl.dataset.ring||0,e);return}
  const g=e.target.closest&&e.target.closest('[data-eaw="asp"]');if(!g)return;e.preventDefault();
  if(ZV.k>1||Date.now()-(ZV.sup||0)<600){clearTimeout(tm);tm=null;return}   /* on the zoomed wheel a tap belongs to the zoom: double tap = back to size */
  if(tm){clearTimeout(tm);tm=null;root.__eaw.dbl&&root.__eaw.dbl();return}   /* a double tap on the zoomed wheel only resets the zoom */tm=setTimeout(()=>{tm=null;root.__eaw.tap&&root.__eaw.tap()},260)});
 root.addEventListener('keydown',e=>{const g=e.target.closest&&e.target.closest('[data-eaw="asp"]');if(!g||(e.key!=='Enter'&&e.key!==' '))return;e.preventDefault();(e.shiftKey?root.__eaw.dbl:root.__eaw.tap)&&(e.shiftKey?root.__eaw.dbl():root.__eaw.tap())})}
/* legend for bi- and tri-wheels: one line per ring, inner to outer, a dot in the ring's color and its label */
function legend(chart,opts){opts=opts||{};const T=THEMES[opts.theme]||THEMES.light,C=opts.colors||{},rc=C.ringCols||T.ringCols,pm=opts.planetColors||'gold';
 const main=pm==='gold'?(C.gold||T.gold):T.ink,L=[{label:chart.label||'Chart',color:chart.color||main}].concat((chart.rings||[]).slice(0,2).map((r,i)=>({label:r.label||('Ring '+(i+2)),color:ringCol(r,i,opts.theme,rc)})));
 return `<div class="eaw-legend" style="display:flex;flex-wrap:wrap;gap:4px 14px;font:600 12px Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums">`+L.map(x=>`<span style="display:inline-flex;align-items:center;gap:6px"><i style="width:9px;height:9px;border-radius:50%;background:${x.color};display:inline-block"></i>${String(x.label).replace(/</g,'&lt;')}</span>`).join('')+'</div>'}
/* Draconic Zodiac (Gemini, Nov 23), for every app: draconic(pos, cusps?, node?) measures every longitude from the North Node (pos.Node, or
   the node given), which becomes 0° Aries; returns {pos, cusps}. Non-number fields and cusp-array flags (even, whole) are kept. */
function draconic(P,cu,nd){const n=nd!=null?nd:P&&P.Node;if(!isFinite(n))return {pos:P,cusps:cu};const m=v=>typeof v==='number'&&isFinite(v)?((v-n)%360+360)%360:v,o={};
 for(const k in P)o[k]=m(P[k]);let c=cu;if(cu){c=cu.map(m);for(const k of Object.keys(cu))if(isNaN(+k))c[k]=cu[k]}return {pos:o,cusps:c}}
/* WHO GETS FACING NORTH (Gemini, Dec 8, global): only southern charts whose Midheaven culminates NORTH of overhead. In the southern tropics the
   MC can culminate in the south (its declination below the latitude); those charts face south like a northern chart, so no compass flip.
   South of the Tropic of Capricorn the MC is always north. With no MC (birth time unknown) any southern place keeps the option. */
/* OCCULTATIONS (Gemini, Dec 14, global): the balls at the true places among the stars are drawn far to near by true
   distance, so the nearer body is in front (the Sun before Jupiter, the Moon before almost anything). Where a nearer
   ball covers a farther one of the same chart it turns slightly transparent, so the one behind still shows through. */
function occult(h,BD){const re=/<g class="eawlift"[^>]*data-bk="([^"]+)"[^>]*>[\s\S]*?<\/g>/g,G=[];let m,last=-1;
 while((m=re.exec(h))){G.push({s:m[0],k:m[1],i:G.length});last=m.index}
 if(G.length<2)return h;
 const info=g=>BD[g.k]||{},dd=g=>{const v=info(g).dist;return v==null||!isFinite(v)?1e9:v};
 const S=G.slice().sort((a,b)=>dd(b)-dd(a)||a.i-b.i),out=[];
 S.forEach((g,j)=>{const A=info(g),ring=g.k.split('|')[1];let s=g.s;
  const over=A.x!=null&&S.slice(0,j).some(o=>{const B=info(o);return o.k.split('|')[1]===ring&&B.x!=null&&dd(o)>dd(g)&&Math.hypot(A.x-B.x,A.y-B.y)<10.4});
  if(over)s=s.replace('<g class="eawlift"','<g class="eawlift" opacity=".7"');out.push(s)});
 let k=0;const marked=h.replace(re,()=>(++k===G.length?'\u0000OCC\u0000':''));
 return marked.replace('\u0000OCC\u0000',()=>out.join(''))}
function facesNorth(lat,mc){if(lat==null||!(lat<0))return false;if(mc==null||isNaN(mc))return true;const r=Math.PI/180,dec=Math.asin(Math.sin(23.4392911*r)*Math.sin(mc*r))/r;return dec>lat}
window.EAWheel={facesNorth,svg,draconic,mirror,kindColors:KIND,decans:DEC,bounds:BND,ASPECTS,findAspects,legend,attach,zoomReset,themes:THEMES,spread,planetColors:{dark:PCD,light:PCL}};
})();
