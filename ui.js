'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(t){const d=document.createElement('div');d.textContent=t;$('#toast').replaceChildren(d);clearTimeout(toast.t);toast.t=setTimeout(()=>d.remove(),4000)}
function alertUser(t){const w=$('#warn');w.hidden=false;w.textContent='⚠️ '+t+'  (tap to dismiss)';w.onclick=()=>w.hidden=true;if(native)native.notify('Nexa V',t)}
let askQ=Promise.resolve();
function ask(title,body,btns){return askQ=askQ.then(()=>new Promise(done=>{const m=$('#modal');m.hidden=false;
 m.innerHTML=`<div class="card"><h3>${esc(title)}</h3>${body?`<pre>${esc(body)}</pre>`:''}<div class="row">${btns.map(([v,l],i)=>`<button data-v="${v}" class="${i?'':'pri'}">${esc(l)}</button>`).join('')}</div></div>`;
 m.querySelectorAll('button').forEach(b=>b.onclick=()=>{m.hidden=true;done(b.dataset.v)})}))}
const yes=async(t,b)=>await ask(t,b,[['y','Yes'],['n','Cancel']])==='y';
function open_(url){if(native)native.openUrl(url);else window.open(url,'_blank','noopener')}
function copy(t){if(native){native.copy(t);return toast('Copied')}navigator.clipboard.writeText(t).then(()=>toast('Copied'),()=>ask('Copy this',t,[['ok','Close']]))}
function share(t){if(native)native.share(t);else if(navigator.share)navigator.share({text:t}).catch(()=>{});else copy(t)}
function download(name,type,text){if(native){if(native.saveFile(name,type,text))toast('Saved to Downloads: '+name);return}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();toast('Downloaded '+name)}

/* ---------- form helpers ---------- */
const get=p=>p.split('.').reduce((o,k)=>o[k],S);
function set(p,v){const k=p.split('.'),l=k.pop();k.reduce((o,x)=>o[x],S)[l]=v;save()}
const field=(p,label,type='input',extra='')=>`<label>${label}</label>`+(type==='area'?`<textarea data-f="${p}" ${extra}>${esc(get(p))}</textarea>`:`<input data-f="${p}" value="${esc(get(p))}" ${extra}>`);
const select=(p,label,opts)=>`<label>${label}</label><select data-f="${p}">${opts.map(o=>{const[v,t]=Array.isArray(o)?o:[o,o];return`<option value="${esc(v)}" ${String(get(p))===String(v)?'selected':''}>${esc(t)}</option>`}).join('')}</select>`;
const toggle=(p,label,sub='')=>`<label class="tg"><span>${label}${sub?`<small>${sub}</small>`:''}</span><input type="checkbox" data-f="${p}" ${get(p)?'checked':''}><i></i></label>`;
const chips=()=>`<div class="chips">${Object.entries(CH).map(([id,c])=>`<button data-a="chip" data-v="${id}" class="${S.ch[id].on?'on':''}">${c.icon} ${c.label.split(' ')[0]}<small>${!S.ch[id].on?'Off':CH[id].ready(S.integ)?'On':'Setup'}</small></button>`).join('')}</div>`;

const TEMPLATES={
 Restaurant:{name:'City Grill Restaurant',role:'Order and reservation agent',about:'Family restaurant with delivery and dine-in.',data:'Open daily 12 PM to 12 AM. Delivery within 5 km, fee Rs 150, about 45 minutes. Cash on delivery.',collect:'Name, phone, order, delivery address',items:[{n:'Chicken Biryani',p:'Rs 350'},{n:'Chicken Karahi (half)',p:'Rs 900'},{n:'Seekh Kabab (4)',p:'Rs 480'}]},
 Clinic:{name:'Care Plus Clinic',role:'Appointment booking receptionist. Never give medical advice.',about:'General practice clinic.',data:'Monday to Saturday, 9 AM to 8 PM. For emergencies tell the caller to contact emergency services immediately.',collect:'Name, phone, preferred date and time',items:[{n:'Consultation',p:'Rs 1500'}]},
 'Online Store':{name:'Trend Store',role:'Sales and order support',about:'Online clothing store.',data:'Delivery 3 to 5 working days. Exchange within 7 days with receipt.',collect:'Name, phone, product, size, address',items:[{n:'Cotton Shirt',p:'Rs 1800'}]},
 'Real Estate':{name:'Prime Properties',role:'Property enquiry agent',about:'Property sales and rentals.',data:'Office hours 10 AM to 7 PM.',collect:'Name, phone, budget, area, buy or rent',items:[]},
 School:{name:'Bright Future School',role:'Admissions help desk',about:'Private school.',data:'Admissions office open Monday to Friday, 8 AM to 2 PM.',collect:'Parent name, phone, child age, class',items:[]}};

