// Data, saving, priority and grading. No drawing here.
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dt=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const addD=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return iso(d)};
let fakeDay=null; // the year view's example runs on a day in June
const today=()=>fakeDay||iso(new Date());
const weekOf=s=>{const a=addD(s,-dt(s).getDay());return[0,1,2,3,4,5,6].map(i=>addD(a,i))};
const fmt=(s,o={weekday:'short',month:'short',day:'numeric'})=>dt(s).toLocaleDateString('en-US',o);
const num=v=>{const n=parseFloat(String(v??'').replace(/[^0-9.]/g,''));return isFinite(n)?Math.round(n*100)/100:0};
const cash=n=>(n<0?'-':'')+'$'+Math.abs(+n||0).toLocaleString('en-US',{maximumFractionDigits:2});

const COLL=['tasks','habits','goals','projects','txns','workouts','days','deposits','dreams','logs','books','notes','dump','bal'];
const motto=()=>{const d=new Date();return'Conquering '+(d.getFullYear()+(d.getMonth()===11?1:0))};
const blank=()=>({core:{ready:false,name:'',motto:motto(),quote:'Do the hard thing first. The rest gets lighter.',look:'midnight',banner:'carry+run+estate+jet',areas:[],hide:{},gymGoal:4},...Object.fromEntries(COLL.map(c=>[c,{}]))});
const clean=o=>{const b=blank();if(!o||typeof o!=='object')return b;
  if(o.core&&typeof o.core==='object')Object.assign(b.core,o.core);
  if(!Array.isArray(b.core.areas))b.core.areas=[];if(!b.core.hide||typeof b.core.hide!=='object')b.core.hide={};
  for(const c of COLL)if(o[c]&&typeof o[c]==='object')for(const[k,v]of Object.entries(o[c]))if(v&&typeof v==='object'){
    if(c==='projects'&&!Array.isArray(v.steps))v.steps=[];if(c==='habits'&&!Array.isArray(v.days))v.days=[0,1,2,3,4,5,6];
    if(c==='tasks'&&!['High','Medium','Low'].includes(v.pri))v.pri='Medium';
    if((c==='tasks'||c==='txns'||c==='workouts'||c==='deposits')&&!/^\d{4}-\d\d-\d\d$/.test(v.date))v.date=today();
    b[c][k]=v}
  return b};
const list=c=>Object.entries(S[c]).map(([id,v])=>({id,...v})).sort((a,b)=>(a.at||0)-(b.at||0));

const KEY='conquer.v1';
let S=blank(),dirty=new Set(),last={},demo=false,store='device',redraw=()=>{},writing=false,remote=null;
const flat=s=>{const o={core_main:JSON.stringify(s.core)};for(const c of COLL)for(const k in s[c])o[c+'_'+k]=JSON.stringify(s[c][k]);return o};
const saveLocal=()=>{try{localStorage.setItem(KEY,JSON.stringify({S,dirty:[...dirty]}));return true}catch{return false}};
function save(){if(demo)return;const f=flat(S);
  for(const k of new Set([...Object.keys(f),...Object.keys(last)]))if(f[k]!==last[k])dirty.add(k);
  last=f;saveLocal();flush()}
function loadLocal(){try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.S){S=clean(o.S);dirty=new Set(o.dirty||[]);last=flat(S);return true}}catch{}last=flat(S);return false}
// Each task, habit or day is its own record, so two devices never overwrite each other's whole space.
async function flush(){if(!remote||writing||demo)return;writing=true;let ok=true;
  while(ok&&dirty.size&&!demo){const k=[...dirty][0],v=last[k];
    try{if(v===undefined)await remote.delete(k);else await remote.set(k,JSON.parse(v));if(last[k]===v){dirty.delete(k);saveLocal()}store='account'}
    catch{ok=false;store='device'}}
  writing=false;if(!ok)setTimeout(flush,30000)}
