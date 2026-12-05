function switchTab(p,b){document.querySelectorAll('.page').forEach(x=>x.classList.remove('active'));document.getElementById(p).classList.add('active');if(b){document.querySelectorAll('nav button').forEach(x=>x.classList.remove('active'));b.classList.add('active')}}

function getLocalDateStr(offset=0){
const d=new Date();d.setDate(d.getDate()+offset);
return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,'0')+"-"+String(d.getDate()).padStart(2,'0');
}

let allPlans=JSON.parse(localStorage.getItem('bloom_daily_plans'))||{};
let selectedDate=getLocalDateStr(0),lastRung="";

function initDates(){
document.getElementById('plan-date-picker').value=selectedDate;
document.getElementById('home-date-badge').innerText=getLocalDateStr(0);
}
function onDateChange(){selectedDate=document.getElementById('plan-date-picker').value;renderSchedule()}
function shiftPlanDate(days){
const d=new Date(selectedDate);d.setDate(d.getDate()+days);
selectedDate=d.toISOString().slice(0,10);
document.getElementById('plan-date-picker').value=selectedDate;renderSchedule();
}
function setPlanToday(){selectedDate=getLocalDateStr(0);initDates();renderSchedule()}
function setPlanTomorrow(){selectedDate=getLocalDateStr(1);document.getElementById('plan-date-picker').value=selectedDate;renderSchedule()}

function renderSchedule(){
const todayStr=getLocalDateStr(0);
const todayList=allPlans[todayStr]||[];
const dayList=allPlans[selectedDate]||[];
todayList.sort((a,b)=>a.time.localeCompare(b.time));
dayList.sort((a,b)=>a.time.localeCompare(b.time));

document.getElementById('selected-date-label').innerText=selectedDate===todayStr?"Өнөөдөр ("+selectedDate+")":selectedDate;

const h=document.getElementById('home-schedule-list'),f=document.getElementById('full-schedule-list');
h.innerHTML=todayList.length?'':'<p style="font-size:12px;opacity:.7;text-align:center;padding:8px">Өнөөдрийн хуваарь хоосон байна 🎀</p>';
todayList.forEach((x,i)=>{
h.innerHTML+=`<div class="sched-item" style="opacity:${x.done?.5:1}"><div onclick="toggleSched('${todayStr}',${i})" style="flex:1"><span class="sched-time">${x.time}</span><span style="text-decoration:${x.done?'line-through':'none'}">${x.text}</span></div></div>`;
});

f.innerHTML=dayList.length?'':'<p style="font-size:12px;opacity:.7;text-align:center;padding:8px">Энэ өдөрт төлөвлөгөө алга, дээрээс нэмээрэй ✨</p>';
dayList.forEach((x,i)=>{
f.innerHTML+=`<div class="sched-item" style="opacity:${x.done?.5:1}"><div onclick="toggleSched('${selectedDate}',${i})" style="flex:1"><span class="sched-time">${x.time}</span><span style="text-decoration:${x.done?'line-through':'none'}">${x.text}</span></div><button onclick="delSched('${selectedDate}',${i})" style="padding:2px 7px">✕</button></div>`;
});
}

function addScheduleItem(){
const t=document.getElementById('sched-time-input').value,m=document.getElementById('sched-text-input').value.trim();
if(!t||!m)return;
if(!allPlans[selectedDate])allPlans[selectedDate]=[];
allPlans[selectedDate].push({time:t,text:m,done:false});
localStorage.setItem('bloom_daily_plans',JSON.stringify(allPlans));
document.getElementById('sched-text-input').value='';renderSchedule();
}
function toggleSched(dt,i){allPlans[dt][i].done=!allPlans[dt][i].done;localStorage.setItem('bloom_daily_plans',JSON.stringify(allPlans));renderSchedule()}
function delSched(dt,i){allPlans[dt].splice(i,1);localStorage.setItem('bloom_daily_plans',JSON.stringify(allPlans));renderSchedule()}
function clearDaySchedule(){allPlans[selectedDate]=[];localStorage.setItem('bloom_daily_plans',JSON.stringify(allPlans));renderSchedule()}

function playCuteChime(){
try{
const c=new(window.AudioContext||window.webkitAudioContext)();
[523.25,659.25,783.99,1046.5].forEach((f,i)=>{
const o=c.createOscillator(),g=c.createGain();o.frequency.value=f;
g.gain.setValueAtTime(.25,c.currentTime+i*.18);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+i*.18+.6);
o.connect(g);g.connect(c.destination);o.start(c.currentTime+i*.18);o.stop(c.currentTime+i*.18+.6);
});
}catch(e){}
}
function testAlarmSound(){playCuteChime();showAlarmPopup("06:00","Сэрүүлгийн дуу амжилттай ажиллаж байна! 💗🎀⋆˚꩜｡")}
function showAlarmPopup(t,m){document.getElementById('alarm-modal-time').innerText=t;document.getElementById('alarm-modal-msg').innerText=m;document.getElementById('alarm-modal').classList.add('show')}
function dismissAlarm(){document.getElementById('alarm-modal').classList.remove('show')}