const GUIDE=[
['What is Nexa V?','Nexa V is an AI voice customer support agent. It answers customers using only the business information you give it, collects their details, orders and bookings, and sends the results to you automatically.'],
['Who is it for?','Restaurants, clinics (appointments only), shops and online stores, real estate agencies, schools, salons and service businesses. Anyone who answers the same questions every day.'],
['What your phone needs','Android 8 or newer, internet, microphone permission and notification permission. Keep Android System WebView and Chrome updated. For background use open Settings > Device > Battery permission and set Nexa V to Unrestricted.'],
['Step 1: Add an API key','Open Keys, tap "Create a key in Google AI Studio", copy the key, paste it and tap Add and test. Google limits are applied per project. Mark a billing-enabled key as paid backup if you want automatic failover when quota runs out. Google does not report remaining tokens, so the meter is based on the budget you set.'],
['Step 2: Set up your business','Open Business. Pick a template or write your own details. Add products with prices and common questions with answers. You can create several agents and switch between them. Import .txt or .csv files for long data.'],
['Step 3: Choose a voice','Open Voice, choose a voice, tone and pace, then preview it.'],
['Step 4: Turn on channels','Use the channel buttons on the Agent screen or open Settings > Channels. A channel that is off is disabled. When On and Send automatically is on, results are sent after each call without asking.'],
['Google Sheets','Create a Google Sheet > Extensions > Apps Script. In Nexa V open Settings > Google Sheets > Copy script, paste it, change SECRET, save. Deploy > New deployment > Web app, Execute as Me, access Anyone. Paste the /exec URL and the same secret into Nexa V and press Test. Nexa V cannot read the reply, so check the sheet yourself.'],
['Telegram (fully automatic)','In Telegram message @BotFather, send /newbot and copy the token. Send any message to your bot, open https://api.telegram.org/bot<TOKEN>/getUpdates in a browser and copy chat id. Paste both and press Test.'],
['WhatsApp','Open mode: after a call Nexa V opens WhatsApp with the message ready and you tap Send. Cloud API mode sends automatically but needs a Meta business account, token and phone number ID. Meta rules and charges apply, and free-form messages are only delivered if the owner number messaged your business number in the last 24 hours. A success message means Meta accepted the request.'],
['Email, Webhook and Discord','Email opens a ready draft. Webhook sends every call as JSON to Make, Zapier or n8n so you can connect thousands of apps. For Discord paste a channel webhook URL.'],
['Automation','Settings > Automation controls the AI summary, which calls are sent, instant owner alerts and transcripts. Failed sends stay in the outbox and are retried.'],
['Taking calls','Press Start call and talk. The call continues in the background while the notification is visible. Press End call to stop. Nexa V does not answer SIM or WhatsApp phone calls.'],
['Testing on another phone','Settings > Test link. Enter your GitHub Pages address, create a link and share it. It works for one call within 30 minutes and contains your business data, so share it only with people you trust. Results from that call are not saved in your app; the caller can send you the summary on WhatsApp.'],
['Customers','Every call is saved with summary, orders, bookings and transcript. Search, filter, change status, add notes, export CSV, or reset the counter without deleting records.'],
['Backup and updates','Settings > Data > Backup saves agents and calls to Downloads (API keys and secrets are not included). Make a backup before installing an update.'],
['Privacy and good practice','Tell callers they are speaking with an AI and that details are saved. On the free Gemini tier Google may review and use content, so use a paid key for real customer data. Users in the EEA, UK and Switzerland must use paid services. The API is for users 18 and older.'],
['Troubleshooting','No sound: raise media volume. Mic blocked: allow it in Android app settings. Quota reached: wait for the daily reset or add a paid key. Model error: Keys > Refresh models. Stops in background: allow unrestricted battery.']];
const guideHTML=()=>'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Nexa V Guide</title><body style="font:16px/1.6 system-ui;max-width:720px;margin:auto;padding:24px"><h1>Nexa V Pro: User Guide</h1>'+GUIDE.map(([h,t])=>`<h2>${esc(h)}</h2><p>${esc(t)}</p>`).join('');

/* ---------- views ---------- */
const TABS=[['home','🎙️','Agent'],['biz','🏢','Business'],['voice','🔊','Voice'],['keys','🔑','Keys'],['customers','👥','Customers'],['settings','⚙️','Settings']];
let tab='home',filter='All',query='',locked=false;
function go(t,quiet){if(locked)return;tab=t;$('#nav').innerHTML=GUEST?'':TABS.map(([id,i,l])=>`<button data-t="${id}" class="${id===t?'on':''}"><span>${i}</span>${l}</button>`).join('');
 const v=$('#view'),y=scrollY;v.innerHTML=VIEWS[t]();v.className=quiet?'quiet':'';if(!quiet){v.style.animation='none';v.offsetHeight;v.style.animation=''}bind();scrollTo(0,quiet?y:0)}
