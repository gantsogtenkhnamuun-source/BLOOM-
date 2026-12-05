<!DOCTYPE html>
<html lang="mn">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#f7dce8">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-title" content="BLOOM">
  <title>BLOOM</title>
  <link rel="manifest" href="./manifest.webmanifest">
  <link rel="apple-touch-icon" href="./icon.svg">
  <link rel="stylesheet" href="./style.css">
  <style>
    .alarm-overlay {
      display: none; position: fixed; inset: 0;
      background: rgba(90, 58, 72, 0.55); backdrop-filter: blur(6px);
      z-index: 999; align-items: center; justify-content: center; padding: 20px;
    }
    .alarm-overlay.show { display: flex; }
    .alarm-box {
      background: #FFF8FA; border: 3px solid #D991B1; border-radius: 28px;
      padding: 24px 20px; text-align: center; max-width: 340px; width: 100%;
      box-shadow: 0 10px 30px rgba(217, 145, 177, 0.4);
    }
    .sched-item {
      display: flex; justify-content: space-between; align-items: center;
      padding: 8px 10px; margin-bottom: 6px; background: #fff;
      border: 1.5px solid #F7D6E4; border-radius: 14px; font-size: 13px;
    }
    .sched-time { font-weight: 700; color: #D991B1; margin-right: 8px; }
    .wake-bar {
      display: flex; justify-content: space-between; align-items: center;
      background: #FCE8F0; padding: 8px 12px; border-radius: 14px; margin-bottom: 10px; font-size: 12px;
    }
    .date-nav {
      display: flex; gap: 6px; align-items: center; margin-bottom: 10px;
    }
    .date-nav input { margin-bottom: 0; text-align: center; font-weight: 600; color: #D991B1; }
  </style>
</head>
<body>

  <div id="alarm-modal" class="alarm-overlay">
    <div class="alarm-box">
      <div style="font-size: 14px; color: #D991B1; margin-bottom: 6px;">⋆˚꩜｡ ‎ . ݁⋆ ۶ৎ ݁˖ . ݁</div>
      <div id="alarm-modal-time" style="font-size: 28px; font-weight: 800; color: #D991B1;">06:00</div>
      <p id="alarm-modal-msg" style="font-size: 16px; font-weight: 600; margin: 12px 0 18px; line-height: 1.4;"></p>
      <button onclick="dismissAlarm()" style="width: 100%; padding: 12px; font-size: 15px; background: #D991B1; color: #fff;">Ойлголоо, хийлээ 🎀</button>
    </div>
  </div>

  <header>
    <h1>BLOOM 🌷</h1>
    <p>⋆˚꩜｡ YOUR LIFE, YOUR RULES ‎ . ݁⋆ ۶ৎ ݁˖ . ݁</p>
  </header>

  <section id="home" class="page active">
    <div class="wake-bar">
      <span id="wake-status">🌙 Сэрүүлэг бэлэн</span>
      <div>
        <button onclick="testAlarmSound()" style="padding: 4px 8px; font-size: 11px;">🔔 Дуу</button>
        <button onclick="toggleWakeLock()" id="wake-btn" style="padding: 4px 8px; font-size: 11px;">Дэлгэц асаах</button>
      </div>
    </div>

    <div class="grid-home">
      <div class="card full carousel-box" onclick="nextSlide()">
        <h3>🐱 Daily Mood <span style="font-size:10px;">(Дарж солих 🎀)</span></h3>
        <img id="carousel-img" src="" alt="Mood">
        <p class="quote-text" id="carousel-quote"></p>
      </div>

      <div class="card full">
        <h3>⏰ Өнөөдрийн төлөвлөгөө <span id="home-date-badge" style="font-size:11px;"></span></h3>
        <div id="home-schedule-list"></div>
        <button onclick="switchTab('schedule')" style="width:100%; margin-top:6px;">📅 Өдөр сонгох / Хуваарь бичих</button>
      </div>

      <div class="card">
        <h3>⏱ Stopwatch</h3>
        <div id="sw-display" style="font-size: 20px; font-weight: bold; margin: 6px 0;">00:00</div>
        <button onclick="toggleStopwatch()" id="sw-btn">Start</button>
        <button onclick="resetStopwatch()">Reset</button>
      </div>

      <div class="card">
        <h3>🎀 To-do</h3>
        <div id="mini-todo-list"></div>
        <button onclick="switchTab('tools')" style="margin-top:6px; width:100%;">+ Нэмэх</button>
      </div>

      <div class="card full">
        <h3>👟 Өнөөдрийн алхам <span id="step-count">0 / 8000</span></h3>
        <div style="display:flex; gap:6px; margin-top:6px;">
          <button onclick="toggleStepSensor()" id="step-btn" style="flex:1;">🚶‍♀️ Алхалт хэмжих</button>
          <button onclick="addSteps(500)">+500</button>
          <button onclick="resetSteps()">↺</button>
        </div>
      </div>

      <div class="card">
        <h3>🫧 Zen Breath</h3>
        <p id="breath-text" style="font-size:13px; margin:8px 0;">Тайван амьсгал...</p>
        <button onclick="startBreath()">Эхлэх</button>
      </div>

      <div class="card">
        <h3>⏳ Countdown</h3>
        <div id="countdown-days" style="font-size:20px; font-weight:bold; color:var(--rose);">--</div>
        <p id="countdown-title" style="font-size:11px;">Зорилго тохируулах</p>
      </div>

      <div class="card full">
        <h3>💧 Water Tracker <span id="water-count">0 / 8</span></h3>
        <div style="display:flex; gap:8px; margin-top:6px;">
          <button onclick="addWater(1)" style="flex:1;">+1 аяга 💧</button>
          <button onclick="resetWater()">Тэглэх</button>
        </div>
      </div>
    </div>
  </section>

  <section id="schedule" class="page">
    <div class="card" style="margin-bottom:12px;">
      <h3>📅 Аль өдрийн хуваарь вэ? 🎀</h3>
      <div class="date-nav">
        <button onclick="shiftPlanDate(-1)">◀</button>
        <input type="date" id="plan-date-picker" onchange="onDateChange()">
        <button onclick="shiftPlanDate(1)">▶</button>
      </div>
      <div style="display:flex; gap:6px;">
        <button onclick="setPlanToday()" style="flex:1; font-size:11px;">Өнөөдөр</button>
        <button onclick="setPlanTomorrow()" style="flex:1; font-size:11px;">Маргааш ✨</button>
      </div>
    </div>

    <div class="card" style="margin-bottom:12px;">
      <h3>⏰ Энэ өдөрт сэрүүлэг & ажил нэмэх</h3>
      <input type="time" id="sched-time-input">
      <input type="text" id="sched-text-input" placeholder="Хийх зүйлээ бичнэ үү... 🦋💗">
      <button onclick="addScheduleItem()" style="width:100%; margin-bottom:10px;">1. Хуваарьт нэмэх ⋆˚꩜｡</button>
      <button onclick="syncToIphoneAlarms()" style="width:100%; background:#D991B1; color:#fff; padding:12px;">2. 📲 Сэрүүлэг асаах 🔔</button>
    </div>

    <div class="card">
      <h3>📋 <span id="selected-date-label">Хуваарь</span> <button onclick="clearDaySchedule()" style="font-size:10px; padding:3px 7px;">Цэвэрлэх</button></h3>
      <div id="full-schedule-list" style="margin-top:8px;"></div>
    </div>
  </section>

  <section id="tools" class="page">
    <div class="card" style="margin-bottom:12px;">
      <h3>🎀 Миний To-do жагсаалт</h3>
      <input type="text" id="todo-input" placeholder="Хийх ажлаа бичнэ үү...">
      <button onclick="addTodo()" style="width:100%;">Нэмэх</button>
      <div id="full-todo-list" style="margin-top:10px;"></div>
    </div>

    <div class="card">
      <h3>⏳ Чухал өдөр тохируулах</h3>
      <input type="text" id="exam-name-input" placeholder="IELTS / Exam...">
      <input type="date" id="exam-date-input">
      <button onclick="saveCountdown()" style="width:100%;">Хадгалах</button>
    </div>
  </section>

  <section id="journal" class="page">
    <div class="card" style="margin-bottom:12px;">
      <h3>🎓 University & Personal Goals</h3>
      <p style="font-size:11px; opacity:0.75; margin-bottom:6px;">💡 Зорилго дээрээ удаан дарвал зураг нэмнэ 🎀</p>
      <input type="text" id="goal-input" placeholder="Шинэ зорилго...">
      <input type="file" id="goal-photo-picker" accept="image/*" style="display:none;" onchange="handleGoalPhoto(event)">
      <button onclick="addGoal()" style="width:100%;">Зорилго нэмэх ✨</button>
      <div id="goal-list" style="margin-top:10px;"></div>
    </div>

    <div class="card">
      <h3>🎁 Secret Journal Box</h3>
      <div style="font-size:11px; margin-bottom:6px; color:#D991B1; font-weight:600;">Сэтгэл хөдлөлийн стикер сонгох:</div>
      <div id="sticker-bar" style="display:flex; flex-wrap:wrap; gap:5px; margin-bottom:8px;">
        <button type="button" onclick="pickSticker('💗')" style="padding:4px 8px;">💗</button>
        <button type="button" onclick="pickSticker('🥹')" style="padding:4px 8px;">🥹</button>
        <button type="button" onclick="pickSticker('😭')" style="padding:4px 8px;">😭</button>
        <button type="button" onclick="pickSticker('✨')" style="padding:4px 8px;">✨</button>
        <button type="button" onclick="pickSticker('🦋')" style="padding:4px 8px;">🦋</button>
        <button type="button" onclick="pickSticker('🌸')" style="padding:4px 8px;">🌸</button>
        <button type="button" onclick="pickSticker('🔥')" style="padding:4px 8px;">🔥</button>
        <button type="button" onclick="pickSticker('🎀')" style="padding:4px 8px;">🎀</button>
        <button type="button" onclick="pickSticker('🤍')" style="padding:4px 8px;">🤍</button>
        <button type="button" onclick="pickSticker('😴')" style="padding:4px 8px;">😴</button>
      </div>
      <div style="font-size:12px; margin-bottom:6px;">Сонгосон стикер: <span id="chosen-sticker" style="font-size:18px;">💗</span></div>
      <textarea id="journal-input" rows="4" placeholder="Нууц бодол, мэдрэмжээ бичээрэй... Хайрцагт таглагдаж хадгалагдана 🎁"></textarea>
      <button onclick="saveJournal()" style="width:100%; background:#D991B1; color:#fff;">🎁 Бэлгийн хайрцагт хийж таглах</button>
      <div id="journal-list" style="margin-top:14px;"></div>
    </div>
  </section>

  <section id="profile" class="page">
    <div class="card" style="margin-bottom:12px;">
      <h3>🌷 Carousel зураг & ишлэл</h3>
      <input type="file" id="img-upload" accept="image/*">
      <input type="text" id="quote-input" placeholder="Өөрийн ишлэлээ бичнэ үү...">
      <button onclick="addCarouselItem()" style="width:100%;">Нэмэх</button>
    </div>

    <div class="card">
      <h3>💾 Өгөгдөл нөөцлөх (Backup)</h3>
      <button onclick="exportData()" style="width:100%;">Өгөгдөл татах (JSON)</button>

    </div>
  </section>

  <nav>
    <button class="active" onclick="switchTab('home', this)"><span>🏠</span>Home</button>
    <button onclick="switchTab('schedule', this)"><span>📅</span>Planner</button>
    <button onclick="switchTab('tools', this)"><span>🎀</span>Tools</button>
    <button onclick="switchTab('journal', this)"><span>📖</span>Journal</button>
    <button onclick="switchTab('profile', this)"><span>🌷</span>Profile</button>
  </nav>

  <script src="./app.js"></script>
  <script>
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js");
      });
    }
  </script>
</body>
</html>
