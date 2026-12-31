import * as FB from "./fb.js?v=1798712471";
{
const CERTS=["הסעה","תיאומים","מס' 2","דרג א'","דרג ב'","הקפה","גישה","דרג ג'","ACC"];
const MN=["ינואר","פברואר","מרץ","אפריל","מאי","יוני","יולי","אוגוסט","ספטמבר","אוקטובר","נובמבר","דצמבר"];
const DW=["א","ב","ג","ד","ה","ו","ש"];
const PAL=["#4a6b2c","#2f86c8","#c0662f","#7a5a9e","#2f8f7f","#b8892a","#a8433f","#3d5f8f","#6f8f2f","#8a5a3c","#1f6f5c","#c77b5b","#5a7d9a","#9a6b2f","#4f7f4a","#8f4f6f","#2b7a99","#a07a3a","#5f6f2f","#b0583f","#3f7f6f","#6a5a8a","#7f6a2a","#2f6f3f","#9a4f4f","#4a8aa8","#8a7a3f","#5a8f6a","#a8603a","#3a5a7a","#7a8a3a","#8f5f8a","#2f8a5a","#b06a7a","#5f7a3f","#6f4f2f"];
const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const ds=(y,m,d)=>`${y}-${pad(m+1)}-${pad(d)}`;
const pd=s=>{const[y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
const fmt=d=>ds(d.getFullYear(),d.getMonth(),d.getDate());
const add=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return fmt(d)};
const diff=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const TODAY=fmt(new Date());
const nice=s=>{const d=pd(s);return `${DW[d.getDay()]}' ${d.getDate()}.${d.getMonth()+1}`};
const mkey=s=>s.slice(0,7);
const uid=()=>Math.random().toString(36).slice(2,9);
const now=()=>new Date().toLocaleString("he-IL",{day:"numeric",month:"numeric",hour:"2-digit",minute:"2-digit"});
const SH={day:"יום",night:"לילה"};

function initials(list){
  const base=list.map(n=>{const p=n.split(" ");return p[0][0]+"״"+(p[p.length-1][0])});
  return list.map((n,i)=>{
    if(base.filter(b=>b===base[i]).length<2)return base[i];
    const p=n.split(" ");return p[0].slice(0,2)+"״"+p[p.length-1][0];
  });
}
let S={people:[],days:{},reqs:[],published:{},fixedDone:{},sims:[],certs:[...CERTS],feed:[],inbox:{},claims:[],khAlert:{},adminEmails:[],hours:{day:["09:00","16:30"],nightWk:["22:30","06:30"],nightWe:["20:30","07:30"]}};

const base=(()=>{const t=new Date();return (t.getFullYear()*12+t.getMonth())<2027*12?2027*12:t.getFullYear()*12+t.getMonth()})();
const pstart=Math.max(2027*12,base-(base%12)%6);const months=Array.from({length:base+7-pstart},(_,i)=>{const v=pstart+i;return `${Math.floor(v/12)}-${pad(v%12+1)}`});const CURI=base-pstart;
const U={user:null,isAdmin:false,ready:false,peopleLoaded:false,claim:null,roster:[],sf:"",cf:"",q:"",aiMsg:"",mode:"res",pid:null,aid:null,mi:CURI,filter:"all",tab:"cal",atab:"board"};

const P=id=>S.people.find(p=>p.id===id);
const cfg=d=>S.days[d]||(S.days[d]={blocked:false,need:{day:null,night:null},hrs:{day:null,night:null},note:""});
const hrs=(d,sh)=>{const c=S.days[d];if(c&&c.hrs&&c.hrs[sh])return c.hrs[sh];if(sh==="day")return S.hours.day;const w=pd(d).getDay();return (w===5||w===6)?S.hours.nightWe:S.hours.nightWk};
const rh=r=>r.hrs&&r.hrs[0]&&r.hrs[1]?r.hrs:hrs(r.date,r.shift);
const hstr=(d,sh)=>{const h=hrs(d,sh);return `${SH[sh]} (${h[0]}–${h[1]})`};
const mlabel=k=>`${MN[+k.slice(5)-1]} ${k.slice(0,4)}`;
const toast=t=>{const e=$("#toast");e.textContent=t;e.style.display="block";clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display="none",2600)};
const notify=(pid,text)=>{(S.inbox[pid]=S.inbox[pid]||[]).unshift({id:uid(),ts:now(),at:Date.now(),text,read:false})};
const feed=(text,kind)=>S.feed.unshift({id:uid(),ts:now(),at:Date.now(),text,kind,read:false});
const deadline=k=>{const[y,m]=k.split("-").map(Number);const d=new Date(y,m-2,20);return fmt(d)};
const canSubmit=(p,d)=>d>=TODAY&&!cfg(d).blocked&&(p.status==="צו 8"||TODAY<mkey(d)+"-01");
const simOn=d=>S.sims.filter(s=>s.date===d);
const myReq=(pid,d,sh)=>S.reqs.find(r=>r.pid===pid&&r.date===d&&r.shift===sh);

function lastDay(p){
  let l=p.lastBefore||"";
  S.reqs.forEach(r=>{if(r.pid===p.id&&r.approved&&r.date<=TODAY&&r.date>l)l=r.date});
  S.sims.forEach(s=>{if(s.regs.includes(p.id)&&s.date<=TODAY&&s.date>l)l=s.date});
  return l;
}
const PERIOD=d=>{const y=d.slice(0,4),m=+d.slice(5,7);return m<=6?{k:y+"-1",from:y+"-01-01",to:y+"-06-30",lbl:`ינואר–יוני ${y}`}:{k:y+"-2",from:y+"-07-01",to:y+"-12-31",lbl:`יולי–דצמבר ${y}`}};
const curPer=()=>PERIOD(months[U.mi]+"-01");
const isTz=p=>p.status==='הצ"ח';
const ageAt=(bd,d)=>{const a=+d.slice(0,4)-+bd.slice(0,4);return d.slice(5)<bd.slice(5)?a-1:a};
const yYears=p=>isTz(p)?1:!p.bd||!p.yd?null:(a=>a<=35?3:a<=50?2:1)(ageAt(p.bd,p.yd));
const yexp=p=>{if(!p.yd)return "";const n=yYears(p);if(n==null)return p.ye||"";return add(p.yd,0).replace(/^\d{4}/,y=>String(+y+n))};
function stats(p,from,to){const DS=new Set();let d=0,n=0,we=0;S.reqs.forEach(r=>{if(r.pid===p.id&&r.approved&&r.date>=from&&r.date<=to){DS.add(r.date);if(r.shift==="night"){n++;DS.add(add(r.date,1))}const w=pd(r.date).getDay();if(w===5||w===6||(S.days[r.date]&&S.days[r.date].tc))we++}});S.sims.forEach(x=>{if(x.regs.includes(p.id)&&x.date>=from&&x.date<=to)DS.add(x.date)});d=udays(S.reqs.filter(r=>r.pid===p.id&&r.approved&&r.date>=from&&r.date<=to),S.sims.filter(x=>x.regs.includes(p.id)&&x.date>=from&&x.date<=to),p.id);return{d,n,we}}
const TASKS=[{id:"exam",t:"מבחן עיוני – בקיאות בהוראות ונהלים",per:"p"},{id:"theory",t:"יום עיון (הדרכות תקופתיות חובה)",per:"y"},{id:"winter",t:"יום הכנה לחורף + מבחן עיוני (יולי עד 10.10)",per:"y"},{id:"fire",t:'חתימה על טופס "חריג קריאה"',per:"y"}];
function reqList(p,PX){const P0=PX||curPer(),y=PX?PX.from.slice(0,4):months[U.mi].slice(0,4);const sp=stats(p,P0.from,P0.to),sy=stats(p,y+"-01-01",y+"-12-31");const ys=ystat(p);const L=[];const simP=S.sims.filter(x=>x.regs.includes(p.id)&&x.date>=P0.from&&x.date<=P0.to).length;const simL={t:`לפחות יום מאמן אחד בתקופה (${simP}/1)`,s:simP>=1?"ok":"pend"};
  L.push({t:"עד 3 חודשים בין ימי מילואים",s:p.notCurrent?"bad":lastDay(p)?"ok":"na"});
  L.push({t:'ירפ"א בתוקף',s:ys.c==="g"?"ok":ys.c==="r"?"bad":"na"});
  if(isTz(p)){L.push({t:`לפחות 25 ימים בתקופה (${sp.d}/25)`,s:sp.d>=25?"ok":"pend"});L.push({t:`לפחות 2 לילות בתקופה (${sp.n}/2)`,s:sp.n>=2?"ok":"pend"});L.push({t:`לפחות 2 משמרות סופ"ש / חג בתקופה (${sp.we}/2)`,s:sp.we>=2?"ok":"pend"});L.push(simL)}
  else{L.push({t:`לפחות 12 ימי מילואים ב-${y} (${sy.d}/12)`,s:sy.d>=12?"ok":"pend"});L.push({t:`לפחות 2 לילות בתקופה (${sp.n}/2)`,s:sp.n>=2?"ok":"pend"});L.push(simL);
    TASKS.forEach(t=>{const k=t.id+"|"+(t.per==="p"?P0.k:y);L.push({t:t.t+(t.per==="p"?" (פעם בתקופה)":" (פעם בשנה)"),s:(p.tasks||{})[k]?"ok":"pend",task:k})})}
  return L}
const reqHTML=p=>`<div class="muted">תקופה: ${curPer().lbl}</div><div class="rq">${reqList(p).map(r=>`<div class="rqi rq-${r.s}"><span class="ic">${{ok:"✓",bad:"✗",pend:"⏳",na:"?"}[r.s]}</span><span class="grow">${esc(r.t)}</span>${r.task?`<button class="${r.s==="ok"?"":"ghost"}" style="min-height:34px" data-a="task" data-p="${p.id}" data-k="${r.task}">${r.s==="ok"?"✓ בוצע":"סימון"}</button>`:""}</div>`).join("")}</div>`;
function cur(p){
  const l=lastDay(p);
  if(l&&diff(l,TODAY)>90&&!p.notCurrent){p.notCurrent=true;p.retFrom=TODAY}
  const why=[];if(p.notCurrent)why.push("עברו יותר מ-90 יום מיום המילואים האחרון. צריך ימי חזרה לכשירות.");if(ystat(p).c==="r")why.push('הירפ"א פג.');
  if(why.length)return{c:"r",t:"לא כשיר",l,why};
  if(!l)return{c:"n",t:"חסר תאריך משמרת אחרונה",l};
  const g=diff(l,TODAY),left=90-g,exp=add(l,90);
  if(g>=60)return{c:"o",t:`נותרו ${left} ימים, עד ${nice(exp)}`,l,exp,g};
  return{c:"g",t:`כשיר/ה, עד ${nice(exp)}`,l,exp,g};
}
const ystat=p=>{const e=yexp(p);return !e?{c:"n",t:p.yd&&!p.bd&&!isTz(p)?'ירפ"א: חסר תאריך לידה לחישוב התוקף':'ירפ"א: חסר תאריך'}:e<TODAY?{c:"r",t:`ירפ"א פג ב-${nice(e)}.${e.slice(2,4)}`}:{c:"g",t:`ירפ"א בתוקף עד ${nice(e)}.${e.slice(2,4)}`}};
const START="2027-01-01";
const KSTART="2026-12";
function khMonths(){const r=new Set(S.khList||[]);S.people.forEach(p=>Object.keys(p.kh||{}).forEach(m=>r.add(m)));return [...r].sort()}
const khRead=(p,m)=>!!(p.kh||{})[m];
function khAlerts(){S.khAlert=S.khAlert||{};const t=+TODAY.slice(0,4)*12+(+TODAY.slice(5,7)-1);for(let v=t-12;v<t;v++){const m=`${Math.floor(v/12)}-${pad(v%12+1)}`;if(m<"2027-01"||S.khAlert[m]||!khMonths().includes(m))continue;S.khAlert[m]=1;const miss=S.people.filter(p=>!khRead(p,m));if(miss.length)feed(`לא סימנו קריאה של קו"ח ${mlabel(m)} עד סוף החודש: ${miss.map(p=>p.name).join(", ")}`,'קו"ח')}}
function outAlerts(){khAlerts();const y=+TODAY.slice(0,4),m=+TODAY.slice(5,7);const prev=m<=6?{k:(y-1)+"-2",from:(y-1)+"-07-01",to:(y-1)+"-12-31",lbl:`יולי–דצמבר ${y-1}`}:{k:y+"-1",from:y+"-01-01",to:y+"-06-30",lbl:`ינואר–יוני ${y}`};const py=String(y-1);
  S.people.forEach(p=>{const ak=p.ak=p.ak||{};const out=(key,why)=>{if(ak[key])return;ak[key]=1;feed(`${p.name} יצא/ה מכשירות: ${why}`,"יציאה מכשירות")};
    if(p.notCurrent)out("90|"+(p.retFrom||""),"עברו יותר מ-90 יום מיום המילואים האחרון");
    const e=yexp(p);if(e&&e<TODAY)out("y|"+e,`הירפ"א פג ב-${nice(e)}.${e.slice(2,4)}`);
    if(prev.from>=START){const s=stats(p,prev.from,prev.to);const w=[];
      if(isTz(p)){if(s.d<25)w.push(`${s.d}/25 ימים`);if(s.n<2)w.push(`${s.n}/2 לילות`);if(s.we<2)w.push(`${s.we}/2 משמרות סופ"ש/חג`)}
      else{if(s.n<2)w.push(`${s.n}/2 לילות`);if(!(p.tasks||{})["exam|"+prev.k])w.push("לא בוצע מבחן עיוני")}
      if(w.length)out("per|"+prev.k,`לא עמד/ה בדרישות תקופת ${prev.lbl} (${w.join(", ")})`)}
    if(py+"-01-01">=START&&!isTz(p)){const s=stats(p,py+"-01-01",py+"-12-31");const w=[];if(s.d<12)w.push(`${s.d}/12 ימים`);TASKS.filter(t=>t.per==="y").forEach(t=>{if(!(p.tasks||{})[t.id+"|"+py])w.push(`לא בוצע: ${t.t}`)});
      if(w.length)out("yr|"+py,`לא עמד/ה בדרישות שנת ${py} (${w.join(", ")})`)}
  })}
function checkAlerts(){if(U.viewer)return;
  yrpSync();
  S.people.forEach(p=>{if(!p.calToken)p.calToken=calTok()});
  outAlerts();
  S.people.forEach(p=>{const c=cur(p);if(!c.l||p.notCurrent)return;const a=p.alerted[c.l]=p.alerted[c.l]||{};
    if(c.g>=60&&!a.a60){a.a60=1;notify(p.id,`שים/י לב: הכשירות שלך תפוג ב-${nice(c.exp)}, בתום 90 יום מהמשמרת האחרונה. כדאי להגיש בקשה למשמרת.`);feed(`${p.name}: הכשירות תפוג ב-${nice(c.exp)} (עברו חודשיים)`,"כשירות")}
    if(c.g>=74&&!a.a74){a.a74=1;notify(p.id,`תזכורת: הכשירות שלך תפוג ב-${nice(c.exp)}.`);feed(`${p.name}: תזכורת שנייה, הכשירות תפוג ב-${nice(c.exp)}`,"כשירות")}
  });
}
function applyFixed(k){
  if(S.fixedDone[k])return;S.fixedDone[k]=1;
  const[y,m]=k.split("-").map(Number);const n=new Date(y,m,0).getDate();
  S.people.forEach(p=>p.fixed.forEach(f=>{for(let d=1;d<=n;d++){const s=ds(y,m-1,d);if(pd(s).getDay()===+f.dow&&!cfg(s).blocked&&!myReq(p.id,s,f.sh))S.reqs.push({id:uid(),pid:p.id,date:s,shift:f.sh,note:"שיבוץ קבוע",approved:true,fixed:true,vis:!!S.published[k],ts:now()})}}));
}

const calTok=()=>{const a=new Uint8Array(18);crypto.getRandomValues(a);return Array.from(a,x=>x.toString(36).padStart(2,"0")).join("").slice(0,28)};
const calLinks=p=>{if(!FB.CAL_URL||!p.calToken)return null;const u=FB.CAL_URL+"?t="+p.calToken;const w="webcal://"+u.replace(/^https?:\/\//,"");return{u,w,g:"https://calendar.google.com/calendar/r?cid="+encodeURIComponent(w)}};
const sumRange=k=>{if(U.sm==="p"){const P0=PERIOD(k+"-01");return{in:d=>d>=P0.from&&d<=P0.to,lbl:"בתקופת "+P0.lbl}}return{in:d=>mkey(d)===k,lbl:"ב"+mlabel(k)}};
const sumToggle=()=>`<div class="seg" style="margin-bottom:12px">${[["m","סיכום חודשי"],["p","סיכום תקופתי"]].map(([v,t])=>`<button data-a="smode" data-v="${v}" aria-pressed="${(U.sm||"m")===v}">${t}</button>`).join("")}</div>`;
const APP=location.origin+location.pathname;
const fD=s=>`${+s.slice(8)}.${+s.slice(5,7)}.${s.slice(2,4)}`;
const fn=p=>p.name.split(" ")[0];
const M={
 soon:(p,e)=>`היי ${fn(p)} 👋 תזכורת קטנה: הכשירות שלך בתוקף עד ${fD(e)}. כדי לשמור עליה, כדאי לשבץ יום מילואים לפני התאריך הזה. אפשר להגיש בקשה באפליקציה: ${APP}\nתודה! ליה`,
 out:p=>`היי ${fn(p)}, עברו יותר מ-90 יום מיום המילואים האחרון שלך, ולכן הכשירות פגה. כדי לחזור לכשירות צריך לשבץ ימי חזרה לכשירות במגדל. מתי נוח לך? אפשר להגיש בקשה באפליקציה: ${APP}\nליה`,
 yarpa:(p,e)=>`היי ${fn(p)}, הירפ"א שלך ${e<TODAY?"פג ב-"+fD(e)+". כדאי לקבוע תור בהקדם":"בתוקף עד "+fD(e)+". כדאי לקבוע תור מראש"}, ואחרי הבדיקה לעדכן את התאריך באזור האישי באפליקציה: ${APP}\nתודה! ליה`,
 submit:(p,k)=>`היי ${fn(p)} 🙂 עוד לא הגשת בקשות לימי מילואים לחודש ${MN[+k.slice(5)-1]}. תאריך היעד הוא ${fD(deadline(k))}. מגישים באפליקציה: ${APP}\nליה`,
 sim:p=>`היי ${fn(p)}, עוד לא נקבע לך יום מאמן לתקופה הנוכחית. יש תאריכים פנויים באפליקציה, והרישום בלחיצה אחת: ${APP}\nליה`,
 kh:(p,m)=>`היי ${fn(p)}, תזכורת לקרוא את הקו"ח של ${MN[+m.slice(5)-1]} ולסמן "קראתי" באפליקציה: ${APP}\nתודה! ליה`};
const waHref=(p,text)=>{const n=waNum((p.ct||{}).phone);return n?`https://wa.me/${n}?text=${encodeURIComponent(text)}`:""};
const waBtn=(p,text,lbl="💬 וואטסאפ")=>{const h=waHref(p,text);return h?`<a class="calb wa" href="${esc(h)}" target="_blank" rel="noopener">${lbl}</a>`:`<span class="muted" style="font-size:13px">אין טלפון</span>`};
const waBlock=(title,rows)=>rows.length?`<details class="card wab"><summary>💬 ${title} (${rows.length})</summary><div class="list" style="margin-top:8px">${rows.map(([p,t])=>`<div class="item" data-name="${esc(p.name)}"><span class="grow">${esc(p.name)}</span>${waBtn(p,t)}</div>`).join("")}</div></details>`:"";
const ySoon=p=>{const e=yexp(p);return e&&diff(TODAY,e)<=60?e:""};
const udays=(reqs,sims,pid)=>{const D=new Set(),inR=new Set(reqs.map(r=>r.date)),prevN=d=>pid&&!inR.has(add(d,-1))&&S.reqs.some(r=>r.pid===pid&&r.approved&&r.shift==="night"&&r.date===add(d,-1));reqs.forEach(r=>{if(r.shift==="night"){D.add(r.date);D.add(add(r.date,1))}else if(!prevN(r.date))D.add(r.date)});sims.forEach(x=>{if(!prevN(x.date))D.add(x.date)});return D.size};
const perBtn=k=>{const mm=+k.slice(5);if(mm===6||mm===12){const P1=PERIOD(k+"-01");return `<button class="ghost" data-a="xper" data-d="${k}-01">📑 סיכום תקופה ${P1.lbl} לאקסל</button>`}if((mm===1||mm===7)&&U.mi===CURI){const P1=PERIOD(add(k+"-01",-1));return `<button class="ghost" data-a="xper" data-d="${P1.to}">📑 סיכום התקופה הקודמת (${P1.lbl}) לאקסל</button>`}return ""};
const simAdd=x=>`<div class="row" style="margin-top:6px"><select id="sa-${x.id}" style="flex:1"><option value="">שיבוץ ידני למאמן</option>${S.people.filter(p=>!x.regs.includes(p.id)).slice().sort((a,b)=>a.name.localeCompare(b.name,"he")).map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join("")}</select><button class="ghost" data-a="simadd" data-id="${x.id}">שיבוץ</button></div>`;
const YRE=/ירפ["״'׳]?א/;const yReqs=p=>S.reqs.filter(r=>r.pid===p.id&&r.approved&&r.an&&YRE.test(r.an)).map(r=>r.date).sort();
const yPlanned=p=>yReqs(p).find(d=>d>TODAY);
function yrpSync(){if(U.viewer)return;S.people.forEach(p=>{const L=yReqs(p).filter(d=>d<=TODAY).pop();const A=p.ydAuto;
  if(A&&p.yd!==A.date){delete p.ydAuto;return yrpSync1(p,L,null)}yrpSync1(p,L,A)})}
function yrpSync1(p,L,A){if(L){if(A&&A.date===L)return;if(!A&&p.yd&&p.yd>=L)return;const prev=A?A.prev:(p.yd||"");p.yd=L;p.ydAuto={date:L,prev};feed(`עודכן תאריך ירפ"א של ${p.name} ל-${nice(L)}.${L.slice(2,4)} (לפי השיבוץ)`,'ירפ"א')}
  else if(A){p.yd=A.prev||"";delete p.ydAuto;feed(`תאריך הירפ"א של ${p.name} הוחזר ל-${p.yd?nice(p.yd)+"."+p.yd.slice(2,4):"ללא תאריך"} (הירפ"א הוסר מהשיבוץ)`,'ירפ"א')}}
/* ---------- views ---------- */
function setMode(m){U.mode=m;$("#vRes").setAttribute("aria-pressed",m==="res");$("#vAdm").setAttribute("aria-pressed",m==="admin");render()}
$("#vRes").onclick=()=>setMode("res");$("#vAdm").onclick=()=>setMode("admin");

function render(){const a=$("#app");
  if(!U.ready){a.innerHTML=loadingView();return}
  if(!U.user){a.innerHTML=signInView();return}
  if(U.mode==="admin"){if(!U.peopleLoaded||!U.cfgLoaded){a.innerHTML=loadingView();return}checkAlerts();sync();a.innerHTML=admHome()}
  else if(!U.pid)a.innerHTML=claimView();
  else if(!P(U.pid)){a.innerHTML=loadingView();return}
  else{sync();a.innerHTML=resHome()}
  applyQ();maybeHelp();
}
function monthNav(){const k=months[U.mi];return `<div class="top"><h2>${mlabel(k)}</h2><div class="row"><button class="ghost" data-a="prev" ${U.mi?"":"disabled"} aria-label="חודש קודם">→</button><button class="ghost" data-a="next" ${U.mi<months.length-1?"":"disabled"} aria-label="חודש הבא">←</button></div></div>`}
function grid(cell){const k=months[U.mi];const[y,m]=k.split("-").map(Number);const f=new Date(y,m-1,1).getDay(),n=new Date(y,m,0).getDate();
  let h=DW.map(d=>`<div class="dow">${d}'</div>`).join("")+"<div></div>".repeat(f);
  for(let d=1;d<=n;d++){const s=ds(y,m-1,d);const c=S.days[s]||{};const tg=U.mode==="res"?"div":"button";h+=`<${tg} class="day ${c.blocked?"blk":""} ${s<TODAY?"past":""} ${s===TODAY?"today":""}" ${tg==="button"?`data-d="${s}"`:""}><span class="n">${d}${c.note?`<span title="${esc(c.note)}">📌</span>`:""}</span>${cell(s,c)}</${tg}>`}
  return `<div class="cal">${h}</div>`}

/* reservist */
function resHome(){const p=P(U.pid);const inbox=S.inbox[p.id]||[];const un=inbox.filter(i=>!i.read).length;const c=cur(p);
  let b="";if(c.c==="o")b=`<div class="banner o">⚠️ הכשירות שלך תפוג ב-${nice(c.exp)}. כדאי להגיש בקשה למשמרת.</div>`;if(c.c==="r")b=`<div class="banner r">את/ה מסומן/ת כלא כשיר/ה. המשמרות הבאות שיאושרו לך יהיו ימי חזרה לכשירות.</div>`;
  const tabs=[["cal","הלוח שלי"],["mysum","האזור האישי"],["kh",'קו"ח'],["inbox","התראות"+(un?`<span class="badge">${un}</span>`:"")],["msg","הודעה לליה"]];
  let body="";
  if(U.tab==="cal"){const k=months[U.mi];const pm=MN[(+k.slice(5,7)+10)%12];const dl=p.status==="צו 8"?"את/ה בצו 8, ולכן ההגשה פתוחה לך תמיד.":TODAY>=k+"-01"?"ההגשה לחודש הזה נסגרה.":(TODAY<=deadline(k)?`תאריך היעד להגשת בקשות לחודש הזה: ${nice(deadline(k))}.`:`תאריך היעד (${nice(deadline(k))}) עבר, אבל עדיין אפשר להגיש עד סוף ${pm}.`)+(S.published[k]?" השיבוץ כבר פורסם, ובקשות חדשות יעברו לאישור של ליה.":"");
    body=monthNav()+`<div class="banner b">${dl} לחיצה על יום או לילה פותחת את האפשרויות של אותה משמרת.</div><div class="seg" style="margin-bottom:10px">${[["all","הכול"],["mil","מילואים"],["sim","מאמן"]].map(([v,t])=>`<button data-f="${v}" aria-pressed="${U.filter===v}">${t}</button>`).join("")}</div>`+grid((s,cf)=>resCell(p,s,cf))}
  if(U.tab==="mysum"){const k=months[U.mi];const RG=sumRange(k);
    const it=[...S.reqs.filter(r=>r.pid===p.id&&r.approved&&r.vis&&RG.in(r.date)).map(r=>{const hh=rh(r);return{d:r.date,t:`${SH[r.shift]} (${hh[0]}–${hh[1]})`,c:"s-"+r.shift+" p-ok",u:gcal(r.date,hh[0],hh[1],"מילואים בחצור – "+SH[r.shift])}}),
      ...S.sims.filter(x=>x.regs.includes(p.id)&&RG.in(x.date)).map(x=>({d:x.date,t:`✈ מאמן (${x.from}–${x.to})`,c:"p-simok",u:x.from&&x.to?gcal(x.date,x.from,x.to,"מאמן פיקוח – מילואים בחצור"):""}))].sort((a,b)=>a.d<b.d?-1:1);it.udays=udays(S.reqs.filter(r=>r.pid===p.id&&r.approved&&r.vis&&RG.in(r.date)),S.sims.filter(x=>x.regs.includes(p.id)&&RG.in(x.date)),p.id);
    const cc=cur(p);body=monthNav()+sumToggle()+`<div class="card" style="display:grid;gap:8px;margin-bottom:12px"><h3>הכשירות שלי</h3><div class="banner ${cc.c==="r"?"r":cc.c==="o"?"o":"b"}" style="margin:0">${esc(cc.t)}</div>${cc.why?`<div class="why">${cc.why.map(w=>`<div>• ${esc(w)}</div>`).join("")}</div>`:""}${reqHTML(p)}${(()=>{const L=calLinks(p);return L?`<div class="sec"><h4>📅 חיבור ליומן שלי</h4><div class="muted">מחברים פעם אחת, ומאז המשמרות המאושרות שלך נכנסות ליומן לבד, כולל שינויים. היומן מתעדכן כל כמה שעות.</div><div class="row"><a class="calb" href="${esc(L.g)}" target="_blank" rel="noopener">גוגל קלנדר</a><a class="calb" href="${esc(L.w)}">יומן אייפון</a><button class="ghost" data-a="copycal" data-u="${esc(L.u)}">העתקת הקישור</button></div><div class="muted">הקישור אישי. לא כדאי להעביר אותו לאחרים.</div></div>`:""})()}
<div class="sec"><h4>הפרטים שלי</h4><div class="muted">רק את/ה וליה רואים את הפרטים.</div>${ctForm(p,"cr")}</div>
<div class="sec"><h4>עשית ירפ"א?</h4><div class="muted">${esc(ystat(p).t)}</div><div class="row">${dpick("myy",p.yd||"",2015,(+TODAY.slice(0,4)))}<button data-a="myyd">עדכון תאריך הירפ"א</button></div><div class="muted">התוקף מחושב אוטומטית, וליה מקבלת על זה הודעה.</div></div></div><div class="card" style="display:flex;align-items:center;gap:16px;margin-bottom:12px"><span style="font-family:Rubik;font-weight:800;font-size:48px;line-height:1">${it.udays}</span><div><b>${it.udays===1?"יום מילואים":"ימי מילואים"} ${RG.lbl}</b><div class="muted">${it.filter(i=>i.c.includes("s-day")).length} משמרות יום · ${it.filter(i=>i.c.includes("s-night")).length} לילות · ${it.filter(i=>i.c.includes("p-simok")).length} מאמן</div><div class="muted">הספירה לפי תאריכים: לילה מכסה את התאריך שלו ואת התאריך שאחריו, וכל תאריך נספר פעם אחת. כולל ימי מאמן. מופיעות רק משמרות שליה אישרה ופרסמה.</div></div></div>
    <div class="list">${it.length?it.map(i=>`<div class="item"><b style="width:5.5em">${nice(i.d)}</b><span class="pill ${i.c}" style="font-size:14px;padding:4px 10px">${esc(i.t)}</span><span class="grow"></span>${i.u?calBtn(i.u):""}</div>`).join(""):'<p class="muted">אין עדיין ימים מאושרים בחודש הזה.</p>'}</div>`}
  if(U.tab==="kh"){const ms=khMonths().slice().reverse();
    body=`<div class="top"><h2>קו"ח</h2></div><p class="muted">אחרי שקראת את הקו"ח של החודש, סמן/י כאן. כדאי לסמן עד סוף החודש.</p><div class="khl">${ms.length?"":'<p class="muted">עוד לא נוספו קו"ח לסימון.</p>'}${ms.map(m=>{const r=(p.kh||{})[m];return `<div class="khi ${r?"done":""}"><span class="grow"><b>קו"ח ${mlabel(m)}</b><div class="muted">${r?`נקרא · סומן ב-${esc(r.ts)}`:"עוד לא סומן"}</div></span><button class="khb ${r?"up":"down"}" data-a="khc" data-p="${p.id}" data-m="${m}" aria-pressed="${!!r}"><span class="pl" aria-hidden="true">${r?"🛫":"🛬"}</span>${r?"קראתי":"סימון קריאה"}</button></div>`}).join("")}</div>`}
  if(U.tab==="inbox"){inbox.forEach(i=>i.read=true);body=`<div class="list">${inbox.length?inbox.map(i=>`<div class="item"><div class="grow">${esc(i.text)}<div class="muted">${esc(i.ts)}</div></div></div>`).join(""):'<p class="muted">אין התראות כרגע.</p>'}</div>`}
  if(U.tab==="msg")body=`<div class="card" style="display:grid;gap:10px"><h3>הודעה לליה</h3><p class="muted">ביטול, שינוי שעות או כל דבר אחר. ההודעה תגיע לליה.</p><textarea id="mt" rows="4" placeholder="כתוב/י כאן"></textarea><button data-a="sendmsg">שליחה</button></div>`;
  return `<div class="top"><h2>שלום, ${esc(p.name.split(" ")[0])}</h2>${p.status==="צו 8"?'<span class="tag t8">צו 8</span>':""}<span class="row" style="gap:6px"><button class="ghost" data-a="help" aria-label="עזרה">❓ עזרה</button><button class="ghost" data-a="logout">התנתקות</button></span></div>${b}<div class="tabs" role="tablist">${tabs.map(([v,t])=>`<button role="tab" data-t="${v}" aria-selected="${U.tab===v}">${t}</button>`).join("")}</div>${body}`}
function resCell(p,s,c){let h=c.tc?`<span class="pill p-tc">🚩 ${esc(c.tc)}</span>`:"";if(c.blocked)return h+'<span class="pill p-na">חסום</span>';const pub=S.published[mkey(s)];
  if(U.filter!=="sim")["day","night"].forEach(sh=>{const r=myReq(p.id,s,sh);const need=c.need?c.need[sh]:null;
    if(r){const vis=r.vis;h+=`<button class="pill s-${sh} ${!vis?"p-req":r.approved?"p-ok":"p-no"}" data-a="shift" data-d="${s}" data-sh="${sh}">${SH[sh]}${!vis?" · הוגש":r.approved?" ✓":""}</button>`}
    else if(need===0)h+=`<span class="pill p-na">${SH[sh]} · לא נדרש</span>`;
    else if(canSubmit(p,s))h+=`<button class="pill s-${sh} p-open" data-a="shift" data-d="${s}" data-sh="${sh}">+ ${SH[sh]}</button>`;});
  if(U.filter!=="mil")simOn(s).forEach(x=>{if(x.regs.includes(p.id))h+=`<button class="pill p-simok" data-a="shift" data-d="${s}" data-sh="sim">✈ מאמן ✓</button>`;else if(x.regs.length<x.cap&&s>=TODAY)h+=`<button class="pill p-sim" data-a="shift" data-d="${s}" data-sh="sim">✈ מאמן</button>`});
  return h}
function resDay(s,only){const p=P(U.pid);const c=cfg(s);let h=`<button class="x" data-a="close" aria-label="סגירה">✕</button><h3>${nice(s)}.${s.slice(0,4)}</h3>`;
  if(c.note)h+=`<div class="banner b">📌 ${esc(c.note)}</div>`;
  if(c.blocked){h+='<p class="muted">היום הזה חסום לשיבוץ.</p>';return h}
  const simMine=simOn(s).some(x=>x.regs.includes(p.id));
  ["day","night"].filter(sh=>!only||only===sh).forEach(sh=>{const r=myReq(p.id,s,sh);const need=c.need[sh];h+=`<div class="sec"><h4>${r&&r.hrs&&r.approved&&r.vis?`${SH[sh]} (${rh(r)[0]}–${rh(r)[1]})`:hstr(s,sh)}</h4>`;
    if(r){const vis=r.vis;h+=`<div>${!vis?"הבקשה הוגשה וממתינה לאישור של ליה.":r.approved?"✅ שובצת למשמרת הזו.":"לא שובצת למשמרת הזו."}</div>${vis&&r.approved?calBtn(gcal(s,rh(r)[0],rh(r)[1],"מילואים בחצור – "+SH[sh])):""}${r.note?`<div class="muted">הערה: ${esc(r.note)}</div>`:""}<div class="muted">לביטול או שינוי צריך לשלוח הודעה לליה.</div>`}
    else if(need===0)h+='<div class="muted">אין צורך במשמרת הזו.</div>';
    else if(simMine)h+='<div class="muted">את/ה רשום/ה למאמן בתאריך הזה, ולכן אי אפשר להגיש בקשה גם למשמרת.</div>';
    else if(canSubmit(p,s))h+=`<input id="n-${sh}" placeholder="הערה (לא חובה), למשל: יכול/ה רק עד 20:00"><button data-a="req" data-sh="${sh}" data-d="${s}">הגשת בקשה ל${SH[sh]}</button>`;
    else h+='<div class="muted">ההגשה סגורה.</div>';h+="</div>"});
  simOn(s).filter(()=>!only||only==="sim").forEach(x=>{const mine=x.regs.includes(p.id);const hasShift=S.reqs.some(r=>r.pid===p.id&&r.date===s&&(r.approved||!r.vis));h+=`<div class="sec"><h4>✈ יום מאמן (${esc(x.from)}–${esc(x.to)})</h4>`;
    if(mine)h+='<div>✅ את/ה רשום/ה. לביטול צריך לשלוח הודעה לליה.</div>'+(x.from&&x.to?calBtn(gcal(s,x.from,x.to,"מאמן פיקוח – מילואים בחצור")):"");
    else if(x.regs.length>=x.cap)h+='<div class="muted">אין מקום פנוי.</div>';
    else if(hasShift)h+='<div class="muted">יש לך בקשה או משמרת בתאריך הזה, ולכן אי אפשר להירשם גם למאמן.</div>';
    else h+=`<button class="warn" data-a="simreg" data-id="${x.id}">הרשמה למאמן (אישור מיידי)</button>`;h+="</div>"});
  return h}

/* admin */
function admHome(){const un=S.feed.filter(f=>!f.read).length;const tabs=[["board","לוח שיבוץ"],["staff","המילואימניקים"+((S.claims||[]).length?`<span class="badge">${S.claims.length}</span>`:"")],["certs","הסמכות"],["kh",'קו"ח'],["cur","כשירות"],["sim","מאמן"],["sum","סיכום חודשי"],["feed","לוח הודעות"+(un?`<span class="badge">${un}</span>`:"")],["set","הגדרות"]].filter(t=>!U.viewer||t[0]!=="set");if(U.viewer&&U.atab==="set")U.atab="board";
  yrpSync();const a={name:(U.user&&U.user.displayName)||"מנהלת"};let body="";const k=months[U.mi];
  if(U.atab==="board"){if(U.mi>=CURI)applyFixed(k);const reqN=S.reqs.filter(r=>mkey(r.date)===k).length;
    body=monthNav()+`<div class="card" style="margin-bottom:12px;display:grid;gap:10px"><div class="row"><div class="grow">${S.published[k]?`✅ השיבוץ פורסם. שינויים מעכשיו ישלחו התראה אישית.`:`הגשה פתוחה עד ${nice(deadline(k))} · ${reqN} בקשות`}</div>
    <button class="ghost" data-a="copyprev">העתקת הגדרות מהחודש הקודם</button><button class="ghost" data-a="xlsx">📊 ייצוא לאקסל</button>${perBtn(k)}${S.published[k]?"":`<button class="ghost" data-a="subremind">תזכורת למי שלא הגיש (${S.people.filter(q=>!S.reqs.some(r=>r.pid===q.id&&!r.fixed&&mkey(r.date)===k)).length})</button>`}${S.published[k]?`<a class="ghost" style="display:inline-grid;place-items:center;min-height:44px;padding:0 16px;border-radius:12px;background:var(--sky2);color:var(--ink);text-decoration:none;font-weight:700" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`עודכן איוש מילואים לחודש ${mlabel(k)}. היכנסו לאפליקציה "מילואים בחצור" כדי לראות את השיבוץ שלכם.`)}">שליחה בוואטסאפ</a>`:`<button class="warn" data-a="publish">פרסום השיבוץ לחודש</button>`}</div>
    <div style="display:grid;gap:8px;border-top:1px solid var(--line);padding-top:10px"><b>עדכון מהיר בטקסט</b><textarea id="aiT" rows="3" placeholder="לדוגמא: 7.1-15.1 יש הדממת חנוכה, בכל יום תקן 2, בכל לילה 1"></textarea><div class="row"><button data-a="ai">עדכון הלוח</button>${U.aiMsg?`<span class="muted" style="flex:1">${esc(U.aiMsg)}</span>`:""}</div>
    <details><summary class="muted" style="cursor:pointer">איך לכתוב (דוגמאות)</summary><div class="muted" style="display:grid;gap:4px;margin-top:6px">
    <div>כל שורה מתחילה בתאריך או בטווח תאריכים: 7.1 או 7.1-15.1</div>
    <div><b>תקן:</b> 7.1-15.1 בכל יום תקן 2, בכל לילה 1</div>
    <div><b>לא צריך:</b> 3.1 לילה לא צריך</div>
    <div><b>חסימה:</b> 20.1-22.1 חסום &nbsp;·&nbsp; <b>פתיחה:</b> 20.1 פתח</div>
    <div><b>שעות:</b> 10.1 יום מ-08:00 עד 15:00</div>
    <div><b>הערה:</b> 7.1-15.1 יש הדממת חנוכה &nbsp;או&nbsp; 18.1 הערה: פריסת קרב</div>
    <div><b>מאמן:</b> 12.1 מאמן 08:00-16:00 3 מקומות</div>
    <div><b>אילוץ מגדל / חג:</b> 22.4 חג פסח &nbsp;או&nbsp; 3.2 אילוץ מגדל: ביקור</div>
    <div>אפשר כמה שורות בבת אחת, וכמה בקשות באותה שורה מופרדות בפסיק.</div></div></details></div>
    <div class="muted">בכל יום: מספר המאושרים מתוך התקן. שמות שקופים = בקשה שעוד לא אושרה. ★ = חזרה לכשירות.</div></div>`+grid(admCell)+(S.published[k]?"":waBlock("וואטסאפ אישי למי שלא הגיש",S.people.filter(q=>!S.reqs.some(r=>r.pid===q.id&&!r.fixed&&mkey(r.date)===k)).map(q=>[q,M.submit(q,k)])))}
  if(U.atab==="staff")body=`<div class="top"><h2>המילואימניקים</h2><span class="muted">${S.people.length} אנשים</span></div>${(S.claims||[]).length?`<div class="card" style="display:grid;gap:8px;margin-bottom:12px;border-color:var(--acc)"><b>בקשות חיבור חשבון (${S.claims.length})</b>${S.claims.map(c=>`<div class="item"><span class="grow"><b>${esc(c.name)}</b><div class="muted" dir="ltr" style="text-align:start">${esc(c.email)}</div></span><button data-a="approve" data-u="${esc(c.uid)}">אישור</button><button class="ghost" data-a="reject" data-u="${esc(c.uid)}">דחייה</button></div>`).join("")}</div>`:""}${S.people.length?"":'<div class="banner b">עוד אין מילואימניקים. אפשר לייבא את הרשימה בהגדרות.</div>'}
    <div class="card" style="display:grid;gap:8px;margin-bottom:12px"><b>הוספת מילואימניק חדש</b><div class="row"><input id="np" placeholder="שם פרטי ושם משפחה" style="flex:2;min-width:180px"><select id="ns" style="flex:1;min-width:120px">${["מילואים","צו 8",'הצ"ח'].map(v=>`<option>${esc(v)}</option>`).join("")}</select><button data-a="addperson">הוספה</button></div><span class="muted">הצבע וראשי התיבות נקבעים אוטומטית. את ההסמכות ואת תאריך המשמרת האחרונה מעדכנים אחר כך בכרטיס האישי.</span></div><div class="grid2">${S.people.slice().sort((a,b)=>a.name.localeCompare(b.name,"he")).map(p=>`<button class="item" style="color:var(--ink);font-weight:400;text-align:start" data-p="${p.id}" data-name="${esc(p.name)}"><span class="ini" style="background:${p.color}">${esc(p.ini)}</span><span class="grow">${esc(p.name)}</span><span class="tag ${p.status==="צו 8"?"t8":""}">${esc(p.status)}</span></button>`).join("")}</div>`;
  if(U.atab==="certs"){const cl=["cs0","cs1","cs2"],tt=["לא מוסמך","מוסמך וכשיר","מוסמך, לא כשיר"];
    body=`<div class="top"><h2>הסמכות</h2></div><div class="row" style="margin-bottom:10px"><span class="tag" style="background:var(--ok);color:#fff">מוסמך וכשיר</span><span class="tag" style="background:var(--warn);color:#fff">מוסמך, לא כשיר</span><span class="tag" style="background:#f2c9cf;color:#5a2a30">לא מוסמך</span><span class="muted">לחיצה על משבצת מחליפה את המצב.</span></div>
    <div class="scroll"><table class="mx"><thead><tr><th>שם</th>${S.certs.map(c=>`<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${S.people.slice().sort((a,b)=>a.name.localeCompare(b.name,"he")).map(p=>`<tr data-name="${esc(p.name)}"><th><button class="nmb" data-p="${p.id}"><span class="ini" style="background:${p.color}">${esc(p.ini)}</span> ${esc(p.name)}</button></th>${S.certs.map(c=>{const v=+p.certs[c]||0;return `<td><button class="mc mc${v}" data-a="cyc" data-p="${p.id}" data-c="${esc(c)}" title="${tt[v]}" aria-label="${esc(p.name)}, ${esc(c)}: ${tt[v]}"></button></td>`}).join("")}</tr>`).join("")}</tbody></table></div>`}
  if(U.atab==="kh"){const ms=khMonths().slice().reverse();const last=ms[0];const nl=last?S.people.filter(p=>!khRead(p,last)).length:0;
    body=`<div class="top"><h2>מעקב קו"ח</h2></div><div class="row" style="margin-bottom:10px"><span class="tag" style="background:#9ed9b8;color:#1f3a14">✓ קרא/ה</span><span class="tag" style="background:#f2c9cf;color:#5a2a30">לא סומן</span><span class="muted">לחיצה על משבצת מסמנת או מבטלת. מוצגים הקו"ח שנוספו, מהחדש לישן.</span></div>
    <div class="row" style="margin-bottom:12px;gap:6px"><b>הוספת קו"ח:</b><input type="month" id="khm" value="${TODAY.slice(0,7)}" style="width:auto"><button data-a="khadd">+ קו"ח חדש</button></div>${!last?'<p class="muted">עוד לא נוספו קו"ח. בחרי חודש ושנה ולחצי "+ קו"ח חדש", ותיפתח עמודה חדשה בטבלה.</p>':`<div class="row" style="margin-bottom:12px"><button class="warn" data-a="khremind" data-m="${last}" ${nl?"":"disabled"}>תזכורת למי שלא קרא את קו"ח ${mlabel(last)} (${nl})</button></div>${waBlock(`וואטסאפ אישי למי שלא קרא את קו"ח ${mlabel(last)}`,S.people.filter(q=>!khRead(q,last)).map(q=>[q,M.kh(q,last)]))}`}
    <div class="scroll"><table class="mx"><thead><tr><th>שם</th>${ms.map(m=>`<th>${MN[+m.slice(5)-1]} ${m.slice(2,4)}<br><small>${S.people.filter(p=>khRead(p,m)).length}/${S.people.length}</small><br><button class="lnk" data-a="khdel" data-m="${m}" title="מחיקת העמודה" style="font-size:11px;min-height:0;padding:0">✕ מחיקה</button></th>`).join("")}</tr></thead><tbody>${S.people.slice().sort((a,b)=>a.name.localeCompare(b.name,"he")).map(p=>`<tr data-name="${esc(p.name)}"><th><button class="nmb" data-p="${p.id}"><span class="ini" style="background:${p.color}">${esc(p.ini)}</span> ${esc(p.name)}</button></th>${ms.map(m=>{const r=khRead(p,m);return `<td><button class="mc mc${r?1:0}" data-a="khc" data-p="${p.id}" data-m="${m}" aria-label="${esc(p.name)}, ${mlabel(m)}: ${r?"קרא/ה":"לא סומן"}">${r?"✓":""}</button></td>`}).join("")}</tr>`).join("")}</tbody></table></div>`}
  if(U.atab==="cur"){const L0=S.people.map(p=>({p,c:cur(p)}));const ord={r:0,o:1,n:2,g:3};L0.sort((a,b)=>ord[a.c.c]-ord[b.c.c]||a.p.name.localeCompare(b.p.name,"he"));const L=U.cf?L0.filter(x=>x.c.c===U.cf):L0;
    body=`<div class="top"><h2>כשירות</h2></div><div class="seg" style="margin-bottom:12px">${[["","הכול"],["g","כשיר"],["o","יוצא בקרוב מכשירות"],["r","לא כשיר"],["n","חסר תאריך"]].map(([c,t])=>`<button data-a="cf" data-v="${c}" aria-pressed="${(U.cf||"")===c}" class="cf-${c||"all"}">${t} (${c?L0.filter(x=>x.c.c===c).length:L0.length})</button>`).join("")}</div>
    ${U.cf==="o"?'<p class="muted">מי שהכשירות שלו פוגה בחודש הקרוב (30 יום או פחות).</p>':""}${L.length?"":'<p class="muted">אין אנשים בסינון הזה.</p>'}
    <div class="hive">${L.map(({p,c})=>`<button class="cell cl-${c.c}" data-p="${p.id}" data-name="${esc(p.name)}" title="${esc(c.t)}"><span class="ini" style="background:${p.color}">${esc(p.ini)}</span><b>${esc(p.name)}</b><small>${c.c==="g"||c.c==="o"?`עד ${nice(c.exp)}`:c.c==="r"?"לא כשיר":"חסר תאריך"}</small>${(()=>{const y=ystat(p);return `<small class="yt yt-${y.c}">${y.c==="g"?"ירפ\"א ✓":y.c==="r"?"ירפ\"א פג":"ירפ\"א ?"}</small>`})()}</button>`).join("")}</div>`+waBlock("וואטסאפ: יוצאים בקרוב מכשירות",L0.filter(x=>x.c.c==="o").map(x=>[x.p,M.soon(x.p,x.c.exp)]))+waBlock("וואטסאפ: יצאו מכשירות (90 יום)",L0.filter(x=>x.p.notCurrent).map(x=>[x.p,M.out(x.p)]))+waBlock('וואטסאפ: ירפ"א פג או יפוג בחודשיים הקרובים',L0.filter(x=>ySoon(x.p)).map(x=>[x.p,M.yarpa(x.p,ySoon(x.p))]))}
  if(U.atab==="sim"){const per=curPer();const inPer=x=>x.date>=per.from&&x.date<=per.to;const did=new Set(S.sims.filter(inPer).flatMap(x=>x.regs));const not=S.people.filter(p=>!did.has(p.id));
    body=`<div class="top"><h2>מאמן</h2></div><div class="card" style="display:grid;gap:10px;margin-bottom:12px"><h3>פתיחת תאריך מאמן</h3><div class="grid2"><label>תאריך${dpick("sd","",(+TODAY.slice(0,4)),(+TODAY.slice(0,4))+2)}</label><label>משעה<input type="time" id="sf" value="08:00"></label><label>עד שעה<input type="time" id="st" value="16:00"></label><label>מספר מקומות<input type="number" id="sc" min="1" value="2"></label></div><button data-a="addsim">פתיחת התאריך</button><p class="muted">שעות ומספר מקומות ממולאים כאן כברירת מחדל בלבד, ואפשר לשנות אותם.</p></div>
    <p class="muted">התקופה הנוכחית: ${curPer().lbl}. לפי החודש שמוצג בלוח.</p>
    <h3 style="margin:16px 0 8px">תאריכים פתוחים</h3><div class="list">${S.sims.length?S.sims.slice().sort((a,b)=>a.date<b.date?-1:1).map(x=>`<div class="item"><div class="grow"><b>${nice(x.date)}.${x.date.slice(0,4)}</b> · ${x.regs.length}/${x.cap}<div class="rhrs" style="margin-top:4px">⏰ שעות: <input type="time" data-simh="${x.id}|from" value="${esc(x.from||"")}"> – <input type="time" data-simh="${x.id}|to" value="${esc(x.to||"")}"></div><div class="row" style="margin-top:6px">${x.regs.map(id=>{const p=P(id);return `<span class="tag">${esc(p.name)} <button class="ghost" style="min-height:28px;padding:0 6px" data-a="simrm" data-id="${x.id}" data-p2="${id}" aria-label="ביטול">✕</button></span>`}).join("")||'<span class="muted">אין נרשמים עדיין</span>'}</div>${simAdd(x)}</div><button class="ghost" data-a="simdel" data-id="${x.id}">מחיקה</button></div>`).join(""):'<p class="muted">עוד לא נפתחו תאריכים. את תאריכי ינואר מכניסים כאן ידנית.</p>'}</div>
    <h3 style="margin:16px 0 8px">עוד לא קבעו מאמן בתקופה (${not.length})</h3><div class="row" style="margin-bottom:10px">${not.map(p=>`<span class="tag" data-name="${esc(p.name)}">${esc(p.name)}</span>`).join("")}</div><button class="warn" data-a="simremind" ${not.length?"":"disabled"}>שליחת תזכורת לכל מי שלא קבע</button>${waBlock("וואטסאפ אישי למי שלא קבע",not.map(q=>[q,M.sim(q)]))}`}
  if(U.atab==="sum"){const RG=sumRange(k);const cnt=S.people.map(p=>{const R=S.reqs.filter(r=>r.pid===p.id&&r.approved&&RG.in(r.date));const d=R.filter(r=>r.shift==="day").length,nt=R.filter(r=>r.shift==="night").length,sm=S.sims.filter(x=>RG.in(x.date)&&x.regs.includes(p.id)).length;return{p,d,nt,sm,n:udays(R,S.sims.filter(x=>RG.in(x.date)&&x.regs.includes(p.id)),p.id)}});cnt.sort((a,b)=>b.n-a.n||b.nt-a.nt);const flt={d0:c=>c.d===0,n0:c=>c.nt===0};const show=U.sf?cnt.filter(flt[U.sf]):cnt;
    const tot=cnt.reduce((s,c)=>[s[0]+c.d,s[1]+c.nt,s[2]+c.sm],[0,0,0]);
    body=monthNav()+sumToggle()+`<div class="row" style="margin-bottom:10px;gap:8px"><button class="ghost" data-a="xlsx">📊 ייצוא ${mlabel(k)} לאקסל</button><button class="ghost" data-a="xper" data-d="${k}-01">📑 ייצוא תקופה ${PERIOD(k+"-01").lbl} לאקסל</button></div><p class="muted">משמרות מאושרות ${RG.lbl} לכל אדם. סה"כ: ${cnt.reduce((a,c)=>a+c.n,0)} ימי מילואים (${tot[0]} משמרות יום · ${tot[1]} לילות · ${tot[2]} מאמן). לילה מכסה את התאריך שלו ואת התאריך שאחריו, וכל תאריך נספר פעם אחת.</p><div class="seg" style="margin-bottom:12px">${[["","הכול",cnt.length],["d0","0 ימים",cnt.filter(flt.d0).length],["n0","0 לילות",cnt.filter(flt.n0).length]].map(([v,t,n])=>`<button data-a="sf" data-v="${v}" aria-pressed="${(U.sf||"")===v}">${t} (${n})</button>`).join("")}</div>${show.length?"":'<p class="muted">אין אנשים בסינון הזה.</p>'}<div class="hive">${show.map(({p,d,nt,sm,n})=>`<button class="cell cl-s" data-p="${p.id}" data-name="${esc(p.name)}" style="border-color:${p.color}"><span class="ini" style="background:${p.color}">${esc(p.ini)}</span><b>${esc(p.name)}</b><span class="dn"><span class="pill s-day p-ok">☀ ${d}</span><span class="pill s-night p-ok">☾ ${nt}</span></span>${sm?`<small>✈ מאמן: ${sm}</small>`:""}<small><b>סה"כ ${n} ימי מילואים</b></small></button>`).join("")}</div>`}
  if(U.atab==="feed"){const h=S.feed.map(f=>`<div class="item ${f.read?"":"unread"}" data-name="${esc(f.text)}"><span class="tag">${esc(f.kind)}</span><div class="grow">${esc(f.text)}<div class="muted">${esc(f.ts)}</div></div></div>`).join("");S.feed.forEach(f=>f.read=true);body=`<div class="top"><h2>לוח הודעות</h2></div><div class="list">${h||'<p class="muted">אין הודעות.</p>'}</div>`}
  if(U.atab==="set")body=`<div class="top"><h2>הגדרות</h2></div><div class="card" style="display:grid;gap:10px;margin-bottom:12px"><h3>מנהלים</h3><p class="muted">כתובות הג׳ימייל של המנהלים, כתובת בכל שורה. מי שמופיע כאן נכנס לתצוגת מנהל.</p><textarea id="adm-emails" rows="3" dir="ltr">${esc((S.adminEmails&&S.adminEmails.length?S.adminEmails:[U.user.email]).join("\n"))}</textarea><button data-a="saveadm">שמירה</button></div><div class="card" style="display:grid;gap:10px;margin-bottom:12px"><h3>צופים (צפייה בלבד)</h3><p class="muted">כתובות הג׳ימייל של מי שרואה את תצוגת המנהל בלי אפשרות לשנות שום דבר, כתובת בכל שורה. הם רואים את הלוח, הכשירות, המאמן, הקו"ח והסיכומים, ובלוח ההודעות את כל השינויים שליה עושה.</p><textarea id="view-emails" rows="3" dir="ltr">${esc((S.viewerEmails||[]).join("\n"))}</textarea><button data-a="saveview">שמירה</button></div>
    <div class="card" style="display:grid;gap:10px;margin-bottom:12px"><h3>שעות ברירת מחדל</h3>${[["day","יום"],["nightWk","לילה באמצע השבוע"],["nightWe","לילה בסוף שבוע (שישי ושבת)"]].map(([k2,t])=>`<div class="grid2"><b>${t}</b><input type="time" data-hf="${k2}" value="${S.hours[k2][0]}"><input type="time" data-ht="${k2}" value="${S.hours[k2][1]}"></div>`).join("")}<button data-a="savehrs">שמירה</button></div>
    <div class="card" style="display:grid;gap:10px;margin-bottom:12px"><h3>רשימת הסמכות</h3><p class="muted">ההסמכות במגדל. אפשר להוסיף הסמכה חדשה.</p><div class="row">${S.certs.map(c=>`<span class="tag">${esc(c)}</span>`).join("")||'<span class="muted">עוד לא נטענו הסמכות</span>'}</div><div class="row"><input id="nc" placeholder="שם הסמכה" style="flex:1"><button class="ghost" data-a="addcert">הוספה</button></div></div>
    <div class="card" style="display:grid;gap:10px;margin-bottom:12px"><h3>גיבוי</h3><p class="muted">הורדת כל הנתונים לקובץ. כדאי לעשות את זה פעם בחודש ולשמור את הקובץ.</p><button class="ghost" data-a="backup">הורדת גיבוי</button></div><div class="card" style="display:grid;gap:10px"><h3>ייבוא נתונים התחלתיים</h3><p class="muted">טעינת רשימת המילואימניקים מקובץ (חד פעמי). אנשים עם אותו מזהה יעודכנו.</p><input type="file" id="impf" accept=".json,application/json"><button class="ghost" data-a="import">ייבוא</button></div>`;
  return `<div class="top"><h2>שלום, ${esc(a.name)}${U.viewer?' <span class="tag" style="font-size:13px;vertical-align:middle">👁 צפייה בלבד</span>':""}</h2><span class="row" style="gap:6px"><button class="ghost" data-a="help" aria-label="עזרה">❓ עזרה</button><button class="ghost" data-a="logout">התנתקות</button></span></div><div class="tabs" role="tablist">${tabs.map(([v,t])=>`<button role="tab" data-at="${v}" aria-selected="${U.atab===v}">${t}</button>`).join("")}</div>${["staff","certs","cur","sum","feed","sim","kh"].includes(U.atab)?`<input id="q" type="search" placeholder="🔎 חיפוש לפי שם" value="${esc(U.q)}" style="margin-bottom:12px" autocomplete="off">`:""}${body}`}
function var_(n){return `var(--${n})`}
function admCell(s,c){let h=c.tc?`<span class="pill p-tc">🚩 ${esc(c.tc)}</span>`:"";if(c.blocked)return h+'<span class="pill p-na">חסום</span>';
  ["day","night"].forEach(sh=>{const R=S.reqs.filter(r=>r.date===s&&r.shift===sh);const ok=R.filter(r=>r.approved).length;const need=c.need?c.need[sh]:null;
    if(need===0&&!R.length)return;h+=`<span class="cnt ${need!=null&&ok>=need?"full":need!=null&&ok<need?"short":""}">${sh==="day"?"☀":"☾"} ${ok}/${need??"–"}</span><span class="nms">${R.map(r=>{const p=P(r.pid);return `<span class="nmc ${r.approved?"":"pend"}" style="background:${p.color}">${r.ret?"★":""}${esc(p.name)}${r.an?`<small class="nman">${esc(r.an)}</small>`:""}</span>`}).join("")}</span>`});
  simOn(s).forEach(x=>h+=`<span class="pill p-sim">✈ מאמן ${x.regs.length}/${x.cap}</span><span class="nms">${x.regs.map(id=>{const p=P(id);return `<span class="nmc" style="background:${p.color}">✈ ${esc(p.name)}</span>`}).join("")}</span>`);return h}
function admDay(s){const c=cfg(s);const k=mkey(s);let h=`<button class="x" data-a="close" aria-label="סגירה">✕</button><h3>${nice(s)}.${s.slice(0,4)}</h3>
  <label class="ck"><input type="checkbox" data-a="blk" data-d="${s}" ${c.blocked?"checked":""}> יום חסום (לא צריך אף אחד)</label>
  <div class="sec"><h4>🚩 אילוץ מגדל / חג</h4><div class="row"><input id="tcl" value="${esc(c.tc||"")}" placeholder="למשל: חג פסח, ביקור, תרגיל" style="flex:1"><button class="ghost" data-a="tcset" data-d="${s}">${c.tc?"עדכון":"סימון"}</button>${c.tc?`<button class="ghost" data-a="tcrm" data-d="${s}">הסרה</button>`:""}</div><div class="muted">משמרות בימים האלה נספרות כמשמרות סופ"ש / חג.</div></div>
  <div class="sec"><h4>הערה ליום</h4><input id="dn" value="${esc(c.note)}" placeholder="למשל: פריסת קרב"><div class="row"><button class="ghost" data-a="note" data-d="${s}">שמירה ליום הזה</button><button class="ghost" data-a="noteweek" data-d="${s}">שמירה לכל השבוע</button></div></div>`;
  ["day","night"].forEach(sh=>{const R=S.reqs.filter(r=>r.date===s&&r.shift===sh);const h2=hrs(s,sh);
    h+=`<div class="sec"><h4>${hstr(s,sh)}</h4><div class="row"><span>תקן:</span><div class="seg">${[null,0,1,2].map(v=>`<button data-a="need" data-d="${s}" data-sh="${sh}" data-v="${v}" aria-pressed="${c.need[sh]===v}">${v==null?"לא הוגדר":v===0?"לא צריך":v}</button>`).join("")}</div></div>
    <div class="row"><span>שעות ליום הזה:</span><input type="time" style="width:auto" data-hd="${s}|${sh}|0" value="${h2[0]}"><input type="time" style="width:auto" data-hd="${s}|${sh}|1" value="${h2[1]}"></div>
    ${R.length?R.map(r=>{const p=P(r.pid);return `<div class="who"><span class="ini" style="background:${p.color}">${esc(p.ini)}</span><span class="nm">${esc(p.name)}${r.note?`<br><span class="muted">${esc(r.note)}</span>`:""}<input class="annote" data-an="${r.id}" value="${esc(r.an||"")}" placeholder="הערה של ליה (למשל: ירפ&quot;א)"><span class="rhrs${r.hrs?" own":""}" title="שעות אישיות למשמרת הזו">⏰ <input type="time" data-rh="${r.id}|0" value="${rh(r)[0]}"> – <input type="time" data-rh="${r.id}|1" value="${rh(r)[1]}">${r.hrs?`<button class="lnk" data-a="rhreset" data-id="${r.id}">שעות רגילות</button>`:""}</span></span>${p.status==="צו 8"?'<span class="tag t8">צו 8</span>':""}${(r.ret||(!r.approved&&p.notCurrent))?'<span class="tag star">★ חזרה לכשירות ★</span>':""}${r.fixed?'<span class="tag">קבוע</span>':""}<button class="${r.approved?"":"ghost"}" data-a="appr" data-id="${r.id}">${r.approved?"✓ מאושר":"אישור"}</button><button class="ghost" data-a="rmreq" data-id="${r.id}" title="הסרה מהלוח" aria-label="הסרה מהלוח">✕</button></div>`}).join(""):'<div class="muted">אין בקשות.</div>'}
    <div class="row"><select id="add-${sh}" style="flex:1"><option value="">שיבוץ ידני של מישהו נוסף</option>${S.people.filter(p=>!R.some(r=>r.pid===p.id)).map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join("")}</select><button class="ghost" data-a="addp" data-d="${s}" data-sh="${sh}">שיבוץ</button></div></div>`});
  simOn(s).forEach(x=>h+=`<div class="sec"><h4>✈ מאמן (${esc(x.from)}–${esc(x.to)})</h4><div class="row">${x.regs.map(id=>`<span class="tag">${esc(P(id).name)} <button class="ghost" style="min-height:28px;padding:0 6px" data-a="simrm" data-id="${x.id}" data-p2="${id}" aria-label="ביטול">✕</button></span>`).join("")||'<span class="muted">אין נרשמים</span>'} · ${x.regs.length}/${x.cap}</div>${simAdd(x)}</div>`);
  return h}
function card(id){const p=P(id);const c=cur(p);const k=months[U.mi];const n=udays(S.reqs.filter(r=>r.pid===id&&r.approved&&mkey(r.date)===k),S.sims.filter(x=>mkey(x.date)===k&&x.regs.includes(id)),id);
  const per=curPer();const sim=S.sims.filter(x=>x.regs.includes(id)&&x.date>=per.from&&x.date<=per.to);
  return `<button class="x" data-a="close" aria-label="סגירה">✕</button><div class="row"><span class="ini" style="background:${p.color};height:32px;min-width:40px;font-size:14px">${esc(p.ini)}</span><h3>${esc(p.name)}</h3></div>
  <div class="sec"><h4>סטטוס</h4><div class="seg">${["מילואים","צו 8",'הצ"ח'].map(v=>`<button data-a="status" data-p="${id}" data-v="${esc(v)}" aria-pressed="${p.status===v}">${esc(v)}</button>`).join("")}</div></div>
  <div class="sec"><h4>${mlabel(k)}: ${n} ימים מאושרים</h4><div class="muted">מאמן בתקופה הנוכחית: ${sim.length?sim.map(x=>nice(x.date)).join(", "):"עוד לא"}</div></div>
  <div class="sec"><h4>כשירות</h4><div class="banner ${c.c==="r"?"r":c.c==="o"?"o":"b"}" style="margin:0">${esc(c.t)}${c.l?` · משמרת אחרונה: ${nice(c.l)}`:""}</div>${c.why?`<div class="why"><b>למה לא כשיר/ה:</b>${c.why.map(w=>`<div>• ${esc(w)}</div>`).join("")}</div>`:""}${p.notCurrent?`<button data-a="recur" data-p="${id}">החזרה לכשיר/ה</button>`:""}${c.c==="o"?`<div class="row">${waBtn(p,M.soon(p,c.exp),"💬 תזכורת בוואטסאפ")}</div>`:p.notCurrent?`<div class="row">${waBtn(p,M.out(p),"💬 הודעה בוואטסאפ")}</div>`:""}
  ${reqHTML(p)}
  <label>תאריך המשמרת האחרונה לפני המערכת${dpick("lb-"+id,p.lastBefore,2023,(+TODAY.slice(0,4))+1,`data-a="lastb" data-p="${id}"`)}</label></div>
  <div class="sec"><h4>ירפ"א</h4>${yPlanned(p)?`<div class="banner b" style="margin:0 0 6px">📅 ירפ"א מתוכנן ל-${nice(yPlanned(p))} (לפי השיבוץ). התאריך יתעדכן אוטומטית ביום הזה.</div>`:""}${p.ydAuto?'<div class="muted" style="margin-bottom:6px">תאריך הירפ"א עודכן אוטומטית לפי הערה בשיבוץ.</div>':""}${ySoon(p)?`<div class="row">${waBtn(p,M.yarpa(p,ySoon(p)),"💬 תזכורת ירפ\"א בוואטסאפ")}</div>`:""}${(()=>{const y=ystat(p);return `<div class="banner ${y.c==="r"?"r":y.c==="g"?"b":""}" style="margin:0;${y.c==="n"?"background:var(--grey)":""}">${esc(y.t)}</div>`})()}<div class="grid2"><label>תאריך ירפ"א אחרון${dpick("yd-"+id,p.yd||"",2015,(+TODAY.slice(0,4))+1,`data-a="yd" data-p="${id}"`)}</label><label>תאריך לידה${dpick("bd-"+id,p.bd||"",1955,(+TODAY.slice(0,4))-16,`data-a="bd" data-p="${id}"`)}</label></div><div class="muted">התוקף מחושב אוטומטית: ${isTz(p)?'הצ"ח – פעם בשנה':p.bd?`גיל ${ageAt(p.bd,p.yd||TODAY)} בבדיקה – ${({3:"פעם ב-3 שנים",2:"פעם בשנתיים",1:"פעם בשנה"})[yYears(p)||(a=>a<=35?3:a<=50?2:1)(ageAt(p.bd,TODAY))]}`:"צריך תאריך לידה"}.</div></div>
  <div class="sec"><h4>הסמכות</h4>${S.certs.map(cc=>{const v=+p.certs[cc]||0;return `<div class="row"><b style="width:6.5em">${esc(cc)}</b><div class="seg">${[[0,"לא מוסמך"],[1,"מוסמך וכשיר"],[2,"מוסמך, לא כשיר"]].map(([k2,t])=>`<button class="cs${k2}" data-a="cert3" data-p="${id}" data-c="${esc(cc)}" data-v="${k2}" aria-pressed="${v===k2}">${t}</button>`).join("")}</div></div>`}).join("")}</div>
  <div class="sec"><h4>שיבוץ קבוע (לא חובה)</h4><div class="muted">משמרת קבועה נכנסת כמאושרת בכל חודש חדש, וכל תאריך אפשר לשנות ידנית.</div>${p.fixed.map((f,i)=>`<div class="row"><span class="tag">כל יום ${DW[f.dow]}' · ${SH[f.sh]}</span><button class="ghost" style="min-height:32px" data-a="fixrm" data-p="${id}" data-i="${i}">הסרה</button></div>`).join("")}
  <div class="row"><select id="fd" style="width:auto">${DW.map((d,i)=>`<option value="${i}">יום ${d}'</option>`).join("")}</select><select id="fs" style="width:auto"><option value="day">יום</option><option value="night">לילה</option></select><button class="ghost" data-a="fixadd" data-p="${id}">הוספה</button></div></div>
  <div class="sec"><h4>פרטי התקשרות</h4>${(p.ct||{}).phone?`<div class="row"><a class="calb" href="tel:${esc((p.ct||{}).phone)}">📞 חיוג</a><a class="calb" href="https://wa.me/${waNum(p.ct.phone)}" target="_blank" rel="noopener">💬 וואטסאפ</a>${p.ct.email?`<a class="calb" href="mailto:${esc(p.ct.email)}">✉️ מייל</a>`:""}</div>`:""}${ctForm(p,"ca")}</div>
  <div class="sec"><h4>קישור היומן</h4><div class="muted">${p.calToken?"נוצר קישור יומן אישי.":"הקישור ייווצר אוטומטית."} אם הקישור דלף, אפשר ליצור חדש, ואז צריך לחבר את היומן מחדש.</div><button class="ghost" data-a="newcal" data-p="${id}">יצירת קישור יומן חדש</button></div>
  <div class="sec"><h4>חשבון מחובר</h4>${p.uid?`<div>${esc(p.email||"")}</div><button class="ghost" data-a="unlink" data-p="${id}">ניתוק החשבון</button>`:`<div class="muted">עוד לא חובר חשבון גוגל.</div>${U.user&&!S.people.some(x=>x.uid===U.user.uid)?`<button class="ghost" data-a="linkme" data-p="${id}">זה אני – חיבור החשבון שלי לכרטיס הזה</button>`:""}`}</div>
  <div class="sec"><h4>הסרה מהמערכת</h4><div class="muted">מוחק את המילואימניק ואת כל המשמרות, הבקשות וההרשמות שלו. אי אפשר לבטל.</div><button class="${U.rmArm===id?"":"ghost"}" style="${U.rmArm===id?"background:var(--bad);color:#fff":""}" data-a="rmp" data-p="${id}">${U.rmArm===id?"לחיצה נוספת תסיר את "+esc(p.name):"הסרת "+esc(p.name)}</button></div>`}

/* quick update: fixed template */
const okD=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s);
function range(a,b){const r=[];if(!okD(a))return r;b=okD(b)?b:a;for(let d=a;d<=b&&r.length<400;d=add(d,1))r.push(d);return r}
function mkDate(d,m,y){d=+d;m=+m;if(!d||!m||m>12||d>31)return null;if(y){y=+y;if(y<100)y+=2000;return ds(y,m-1,d)}
  const ys=[...new Set(months.map(k=>+k.slice(0,4)))];for(const yy of ys){const s=ds(yy,m-1,d);if(months.includes(mkey(s)))return s}return ds(ys[ys.length-1],m-1,d)}
const hm=v=>{const[a,b]=String(v).split(":");const H=+a;if(!(H>=0&&H<=24))return null;return pad(H)+":"+pad(+(b||0))};
const DRE=/(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?(?:\s*(?:-|–|עד)\s*(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?)?/;
function words(t){return t.replace(/אף\s*(?:אחד|מילואימניק)|לא\s*צריך/g," 0 ").replace(/(?<![א-ת])(?:אחד|אחת)(?![א-ת])/g," 1 ").replace(/(?<![א-ת])(?:שניים|שתיים)(?![א-ת])|שני\s+מילואימניקים/g," 2 ").replace(/(?<![א-ת])(?:שלושה|שלוש)(?![א-ת])/g," 3 ")}
function runQuick(){const t=($("#aiT")||{}).value?.trim();if(!t)return;let n=0;const done=[];
  t.split(/\n|;/).forEach(line=>{const dm=line.match(DRE);if(!dm)return;const from=mkDate(dm[1],dm[2],dm[3]);const to=dm[4]?mkDate(dm[4],dm[5],dm[6]):from;if(!from||!to)return;
    const days=range(from,to);const lbl=from===to?nice(from):`${nice(from)}–${nice(to)}`;const rest=line.replace(DRE," ");
    if(/מאמן/.test(rest)){const hh=rest.match(/(\d{1,2}(?::\d\d)?)\s*(?:-|–|עד)\s*(\d{1,2}(?::\d\d)?)/);const pl=rest.match(/(\d+)\s*מקומות/);
      days.forEach(d=>{S.sims.push({id:uid(),date:d,from:hh?hm(hh[1]):"",to:hh?hm(hh[2]):"",cap:pl?Math.max(1,+pl[1]):1,regs:[]});n++});done.push(`מאמן ${lbl}`);return}
    words(rest).split(/,|\sו(?=ב?כל|ב?לילה|ב?יום|ה?יום|ה?לילה)/).forEach(seg=>{
      const sh=/יום\s*ולילה|כל\s*משמרת/.test(seg)?["day","night"]:/לילה/.test(seg)?["night"]:/יום/.test(seg)?["day"]:[];
      const hr=seg.match(/(?:מ-?|משעה\s*)(\d{1,2}(?::\d\d)?)\s*(?:עד|-|–)\s*(\d{1,2}(?::\d\d)?)/);
      if(/פתח|בטל\s*חסימה|ביטול\s*חסימה/.test(seg)){days.forEach(d=>{cfg(d).blocked=false;n++});done.push(`נפתח ${lbl}`);return}
      if(/אילוץ|(?<![א-ת])חג(?![א-ת])/.test(seg)){const lb=(/(?<![א-ת])חג(?![א-ת])/.test(seg)?seg:seg.replace(/אילוץ\s*(?:מגדל)?\s*:?/,"")).replace(/^\s*(?:ב-|בתאריכים?\s)\s*/,"").trim()||"אילוץ מגדל";days.forEach(d=>{cfg(d).tc=lb.slice(0,60);n++});done.push(`🚩 ${lb}, ${lbl}`);return}
      if(/חסו?ם|חסימה/.test(seg)){days.forEach(d=>{cfg(d).blocked=true;n++});done.push(`נחסם ${lbl}`);return}
      if(hr&&sh.length){const a=hm(hr[1]),b=hm(hr[2]);if(a&&b){days.forEach(d=>sh.forEach(s=>{cfg(d).hrs[s]=[a,b];n++}));done.push(`שעות ${sh.map(s=>SH[s]).join(" ו")} ${a}–${b}, ${lbl}`)}return}
      const num=seg.match(/(\d+)/);
      if(sh.length&&num){days.forEach(d=>sh.forEach(s=>{cfg(d).need[s]=+num[1];n++}));done.push(`תקן ${sh.map(s=>SH[s]).join(" ו")} ${num[1]}, ${lbl}`);return}
      const nt=seg.match(/הערה\s*:?\s*(.+)/)||seg.match(/(?:^|\s)יש\s+(.+)/);
      if(nt){const v=nt[1].trim().slice(0,120);days.forEach(d=>{cfg(d).note=v;n++});done.push(`הערה "${v}", ${lbl}`)}
    });
  });
  U.aiMsg=n?"עודכן: "+done.join(" · "):"לא זיהיתי את הבקשה. כדאי לנסח לפי הדוגמאות שמתחת לתיבה.";if(n&&$("#aiT"))$("#aiT").value="";render()}

function applyQ(){const q=(U.q||"").trim();document.querySelectorAll("#app [data-name]").forEach(e=>{e.style.display=!q||e.dataset.name.includes(q)?"":"none"})}
document.addEventListener("input",e=>{if(e.target.id==="q"){U.q=e.target.value;applyQ()}});

function gcal(d,from,to,title){const st=d.replace(/-/g,"")+"T"+from.replace(":","")+"00";const ed=(to<=from?add(d,1):d).replace(/-/g,"")+"T"+to.replace(":","")+"00";
  return "https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent(title)+"&dates="+st+"/"+ed+"&ctz=Asia/Jerusalem&details="+encodeURIComponent("שובצת באפליקציה מילואים בחצור")}
const calBtn=u=>`<a class="calb" href="${u}" target="_blank" rel="noopener">📅 הוספה ליומן</a>`;

function dpick(id,val,y0,y1,attrs=""){const[Y,M,D]=(val||"--").split("-");const ys=[];for(let y=y1;y>=y0;y--)ys.push(y);
  return `<span class="dpick" id="${id}" data-v="${esc(val||"")}" ${attrs}><select data-dp="d" aria-label="יום"><option value="">יום</option>${Array.from({length:31},(_,i)=>pad(i+1)).map(d=>`<option ${d===D?"selected":""}>${d}</option>`).join("")}</select><select data-dp="m" aria-label="חודש"><option value="">חודש</option>${MN.map((n,i)=>`<option value="${pad(i+1)}" ${pad(i+1)===M?"selected":""}>${n}</option>`).join("")}</select><select data-dp="y" aria-label="שנה"><option value="">שנה</option>${ys.map(y=>`<option ${String(y)===Y?"selected":""}>${y}</option>`).join("")}</select></span>`}
document.addEventListener("change",e=>{const t=e.target;if(!t.dataset.dp)return;const w=t.closest(".dpick");const g=k=>w.querySelector(`[data-dp=${k}]`).value;const d=g("d"),m=g("m"),y=g("y");let v=null;
  if(d&&m&&y){const s=`${y}-${m}-${d}`;const dt=pd(s);if(dt.getMonth()+1!==+m){toast("אין תאריך כזה");return}v=s}else if(!d&&!m&&!y)v="";
  if(v===null)return;w.dataset.v=v;const a=w.dataset.a;if(a){const q=P(w.dataset.p);if(a==="lastb")q.lastBefore=v;else q[a]=v;reopen()}});

const CTF=[["phone","טלפון","tel"],["email","מייל","email"],["street","רחוב","text"],["num","מספר בית","text"],["city","עיר","text"]];
const ctForm=(p,pre)=>`<div class="grid2">${CTF.map(([k,t,ty])=>`<label>${t}<input type="${ty}" id="${pre}-${k}" value="${esc((p.ct||{})[k]||"")}" ${ty==="tel"?'inputmode="tel" dir="ltr"':ty==="email"?'dir="ltr"':""}></label>`).join("")}</div><button class="ghost" data-a="ctsave" data-p="${p.id}" data-pre="${pre}">שמירת הפרטים</button>`;
const waNum=t=>{let d=String(t||"").replace(/\D/g,"");if(d.startsWith("0"))d="972"+d.slice(1);return d};

document.addEventListener("change",e=>{if(e.target.id==="impf")U.impFile=e.target.files[0]});
/* ---------- Firestore sync ---------- */
const ADMIN_FALLBACK=[];
let LAST={};let unsubs=[];let syncing=false;
const J=o=>JSON.stringify(o);
const clean=o=>JSON.parse(J(o));
function docsOf(){const D={};const adm=U.isAdmin&&!U.viewer;
  if(adm){
    S.people.forEach(p=>{D["people/"+p.id]=clean(p);D["roster/"+p.id]={name:p.name}});
    D["meta/config"]=clean({hours:S.hours,certs:S.certs,published:S.published,fixedDone:S.fixedDone,khAlert:S.khAlert||{},khList:S.khList||[]});
    if(S.adminEmails&&S.adminEmails.length)D["meta/admins"]={emails:S.adminEmails,viewers:S.viewerEmails||[]};
    const byM={};Object.entries(S.days).forEach(([d,c])=>{(byM[mkey(d)]=byM[mkey(d)]||{})[d]=c});Object.entries(byM).forEach(([m,v])=>D["days/"+m]=clean({d:v}));
    S.feed.forEach(f=>D["feed/"+f.id]=clean(f));
  }else if(U.pid){const p=P(U.pid);if(p)D["people/"+p.id]=clean(p)}
  S.reqs.forEach(r=>D["reqs/"+r.id]=clean(r));
  S.sims.forEach(x=>D["sims/"+x.id]=clean(x));
  if(!adm)S.feed.forEach(f=>D["feed/"+f.id]=clean(f));
  Object.entries(S.inbox).forEach(([pid,arr])=>arr.forEach(i=>D[`inbox/${pid}/items/${i.id}`]=clean(i)));
  return D}
const SELF_FIELDS=["ct","kh","tasks","yd"];
async function sync(){if(!U.ready||!U.user)return;if(U.viewer&&U.mode==="admin")return;const ADM=U.isAdmin&&!U.viewer;const D=docsOf();const ops=[];
  for(const [path,data] of Object.entries(D)){const s=J(data);if(LAST[path]===s)continue;const prev=LAST[path]?JSON.parse(LAST[path]):null;LAST[path]=s;
    if(ADM){ops.push(FB.setDoc(FB.doc(FB.db,path),data));continue}
    const col=path.split("/")[0];
    if(col==="people"){const up={};SELF_FIELDS.forEach(k=>{if(J(data[k])!==J(prev&&prev[k]))up[k]=data[k]??null});if(Object.keys(up).length)ops.push(FB.updateDoc(FB.doc(FB.db,path),up))}
    else if((col==="reqs"||col==="feed")&&!prev)ops.push(FB.setDoc(FB.doc(FB.db,path),data));
    else if(col==="sims"&&prev&&J(prev.regs)!==J(data.regs))ops.push(FB.updateDoc(FB.doc(FB.db,path),{regs:data.regs}));
    else if(col==="inbox"&&prev)ops.push(FB.updateDoc(FB.doc(FB.db,path),{read:!!data.read}));
  }
  if(ADM)for(const path of Object.keys(LAST)){if(!(path in D)&&!path.startsWith("inbox/")&&!path.startsWith("claims/")){delete LAST[path];ops.push(FB.deleteDoc(FB.doc(FB.db,path)))}}
  if(ops.length){try{await Promise.all(ops)}catch(e){console.error(e);toast("שמירה נכשלה. בדקו את החיבור ונסו שוב.")}}
}
const mark=(path,data)=>{LAST[path]=J(data)};
let rT=null;const softRender=()=>{clearTimeout(rT);rT=setTimeout(()=>{const ae=document.activeElement;if((ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName)&&$("#app").contains(ae))||appDirty()){clearTimeout(rT);rT=setTimeout(softRender,1500);return}render()},120)};
function appDirty(){return [...$("#app").querySelectorAll("input,textarea,select")].some(e=>e.id==="q"?false:e.type==="file"?e.files.length>0:e.tagName==="SELECT"?[...e.options].some(o=>o.selected!==o.defaultSelected):(e.type==="checkbox"?e.checked!==e.defaultChecked:e.value!==e.defaultValue))}
function reopenQuiet(){const s=$("#sheet");const sc=s.scrollTop;if(s.dataset.kind==="day")s.innerHTML=U.mode==="admin"?admDay(s.dataset.v):resDay(s.dataset.v,s.dataset.sh||"");if(s.dataset.kind==="card")s.innerHTML=card(s.dataset.v);s.scrollTop=sc;render()}
function listen(ref,fn){unsubs.push(FB.onSnapshot(ref,fn,e=>{console.error(e);if(e.code==="permission-denied")toast("אין הרשאה לחלק מהנתונים")}))}
function colSync(name,setter){return snap=>{const arr=[];snap.forEach(d=>{const v=d.data();arr.push(v);mark(name+"/"+d.id,v)});setter(arr);softRender()}}
function subscribe(){unsubs.forEach(f=>f());unsubs=[];const db=FB.db;
  listen(FB.doc(db,"meta/config"),d=>{const v=d.exists()?d.data():null;if(v){S.hours=v.hours||S.hours;S.certs=v.certs||S.certs;S.published=v.published||{};S.fixedDone=v.fixedDone||{};S.khAlert=v.khAlert||{};S.khList=v.khList||[];if(U.isAdmin)mark("meta/config",clean({hours:S.hours,certs:S.certs,published:S.published,fixedDone:S.fixedDone,khAlert:S.khAlert,khList:S.khList}))}U.cfgLoaded=true;softRender()});
  listen(FB.collection(db,"days"),snap=>{const all={};snap.forEach(d=>{const v=d.data();Object.assign(all,v.d||{});mark("days/"+d.id,v)});S.days=all;softRender()});
  listen(FB.collection(db,"sims"),colSync("sims",a=>S.sims=a));
  if(U.isAdmin){
    listen(FB.collection(db,"people"),snap=>{const arr=[];snap.forEach(d=>{const v=d.data();arr.push(v);mark("people/"+d.id,v);mark("roster/"+d.id,{name:v.name})});S.people=arr.sort((a,b)=>(a.order??0)-(b.order??0));U.peopleLoaded=true;if(U.user)U.pid=(S.people.find(p=>p.uid===U.user.uid)||{}).id||U.pid;softRender()});
    listen(FB.collection(db,"reqs"),colSync("reqs",a=>S.reqs=a));
    listen(FB.collection(db,"feed"),snap=>{const arr=[];snap.forEach(d=>{const v=d.data();arr.push(v);mark("feed/"+d.id,v)});S.feed=arr.sort((a,b)=>(b.at||0)-(a.at||0));softRender()});
    if(!U.viewer)listen(FB.collection(db,"claims"),snap=>{const arr=[];snap.forEach(d=>arr.push({uid:d.id,...d.data()}));S.claims=arr;softRender()});
    listen(FB.doc(db,"meta/admins"),d=>{if(d.exists()){S.adminEmails=d.data().emails||[];S.viewerEmails=d.data().viewers||[];mark("meta/admins",{emails:S.adminEmails,viewers:S.viewerEmails})}softRender()});
    if(U.pid)listen(FB.collection(db,`inbox/${U.pid}/items`),snap=>{const arr=[];snap.forEach(d=>{const v=d.data();arr.push(v);mark(`inbox/${U.pid}/items/${d.id}`,v)});const mine=S.inbox[U.pid]||[];const ids=new Set(arr.map(x=>x.id));S.inbox[U.pid]=[...arr,...mine.filter(x=>!ids.has(x.id)&&!LAST[`inbox/${U.pid}/items/${x.id}`])].sort((a,b)=>(b.at||0)-(a.at||0));softRender()});
  }else if(U.pid){
    listen(FB.doc(db,"people/"+U.pid),d=>{if(d.exists()){const v=d.data();mark("people/"+U.pid,v);S.people=[v]}U.peopleLoaded=true;softRender()});
    listen(FB.query(FB.collection(db,"reqs"),FB.where("pid","==",U.pid)),colSync("reqs",a=>S.reqs=a));
    listen(FB.collection(db,`inbox/${U.pid}/items`),snap=>{const arr=[];snap.forEach(d=>{const v=d.data();arr.push(v);mark(`inbox/${U.pid}/items/${d.id}`,v)});S.inbox[U.pid]=arr.sort((a,b)=>(b.at||0)-(a.at||0));softRender()});
  }
}
async function onUser(user){U.user=user;U.ready=false;LAST={};S.people=[];S.reqs=[];S.feed=[];S.inbox={};S.claims=[];U.pid=null;U.peopleLoaded=false;
  if(!user){unsubs.forEach(f=>f());unsubs=[];U.ready=true;render();return}
  U.viewer=false;try{await FB.getDocs(FB.collection(FB.db,"claims"));U.isAdmin=true}catch(e){U.isAdmin=false}
  if(!U.isAdmin){try{const ad=await FB.getDoc(FB.doc(FB.db,"meta/admins"));const vs=(ad.exists()&&ad.data().viewers)||[];if(vs.includes((user.email||"").toLowerCase())){U.viewer=true;U.isAdmin=true}}catch(e){}}
  document.body.classList.toggle("viewer",U.viewer);
  U.mode=U.isAdmin?"admin":"res";
  try{const l=await FB.getDoc(FB.doc(FB.db,"links/"+user.uid));if(l.exists())U.pid=l.data().pid}catch(e){}
  if(!U.pid&&!U.isAdmin){try{const c=await FB.getDoc(FB.doc(FB.db,"claims/"+user.uid));U.claim=c.exists()?c.data():null}catch(e){U.claim=null}
    if(!U.claim){try{const r=await FB.getDocs(FB.collection(FB.db,"roster"));U.roster=[];r.forEach(d=>U.roster.push({id:d.id,name:d.data().name}));U.roster.sort((a,b)=>a.name.localeCompare(b.name,"he"))}catch(e){U.roster=[]}}}
  U.ready=true;$("#modeSw").hidden=!(U.isAdmin&&U.pid);subscribe();render()}
function signInView(){return `<div class="card login"><img src="emblem.png" alt="" width="120" height="120" style="justify-self:center"><h2>כניסה</h2><p class="muted">נכנסים עם חשבון הגוגל שלך. בכניסה הראשונה בוחרים את השם שלך מהרשימה, וליה מאשרת את החיבור.</p><button data-a="glogin">כניסה עם Google</button>${U.loginErr?`<div class="banner o" style="margin:0">הכניסה לא הצליחה. אם פתחת את הקישור מתוך אפליקציה אחרת (כמו Claude או אינסטגרם), צריך לפתוח אותו בדפדפן עצמו: בספארי באייפון או בכרום באנדרואיד. אפשר להעתיק את הכתובת ולהדביק אותה שם.<div dir="ltr" style="margin-top:6px;font-weight:700">${esc(location.href.split("#")[0])}</div></div>`:""}</div>`}
function claimView(){const out=`<button class="ghost" data-a="logout">התנתקות</button>`;
  if(U.claim)return `<div class="card login"><h2>ממתין לאישור</h2><p>ביקשת להתחבר בתור <b>${esc(U.claim.name)}</b>. ליה תאשר בקרוב, ואז האפליקציה תיפתח.</p><p class="muted">מחובר/ת עם ${esc(U.user.email)}</p><div class="row"><button data-a="reloadme">בדיקה שוב</button>${out}</div></div>`;
  return `<div class="card login"><h2>מי את/ה?</h2><p class="muted">בחר/י את השם שלך. אחרי שליה תאשר, החשבון ${esc(U.user.email)} יחובר אליו.</p><select id="clp"><option value="">בחירת שם</option>${(U.roster||[]).map(r=>`<option value="${r.id}">${esc(r.name)}</option>`).join("")}</select><button data-a="claim">שליחה לאישור</button>${out}</div>`}
function loadingView(){return `<div class="card login"><p class="muted">טוען…</p></div>`}
/* ---------- Excel export ---------- */
function loadExcelJS(){return window.ExcelJS?Promise.resolve(window.ExcelJS):new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js";s.onload=()=>ok(window.ExcelJS);s.onerror=()=>no(new Error("load"));document.head.appendChild(s)})}
function shortNames(){const m={};const first=p=>p.name.split(" ")[0];const cnt={};S.people.forEach(p=>cnt[first(p)]=(cnt[first(p)]||0)+1);S.people.forEach(p=>{const pt=p.name.split(" ");m[p.id]=cnt[pt[0]]>1?pt[0]+" "+pt[pt.length-1][0]:pt[0]});return m}
function isoWeek(d){const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const day=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-day);const y0=new Date(Date.UTC(t.getUTCFullYear(),0,1));return Math.ceil(((t-y0)/864e5+1)/7)}
const XC={hdr:"FF1F4E79",wk:"FF5B9BD5",lbl:"FF2E75B6",t8:"FFDDEBF7",ok:"FFC6EFCE",pend:"FFF8CBAD",blk:"FFD9D9D9",white:"FFFFFFFF"};
const xthin={style:"thin",color:{argb:"FF8EA9C1"}};const XB={top:xthin,bottom:xthin,left:xthin,right:xthin};
const xst=(c,o={})=>{c.alignment={horizontal:o.h||"center",vertical:"middle",wrapText:true,readingOrder:"rtl"};c.border=XB;c.font={name:"Arial",size:10,...(o.font||{})};if(o.fill)c.fill={type:"pattern",pattern:"solid",fgColor:{argb:o.fill}}};
async function xlsxLib(){try{return await loadExcelJS()}catch(e){toast("לא הצלחתי לטעון את רכיב האקסל. בדקו את החיבור לאינטרנט.");return null}}
async function xlsxSave(wb,name){const buf=await wb.xlsx.writeBuffer();const u=URL.createObjectURL(new Blob([buf],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}));
  const a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);toast("קובץ האקסל הורד")}
async function exportXlsx(k){const EJ=await xlsxLib();if(!EJ)return;const wb=new EJ.Workbook();monthSheet(wb,k);const m=+k.slice(5);await xlsxSave(wb,`שיבוץ מילואים ${MN[m-1]} ${k.slice(0,4)}.xlsx`)}
async function exportPeriod(PX){const EJ=await xlsxLib();if(!EJ)return;const wb=new EJ.Workbook();periodSheet(wb,PX);
  const y=+PX.from.slice(0,4),m0=+PX.from.slice(5,7);for(let i=0;i<6;i++)monthSheet(wb,`${y}-${String(m0+i).padStart(2,"0")}`);
  await xlsxSave(wb,`סיכום תקופה ${PX.lbl}.xlsx`)}
function periodSheet(wb,PX){const ws=wb.addWorksheet("סיכום תקופה",{views:[{rightToLeft:true,state:"frozen",ySplit:2}]});
  ws.pageSetup={orientation:"landscape",fitToPage:true,fitToWidth:1,fitToHeight:0};ws.columns=[{width:22},{width:9},{width:11},{width:9},{width:10},{width:13},{width:12},{width:46}];
  ws.mergeCells(1,1,1,8);const T=ws.getCell(1,1);T.value=`סיכום תקופה – ${PX.lbl} · ימי מילואים לפי תאריכים (לילה מכסה את התאריך שלו ואת שאחריו)`;xst(T,{font:{bold:true,size:11}});ws.getRow(1).height=24;
  const H=["שם","סטטוס","משמרות יום","לילות","ימי מאמן",'סה"כ ימי מילואים',"תנאי כשירות","מה חסר"];const hr=ws.getRow(2);H.forEach((h,i)=>{hr.getCell(i+1).value=h;xst(hr.getCell(i+1),{fill:XC.hdr,font:{bold:true,color:{argb:XC.white}}})});hr.height=30;
  const inP=x=>x>=PX.from&&x<=PX.to;let r=3;const tot=[0,0,0,0];
  [...S.people].sort((a,b)=>a.name.localeCompare(b.name,"he")).forEach(p=>{const R=S.reqs.filter(q=>q.pid===p.id&&q.approved&&inP(q.date));const sims=S.sims.filter(x=>x.regs.includes(p.id)&&inP(x.date));
    const dd=R.filter(q=>q.shift==="day").length,nt=R.filter(q=>q.shift==="night").length,sm=sims.length,n=udays(R,sims,p.id);tot[0]+=dd;tot[1]+=nt;tot[2]+=sm;tot[3]+=n;
    const L=reqList(p,PX),ok=L.filter(x=>x.s==="ok").length,miss=L.filter(x=>x.s!=="ok").map(x=>(x.s==="bad"?"✗ ":x.s==="na"?"? ":"")+x.t);
    const row=ws.getRow(r);[p.name,p.status||"",dd,nt,sm,n,`${ok}/${L.length}`,miss.join("\n")||"✓ עומד/ת בכל התנאים"].forEach((v,i)=>{row.getCell(i+1).value=v;
      xst(row.getCell(i+1),{h:i===0||i===7?"right":"center",font:{bold:i===0||i===5},fill:i===6||i===7?(miss.length?XC.pend:XC.ok):(p.status==="צו 8"?XC.t8:XC.white)})});
    row.height=Math.max(20,14*Math.max(1,miss.length)+4);r++});
  const tr=ws.getRow(r);['סה"כ',"",...tot,"",""].forEach((v,i)=>{tr.getCell(i+1).value=v;xst(tr.getCell(i+1),{fill:XC.lbl,font:{bold:true,color:{argb:XC.white}}})});tr.height=22}
function monthSheet(wb,k){
  const NM=shortNames();const[y,m]=k.split("-").map(Number);const first=new Date(y,m-1,1),last=new Date(y,m,0);
  const start=new Date(first);start.setDate(1-first.getDay());
  const ws=wb.addWorksheet(`${MN[m-1]} ${String(y).slice(2)}`,{views:[{rightToLeft:true}]});
  ws.columns=[{width:9},{width:6},{width:16},...Array(7).fill({width:17})];
  const C={hdr:"FF1F4E79",wk:"FF5B9BD5",lbl:"FF2E75B6",t8:"FFDDEBF7",ok:"FFC6EFCE",pend:"FFF8CBAD",blk:"FFD9D9D9",white:"FFFFFFFF"};
  const thin={style:"thin",color:{argb:"FF8EA9C1"}};const B={top:thin,bottom:thin,left:thin,right:thin};
  const fill=(c,a)=>{c.fill={type:"pattern",pattern:"solid",fgColor:{argb:a}}};
  const st=(c,o={})=>{c.alignment={horizontal:"center",vertical:"middle",wrapText:true,readingOrder:"rtl"};c.border=B;c.font={name:"Arial",size:10,...(o.font||{})};if(o.fill)fill(c,o.fill)};
  ws.mergeCells(1,1,1,10);const L=ws.getCell(1,1);L.value=`שיבוץ מילואים – ${mlabel(k)} · ירוק = מאושר · אפרסק = ממתין לאישור / לא אושר${S.published[k]?"":" · החודש עוד לא פורסם"}`;st(L,{font:{bold:true,size:11}});ws.getRow(1).height=22;
  const DAYS=["ראשון","שני","שלישי","רביעי","חמישי","שישי","שבת"];
  const hr=ws.getRow(2);ws.mergeCells(2,1,2,3);hr.getCell(1).value="שבוע";DAYS.forEach((d,i)=>hr.getCell(4+i).value=d);for(let c=1;c<=10;c++)st(hr.getCell(c),{fill:C.hdr,font:{bold:true,color:{argb:C.white}}});
  const t8names=S.people.filter(p=>p.status==="צו 8").map(p=>NM[p.id]).join(", ");
  let r=3;const d=new Date(start);
  while(d<=last){const wkRow=ws.getRow(r);ws.mergeCells(r,1,r,3);wkRow.getCell(1).value=`ש.${isoWeek(new Date(d.getFullYear(),d.getMonth(),d.getDate()+1))}`;
    const dates=[];for(let i=0;i<7;i++){const x=new Date(d);x.setDate(d.getDate()+i);dates.push(fmt(x))}
    dates.forEach((s,i)=>{const c=S.days[s]||{};const extra=[c.tc?"🚩 "+c.tc:"",c.note||""].filter(Boolean).join(" · ");wkRow.getCell(4+i).value=`${s.slice(8)}/${s.slice(5,7)}${extra?"\n"+extra:""}`});
    for(let c=1;c<=10;c++)st(wkRow.getCell(c),{fill:C.wk,font:{bold:true,color:{argb:C.white}}});
    [["day","יום"],["night","לילה"]].forEach(([sh,lab],bi)=>{const r0=r+1+bi*2;ws.mergeCells(r0,1,r0+1,1);const lc=ws.getCell(r0,1);lc.value=lab;st(lc,{fill:C.lbl,font:{bold:true,color:{argb:C.white}}});
      [[false,"ימ\"מ"],[true,"צו 8"]].forEach(([is8,lab2],ri)=>{const row=ws.getRow(r0+ri);
        if(is8){row.getCell(2).value="צו 8";row.getCell(3).value=t8names}else{ws.mergeCells(r0,2,r0,3);row.getCell(2).value="ימ\"מ"}
        for(let c=2;c<=3;c++)st(row.getCell(c),{fill:is8?C.t8:C.white,font:{bold:c===2}});
        dates.forEach((s,i)=>{const cell=row.getCell(4+i);const cf=S.days[s]||{};const pub=!!S.published[mkey(s)];
          if(cf.blocked){cell.value="חסום";st(cell,{fill:C.blk});return}
          const R=S.reqs.filter(q=>q.date===s&&q.shift===sh&&P(q.pid)&&((P(q.pid).status==="צו 8")===is8));
          const items=R.map(q=>{const ok=q.approved;const no=!q.approved&&(q.vis||pub);const h=cf.hrs&&cf.hrs[sh];return{ok,txt:NM[q.pid]+(q.hrs?` ${q.hrs[0]}–${q.hrs[1]}`:"")+(q.an?` [${q.an}]`:"")+(q.note&&!["שובץ ידנית","שובץ ידני","שיבוץ קבוע"].includes(q.note)?` (${q.note})`:"")+(no?" ✗":"")}});
          if(sh==="day")S.sims.filter(x=>x.date===s).forEach(x=>x.regs.forEach(pid=>{const p=P(pid);if(p&&((p.status==="צו 8")===is8))items.push({ok:true,txt:NM[pid]+" במאמן"})}));
          const hrs=cf.hrs&&cf.hrs[sh];cell.value=(hrs&&items.length?`(${hrs[0]}–${hrs[1]})\n`:"")+items.map(x=>x.txt).join("\n");
          const f=!items.length?(is8?C.t8:C.white):items.every(x=>x.ok)?C.ok:C.pend;st(cell,{fill:f})});
        row.height=Math.max(20,15*Math.max(1,...dates.map(s=>S.reqs.filter(q=>q.date===s&&q.shift===sh).length+(sh==="day"?S.sims.filter(x=>x.date===s).reduce((a,x)=>a+x.regs.length,0):0)))+4)})});
    r+=5;d.setDate(d.getDate()+7)}
}

const VOK=["help","helpnav","helpdone","prev","next","close","cf","smode","sf","xlsx","xper","logout","glogin","reloadme"];
function lockView(){if(!U.viewer||U.mode!=="admin")return;document.querySelectorAll("#app input,#app select,#app textarea,#sheet input,#sheet select,#sheet textarea").forEach(e=>{if(e.id!=="q"&&!e.disabled)e.disabled=true});
  document.querySelectorAll("#app button[data-a],#sheet button[data-a]").forEach(b=>{if(!VOK.includes(b.dataset.a)&&!b.disabled)b.disabled=true});
  document.querySelectorAll("#app .wab,#sheet .wab").forEach(e=>e.hidden=true)}
new MutationObserver(()=>lockView()).observe(document.body,{childList:true,subtree:true});

/* help */
const HELP={
res:[
["👋 ברוכים הבאים","כאן מגישים בקשות למשמרות מילואים במגדל חצור, נרשמים לימי מאמן ועוקבים אחרי הכשירות שלך. ליה רואה את כל הבקשות, מאשרת ומשבצת."],
["📅 הגשת בקשה","בלשונית <b>\"הלוח שלי\"</b> לוחצים על תאריך ובוחרים <b>יום</b> או <b>לילה</b>. אפשר לצרף הערה, למשל \"יכול/ה רק עד 20:00\".<br>ההגשה לחודש פתוחה עד שהחודש מתחיל, ומומלץ להגיש עד ה-20 בחודש שלפניו. אחרי ההגשה הבקשה ממתינה לאישור של ליה."],
["✈ מאמן","תאריכי מאמן מופיעים בלוח עם ✈. לוחצים על התאריך ונרשמים, וההרשמה מאושרת מיד, כל עוד יש מקום פנוי."],
["✅ שיבוץ ויומן","אחרי שליה מפרסמת את השיבוץ, רואים בלוח על אילו משמרות שובצת, ומקבלים התראה. ב<b>\"האזור האישי\"</b> מופיעים כל ימי המילואים שלך, סיכום הימים ותנאי הכשירות, ומשם אפשר גם להוסיף משמרות ליומן."],
["📖 קו\"ח, התראות והודעות","בלשונית <b>קו\"ח</b> מסמנים שקראת את הקו\"ח של החודש. ב<b>\"התראות\"</b> מופיעים עדכונים מליה. לביטול או לשינוי משמרת שולחים <b>\"הודעה לליה\"</b>.<br>אפשר לחזור להסבר הזה בכל זמן דרך הכפתור ❓ למעלה."]],
admin:[
["👋 ברוכים הבאים לתצוגת המנהל","כאן מנהלים את השיבוץ של המגדל: תקן ושעות, אישור בקשות, מאמן, קו\"ח וכשירות. כל שינוי נשמר מיד ומתעדכן אצל כולם."],
["📅 לוח שיבוץ","לוחצים על תאריך כדי לפתוח את החלון שלו. שם מגדירים <b>תקן</b> לכל משמרת (\"לא צריך\" חוסם את המשמרת), שעות, הערה ליום וחסימה של היום כולו.<br>ליד כל משובץ אפשר לאשר או לבטל, לשנות לו שעות אישיות ולכתוב הערה. הערה עם המילה <b>ירפ\"א</b> מעדכנת אוטומטית את תאריך הירפ\"א שלו. בתחתית החלון יש <b>שיבוץ ידני</b>.<br>בשורת <b>\"עדכון מהיר בטקסט\"</b> אפשר לכתוב, למשל: \"7.1-15.1 בכל יום תקן 2\"."],
["📣 פרסום","בקשות ושיבוצים נשארים מוסתרים מהמילואימניקים עד שלוחצים <b>\"פרסום\"</b> לחודש. אחרי הפרסום כולם מקבלים התראה ורואים את השיבוץ שלהם. כל שינוי אחרי הפרסום נשלח למילואימניק כהתראה."],
["✈ מאמן · 📖 קו\"ח · ✓ כשירות","ב<b>מאמן</b> פותחים תאריכים, ומשבצים או מבטלים אנשים. ב<b>קו\"ח</b> מוסיפים עמודה לכל קו\"ח חדש, לפי חודש ושנה. ב<b>כשירות</b> רואים מי כשיר, מי עומד לצאת מכשירות ומי לא כשיר, ובכל מקום כזה אפשר לשלוח תזכורת בוואטסאפ בלחיצה."],
["📊 סיכומים ואקסל","ב<b>סיכום חודשי</b> רואים כמה ימים עשה כל אחד, ויש כפתורי ייצוא לאקסל של החודש ושל התקופה. לילה מכסה את התאריך שלו ואת התאריך שאחריו, וכל תאריך נספר פעם אחת."],
["👥 אנשים והגדרות","בלשונית <b>\"המילואימניקים\"</b> מאשרים חיבור של מי שנכנס בפעם הראשונה ובחר את השם שלו, ופותחים את הכרטיס האישי של כל אחד. ב<b>הגדרות</b> מוסיפים מנהלים וצופים, ומורידים גיבוי פעם בחודש.<br>אפשר לחזור להסבר הזה בכל זמן דרך הכפתור ❓ למעלה."]],
viewer:[
["👁 תצוגת צפייה","יש לך הרשאת צפייה בלבד: רואים את כל מה שהמנהלת רואה, אבל אי אפשר לשנות שום דבר. הכפתורים והשדות נעולים."],
["📅 מה רואים","ב<b>לוח שיבוץ</b> רואים את כל המשובצים, ההערות והשעות, ולחיצה על תאריך פותחת את הפרטים שלו. בלשוניות האחרות מופיעים המילואימניקים, ההסמכות, הקו\"ח, הכשירות, המאמן והסיכומים."],
["🔔 מעקב אחרי שינויים","כל שינוי שליה עושה נרשם ב<b>לוח ההודעות</b>, למשל \"ליה ביטלה את… ב-12.1\". כך לא צריך לחכות לקובץ אקסל חדש. אפשר גם להוריד אקסל של חודש או של תקופה מ<b>סיכום חודשי</b>.<br>אפשר לחזור להסבר הזה בכל זמן דרך הכפתור ❓ למעלה."]]};
const helpRole=()=>U.viewer?"viewer":U.isAdmin&&U.mode==="admin"?"admin":U.pid?"res":null;
const NOHELP=["mayazachs@gmail.com","liaso171@gmail.com"];
function helpView(role,i){const L=HELP[role];const [t,b]=L[i];return `<button class="x" data-a="close" aria-label="סגירה">✕</button><div class="muted">${i+1} מתוך ${L.length}</div><h3 style="margin:6px 0 10px">${t}</h3><div style="line-height:1.7">${b}</div>
  <div class="row" style="margin-top:16px;justify-content:space-between">${i>0?`<button class="ghost" data-a="helpnav" data-i="${i-1}">→ הקודם</button>`:"<span></span>"}${i<L.length-1?`<button data-a="helpnav" data-i="${i+1}">הבא ←</button>`:`<button data-a="helpdone">הבנתי 👍</button>`}</div>`}
function showHelp(i=0){const r=helpRole();if(!r)return;U.helpRole=r;open(helpView(r,i));$("#sheet").dataset.kind="help"}
function helpKey(){return `help-${U.user&&U.user.uid}-${helpRole()}`}
function maybeHelp(){if(!U.ready||!U.user||$("#sheet").classList.contains("on"))return;const r=helpRole();if(!r)return;if(NOHELP.includes((U.user.email||"").toLowerCase()))return;
  try{if(localStorage.getItem(helpKey()))return;localStorage.setItem(helpKey(),"1")}catch(e){return}setTimeout(()=>showHelp(0),400)}

/* sheet */
function open(h){$("#sheet").innerHTML=h;$("#sheet").classList.add("on");$("#bg").classList.add("on")}
function close(){$("#sheet").classList.remove("on");$("#bg").classList.remove("on");render()}
$("#bg").onclick=close;document.addEventListener("keydown",e=>{if(e.key==="Escape")close()});
const reopen=()=>{const s=$("#sheet");if(s.dataset.kind==="day")open(U.mode==="admin"?admDay(s.dataset.v):resDay(s.dataset.v,s.dataset.sh||""));if(s.dataset.kind==="card")open(card(s.dataset.v));render()};
const openDay=(d,sh)=>{$("#sheet").dataset.kind="day";$("#sheet").dataset.v=d;$("#sheet").dataset.sh=sh||"";open(U.mode==="admin"?admDay(d):resDay(d,sh))};
const openCard=id=>{$("#sheet").dataset.kind="card";$("#sheet").dataset.v=id;open(card(id))};

/* events */
document.addEventListener("change",e=>{const t=e.target;const a=t.dataset.a;
  if(a==="blk"){cfg(t.dataset.d).blocked=t.checked;reopen()}
  if(a==="cert"){P(t.dataset.p).certs[t.dataset.c]=t.checked;render()}
  if(a==="yd"||a==="ye"||a==="bd"){P(t.dataset.p)[a]=t.value;reopen()}
  if(a==="lastb"){P(t.dataset.p).lastBefore=t.value;reopen()}
  if(t.dataset.an){const r=S.reqs.find(x=>x.id===t.dataset.an);if(r){const v=t.value.trim().slice(0,120);if(v)r.an=v;else delete r.an;yrpSync();reopen()}}
  if(t.dataset.simh){const[id,k]=t.dataset.simh.split("|");const x=S.sims.find(s=>s.id===id);if(x&&t.value&&x[k]!==t.value){x[k]=t.value;feed(`ליה שינתה את שעות המאמן ב-${nice(x.date)}: ${x.from}–${x.to}`,"שינוי שיבוץ");x.regs.forEach(pid=>notify(pid,`שעות המאמן ב-${nice(x.date)} השתנו: ${x.from}–${x.to}`));toast("שעות המאמן עודכנו");render()}}
  if(t.dataset.rh){const[id,i]=t.dataset.rh.split("|");const r=S.reqs.find(x=>x.id===id);if(r&&t.value){const h=[...rh(r)];h[+i]=t.value;const d=hrs(r.date,r.shift);if(h[0]===d[0]&&h[1]===d[1])delete r.hrs;else r.hrs=h;if(r.approved)feed(`ליה שינתה שעות ל${P(r.pid).name} ב-${nice(r.date)} · ${SH[r.shift]}: ${rh(r)[0]}–${rh(r)[1]}`,"שינוי שיבוץ");reopen()}}
  if(t.dataset.hd){const[d,sh,i]=t.dataset.hd.split("|");const c=cfg(d);c.hrs[sh]=c.hrs[sh]||[...hrs(d,sh)];c.hrs[sh][+i]=t.value;reopen()}
});
document.addEventListener("click",e=>{const b=e.target.closest("[data-a],[data-d],[data-t],[data-at],[data-f],[data-p]");if(!b||b.tagName==="INPUT")return;
  const a=b.dataset.a;
  if(!a){if(b.dataset.t){U.tab=b.dataset.t;return render()}if(b.dataset.at){U.atab=b.dataset.at;U.q="";return render()}if(b.dataset.f){U.filter=b.dataset.f;return render()}
    if(b.dataset.d&&b.classList.contains("day"))return openDay(b.dataset.d);if(b.dataset.p)return openCard(b.dataset.p);return}
  const p=U.pid&&P(U.pid);const k=months[U.mi];
  switch(a){
  case"ai":runQuick();break;
  case"shift":openDay(b.dataset.d,b.dataset.sh);break;
  case"prev":U.mi--;render();break;case"next":U.mi++;render();break;case"close":close();break;
  case"backup":{const data={at:new Date().toISOString(),people:S.people,reqs:S.reqs,sims:S.sims,days:S.days,feed:S.feed,hours:S.hours,certs:S.certs,published:S.published};const u=URL.createObjectURL(new Blob([JSON.stringify(data,null,1)],{type:"application/json"}));const a=document.createElement("a");a.href=u;a.download=`miluim-hatzor-backup-${TODAY}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);toast("הגיבוי הורד");break}
  case"linkme":{const q=P(b.dataset.p);FB.setDoc(FB.doc(FB.db,"links/"+U.user.uid),{pid:q.id}).then(()=>{q.uid=U.user.uid;q.email=U.user.email;U.pid=q.id;$("#modeSw").hidden=false;toast("החשבון שלך חובר ל"+q.name);reopen()}).catch(e=>{console.error(e);toast("החיבור נכשל")});break}
  case"copycal":navigator.clipboard.writeText(b.dataset.u).then(()=>toast("הקישור הועתק"),()=>toast(b.dataset.u));break;
  case"newcal":{P(b.dataset.p).calToken=calTok();toast("נוצר קישור חדש");reopen();break}
  case"xlsx":exportXlsx(months[U.mi]);break;
  case"smode":U.sm=b.dataset.v;render();break;
  case"rhreset":{const r=S.reqs.find(x=>x.id===b.dataset.id);if(r)delete r.hrs;reopen();break}
  case"xper":exportPeriod(PERIOD(b.dataset.d));break;
  case"khadd":{const m=($("#khm")||{}).value;if(!/^\d{4}-\d\d$/.test(m||""))return toast("צריך לבחור חודש ושנה");S.khList=S.khList||[];if(khMonths().includes(m))return toast(`קו"ח ${mlabel(m)} כבר קיים`);S.khList.push(m);S.khList.sort();toast(`נוסף קו"ח ${mlabel(m)}`);render();break}
  case"khdel":{const m=b.dataset.m;const n=S.people.filter(q=>khRead(q,m)).length;if(!confirm(`למחוק את העמודה של קו"ח ${mlabel(m)}?${n?` יימחקו גם ${n} סימוני קריאה.`:""}`))break;S.khList=(S.khList||[]).filter(x=>x!==m);S.people.forEach(q=>{if(q.kh&&q.kh[m])delete q.kh[m]});render();break}
  case"simadd":{const x=S.sims.find(s=>s.id===b.dataset.id);const pid=($("#sa-"+x.id)||{}).value;if(!pid)return toast("צריך לבחור מילואימניק");if(x.regs.length>=x.cap&&!confirm(`כל ${x.cap} המקומות במאמן כבר תפוסים. לשבץ בכל זאת?`))break;x.regs.push(pid);feed(`ליה שיבצה את ${P(pid).name} למאמן ב-${nice(x.date)}`,"שינוי שיבוץ");notify(pid,`שובצת למאמן ב-${nice(x.date)} (${x.from}–${x.to}).`);toast(`${P(pid).name} שובץ/ה למאמן`);$("#sheet").classList.contains("on")?reopen():render();break}
  case"saveview":{if(!S.adminEmails||!S.adminEmails.length)S.adminEmails=[U.user.email.toLowerCase()];S.viewerEmails=[...new Set($("#view-emails").value.split(/[\s,]+/).map(x=>x.trim().toLowerCase()).filter(x=>/@/.test(x)))];toast("רשימת הצופים נשמרה");render();break}
  case"help":showHelp(0);break;
  case"helpnav":open(helpView(U.helpRole,+b.dataset.i));$("#sheet").dataset.kind="help";break;
  case"helpdone":close();break;
  case"rmreq":{const r=S.reqs.find(x=>x.id===b.dataset.id);if(!r)break;const q=P(r.pid);if(!confirm(`להסיר את ${q.name} מ-${nice(r.date)} · ${SH[r.shift]}?`))break;S.reqs=S.reqs.filter(x=>x.id!==r.id);feed(`ליה הסירה את ${q.name} מ-${nice(r.date)} · ${SH[r.shift]}`,"שינוי שיבוץ");if(S.published[mkey(r.date)]||r.vis||r.late)notify(q.id,r.approved?`עדכון שיבוץ: ${nice(r.date)} · ${SH[r.shift]} בוטל`:`הבקשה שלך ל-${nice(r.date)} · ${SH[r.shift]} לא אושרה`);yrpSync();reopen();break}
  case"glogin":FB.signIn().catch(e=>{console.error(e);U.loginErr=true;render()});break;
  case"logout":FB.out();break;
  case"reloadme":onUser(U.user);break;
  case"claim":{const id=$("#clp").value;if(!id)return toast("צריך לבחור שם");const r=(U.roster||[]).find(x=>x.id===id);const c={pid:id,name:r.name,email:U.user.email,at:Date.now()};FB.setDoc(FB.doc(FB.db,"claims/"+U.user.uid),c).then(()=>{U.claim=c;render()}).catch(e=>{console.error(e);toast("השליחה נכשלה")});break}
  case"approve":{const c=(S.claims||[]).find(x=>x.uid===b.dataset.u);const q=c&&P(c.pid);if(!q)return toast("השם הזה כבר לא קיים");if(q.uid&&q.uid!==c.uid)return toast("לשם הזה כבר מחובר חשבון אחר. נתקו אותו קודם בכרטיס.");
    FB.setDoc(FB.doc(FB.db,"links/"+c.uid),{pid:q.id}).then(()=>{q.uid=c.uid;q.email=c.email;return FB.deleteDoc(FB.doc(FB.db,"claims/"+c.uid))}).then(()=>{toast(q.name+" חובר/ה");if(U.user.uid===c.uid){onUser(U.user)}else render()}).catch(e=>{console.error(e);toast("האישור נכשל")});break}
  case"reject":FB.deleteDoc(FB.doc(FB.db,"claims/"+b.dataset.u)).then(()=>toast("הבקשה נדחתה"));break;
  case"unlink":{const q=P(b.dataset.p);if(!q.uid)break;const u0=q.uid;FB.deleteDoc(FB.doc(FB.db,"links/"+u0)).then(()=>{q.uid=null;q.email=null;toast("החשבון נותק");reopen()});break}
  case"import":{const f=($("#impf")&&$("#impf").files[0])||U.impFile;if(!f)return toast("צריך לבחור קובץ");f.text().then(t=>{let d;try{d=JSON.parse(t)}catch(e){return toast("הקובץ לא תקין")}if(!Array.isArray(d.people))return toast("הקובץ לא תקין");
    d.people.forEach((p,i)=>{const q={alerted:{},fixed:[],certs:{},lastBefore:"",notCurrent:false,...p,order:i};const ex=S.people.findIndex(x=>x.id===q.id);if(ex>=0)S.people[ex]={...S.people[ex],...q};else S.people.push(q)});if(d.hours)S.hours=d.hours;if(d.certs)S.certs=d.certs;toast(`יובאו ${d.people.length} אנשים`);render()});break}
  case"req":{const d=b.dataset.d,sh=b.dataset.sh;const note=($("#n-"+sh)||{}).value||"";const late=!!S.published[mkey(d)];
    S.reqs.push({id:uid(),pid:p.id,date:d,shift:sh,note,approved:false,ts:now(),late});
    if(late)feed(`בקשה מאוחרת (צו 8): ${p.name} · ${nice(d)} · ${SH[sh]}${note?" · "+note:""}`,"בקשה");toast("הבקשה הוגשה");reopen();break}
  case"simreg":{const x=S.sims.find(s=>s.id===b.dataset.id);if(x.regs.length>=x.cap)return toast("המקום נתפס");x.regs.push(p.id);feed(`${p.name} נרשם/ה למאמן ב-${nice(x.date)}`,"מאמן");toast("נרשמת למאמן");reopen();break}
  case"sendmsg":{const t=$("#mt").value.trim();if(!t)return;feed(`${p.name}: ${t}`,"הודעה");$("#mt").value="";toast("ההודעה נשלחה לליה");break}
  case"need":{const c=cfg(b.dataset.d);const v=b.dataset.v;c.need[b.dataset.sh]=v==="null"?null:+v;reopen();break}
  case"note":{cfg(b.dataset.d).note=$("#dn").value.trim();reopen();break}
  case"noteweek":{const d=b.dataset.d;const st=add(d,-pd(d).getDay());const v=$("#dn").value.trim();for(let i=0;i<7;i++)cfg(add(st,i)).note=v;toast("ההערה נשמרה לכל השבוע");reopen();break}
  case"appr":{const r=S.reqs.find(x=>x.id===b.dataset.id);const q=P(r.pid);r.approved=!r.approved;r.ret=r.approved&&q.notCurrent;feed(`${r.approved?"ליה אישרה":"ליה ביטלה"} את ${q.name} ב-${nice(r.date)} · ${SH[r.shift]}`,"שינוי שיבוץ");
    if(S.published[mkey(r.date)]||r.late){r.vis=true;notify(q.id,`עדכון שיבוץ: ${nice(r.date)} · ${SH[r.shift]} ${r.approved?"אושר ✓":"בוטל"}`)}reopen();break}
  case"addp":{const id=$("#add-"+b.dataset.sh).value;if(!id)return;const q=P(id);const d=b.dataset.d;S.reqs.push({id:uid(),pid:id,date:d,shift:b.dataset.sh,note:"שובץ ידנית",approved:true,ret:q.notCurrent,vis:!!S.published[mkey(d)],ts:now()});feed(`ליה שיבצה את ${q.name} ל-${nice(d)} · ${SH[b.dataset.sh]}`,"שינוי שיבוץ");
    if(S.published[mkey(d)])notify(id,`שובצת ל-${nice(d)} · ${SH[b.dataset.sh]}`);reopen();break}
  case"publish":{S.published[k]=now();const ids=new Set();S.reqs.forEach(r=>{if(mkey(r.date)===k){r.vis=true;ids.add(r.pid)}});ids.forEach(id=>notify(id,`עודכן איוש מילואים לחודש ${mlabel(k)}. בלוח שלך אפשר לראות לאילו משמרות שובצת.`));toast("השיבוץ פורסם");render();break}
  case"copyprev":{if(!U.mi)return toast("אין חודש קודם בלוח");const pk=months[U.mi-1];const[y,m]=k.split("-").map(Number);const n=new Date(y,m,0).getDate();
    for(let d=1;d<=n;d++){const s=ds(y,m-1,d);const w=pd(s).getDay();const src=Object.keys(S.days).filter(x=>mkey(x)===pk&&pd(x).getDay()===w).sort()[0];if(src){const o=S.days[src];S.days[s]={blocked:o.blocked,need:{...o.need},hrs:{day:o.hrs.day&&[...o.hrs.day],night:o.hrs.night&&[...o.hrs.night]},note:""}}}
    toast("ההגדרות הועתקו לפי ימי השבוע");render();break}
  case"status":{P(b.dataset.p).status=b.dataset.v;reopen();break}
  case"recur":{const q=P(b.dataset.p);q.notCurrent=false;q.lastBefore=TODAY;notify(q.id,"הוחזרת לכשירות ✓");reopen();break}
  case"fixadd":{P(b.dataset.p).fixed.push({dow:+$("#fd").value,sh:$("#fs").value});months.forEach(m=>{if(S.fixedDone[m]&&m>=months[Math.max(U.mi,CURI)]){delete S.fixedDone[m]}});applyFixed(months[Math.max(U.mi,CURI)]);toast("השיבוץ הקבוע נוסף");reopen();break}
  case"fixrm":{P(b.dataset.p).fixed.splice(+b.dataset.i,1);reopen();break}
  case"cyc":{const q=P(b.dataset.p);q.certs[b.dataset.c]=((+q.certs[b.dataset.c]||0)+1)%3;render();break}
  case"addperson":{const nm=$("#np").value.trim().replace(/\s+/g," ");if(nm.split(" ").length<2)return toast("צריך שם פרטי ושם משפחה");if(S.people.some(x=>x.name===nm))return toast("השם הזה כבר קיים");
    const pt=nm.split(" ");let ini=pt[0][0]+"״"+pt[pt.length-1][0];if(S.people.some(x=>x.ini===ini))ini=pt[0].slice(0,2)+"״"+pt[pt.length-1][0];
    const used=new Set(S.people.map(x=>x.color));const col=PAL.find(c=>!used.has(c))||PAL[S.people.length%PAL.length];
    S.people.push({order:S.people.length,id:"p"+Date.now().toString(36),name:nm,status:$("#ns").value,code:null,color:col,ini,certs:{},lastBefore:"",notCurrent:false,fixed:[],alerted:{}});toast(nm+" נוסף/ה");render();break}
  case"subremind":{const miss=S.people.filter(q=>!S.reqs.some(r=>r.pid===q.id&&!r.fixed&&mkey(r.date)===k));miss.forEach(q=>notify(q.id,`תזכורת: עוד לא הגשת בקשות לימי מילואים לחודש ${mlabel(k)}. ${q.status==="צו 8"?"":"אפשר להגיש עד "+nice(deadline(k))+"."}`.trim()));toast(`נשלחה תזכורת ל-${miss.length} אנשים`);break}
  case"tcset":{cfg(b.dataset.d).tc=$("#tcl").value.trim()||"אילוץ מגדל";reopen();break}
  case"tcrm":{delete cfg(b.dataset.d).tc;reopen();break}
  case"myyd":{const v=$("#myy").dataset.v;if(!v)return toast("צריך לבחור תאריך");if(v>TODAY)return toast("התאריך לא יכול להיות בעתיד");const q=P(U.pid);q.yd=v;const e=yexp(q);feed(`${q.name} עדכן/ה ירפ"א מ-${nice(v)}.${v.slice(2,4)}${e?` (בתוקף עד ${nice(e)}.${e.slice(2,4)})`:""}`,'ירפ"א');toast('תאריך הירפ"א עודכן');render();break}
  case"khc":{const q=P(b.dataset.p);q.kh=q.kh||{};const m=b.dataset.m;if(q.kh[m])delete q.kh[m];else q.kh[m]={ts:now(),by:U.mode};render();break}
  case"khremind":{const m=b.dataset.m;const miss=S.people.filter(q=>!khRead(q,m));miss.forEach(q=>notify(q.id,`תזכורת: עוד לא סימנת שקראת את קו"ח ${mlabel(m)}. אפשר לסמן בלשונית "קו"ח".`));toast(`נשלחה תזכורת ל-${miss.length} אנשים`);break}
  case"ctsave":{const q=P(b.dataset.p);q.ct=q.ct||{};CTF.forEach(([k])=>{const el=$(`#${b.dataset.pre}-${k}`);if(el)q.ct[k]=el.value.trim()});if(U.mode==="res")feed(`${q.name} עדכן/ה פרטי התקשרות`,"פרטים");toast("הפרטים נשמרו");if($("#sheet").classList.contains("on"))reopen();else render();break}
  case"rmp":{const id=b.dataset.p;if(U.rmArm!==id){U.rmArm=id;reopen();break}const nm=P(id).name;if(P(id).uid)FB.deleteDoc(FB.doc(FB.db,"links/"+P(id).uid));S.people=S.people.filter(x=>x.id!==id);S.reqs=S.reqs.filter(r=>r.pid!==id);S.sims.forEach(x=>x.regs=x.regs.filter(i=>i!==id));U.rmArm=null;toast(nm+" הוסר/ה");close();break}
  case"task":{const q=P(b.dataset.p);q.tasks=q.tasks||{};const kk=b.dataset.k;if(q.tasks[kk])delete q.tasks[kk];else{q.tasks[kk]={ts:now(),by:U.mode};if(U.mode==="res"){const t=TASKS.find(x=>kk.startsWith(x.id+"|"));feed(`${q.name} סימן/ה שביצע/ה: ${t?t.t:kk}`,"כשירות")}}if($("#sheet").classList.contains("on"))reopen();else render();break}
  case"sf":{U.sf=b.dataset.v;render();break}
  case"cf":{U.cf=b.dataset.v;render();break}
  case"cert3":{P(b.dataset.p).certs[b.dataset.c]=+b.dataset.v;reopen();break}
  case"addsim":{const d=$("#sd").dataset.v;if(!d)return toast("צריך לבחור תאריך");S.sims.push({id:uid(),date:d,from:$("#sf").value,to:$("#st").value,cap:Math.max(1,+$("#sc").value||1),regs:[]});toast("תאריך המאמן נפתח");render();break}
  case"simdel":{S.sims=S.sims.filter(x=>x.id!==b.dataset.id);render();break}
  case"simrm":{const x=S.sims.find(s=>s.id===b.dataset.id);x.regs=x.regs.filter(i=>i!==b.dataset.p2);feed(`ליה ביטלה את ${P(b.dataset.p2).name} במאמן ב-${nice(x.date)}`,"שינוי שיבוץ");notify(b.dataset.p2,`ההרשמה שלך למאמן ב-${nice(x.date)} בוטלה.`);$("#sheet").classList.contains("on")?reopen():render();break}
  case"setper":{S.simPeriod={from:$("#pf").value,to:$("#pt").value};toast("התקופה נשמרה");render();break}
  case"simremind":{const per=curPer();const did=new Set(S.sims.filter(x=>x.date>=per.from&&x.date<=per.to).flatMap(x=>x.regs));let n=0;S.people.forEach(q=>{if(!did.has(q.id)){n++;notify(q.id,"תזכורת: עוד לא קבעת יום מאמן לתקופה הנוכחית. בלוח שלך מסומנים התאריכים הפנויים ✈.")}});toast(`נשלחה תזכורת ל-${n} אנשים`);break}
  case"saveadm":{const L=$("#adm-emails").value.split(/[\s,]+/).map(x=>x.trim().toLowerCase()).filter(x=>/@/.test(x));if(!L.includes((U.user.email||"").toLowerCase()))L.push(U.user.email.toLowerCase());S.adminEmails=[...new Set(L)];toast("נשמר");render();break}
  case"savehrs":{Object.keys(S.hours).forEach(h=>{S.hours[h]=[$(`[data-hf=${h}]`).value,$(`[data-ht=${h}]`).value]});toast("השעות נשמרו");render();break}
  case"addcert":{const v=$("#nc").value.trim();if(v&&!S.certs.includes(v))S.certs.push(v);render();break}
  }
});

render();FB.onUser(onUser);
}