function refresh(){if(!locked&&(tab==='home'||tab==='customers')&&!(document.activeElement&&document.activeElement.id==='q'))go(tab,true)}
const agentPick=()=>`<select id="agent">${S.agents.map(a=>`<option value="${a.id}" ${a.id===S.active?'selected':''}>${esc(a.biz.name||'Untitled agent')}</option>`).join('')}</select>`;
function week(){const d=[...Array(7)].map((_,i)=>{const x=new Date();x.setDate(x.getDate()-6+i);const key=x.toLocaleDateString('en-CA');return[x.toLocaleDateString('en',{weekday:'short'}),S.calls.filter(c=>new Date(c.at).toLocaleDateString('en-CA')===key).length]}),m=Math.max(1,...d.map(x=>x[1]));
 return`<div class="card"><h3>Last 7 days</h3><div class="chart">${d.map(([l,n])=>`<div><b>${n}</b><i style="height:${Math.round(n/m*70)+3}px"></i><small>${l}</small></div>`).join('')}</div></div>`}

const VIEWS={
 home(){const all=S.calls.filter(c=>c.at>S.counterSince),t=all.filter(c=>new Date(c.at).toLocaleDateString('en-CA')===today()),k=S.keys.find(usable);
  const orb=`<div class="orbw"><h2>${esc((GUEST?GUEST.b.name:S.biz.name)||'Your Voice Agent')}</h2><canvas id="orb"></canvas><div id="state"></div>
  <button id="call" data-a="call" class="${Agent.on?'red':'pri'}">${Agent.on?'■ End call':'● Start call'}</button>${Agent.on?`<button data-a="mute">${Agent.muted?'🔇 Unmute':'🎤 Mute'}</button>`:''}</div><div class="card" id="log"></div>`;
  if(GUEST)return orb+`<div class="card"><small>This is a test call with an AI agent. Your voice is processed by Google Gemini. After the call you can send the summary to the business.</small></div>`;
  return`<div class="card slim">${agentPick()}</div>`+chips()+orb+
  `<div class="grid"><div class="card"><strong data-n="${t.length}">${t.length}</strong><small>Calls today</small></div><div class="card"><strong data-n="${all.length}">${all.length}</strong><small>Counter total</small></div><div class="card"><strong>${t.reduce((n,c)=>n+c.orders.length,0)}</strong><small>Orders today</small></div>
  <div class="card"><strong>${t.reduce((n,c)=>n+c.appts.length,0)}</strong><small>Bookings today</small></div><div class="card"><strong>${S.calls.filter(c=>c.followUp&&c.status!=='Done').length}</strong><small>Follow-ups</small></div><div class="card"><strong>${S.queue.length}</strong><small>Outbox</small></div></div>`+
  (S.queue.length?`<div class="card"><div class="row sp" style="margin:0"><span>📤 ${S.queue.length} waiting to send</span><button data-a="retry">Send now</button></div><small>${esc((S.queue.find(q=>q.error)||{}).error||'')}</small></div>`:'')+week()+
  (k?`<div class="card"><div class="row sp" style="margin:0"><span>🔑 ${esc(k.label)}</span><small>${Math.max(0,k.budget-usage(k).tokens).toLocaleString()} left of budget</small></div><div class="meter ${pct(k)>=80?'hot':''}"><i style="width:${pct(k)}%"></i></div></div>`:
  `<div class="card">Add an API key to activate your agent.<div class="row"><button class="pri" data-a="tab" data-v="keys">Add key</button></div></div>`)},
 biz(){const p='biz.';
  const rows=(list,a,b,la,lb)=>S.biz[list].map((x,i)=>`<div class="line"><input data-f="biz.${list}.${i}.${a}" value="${esc(x[a])}" placeholder="${la}"><input data-f="biz.${list}.${i}.${b}" value="${esc(x[b])}" placeholder="${lb}"><button data-a="delrow" data-v="${list}:${i}">✕</button></div>`).join('');
  return`<h2>Business Brain</h2><div class="card">${agentPick()}<div class="row"><button data-a="newagent">+ New agent</button><button data-a="delagent">Delete agent</button></div><label>Start from a template</label><div class="row" style="margin:0">${Object.keys(TEMPLATES).map(n=>`<button data-a="template" data-v="${n}">${n}</button>`).join('')}</div></div>
  <div class="card"><h3>Profile</h3>${field(p+'name','Business name')}${field(p+'role','Agent role')}${field(p+'about','About the business and what the agent is for','area')}${select(p+'lang','Call language',[['auto','Auto: match the caller'],'English','Urdu','Hindi','Punjabi','Pashto','Sindhi','Arabic','Spanish','French'])}${field(p+'greeting','Opening sentence (optional)')}</div>
  <div class="card"><h3>Products and prices</h3>${rows('items','n','p','Product or service','Price')}<div class="row"><button data-a="addrow" data-v="items">+ Add product</button></div></div>
  <div class="card"><h3>Questions and answers</h3>${rows('faqs','q','a','Question','Answer')}<div class="row"><button data-a="addrow" data-v="faqs">+ Add FAQ</button></div></div>
  <div class="card"><h3>Knowledge and rules</h3>${field(p+'data','Timings, address, policies and any other data','area','rows="8"')}${field(p+'collect','Information to collect from each customer','area')}${field(p+'extra','Extra instructions','area')}<div class="row"><label class="btn">Import .txt / .csv<input type="file" id="file" accept=".txt,.csv,.md" hidden></label><button class="pri" data-a="saved">Save</button></div></div>`},
 voice(){return`<h2>Voice Studio</h2><div class="card">${select('voice.name','Voice',['Kore','Puck','Charon','Fenrir','Aoede','Leda','Orus','Zephyr'])}${select('voice.style','Tone',['Friendly and professional','Formal and respectful','Energetic sales','Calm and reassuring','Short and direct'])}${select('voice.speed','Speaking pace',['slow','normal','fast'])}<label>Pitch (also changes speed slightly): <span id="rv">${S.voice.rate}</span></label><input type="range" min="0.9" max="1.1" step="0.01" data-f="voice.rate" value="${S.voice.rate}"><div class="row"><button class="pri" data-a="preview">▶ Preview voice</button></div></div>`},
 keys(){const on=S.keys.filter(usable);return`<h2>API Keys and Models</h2><div class="grid"><div class="card"><strong>${on.length}/${S.keys.length}</strong><small>Keys ready</small></div><div class="card"><strong>${compact(S.keys.reduce((n,k)=>n+usage(k).tokens,0))}</strong><small>Tokens today</small></div><div class="card"><strong>${compact(on.reduce((n,k)=>n+Math.max(0,k.budget-k.tokens),0))}</strong><small>Budget left</small></div></div>
  <div class="card"><h3>Add a Gemini key</h3><button data-a="studio">↗ Create a key in Google AI Studio</button><label>Label</label><input id="kl" placeholder="My key"><label>API key</label><input id="kv" type="password" autocomplete="off"><label>Daily token budget (for warnings)</label><input id="kb" type="number" value="500000"><label class="row"><input type="checkbox" id="kp"> Paid backup key (billing enabled)</label><div class="row"><button class="pri" data-a="addkey">Add and test</button></div></div>`+
  S.keys.map((k,i)=>{const p=pct(k),st=k.off?['','Disabled']:k.status==='bad'?['bad','Invalid']:k.status==='limit'?['warn','Quota reached']:['ok','Ready'];
  return`<div class="card ${k.off?'dim':''}"><div class="row sp" style="margin:0"><div class="gauge" style="--p:${p}"><b>${p}%</b></div><div class="grow"><h3>${i+1}. ${esc(k.label)} ${k.paid?'💳':''}</h3><small>••••${esc(k.key.slice(-4))} · ${k.tokens.toLocaleString()} used · ${Math.max(0,k.budget-k.tokens).toLocaleString()} left · ${k.sessions} sessions</small></div><span class="tag ${st[0]}">${st[1]}</span></div><div class="row"><button data-a="test" data-v="${i}">Test</button><button data-a="keyoff" data-v="${i}">${k.off?'Enable':'Disable'}</button><button data-a="up" data-v="${i}">↑ Priority</button><button data-a="delkey" data-v="${i}">Delete</button></div></div>`}).join('')+
  `<div class="card"><h3>Models in priority order</h3>${['Primary','Backup 1','Backup 2'].map((l,i)=>select('models.'+i,l,[['','None'],...S.modelList])).join('')}<div class="row"><button data-a="models">Refresh models</button></div></div><div class="card"><small>Invalid keys switch to the next key. When quota is reached the app moves to a paid backup key, then to the next model. Extra keys in one Google project do not add quota. Remaining tokens are an estimate based on your budget.</small></div>`},
 customers(){return`<h2>Customers</h2><div class="card"><input id="q" placeholder="🔍 Search name, number, order" value="${esc(query)}"><div class="row">${['All','New','In progress','Done','Follow-up'].map(f=>`<button data-a="filter" data-v="${f}" class="${filter===f?'pri':''}">${f}</button>`).join('')}</div><div class="row"><button data-a="manual">+ Add record</button><button data-a="csv">Export CSV</button><button data-a="reset">Reset counter</button></div></div><div id="list">${list()}</div>`},
 settings(){const i='integ.';
  const forms={sheet:field(i+'sheetUrl','Apps Script web app URL')+field(i+'sheetSecret','Secret (same as in the script)','input','type="password"')+`<div class="row"><button data-a="script">Copy script</button></div>`,
   telegram:field(i+'tgToken','Bot token','input','type="password"')+field(i+'tgChat','Chat ID'),
   whatsapp:field(i+'wa','Owner WhatsApp number with country code')+select(i+'waMode','Mode',[['open','Open WhatsApp, I tap Send'],['api','Cloud API, automatic (Meta account needed)']])+field(i+'waPhoneId','Cloud API phone number ID')+field(i+'waToken','Cloud API token','input','type="password"'),
   email:field(i+'email','Owner email'),webhook:field(i+'hook','Webhook URL'),discord:field(i+'discord','Discord webhook URL')};
  return`<h2>Control Center</h2><button class="card wide" data-a="guide">📘 <b>User Guide</b><small>How to use Nexa V, step by step</small></button><h3 class="sec">Channels</h3>${chips()}`+
  Object.entries(CH).map(([id,c])=>`<div class="card" id="c-${id}">${toggle('ch.'+id+'.on',c.icon+' '+c.label)}<fieldset ${S.ch[id].on?'':'disabled'}>${toggle('ch.'+id+'.auto','Send automatically after every call')}${forms[id]}<div class="row"><button data-a="try" data-v="${id}">Test</button></div></fieldset></div>`).join('')+
  `<h3 class="sec">Automation</h3><div class="card">${toggle('auto.summary','AI call summary','Uses a few extra tokens')}${toggle('auto.instant','Instant owner alert','Telegram and Discord, during the call')}${toggle('auto.transcript','Include full transcript','Google Sheets and webhook')}${select('auto.rule','Which calls to send',[['all','All calls'],['orders','Only calls with orders'],['appts','Only calls with bookings'],['action','Only calls that need action']])}</div>
  <h3 class="sec">Share and test</h3><div class="card">${field('pagesUrl','Your GitHub Pages address')}<small>The link works for one call within 30 minutes. Your API key is not included; your business data is.</small><div class="row"><button class="pri" data-a="link">Create test link</button></div></div>
  <h3 class="sec">Security and device</h3><div class="card">${toggle('sec.every','Ask for access code on every launch')}${toggle('keepAwake','Keep screen awake during calls')}<div class="row"><button data-a="lock">🔒 Lock now</button>${native?'<button data-a="battery">Battery permission</button>':''}</div></div>
  <h3 class="sec">Data</h3><div class="card"><div class="row" style="margin:0"><button data-a="dguide">⬇ Download guide</button><button data-a="backup">⬇ Backup</button><label class="btn">Restore<input type="file" id="restore" accept=".json,application/json" hidden></label><button data-a="wipe">Delete all calls</button></div></div><p class="mut center">Nexa V Pro 2.0</p>`},
 guide(){return`<div class="row sp"><button data-a="tab" data-v="settings">← Back</button><button class="pri" data-a="dguide">⬇ Download</button></div><h2>User Guide</h2>${GUIDE.map(([h,t],i)=>`<details class="card" ${i?'':'open'}><summary>${esc(h)}</summary><p>${esc(t)}</p></details>`).join('')}`}};