async function connect(done){let ended=false;const end=()=>{if(!ended){ended=true;done()}};
  if(!window.claude?.use)return end();
  setTimeout(end,10000);
  try{const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);const id=db&&user&&await user.id();if(!id)return end();
    const base='data/users/'+id;
    db.collection(base).onSnapshot(sn=>{if(sn.metadata?.fromCache)return;
      if(!remote)remote={set:(k,v)=>db.doc(base+'/'+k).set(v),delete:k=>db.doc(base+'/'+k).delete()};
      store='account';
      const base0=demo?mine:S,seen=new Set();
      const put=(k,v)=>{const i=k.indexOf('_'),c=k.slice(0,i),r=k.slice(i+1);if(c==='core'){if(v)Object.assign(base0.core,v)}else if(COLL.includes(c)){if(v)base0[c][r]=v;else delete base0[c][r]}};
      for(const d of sn.docs){seen.add(d.id);if(!dirty.has(d.id))put(d.id,JSON.parse(JSON.stringify(d.data())))}
      for(const k in last)if(!seen.has(k)&&!dirty.has(k))put(k,null);
      const c=clean(base0);if(demo)mine=c;else S=c;last=flat(c);
      if(!demo)saveLocal();flush();if(ended)redraw(true);end()},()=>end());
  }catch{end()}}