setInterval(()=>{
const d=new Date(),cur=String(d.getHours()).padStart(2,'0')+":"+String(d.getMinutes()).padStart(2,'0'),todayStr=getLocalDateStr(0);
const key=todayStr+"_"+cur;
if(key!==lastRung){
const list=allPlans[todayStr]||[];
const m=list.find(s=>s.time===cur&&!s.done);
if(m){lastRung=key;playCuteChime();showAlarmPopup(m.time,m.text)}
}
},5000);

let wakeLock=null;
async function toggleWakeLock(){
const b=document.getElementById('wake-btn'),s=document.getElementById('wake-status');
if(!wakeLock&&'wakeLock'in navigator){try{wakeLock=await navigator.wakeLock.request('screen');b.innerText="Унтраах";s.innerText="✨ Дэлгэц асаалттай"}catch(e){}}
else if(wakeLock){wakeLock.release();wakeLock=null;b.innerText="Дэлгэц асаах";s.innerText="🌙 Сэрүүлэг бэлэн"}
}

let steps=parseInt(localStorage.getItem('bloom_steps'))||0,stepOn=false,lastMag=0;
function renderSteps(){document.getElementById('step-count').innerText=steps+" / 8000"}
function addSteps(n){steps+=n;localStorage.setItem('bloom_steps',steps);renderSteps()}
function resetSteps(){steps=0;localStorage.setItem('bloom_steps',steps);renderSteps()}
function handleMotion(e){
const a=e.accelerationIncludingGravity;if(!a)return;
const m=Math.sqrt(a.x*a.x+a.y*a.y+a.z*a.z);
if(Math.abs(m-lastMag)>3.2){steps++;localStorage.setItem('bloom_steps',steps);renderSteps()}
lastMag=m;
}
async function toggleStepSensor(){
const b=document.getElementById('step-btn');
if(!stepOn){
if(typeof DeviceMotionEvent!=='undefined'&&typeof DeviceMotionEvent.requestPermission==='function'){const r=await DeviceMotionEvent.requestPermission();if(r!=='granted')return}
window.addEventListener('devicemotion',handleMotion);stepOn=true;b.innerText="⏸ Хэмжиж байна...";
}else{window.removeEventListener('devicemotion',handleMotion);stepOn=false;b.innerText="🚶‍♀️ Алхалт хэмжих"}
}

const defSlides=[{img:"data:image/svg+xml;utf8,<svg xmlns='http://w3.org' width='400' height='200'><rect width='400' height='200' fill='%23FCE8F0'/><text x='200' y='115' font-size='70' text-anchor='middle'>🐱🌷</text></svg>",quote:"Always Win. Not because every day is perfect, but because you keep growing. ⋆˚꩜｡"}];
let slides=JSON.parse(localStorage.getItem('bloom_slides'))||defSlides,curSlide=0;
function renderCarousel(){const x=slides[curSlide%slides.length];document.getElementById('carousel-img').src=x.img;document.getElementById('carousel-quote').innerText='"'+x.quote+'"'}
function nextSlide(){curSlide++;renderCarousel()}
function addCarouselItem(){
const f=document.getElementById('img-upload'),q=document.getElementById('quote-input').value.trim();
if(!f.files[0]&&!q)return;
if(f.files[0]){const r=new FileReader();r.onload=e=>{slides.push({img:e.target.result,quote:q||"My BLOOM moment 🌷"});localStorage.setItem('bloom_slides',JSON.stringify(slides));document.getElementById('quote-input').value='';renderCarousel()};r.readAsDataURL(f.files[0])}
else{slides.push({img:defSlides[0].img,quote:q});localStorage.setItem('bloom_slides',JSON.stringify(slides));document.getElementById('quote-input').value='';renderCarousel()}
}

let swSec=0,swInt=null;
function toggleStopwatch(){
const b=document.getElementById('sw-btn');
if(swInt){clearInterval(swInt);swInt=null;b.innerText="Start"}
else{b.innerText="Pause";swInt=setInterval(()=>{swSec++;document.getElementById('sw-display').innerText=String(Math.floor(swSec/60)).padStart(2,'0')+":"+String(swSec%60).padStart(2,'0')},1000)}
}
function resetStopwatch(){clearInterval(swInt);swInt=null;swSec=0;document.getElementById('sw-display').innerText="00:00";document.getElementById('sw-btn').innerText="Start"}