const compact=n=>Intl.NumberFormat('en',{notation:'compact'}).format(n);

function list(){const q=query.toLowerCase();const L=S.calls.filter(c=>(filter==='All'||(filter==='Follow-up'?c.followUp&&c.status!=='Done':c.status===filter))&&(summary(c)+c.status).toLowerCase().includes(q));
 if(!L.length)return'<div class="card mut">No records yet.</div>';
 const seen={};S.calls.forEach(c=>{const p=c.phone.replace(/\D/g,'');if(p)seen[p]=(seen[p]||0)+1});
 return L.slice(0,200).map(c=>{const n=seen[c.phone.replace(/\D/g,'')];return`<div class="card tap" data-a="open" data-v="${esc(c.id)}"><div class="row sp" style="margin:0"><h3>${esc(c.name||'Unknown caller')}</h3><span class="tag ${c.status==='Done'?'ok':c.status==='New'?'warn':''}">${esc(c.status)}</span></div><small>${esc(c.phone||'No number')} ${n>1?'· '+n+' calls':''} · ${esc(new Date(c.at).toLocaleString())}</small><div>${esc(c.summary||c.orders[0]||c.need||c.messages[0]||'')}</div><small>${Object.entries(c.sent).map(([k,v])=>CH[k]?CH[k].icon+' '+esc(v):'').join('  ')}</small></div>`}).join('')}
