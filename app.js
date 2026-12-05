function switchTab(p,b){document.querySelectorAll('.page').forEach(x=>x.classList.remove('active'));document.getElementById(p).classList.add('active');if(b){document.querySelectorAll('nav button').forEach(x=>x.classList.remove('active'));b.classList.add('active')}}

const defaultSched=[
{time:"06:00",text:"Өглөөний мэнд! Босох цаг боллоо 🌅💗",done:false},
{time:"07:30",text:"Хичээлдээ яваарай! Хоцрохгүй шүү 🎀🦋",done:false},
{time:"13:30",text:"Гэртээ ирлээ! Одоо 30 минут сайхан унт 🌌🤍",done:false},
{time:"14:00",text:"Босоорой! Гэрийн даалгавруудаа хийгээрэй ⋆˚꩜｡",done:false},
{time:"15:15",text:"Математикийн нэмэлтдээ явахдаа бэлдээрэй 💕",done:false},
{time:"15:45",text:"Гэрээсээ гараарай! Амжилт 🌈✨",done:false},
{time:"18:00",text:"19:00 хүртэл workout хийгээрэй! 💓",done:false},
{time:"19:00",text:"Workout дууслаа! Одоо хичээлээ хийгээрэй 🦋",done:false},
{time:"22:00",text:"Self-care цаг! Өөрийгөө халамжил 💋🤍",done:false},
{time:"22:25",text:"Маргаашийн хуваариа бичнэ үү ⋆˚꩜｡ ‎ . ݁⋆ ۶ৎ",done:false},
{time:"23:00",text:"Унтах цаг боллоо! Сайхан амраарай 🌌🥰",done:false}
];

let schedule=JSON.parse(localStorage.getItem('bloom_schedule'))||defaultSched,lastRung="";

function renderSchedule(){
schedule.sort((a,b)=>a.time.localeCompare(b.time));
const h=document.getElementById('home-schedule-list'),f=document.getElementById('full-schedule-list');
h.innerHTML='';f.innerHTML='';
schedule.forEach((x,i)=>{
const row=`<div class="sched-item" style="opacity:${x.done?.5:1}"><div onclick="toggleSched(${i})" style="flex:1"><span class="sched-time">${x.time}</span><span style="text-decoration:${x.done?'line-through':'none'}">${x.text}</span></div><button onclick="delSched(${i})" style="padding:2px 7px">✕</button></div>`;
h.innerHTML+=row;f.innerHTML+=row;
});
}
function addScheduleItem(){
const t=document.getElementById('sched-time-input').value,m=document.getElementById('sched-text-input').value.trim();
if(!t||!m)return;
schedule.push({time:t,text:m,done:false});localStorage.setItem('bloom_schedule',JSON.stringify(schedule));
document.getElementById('sched-text-input').value='';renderSchedule();
}
function toggleSched(i){schedule[i].done=!schedule[i].done;localStorage.setItem('bloom_schedule',JSON.stringify(schedule));renderSchedule()}
function delSched(i){schedule.splice(i,1);localStorage.setItem('bloom_schedule',JSON.stringify(schedule));renderSchedule()}
function resetDefaultSchedule(){schedule=JSON.parse(JSON.stringify(defaultSched));localStorage.setItem('bloom_schedule',JSON.stringify(schedule));renderSchedule()}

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
const d=new Date(),cur=String(d.getHours()).padStart(2,'0')+":"+String(d.getMinutes()).padStart(2,'0');
if(cur!==lastRung){const m=schedule.find(s=>s.time===cur&&!s.done);if(m){lastRung=cur;playCuteChime();showAlarmPopup(m.time,m.text)}}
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

let goals=JSON.parse(localStorage.getItem('bloom_goals'))||[];
function renderGoals(){document.getElementById('goal-list').innerHTML=goals.map((g,i)=>`<div class="todo-item"><span>🎯 ${g}</span><button onclick="delGoal(${i})" style="padding:2px 8px">✕</button></div>`).join('')}
function addGoal(){const x=document.getElementById('goal-input');if(!x.value.trim())return;goals.push(x.value.trim());x.value='';localStorage.setItem('bloom_goals',JSON.stringify(goals));renderGoals()}
function delGoal(i){goals.splice(i,1);localStorage.setItem('bloom_goals',JSON.stringify(goals));renderGoals()}

let journals=JSON.parse(localStorage.getItem('bloom_journals'))||[];
function renderJournals(){document.getElementById('journal-list').innerHTML=journals.map(j=>`<div class="card" style="margin-bottom:8px"><small style="color:var(--rose)">${j.date}</small><p style="font-size:13px;margin-top:4px">${j.text}</p></div>`).join('')}
function saveJournal(){const x=document.getElementById('journal-input');if(!x.value.trim())return;journals.unshift({date:new Date().toLocaleDateString('mn-MN'),text:x.value.trim()});x.value='';localStorage.setItem('bloom_journals',JSON.stringify(journals));renderJournals()}

function exportData(){
const b=new Blob([JSON.stringify({schedule,steps,todos,water,goals,journals,countdown:JSON.parse(localStorage.getItem('bloom_countdown'))},null,2)],{type:"application/json"});
const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download="BLOOM_Backup_"+new Date().toISOString().slice(0,10)+".json";a.click();
}

renderSchedule();renderSteps();renderCarousel();renderTodos();renderWater();renderCountdown();renderGoals();renderJournals();
