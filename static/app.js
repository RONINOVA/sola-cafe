import {languages,dict} from './text.js';
import {story} from './motion.js';
const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s);
const lang=$('#lang'), modal=$('#modal'),booking=$('#booking'),checkout=$('#checkout'),day=booking.elements.day,slot=booking.elements.slot;
const cups=[0,1,2,0,0,1,2,2,1],family=$('#family');
let locale=localStorage.solaLang||'en',state={prices:[490,320,540,550,580,390,590,560,420],history:[],orders:[]},index=0,choice=[0,0,0,0],cart=[],render3D,busy=false;
if(!languages.includes(locale))locale='en';
const t=k=>dict[k][languages.indexOf(locale)], number=n=>n.toLocaleString(locale), money=n=>(n/100).toLocaleString(locale,{style:'currency',currency:'EUR'});
const price=([i,s,m,h])=>state.prices[i]+s*90+(m?60:0)+h*80;
const date=s=>new Date(s.replace(' ','T')+'Z').toLocaleString(locale,{timeZone:'UTC',dateStyle:'medium',timeStyle:'short',hour12:false});
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const motion=story(t,reduced);
const dark=localStorage.solaMode?localStorage.solaMode==='dark':matchMedia('(prefers-color-scheme:dark)').matches;
document.documentElement.classList.toggle('dark',dark);
$('#mode').onclick=()=>{localStorage.solaMode=document.documentElement.classList.toggle('dark')?'dark':'light'};
let timer;
function notify(key){$('#alert').textContent=t(key);clearTimeout(timer);timer=setTimeout(()=>$('#alert').textContent='',6000)}
try{let saved=JSON.parse(localStorage.solaCart||'[]');if(Array.isArray(saved)&&saved.length<=30&&saved.every(x=>Array.isArray(x)&&x.length===5&&x.every((n,i)=>Number.isInteger(n)&&n>=(i===4?1:0)&&n<=[cups.length-1,1,2,2,12][i])))cart=saved}catch{}
function persist(){localStorage.solaCart=JSON.stringify(cart);$('#count').textContent=number(cart.reduce((a,b)=>a+b[4],0))}
function hero(delta=0){index=(index+delta+3)%3;const cup=$('.cup');cup.src=`/static/cup${index}.webp`;cup.alt=$('#title').textContent=t('d'+index);if(delta&&!reduced.matches)cup.animate([{transform:`rotate(${delta*45}deg) scale(.8)`,clipPath:'circle(12%)'},{transform:'rotate(-26deg)',clipPath:'circle(72%)'}],{duration:730,easing:'cubic-bezier(.2,.8,.2,1)'})}
$('#prev').onclick=()=>hero(-1);$('#next').onclick=()=>hero(1);$('#order').onclick=()=>studio(index);
function cards(){let q=$('#search').value.trim().toLocaleLowerCase(locale),sort=$('#sort').selectedIndex;
 const ids=cups.map((_,i)=>i).filter(i=>(!family.selectedIndex||cups[i]===family.selectedIndex-1)&&(t('d'+i)+' '+t('i'+i)).toLocaleLowerCase(locale).includes(q));
 if(sort)ids.sort((a,b)=>(state.prices[a]-state.prices[b])*(sort===1?1:-1));
 $('#cards').innerHTML=ids.map(i=>`<article class="card"><img loading="lazy" width="600" height="600" style="height:auto" src="/static/cup${cups[i]}.webp" alt="${t('d'+i)}"><h3>${t('d'+i)}</h3><p>${t('i'+i)}</p><button data-id="${i}" class="primary">${t('order')} · ${money(state.prices[i])}</button></article>`).join('')||t('none');
 all('[data-id]').forEach(b=>b.onclick=()=>studio(+b.dataset.id));
}
family.onchange=cards;$('#search').oninput=cards;$('#sort').onchange=cards;
function show(cartMode){$('#studio').hidden=cartMode;$('#cart').hidden=!cartMode;modal.showModal();modal.scrollTop=0}
$('#close').onclick=()=>modal.close();modal.oncancel=e=>{if(busy)e.preventDefault()};
function sizeText(s){return number(s?340:220)+' ml'}
function option(key,list,n){return `<label>${t(key)}<select data-index="${n}">${list.map(v=>`<option>${v}</option>`).join('')}</select></label>`}
function update(action){$('#add').textContent=t('add')+' · '+money(price(choice));render3D?.([cups[choice[0]],...choice.slice(1)],action)}
async function studio(i){choice=[i,0,0,0];$('#drink').textContent=t('d'+i);$('#ingredients').textContent=t('i'+i);$('#add').disabled=false;
 $('#options').innerHTML=option('size',[sizeText(0),sizeText(1)+' +'+money(90)],1)+(cups[i]===1?'':option('milk',[t('m0'),t('m1')+' +'+money(60),t('m2')+' +'+money(60)],2))+option('shots',[number(0),number(1)+' +'+money(80),number(2)+' +'+money(160)],3);
 all('#options select').forEach(s=>s.onchange=()=>{choice[s.dataset.index]=s.selectedIndex;update()});
 $('#fallback').src=`/static/cup${cups[i]}.webp`;$('#fallback').alt=t('d'+i);show(false);
 $('#add').textContent=t('add')+' · '+money(price(choice));$('#viewLabel').textContent='…';
 try{if(!render3D){const {viewer}=await import('./viewer.js');render3D=viewer($('#model'))}update();$('#viewLabel').textContent=t('view')}
 catch{render3D=null;$('#model').hidden=$('#tools').hidden=true;$('#fallback').hidden=false;$('#viewLabel').textContent=t('still')}
}
all('#tools button').forEach(b=>b.onclick=()=>update(b.textContent));
$('#add').onclick=()=>{let line=cart.find(x=>choice.every((v,i)=>x[i]===v));if(line?line[4]>=12:cart.length>=30){$('#add').textContent=t('limit');return}if(line)line[4]++;else cart.push([...choice,1]);persist();bag()};
function bag(){show(true);checkout.querySelector('output').textContent='';drawCart()}
$('#bag').onclick=bag;
function drawCart(){checkout.hidden=!cart.length;$('#lines').innerHTML=cart.map((line,n)=>{let [i,s,m,h,q]=line;return `<div class="item"><b>${t('d'+i)} · ${money(price(line)*q)}</b><br>${sizeText(s)} ${cups[i]===1?'':'· '+t('m'+m)} · ${t('shots')}: ${number(h)}<div><button data-n="${n}" data-by="-1">−</button>${number(q)}<button data-n="${n}" data-by="1" ${q>=12?'disabled':''}>+</button><button data-n="${n}" data-by="-${q}">×</button></div></div>`}).join('')||t('empty');
 all('[data-by]').forEach(b=>b.onclick=()=>{if(busy)return;let i=+b.dataset.n;cart[i][4]+=+b.dataset.by;if(!cart[i][4])cart.splice(i,1);persist();drawCart()});
 $('#total').textContent=t('total')+' · '+money(cart.reduce((sum,x)=>sum+price(x)*x[4],0));
}
async function api(path,data){const r=await fetch('/api/'+path,data?{method:'POST',headers:{'Content-Type':'application/json','X-CSRF':state.csrf},body:JSON.stringify(data)}:{});if(!r.ok)throw Error(String(r.status));return r.json()}
function history(){const list=[...state.history.map(([s,g,c])=>`${date(s)} · ${t('guests')}: ${number(g)} · ${c}`),...state.orders.map(([s,total,c])=>`${date(s)} · ${money(total)} · ${c}`)];$('#history').textContent=list.length?[t('history'),...list].join('\n'):''}
let loading=0;
async function slots(){const seq=++loading;slot.replaceChildren(new Option('…',''));booking.querySelector('button').disabled=true;
 try{const list=await api('slots?day='+encodeURIComponent(day.value));if(seq!==loading)return;
 slot.replaceChildren(...list.map(s=>new Option(number(+s.slice(11,13))+':'+number(0)+number(0),s)));if(!list.length)slot.add(new Option(t('full'),''));booking.querySelector('button').disabled=!list.length||!state.csrf}
 catch{slot.replaceChildren(new Option(t('error'),''))}}