async function detail(id){const c=S.calls.find(x=>x.id===id);if(!c)return;
 const a=await ask(c.name||'Customer',summary(c)+'\nStatus: '+c.status+'\n\n'+transcript(c),[['send','Send to channels'],['status','Change status'],['edit','Edit'],['call','WhatsApp customer'],['share','Share'],['del','Delete'],['x','Close']]);
 if(a==='send'){const ids=Object.keys(CH).filter(live);if(!ids.length)return toast('Turn on and set up a channel first');ids.forEach(i=>enqueue(c.id,i));flushQueue(true)}
 if(a==='status'){c.status={New:'In progress','In progress':'Done',Done:'New'}[c.status]||'New';save();go(tab,true);toast('Status: '+c.status)}
 if(a==='edit')edit(c);
 if(a==='call'){if(!c.phone)return toast('No phone number');open_(waLink(c.phone,'Hello '+c.name))}
 if(a==='share')share(summary(c));if(a==='del'&&await yes('Delete this record?')){S.calls=S.calls.filter(x=>x!==c);save();go(tab)}}
function edit(c,isNew){const m=$('#modal');m.hidden=false;const f=[['name','Name'],['phone','Phone'],['need','Need'],['followUp','Follow-up'],['note','Add note']];
 m.innerHTML=`<div class="card"><h3>${isNew?'New record':'Edit record'}</h3>${f.map(([k,l])=>`<label>${l}</label><input id="e-${k}" value="${esc(c[k]||'')}">`).join('')}<div class="row"><button class="pri" id="ok">Save</button><button id="no">Cancel</button></div></div>`;
 $('#no').onclick=()=>m.hidden=true;$('#ok').onclick=()=>{for(const[k]of f.slice(0,4))c[k]=$('#e-'+k).value.trim();const n=$('#e-note').value.trim();if(n)c.notes.push(n);if(isNew)S.calls.unshift(c);save();m.hidden=true;go(tab,true)}}