let todos=JSON.parse(localStorage.getItem('bloom_todos'))||[];
function renderTodos(){
const fl=document.getElementById('full-todo-list'),ml=document.getElementById('mini-todo-list');fl.innerHTML='';ml.innerHTML='';
todos.forEach((t,i)=>{
fl.innerHTML+=`<div class="todo-item ${t.done?'done':''}"><span onclick="toggleTodo(${i})">🌸 ${t.text}</span><button onclick="deleteTodo(${i})" style="padding:2px 8px">✕</button></div>`;
if(i<2)ml.innerHTML+=`<div style="font-size:12px">${t.done?'✓':'•'} ${t.text}</div>`;
});
}
function addTodo(){const x=document.getElementById('todo-input');if(!x.value.trim())return;todos.push({text:x.value.trim(),done:false});x.value='';localStorage.setItem('bloom_todos',JSON.stringify(todos));renderTodos()}
function toggleTodo(i){todos[i].done=!todos[i].done;localStorage.setItem('bloom_todos',JSON.stringify(todos));renderTodos()}
function deleteTodo(i){todos.splice(i,1);localStorage.setItem('bloom_todos',JSON.stringify(todos));renderTodos()}

let water=parseInt(localStorage.getItem('bloom_water'))||0;
function renderWater(){document.getElementById('water-count').innerText=water+" / 8"}
function addWater(n){water+=n;localStorage.setItem('bloom_water',water);renderWater()}
function resetWater(){water=0;localStorage.setItem('bloom_water',water);renderWater()}

function saveCountdown(){const n=document.getElementById('exam-name-input').value,d=document.getElementById('exam-date-input').value;if(!n||!d)return;localStorage.setItem('bloom_countdown',JSON.stringify({name:n,date:d}));renderCountdown()}
function renderCountdown(){const d=JSON.parse(localStorage.getItem('bloom_countdown'));if(!d)return;const diff=Math.ceil((new Date(d.date)-new Date())/864e5);document.getElementById('countdown-days').innerText=(diff>=0?diff:0)+" өдөр";document.getElementById('countdown-title').innerText=d.name}

function startBreath(){
const e=document.getElementById('breath-text');e.innerText="Амьсгалаа ав (4с)... 🌸";
setTimeout(()=>e.innerText="Түр барь (4с)... ✨",4000);setTimeout(()=>e.innerText="Зөөлөн гарга (4с)... 🍃",8000);setTimeout(()=>e.innerText="Тайван амьсгал...",12000);
}

let goals=JSON.parse(localStorage.getItem('bloom_goals'))||[],activeGoalIdx=null,pressTimer=null;
function renderGoals(){
  document.getElementById('goal-list').innerHTML=goals.map((g,i)=>{
    const item=typeof g==='string'?{text:g,img:''}:g;
    return `<div class="card" style="margin-bottom:8px;padding:10px;user-select:none;" ontouchstart="startGoalPress(${i})" ontouchend="cancelGoalPress()" onmousedown="startGoalPress(${i})" onmouseup="cancelGoalPress()">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-weight:600;font-size:13px;">🎯 ${item.text}</span>
        <div>
          <button onclick="openGoalPhoto(${i})" style="padding:3px 7px;font-size:11px;margin-right:4px;">📸</button>
          <button onclick="delGoal(${i})" style="padding:3px 7px;font-size:11px;">✕</button>
        </div>
      </div>
      ${item.img?`<img src="${item.img}" style="width:100%;max-height:170px;object-fit:cover;border-radius:12px;margin-top:8px;border:1.5px solid #F7D6E4;">`:''}
    </div>`;
  }).join('');
}
function startGoalPress(i){pressTimer=setTimeout(()=>openGoalPhoto(i),550)}
function cancelGoalPress(){if(pressTimer)clearTimeout(pressTimer)}
function openGoalPhoto(i){activeGoalIdx=i;document.getElementById('goal-photo-picker').click()}
function handleGoalPhoto(e){
  const f=e.target.files[0];if(!f||activeGoalIdx===null)return;
  const r=new FileReader();
  r.onload=ev=>{
    const cur=typeof goals[activeGoalIdx]==='string'?{text:goals[activeGoalIdx],img:''}:goals[activeGoalIdx];
    cur.img=ev.target.result;goals[activeGoalIdx]=cur;
    localStorage.setItem('bloom_goals',JSON.stringify(goals));renderGoals();
  };
  r.readAsDataURL(f);e.target.value='';
}
function addGoal(){
  const x=document.getElementById('goal-input');if(!x.value.trim())return;
  goals.push({text:x.value.trim(),img:''});x.value='';
  localStorage.setItem('bloom_goals',JSON.stringify(goals));renderGoals();
}
function delGoal(i){goals.splice(i,1);localStorage.setItem('bloom_goals',JSON.stringify(goals));renderGoals()}

