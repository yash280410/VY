const SUPABASE_URL='YOUR_SUPABASE_URL', KEY='YOUR_PUBLISHABLE_KEY';
const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let data=[],tab='All';
// ripple on every button
addEventListener('pointerdown',e=>{const b=e.target.closest('button,.btn');if(!b||b.matches('.heart'))return;const r=b.getBoundingClientRect(),s=document.createElement('span');s.className='rip';s.style.left=e.clientX-r.left+'px';s.style.top=e.clientY-r.top+'px';b.append(s);setTimeout(()=>s.remove(),500)});
// velocity tilt
function tilt(el){let px=0,pt=0;el.addEventListener('pointermove',e=>{if(calm||el.dataset.drag)return;const v=(e.clientX-px)/Math.max(e.timeStamp-pt,16);px=e.clientX;pt=e.timeStamp;el.style.transform=`rotateY(${Math.max(-14,Math.min(14,v*9))}deg)`});el.addEventListener('pointerleave',()=>el.style.transform='')}
// skeleton, then content
const cards=$('#cards'),saved=new Set();let pick;
cards.innerHTML='<div class="card skel"><div class="shot"></div><div class="bar"></div></div>'.repeat(3);
function render(){const q=$('#q').value.toLowerCase(),list=data.filter(p=>(tab=='All'||p.g==tab)&&(p.n+p.d+p.g).toLowerCase().includes(q));
cards.innerHTML=list.map(p=>`<article class="card"><div class="shot" style="background:${p.c}"><b>${p.n}</b></div><p>${p.d}</p><div class="act"><button data-open="${p.n}">Open site</button><button class="heart" data-like="${p.n}" aria-label="Save ${p.n}" aria-pressed="${saved.has(p.n)}"><span></span></button></div></article>`).join('');
$('#empty').hidden=!!list.length;cards.querySelectorAll('.card').forEach(tilt)}
function open_(p,e){pick=p;const d=$('#dlg'),sel=new Set();
$('#view').innerHTML=`<div class="shot" style="background:${p.c}"><b>${p.n}</b><small>Sample site</small></div>`+p.items.map((x,i)=>`<button class="item" data-i="${i}" aria-pressed="false"><span>${x[0]}</span><span>₹${x[1]}</span></button>`).join('')+`<p id="total">Tap to choose</p><button id="go">${p.a}</button><p id="said" role="status"></p>`;
d.showModal();const r=d.getBoundingClientRect();d.style.transformOrigin=`${e.clientX-r.left}px ${e.clientY-r.top}px`;d.classList.remove('in');void d.offsetWidth;d.classList.add('in');
$('#view').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;
if(b.id=='go'){$('#said').textContent=sel.size?'Demo only: nothing was sent.':'Choose an item first.';return}
const i=+b.dataset.i;sel.has(i)?sel.delete(i):sel.add(i);b.setAttribute('aria-pressed',sel.has(i));$('#total').textContent='Total ₹'+[...sel].reduce((s,k)=>s+p.items[k][1],0)}}
cards.onclick=e=>{const b=e.target.closest('button');if(!b)return;const {open,like}=b.dataset;
if(like){saved.has(like)?saved.delete(like):saved.add(like);b.setAttribute('aria-pressed',saved.has(like))}
if(open)open_(data.find(p=>p.n==open),e)};
$('#want').onclick=()=>{$('#dlg').close();$('#f').project_description.value='I want a website like '+[...new Set([pick.n,...saved])].join(', ')+'.';location.hash='contact'};
// movable hero cards
function drag(w){let x=0,y=0,sx,sy;w.onpointerdown=e=>{w.dataset.drag=1;sx=e.clientX-x;sy=e.clientY-y;w.style.zIndex=++z;w.setPointerCapture(e.pointerId)};
w.addEventListener('pointermove',e=>{if(!w.dataset.drag)return;x=Math.max(-70,Math.min(70,e.clientX-sx));y=Math.max(-70,Math.min(70,e.clientY-sy));w.style.translate=`${x}px ${y}px`});
w.onpointerup=w.onpointercancel=()=>delete w.dataset.drag}
let z=3;
fetch('demos.json').then(r=>r.json()).then(j=>{data=j;render();
$('#stack').innerHTML=j.slice(0,3).map((p,i)=>`<div class="win" style="background:${p.c};--r:${(i-1)*7}deg;top:${i*46}px;left:${i*12}%"><b>${p.n}</b><small>Drag me</small></div>`).join('');
all('.win').forEach(w=>{drag(w);tilt(w)})}).catch(()=>cards.textContent='Demos could not load. Open the site through a web server.');
// tabs
const move=b=>{$('#pill').style.width=b.offsetWidth+'px';$('#pill').style.transform=`translateX(${b.offsetLeft}px)`};
all('.tabs button').forEach(b=>b.onclick=()=>{$('.tabs .on').classList.remove('on');b.classList.add('on');tab=b.textContent;move(b);render()});
document.fonts.ready.then(()=>move($('.tabs .on')));
// search
$('#sbtn').onclick=()=>{if($('.search').classList.toggle('open'))$('#q').focus()};
$('#q').oninput=()=>{render();$('#demo').scrollIntoView()};
// menu opens from its button
const menu=$('#menu'),mb=$('#mbtn');
const setMenu=o=>{menu.classList.toggle('open',o);mb.setAttribute('aria-expanded',o)};
mb.onclick=()=>{const r=mb.getBoundingClientRect();menu.style.top=r.bottom+8+'px';menu.style.right=innerWidth-r.right+'px';menu.style.transformOrigin='top right';setMenu(!menu.classList.contains('open'))};
addEventListener('click',e=>{if(e.target!==mb&&!mb.contains(e.target))setMenu(false)});
// magnetic
all('.mag').forEach(b=>{b.onpointermove=e=>{if(calm||e.pointerType!='mouse')return;const r=b.getBoundingClientRect();b.style.translate=`${(e.clientX-r.x-r.width/2)*.25}px ${(e.clientY-r.y-r.height/2)*.4}px`};b.onpointerleave=()=>b.style.translate=''});
$('#theme').onchange=e=>document.documentElement.classList.toggle('dark',e.target.checked);
// keep send button above the keyboard
const vv=window.visualViewport;
vv&&vv.addEventListener('resize',()=>document.documentElement.style.setProperty('--kb',Math.max(0,innerHeight-vv.height-vv.offsetTop)+'px'));
// form
let id=crypto.randomUUID();
$('#f').onsubmit=async e=>{e.preventDefault();const f=e.target,b=$('.send'),m=$('#msg'),d=Object.fromEntries(new FormData(f));if(d.website)return;delete d.website;d.consent=true;d.id=id;
b.disabled=true;b.classList.add('busy');m.textContent='Sending…';
try{const r=await fetch(SUPABASE_URL+'/rest/v1/leads',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(d)});if(!r.ok&&r.status!=409)throw 0;m.textContent='Enquiry received. Reference: '+id.slice(0,8);f.reset();id=crypto.randomUUID()}
catch{m.textContent='Not saved. Please message us on WhatsApp.'}
b.disabled=false;b.classList.remove('busy')};