let mine=null;
async function shrink(file,max){const u=URL.createObjectURL(file);try{const im=new Image();im.src=u;await im.decode();const k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),cv=document.createElement('canvas');cv.width=Math.round(im.naturalWidth*k);cv.height=Math.round(im.naturalHeight*k);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);return await new Promise(r=>cv.toBlob(r,'image/jpeg',.8))}catch{return null}finally{URL.revokeObjectURL(u)}}
// Photos a person adds stay on their device and are never uploaded. IndexedDB holds them, because localStorage stops at about 5 MB.
// Keys: 'own' and 'u-…' are dashboard photos, 'gp.<goal id>' is a long-term goal's photo.
const PH=new Map(),PK=/^(own|u-\w+|gp\.[\w-]+)$/;let pdb=null;
const phHold=(k,blob)=>{const o=PH.get(k);if(o)URL.revokeObjectURL(o.url);PH.set(k,{blob,url:URL.createObjectURL(blob)})};
const toData=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.onerror=()=>r('');f.readAsDataURL(b)});
const fromData=d=>{const m=/^data:(image\/(?:jpeg|png|webp));base64,([\w+/=]+)$/.exec(d||'');if(!m)return null;try{const s=atob(m[2]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new Blob([u],{type:m[1]})}catch{return null}};
const phTx=(mode,fn)=>new Promise(res=>{try{const t=pdb.transaction('p',mode),q=fn(t.objectStore('p'));t.oncomplete=()=>res({ok:true,v:q&&q.result});t.onerror=t.onabort=()=>res({ok:false})}catch{res({ok:false})}});
async function putPhoto(k,blob){phHold(k,blob);if(pdb){const b=await blob.arrayBuffer();return(await phTx('readwrite',o=>o.put({b,t:blob.type},k))).ok}
  try{localStorage.setItem('conquer.ph.'+k,await toData(blob));return true}catch{return false}}
async function dropPhoto(k){const o=PH.get(k);if(o){PH.delete(k);setTimeout(()=>URL.revokeObjectURL(o.url),2000)}if(pdb)await phTx('readwrite',s=>s.delete(k));try{localStorage.removeItem('conquer.ph.'+k)}catch{}}
async function loadPhotos(){pdb=await new Promise(r=>{const t=setTimeout(()=>r(null),3000);try{const q=indexedDB.open('conquer-photos',1);q.onupgradeneeded=()=>q.result.createObjectStore('p');q.onsuccess=()=>{clearTimeout(t);r(q.result)};q.onerror=q.onblocked=()=>{clearTimeout(t);r(null)}}catch{clearTimeout(t);r(null)}});
  if(pdb){const ks=(await phTx('readonly',o=>o.getAllKeys())).v||[],vs=(await phTx('readonly',o=>o.getAll())).v||[];ks.forEach((k,i)=>{if(vs[i]&&vs[i].b)phHold(k,new Blob([vs[i].b],{type:vs[i].t}))})}
  // Earlier versions kept photos in localStorage: move them over, and only then free the old copy.
  try{for(const lk of Object.keys(localStorage)){const k=lk==='conquer.photo'?'own':lk.startsWith('conquer.gp.')?'gp.'+lk.slice(11):lk.startsWith('conquer.ph.')?lk.slice(11):null;if(!k)continue;
    if(!PH.has(k)){const b=fromData(localStorage.getItem(lk));if(!b)continue;if(!pdb){phHold(k,b);continue}if(!await putPhoto(k,b))continue}if(pdb)localStorage.removeItem(lk)}}catch{}}

// Priority: what happens if it slips + how soon + whether it is one of your main areas + words in the title.
const AREAS=['Work','Gym','School','Money','Home','Personal'];
const HOT=/\b(deadline|due|client|customer|boss|invoice|pay|bills?|rent|tax(es)?|exam|interview|doctor|dentist|urgent|asap|contract|proposal|launch|court)\b/i;
const COLD=/\b(maybe|someday|tidy|organi[sz]e|browse|watch|look into|clean up|sort out)\b/i;
const guessArea=t=>/\b(gym|work ?out|lift|run|cardio|legs?|chest|back day|push|pull|squat|bench|swim|train(ing)?|stretch|upper|lower)\b/i.test(t)?'Gym':/\b(study|class|exam|assignment|homework|essay|lecture|course)\b/i.test(t)?'School':/\b(budget|pay|bills?|rent|bank|tax|save|invoice)\b/i.test(t)?'Money':/\b(clean|laundry|groceries|dishes|tidy|cook|repair)\b/i.test(t)?'Home':/\b(emails?|client|call|meeting|report|project|sales|proposal|post|launch|work)\b/i.test(t)?'Work':'Personal';
const guessImpact=t=>HOT.test(t)?2:COLD.test(t)?0:1;
function rank(t){const im=+t.impact,why=[];let s=[0,20,40][im]??20;
  why.push(['little happens if it slips','a setback if it slips','serious if it slips'][im]);
  s+={today:35,week:20,none:5}[t.due]??20;why.push({today:'due today',week:'due this week',none:'no deadline'}[t.due]);
  if(S.core.areas.includes(t.area)||(t.areas||[]).includes(t.area)){s+=10;why.push(t.area.toLowerCase()+' is a main area')}
  if(HOT.test(t.title)){s+=15;why.push('time-sensitive wording')}if(COLD.test(t.title))s-=10;
  return{pri:s>=70?'High':s>=50?'Medium':'Low',why:why.join(', ')}}
const W={High:3,Medium:2,Low:1};
const tasksOn=d=>list('tasks').filter(t=>t.date===d).sort((a,b)=>W[b.pri]-W[a.pri]||(a.at||0)-(b.at||0));
// Money goals: a starting amount plus every deposit, so the total always matches the history.
const depsOf=id=>list('deposits').filter(d=>d.goal===id).sort((a,b)=>b.date.localeCompare(a.date)||(b.at||0)-(a.at||0));
const sumOf=l=>Math.round(l.reduce((a,d)=>a+(+d.amt||0),0)*100)/100;
const total=g=>Math.round(((+g.saved||0)+sumOf(depsOf(g.id)))*100)/100;
const inWeek=(id,d)=>{const w=weekOf(d);return sumOf(depsOf(id).filter(x=>x.date>=w[0]&&x.date<=w[6]))};
function pace(g){const left=(+g.target||0)-total(g);if(!g.target||left<=0)return null;const from=addD(today(),-27),l=depsOf(g.id).filter(d=>d.date>=from),first=l.length?l[l.length-1].date:null;
  const wks=first?Math.max(1,Math.ceil((dt(today())-dt(first))/6048e5+.01)):1,rate=l.length?sumOf(l)/wks:+g.weekly||0;if(rate<=0)return null;
  const n=Math.ceil(left/rate);return n>1040?null:{rate:Math.round(rate),date:addD(today(),n*7),weeks:n}}
const did=(h,d)=>!!S.days[d]?.h?.[h];
const letter=p=>p>=97?'A+':p>=90?'A':p>=80?'B':p>=70?'C':p>=60?'D':'F';
// Tasks are 70% of the day (High 3, Medium 2, Low 1); habits planned for that day are 30%.
function score(d,extra){const ts=tasksOn(d),hs=list('habits').filter(h=>(h.start||'')<=d&&h.days.includes(dt(d).getDay()));
  const isDone=t=>t.done||t.id===extra,hd=h=>did(h.id,d)||h.id===extra;
  const tot=ts.reduce((a,t)=>a+W[t.pri],0),got=ts.reduce((a,t)=>a+(isDone(t)?W[t.pri]:0),0),hg=hs.filter(hd).length;
  const begun=got>0||hg>0;if(!tot&&!hs.length||(!begun&&(!tot||d>=today())))return{p:null,L:'–',ts,hs,hg};
  const a=tot?got/tot:0,b=hs.length?hg/hs.length:0,p=Math.round(100*(tot&&hs.length?a*.7+b*.3:tot?a:b));
  return{p,L:letter(p),ts,hs,hg}}
function streak(h){let d=today(),n=0;if(!did(h.id,d))d=addD(d,-1);for(let i=0;i<730;i++,d=addD(d,-1)){if(did(h.id,d))n++;else if(h.days.includes(dt(d).getDay()))break}return n}

function sample(){const s=blank(),t=today(),w=weekOf(t);Object.assign(s.core,{ready:true,name:'Marcus Reed',areas:['Work','Gym']});let n=0;
  const add=(c,o)=>{s[c]['s'+(++n)]={at:n,...o}};
  [['Plan the week ahead','High',1,'Work'],['Lower body workout','High',0,'Gym'],['Review monthly budget','Medium',0,'Money'],['Clean the car','Low',0,'Home']].forEach(([title,pri,done,area])=>add('tasks',{title,pri,done:!!done,area,date:t,auto:false,impact:1,due:'today'}));
  add('tasks',{title:'Send client proposal',pri:'High',area:'Work',date:addD(t,2),impact:2,due:'week',auto:true});
  for(let i=1;i<7;i++){add('tasks',{title:'Finish top work task',pri:'High',done:i%3!==0,area:'Work',date:addD(t,-i),moved:true,impact:2,due:'today'});add('tasks',{title:'Inbox to zero',pri:'Low',done:i%2===0,area:'Work',date:addD(t,-i),moved:true,impact:0,due:'none'})}
  const hs=[['Drink water',.9],['Work out',.6],['Read 10 pages',.7],['Sleep 7+ hours',.75]].map(([name,p])=>{add('habits',{name,days:[0,1,2,3,4,5,6],start:addD(t,-40)});return['s'+n,p]});
  for(let i=1;i<30;i++){const h={};hs.forEach(([id,p],j)=>{if((i*37+j*53)%100<p*100)h[id]=1});s.days[addD(t,-i)]={h}}
  s.days[t]={h:{[hs[0][0]]:1}};
  add('goals',{name:'Savings',target:5000,saved:1350,weekly:250});const sv='s'+n;[250,180,300,250,220].forEach((x,i)=>add('deposits',{goal:sv,amt:x,date:addD(t,-7*(i+1))}));add('goals',{name:'Dream car',target:18000,saved:4200,weekly:150});const cr='s'+n;add('deposits',{goal:cr,amt:150,date:addD(t,-6)});
  const oct=(+t.slice(0,4)+(t.slice(5,7)>'09'?1:0))+'-10-10';add('dreams',{name:'Hike Yosemite',date:oct,pic:'yosemite',why:'Four days off the grid'});add('dreams',{name:'Dream car',pic:'car',goal:cr});add('dreams',{name:'San Diego trip',date:addD(t,130),pic:'sandiego'});
  add('projects',{name:'Launch side business',steps:[{id:'a',t:'Pick a name',done:true},{id:'b',t:'Build one-page site'},{id:'c',t:'Get three customers'}]});
  add('txns',{type:'in',amt:3200,cat:'Pay',date:t.slice(0,8)+'01'});add('txns',{type:'out',amt:1150,cat:'Rent',date:t.slice(0,8)+'01'});add('txns',{type:'out',amt:240,cat:'Food',date:t});
  add('workouts',{name:'Upper body',min:55,date:addD(t,-1)});add('workouts',{name:'Run',min:30,date:addD(t,-3)});return s}