let journals=JSON.parse(localStorage.getItem('bloom_journals'))||[],currentSticker='💗',openBoxes={};
function pickSticker(s){currentSticker=s;document.getElementById('chosen-sticker').innerText=s}
function toggleGiftBox(i){openBoxes[i]=!openBoxes[i];renderJournals()}
function delJournal(i,e){e.stopPropagation();journals.splice(i,1);localStorage.setItem('bloom_journals',JSON.stringify(journals));renderJournals()}
function renderJournals(){
  document.getElementById('journal-list').innerHTML=journals.map((j,i)=>{
    const isOpen=!!openBoxes[i],stk=j.sticker||'💗';
    return `<div onclick="toggleGiftBox(${i})" class="card" style="margin-bottom:8px;cursor:pointer;background:${isOpen?'#FFF8FA':'#FCE8F0'};border:2px solid #D991B1;transition:0.2s;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-weight:700;color:#D991B1;font-size:13px;">${isOpen?'🎀 Нээлттэй хайрцаг':'🎁 Нууц хайрцаг'} • ${j.date}</span>
        <div>
          <span style="font-size:18px;margin-right:6px;">${stk}</span>
          <button onclick="delJournal(${i},event)" style="padding:2px 7px;font-size:10px;">✕</button>
        </div>
      </div>
      ${isOpen?`<p style="font-size:13px;margin-top:8px;padding-top:8px;border-top:1px dashed #F7D6E4;white-space:pre-wrap;">${j.text}</p>`:`<p style="font-size:11px;opacity:0.75;margin-top:4px;">Дарж бэлгийн хайрцгийг нээнэ үү ⋆˚꩜｡</p>`}
    </div>`;
  }).join('');
}
function saveJournal(){
  const x=document.getElementById('journal-input');if(!x.value.trim())return;
  journals.unshift({date:new Date().toLocaleString('mn-MN',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}),text:x.value.trim(),sticker:currentSticker});
  x.value='';localStorage.setItem('bloom_journals',JSON.stringify(journals));renderJournals();
}

let journals=JSON.parse(localStorage.getItem('bloom_journals'))||[];
function renderJournals(){document.getElementById('journal-list').innerHTML=journals.map(j=>`<div class="card" style="margin-bottom:8px"><small style="color:var(--rose)">${j.date}</small><p style="font-size:13px;margin-top:4px">${j.text}</p></div>`).join('')}
function saveJournal(){const x=document.getElementById('journal-input');if(!x.value.trim())return;journals.unshift({date:new Date().toLocaleDateString('mn-MN'),text:x.value.trim()});x.value='';localStorage.setItem('bloom_journals',JSON.stringify(journals));renderJournals()}

function exportData(){
const b=new Blob([JSON.stringify({allPlans,steps,todos,water,goals,journals,countdown:JSON.parse(localStorage.getItem('bloom_countdown'))},null,2)],{type:"application/json"});
const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download="BLOOM_Backup_"+getLocalDateStr(0)+".json";a.click();
}

initDates();renderSchedule();renderSteps();renderCarousel();renderTodos();renderWater();renderCountdown();renderGoals();renderJournals();

function syncToIphoneAlarms(){
  const list=allPlans[selectedDate]||[];
  if(!list.length)return alert("Энэ өдөрт хуваарь алга байна! 🎀");
  const lines=list.map(x=>x.time+"|"+x.text).join("\n");
  navigator.clipboard.writeText(lines).then(()=>{
    window.location.href="shortcuts://run-shortcut?name=BLOOM_Alarms";
  }).catch(()=>{
    alert("Хуваарь бэлэн боллоо! Shortcuts руу орж BLOOM_Alarms ажиллуулна уу 🌷");
  });
}

function syncToIphoneAlarms(){
  const list=allPlans[selectedDate]||[];
  if(!list.length)return alert("Эхлээд хуваарьт нэмнэ үү! 🎀");
  const lines=list.map(x=>x.time+"|"+x.text).join("\n");
  const ta=document.createElement("textarea");ta.value=lines;document.body.appendChild(ta);ta.select();document.execCommand("copy");document.body.removeChild(ta);
  window.location.href="shortcuts://run-shortcut?name=Bloom";
}