const ACT={
 tab:v=>go(v),saved:()=>{save();toast('Saved')},
 async call(){if(Agent.on)return Agent.stop();await Agent.start();go('home')},
 mute(){Agent.muted=!Agent.muted;if(Agent.muted)Agent.tx({realtimeInput:{audioStreamEnd:true}});go('home',true)},
 async preview(){if(Agent.on)return toast('End the current call first');if(await Agent.start({preview:true}))toast('Playing preview...')},
 chip(id){const c=S.ch[id];c.on=!c.on;save();if(c.on&&!CH[id].ready(S.integ)){go('settings');$('#c-'+id).scrollIntoView({block:'center'});return toast('Fill in the '+CH[id].label+' details')}go(tab,true);toast(CH[id].label+(c.on?' enabled':' disabled'))},
 retry:()=>flushQueue(true),
 studio:()=>open_('https://aistudio.google.com/apikey'),
 async addkey(){const key=$('#kv').value.trim();if(key.length<20)return toast('Paste the full key');if(S.keys.some(k=>k.key===key))return toast('This key is already added');
  S.keys.push({key,label:$('#kl').value.trim()||'Key '+(S.keys.length+1),budget:Math.max(0,+$('#kb').value||0),paid:$('#kp').checked,status:'ok',tokens:0,sessions:0,day:quotaDay()});save();await ACT.test(S.keys.length-1)},
 async test(i){const k=S.keys[i];toast('Testing...');try{const m=await listModels(k.key);k.status='ok';if(m.length){S.modelList=m;if(!m.includes(S.models[0]))S.models=[m[0],m[1]||'',m[2]||'']}toast('Key works. '+m.length+' voice models found')}catch(e){const t=errorKind(e.message);if(t==='bad'||t==='limit')k.status=t;toast('Test failed: '+e.message)}save();go('keys',true)},
 models(){const i=S.keys.findIndex(usable);if(i<0)return toast('Add a key first');return ACT.test(i)},
 keyoff(i){S.keys[i].off=!S.keys[i].off;save();go('keys',true)},
 up(i){i=+i;if(i){[S.keys[i-1],S.keys[i]]=[S.keys[i],S.keys[i-1]];save();go('keys',true)}},
 async delkey(i){if(await yes('Delete key "'+S.keys[i].label+'"?')){S.keys.splice(i,1);save();go('keys',true)}},
 newagent(){const a={id:uid(),biz:clone(BIZ),voice:clone(VOICE)};S.agents.push(a);setAgent(a.id);go('biz')},
 async delagent(){if(S.agents.length<2)return toast('You need at least one agent');if(await yes('Delete this agent?')){S.agents=S.agents.filter(a=>a.id!==S.active);setAgent(S.agents[0].id);go('biz')}},
 async template(n){if((S.biz.name||S.biz.data)&&!await yes('Replace this agent\'s business details?'))return;Object.assign(S.biz,clone(BIZ),clone(TEMPLATES[n]));save();go('biz',true);toast(n+' template loaded. Edit it with your real details.')},
 addrow(l){S.biz[l].push(l==='items'?{n:'',p:''}:{q:'',a:''});save();go('biz',true)},
 delrow(v){const[l,i]=v.split(':');S.biz[l].splice(+i,1);save();go('biz',true)},
 open:id=>detail(id),filter(f){filter=f;go('customers',true)},manual(){edit(newCall(),true)},
 csv(){const d=csv();if(!d)return toast('No data yet');download('nexa-v-customers.csv','text/csv',d)},
 backup(){download('nexa-v-backup.json','application/json',backup())},
 guide:()=>go('guide'),dguide(){download('Nexa-V-Guide.html','text/html',guideHTML())},
 async reset(){if(await yes('Reset the counter?','Customer records are kept.')){S.counterSince=Date.now();save();toast('Counter reset')}},
 async wipe(){if(await yes('Delete all calls?','This cannot be undone.')){S.calls=[];S.queue=[];save();go('settings',true)}},
 async script(){try{const t=await(await fetch('Code.gs')).text();if(await ask('Google Apps Script',t,[['c','Copy'],['x','Close']])==='c')copy(t)}catch(e){toast('Script file not found')}},
 async try(id){if(!CH[id].ready(S.integ))return toast('Fill in the details first');const c=Object.assign(newCall(),{name:'Test Customer',phone:'03000000000',need:'Nexa V test',summary:'This is a test message.'});
  try{await CH[id].send(S.integ,c);toast(CH[id].label+': request sent. Please check it arrived.')}catch(e){toast('Failed: '+e.message)}},
 battery:()=>native.battery(),lock:()=>showLock(),
 async link(){const base=S.pagesUrl||(native?'':location.href);if(!/^https:\/\//.test(base))return toast('Enter your https GitHub Pages address');
  try{toast('Creating link...');const u=await makeTestLink(base);if(await ask('Test link ready',u,[['s','Share'],['c','Copy']])==='s')share(u);else copy(u)}catch(e){toast('Could not create link: '+e.message)}}};

function bind(){
 document.querySelectorAll('[data-f]').forEach(el=>el.oninput=el.onchange=ev=>{const p=el.dataset.f;set(p,el.type==='checkbox'?el.checked:p==='voice.rate'?+el.value:el.value);if(p==='voice.rate')$('#rv').textContent=el.value;if(el.type==='checkbox'&&ev.type==='change'&&p.startsWith('ch.'))go(tab,true)});
 const a=$('#agent');if(a)a.onchange=()=>{if(Agent.on){a.value=S.active;return toast('End the call first')}setAgent(a.value);go(tab,true)};
 const q=$('#q');if(q)q.oninput=()=>{query=q.value;$('#list').innerHTML=list()};
 const f=$('#file');if(f)f.onchange=async()=>{const x=f.files[0];if(!x)return;if(x.size>200000)return toast('File must be under 200 KB');S.biz.data=(S.biz.data+'\n'+await x.text()).trim();save();go('biz',true)};
 const r=$('#restore');if(r)r.onchange=async()=>{const x=r.files[0];if(!x||!await yes('Restore backup?','Current agents and calls will be replaced.'))return;try{restore(await x.text());go('settings');toast('Backup restored')}catch(e){toast('Restore failed: '+e.message)}};
 drawLog();stateText()}
document.addEventListener('click',e=>{if(locked)return;const t=e.target.closest('[data-t]');if(t)return go(t.dataset.t);const a=e.target.closest('[data-a]');if(a&&ACT[a.dataset.a])ACT[a.dataset.a](a.dataset.v);if(e.target.id==='orb')ACT.call()});
function drawLog(){const l=$('#log');if(!l)return;const L=Agent.call?Agent.call.lines:[];l.hidden=!L.length;l.innerHTML=L.slice(-30).map(x=>`<p class="${x.u?'u':''}">${esc(x.t)}</p>`).join('');l.scrollTop=l.scrollHeight}
const NAMES={idle:'Tap to start talking',connecting:'Connecting',listening:'Listening',speaking:'Speaking',reconnecting:'Reconnecting'};
function stateText(){const s=$('#state');if(s)s.textContent=NAMES[Agent.state];const c=$('#chip');c.textContent=Agent.on?'Live':'Offline';c.className=Agent.on?'on':''}
Agent.ui=async(ev,call)=>{if(ev==='line')return drawLog();if(ev==='state'){stateText();if(Agent.state==='idle'&&tab==='home')go('home',true);return}
 if(ev==='ended'){if(GUEST){const a=await ask('Call ended',summary(call),[['wa','Send to business on WhatsApp'],['x','Close']]);if(a==='wa')open_(waLink(GUEST.wa,summary(call)));return}
  S.calls.unshift(call);S.calls=S.calls.slice(0,1000);save();refresh();await processCall(call)}};

/* ---------- access code ---------- */
const GATE='f4444d2fb29a139c2ebb112e35606a246c237c6c20e65b18c3a4722f37ca0998';
async function sha(t){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const remembered=()=>{try{return localStorage.getItem('nexav-open')===GATE}catch(e){return false}};
function showLock(){if(Agent.on)Agent.stop();locked=true;$('#modal').hidden=true;const l=$('#lock');l.hidden=false;l.className='';
 l.innerHTML=`<div class="scan"></div><img src="assets/logo.png" alt=""><h1>NEXA <b>V</b></h1><p>Enter your access code</p><form><input type="password" id="code" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Access code"><button class="pri">Unlock</button></form><small id="bad"></small>`;
 l.querySelector('form').onsubmit=async e=>{e.preventDefault();if(await sha($('#code').value.trim().toLowerCase())===GATE){try{localStorage.setItem('nexav-open',GATE)}catch(x){}locked=false;l.className='open';setTimeout(()=>l.hidden=true,600);go(S.keys.length?'home':'keys');flushQueue()}else{$('#bad').textContent='Incorrect code';l.className='';l.offsetWidth;l.className='shake'}}}

/* ---------- animations ---------- */
const bg=$('#bg'),bx=bg.getContext('2d'),dots=Array.from({length:46},()=>({x:Math.random(),y:Math.random(),a:(Math.random()-.5)*4e-4,b:(Math.random()-.5)*4e-4}));
let lv=0;
function frame(t){
 if(!document.hidden){
  const W=innerWidth,H=innerHeight;if(bg.width!==W||bg.height!==H){bg.width=W;bg.height=H}bx.fillStyle='#07080d';bx.fillRect(0,0,W,H);
  dots.forEach((d,i)=>{d.x=(d.x+d.a+1)%1;d.y=(d.y+d.b+1)%1;bx.fillStyle='rgba(110,170,255,.55)';bx.fillRect(d.x*W,d.y*H,2,2);
   for(let j=i+1;j<dots.length;j++){const e=dots[j],r=Math.hypot((d.x-e.x)*W,(d.y-e.y)*H);if(r<110){bx.strokeStyle=`rgba(110,120,255,${.18*(1-r/110)})`;bx.beginPath();bx.moveTo(d.x*W,d.y*H);bx.lineTo(e.x*W,e.y*H);bx.stroke()}}});
  const o=$('#orb');if(o){const s=Math.round(o.clientWidth*devicePixelRatio);if(o.width!==s||o.height!==s)o.width=o.height=s;const x=o.getContext('2d'),c=s/2,T=t/1000;lv+=(Math.min(1,Agent.getLevel()*6)-lv)*.2;
   x.clearRect(0,0,s,s);const g=x.createRadialGradient(c,c,0,c,c,c*(.55+lv*.3));g.addColorStop(0,'rgba(190,245,255,.95)');g.addColorStop(.35,Agent.state==='speaking'?'rgba(139,107,255,.75)':'rgba(40,190,240,.6)');g.addColorStop(1,'rgba(60,40,160,0)');x.fillStyle=g;x.beginPath();x.arc(c,c,c,0,7);x.fill();
   for(let r=0;r<4;r++){x.beginPath();for(let a=0;a<=6.30;a+=.05){const rad=c*(.42+r*.09)+Math.sin(a*(3+r)+T*(1.5+r*.5))*c*(.012+lv*.09);x[a?'lineTo':'moveTo'](c+Math.cos(a)*rad,c+Math.sin(a)*rad)}x.closePath();x.strokeStyle=r%2?'rgba(139,107,255,.55)':'rgba(79,227,255,.55)';x.lineWidth=1.5*devicePixelRatio;x.stroke()}
   for(let i=0;i<24;i++){const a=i/24*6.283+T*.25,r=c*(.8+Math.sin(T*2+i)*.04+lv*.1);x.fillStyle='rgba(190,230,255,.7)';x.fillRect(c+Math.cos(a)*r,c+Math.sin(a)*r,2*devicePixelRatio,2*devicePixelRatio)}
   x.lineWidth=3*devicePixelRatio;for(let i=0;i<3;i++){x.beginPath();const a=T*(Agent.on?1.4:.4)+i*2.09;x.arc(c,c,c*.9,a,a+.7);x.strokeStyle='#4fe3ff';x.stroke()}}}
 requestAnimationFrame(frame)}
addEventListener('online',()=>flushQueue());document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!locked)flushQueue()});setInterval(()=>{if(!locked)flushQueue()},60000);
(function init(){const h=location.hash;if(h.startsWith('#guest=')){try{GUEST=JSON.parse(unb64(h.slice(7)))}catch(e){toast('Invalid link')}}
 requestAnimationFrame(frame);setTimeout(()=>$('#splash').classList.add('gone'),2100);
 if(GUEST||(!S.sec.every&&remembered())){go(GUEST||S.keys.length?'home':'keys');flushQueue()}else showLock()})();