day.onchange=slots;
async function refresh(){try{state=await api('start');day.min=state.day;day.max=state.end;if(!day.value)day.value=state.day;history();cards();await slots()}catch{notify('error')}}
for(const f of [booking,checkout])f.onsubmit=async e=>{e.preventDefault();if(busy)return;let order=f===checkout,msg=f.querySelector('output'),btn=f.querySelector('button');busy=true;btn.disabled=$('#close').disabled=true;msg.textContent='…';
 const data=Object.fromEntries(new FormData(f));if(order)data.items=cart;else data.guests=+data.guests;
 try{let res=await api(order?'order':'book',data);let receipt=`${t('saved')}: ${res.code} · ${order?money(res.total):date(res.slot)}`;
 if(order){cart=[];persist();drawCart();$('#lines').textContent=receipt}else msg.textContent=receipt;
 f.elements.namedItem('name').value=f.elements.notes.value='';await refresh()}
 catch(err){msg.textContent=t(err.message==='409'?'taken':'error');if(!order)await slots()}
 finally{busy=false;$('#close').disabled=false;btn.disabled=!order&&!slot.value}
};
function translate(){lang.value=locale;document.documentElement.lang=locale;document.documentElement.dir=['ar','fa'].includes(locale)?'rtl':'ltr';
 all('[data-t]').forEach(n=>n.textContent=t(n.dataset.t));all('.fields').forEach(n=>{if(!n.children.length)n.innerHTML='<label><span></span><input name="name" minlength="2" maxlength="60" required></label><label><span></span><input name="notes" maxlength="300"></label>';n.querySelectorAll('span').forEach((s,i)=>s.textContent=t(i?'notes':'name'))});
 for(let key of ['bag','close','mode','prev','next','search','sort'])$('#'+key).setAttribute('aria-label',t(({mode:'theme',sort:'signature'})[key]||key));
 lang.setAttribute('aria-label',t('language'));family.setAttribute('aria-label',t('family'));
 $('#search').placeholder=t('search');all('output').forEach(o=>o.textContent='');$('#alert').textContent='';hero();cards();persist();history();motion();if(day.value)slots()}
lang.onchange=()=>{localStorage.solaLang=locale=lang.value;$('#search').value='';translate()};translate();refresh();
