// 蛋仔派對・太空生字冒險主程式

(function () {
  const STORAGE_STUDENTS = "eggy_quiz_students_v2";
  const STORAGE_RESULTS = "eggy_quiz_results_v1";
  const STORAGE_PROGRESS = "eggy_quiz_progress_v1";
  const STORAGE_VOICE = "eggy_quiz_voice_v1";
  const STORAGE_TASKS = "eggy_quiz_tasks_v1";
  const STORAGE_SETTINGS = "eggy_quiz_settings_v1";
  const PUBLIC_PAGES_URL = "https://liniris1023.github.io/eggy-hanzi-quiz/";

  const GAME_SCENES = [
    { id: "space", icon: "🚀", name: "太空星際賽道", desc: "蛋仔太空冒險" },
    { id: "candy", icon: "🍭", name: "糖果夢幻樂園", desc: "甜甜粉彩世界" },
    { id: "forest", icon: "🌲", name: "魔法森林冒險", desc: "翠綠精靈森林" },
    { id: "ocean", icon: "🌊", name: "深海珊瑚秘境", desc: "蔚藍海底派對" }
  ];

  const DIFFICULTY_LEVELS = [
    { id: "assist", label: "🌱 輔助模式（自動描紅輔助）" },
    { id: "normal", label: "⭐ 一般模式（標準書寫）" },
    { id: "challenge", label: "🔥 挑戰模式（盲寫進階）" }
  ];

  const DEFAULT_TEACHER_SETTINGS = {
    freeExplorePolicy: "always", // always | after_tasks
    allowedFreeModes: ["listen", "parts", "puzzle", "pk"],
    allowedFreeGroups: ["nanyi5a", "nanyi5b", "kang4a", "kang4b", "basic"],
    taskTemplates: [],
    lastTaskConfig: null,
    studentPresets: {},
    cloudSyncUrl: ""
  };
  const IS_LOCAL_SERVER = /^(localhost|127\.0\.0\.1|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(
    window.location.hostname
  );

  // 合併南一五上／五下、康軒四上／四下與基礎字庫
  if (Array.isArray(window.HANZI_LESSONS)) {
    window.HANZI_LESSONS.forEach((l) => {
      if (!l.group) l.group = l.id.startsWith("basic") ? "basic" : "nanyi5a";
    });
    if (Array.isArray(window.HANZI_LESSONS_EXTRA)) {
      window.HANZI_LESSONS = window.HANZI_LESSONS.concat(window.HANZI_LESSONS_EXTRA);
    }
  }

  const BOOK_GROUPS = [
    { id: "nanyi5a", label: "📘 南一五上" },
    { id: "nanyi5b", label: "📘 南一五下" },
    { id: "kang4a", label: "📗 康軒四上" },
    { id: "kang4b", label: "📙 康軒四下" },
    { id: "basic", label: "🌟 基礎字" }
  ];

  const PARTY_BLIND_BOX_ITEMS = [
    "🚀 太空火箭背包",
    "👑 蛋仔派對皇冠",
    "🕶️ 星際酷炫墨鏡",
    "🌟 流星閃耀披風",
    "🦄 夢幻獨角獸角",
    "🛸 迷你飛碟座駕",
    "🎧 太空電音耳機",
    "🏆 黃金蛋仔獎盃"
  ];

  const state = {
    view: "login", // login | avatar | setup | quiz | summary | worksheet | practice | error_practice | teacher
    students: [],
    results: [],
    gradeFilter: null, // null (選年級) | "5" | "4"
    currentStudent: null,
    studentProgress: {
      unfinishedQuiz: null,
      masteredByLesson: {},
      badges: [],
      outfit: { hat: "", face: "", aura: "" },
      unlockedItems: ["hat_crown", "face_blush"],
      exp: 0,
      completedTasks: {},
      taskProgress: {}
    },
    eggyAnim: "",
    eggySpeech: "哈囉！點我或按動作按鈕跟我一起玩吧！",
    roomTab: "wardrobe", // wardrobe | shop
    voiceType: localStorage.getItem(STORAGE_VOICE) || "hsiaochen", // hsiaochen | google
    qrModal: null, // { url, loading }
    selectedGradeMenu: "g5", // g5 | g4 | basic
    selectedBookGroup: "nanyi5a",
    selectedLessonId: "L9",
    selectedCharsByLesson: {}, // lessonId -> string[]
    selectedMode: "listen", // listen | parts | puzzle
    selectedScene: "space",
    questionCount: "all",
    quiz: null, // active quiz session
    hwPad: null,
    currentAudio: null,
    teacherUnlocked: false,
    teacherSelectedStudentId: null,
    worksheetStudentId: null,
    worksheetTitle: "",
    wsCharTraceCount: 2,
    wsCharBlankCount: 6,
    wsWordTraceCount: 2,
    wsWordBlankCount: 1,
    wsBoxSize: 58,
    practiceBookGroup: "nanyi5a",
    practiceLessonId: "L9",
    practiceCharIdx: 0,
    practiceMode: "stroke", // stroke | freehand
    practiceTrace: true,
    practiceFeedback: null,
    hanziWriter: null,
    errorPracticeIdx: 0,
    errorFixedChars: {},
    correctionModal: null,
    modalHwPad: null,
    gachaReward: null,
    quizSeconds: 0,
    quizTimerId: null,
    assignedTasks: [],
    teacherTab: "assign", // assign | quickstart | tracking | config
    trackingTab: "tasks", // tasks | free
    teacherSettings: JSON.parse(JSON.stringify(DEFAULT_TEACHER_SETTINGS)),
    teacherTaskDraft: {
      targetMode: "all5", // all5 | all4 | all | multi
      targetStudentIds: [],
      stages: ["listen"],
      mode: "listen",
      group: "basic",
      lessonIds: ["basic_01"],
      customChars: "",
      questionsPerStage: "all",
      charOrder: "random",
      scene: "space",
      difficulty: "normal",
      allowHints: true,
      correctionCount: 2,
      evalType: "practice",
      startDate: "",
      dueDate: "",
      templateName: ""
    },
    quickStartDraft: {
      studentId: "",
      group: "nanyi5a",
      lessonIds: ["L9"],
      customChars: "",
      mode: "listen",
      scene: "space",
      difficulty: "normal",
      questionsPerStage: "all",
      allowHints: true,
      correctionCount: 2
    }
  };

  // 建立遊樂園雲朵背景
  function initSpaceBackground() {
    const bg = document.getElementById("space-bg");
    if (!bg) return;
    let html = "";
    for (let i = 0; i < 8; i++) {
      const top = 6 + i * 11;
      const left = (i * 19) % 85;
      const w = 110 + (i % 3) * 55;
      const h = 42 + (i % 2) * 18;
      const delay = (i * 1.3).toFixed(1);
      html += `<div class="cloud-puff" style="left:${left}%;top:${top}%;width:${w}px;height:${h}px;animation-delay:-${delay}s"></div>`;
    }
    bg.innerHTML = html;
  }

  function launchConfetti() {
    const colors = ["#FFD43B", "#FF6B9D", "#339AF0", "#51CF66", "#CC5DE8", "#FF922B"];
    for (let i = 0; i < 36; i++) {
      const el = document.createElement("div");
      el.className = "confetti-piece";
      el.style.left = Math.random() * 100 + "vw";
      el.style.background = colors[i % colors.length];
      el.style.animationDelay = (Math.random() * 0.6).toFixed(2) + "s";
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 3200);
    }
  }

  function formatTimer(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  function spawnCoinBurst(coinsGained, combo) {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.55;
    for (let i = 0; i < 10; i++) {
      const c = document.createElement("div");
      c.className = "flying-coin";
      c.textContent = "🪙";
      c.style.left = (cx + (Math.random() - 0.5) * 140) + "px";
      c.style.top = (cy + (Math.random() - 0.5) * 40) + "px";
      c.style.setProperty("--tx", `${Math.round((Math.random() - 0.5) * 180)}px`);
      c.style.animationDelay = (i * 0.04).toFixed(2) + "s";
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 1100);
    }
    const toast = document.createElement("div");
    toast.className = "reward-toast";
    toast.textContent = combo >= 2 ? `🔥 連勝×${combo}！+${coinsGained} 🪙` : `✨ 答對了！+${coinsGained} 🪙`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 1250);

    triggerEggyCelebrate();
  }

  function triggerEggyCelebrate(customMessage) {
    const avatarId = state.currentStudent?.avatar || "char_01";
    const outfit = state.studentProgress?.outfit;
    let stage = document.getElementById("eggy-reward-stage");
    if (stage) stage.remove();
    stage = document.createElement("div");
    stage.id = "eggy-reward-stage";
    stage.className = "reward-stage";
    const msgs = [
      "太棒了！完全正確！",
      "好厲害！蛋仔為你歡呼！",
      "生字小達人就是你！",
      "答對囉！繼續保持！",
      "超強的！給你一個讚！"
    ];
    const msg = customMessage || msgs[Math.floor(Math.random() * msgs.length)];
    stage.innerHTML = `
      <div class="praise-banner">${msg}</div>
      <div class="reward-eggy-hero">${window.getAvatarSvg(avatarId, outfit)}</div>
    `;
    document.body.appendChild(stage);

    const sparkleColors = ["#ffd166", "#ff9f1c", "#2ec4b6", "#ff758f"];
    for (let i = 0; i < 16; i++) {
      const sp = document.createElement("div");
      sp.className = "sparkle";
      const angle = (Math.PI * 2 * i) / 16;
      const dist = 120 + Math.random() * 100;
      sp.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
      sp.style.setProperty("--ty", `${Math.sin(angle) * dist}px`);
      sp.style.backgroundColor = sparkleColors[i % sparkleColors.length];
      stage.appendChild(sp);
      setTimeout(() => sp.remove(), 1200);
    }

    void stage.offsetWidth;
    stage.classList.add("active");
    setTimeout(() => {
      stage.classList.remove("active");
      setTimeout(() => stage.remove(), 350);
    }, 2200);
  }

  // 載入與儲存資料
  async function loadInitialData() {
    let localStudents = null;
    try {
      localStudents = JSON.parse(localStorage.getItem(STORAGE_STUDENTS) || "null");
    } catch (_) {}
    state.students = localStudents || JSON.parse(JSON.stringify(window.DEFAULT_STUDENTS));
    // 自動補入預設名冊新增的帳號（如測試者）
    for (const defStu of window.DEFAULT_STUDENTS) {
      if (!state.students.some((s) => s.id === defStu.id)) {
        state.students.push(JSON.parse(JSON.stringify(defStu)));
      }
    }

    if (IS_LOCAL_SERVER) {
      try {
        const resp = await fetch("/api/students");
        if (resp.ok) {
          const data = await resp.json();
          if (data.ok && Array.isArray(data.students) && data.students.length > 0) {
            state.students = data.students;
          }
        }
      } catch (_) {}
    }

    let localResults = [];
    try {
      localResults = JSON.parse(localStorage.getItem(STORAGE_RESULTS) || "[]");
    } catch (_) {}
    state.results = localResults;

    if (IS_LOCAL_SERVER) {
      try {
        const resp = await fetch("/api/results");
        if (resp.ok) {
          const data = await resp.json();
          if (data.ok && Array.isArray(data.results)) {
            state.results = data.results;
          }
        }
      } catch (_) {}
    }

    try {
      state.assignedTasks = JSON.parse(localStorage.getItem(STORAGE_TASKS) || "[]");
    } catch (_) {
      state.assignedTasks = [];
    }

    try {
      const savedSettings = JSON.parse(localStorage.getItem(STORAGE_SETTINGS) || "null");
      if (savedSettings && typeof savedSettings === "object") {
        state.teacherSettings = Object.assign({}, DEFAULT_TEACHER_SETTINGS, savedSettings);
      }
    } catch (_) {}

    if (IS_LOCAL_SERVER) {
      try {
        const resp = await fetch("/api/tasks");
        if (resp.ok) {
          const data = await resp.json();
          if (data.ok && Array.isArray(data.tasks)) {
            state.assignedTasks = data.tasks;
            localStorage.setItem(STORAGE_TASKS, JSON.stringify(state.assignedTasks));
          }
        }
      } catch (_) {}
      try {
        const resp = await fetch("/api/settings");
        if (resp.ok) {
          const data = await resp.json();
          if (data.ok && data.settings && typeof data.settings === "object") {
            state.teacherSettings = Object.assign({}, DEFAULT_TEACHER_SETTINGS, data.settings);
            localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(state.teacherSettings));
          }
        }
      } catch (_) {}
    }

    // 支援跨裝置雲端同步端點 (Firebase / JSON REST)
    if (state.teacherSettings.cloudSyncUrl) {
      await pullCloudSync();
    }

    // 支援老師分享的跨平板任務連結 ?task=... 或 ?sync=...
    try {
      const qs = new URLSearchParams(window.location.search);
      const tParam = qs.get("task");
      if (tParam) {
        const parsed = JSON.parse(decodeURIComponent(escape(atob(tParam))));
        if (parsed && parsed.id && !state.assignedTasks.some((t) => t.id === parsed.id)) {
          state.assignedTasks.unshift(parsed);
          localStorage.setItem(STORAGE_TASKS, JSON.stringify(state.assignedTasks));
        }
      }
      const syncParam = qs.get("sync");
      if (syncParam) {
        const payload = JSON.parse(decodeURIComponent(escape(atob(syncParam))));
        if (Array.isArray(payload.tasks)) {
          state.assignedTasks = payload.tasks;
          localStorage.setItem(STORAGE_TASKS, JSON.stringify(state.assignedTasks));
        }
        if (payload.teacherSettings && typeof payload.teacherSettings === "object") {
          state.teacherSettings = Object.assign({}, DEFAULT_TEACHER_SETTINGS, payload.teacherSettings);
          localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(state.teacherSettings));
        }
      }
    } catch (_) {}

    if (!state.quickStartDraft.studentId && state.students.length > 0) {
      state.quickStartDraft.studentId = state.students[0].id;
    }

    render();
  }

  async function pullCloudSync() {
    const url = (state.teacherSettings.cloudSyncUrl || "").trim();
    if (!url) return false;
    try {
      const resp = await fetch(url);
      if (!resp.ok) return false;
      const data = await resp.json();
      if (!data || typeof data !== "object") return false;
      if (Array.isArray(data.tasks)) {
        state.assignedTasks = data.tasks;
        localStorage.setItem(STORAGE_TASKS, JSON.stringify(state.assignedTasks));
      }
      if (data.settings && typeof data.settings === "object") {
        state.teacherSettings = Object.assign({}, DEFAULT_TEACHER_SETTINGS, data.settings, { cloudSyncUrl: url });
        localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(state.teacherSettings));
      }
      if (Array.isArray(data.results)) {
        const merged = new Map();
        for (const r of state.results) merged.set(r.sessionId, r);
        for (const r of data.results) merged.set(r.sessionId, r);
        state.results = Array.from(merged.values());
        localStorage.setItem(STORAGE_RESULTS, JSON.stringify(state.results));
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  async function pushCloudSync() {
    const url = (state.teacherSettings.cloudSyncUrl || "").trim();
    if (!url) return false;
    try {
      const resp = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: state.assignedTasks,
          settings: state.teacherSettings,
          results: state.results.slice(-150),
          updatedAt: new Date().toISOString()
        })
      });
      return resp.ok;
    } catch (_) {
      return false;
    }
  }

  async function saveTasks() {
    localStorage.setItem(STORAGE_TASKS, JSON.stringify(state.assignedTasks));
    if (IS_LOCAL_SERVER) {
      try {
        await fetch("/api/tasks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tasks: state.assignedTasks })
        });
      } catch (_) {}
    }
    pushCloudSync();
  }

  async function saveSettings() {
    localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(state.teacherSettings));
    if (IS_LOCAL_SERVER) {
      try {
        await fetch("/api/settings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ settings: state.teacherSettings })
        });
      } catch (_) {}
    }
    pushCloudSync();
  }

  function getTasksForStudent(stu) {
    if (!stu) return [];
    const todayStr = new Date().toISOString().slice(0, 10);
    return (state.assignedTasks || []).filter((t) => {
      if (t.startDate && todayStr < t.startDate) return false;
      if (Array.isArray(t.targetStudentIds) && t.targetStudentIds.length > 0) {
        return t.targetStudentIds.includes(stu.id);
      }
      return (
        t.target === "all" ||
        (t.target === "all5" && stu.grade === 5) ||
        (t.target === "all4" && stu.grade === 4) ||
        t.target === stu.id
      );
    });
  }

  function isTaskCompletedForStudent(task, stuId) {
    if (state.currentStudent && state.currentStudent.id === stuId && state.studentProgress?.completedTasks?.[task.id]) {
      return true;
    }
    const stages = Array.isArray(task.stages) && task.stages.length ? task.stages : [task.mode || "listen"];
    const stuSessions = state.results.filter((r) => r.studentId === stuId && r.taskId === task.id && r.answered >= r.total);
    return stuSessions.length >= stages.length;
  }

  function encodeTaskUrl(task) {
    const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(task))));
    return `${PUBLIC_PAGES_URL}?task=${encodeURIComponent(b64)}`;
  }

  function encodeSyncUrl() {
    const payload = { tasks: state.assignedTasks, teacherSettings: state.teacherSettings };
    const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    return `${PUBLIC_PAGES_URL}?sync=${encodeURIComponent(b64)}`;
  }

  function findCharItem(ch) {
    for (const l of window.HANZI_LESSONS || []) {
      const found = l.items.find((it) => it.c === ch);
      if (found) return found;
    }
    return { c: ch, z: "", w: ch, parts: [ch], struct: "single" };
  }

  function buildItemsForConfig({ lessonIds = [], customChars = "", charOrder = "random", questionsPerStage = "all", studentId = null }) {
    const lessons = (window.HANZI_LESSONS || []).filter((l) => lessonIds.includes(l.id));
    const map = new Map();
    for (const l of lessons) {
      for (const it of l.items) {
        if (!map.has(it.c)) map.set(it.c, it);
      }
    }
    const cleanedCustom = (customChars || "").replace(/[^\u4e00-\u9fff]/g, "");
    for (const ch of cleanedCustom) {
      if (!map.has(ch)) map.set(ch, findCharItem(ch));
    }
    let items = Array.from(map.values());
    if (charOrder === "random") {
      items = shuffle(items);
    } else if (charOrder === "error_first" && studentId) {
      const errSet = new Set(getStudentErrors(studentId).map((e) => e.c));
      const errs = items.filter((it) => errSet.has(it.c));
      const others = items.filter((it) => !errSet.has(it.c));
      items = errs.concat(others);
    }
    if (questionsPerStage !== "all" && Number(questionsPerStage) > 0) {
      items = items.slice(0, Math.min(Number(questionsPerStage), items.length));
    }
    return items;
  }

  function startAssignedTask(task, stageIndex = 0) {
    window.EggyAudio.click();
    const stages = Array.isArray(task.stages) && task.stages.length > 0 ? task.stages : [task.mode || "listen"];
    const activeMode = stages[stageIndex] || stages[0];
    const items = buildItemsForConfig({
      lessonIds: task.lessonIds || [],
      customChars: task.customChars || "",
      charOrder: task.charOrder || "random",
      questionsPerStage: task.questionsPerStage || "all",
      studentId: state.currentStudent.id
    });
    if (items.length === 0) {
      alert("此任務沒有可測驗的生字，請通知老師檢查題庫設定！");
      return;
    }
    const sessionId = `ses_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    state.quiz = {
      sessionId,
      source: "task",
      taskId: task.id,
      taskTitle: task.title,
      taskStages: stages,
      stageIndex,
      studentId: state.currentStudent.id,
      studentName: state.currentStudent.name,
      studentCls: state.currentStudent.cls,
      avatar: state.currentStudent.avatar,
      lessonId: (task.lessonIds && task.lessonIds[0]) || "custom",
      lessonTitle: `老師任務：${task.title}（第 ${stageIndex + 1}/${stages.length} 關）`,
      mode: activeMode,
      scene: task.scene || "space",
      difficulty: task.difficulty || "normal",
      allowHints: task.allowHints !== false,
      correctionCount: typeof task.correctionCount === "number" ? task.correctionCount : 2,
      evalType: task.evalType || "practice",
      hintsUsed: 0,
      items,
      index: 0,
      firstTryCorrect: 0,
      combo: 0,
      starsEarned: 0,
      coinsEarned: 0,
      errors: [],
      details: [],
      currentWrongRecorded: false,
      attemptCount: 0,
      feedback: null,
      completedCurrent: false,
      puzzleSlots: [],
      puzzleTiles: [],
      scatterPositions: null,
      powerups: { hint: task.allowHints === false ? 0 : 2, doubleStar: 1, shield: 1 },
      doubleActive: false,
      shieldActive: false,
      rival1Pos: 0,
      rival2Pos: 0,
      isPkMode: activeMode === "pk",
      pkSubMode: "listen",
      playerScore: 0,
      cpuScore: 0,
      cpuTick: 0
    };
    state.studentProgress.taskProgress = state.studentProgress.taskProgress || {};
    state.studentProgress.taskProgress[task.id] = {
      status: "in_progress",
      answered: 0,
      total: items.length,
      stageIndex,
      updatedAt: new Date().toISOString()
    };
    prepareCurrentQuestion();
    saveUnfinishedQuizProgress();
    state.quizSeconds = 0;
    startQuizTimer();
    state.view = "quiz";
    render();
    if (stageIndex === 0) {
      speakText(`歡迎挑戰老師的任務：${task.title}，總共${stages.length}個關卡，請專心書寫，加油！`);
    }
  }

  async function startQuickQuiz(cfg) {
    const stu = state.students.find((s) => s.id === cfg.studentId);
    if (!stu) {
      alert("請先選擇一位學生！");
      return;
    }
    const items = buildItemsForConfig({
      lessonIds: cfg.lessonIds || [],
      customChars: cfg.customChars || "",
      charOrder: "random",
      questionsPerStage: cfg.questionsPerStage || "all",
      studentId: stu.id
    });
    if (items.length === 0) {
      alert("請至少勾選 1 組課別或輸入自訂生字！");
      return;
    }
    state.currentStudent = stu;
    await loadStudentProgress(stu.id);
    const sessionId = `ses_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    state.quiz = {
      sessionId,
      source: "quickstart",
      taskId: null,
      taskStages: [cfg.mode || "listen"],
      stageIndex: 0,
      studentId: stu.id,
      studentName: stu.name,
      studentCls: stu.cls,
      avatar: stu.avatar,
      lessonId: (cfg.lessonIds && cfg.lessonIds[0]) || "custom",
      lessonTitle: `快速開始・${(cfg.lessonIds || []).join("+") || "自訂生字"}`,
      mode: cfg.mode || "listen",
      scene: cfg.scene || "space",
      difficulty: cfg.difficulty || "normal",
      allowHints: cfg.allowHints !== false,
      correctionCount: typeof cfg.correctionCount === "number" ? cfg.correctionCount : 2,
      evalType: "practice",
      hintsUsed: 0,
      items,
      index: 0,
      firstTryCorrect: 0,
      combo: 0,
      starsEarned: 0,
      coinsEarned: 0,
      errors: [],
      details: [],
      currentWrongRecorded: false,
      attemptCount: 0,
      feedback: null,
      completedCurrent: false,
      puzzleSlots: [],
      puzzleTiles: [],
      scatterPositions: null,
      powerups: { hint: cfg.allowHints === false ? 0 : 2, doubleStar: 1, shield: 1 },
      doubleActive: false,
      shieldActive: false,
      rival1Pos: 0,
      rival2Pos: 0,
      isPkMode: cfg.mode === "pk",
      pkSubMode: "listen",
      playerScore: 0,
      cpuScore: 0,
      cpuTick: 0
    };
    prepareCurrentQuestion();
    saveUnfinishedQuizProgress();
    state.quizSeconds = 0;
    startQuizTimer();
    state.view = "quiz";
    render();
  }

  async function saveStudents() {
    localStorage.setItem(STORAGE_STUDENTS, JSON.stringify(state.students));
    if (!IS_LOCAL_SERVER) return;
    try {
      await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ students: state.students })
      });
    } catch (_) {}
  }

  async function saveSessionRecord(record) {
    const idx = state.results.findIndex((r) => r.sessionId === record.sessionId);
    if (idx >= 0) state.results[idx] = record;
    else state.results.push(record);
    localStorage.setItem(STORAGE_RESULTS, JSON.stringify(state.results));
    if (IS_LOCAL_SERVER) {
      try {
        await fetch("/api/results", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ record })
        });
      } catch (_) {}
    }
    pushCloudSync();
  }

  async function loadStudentProgress(studentId) {
    let prog = {
      unfinishedQuiz: null,
      masteredByLesson: {},
      badges: [],
      outfit: { hat: "", face: "", aura: "" },
      unlockedItems: ["hat_crown", "face_blush"]
    };
    try {
      const localAll = JSON.parse(localStorage.getItem(STORAGE_PROGRESS) || "{}");
      if (localAll[studentId]) prog = { ...prog, ...localAll[studentId] };
    } catch (_) {}
    if (IS_LOCAL_SERVER) {
      try {
        const resp = await fetch(`/api/progress?studentId=${encodeURIComponent(studentId)}`);
        if (resp.ok) {
          const data = await resp.json();
          if (data.ok && data.progress && Object.keys(data.progress).length > 0) {
            prog = { ...prog, ...data.progress };
          }
        }
      } catch (_) {}
    }
    state.studentProgress = prog;
  }

  async function saveStudentProgress() {
    if (!state.currentStudent) return;
    const sid = state.currentStudent.id;
    try {
      const localAll = JSON.parse(localStorage.getItem(STORAGE_PROGRESS) || "{}");
      localAll[sid] = state.studentProgress;
      localStorage.setItem(STORAGE_PROGRESS, JSON.stringify(localAll));
    } catch (_) {}
    if (!IS_LOCAL_SERVER) return;
    try {
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: sid, progress: state.studentProgress })
      });
    } catch (_) {}
  }

  function speakViaBrowser(text) {
    if (!window.speechSynthesis) return;
    const voices = window.speechSynthesis.getVoices();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "zh-TW";
    u.rate = 0.9;
    let picked = null;
    if (state.voiceType === "meijia") {
      picked = voices.find((v) => /mei[- ]?jia|美佳|yating|hanhan/i.test(v.name));
    } else if (state.voiceType === "yunjhe") {
      picked = voices.find((v) => /yunjhe|zhiwei|雲哲/i.test(v.name));
    } else if (state.voiceType === "google") {
      picked = voices.find((v) => /google.*國語|google.*zh-tw/i.test(v.name));
    } else if (state.voiceType === "hsiaoyu") {
      picked = voices.find((v) => /hsiaoyu|曉雨/i.test(v.name));
    } else {
      picked = voices.find((v) => /hsiaochen|曉臻/i.test(v.name));
    }
    if (!picked) {
      picked = voices.find((v) => /zh[-_]TW/i.test(v.lang));
    }
    if (picked) u.voice = picked;
    window.Game3DAudio?.setDuck(true);
    u.onend = () => window.Game3DAudio?.setDuck(false);
    u.onerror = () => window.Game3DAudio?.setDuck(false);
    window.speechSynthesis.speak(u);
  }

  // 語音播放：本機伺服器優先使用 Edge-TTS / Google TTS；公開網頁版自動使用瀏覽器台灣國語語音
  function speakText(text) {
    if (!text) return;
    if (state.currentAudio) {
      state.currentAudio.pause();
      state.currentAudio = null;
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    if (!IS_LOCAL_SERVER || state.voiceType === "meijia") {
      if (state.voiceType === "meijia" || !IS_LOCAL_SERVER) {
        if (window.speechSynthesis && window.speechSynthesis.getVoices().length > 0) {
          speakViaBrowser(text);
          if (!IS_LOCAL_SERVER) return;
        }
      }
      if (!IS_LOCAL_SERVER) {
        speakViaBrowser(text);
        return;
      }
    }

    const apiVoice = state.voiceType === "meijia" ? "hsiaoyu" : state.voiceType;
    const url = `/api/tts?voice=${encodeURIComponent(apiVoice)}&text=${encodeURIComponent(text)}&rate=-8%`;
    const audio = new Audio(url);
    state.currentAudio = audio;
    window.Game3DAudio?.setDuck(true);
    audio.onended = () => window.Game3DAudio?.setDuck(false);
    audio.onerror = () => window.Game3DAudio?.setDuck(false);
    audio.play().catch(() => {
      window.Game3DAudio?.setDuck(false);
      speakViaBrowser(text);
    });
  }

  function makeBlankPrompt(item) {
    // 例如 w="股份", c="股" -> "( ) 份的 ( )"
    const replaced = item.w.split(item.c).join(" ( ) ");
    return `${replaced.trim()} 的 ( )`;
  }

  function makeSpeakPrompt(item) {
    return `${item.w}的${item.c}`;
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function structLabel(s) {
    const map = {
      lr: "左右結構",
      tb: "上下結構",
      lmr: "左中右結構",
      tmb: "上中下結構",
      enc: "包圍結構",
      single: "獨體字"
    };
    return map[s] || "漢字結構";
  }

  // 取得某位學生的累計錯字清單
  function getStudentErrors(studentId) {
    const map = new Map();
    const sessions = state.results.filter((r) => r.studentId === studentId);
    for (const s of sessions) {
      for (const err of s.errors || []) {
        const existing = map.get(err.c);
        if (existing) {
          existing.count += 1;
          existing.lastTime = s.timestamp;
        } else {
          map.set(err.c, { ...err, count: 1, lastTime: s.timestamp });
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }

  function getSelectedCharsForLesson(lesson) {
    const saved = state.selectedCharsByLesson[lesson.id];
    if (!Array.isArray(saved)) {
      return lesson.items.map((it) => it.c);
    }
    return saved;
  }

  // 開始測驗
  function startQuiz() {
    window.EggyAudio.click();
    const lesson = window.HANZI_LESSONS.find((l) => l.id === state.selectedLessonId) || window.HANZI_LESSONS[0];
    const pickedChars = getSelectedCharsForLesson(lesson);
    const filteredItems = lesson.items.filter((it) => pickedChars.includes(it.c));
    if (filteredItems.length === 0) {
      alert("請至少點選 1 個要考的生字喔！");
      return;
    }
    const pool = shuffle(filteredItems);
    const count = state.questionCount === "all" ? pool.length : Math.min(Number(state.questionCount), pool.length);
    const items = pool.slice(0, count);

    const sessionId = `ses_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    state.quiz = {
      sessionId,
      source: "free",
      taskId: null,
      taskStages: [state.selectedMode],
      stageIndex: 0,
      studentId: state.currentStudent.id,
      studentName: state.currentStudent.name,
      studentCls: state.currentStudent.cls,
      avatar: state.currentStudent.avatar,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      mode: state.selectedMode,
      scene: state.selectedScene || "space",
      difficulty: "normal",
      allowHints: true,
      correctionCount: 1,
      evalType: "practice",
      hintsUsed: 0,
      items,
      index: 0,
      firstTryCorrect: 0,
      combo: 0,
      starsEarned: 0,
      coinsEarned: 0,
      errors: [], // 只要錯一次就記錄
      details: [],
      currentWrongRecorded: false,
      feedback: null, // { ok: bool, msg: string, recognized?: string }
      completedCurrent: false,
      puzzleSlots: [],
      puzzleTiles: [],
      scatterPositions: null,
      powerups: { hint: 2, doubleStar: 1, shield: 1 },
      doubleActive: false,
      shieldActive: false,
      rival1Pos: 0,
      rival2Pos: 0,
      isPkMode: state.selectedMode === "pk",
      pkSubMode: "listen",
      playerScore: 0,
      cpuScore: 0,
      cpuTick: 0
    };

    prepareCurrentQuestion();
    saveUnfinishedQuizProgress();
    state.quizSeconds = 0;
    startQuizTimer();
    state.view = "quiz";
    render();
  }

  function startQuizTimer() {
    if (state.quizTimerId) clearInterval(state.quizTimerId);
    state.quizTimerId = setInterval(() => {
      if (state.view !== "quiz") return;
      state.quizSeconds += 1;
      const el = document.getElementById("quiz-timer-val");
      if (el) el.textContent = formatTimer(state.quizSeconds);

      const q = state.quiz;
      if (q && q.isPkMode && !state.correctionModal) {
        q.cpuTick = (q.cpuTick || 0) + 1;
        if (q.cpuTick >= 15) {
          q.cpuTick = 0;
          if (q.cpuScore < q.items.length) {
            q.cpuScore += 1;
            const cScoreEl = document.getElementById("pk-cpu-score");
            const cBarEl = document.getElementById("pk-cpu-bar");
            if (cScoreEl) cScoreEl.textContent = `${q.cpuScore} / ${q.items.length}`;
            if (cBarEl) cBarEl.style.width = `${Math.round((q.cpuScore / q.items.length) * 100)}%`;
          }
        }
        const cThinkEl = document.getElementById("pk-cpu-think");
        if (cThinkEl) cThinkEl.textContent = `🤖 思考中 (${15 - q.cpuTick}s)`;
      }
    }, 1000);
  }

  function stopQuizTimer() {
    if (state.quizTimerId) {
      clearInterval(state.quizTimerId);
      state.quizTimerId = null;
    }
  }

  function resumeQuiz() {
    const saved = state.studentProgress?.unfinishedQuiz;
    if (!saved) return;
    window.EggyAudio.click();
    state.quiz = saved;
    prepareCurrentQuestion();
    startQuizTimer();
    state.view = "quiz";
    render();
  }

  function saveUnfinishedQuizProgress() {
    if (!state.currentStudent || !state.quiz) return;
    state.studentProgress.unfinishedQuiz = state.quiz;
    saveStudentProgress();
  }

  function prepareCurrentQuestion() {
    const q = state.quiz;
    const item = q.items[q.index];
    q.currentWrongRecorded = false;
    q.attemptCount = 0;
    q.feedback = null;
    q.completedCurrent = false;
    if (q.isPkMode) {
      q.pkSubMode = q.index % 2 === 0 ? "listen" : "parts";
    }
    window.fetchStrokeCount?.(item.c);

    // 準備打散部件座標 (模式二：依部件數量做不重疊三角/對角打散)
    const colors = ["#c97a7a", "#ef1a1a", "#6e8b74", "#2563eb", "#9333ea"];
    const shuffledParts = shuffle(item.parts.map((p, i) => ({ text: p, color: colors[i % colors.length] })));
    const presets2 = [
      [{ left: "14%", top: "14%" }, { left: "54%", top: "52%" }],
      [{ left: "52%", top: "14%" }, { left: "14%", top: "52%" }]
    ];
    const presets3 = [
      [{ left: "36%", top: "6%" }, { left: "10%", top: "50%" }, { left: "56%", top: "50%" }],
      [{ left: "12%", top: "10%" }, { left: "56%", top: "12%" }, { left: "34%", top: "54%" }]
    ];
    const pool = shuffledParts.length <= 2 ? presets2 : presets3;
    const preset = pool[Math.floor(Math.random() * pool.length)];
    q.scatterPositions = shuffledParts.map((part, idx) => ({
      ...part,
      left: preset[idx % preset.length].left,
      top: preset[idx % preset.length].top
    }));

    // 準備部件拼圖 (模式三)
    const lesson = window.HANZI_LESSONS.find((l) => l.id === q.lessonId) || window.HANZI_LESSONS[0];
    const otherParts = [];
    for (const it of lesson.items) {
      if (it.c === item.c) continue;
      for (const pt of it.parts) {
        if (!item.parts.includes(pt) && !otherParts.includes(pt)) {
          otherParts.push(pt);
        }
      }
    }
    const decoys = shuffle(otherParts).slice(0, 2);
    q.puzzleSlots = new Array(item.parts.length).fill(null);
    q.puzzleTiles = shuffle([...item.parts, ...decoys]).map((text, idx) => ({
      id: `tile_${idx}`,
      text,
      used: false
    }));

    // 自動念讀題目語詞
    setTimeout(() => {
      speakText(makeSpeakPrompt(item));
    }, 250);
  }

  function recordMistake(item, userInputDesc) {
    const q = state.quiz;
    if (!q.currentWrongRecorded) {
      q.currentWrongRecorded = true;
      q.errors.push({
        c: item.c,
        z: item.z,
        w: item.w,
        parts: item.parts,
        lessonTitle: q.lessonTitle,
        mode: q.mode,
        attempt: userInputDesc || ""
      });
    }
    if (q.shieldActive) {
      q.shieldActive = false;
    } else {
      q.combo = 0;
    }
    window.EggyAudio.wrong();
    window.Game3DBridge?.islandCtrl?.encourageWrong();
    persistCurrentQuiz();
    saveUnfinishedQuizProgress();
  }

  function recordSuccess(item, recognizedDesc) {
    const q = state.quiz;
    let gained = !q.currentWrongRecorded ? 10 + Math.min(q.combo * 2, 10) : 5;
    let coinsGained = !q.currentWrongRecorded ? 15 + Math.min(q.combo * 5, 25) : 5;
    if (q.doubleActive) {
      gained *= 2;
      coinsGained *= 2;
      q.doubleActive = false;
    }
    if (!q.currentWrongRecorded) {
      q.firstTryCorrect += 1;
      q.combo += 1;
    }
    q.starsEarned += gained;
    q.coinsEarned = (q.coinsEarned || 0) + coinsGained;
    if (q.isPkMode) {
      q.playerScore = (q.playerScore || 0) + 1;
    }

    // 紀錄已精熟生字
    const mastered = state.studentProgress.masteredByLesson[q.lessonId] || [];
    if (!mastered.includes(item.c)) {
      mastered.push(item.c);
      state.studentProgress.masteredByLesson[q.lessonId] = mastered;
    }

    q.details.push({
      c: item.c,
      w: item.w,
      firstTryOk: !q.currentWrongRecorded,
      recognized: recognizedDesc || item.c
    });
    q.completedCurrent = true;
    window.EggyAudio.correct();
    window.Game3DBridge?.islandCtrl?.celebrateCorrect(q.index);
    spawnCoinBurst(coinsGained, q.combo);
    if (q.combo >= 2) launchConfetti();
    persistCurrentQuiz();
    saveUnfinishedQuizProgress();
  }

  function persistCurrentQuiz() {
    const q = state.quiz;
    if (!q) return;
    const total = q.items.length;
    const afterCorrectionCorrect = q.details.filter(
      (d) => d.firstTryOk || String(d.recognized || "").includes("訂正")
    ).length;
    const record = {
      sessionId: q.sessionId,
      source: q.source || "free",
      taskId: q.taskId || null,
      taskTitle: q.taskTitle || null,
      evalType: q.evalType || "practice",
      scene: q.scene || "space",
      difficulty: q.difficulty || "normal",
      hintsUsed: q.hintsUsed || 0,
      studentId: q.studentId,
      studentName: q.studentName,
      studentCls: q.studentCls,
      avatar: q.avatar,
      lessonId: q.lessonId,
      lessonTitle: q.lessonTitle,
      mode: q.mode,
      total,
      answered: q.details.length,
      firstTryCorrect: q.firstTryCorrect,
      afterCorrectionCorrect,
      starsEarned: q.starsEarned,
      errors: q.errors,
      details: q.details,
      timestamp: new Date().toISOString()
    };
    if (q.taskId && state.studentProgress) {
      state.studentProgress.taskProgress = state.studentProgress.taskProgress || {};
      state.studentProgress.taskProgress[q.taskId] = {
        status: q.details.length >= total ? "completed" : "in_progress",
        answered: q.details.length,
        total,
        stageIndex: q.stageIndex || 0,
        updatedAt: new Date().toISOString()
      };
    }
    saveSessionRecord(record);
  }

  async function handleRecognize() {
    const q = state.quiz;
    if (!q || !state.hwPad) return;
    const item = q.items[q.index];

    if (!state.hwPad.hasInk()) {
      q.feedback = { ok: false, msg: "請先在右側手寫板寫出國字喔！" };
      renderQuizFeedbackOnly();
      return;
    }

    const btn = document.getElementById("btn-recognize");
    if (btn) {
      btn.disabled = true;
      btn.textContent = "辨識中...";
    }

    const res = await state.hwPad.recognize(item.c);
    if (btn) {
      btn.disabled = false;
      btn.textContent = "辨識";
    }

    const candidates = res.candidates || [];
    const top1 = candidates[0] || "";
    const shape = state.hwPad.offlineMatch(item.c);

    // 文字判斷：只要文字填寫正確（線上辨識為目標字，或離線字形達標），正確率 90% 以上即通過
    let qualityPct = 0;
    if (candidates.length > 0) {
      if (top1 === item.c) {
        qualityPct = Math.min(100, Math.max(92, Math.round(88 + 12 * Math.min(1, shape.score / 0.85))));
      } else if (candidates.slice(0, 3).includes(item.c)) {
        qualityPct = Math.min(89, Math.round(55 + 40 * shape.score));
      } else {
        qualityPct = Math.min(60, Math.round(55 * shape.score));
      }
    } else {
      qualityPct = Math.min(100, Math.round(shape.score * 120));
    }

    const matched = qualityPct >= 90;

    if (matched) {
      q.feedback = {
        ok: true,
        msg: `🎉 完美書寫（${qualityPct}%）！寫對「${item.c}」（${item.w}）！即將前往下一題...`
      };
      recordSuccess(item, item.c);
      renderQuizFeedbackOnly();
      scheduleAutoNextQuestion(1200);
      const btnQuiz2d = document.getElementById("btn-quiz-2d-mode");
      if (btnQuiz2d) {
        btnQuiz2d.onclick = () => {
          window.Game3DBridge?.updateSettings({ enabled3d: false });
          window.Game3DBridge?.destroy();
          render();
        };
      }
      const btnAutoHop = document.getElementById("btn-quiz-auto-hop");
      if (btnAutoHop) {
        btnAutoHop.onclick = () => {
          window.Game3DBridge?.islandCtrl?.moveToPlatform(state.quiz.index);
        };
      }
    } else {
      const hintParts = item.parts.join(" + ");
      const guessNote = top1 && top1 !== item.c
        ? `（系統看成「${top1}」）`
        : "（請再寫清楚一點喔！）";
      q.attemptCount = (q.attemptCount || 0) + 1;
      recordMistake(item, `${top1 || "未符合"} (${qualityPct}%)`);

      if (q.attemptCount < 2) {
        state.hwPad.clear();
        q.feedback = {
          ok: false,
          msg: `💪 再試一次喔！目前書寫評分 ${qualityPct}%（需達 90% 以上）${guessNote}。已為您清空手寫板，請練習再寫一遍！`
        };
        speakText("再試一次喔");
        renderQuizFeedbackOnly();
      } else {
        state.hwPad.clear();
        const corrTarget = typeof q.correctionCount === "number" ? q.correctionCount : 1;
        if (corrTarget <= 0) {
          q.details.push({ c: item.c, w: item.w, firstTryOk: false, recognized: "需加強" });
          q.completedCurrent = true;
          q.feedback = {
            ok: false,
            msg: `💪 書寫評分 ${qualityPct}%${guessNote}。正確答案是「${item.c}」，請點擊下一題繼續！`
          };
          persistCurrentQuiz();
          saveUnfinishedQuizProgress();
          speakText(`正確答案是，${makeSpeakPrompt(item)}`);
          render();
        } else {
          q.feedback = {
            ok: false,
            msg: `💪 書寫評分 ${qualityPct}%${guessNote}。正確答案是「${item.c}」，請在練習視窗描寫 ${corrTarget} 次！`
          };
          state.correctionModal = {
            item,
            guessNote: `書寫評分：${qualityPct}%（需達 90% 以上）${guessNote}`,
            hintParts,
            traceDone: 0,
            traceTarget: corrTarget,
            feedback: null
          };
          speakText(`正確答案是，${makeSpeakPrompt(item)}`);
          render();
        }
      }
    }
  }

  function handleCheckPuzzle() {
    const q = state.quiz;
    if (!q) return;
    const item = q.items[q.index];

    if (q.puzzleSlots.some((s) => s === null)) {
      q.feedback = { ok: false, msg: "請把拼圖格子都放滿部件再送出喔！" };
      renderQuizFeedbackOnly();
      return;
    }

    const chosen = q.puzzleSlots.map((s) => s.text);
    const exactOrder = chosen.join("") === item.parts.join("");
    // 若順序一致或包含全部正確部件（針對部分可互換結構）
    const sameSet =
      chosen.length === item.parts.length &&
      item.parts.every((p) => chosen.includes(p)) &&
      chosen.every((p) => item.parts.includes(p));

    if (exactOrder || (item.struct === "enc" && sameSet)) {
      q.feedback = {
        ok: true,
        msg: `🎉 拼對了！就是「${item.c}」（${item.w}）！即將前往下一題...`
      };
      recordSuccess(item, chosen.join(""));
      renderQuizFeedbackOnly();
      scheduleAutoNextQuestion(1200);
      const btnQuiz2d = document.getElementById("btn-quiz-2d-mode");
      if (btnQuiz2d) {
        btnQuiz2d.onclick = () => {
          window.Game3DBridge?.updateSettings({ enabled3d: false });
          window.Game3DBridge?.destroy();
          render();
        };
      }
      const btnAutoHop = document.getElementById("btn-quiz-auto-hop");
      if (btnAutoHop) {
        btnAutoHop.onclick = () => {
          window.Game3DBridge?.islandCtrl?.moveToPlatform(state.quiz.index);
        };
      }
    } else {
      const corrTarget = typeof q.correctionCount === "number" ? q.correctionCount : 1;
      recordMistake(item, chosen.join("+"));
      if (corrTarget <= 0) {
        q.details.push({ c: item.c, w: item.w, firstTryOk: false, recognized: "需加強" });
        q.completedCurrent = true;
        q.feedback = {
          ok: false,
          msg: `💪 答錯了！正確答案是「${item.c}」（${item.w}），請點擊下一題繼續！`
        };
        persistCurrentQuiz();
        saveUnfinishedQuizProgress();
        speakText(`答錯囉，正確答案是，${makeSpeakPrompt(item)}`);
        render();
      } else {
        q.feedback = {
          ok: false,
          msg: `💪 答錯了！正確答案是「${item.c}」（${item.w}），請再描寫 ${corrTarget} 次！`
        };
        state.correctionModal = {
          item,
          guessNote: "",
          hintParts: item.parts.join(" + "),
          traceDone: 0,
          traceTarget: corrTarget,
          feedback: null
        };
        speakText(`答錯囉，正確答案是，${makeSpeakPrompt(item)}`);
        render();
      }
    }
  }

  let autoNextTimerId = null;
  function scheduleAutoNextQuestion(delayMs = 1200) {
    if (autoNextTimerId) clearTimeout(autoNextTimerId);
    const qRef = state.quiz;
    const idxRef = qRef?.index;
    autoNextTimerId = setTimeout(() => {
      autoNextTimerId = null;
      if (state.view === "quiz" && state.quiz === qRef && state.quiz?.index === idxRef && !state.correctionModal) {
        nextQuestion();
      }
    }, delayMs);
  }

  function nextQuestion() {
    if (autoNextTimerId) {
      clearTimeout(autoNextTimerId);
      autoNextTimerId = null;
    }
    window.EggyAudio.click();
    const q = state.quiz;
    if (q.index + 1 < q.items.length) {
      q.index += 1;
      if (Math.random() < 0.72) q.rival1Pos = Math.min(q.items.length - 1, (q.rival1Pos || 0) + 1);
      if (Math.random() < 0.55) q.rival2Pos = Math.min(q.items.length - 1, (q.rival2Pos || 0) + 1);
      prepareCurrentQuestion();
      window.Game3DBridge?.islandCtrl?.moveToPlatform(q.index);
      render();
    } else {
      window.Game3DBridge?.islandCtrl?.celebrateVictory();
      // 完成測驗
      if (q.isPkMode && (q.playerScore || 0) >= (q.cpuScore || 0)) {
        q.coinsEarned = (q.coinsEarned || 0) + 50;
      }
      const expGain = (q.starsEarned || 0) * 2 + 20;
      q.expEarned = expGain;
      state.currentStudent.stars = (state.currentStudent.stars || 0) + q.starsEarned;
      state.currentStudent.coins = (state.currentStudent.coins || 0) + (q.coinsEarned || 0);
      state.studentProgress.exp = (state.studentProgress.exp || 0) + expGain;
      if (q.taskId) {
        const stages = q.taskStages || [q.mode];
        if ((q.stageIndex || 0) + 1 >= stages.length) {
          state.studentProgress.completedTasks = state.studentProgress.completedTasks || {};
          state.studentProgress.completedTasks[q.taskId] = {
            completedAt: new Date().toISOString(),
            total: q.items.length,
            firstTryCorrect: q.firstTryCorrect,
            hintsUsed: q.hintsUsed || 0
          };
        }
      }
      state.studentProgress.unfinishedQuiz = null;
      state.gachaReward = null;
      saveStudents();
      saveStudentProgress();
      stopQuizTimer();
      launchConfetti();
      window.EggyAudio.fanfare();
      state.view = "summary";
      render();
    }
  }

  function renderQuizFeedbackOnly() {
    const fbEl = document.getElementById("quiz-feedback-area");
    if (!fbEl) return;
    const q = state.quiz;
    if (!q.feedback) {
      fbEl.innerHTML = "";
      return;
    }
    fbEl.innerHTML = `
      <div class="feedback-banner ${q.feedback.ok ? "feedback-ok" : "feedback-err"}">
        <span>${q.feedback.msg}</span>
        ${
          q.completedCurrent
            ? `<button class="btn-eggy btn-green btn-sm" id="btn-next-q">${
                q.index + 1 < q.items.length ? "下一題 ➜" : "查看成績單 🏆"
              }</button>`
            : ""
        }
      </div>
    `;
    const nextBtn = document.getElementById("btn-next-q");
    if (nextBtn) nextBtn.onclick = nextQuestion;
  }

  function enterLobbyPortal(portalId) {
    window.EggyAudio.click();
    if (portalId === "listen" || portalId === "parts" || portalId === "puzzle") {
      state.selectedMode = portalId;
      startQuiz();
      return;
    }
    if (portalId === "shop") {
      window.Game3DBridge?.destroy();
      state.roomTab = "shop";
      state.view = "eggy_room";
      render();
      return;
    }
    if (portalId === "wardrobe" || portalId === "chest" || portalId === "trophies") {
      window.Game3DBridge?.destroy();
      state.roomTab = "wardrobe";
      state.view = "eggy_room";
      render();
      return;
    }
    window.Game3DBridge?.destroy();
    state.view = "setup";
    render();
  }

  function sync3DLayer() {
    const layer = document.getElementById("game3d-layer");
    if (!layer || !window.Game3DBridge) return;

    const s = state.currentStudent;
    const cfg = window.Game3DBridge.settings;
    const isLobby3D = state.view === "lobby3d" && s && window.Game3DBridge.canUse3D();
    const isIsland3D =
      state.view === "quiz" &&
      ["listen", "parts", "puzzle"].includes(state.quiz?.mode) &&
      window.Game3DBridge.canUse3D();

    if (!isLobby3D && !isIsland3D) {
      document.body.classList.remove("mode-3d-active", "mode-3d-island");
      layer.style.display = "none";
      layer.innerHTML = "";
      layer.dataset.sessionId = "";
      window.Game3DBridge.destroy();
      return;
    }

    document.body.classList.add("mode-3d-active");
    document.body.classList.toggle("mode-3d-island", isIsland3D);
    layer.style.display = "block";

    if (isLobby3D) {
      if (window.Game3DBridge.currentKind === "lobby") return;
      const exp = state.studentProgress?.exp || 0;
      const lv = Math.floor(exp / 100) + 1;
      const entrances = window.Game3DLobby?.LOBBY_ENTRANCES || [];
      layer.innerHTML = `
        <div class="game3d-canvas-host" id="game3d-canvas-host"></div>
        <div class="game3d-hud-top">
          <div class="game3d-hud-card">
            <div style="width:36px;height:36px;">${window.getAvatarSvg(s.avatar, state.studentProgress?.outfit)}</div>
            <span>${s.cls} ${s.name} ・ Lv.${lv}</span>
            <span>⭐ ${s.stars || 0}</span>
            <span>🪙 ${s.coins || 0}</span>
          </div>
          <div class="game3d-hud-actions">
            <select id="hud3d-control-mode" class="jelly-btn white" title="操作模式">
              <option value="assist" ${cfg.controlMode === "assist" ? "selected" : ""}>🌱 輔助模式（自動移動）</option>
              <option value="normal" ${cfg.controlMode === "normal" ? "selected" : ""}>⭐ 一般模式（方向+跳躍）</option>
              <option value="challenge" ${cfg.controlMode === "challenge" ? "selected" : ""}>🔥 挑戰模式（障礙探索）</option>
            </select>
            <button class="jelly-btn white ${cfg.lowPerf ? "active" : ""}" id="hud3d-lowperf">⚡ 低效能</button>
            <button class="jelly-btn white ${cfg.focusMode ? "active" : ""}" id="hud3d-focus">🧘 專注</button>
            <button class="jelly-btn white" id="hud3d-bgm">${cfg.bgmEnabled ? "🎵 背景音開" : "🎵 背景音關"}</button>
            <button class="jelly-btn white" id="hud3d-mute">${cfg.muted ? "🔇 靜音中" : "🔊 音效開"}</button>
            <button class="jelly-btn blue" id="hud3d-to-2d">📋 2D傳統選單</button>
            <button class="jelly-btn pink" id="hud3d-teacher">👩‍🏫 老師端</button>
          </div>
        </div>
        <div class="game3d-interact-prompt" id="lobby3d-interact-wrap" style="display:none;">
          <button class="jelly-btn green" id="lobby3d-interact-btn" style="font-size:1.15rem;padding:12px 24px;">進入關卡</button>
        </div>
        <div class="game3d-joystick-wrap" id="joy3d-wrap"><div class="game3d-joystick-knob" id="joy3d-knob"></div></div>
        <div class="game3d-action-pad">
          <button class="game3d-pad-btn roll" id="btn3d-roll">翻滾</button>
          <button class="game3d-pad-btn" id="btn3d-jump">跳躍</button>
        </div>
        <div class="lobby3d-quick-bar">
          ${entrances.map((e) => `<button class="lobby3d-quick-btn" data-portal-id="${e.id}">${e.icon} ${e.label}</button>`).join("")}
        </div>
      `;

      const host = document.getElementById("game3d-canvas-host");
      const interactWrap = document.getElementById("lobby3d-interact-wrap");
      const interactBtn = document.getElementById("lobby3d-interact-btn");
      let activePortal = null;

      window.Game3DBridge.mountLobby(host, s, state.studentProgress, {
        onNearInteractable: (item) => {
          activePortal = item;
          if (item) {
            interactWrap.style.display = "block";
            interactBtn.textContent = `${item.icon} 進入「${item.label}」`;
          } else {
            interactWrap.style.display = "none";
          }
        },
        onEnterPortal: enterLobbyPortal
      });

      window.Game3DBridge.bindJoystick(document.getElementById("joy3d-wrap"), document.getElementById("joy3d-knob"));
      document.getElementById("btn3d-jump").onclick = () => window.Game3DBridge.engine?.triggerJump();
      document.getElementById("btn3d-roll").onclick = () => window.Game3DBridge.engine?.triggerRoll();
      interactBtn.onclick = () => { if (activePortal) enterLobbyPortal(activePortal.id); };

      document.getElementById("hud3d-control-mode").onchange = (e) => {
        window.Game3DBridge.updateSettings({ controlMode: e.target.value });
      };
      document.getElementById("hud3d-lowperf").onclick = () => {
        window.Game3DBridge.updateSettings({ lowPerf: !window.Game3DBridge.settings.lowPerf });
        window.Game3DBridge.destroy();
        sync3DLayer();
      };
      document.getElementById("hud3d-focus").onclick = () => {
        window.Game3DBridge.updateSettings({ focusMode: !window.Game3DBridge.settings.focusMode });
        window.Game3DBridge.destroy();
        sync3DLayer();
      };
      document.getElementById("hud3d-bgm").onclick = () => {
        window.Game3DBridge.updateSettings({ bgmEnabled: !window.Game3DBridge.settings.bgmEnabled });
        const b = document.getElementById("hud3d-bgm");
        if (b) b.textContent = window.Game3DBridge.settings.bgmEnabled ? "🎵 背景音開" : "🎵 背景音關";
      };
      document.getElementById("hud3d-mute").onclick = () => {
        window.Game3DBridge.updateSettings({ muted: !window.Game3DBridge.settings.muted });
        const b = document.getElementById("hud3d-mute");
        if (b) b.textContent = window.Game3DBridge.settings.muted ? "🔇 靜音中" : "🔊 音效開";
      };
      document.getElementById("hud3d-to-2d").onclick = () => {
        window.Game3DBridge.updateSettings({ enabled3d: false });
        state.view = "setup";
        render();
      };
      document.getElementById("hud3d-teacher").onclick = () => {
        state.view = "teacher";
        render();
      };
      layer.querySelectorAll("[data-portal-id]").forEach((btn) => {
        btn.onclick = () => enterLobbyPortal(btn.dataset.portalId);
      });
      return;
    }

    if (isIsland3D) {
      const qMode = state.quiz.mode;
      const expectedKind = `island_${qMode}`;
      if (window.Game3DBridge.currentKind === expectedKind && layer.dataset.sessionId === state.quiz.sessionId) {
        return;
      }
      const modeNames = {
        listen: "🏝️ 聽寫跳跳島",
        parts: "🏭 生字部件工廠",
        puzzle: "🗺️ 拼圖尋寶島"
      };
      layer.dataset.sessionId = state.quiz.sessionId;
      layer.innerHTML = `
        <div class="game3d-canvas-host" id="game3d-canvas-host"></div>
        <div class="island3d-stage-strip">
          <div class="game3d-hud-card">
            <span>${modeNames[qMode] || "🏝️ 3D 關卡"}</span>
            <span id="island3d-coin-hud" style="color:#d97706;">🪙 ${state.quiz.coinsEarned || 0}</span>
            <select id="island3d-ctrl-mode" class="jelly-btn white" style="padding:4px 10px;font-size:0.85rem;">
              <option value="assist" ${cfg.controlMode === "assist" ? "selected" : ""}>🌱 輔助</option>
              <option value="normal" ${cfg.controlMode === "normal" ? "selected" : ""}>⭐ 一般</option>
              <option value="challenge" ${cfg.controlMode === "challenge" ? "selected" : ""}>🔥 挑戰</option>
            </select>
            <button class="jelly-btn white" id="island3d-bgm" style="padding:4px 10px;font-size:0.85rem;">${cfg.bgmEnabled ? "🎵 音樂開" : "🎵 音樂關"}</button>
          </div>
        </div>
        <div class="game3d-joystick-wrap" id="joy3d-wrap" style="display:${cfg.controlMode === "challenge" ? "flex" : "none"};"><div class="game3d-joystick-knob" id="joy3d-knob"></div></div>
        <div class="game3d-action-pad">
          <button class="game3d-pad-btn" id="btn3d-jump">跳躍</button>
        </div>
      `;
      const host = document.getElementById("game3d-canvas-host");
      window.Game3DBridge.mountQuizScene(host, qMode, s, state.studentProgress, state.quiz.items.length, {
        onCollectCoin: () => {
          if (state.quiz) {
            state.quiz.coinsEarned = (state.quiz.coinsEarned || 0) + 5;
            const hud = document.getElementById("island3d-coin-hud");
            if (hud) hud.textContent = `🪙 ${state.quiz.coinsEarned}`;
          }
          spawnCoinBurst(5, state.quiz?.combo || 0);
        }
      });
      requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
      window.Game3DBridge.bindJoystick(document.getElementById("joy3d-wrap"), document.getElementById("joy3d-knob"));
      document.getElementById("btn3d-jump").onclick = () => window.Game3DBridge.engine?.triggerJump();
      document.getElementById("island3d-ctrl-mode").onchange = (e) => {
        window.Game3DBridge.updateSettings({ controlMode: e.target.value });
        const jw = document.getElementById("joy3d-wrap");
        if (jw) jw.style.display = e.target.value === "challenge" ? "flex" : "none";
        if (window.Game3DBridge.engine) {
          window.Game3DBridge.engine.setMovementLocked(e.target.value !== "challenge" || !state.quiz?.completedCurrent);
        }
      };
      document.getElementById("island3d-bgm").onclick = () => {
        window.Game3DBridge.updateSettings({ bgmEnabled: !window.Game3DBridge.settings.bgmEnabled });
        const b = document.getElementById("island3d-bgm");
        if (b) b.textContent = window.Game3DBridge.settings.bgmEnabled ? "🎵 音樂開" : "🎵 音樂關";
      };
    }
  }

  // 主畫面渲染
  function render() {
    const app = document.getElementById("app");
    if (!app) return;
    const activeScene = state.view === "quiz" && state.quiz?.scene ? state.quiz.scene : state.selectedScene || "space";
    document.body.setAttribute("data-scene", activeScene);

    const topBar = `
      <header class="top-bar no-print">
        <div class="brand" id="nav-home">
          <div class="brand-badge">🥚 蛋仔派對・生字大冒險</div>
          <div class="brand-sub">南一版五上 115上 ＆ 基礎字特訓</div>
        </div>
        <div class="top-actions">
          <select id="voice-selector" class="voice-select-pill" title="選擇語音">
            <option value="hsiaochen" ${state.voiceType === "hsiaochen" ? "selected" : ""}>🎙️ 曉臻老師 (自然柔和)</option>
            <option value="hsiaoyu" ${state.voiceType === "hsiaoyu" ? "selected" : ""}>🌸 曉雨老師 (活潑甜美)</option>
            <option value="yunjhe" ${state.voiceType === "yunjhe" ? "selected" : ""}>👨 雲哲老師 (親切男聲)</option>
            <option value="meijia" ${state.voiceType === "meijia" ? "selected" : ""}>🎀 美佳老師 (台灣國語)</option>
            <option value="google" ${state.voiceType === "google" ? "selected" : ""}>🤖 Google 小姐</option>
          </select>
          <button class="btn-eggy btn-green btn-sm" id="nav-go-home">🏠 回首頁</button>
          <button class="btn-eggy btn-ghost btn-sm" id="nav-qr">📱 QR碼</button>
          ${
            state.currentStudent
              ? `<div class="user-pill">
                   ${window.getAvatarSvg(state.currentStudent.avatar, state.studentProgress?.outfit)}
                   <span>${state.currentStudent.cls} ${state.currentStudent.name}</span>
                   <span>⭐ ${state.currentStudent.stars || 0}</span>
                   <span>🪙 ${state.currentStudent.coins || 0}</span>
                 </div>
                 <button class="btn-eggy btn-pink btn-sm" id="nav-eggy-room">👗 蛋仔小屋</button>
                 <button class="btn-eggy btn-ghost btn-sm" id="nav-switch-student">換人</button>`
              : ""
          }
          <button class="btn-eggy btn-yellow btn-sm" id="nav-teacher">👩‍🏫 老師端</button>
        </div>
      </header>
    `;

    let body = "";
    if (state.view === "login") body = renderLoginView();
    else if (state.view === "avatar") body = renderAvatarView();
    else if (state.view === "lobby3d") body = "";
    else if (state.view === "setup") body = renderSetupView();
    else if (state.view === "quiz") body = renderQuizView();
    else if (state.view === "summary") body = renderSummaryView();
    else if (state.view === "worksheet") body = renderWorksheetView();
    else if (state.view === "practice") body = renderPracticeView();
    else if (state.view === "error_practice") body = renderErrorPracticeView();
    else if (state.view === "eggy_room") body = renderEggyRoomView();
    else if (state.view === "teacher") body = renderTeacherView();

    const modalHtml = state.correctionModal
      ? renderCorrectionModal()
      : state.qrModal
      ? renderQrModal()
      : "";
    const hideTopBar =
      state.view === "lobby3d" ||
      (state.view === "quiz" && ["listen", "parts", "puzzle"].includes(state.quiz?.mode) && window.Game3DBridge?.canUse3D());
    app.innerHTML = (hideTopBar ? "" : topBar) + body + modalHtml;
    sync3DLayer();
    bindViewEvents();
  }

  function makeQrFileName(task) {
    if (!task) {
      const gLabel = state.selectedGradeMenu === "g4" ? "四年級" : state.selectedGradeMenu === "g5" ? "五年級" : "基礎字";
      const lesson = window.HANZI_LESSONS?.find((l) => l.id === state.selectedLessonId);
      const lTitle = lesson ? lesson.title.split("：")[0].trim() : "";
      return `${gLabel}_${lTitle || "生字測驗"}_QR碼`.replace(/[\\/:*?"<>|\s]+/g, "_");
    }
    const gradePrefix =
      task.targetMode === "all4" || String(task.group || "").startsWith("kang4")
        ? "四年級"
        : task.targetMode === "all5" || String(task.group || "").startsWith("nanyi5")
        ? "五年級"
        : "";
    const lessonNames = (task.lessonIds || [])
      .map((id) => window.HANZI_LESSONS?.find((l) => l.id === id)?.title?.split("：")[0]?.trim())
      .filter(Boolean)
      .join("_");
    const rawTitle = (task.title || lessonNames || "生字任務").trim();
    const full = gradePrefix && !rawTitle.includes(gradePrefix) ? `${gradePrefix}_${rawTitle}` : rawTitle;
    return `${full}_QR碼`.replace(/[\\/:*?"<>|\s]+/g, "_");
  }

  function renderQrModal() {
    const qm = state.qrModal;
    const url = qm.url || PUBLIC_PAGES_URL;
    const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=12&data=${encodeURIComponent(url)}`;
    const fallbackQr = `https://quickchart.io/qr?size=320&text=${encodeURIComponent(url)}`;
    const dlName = qm.fileName || makeQrFileName(null);
    return `
      <div class="eggy-modal-backdrop" id="qr-modal-backdrop">
        <div class="eggy-modal" style="max-width:440px;text-align:center;">
          <h3 style="margin:0 0 8px;font-size:1.3rem;font-weight:900;">📱 學生掃碼進入測驗</h3>
          <div style="font-size:0.88rem;font-weight:800;color:#1d4ed8;margin-bottom:8px;">📄 檔案名稱：${dlName}.png</div>
          <p style="font-size:0.9rem;color:#475569;margin:0 0 12px;">
            用平板、手機或 Chromebook 相機掃描下方 QR Code 即可開啟（支援 4G/5G 與校內 Wi-Fi）！
          </p>
          <div style="background:#fff;border:3px solid #cbd5e1;border-radius:18px;padding:12px;display:inline-block;margin-bottom:12px;">
            <img id="qr-preview-img" src="${qrSrc}" onerror="this.onerror=null;this.src='${fallbackQr}';" alt="網站 QR Code" style="width:220px;height:220px;display:block;" />
          </div>
          <div style="background:#f1f5f9;border-radius:12px;padding:8px 12px;font-family:monospace;font-weight:800;font-size:0.85rem;word-break:break-all;margin-bottom:14px;max-height:110px;overflow-y:auto;text-align:left;">
            <a href="${url}" target="_blank" style="color:#1d4ed8;text-decoration:none;">${url}</a>
          </div>
          <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
            <button class="btn-eggy btn-green btn-sm" id="btn-download-qr">⬇️ 一鍵下載 QR碼</button>
            <button class="btn-eggy btn-blue btn-sm" id="btn-copy-qr-url">📋 複製網址</button>
            ${
              qm.lanUrl && qm.url !== qm.lanUrl
                ? `<button class="btn-eggy btn-yellow btn-sm" id="btn-use-lan-qr">🏠 改用教室區網</button>`
                : qm.lanUrl
                ? `<button class="btn-eggy btn-yellow btn-sm" id="btn-use-pub-qr">🌐 改用公開網址</button>`
                : ""
            }
            <button class="btn-eggy btn-pink btn-sm" id="btn-close-qr">關閉</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderCorrectionModal() {
    const m = state.correctionModal;
    const item = m.item;
    const doneCount = m.traceDone || 0;
    const targetCount = m.traceTarget || 2;
    return `
      <div class="eggy-modal-backdrop" id="correction-modal">
        <div class="eggy-modal">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;">
            <h3 style="margin:0;font-size:1.18rem;font-weight:900;color:#e03131;">
              💡 請看正確答案並描寫 ${targetCount} 次（第 ${Math.min(doneCount + 1, targetCount)} / ${targetCount} 次）
            </h3>
            <button class="btn-speak" id="btn-modal-speak" style="width:46px;height:46px;font-size:1.3rem;" title="再聽一次">🔊</button>
          </div>

          <div class="modal-answer-hero">
            <div class="modal-answer-char">${item.c}</div>
            <div>
              <div style="font-size:1.15rem;font-weight:900;color:#1e293b;">語詞：${item.w}</div>
              <div style="font-size:1rem;font-weight:800;color:#2563eb;">注音：${item.z}</div>
              <div style="font-size:0.88rem;font-weight:700;color:#475569;">部件：${item.parts.join(" ＋ ")}</div>
              ${m.guessNote ? `<div style="font-size:0.8rem;color:#c92a2a;margin-top:2px;">${m.guessNote}</div>` : ""}
            </div>
          </div>

          <div class="handwrite-panel">
            <div class="hw-toolbar">
              <div class="hw-tools-left">
                <button class="hw-tool-btn active" id="modal-tool-pen" title="畫筆">✏️</button>
                <button class="hw-tool-btn" id="modal-tool-eraser" title="橡皮擦">🧽</button>
                <button class="hw-tool-btn" id="modal-tool-undo" title="上一步">↩️</button>
                <button class="hw-tool-btn" id="modal-tool-clear" title="全部清除">🗑️</button>
              </div>
              <button class="btn-eggy btn-green btn-sm" id="btn-modal-done">✅ 描寫完成</button>
            </div>
            <div class="hw-canvas-wrap" style="min-height:320px;">
              <canvas id="modal-hw-canvas" style="min-height:320px;"></canvas>
            </div>
          </div>

          <div id="modal-feedback" style="margin-top:10px;font-weight:800;color:#c92a2a;text-align:center;">
            ${m.feedback || "請照著田字格裡的淺灰底字，用手寫筆描寫一次！"}
          </div>
        </div>
      </div>
    `;
  }

  function renderLoginView() {
    if (!state.gradeFilter) {
      return `
        <div class="game-card" style="text-align:center;">
          <h2 class="section-title" style="justify-content:center;">🚀 第一步：請先點選你的年級！</h2>
          <div class="mode-grid" style="max-width:680px;margin:20px auto 8px;">
            <div class="mode-card" data-grade="5" style="text-align:center;background:linear-gradient(180deg,#fffdf0,#fff3bf);border-color:#ffd43b;">
              <div class="mode-icon" style="font-size:3rem;">🌟</div>
              <div class="mode-title" style="font-size:1.5rem;">五年級</div>
              <div class="mode-desc">施政維、黃偲嘉、梁登科、蘇冠衡、陳侑秀、姚宥岑、測試者</div>
            </div>
            <div class="mode-card" data-grade="4" style="text-align:center;background:linear-gradient(180deg,#f0fdf4,#dcfce7);border-color:#51cf66;">
              <div class="mode-icon" style="font-size:3rem;">🍀</div>
              <div class="mode-title" style="font-size:1.5rem;">四年級</div>
              <div class="mode-desc">柯翔浩、姚宥峯、葉昱奇、周彥諄、柯語宸、粘軒銘</div>
            </div>
          </div>
        </div>
      `;
    }

    const list = state.students.filter((s) => String(s.grade) === state.gradeFilter);
    const gradeLabel = state.gradeFilter === "5" ? "🌟 五年級" : "🍀 四年級";

    return `
      <div class="game-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:16px;">
          <h2 class="section-title" style="margin:0;">${gradeLabel} — 第二步：請點選你的名字！</h2>
          <button class="btn-eggy btn-blue btn-sm" id="btn-back-grade">⬅️ 重選年級</button>
        </div>
        <div class="student-grid">
          ${list
            .map(
              (s) => `
            <div class="student-card ${s.grade === 5 ? "grade5" : ""}" data-student-id="${s.id}">
              ${window.getAvatarSvg(s.avatar)}
              <span class="student-cls">${s.cls}</span>
              <span class="student-name">${s.name}</span>
            </div>
          `
            )
            .join("")}
        </div>
      </div>
    `;
  }

  function renderAvatarView() {
    const s = state.currentStudent;
    return `
      <div class="game-card">
        <h2 class="section-title">🥚 歡迎 ${s.cls} ${s.name}！請選擇你的蛋仔夥伴</h2>
        <div class="avatar-grid">
          ${window.EGGY_AVATARS.map(
            (av) => `
            <div class="avatar-option ${s.avatar === av.id ? "selected" : ""}" data-avatar-id="${av.id}">
              ${window.getAvatarSvg(av.id)}
              <strong>${av.name}</strong>
            </div>
          `
          ).join("")}
        </div>
        <div style="display:flex;justify-content:flex-end;gap:12px;">
          <button class="btn-eggy btn-blue" id="btn-confirm-avatar">選好了，去選關卡！ ➜</button>
        </div>
      </div>
    `;
  }

  function renderSetupView() {
    const s = state.currentStudent;
    const prevErrors = getStudentErrors(s.id);
    const unfinished = state.studentProgress?.unfinishedQuiz;
    const masteredMap = state.studentProgress?.masteredByLesson || {};
    const ts = state.teacherSettings || DEFAULT_TEACHER_SETTINGS;
    const allowedModes = Array.isArray(ts.allowedFreeModes) ? ts.allowedFreeModes : ["listen", "parts", "puzzle", "pk"];
    const allowedGroups = Array.isArray(ts.allowedFreeGroups) ? ts.allowedFreeGroups : ["nanyi5a", "nanyi5b", "kang4a", "kang4b", "basic"];
    const myTasks = getTasksForStudent(s);
    const pendingTasks = myTasks.filter((t) => !isTaskCompletedForStudent(t, s.id));
    const completedCount = myTasks.length - pendingTasks.length;
    const freeLocked = ts.freeExplorePolicy === "after_tasks" && pendingTasks.length > 0;
    const exp = state.studentProgress?.exp || 0;
    const level = Math.floor(exp / 100) + 1;

    const modes = [
      {
        id: "listen",
        icon: "🔊",
        title: "第一種：念讀語詞寫生字",
        desc: "聽曉臻老師念「股份的股」，在右側手寫板寫出正確生字！"
      },
      {
        id: "parts",
        icon: "🧩",
        title: "第二種：打散部件寫生字",
        desc: "觀察彩色打散部件（如 又、几、月），重組並手寫出生字！"
      },
      {
        id: "puzzle",
        icon: "🎮",
        title: "第三種：部件拼圖拚生字",
        desc: "挑選正確部件拼圖塊，依漢字結構拼出正確生字！"
      },
      {
        id: "pk",
        icon: "⚔️",
        title: "第四種：電腦 PK 對戰賽",
        desc: "和蛋仔大魔王即時 PK！寫得又快又準就能擊敗電腦拿 +50 🪙 大獎！"
      }
    ];

    return `
      <div class="game-card">
        <div class="lobby-3d-header">
          <div style="display:flex;align-items:center;gap:12px;">
            <div style="width:62px;height:62px;">${window.getAvatarSvg(s.avatar, state.studentProgress?.outfit)}</div>
            <div>
              <h2 class="section-title" style="margin:0;">🏰 蛋仔 3D 遊戲大廳</h2>
              <div style="font-size:0.9rem;font-weight:800;color:#475569;margin-top:2px;">
                ${s.cls} ${s.name} ・ Lv.${level}（⚡ ${exp} EXP ・ 🪙 ${s.coins || 0} 金幣）
              </div>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${window.Game3DBridge?.canUse3D() || (typeof window.THREE !== "undefined" && window.Game3DEngine?.isWebGLSupported()) ? `<button class="btn-eggy btn-yellow btn-sm" id="btn-enter-3d-lobby">🎮 進入 3D 樂園大廳</button>` : ""}
            <button class="btn-eggy btn-pink btn-sm" id="btn-change-avatar">更換蛋仔</button>
            <button class="btn-eggy btn-pink btn-sm" id="btn-open-eggy-room">👗 蛋仔裝扮／互動</button>
            <button class="btn-eggy btn-blue btn-sm" id="btn-open-practice">✏️ 生字練習區</button>
            <button class="btn-eggy btn-yellow btn-sm" id="btn-open-error-practice">🎯 錯次練習區 (${prevErrors.length})</button>
            ${
              prevErrors.length > 0
                ? `<button class="btn-eggy btn-green btn-sm" id="btn-open-my-ws">🖨️ 錯字學習單 (${prevErrors.length}字)</button>`
                : ""
            }
          </div>
        </div>

        <!-- 老師的任務看板 (NPC 任務管理員) -->
        <div class="npc-task-board ${pendingTasks.length > 0 ? "has-pending" : ""}">
          ${pendingTasks.length > 0 ? `<div class="task-alert-badge">🔔 有新任務 (${pendingTasks.length})</div>` : ""}
          <div class="npc-avatar-wrap">
            <div class="npc-badge-icon">🧑‍🚀</div>
            <div>
              <div style="font-size:1.15rem;font-weight:900;color:#1e3a8a;">📋 老師的任務看板（NPC 領航員小蛋）</div>
              <div style="font-size:0.9rem;font-weight:800;color:#475569;margin-top:2px;">
                ${
                  myTasks.length === 0
                    ? "目前沒有老師指派的任務，你可以自由選擇關卡冒險喔！"
                    : pendingTasks.length > 0
                    ? `今日任務進度：已完成 ${completedCount} / ${myTasks.length} 項！快來挑戰「${pendingTasks[0].title}」吧！`
                    : `🎉 太厲害了！今日 ${myTasks.length} 項老師任務全部完成！`
                }
              </div>
            </div>
          </div>
          ${
            pendingTasks.length > 0
              ? `<button class="btn-eggy btn-yellow" data-start-task="${pendingTasks[0].id}" style="font-size:1.12rem;padding:12px 24px;">🚀 開始任務！</button>`
              : ""
          }
        </div>

        ${
          myTasks.length > 0
            ? `<div style="display:grid;gap:8px;margin-bottom:16px;">
                ${myTasks
                  .map((t) => {
                    const done = isTaskCompletedForStudent(t, s.id);
                    const stages = Array.isArray(t.stages) && t.stages.length ? t.stages : [t.mode || "listen"];
                    const prog = state.studentProgress?.taskProgress?.[t.id];
                    return `
                      <div class="resume-banner" style="margin:0;background:${done ? "#f0fdf4" : "linear-gradient(135deg,#e0f2fe,#ede9fe)"};border-color:${done ? "#86efac" : "#60a5fa"};">
                        <div>
                          <strong style="font-size:1.05rem;color:${done ? "#166534" : "#1e3a8a"};">
                            ${done ? "✅ [已完成]" : "🎯 [待完成]"} ${t.title}
                          </strong>
                          <div style="font-size:0.86rem;color:#334155;">
                            關卡：${stages.map((m) => (m === "listen" ? "念讀語詞" : m === "parts" ? "打散部件" : m === "puzzle" ? "部件拼圖" : "電腦PK")).join(" ➜ ")}
                            ・ 題數：${t.questionsPerStage === "all" || !t.questionsPerStage ? `${t.charCount}字` : `${t.questionsPerStage}題/關`}
                            ${t.dueDate ? ` ・ 期限：${t.dueDate}` : ""}
                            ${prog && !done ? ` ・ 進度：${prog.answered}/${prog.total}` : ""}
                          </div>
                        </div>
                        <button class="btn-eggy ${done ? "btn-green" : "btn-blue"} btn-sm" data-start-task="${t.id}">
                          ${done ? "🔄 再挑戰一次" : "🚀 開始任務"}
                        </button>
                      </div>
                    `;
                  })
                  .join("")}
               </div>`
            : ""
        }

        ${
          unfinished
            ? `<div class="resume-banner">
                 <div>
                   <strong style="font-size:1.05rem;">💾 偵測到上次未完成的進度！</strong>
                   <div style="font-size:0.9rem;color:#78350f;">${unfinished.lessonTitle} ・ 第 ${unfinished.index + 1} / ${unfinished.items.length} 題（已得 ⭐${unfinished.starsEarned}）</div>
                 </div>
                 <div style="display:flex;gap:8px;">
                   <button class="btn-eggy btn-green btn-sm" id="btn-resume-quiz">▶️ 繼續上次闖關</button>
                   <button class="btn-eggy btn-pink btn-sm" id="btn-discard-resume">放棄</button>
                 </div>
               </div>`
            : ""
        }

        ${
          freeLocked
            ? `<div style="background:#fff5f5;border:2.5px dashed #fca5a5;border-radius:18px;padding:18px;text-align:center;margin:12px 0;">
                 <div style="font-size:1.25rem;font-weight:900;color:#b91c1c;">🔒 自由冒險模式尚未解鎖</div>
                 <p style="margin:6px 0 0;font-weight:800;color:#7f1d1d;">老師設定須先完成上方「老師的任務」，即可解鎖自由選關冒險喔！</p>
               </div>`
            : `
        <h3 style="margin:0 0 10px;font-weight:900;">🎮 自由冒險・選擇遊戲關卡</h3>
        <div class="mode-grid">
          ${modes
            .map((m) => {
              const isAllowed = allowedModes.includes(m.id);
              return `
            <div class="mode-card ${state.selectedMode === m.id ? "selected" : ""} ${isAllowed ? "" : "locked"}" data-mode="${m.id}">
              <div class="mode-icon">${m.icon}</div>
              <div class="mode-title">${m.title}${isAllowed ? "" : " 🔒"}</div>
              <div class="mode-desc">${isAllowed ? m.desc : "老師尚未開放此關卡"}</div>
            </div>
          `;
            })
            .join("")}
        </div>

        <h3 style="margin:0 0 10px;font-weight:900;">📚 選擇年級、課別與要考的生字</h3>
        <div class="filter-tabs" style="margin-bottom:8px;">
          <button class="filter-tab ${state.selectedGradeMenu === "g5" ? "active" : ""}" data-grade-menu="g5">🌟 五年級（南一版）</button>
          <button class="filter-tab ${state.selectedGradeMenu === "g4" ? "active" : ""}" data-grade-menu="g4">🍀 四年級（康軒版）</button>
          <button class="filter-tab ${state.selectedGradeMenu === "basic" ? "active" : ""}" data-grade-menu="basic">🎈 基礎字</button>
        </div>
        ${
          state.selectedGradeMenu !== "basic"
            ? `<div class="filter-tabs" style="margin-bottom:12px;">
                 ${BOOK_GROUPS.filter((g) =>
                   state.selectedGradeMenu === "g5" ? g.id.startsWith("nanyi5") : g.id.startsWith("kang4")
                 )
                   .map((g) => {
                     const ok = allowedGroups.includes(g.id);
                     return `<button class="filter-tab ${state.selectedBookGroup === g.id ? "active" : ""} ${ok ? "" : "locked"}" data-book-group="${g.id}">${g.label}${ok ? "" : " 🔒"}</button>`;
                   })
                   .join("")}
               </div>`
            : ""
        }
        <div class="lesson-grid">
          ${window.HANZI_LESSONS.filter((l) => l.group === state.selectedBookGroup).map((l) => {
            const mCount = (masteredMap[l.id] || []).length;
            return `
            <div class="lesson-card ${state.selectedLessonId === l.id ? "selected" : ""}" data-lesson="${l.id}">
              <div style="font-size:1.1rem;font-weight:900;">${l.badge}</div>
              <div style="font-weight:800;margin:2px 0;">${l.title}</div>
              <div style="font-size:0.78rem;color:#64748b;">${l.items.length} 個字</div>
              ${mCount > 0 ? `<div style="font-size:0.75rem;color:#2b8a3e;font-weight:800;margin-top:2px;">⭐ 已精熟 ${mCount}/${l.items.length}</div>` : ""}
            </div>
          `;
          }).join("")}
        </div>

        ${(() => {
          const curLesson = window.HANZI_LESSONS.find((l) => l.id === state.selectedLessonId) || window.HANZI_LESSONS[0];
          const picked = getSelectedCharsForLesson(curLesson);
          return `
            <div style="background:#f8fafc;border:2.5px solid #cbd5e1;border-radius:18px;padding:14px;margin-bottom:16px;">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
                <strong>🎯 點選【${curLesson.title}】要考的生字（已選 ${picked.length} / ${curLesson.items.length} 字）</strong>
                <div style="display:flex;gap:6px;">
                  <button class="btn-eggy btn-blue btn-sm" id="btn-pick-all">✅ 全選本課</button>
                  <button class="btn-eggy btn-pink btn-sm" id="btn-pick-none">🧹 全部取消</button>
                </div>
              </div>
              <div class="practice-char-list" style="margin-bottom:0;">
                ${curLesson.items
                  .map(
                    (it) => `<button class="char-pill ${picked.includes(it.c) ? "active" : ""}" data-pick-char="${it.c}">${it.c}</button>`
                  )
                  .join("")}
              </div>
            </div>
          `;
        })()}

        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;padding-top:8px;border-top:2px dashed #e2e8f0;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong>本關題數：</strong>
            ${[
              { v: "all", label: "全部已選" },
              { v: 5, label: "5 題" },
              { v: 8, label: "8 題" },
              { v: 12, label: "12 題" },
              { v: 18, label: "18 題" }
            ]
              .map(
                (opt) => `<button class="filter-tab ${String(state.questionCount) === String(opt.v) ? "active" : ""}" data-qcount="${opt.v}">${opt.label}</button>`
              )
              .join("")}
          </div>
          <button class="btn-eggy btn-yellow" id="btn-start-quiz" style="font-size:1.15rem;padding:12px 28px;">🚀 開始闖關！</button>
        </div>`
        }
      </div>
    `;
  }

  function renderQuizView() {
    const q = state.quiz;
    const item = q.items[q.index];
    const activeMode = q.isPkMode ? (q.pkSubMode || "listen") : q.mode;
    const modeLabel =
      q.isPkMode ? "⚔️ 電腦 PK 對戰" : q.mode === "listen" ? "🔊 念讀語詞" : q.mode === "parts" ? "🧩 打散部件" : "🎮 部件拼圖";

    let leftBody = "";
    if (activeMode === "listen") {
      leftBody = `
        <div class="listen-visual">
          <div style="font-size:3rem;">🎧</div>
          <div style="font-size:1.15rem;font-weight:900;color:#b45309;">仔細聽曉臻老師念語詞</div>
          <div style="font-size:0.95rem;color:#78350f;">在右邊手寫板寫出括號 ( ) 裡的國字！</div>
          <button class="btn-eggy btn-yellow btn-sm" id="btn-replay-slow">🐢 再聽一次</button>
        </div>
      `;
    } else if (activeMode === "parts") {
      leftBody = `
        <div class="scattered-box">
          ${q.scatterPositions
            .map(
              (p) =>
                `<span class="part-glyph" style="color:${p.color};left:${p.left};top:${p.top};">${p.text}</span>`
            )
            .join("")}
        </div>
        <div style="margin-top:10px;font-size:0.9rem;color:#64748b;font-weight:700;">觀察上面的打散部件，在右邊寫出正確生字</div>
      `;
    } else {
      leftBody = `
        <div class="puzzle-area">
          <div style="font-weight:800;color:#1d4ed8;background:#dbeafe;padding:4px 12px;border-radius:999px;">
            提示結構：${structLabel(item.struct)}（需 ${item.parts.length} 個部件）
          </div>
          <div class="puzzle-slots struct-${item.struct}">
            ${q.puzzleSlots
              .map(
                (slot, idx) =>
                  `<div class="puzzle-slot ${slot ? "filled" : ""}" data-slot-idx="${idx}">${
                    slot ? slot.text : "?"
                  }</div>`
              )
              .join("")}
          </div>
          <div style="font-size:0.88rem;color:#64748b;font-weight:700;">點擊下方拼圖塊放入格子（點格子可退回）</div>
        </div>
      `;
    }

    let rightPanel = "";
    if (q.mode === "puzzle") {
      rightPanel = `
        <div class="handwrite-panel" style="padding:20px;justify-content:space-between;">
          <div>
            <h3 style="margin:0 0 12px;font-weight:900;">🧩 部件拼圖區</h3>
            <div class="puzzle-tiles">
              ${q.puzzleTiles
                .map(
                  (t) =>
                    `<button class="puzzle-tile ${t.used ? "used" : ""}" data-tile-id="${t.id}">${t.text}</button>`
                )
                .join("")}
            </div>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:24px;">
            <button class="btn-eggy btn-pink btn-sm" id="btn-puzzle-reset">🔄 全部重選</button>
            <button class="btn-eggy btn-blue" id="btn-puzzle-submit">✅ 送出拼圖</button>
          </div>
        </div>
      `;
    } else {
      rightPanel = `
        <div class="handwrite-panel">
          <div class="hw-toolbar">
            <div class="hw-tools-left">
              <button class="hw-tool-btn active" id="tool-pen" title="畫筆">✏️</button>
              <button class="hw-tool-btn" id="tool-eraser" title="橡皮擦">🧽</button>
              <button class="hw-tool-btn" id="tool-undo" title="上一步">↩️</button>
              <button class="hw-tool-btn" id="tool-clear" title="全部清除">🗑️</button>
            </div>
            <button class="hw-recognize-btn" id="btn-recognize">辨識</button>
          </div>
          <div class="hw-canvas-wrap">
            <canvas id="hw-canvas"></canvas>
          </div>
        </div>
      `;
    }

    const pu = q.powerups || { hint: 0, doubleStar: 0, shield: 0 };
    const r1 = q.rival1Pos || 0;
    const r2 = q.rival2Pos || 0;
    const myRank = 1 + (r1 > q.index ? 1 : 0) + (r2 > q.index ? 1 : 0);
    const rankLabel = myRank === 1 ? "🥇 第 1 名領先！" : myRank === 2 ? "🥈 第 2 名追趕中！" : "🥉 第 3 名衝刺！";
    const cheerText = q.completedCurrent
      ? "🎉 太神啦！準備衝向下一個關卡！"
      : q.combo >= 2
      ? `🔥 連勝 ${q.combo} 題！沒人追得上我們！`
      : "加油！寫對就能在賽道往前衝刺喔！";

    const use3dIsland = ["listen", "parts", "puzzle"].includes(q.mode) && window.Game3DBridge?.canUse3D();
    return `
      <div class="game-card ${use3dIsland ? "island3d-quiz-overlay" : ""}" style="padding:18px;">
        <div class="party-hud-bar">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="timer-hud">⏱️ <span id="quiz-timer-val">${formatTimer(state.quizSeconds)}</span></span>
            <span class="rank-pill">${rankLabel}</span>
            <span class="student-cls">${q.lessonTitle} ・ ${modeLabel}</span>
            <span style="font-weight:900;color:#d9480f;">🔥 連勝 ${q.combo}</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            ${use3dIsland ? `<button class="btn-eggy btn-yellow btn-sm" id="btn-quiz-auto-hop">🐾 自動前往平台</button><button class="btn-eggy btn-ghost btn-sm" style="color:#475569;border-color:#cbd5e1;" id="btn-quiz-2d-mode">2D相容</button>` : ""}
            <span style="font-weight:900;">第 ${q.index + 1} / ${q.items.length} 關</span>
            <button class="btn-eggy btn-ghost btn-sm" style="color:#475569;border-color:#cbd5e1;" id="btn-exit-quiz">儲存離開</button>
          </div>
        </div>

        <!-- 蛋仔派對多人競速賽道 / PK 對決條 -->
        ${
          q.isPkMode
            ? `<div class="pk-arena">
                 <div class="pk-side">
                   <div style="display:flex;align-items:center;justify-content:space-between;font-weight:900;">
                     <span>🥚 ${q.studentName}</span>
                     <span style="color:#2563eb;">${q.playerScore || 0} / ${q.items.length}</span>
                   </div>
                   <div class="pk-bar-bg">
                     <div class="pk-bar-player" style="width:${Math.round(((q.playerScore || 0) / q.items.length) * 100)}%"></div>
                   </div>
                 </div>
                 <div class="pk-vs-badge">⚔️ VS</div>
                 <div class="pk-side">
                   <div style="display:flex;align-items:center;justify-content:space-between;font-weight:900;">
                     <span id="pk-cpu-think">🤖 思考中 (${15 - (q.cpuTick || 0)}s)</span>
                     <span id="pk-cpu-score" style="color:#e11d48;">${q.cpuScore || 0} / ${q.items.length}</span>
                   </div>
                   <div class="pk-bar-bg">
                     <div class="pk-bar-cpu" id="pk-cpu-bar" style="width:${Math.round(((q.cpuScore || 0) / q.items.length) * 100)}%"></div>
                   </div>
                 </div>
               </div>`
            : `<div class="eggy-track" title="蛋仔競速闖關賽道">
          ${q.items
            .map((_, idx) => {
              const cls = idx < q.index ? "done" : idx === q.index ? "current" : "";
              const rivalsHere = `${r1 === idx ? "🦖" : ""}${r2 === idx ? "👑" : ""}`;
              return `<div class="track-step ${cls}">
                ${rivalsHere ? `<span class="rival-badge">${rivalsHere}</span>` : ""}
                ${
                  idx === q.index
                    ? `<div class="track-eggy-runner">${window.getAvatarSvg(q.avatar, state.studentProgress?.outfit)}</div>`
                    : idx < q.index
                    ? "✓"
                    : idx + 1
                }
              </div>`;
            })
            .join("")}
          <div class="track-step" style="background:#fff3bf;border-color:#fcc419;">🏁</div>
        </div>`
        }

        <!-- 蛋仔派對道具技能列 -->
        <div class="powerup-bar">
          <strong style="font-size:0.9rem;color:#475569;">🎒 派對技能道具：</strong>
          ${
            q.allowHints !== false
              ? `<button class="powerup-btn" id="pu-hint" ${pu.hint <= 0 ? "disabled" : ""}>🎈 提示氣球 (${pu.hint})</button>`
              : `<span style="font-size:0.85rem;font-weight:800;color:#64748b;">🚫 老師已關閉提示</span>`
          }
          <button class="powerup-btn ${q.doubleActive ? "active-buff" : ""}" id="pu-double" ${pu.doubleStar <= 0 || q.doubleActive ? "disabled" : ""}>⚡ 雙倍金幣星星 (${pu.doubleStar})</button>
          <button class="powerup-btn ${q.shieldActive ? "active-buff" : ""}" id="pu-shield" ${pu.shield <= 0 || q.shieldActive ? "disabled" : ""}>🛡️ 連勝護盾 (${pu.shield})</button>
        </div>

        <div class="quiz-split">
          <div class="prompt-panel">
            <div class="eggy-cheer-strip">
              <div class="eggy-cheer-mini ${q.completedCurrent ? "anim-jump" : ""}">
                ${window.getAvatarSvg(q.avatar, state.studentProgress?.outfit)}
              </div>
              <div style="font-weight:800;font-size:0.95rem;color:#0369a1;">${cheerText}</div>
            </div>
            <div class="prompt-word-row">
              <span class="prompt-blank-text">${makeBlankPrompt(item)}</span>
              <button class="btn-speak" id="btn-speak-main" title="播放語音">🔊</button>
            </div>
            ${leftBody}
          </div>
          ${rightPanel}
        </div>

        <div id="quiz-feedback-area"></div>
      </div>
    `;
  }

  function renderSummaryView() {
    const q = state.quiz;
    const acc = Math.round((q.firstTryCorrect / q.items.length) * 100);
    const badges = state.studentProgress?.badges || [];
    return `
      <div class="game-card" style="text-align:center;">
        ${
          window.Game3DBridge?.canUse3D()
            ? `<div style="position:relative;width:100%;max-width:520px;height:220px;margin:0 auto 12px;border-radius:22px;overflow:hidden;border:4px solid #facc15;box-shadow:0 10px 24px rgba(15,23,42,0.2);">
                 <div id="victory3d-host" style="width:100%;height:100%;"></div>
                 <div style="position:absolute;top:10px;left:12px;background:linear-gradient(90deg,#facc15,#f97316);color:#fff;font-weight:900;padding:4px 12px;border-radius:999px;font-size:0.9rem;box-shadow:0 4px 10px rgba(0,0,0,0.25);">🏆 勝利奪冠・全場最佳 ${q.studentName}</div>
               </div>`
            : `<div style="width:96px;height:96px;margin:0 auto 10px;">${window.getAvatarSvg(q.avatar, state.studentProgress?.outfit)}</div>`
        }
        <h2 class="section-title" style="justify-content:center;">
          ${
            q.isPkMode
              ? (q.playerScore || 0) >= (q.cpuScore || 0)
                ? `🏆 PK 勝利！${q.studentName} 打敗蛋仔大魔王（${q.playerScore} vs ${q.cpuScore}）！`
                : `💪 PK 惜敗（${q.playerScore} vs ${q.cpuScore}）！再挑戰一次一定贏！`
              : "🏆 蛋仔派對闖關成功！恭喜晉級！"
          }
        </h2>
        <p style="font-size:1.1rem;font-weight:700;color:#475569;">
          ${q.studentCls} ${q.studentName} ・ ${q.lessonTitle}（用時 ${formatTimer(state.quizSeconds)}）
        </p>

        <!-- 蛋仔派對頒獎台 -->
        <div class="podium-wrap">
          <div class="podium-col">
            <div style="font-size:1.8rem;">🦖</div>
            <div style="font-size:0.82rem;font-weight:800;">藍恐龍</div>
            <div class="podium-block podium-2">🥈 第2名</div>
          </div>
          <div class="podium-col">
            <div style="width:52px;height:52px;">${window.getAvatarSvg(q.avatar, state.studentProgress?.outfit)}</div>
            <div style="font-size:0.9rem;font-weight:900;color:#d9480f;">${q.studentName}</div>
            <div class="podium-block podium-1">🥇 冠軍</div>
          </div>
          <div class="podium-col">
            <div style="font-size:1.8rem;">👑</div>
            <div style="font-size:0.82rem;font-weight:800;">粉紅公主</div>
            <div class="podium-block podium-3">🥉 第3名</div>
          </div>
        </div>
        <div style="display:flex;justify-content:center;gap:18px;flex-wrap:wrap;margin:20px 0;">
          <div style="background:#fff9db;border:3px solid #ffd43b;border-radius:20px;padding:14px 24px;">
            <div style="font-size:0.9rem;font-weight:800;color:#b45309;">一次寫對率</div>
            <div style="font-size:2rem;font-weight:900;">${acc}%</div>
          </div>
          <div style="background:#e7f5ff;border:3px solid #74c0fc;border-radius:20px;padding:14px 24px;">
            <div style="font-size:0.9rem;font-weight:800;color:#1971c2;">獲得星星</div>
            <div style="font-size:2rem;font-weight:900;">⭐ +${q.starsEarned}</div>
          </div>
          <div style="background:#fff3bf;border:3px solid #fcc419;border-radius:20px;padding:14px 24px;">
            <div style="font-size:0.9rem;font-weight:800;color:#d9480f;">獲得金幣</div>
            <div style="font-size:2rem;font-weight:900;">🪙 +${q.coinsEarned || 0}</div>
          </div>
          <div style="background:#f3f0ff;border:3px solid #b197fc;border-radius:20px;padding:14px 24px;">
            <div style="font-size:0.9rem;font-weight:800;color:#6741d9;">獲得經驗值</div>
            <div style="font-size:2rem;font-weight:900;">⚡ +${q.expEarned || 0}</div>
          </div>
          <div style="background:#ffe3e3;border:3px solid #ffa8a8;border-radius:20px;padding:14px 24px;">
            <div style="font-size:0.9rem;font-weight:800;color:#c92a2a;">本次錯字數</div>
            <div style="font-size:2rem;font-weight:900;">${q.errors.length} 字</div>
          </div>
        </div>

        ${(() => {
          const hasNextStage = q.taskId && q.taskStages && (q.stageIndex || 0) + 1 < q.taskStages.length;
          if (!hasNextStage) return "";
          const nextMode = q.taskStages[q.stageIndex + 1];
          const nextLabel = nextMode === "listen" ? "念讀語詞" : nextMode === "parts" ? "打散部件" : nextMode === "puzzle" ? "部件拼圖" : "電腦 PK";
          return `
            <div style="background:linear-gradient(135deg,#e0f2fe,#fef3c7);border:3px solid #38bdf8;border-radius:20px;padding:16px;margin:14px auto;max-width:560px;">
              <div style="font-size:1.15rem;font-weight:900;color:#1e3a8a;margin-bottom:8px;">
                🎯 任務尚未結束！接下來還有第 ${q.stageIndex + 2} / ${q.taskStages.length} 關【${nextLabel}】
              </div>
              <button class="btn-eggy btn-blue" id="btn-next-task-stage" style="font-size:1.12rem;padding:12px 26px;">
                ➡️ 進入下一關（${nextLabel}）！
              </button>
            </div>
          `;
        })()}

        <!-- 蛋仔太空盲盒獎勵 -->
        <div class="gacha-box">
          <div style="font-size:1.15rem;font-weight:900;color:#7048e8;margin-bottom:8px;">🎁 蛋仔太空盲盒抽獎</div>
          ${
            state.gachaReward
              ? `<div style="font-size:1.3rem;font-weight:900;color:#c2255c;margin:8px 0;">🎉 恭喜抽中：【${state.gachaReward}】！</div>`
              : `<button class="btn-eggy btn-pink" id="btn-open-gacha">🎁 免費開啟過關盲盒！</button>`
          }
          ${
            badges.length > 0
              ? `<div class="badge-collection">
                   ${badges.map((b) => `<span class="party-badge-pill">${b}</span>`).join("")}
                 </div>`
              : ""
          }
        </div>

        ${
          q.errors.length > 0
            ? `<div style="margin:16px auto;max-width:600px;background:#fff5f5;border:2px solid #ffc9c9;border-radius:18px;padding:14px;">
                 <strong>📝 本次錯字（錯一次即收錄練習）：</strong>
                 <div style="margin-top:8px;">
                   ${q.errors.map((e) => `<span class="err-chip">${e.c}（${e.w}）</span>`).join("")}
                 </div>
               </div>`
            : `<div style="margin:16px auto;font-weight:900;color:#2b8a3e;font-size:1.15rem;">✨ 全部一次過關！沒有任何錯字！</div>`
        }

        <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin-top:22px;">
          ${
            q.errors.length > 0
              ? `<button class="btn-eggy btn-green" id="btn-gen-session-ws">🖨️ 產生本次錯字學習單</button>`
              : ""
          }
          <button class="btn-eggy btn-blue" id="btn-back-setup">🔄 再玩一關</button>
          <button class="btn-eggy btn-yellow" id="btn-back-home">🏠 回首頁</button>
        </div>
      </div>
    `;
  }

  function renderWorksheetView() {
    const stu = state.students.find((s) => s.id === state.worksheetStudentId) || state.currentStudent;
    const errors = state.worksheetCustomErrors || getStudentErrors(stu.id);
    const today = new Date().toLocaleDateString("zh-TW");

    return `
      <div class="game-card">
        <div class="no-print" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <h2 class="section-title" style="margin:0;">📝 個別錯字練習學習單</h2>
          <div style="display:flex;gap:10px;">
            <button class="btn-eggy btn-green" id="btn-print-ws">🖨️ 列印學習單 (A4)</button>
            <button class="btn-eggy btn-blue" id="btn-ws-back">⬅️ 返回</button>
          </div>
        </div>

        <div class="no-print ws-controls">
          <label class="ws-control-item">
            生字描紅：
            <select id="ws-char-trace-sel">
              ${[0, 1, 2, 3, 4].map((n) => `<option value="${n}" ${state.wsCharTraceCount === n ? "selected" : ""}>${n} 次</option>`).join("")}
            </select>
          </label>
          <label class="ws-control-item">
            生字自寫：
            <select id="ws-char-blank-sel">
              ${[0, 2, 3, 4, 5, 6, 8, 10].map((n) => `<option value="${n}" ${state.wsCharBlankCount === n ? "selected" : ""}>${n} 次</option>`).join("")}
            </select>
          </label>
          <label class="ws-control-item">
            常見語詞描寫：
            <select id="ws-word-trace-sel">
              ${[0, 1, 2, 3, 4].map((n) => `<option value="${n}" ${state.wsWordTraceCount === n ? "selected" : ""}>${n} 次</option>`).join("")}
            </select>
          </label>
          <label class="ws-control-item">
            語詞自寫：
            <select id="ws-word-blank-sel">
              ${[0, 1, 2, 3, 4].map((n) => `<option value="${n}" ${state.wsWordBlankCount === n ? "selected" : ""}>${n} 次</option>`).join("")}
            </select>
          </label>
          <label class="ws-control-item">
            書寫格子大小：
            <select id="ws-box-size-sel">
              ${[
                { v: 46, label: "緊湊 (46px)" },
                { v: 58, label: "標準 (58px)" },
                { v: 72, label: "加大 (72px)" },
                { v: 88, label: "特大 (88px)" },
                { v: 104, label: "超大特教版 (104px)" }
              ].map((o) => `<option value="${o.v}" ${(state.wsBoxSize || 58) === o.v ? "selected" : ""}>${o.label}</option>`).join("")}
            </select>
          </label>
        </div>

        <div class="worksheet-sheet" style="--ws-cell-size:${state.wsBoxSize || 58}px;">
          <div class="ws-header">
            <div>
              <div style="font-size:1.4rem;font-weight:900;">🥚 蛋仔派對・國語生字錯字複習學習單</div>
              <div style="font-size:0.95rem;margin-top:4px;">${state.worksheetTitle || "個人專屬錯字訂正練習"}</div>
            </div>
            <div style="text-align:right;font-weight:800;">
              <div>班級：${stu.cls}　姓名：${stu.name}</div>
              <div style="font-size:0.85rem;color:#475569;">日期：${today}</div>
            </div>
          </div>

          ${
            errors.length === 0
              ? `<p style="text-align:center;padding:30px;font-weight:800;">目前沒有錯字紀錄，太棒了！</p>`
              : errors
                  .map(
                    (err) => `
              <div class="ws-row">
                <div class="ws-info">
                  <div class="ws-char-main">${err.c}</div>
                  <div class="ws-zhuyin">${err.z || ""}</div>
                  <div class="ws-word">${err.w || ""}</div>
                  <div style="font-size:0.75rem;color:#64748b;">${(err.parts || []).join(" + ")}</div>
                  ${err.count ? `<div class="ws-err-badge">錯 ${err.count} 次</div>` : ""}
                </div>
                <div>
                  <div class="ws-boxes">
                    ${Array.from({ length: state.wsCharTraceCount }, () => `<div class="ws-grid-box trace">${err.c}</div>`).join("")}
                    ${Array.from({ length: state.wsCharBlankCount }, () => `<div class="ws-grid-box"></div>`).join("")}
                  </div>
                  <div class="ws-word-line">
                    <span>語詞練習（${err.w || err.c}）：</span>
                    ${Array.from(
                      { length: state.wsWordTraceCount },
                      () =>
                        `<span class="ws-word-group">${Array.from(err.w || err.c)
                          .map((ch) => `<span class="ws-grid-box ws-word-box trace">${ch}</span>`)
                          .join("")}</span>`
                    ).join("")}
                    ${Array.from(
                      { length: state.wsWordBlankCount },
                      () =>
                        `<span class="ws-word-group">${Array.from(err.w || err.c)
                          .map(() => `<span class="ws-grid-box ws-word-box"></span>`)
                          .join("")}</span>`
                    ).join("")}
                    <span>☐ 已訂正</span>
                  </div>
                </div>
              </div>
            `
                  )
                  .join("")
          }
        </div>
      </div>
    `;
  }

  function renderPracticeView() {
    const lesson = window.HANZI_LESSONS.find((l) => l.id === state.practiceLessonId) || window.HANZI_LESSONS[0];
    const items = lesson.items;
    const idx = Math.min(state.practiceCharIdx, items.length - 1);
    const item = items[idx];

    return `
      <div class="game-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h2 class="section-title" style="margin:0;">✏️ 生字自由練習區</h2>
          <button class="btn-eggy btn-blue btn-sm" id="btn-practice-back">⬅️ 返回選單</button>
        </div>

        <div class="filter-tabs" style="margin-bottom:8px;">
          ${BOOK_GROUPS.map(
            (g) => `<button class="filter-tab ${state.practiceBookGroup === g.id ? "active" : ""}" data-prac-group="${g.id}">${g.label}</button>`
          ).join("")}
        </div>
        <div class="filter-tabs">
          ${window.HANZI_LESSONS.filter((l) => l.group === state.practiceBookGroup).map(
            (l) => `<button class="filter-tab ${state.practiceLessonId === l.id ? "active" : ""}" data-prac-lesson="${l.id}">${l.title}</button>`
          ).join("")}
        </div>

        <div class="practice-char-list">
          ${items
            .map(
              (it, i) => `<button class="char-pill ${i === idx ? "active" : ""}" data-prac-idx="${i}">${it.c}</button>`
            )
            .join("")}
        </div>

        <div class="quiz-split">
          <div class="prompt-panel">
            <div style="font-family:var(--font-kai);font-size:5.5rem;line-height:1.1;color:#1e293b;">${item.c}</div>
            <div style="font-size:1.25rem;font-weight:900;color:#2563eb;margin:6px 0;">${item.z}</div>
            <div class="prompt-word-row" style="margin-bottom:12px;">
              <span style="font-size:1.4rem;font-weight:900;">語詞：${item.w}</span>
              <button class="btn-speak" id="btn-prac-speak" title="播放語音">🔊</button>
            </div>
            <div style="background:#fff;border:2px solid #cbd5e1;border-radius:14px;padding:8px 16px;font-weight:800;color:#475569;">
              部件拆解：${item.parts.join(" ＋ ")}（${structLabel(item.struct)}）
            </div>
            <div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
              <button class="btn-eggy ${state.practiceMode === "stroke" ? "btn-blue" : "btn-ghost"} btn-sm" style="${state.practiceMode !== "stroke" ? "color:#475569;border-color:#cbd5e1;" : ""}" data-prac-mode="stroke">✍️ 筆順引導跟寫</button>
              <button class="btn-eggy ${state.practiceMode === "freehand" ? "btn-blue" : "btn-ghost"} btn-sm" style="${state.practiceMode !== "freehand" ? "color:#475569;border-color:#cbd5e1;" : ""}" data-prac-mode="freehand">🖌️ 自由手寫辨識</button>
            </div>
            ${
              state.practiceMode === "freehand"
                ? `<div style="margin-top:10px;">
                     <button class="btn-eggy ${state.practiceTrace ? "btn-yellow" : "btn-pink"} btn-sm" id="btn-toggle-trace">
                       ${state.practiceTrace ? "👁️ 描紅底字：開啟中" : "🙈 描紅底字：已隱藏"}
                     </button>
                   </div>`
                : ""
            }
          </div>

          ${
            state.practiceMode === "stroke"
              ? `<div class="handwrite-panel" style="padding:16px;align-items:center;">
                   <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:8px;">
                     <button class="btn-eggy btn-yellow btn-sm" id="btn-hw-animate">▶️ 播放筆順動畫</button>
                     <button class="btn-eggy btn-green btn-sm" id="btn-hw-quiz">✍️ 開始筆順跟寫</button>
                   </div>
                   <div class="stroke-writer-box" id="hanzi-writer-box"></div>
                   <div style="font-size:0.88rem;color:#64748b;font-weight:700;">依照筆順一筆一畫跟著寫，寫錯會閃爍提示下一筆喔！</div>
                 </div>`
              : `<div class="handwrite-panel">
                   <div class="hw-toolbar">
                     <div class="hw-tools-left">
                       <button class="hw-tool-btn active" id="tool-pen" title="畫筆">✏️</button>
                       <button class="hw-tool-btn" id="tool-eraser" title="橡皮擦">🧽</button>
                       <button class="hw-tool-btn" id="tool-undo" title="上一步">↩️</button>
                       <button class="hw-tool-btn" id="tool-clear" title="全部清除">🗑️</button>
                     </div>
                     <button class="hw-recognize-btn" id="btn-prac-recognize">辨識練習</button>
                   </div>
                   <div class="hw-canvas-wrap">
                     <canvas id="hw-canvas"></canvas>
                   </div>
                 </div>`
          }
        </div>

        <div id="prac-feedback-area">
          ${
            state.practiceFeedback
              ? `<div class="feedback-banner ${state.practiceFeedback.ok ? "feedback-ok" : "feedback-err"}">
                   <span>${state.practiceFeedback.msg}</span>
                 </div>`
              : ""
          }
        </div>
      </div>
    `;
  }

  function renderErrorPracticeView() {
    const s = state.currentStudent;
    const errors = getStudentErrors(s.id);

    if (errors.length === 0) {
      return `
        <div class="game-card" style="text-align:center;">
          <h2 class="section-title" style="justify-content:center;">🎯 錯次練習區</h2>
          <p style="font-size:1.15rem;font-weight:800;color:#2b8a3e;padding:20px 0;">
            ✨ ${s.name} 目前沒有任何錯字紀錄！太棒了！
          </p>
          <button class="btn-eggy btn-blue" id="btn-err-back">⬅️ 返回選單</button>
        </div>
      `;
    }

    const idx = Math.min(state.errorPracticeIdx, errors.length - 1);
    const err = errors[idx];
    const isFixed = !!state.errorFixedChars[err.c];

    return `
      <div class="game-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h2 class="section-title" style="margin:0;">🎯 錯次練習區（依錯誤次數排序）</h2>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn-eggy btn-green btn-sm" id="btn-err-print-ws">🖨️ 列印錯字學習單</button>
            <button class="btn-eggy btn-blue btn-sm" id="btn-err-back">⬅️ 返回選單</button>
          </div>
        </div>

        <div class="practice-char-list">
          ${errors
            .map(
              (e, i) => `
            <button class="char-pill ${i === idx ? "active" : ""} ${state.errorFixedChars[e.c] ? "fixed" : ""}" data-err-idx="${i}">
              ${e.c}
              <span class="mistake-count-tag">${state.errorFixedChars[e.c] ? "✓" : `錯${e.count}次`}</span>
            </button>
          `
            )
            .join("")}
        </div>

        <div class="quiz-split">
          <div class="prompt-panel">
            <div style="background:#ffe3e3;color:#c92a2a;font-weight:900;padding:4px 14px;border-radius:999px;margin-bottom:8px;">
              累計錯誤 ${err.count} 次 ${isFixed ? "・✅ 本次已訂正" : ""}
            </div>
            <div class="prompt-word-row">
              <span class="prompt-blank-text">${makeBlankPrompt(err)}</span>
              <button class="btn-speak" id="btn-err-speak" title="播放語音">🔊</button>
            </div>
            <div style="font-size:1.1rem;font-weight:800;color:#475569;margin-bottom:10px;">
              注音：${err.z || "—"}　｜　部件：${(err.parts || []).join(" ＋ ")}
            </div>
            <div>
              <button class="btn-eggy ${state.practiceTrace ? "btn-yellow" : "btn-pink"} btn-sm" id="btn-toggle-err-trace">
                ${state.practiceTrace ? "👁️ 描紅輔助：開啟中" : "🙈 描紅輔助：關閉（挑戰盲寫）"}
              </button>
            </div>
          </div>

          <div class="handwrite-panel">
            <div class="hw-toolbar">
              <div class="hw-tools-left">
                <button class="hw-tool-btn active" id="tool-pen" title="畫筆">✏️</button>
                <button class="hw-tool-btn" id="tool-eraser" title="橡皮擦">🧽</button>
                <button class="hw-tool-btn" id="tool-undo" title="上一步">↩️</button>
                <button class="hw-tool-btn" id="tool-clear" title="全部清除">🗑️</button>
              </div>
              <button class="hw-recognize-btn" id="btn-err-recognize">辨識訂正</button>
            </div>
            <div class="hw-canvas-wrap">
              <canvas id="hw-canvas"></canvas>
            </div>
          </div>
        </div>

        <div id="err-feedback-area">
          ${
            state.practiceFeedback
              ? `<div class="feedback-banner ${state.practiceFeedback.ok ? "feedback-ok" : "feedback-err"}">
                   <span>${state.practiceFeedback.msg}</span>
                 </div>`
              : ""
          }
        </div>
      </div>
    `;
  }

  function renderEggyRoomView() {
    const s = state.currentStudent;
    const prog = state.studentProgress || {};
    const outfit = prog.outfit || { hat: "", face: "", aura: "" };
    const unlocked = prog.unlockedItems || ["hat_crown", "face_blush"];
    const coins = s.coins || 0;

    const isShop = state.roomTab === "shop";
    const visibleItems = window.EGGY_WARDROBE.filter((item) => {
      const isOwned = unlocked.includes(item.id) || item.price === 0;
      return isShop ? item.price > 0 : isOwned;
    });

    return `
      <div class="game-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:16px;">
          <h2 class="section-title" style="margin:0;">${isShop ? `🛍️ 蛋仔服裝商店` : `👗 ${s.name} 的我的更衣室`}</h2>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span style="background:#fff3bf;border:2px solid #fcc419;border-radius:999px;padding:6px 14px;font-weight:900;">🪙 我的金幣：${coins}</span>
            <button class="btn-eggy ${!isShop ? "btn-pink" : "btn-ghost"} btn-sm" style="${isShop ? "color:#475569;border-color:#cbd5e1;" : ""}" id="btn-tab-wardrobe">👗 我的更衣室</button>
            <button class="btn-eggy ${isShop ? "btn-yellow" : "btn-ghost"} btn-sm" style="${!isShop ? "color:#475569;border-color:#cbd5e1;" : ""}" id="btn-tab-shop">🛍️ 服裝商店</button>
            <button class="btn-eggy btn-blue btn-sm" id="btn-room-back">⬅️ 返回大廳</button>
          </div>
        </div>

        <div class="eggy-room-grid">
          <div class="eggy-room-stage">
            <div class="eggy-speech-bubble" id="eggy-speech">${state.eggySpeech}</div>
            ${
              window.Game3DBridge?.canUse3D()
                ? `<div id="wardrobe3d-host" style="width:100%;height:260px;border-radius:20px;overflow:hidden;margin-bottom:10px;border:3px solid #fbcfe8;"></div>`
                : `<div class="eggy-stage-avatar ${state.eggyAnim}" id="eggy-stage-avatar" title="點我互動！">
                     ${window.getAvatarSvg(s.avatar, outfit)}
                   </div>`
            }
            <div style="font-weight:900;font-size:1.1rem;margin-bottom:12px;">${s.cls} ${s.name} 的蛋仔</div>
            <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
              <button class="btn-eggy btn-yellow btn-sm" data-eggy-act="roll">🌀 滾蛋衝刺</button>
              <button class="btn-eggy btn-blue btn-sm" data-eggy-act="jump">⬆️ 跳躍撲擊</button>
              <button class="btn-eggy btn-pink btn-sm" data-eggy-act="dance">💃 派對熱舞</button>
              <button class="btn-eggy btn-green btn-sm" data-eggy-act="pet">🤗 摸摸蛋仔</button>
            </div>
          </div>

          <div>
            <h3 style="margin:0 0 10px;font-weight:900;">
              ${isShop ? "🛍️ 金幣服裝商店（用答對賺的金幣購買新造型！）" : "👗 已擁有的服裝與配件（點擊即可穿戴或卸下）"}
            </h3>
            <div class="wardrobe-grid">
              ${visibleItems.map((item) => {
                const isOwned = unlocked.includes(item.id) || item.price === 0;
                const isEquipped = outfit[item.slot] === item.id;
                return `
                  <div class="wardrobe-item ${isEquipped ? "equipped" : ""}" data-wardrobe-id="${item.id}">
                    <div style="font-size:2.3rem;">${item.icon}</div>
                    <strong style="font-size:0.92rem;">${item.name}</strong>
                    <span style="font-size:0.78rem;font-weight:800;color:${
                      isEquipped ? "#d6336c" : isOwned ? "#2b8a3e" : "#d9480f"
                    };">
                      ${
                        isShop
                          ? isOwned
                            ? isEquipped
                              ? "✅ 已購買（穿戴中）"
                              : "✅ 已購買（點擊試穿）"
                            : `🛒 🪙 ${item.price} 金幣購買`
                          : isEquipped
                          ? "✅ 穿戴中（點擊卸下）"
                          : "✨ 點擊穿戴"
                      }
                    </span>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderTeacherView() {
    if (!state.teacherUnlocked) {
      return `
        <div class="game-card" style="max-width:460px;margin:30px auto;text-align:center;">
          <h2 class="section-title" style="justify-content:center;">👩‍🏫 老師管理後台</h2>
          <p style="color:#64748b;font-weight:700;">請輸入老師密碼（預設：1234）</p>
          <input type="password" id="teacher-pin" placeholder="請輸入密碼" value="1234"
            style="width:100%;padding:12px 16px;font-size:1.1rem;border-radius:14px;border:2px solid #cbd5e1;margin-bottom:14px;text-align:center;" />
          <div style="display:flex;justify-content:center;gap:10px;">
            <button class="btn-eggy btn-blue" id="btn-teacher-login">進入老師端</button>
            <button class="btn-eggy btn-pink" id="btn-teacher-cancel">返回學生端</button>
          </div>
        </div>
      `;
    }

    const selectedStu = state.students.find((s) => s.id === state.teacherSelectedStudentId);
    const stuSessions = selectedStu
      ? state.results.filter((r) => r.studentId === selectedStu.id).slice().reverse()
      : [];
    const ts = state.teacherSettings || DEFAULT_TEACHER_SETTINGS;
    const modeLabelMap = { listen: "🔊 念讀語詞", parts: "🧩 打散部件", puzzle: "🎮 部件拼圖", pk: "⚔️ 電腦 PK" };

    return `
      <div class="game-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h2 class="section-title" style="margin:0;">👩‍🏫 老師端：任務派發・快速開始・任務追蹤</h2>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn-eggy btn-green btn-sm" id="btn-export-csv">📥 匯出 CSV 成績</button>
            <button class="btn-eggy btn-pink btn-sm" id="btn-clear-results">🗑️ 清除測驗紀錄</button>
            <button class="btn-eggy btn-blue btn-sm" id="btn-back-student">🎓 回學生端</button>
          </div>
        </div>

        <div class="teacher-tabs">
          <button class="teacher-tab ${state.teacherTab === "assign" ? "active" : ""}" data-t-tab="assign">📋 派發任務與範本</button>
          <button class="teacher-tab ${state.teacherTab === "quickstart" ? "active" : ""}" data-t-tab="quickstart">⚡ 快速開始與常用設定</button>
          <button class="teacher-tab ${state.teacherTab === "tracking" ? "active" : ""}" data-t-tab="tracking">📊 任務追蹤與成績分析</button>
          <button class="teacher-tab ${state.teacherTab === "config" ? "active" : ""}" data-t-tab="config">⚙️ 自由冒險權限與同步</button>
        </div>

        ${(() => {
          if (state.teacherTab === "assign") {
            const draft = state.teacherTaskDraft;
            const groupLessons = window.HANZI_LESSONS.filter((l) => l.group === draft.group);
            const templates = ts.taskTemplates || [];
            return `
              <div style="background:#f8fafc;border:3px solid #93c5fd;border-radius:20px;padding:16px;margin-bottom:18px;">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
                  <h3 style="margin:0;font-weight:900;color:#1e3a8a;">📋 安排學生遊戲任務</h3>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    ${
                      ts.lastTaskConfig
                        ? `<button class="btn-eggy btn-yellow btn-sm" id="btn-copy-last-task">📋 複製上一堂課任務</button>`
                        : ""
                    }
                    ${
                      state.assignedTasks.length > 0
                        ? `<button class="btn-eggy btn-pink btn-sm" id="btn-clear-all-tasks">🗑️ 一鍵取消全部任務</button>`
                        : ""
                    }
                  </div>
                </div>

                ${
                  templates.length > 0
                    ? `<div style="margin-bottom:12px;padding:8px 12px;background:#fff;border-radius:12px;border:1.5px solid #cbd5e1;">
                         <strong style="font-size:0.88rem;">📂 套用已存範本：</strong>
                         ${templates
                           .map(
                             (tpl) => `
                           <span style="display:inline-flex;align-items:center;gap:4px;margin:2px;">
                             <button class="btn-eggy btn-blue btn-sm" data-load-tpl="${tpl.id}">${tpl.name}</button>
                             <button class="btn-eggy btn-pink btn-sm" data-del-tpl="${tpl.id}" style="padding:3px 7px;">✕</button>
                           </span>`
                           )
                           .join("")}
                       </div>`
                    : ""
                }

                <!-- 1. 指派對象 -->
                <div style="margin-bottom:12px;">
                  <strong style="display:block;margin-bottom:6px;">1️⃣ 指派對象（全班／小組／多名學生）：</strong>
                  <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:6px;">
                    ${[
                      { v: "all5", label: "🌟 全體五年級" },
                      { v: "all4", label: "🍀 全體四年級" },
                      { v: "all", label: "👥 全體學生" },
                      { v: "multi", label: "🎯 勾選多名學生／小組" }
                    ]
                      .map(
                        (opt) => `<button class="filter-tab ${draft.targetMode === opt.v ? "active" : ""}" data-task-tmode="${opt.v}">${opt.label}</button>`
                      )
                      .join("")}
                  </div>
                  ${
                    draft.targetMode === "multi"
                      ? `<div style="background:#fff;border:1.5px solid #cbd5e1;border-radius:12px;padding:10px;">
                           <div style="display:flex;gap:6px;margin-bottom:6px;flex-wrap:wrap;">
                             <button class="btn-eggy btn-blue btn-sm" id="btn-stu-pick-all">全選</button>
                             <button class="btn-eggy btn-green btn-sm" id="btn-stu-pick-g5">五年級組</button>
                             <button class="btn-eggy btn-yellow btn-sm" id="btn-stu-pick-g4">四年級組</button>
                             <button class="btn-eggy btn-pink btn-sm" id="btn-stu-pick-none">清除</button>
                           </div>
                           <div class="stu-check-grid">
                             ${state.students
                               .map((st) => {
                                 const chk = (draft.targetStudentIds || []).includes(st.id);
                                 return `<button class="stu-check-pill ${chk ? "checked" : ""}" data-task-stu="${st.id}">${chk ? "☑" : "☐"} ${st.cls} ${st.name}</button>`;
                               })
                               .join("")}
                           </div>
                         </div>`
                      : ""
                  }
                </div>

                <!-- 2. 年級、版本、課次及自訂生字 -->
                <div style="margin-bottom:12px;">
                  <strong style="display:block;margin-bottom:6px;">2️⃣ 選擇年級、版本、課次與自訂生字：</strong>
                  <div class="filter-tabs" style="margin-bottom:8px;">
                    ${BOOK_GROUPS.map(
                      (g) => `<button class="filter-tab ${draft.group === g.id ? "active" : ""}" data-task-group="${g.id}">${g.label}</button>`
                    ).join("")}
                  </div>
                  <div class="practice-char-list" style="margin-bottom:8px;">
                    ${groupLessons
                      .map((l) => {
                        const checked = draft.lessonIds.includes(l.id);
                        return `<button class="filter-tab ${checked ? "active" : ""}" data-task-lesson="${l.id}" style="border-radius:14px;">
                          ${checked ? "☑" : "☐"} ${l.title} (${l.items.map((i) => i.c).join("")})
                        </button>`;
                      })
                      .join("")}
                  </div>
                  <label style="display:block;font-weight:800;font-size:0.9rem;">
                    ✏️ 自訂生字補充（可直接輸入國字，例如「訪購諸」）：
                    <input type="text" id="task-custom-chars" value="${draft.customChars || ""}" placeholder="選填：輸入要額外加入或單獨測驗的國字"
                      style="width:100%;max-width:420px;padding:7px 12px;border-radius:10px;border:2px solid #cbd5e1;font-weight:800;margin-top:4px;" />
                  </label>
                </div>

                <!-- 3. 測驗關卡複選與順序設定 -->
                <div style="margin-bottom:12px;">
                  <strong style="display:block;margin-bottom:6px;">3️⃣ 生字測驗關卡複選與關卡順序：</strong>
                  <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
                    ${["listen", "parts", "puzzle", "pk"]
                      .map((m) => {
                        const on = (draft.stages || []).includes(m);
                        return `<button class="filter-tab ${on ? "active" : ""}" data-task-stage="${m}">${on ? "☑" : "☐"} ${modeLabelMap[m]}</button>`;
                      })
                      .join("")}
                  </div>
                  <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
                    <span style="font-size:0.86rem;font-weight:800;color:#475569;">關卡執行順序：</span>
                    ${(draft.stages || [])
                      .map(
                        (m, idx) => `
                        <span style="display:inline-flex;align-items:center;gap:4px;background:#fff;border:1.5px solid #93c5fd;border-radius:10px;padding:4px 8px;font-weight:800;font-size:0.85rem;">
                          ${idx + 1}. ${modeLabelMap[m]}
                          ${idx > 0 ? `<button class="btn-eggy btn-ghost btn-sm" data-stage-up="${idx}" style="padding:1px 6px;">◀</button>` : ""}
                          ${idx < draft.stages.length - 1 ? `<button class="btn-eggy btn-ghost btn-sm" data-stage-down="${idx}" style="padding:1px 6px;">▶</button>` : ""}
                        </span>`
                      )
                      .join("")}
                  </div>
                </div>

                <!-- 4. 詳細參數（題數、順序、場景、難度、提示、訂正、評量類型、日期） -->
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-bottom:12px;background:#fff;padding:12px;border-radius:14px;border:1.5px solid #cbd5e1;">
                  <label style="font-weight:800;font-size:0.88rem;">每關題數：
                    <select id="task-qcount-sel" style="width:100%;padding:6px;border-radius:8px;border:1.5px solid #cbd5e1;font-weight:700;margin-top:4px;">
                      <option value="all" ${draft.questionsPerStage === "all" ? "selected" : ""}>全部已選生字</option>
                      ${[3, 4, 5, 8, 10, 12].map((n) => `<option value="${n}" ${String(draft.questionsPerStage) === String(n) ? "selected" : ""}>每關 ${n} 題</option>`).join("")}
                    </select>
                  </label>
                  <label style="font-weight:800;font-size:0.88rem;">生字出題順序：
                    <select id="task-order-sel" style="width:100%;padding:6px;border-radius:8px;border:1.5px solid #cbd5e1;font-weight:700;margin-top:4px;">
                      <option value="random" ${draft.charOrder === "random" ? "selected" : ""}>🔀 隨機出題</option>
                      <option value="sequential" ${draft.charOrder === "sequential" ? "selected" : ""}>🔢 依課次生字順序</option>
                      <option value="error_first" ${draft.charOrder === "error_first" ? "selected" : ""}>🎯 個人錯字優先</option>
                    </select>
                  </label>
                  <label style="font-weight:800;font-size:0.88rem;">遊戲場景：
                    <select id="task-scene-sel" style="width:100%;padding:6px;border-radius:8px;border:1.5px solid #cbd5e1;font-weight:700;margin-top:4px;">
                      ${GAME_SCENES.map((sc) => `<option value="${sc.id}" ${draft.scene === sc.id ? "selected" : ""}>${sc.icon} ${sc.name}</option>`).join("")}
                    </select>
                  </label>
                  <label style="font-weight:800;font-size:0.88rem;">難度模式（特教分層）：
                    <select id="task-diff-sel" style="width:100%;padding:6px;border-radius:8px;border:1.5px solid #cbd5e1;font-weight:700;margin-top:4px;">
                      ${DIFFICULTY_LEVELS.map((d) => `<option value="${d.id}" ${draft.difficulty === d.id ? "selected" : ""}>${d.label}</option>`).join("")}
                    </select>
                  </label>
                  <label style="font-weight:800;font-size:0.88rem;">提示功能：
                    <select id="task-hint-sel" style="width:100%;padding:6px;border-radius:8px;border:1.5px solid #cbd5e1;font-weight:700;margin-top:4px;">
                      <option value="1" ${draft.allowHints ? "selected" : ""}>🎈 開啟提示氣球</option>
                      <option value="0" ${!draft.allowHints ? "selected" : ""}>🚫 關閉提示</option>
                    </select>
                  </label>
                  <label style="font-weight:800;font-size:0.88rem;">答錯訂正描寫次數：
                    <select id="task-corr-sel" style="width:100%;padding:6px;border-radius:8px;border:1.5px solid #cbd5e1;font-weight:700;margin-top:4px;">
                      ${[0, 1, 2, 3].map((n) => `<option value="${n}" ${Number(draft.correctionCount) === n ? "selected" : ""}>${n === 0 ? "0 次（免即時描寫）" : `描寫 ${n} 次`}</option>`).join("")}
                    </select>
                  </label>
                  <label style="font-weight:800;font-size:0.88rem;">測驗性質：
                    <select id="task-eval-sel" style="width:100%;padding:6px;border-radius:8px;border:1.5px solid #cbd5e1;font-weight:700;margin-top:4px;">
                      <option value="practice" ${draft.evalType === "practice" ? "selected" : ""}>🌱 練習模式</option>
                      <option value="formal" ${draft.evalType === "formal" ? "selected" : ""}>📝 正式測驗</option>
                    </select>
                  </label>
                  <label style="font-weight:800;font-size:0.88rem;">開始日期（選填）：
                    <input type="date" id="task-start-date" value="${draft.startDate || ""}" style="width:100%;padding:5px;border-radius:8px;border:1.5px solid #cbd5e1;margin-top:4px;" />
                  </label>
                  <label style="font-weight:800;font-size:0.88rem;">完成期限（選填）：
                    <input type="date" id="task-due-date" value="${draft.dueDate || ""}" style="width:100%;padding:5px;border-radius:8px;border:1.5px solid #cbd5e1;margin-top:4px;" />
                  </label>
                </div>

                <!-- 5. 儲存範本 & 一鍵指派 -->
                <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <input type="text" id="task-tpl-name" value="${draft.templateName || ""}" placeholder="範本名稱（如：五上基礎特訓）"
                      style="padding:7px 10px;border-radius:10px;border:2px solid #cbd5e1;font-weight:700;" />
                    <button class="btn-eggy btn-green btn-sm" id="btn-save-tpl">💾 儲存常用範本</button>
                  </div>
                  <button class="btn-eggy btn-blue" id="btn-assign-task" style="font-size:1.05rem;">✅ 一鍵指派任務給學生</button>
                </div>

                ${
                  state.assignedTasks.length > 0
                    ? `<div style="margin-top:14px;padding-top:12px;border-top:2px dashed #cbd5e1;">
                         <strong>📌 已指派任務列表（${state.assignedTasks.length} 項）：</strong>
                         ${state.assignedTasks
                           .map(
                             (t) => `
                           <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;background:#fff;border:1.5px solid #e2e8f0;border-radius:12px;padding:8px 12px;margin-top:6px;">
                             <div style="font-weight:800;font-size:0.9rem;">
                               🎯 [${t.targetLabel}] ${t.title}（${t.charCount}字 ・ ${(t.stages || [t.mode]).map((m) => modeLabelMap[m] || m).join("➜")} ・ ${t.evalType === "formal" ? "正式測驗" : "練習模式"}）
                               ${t.dueDate ? `<span style="color:#d9480f;font-size:0.82rem;">期限：${t.dueDate}</span>` : ""}
                             </div>
                             <div style="display:flex;gap:6px;">
                               <button class="btn-eggy btn-yellow btn-sm" data-task-qr="${t.id}">📱 任務 QR碼</button>
                               <button class="btn-eggy btn-pink btn-sm" data-del-task="${t.id}">🗑️ 取消任務</button>
                             </div>
                           </div>
                         `
                           )
                           .join("")}
                       </div>`
                    : ""
                }
              </div>
            `;
          }

          if (state.teacherTab === "quickstart") {
            const qs = state.quickStartDraft;
            const groupLessons = window.HANZI_LESSONS.filter((l) => l.group === qs.group);
            const presets = ts.studentPresets || {};
            return `
              <div style="background:#f0fdf4;border:3px solid #86efac;border-radius:20px;padding:16px;margin-bottom:18px;">
                <h3 style="margin:0 0 10px;font-weight:900;color:#166534;">⚡ 老師專用・快速開始模式（省略選姓名與角色，直接進關！）</h3>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-bottom:12px;">
                  <label style="font-weight:800;font-size:0.9rem;">選擇學生：
                    <select id="qs-student-sel" style="width:100%;padding:7px;border-radius:10px;border:2px solid #cbd5e1;font-weight:700;margin-top:4px;">
                      ${state.students.map((s) => `<option value="${s.id}" ${qs.studentId === s.id ? "selected" : ""}>${s.cls} ${s.name}</option>`).join("")}
                    </select>
                  </label>
                  <label style="font-weight:800;font-size:0.9rem;">遊戲關卡：
                    <select id="qs-mode-sel" style="width:100%;padding:7px;border-radius:10px;border:2px solid #cbd5e1;font-weight:700;margin-top:4px;">
                      ${["listen", "parts", "puzzle", "pk"].map((m) => `<option value="${m}" ${qs.mode === m ? "selected" : ""}>${modeLabelMap[m]}</option>`).join("")}
                    </select>
                  </label>
                  <label style="font-weight:800;font-size:0.9rem;">遊戲場景：
                    <select id="qs-scene-sel" style="width:100%;padding:7px;border-radius:10px;border:2px solid #cbd5e1;font-weight:700;margin-top:4px;">
                      ${GAME_SCENES.map((sc) => `<option value="${sc.id}" ${qs.scene === sc.id ? "selected" : ""}>${sc.icon} ${sc.name}</option>`).join("")}
                    </select>
                  </label>
                  <label style="font-weight:800;font-size:0.9rem;">操作難度：
                    <select id="qs-diff-sel" style="width:100%;padding:7px;border-radius:10px;border:2px solid #cbd5e1;font-weight:700;margin-top:4px;">
                      ${DIFFICULTY_LEVELS.map((d) => `<option value="${d.id}" ${qs.difficulty === d.id ? "selected" : ""}>${d.label}</option>`).join("")}
                    </select>
                  </label>
                </div>

                <div class="filter-tabs" style="margin-bottom:8px;">
                  ${BOOK_GROUPS.map((g) => `<button class="filter-tab ${qs.group === g.id ? "active" : ""}" data-qs-group="${g.id}">${g.label}</button>`).join("")}
                </div>
                <div class="practice-char-list" style="margin-bottom:10px;">
                  ${groupLessons
                    .map((l) => {
                      const chk = (qs.lessonIds || []).includes(l.id);
                      return `<button class="filter-tab ${chk ? "active" : ""}" data-qs-lesson="${l.id}" style="border-radius:14px;">${chk ? "☑" : "☐"} ${l.title}</button>`;
                    })
                    .join("")}
                </div>
                <label style="display:block;font-weight:800;font-size:0.9rem;margin-bottom:12px;">
                  ✏️ 自訂生字（選填）：
                  <input type="text" id="qs-custom-chars" value="${qs.customChars || ""}" placeholder="例如：訪購諸"
                    style="width:100%;max-width:340px;padding:6px 10px;border-radius:10px;border:2px solid #cbd5e1;font-weight:800;" />
                </label>

                <div style="display:flex;gap:10px;flex-wrap:wrap;">
                  <button class="btn-eggy btn-blue" id="btn-qs-go" style="font-size:1.1rem;padding:10px 24px;">⚡ 直接開始（立即進入學生遊戲）</button>
                  <button class="btn-eggy btn-yellow btn-sm" id="btn-qs-save-preset">💾 儲存此學生的常用設定</button>
                </div>

                ${
                  Object.keys(presets).length > 0
                    ? `<div style="margin-top:16px;padding-top:12px;border-top:2px dashed #86efac;">
                         <strong>⚡ 已儲存的學生常用設定（下次上課一鍵開始）：</strong>
                         <div style="display:grid;gap:8px;margin-top:8px;">
                           ${Object.entries(presets)
                             .map(([sid, p]) => {
                               const st = state.students.find((x) => x.id === sid);
                               if (!st) return "";
                               return `
                                 <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;background:#fff;border:1.5px solid #bbf7d0;border-radius:12px;padding:8px 12px;">
                                   <span style="font-weight:800;">${st.cls} ${st.name} ・ ${modeLabelMap[p.mode] || p.mode} ・ 課別 ${(p.lessonIds || []).join("+") || p.customChars}</span>
                                   <button class="btn-eggy btn-green btn-sm" data-qs-launch-preset="${sid}">⚡ 一鍵開始</button>
                                 </div>`;
                             })
                             .join("")}
                         </div>
                       </div>`
                    : ""
                }
              </div>
            `;
          }

          if (state.teacherTab === "config") {
            const allowedModes = ts.allowedFreeModes || ["listen", "parts", "puzzle", "pk"];
            const allowedGroups = ts.allowedFreeGroups || ["nanyi5a", "nanyi5b", "kang4a", "kang4b", "basic"];
            return `
              <div style="background:#fefce8;border:3px solid #fde047;border-radius:20px;padding:16px;margin-bottom:18px;">
                <h3 style="margin:0 0 12px;font-weight:900;color:#854d0e;">⚙️ 自由冒險權限與跨裝置雲端同步</h3>

                <div style="background:#fff;border-radius:14px;padding:12px;border:1.5px solid #fde68a;margin-bottom:12px;">
                  <strong style="display:block;margin-bottom:6px;">🎮 學生自由探索權限設定：</strong>
                  <label style="font-weight:800;display:block;margin-bottom:10px;">
                    進入時機：
                    <select id="cfg-free-policy" style="padding:6px 10px;border-radius:8px;border:2px solid #cbd5e1;font-weight:700;">
                      <option value="always" ${ts.freeExplorePolicy === "always" ? "selected" : ""}>🌟 隨時可自由探索（與任務並存）</option>
                      <option value="after_tasks" ${ts.freeExplorePolicy === "after_tasks" ? "selected" : ""}>🔒 須先完成「老師的任務」才解鎖自由冒險</option>
                    </select>
                  </label>
                  <div style="margin-bottom:8px;">
                    <strong>開放自由選擇的關卡：</strong>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;">
                      ${["listen", "parts", "puzzle", "pk"]
                        .map((m) => {
                          const on = allowedModes.includes(m);
                          return `<button class="filter-tab ${on ? "active" : ""}" data-cfg-mode="${m}">${on ? "☑" : "☐"} ${modeLabelMap[m]}</button>`;
                        })
                        .join("")}
                    </div>
                  </div>
                  <div>
                    <strong>開放自由選擇的題庫範圍：</strong>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;">
                      ${BOOK_GROUPS.map((g) => {
                        const on = allowedGroups.includes(g.id);
                        return `<button class="filter-tab ${on ? "active" : ""}" data-cfg-group="${g.id}">${on ? "☑" : "☐"} ${g.label}</button>`;
                      }).join("")}
                    </div>
                  </div>
                </div>

                <div style="background:#fff;border-radius:14px;padding:12px;border:1.5px solid #bfdbfe;">
                  <strong style="display:block;margin-bottom:6px;">☁️ 跨裝置同步設定（Firebase Realtime DB / JSON API 或同步 QR 碼）：</strong>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                    <input type="url" id="cfg-cloud-url" value="${ts.cloudSyncUrl || ""}" placeholder="選填：https://你的專案.firebaseio.com/eggy_hanzi.json"
                      style="flex:1;min-width:260px;padding:8px 12px;border-radius:10px;border:2px solid #cbd5e1;font-weight:700;" />
                    <button class="btn-eggy btn-blue btn-sm" id="btn-save-cfg">💾 儲存設定與同步</button>
                    <button class="btn-eggy btn-green btn-sm" id="btn-pull-cloud">🔄 立即從雲端拉取</button>
                    <button class="btn-eggy btn-yellow btn-sm" id="btn-sync-qr">📱 產生全班同步 QR碼</button>
                  </div>
                </div>
              </div>
            `;
          }

          // tracking tab
          return `
            <div style="margin-bottom:18px;">
              <div class="filter-tabs" style="margin-bottom:12px;">
                <button class="filter-tab ${state.trackingTab === "tasks" ? "active" : ""}" data-track-tab="tasks">🎯 教師指定任務追蹤</button>
                <button class="filter-tab ${state.trackingTab === "free" ? "active" : ""}" data-track-tab="free">🚀 學生自由冒險紀錄</button>
              </div>
              ${
                state.trackingTab === "tasks"
                  ? state.assignedTasks.length === 0
                    ? `<p style="color:#64748b;font-weight:800;">尚未指派任何教師任務。</p>`
                    : state.assignedTasks
                        .map((t) => {
                          const targetStus = state.students.filter((stu) => {
                            if (Array.isArray(t.targetStudentIds) && t.targetStudentIds.length > 0) return t.targetStudentIds.includes(stu.id);
                            return t.target === "all" || (t.target === "all5" && stu.grade === 5) || (t.target === "all4" && stu.grade === 4) || t.target === stu.id;
                          });
                          return `
                            <div style="background:#f8fafc;border:2px solid #bfdbfe;border-radius:16px;padding:12px;margin-bottom:12px;">
                              <div style="font-weight:900;color:#1e3a8a;margin-bottom:8px;">
                                🎯 任務：${t.title}（${t.charCount}字 ・ ${t.evalType === "formal" ? "正式測驗" : "練習模式"}）
                              </div>
                              <div style="overflow-x:auto;">
                                <table class="teacher-table">
                                  <thead>
                                    <tr>
                                      <th>學生</th>
                                      <th>狀態</th>
                                      <th>完成題數</th>
                                      <th>首次正確率</th>
                                      <th>訂正後正確率</th>
                                      <th>提示使用</th>
                                      <th>個別錯字</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    ${targetStus
                                      .map((stu) => {
                                        const sesList = state.results.filter((r) => r.studentId === stu.id && r.taskId === t.id);
                                        const latest = sesList[sesList.length - 1];
                                        const totalQ = sesList.reduce((a, r) => a + (r.total || 0), 0);
                                        const answeredQ = sesList.reduce((a, r) => a + (r.answered || 0), 0);
                                        const firstOk = sesList.reduce((a, r) => a + (r.firstTryCorrect || 0), 0);
                                        const afterOk = sesList.reduce((a, r) => a + (r.afterCorrectionCorrect ?? r.answered ?? 0), 0);
                                        const hints = sesList.reduce((a, r) => a + (r.hintsUsed || 0), 0);
                                        const errs = [];
                                        sesList.forEach((r) => (r.errors || []).forEach((e) => { if (!errs.includes(e.c)) errs.push(e.c); }));
                                        const isDone = isTaskCompletedForStudent(t, stu.id);
                                        const statusCls = isDone ? "completed" : latest ? "in-progress" : "not-started";
                                        const statusTxt = isDone ? "✅ 已完成" : latest ? "⏳ 進行中" : "⚪ 尚未開始";
                                        return `
                                          <tr>
                                            <td><strong>${stu.cls} ${stu.name}</strong></td>
                                            <td><span class="status-pill ${statusCls}">${statusTxt}</span></td>
                                            <td>${totalQ > 0 ? `${answeredQ} / ${totalQ}` : `0 / ${t.charCount}`}</td>
                                            <td>${answeredQ > 0 ? Math.round((firstOk / answeredQ) * 100) + "%" : "—"}</td>
                                            <td>${answeredQ > 0 ? Math.round((afterOk / answeredQ) * 100) + "%" : "—"}</td>
                                            <td>${hints} 次</td>
                                            <td>${errs.length ? errs.map((c) => `<span class="err-chip">${c}</span>`).join("") : "—"}</td>
                                          </tr>
                                        `;
                                      })
                                      .join("")}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          `;
                        })
                        .join("")
                  : `
                    <div style="overflow-x:auto;">
                      <table class="teacher-table">
                        <thead>
                          <tr>
                            <th>學生</th>
                            <th>自由冒險課別</th>
                            <th>模式 / 場景</th>
                            <th>完成題數</th>
                            <th>首次正確率</th>
                            <th>提示使用</th>
                            <th>錯字</th>
                          </tr>
                        </thead>
                        <tbody>
                          ${(() => {
                            const freeRes = state.results.filter((r) => !r.taskId && r.source !== "task").slice().reverse().slice(0, 30);
                            if (!freeRes.length) return `<tr><td colspan="7" style="text-align:center;color:#64748b;">尚無自由冒險紀錄</td></tr>`;
                            return freeRes
                              .map((r) => `
                                <tr>
                                  <td><strong>${r.studentCls} ${r.studentName}</strong></td>
                                  <td>${r.lessonTitle}</td>
                                  <td>${modeLabelMap[r.mode] || r.mode} (${r.scene || "space"})</td>
                                  <td>${r.answered || 0} / ${r.total || 0}</td>
                                  <td>${r.answered ? Math.round((r.firstTryCorrect / r.answered) * 100) + "%" : "—"}</td>
                                  <td>${r.hintsUsed || 0} 次</td>
                                  <td>${(r.errors || []).length ? r.errors.map((e) => `<span class="err-chip">${e.c}</span>`).join("") : "全對"}</td>
                                </tr>
                              `)
                              .join("");
                          })()}
                        </tbody>
                      </table>
                    </div>
                  `
              }
            </div>
          `;
        })()}

        <h3 style="margin:14px 0 8px;font-weight:900;">👨‍🎓 學生個人累計總覽</h3>
        <div style="overflow-x:auto;">
          <table class="teacher-table">
            <thead>
              <tr>
                <th>班級</th>
                <th>姓名</th>
                <th>測驗次數</th>
                <th>平均正確率</th>
                <th>累計錯字</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              ${state.students
                .map((s) => {
                  const sessions = state.results.filter((r) => r.studentId === s.id);
                  const totalQ = sessions.reduce((acc, r) => acc + (r.answered || r.total || 0), 0);
                  const totalOk = sessions.reduce((acc, r) => acc + (r.firstTryCorrect || 0), 0);
                  const accPct = totalQ > 0 ? Math.round((totalOk / totalQ) * 100) + "%" : "—";
                  const errs = getStudentErrors(s.id);
                  return `
                    <tr>
                      <td><strong>${s.cls}</strong></td>
                      <td><strong>${s.name}</strong></td>
                      <td>${sessions.length} 次</td>
                      <td>${accPct}</td>
                      <td>
                        ${
                          errs.length > 0
                            ? errs.map((e) => `<span class="err-chip">${e.c}</span>`).join("")
                            : `<span style="color:#94a3b8;">無錯字</span>`
                        }
                      </td>
                      <td>
                        <button class="btn-eggy btn-blue btn-sm" data-view-stu="${s.id}">詳細紀錄</button>
                        ${
                          errs.length > 0
                            ? `<button class="btn-eggy btn-yellow btn-sm" data-print-stu="${s.id}">🖨️ 錯字學習單</button>`
                            : ""
                        }
                      </td>
                    </tr>
                  `;
                })
                .join("")}
            </tbody>
          </table>
        </div>

        ${
          selectedStu
            ? `<div style="margin-top:22px;padding:18px;background:#f8fafc;border:2.5px solid #cbd5e1;border-radius:18px;">
                 <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                   <h3 style="margin:0;">📋 ${selectedStu.cls} ${selectedStu.name} 的測驗明細</h3>
                   <button class="btn-eggy btn-pink btn-sm" id="btn-close-stu-detail">關閉</button>
                 </div>
                 ${
                   stuSessions.length === 0
                     ? `<p style="color:#64748b;">尚無測驗紀錄。</p>`
                     : stuSessions
                         .map((ses) => {
                           const mName =
                             ses.mode === "listen" ? "念讀語詞" : ses.mode === "parts" ? "打散部件" : ses.mode === "puzzle" ? "部件拼圖" : "電腦PK";
                           const dt = new Date(ses.timestamp).toLocaleString("zh-TW");
                           return `
                             <div style="background:#fff;border:1.5px solid #e2e8f0;border-radius:12px;padding:12px;margin-bottom:10px;">
                               <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;font-weight:800;">
                                 <span>${ses.taskId ? "🎯 [指定任務]" : "🚀 [自由冒險]"} ${ses.lessonTitle} ・ ${mName}</span>
                                 <span>一次寫對：${ses.firstTryCorrect} / ${ses.total}（提示 ${ses.hintsUsed || 0} 次）</span>
                                 <span style="color:#64748b;font-size:0.85rem;">${dt}</span>
                               </div>
                               <div style="margin-top:6px;">
                                 錯字：${
                                   (ses.errors || []).length > 0
                                     ? ses.errors.map((e) => `<span class="err-chip">${e.c} (${e.w})</span>`).join("")
                                     : `<span style="color:#2b8a3e;font-weight:700;">全對！</span>`
                                 }
                               </div>
                             </div>
                           `;
                         })
                         .join("")
                 }
               </div>`
            : ""
        }
      </div>
    `;
  }

  // 事件綁定
  function bindViewEvents() {
    const navHome = document.getElementById("nav-home");
    if (navHome) {
      navHome.onclick = () => {
        stopQuizTimer();
        state.correctionModal = null;
        state.qrModal = null;
        state.view = state.currentStudent ? "setup" : "login";
        render();
      };
    }

    const navGoHome = document.getElementById("nav-go-home");
    if (navGoHome) {
      navGoHome.onclick = () => {
        window.EggyAudio.click();
        stopQuizTimer();
        state.correctionModal = null;
        state.qrModal = null;
        state.currentStudent = null;
        state.gradeFilter = null;
        state.view = "login";
        render();
      };
    }

    const navEggyRoom = document.getElementById("nav-eggy-room");
    if (navEggyRoom) {
      navEggyRoom.onclick = () => {
        window.EggyAudio.click();
        state.view = "eggy_room";
        render();
      };
    }

    const navSwitch = document.getElementById("nav-switch-student");
    if (navSwitch) {
      navSwitch.onclick = () => {
        state.currentStudent = null;
        state.gradeFilter = null;
        state.view = "login";
        render();
      };
    }

    const navTeacher = document.getElementById("nav-teacher");
    if (navTeacher) {
      navTeacher.onclick = () => {
        state.view = "teacher";
        render();
      };
    }

    const voiceSel = document.getElementById("voice-selector");
    if (voiceSel) {
      voiceSel.onchange = () => {
        state.voiceType = voiceSel.value;
        localStorage.setItem(STORAGE_VOICE, state.voiceType);
        speakText(state.voiceType === "google" ? "你好，我是Google小姐" : "你好，我是曉臻老師");
      };
    }

    const navQr = document.getElementById("nav-qr");
    if (navQr) {
      navQr.onclick = async () => {
        window.EggyAudio.click();
        const url = IS_LOCAL_SERVER ? PUBLIC_PAGES_URL : (window.location.href.split("#")[0].split("?")[0] || PUBLIC_PAGES_URL);
        let lanUrl = null;
        if (IS_LOCAL_SERVER) {
          try {
            const resp = await fetch("/api/network_info");
            if (resp.ok) {
              const info = await resp.json();
              if (info.ok && info.url) lanUrl = info.url;
            }
          } catch (_) {}
        }
        state.qrModal = { url, lanUrl };
        render();
      };
    }

    if (state.qrModal) {
      const btnCloseQr = document.getElementById("btn-close-qr");
      if (btnCloseQr) btnCloseQr.onclick = () => { state.qrModal = null; render(); };
      const btnDownloadQr = document.getElementById("btn-download-qr");
      if (btnDownloadQr) {
        btnDownloadQr.onclick = async () => {
          const fileName = `${state.qrModal.fileName || makeQrFileName(null)}.png`;
          const img = document.getElementById("qr-preview-img");
          const imgUrl = img?.src || `https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=12&data=${encodeURIComponent(state.qrModal.url || PUBLIC_PAGES_URL)}`;
          btnDownloadQr.disabled = true;
          btnDownloadQr.textContent = "下載中...";
          try {
            const resp = await fetch(imgUrl);
            const blob = await resp.blob();
            const objUrl = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = objUrl;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(objUrl);
            btnDownloadQr.textContent = "✅ 已下載！";
          } catch (_) {
            window.open(imgUrl, "_blank");
            btnDownloadQr.textContent = "⬇️ 一鍵下載 QR碼";
          } finally {
            btnDownloadQr.disabled = false;
          }
        };
      }
      const btnCopyQr = document.getElementById("btn-copy-qr-url");
      if (btnCopyQr) {
        btnCopyQr.onclick = () => {
          navigator.clipboard?.writeText(state.qrModal.url);
          btnCopyQr.textContent = "✅ 已複製！";
        };
      }
      const btnUseLan = document.getElementById("btn-use-lan-qr");
      if (btnUseLan) {
        btnUseLan.onclick = () => {
          state.qrModal.url = state.qrModal.lanUrl;
          render();
        };
      }
      const btnUsePub = document.getElementById("btn-use-pub-qr");
      if (btnUsePub) {
        btnUsePub.onclick = () => {
          state.qrModal.url = PUBLIC_PAGES_URL;
          render();
        };
      }
    }

    // 登入頁
    document.querySelectorAll("[data-grade]").forEach((btn) => {
      btn.onclick = () => {
        window.EggyAudio.click();
        state.gradeFilter = btn.dataset.grade;
        render();
      };
    });

    const btnBackGrade = document.getElementById("btn-back-grade");
    if (btnBackGrade) {
      btnBackGrade.onclick = () => {
        window.EggyAudio.click();
        state.gradeFilter = null;
        render();
      };
    }

    document.querySelectorAll("[data-student-id]").forEach((card) => {
      card.onclick = async () => {
        window.EggyAudio.click();
        state.currentStudent = state.students.find((s) => s.id === card.dataset.studentId);
        if (state.currentStudent.grade === 4) {
          state.selectedGradeMenu = "g4";
          state.selectedBookGroup = "kang4a";
          state.selectedLessonId = "kang4a_L1";
          state.practiceBookGroup = "kang4a";
          state.practiceLessonId = "kang4a_L1";
        } else {
          state.selectedGradeMenu = "g5";
          state.selectedBookGroup = "nanyi5a";
          state.selectedLessonId = "L9";
          state.practiceBookGroup = "nanyi5a";
          state.practiceLessonId = "L9";
        }
        await loadStudentProgress(state.currentStudent.id);
        state.view = "avatar";
        render();
      };
    });

    // 選蛋仔頁
    document.querySelectorAll("[data-avatar-id]").forEach((opt) => {
      opt.onclick = () => {
        window.EggyAudio.click();
        state.currentStudent.avatar = opt.dataset.avatarId;
        saveStudents();
        render();
      };
    });

    const btnConfirmAvatar = document.getElementById("btn-confirm-avatar");
    if (btnConfirmAvatar) {
      btnConfirmAvatar.onclick = () => {
        window.EggyAudio.click();
        state.view = window.Game3DBridge?.canUse3D() ? "lobby3d" : "setup";
        render();
      };
    }

    const btnEnter3dLobby = document.getElementById("btn-enter-3d-lobby");
    if (btnEnter3dLobby) {
      btnEnter3dLobby.onclick = () => {
        window.EggyAudio.click();
        window.Game3DBridge?.updateSettings({ enabled3d: true });
        state.view = "lobby3d";
        render();
      };
    }

    document.querySelectorAll("[data-start-task]").forEach((btn) => {
      btn.onclick = () => {
        const task = state.assignedTasks.find((t) => t.id === btn.dataset.startTask);
        if (task) startAssignedTask(task);
      };
    });

    // 設定頁
    const btnChangeAvatar = document.getElementById("btn-change-avatar");
    if (btnChangeAvatar) {
      btnChangeAvatar.onclick = () => {
        state.view = "avatar";
        render();
      };
    }

    const btnOpenEggyRoom = document.getElementById("btn-open-eggy-room");
    if (btnOpenEggyRoom) {
      btnOpenEggyRoom.onclick = () => {
        window.EggyAudio.click();
        state.view = "eggy_room";
        render();
      };
    }

    const btnOpenPractice = document.getElementById("btn-open-practice");
    if (btnOpenPractice) {
      btnOpenPractice.onclick = () => {
        window.EggyAudio.click();
        state.practiceLessonId = state.selectedLessonId;
        state.practiceCharIdx = 0;
        state.practiceFeedback = null;
        state.view = "practice";
        render();
      };
    }

    const btnOpenErrPrac = document.getElementById("btn-open-error-practice");
    if (btnOpenErrPrac) {
      btnOpenErrPrac.onclick = () => {
        window.EggyAudio.click();
        state.errorPracticeIdx = 0;
        state.practiceFeedback = null;
        state.view = "error_practice";
        render();
      };
    }

    const btnOpenMyWs = document.getElementById("btn-open-my-ws");
    if (btnOpenMyWs) {
      btnOpenMyWs.onclick = () => {
        state.worksheetStudentId = state.currentStudent.id;
        state.worksheetCustomErrors = null;
        state.worksheetTitle = "累計錯字複習學習單";
        state.wsReturnView = "setup";
        state.view = "worksheet";
        render();
      };
    }

    document.querySelectorAll("[data-mode]").forEach((el) => {
      el.onclick = () => {
        window.EggyAudio.click();
        state.selectedMode = el.dataset.mode;
        render();
      };
    });

    document.querySelectorAll("[data-grade-menu]").forEach((el) => {
      el.onclick = () => {
        window.EggyAudio.click();
        state.selectedGradeMenu = el.dataset.gradeMenu;
        if (state.selectedGradeMenu === "g5") state.selectedBookGroup = "nanyi5a";
        else if (state.selectedGradeMenu === "g4") state.selectedBookGroup = "kang4a";
        else state.selectedBookGroup = "basic";
        const firstLesson = window.HANZI_LESSONS.find((l) => l.group === state.selectedBookGroup);
        if (firstLesson) state.selectedLessonId = firstLesson.id;
        render();
      };
    });

    document.querySelectorAll("[data-book-group]").forEach((el) => {
      el.onclick = () => {
        window.EggyAudio.click();
        state.selectedBookGroup = el.dataset.bookGroup;
        const firstLesson = window.HANZI_LESSONS.find((l) => l.group === state.selectedBookGroup);
        if (firstLesson) state.selectedLessonId = firstLesson.id;
        render();
      };
    });

    document.querySelectorAll("[data-lesson]").forEach((el) => {
      el.onclick = () => {
        window.EggyAudio.click();
        state.selectedLessonId = el.dataset.lesson;
        render();
      };
    });

    document.querySelectorAll("[data-pick-char]").forEach((el) => {
      el.onclick = () => {
        window.EggyAudio.click();
        const lesson = window.HANZI_LESSONS.find((l) => l.id === state.selectedLessonId);
        if (!lesson) return;
        const ch = el.dataset.pickChar;
        const cur = getSelectedCharsForLesson(lesson).slice();
        const idx = cur.indexOf(ch);
        if (idx >= 0) cur.splice(idx, 1);
        else cur.push(ch);
        state.selectedCharsByLesson[lesson.id] = cur;
        render();
      };
    });

    const btnPickAll = document.getElementById("btn-pick-all");
    if (btnPickAll) {
      btnPickAll.onclick = () => {
        window.EggyAudio.click();
        const lesson = window.HANZI_LESSONS.find((l) => l.id === state.selectedLessonId);
        if (lesson) {
          state.selectedCharsByLesson[lesson.id] = lesson.items.map((it) => it.c);
          render();
        }
      };
    }

    const btnPickNone = document.getElementById("btn-pick-none");
    if (btnPickNone) {
      btnPickNone.onclick = () => {
        window.EggyAudio.click();
        const lesson = window.HANZI_LESSONS.find((l) => l.id === state.selectedLessonId);
        if (lesson) {
          state.selectedCharsByLesson[lesson.id] = [];
          render();
        }
      };
    }

    document.querySelectorAll("[data-qcount]").forEach((el) => {
      el.onclick = () => {
        window.EggyAudio.click();
        const val = el.dataset.qcount;
        state.questionCount = val === "all" ? "all" : Number(val);
        render();
      };
    });

    const btnStart = document.getElementById("btn-start-quiz");
    if (btnStart) btnStart.onclick = startQuiz;

    const btnResume = document.getElementById("btn-resume-quiz");
    if (btnResume) btnResume.onclick = resumeQuiz;

    const btnDiscard = document.getElementById("btn-discard-resume");
    if (btnDiscard) {
      btnDiscard.onclick = () => {
        state.studentProgress.unfinishedQuiz = null;
        saveStudentProgress();
        render();
      };
    }

    // 測驗頁
    if (state.view === "quiz" && state.quiz) {
      const q = state.quiz;
      const item = q.items[q.index];

      const speakBtn = document.getElementById("btn-speak-main");
      if (speakBtn) speakBtn.onclick = () => speakText(makeSpeakPrompt(item));

      const replaySlow = document.getElementById("btn-replay-slow");
      if (replaySlow) replaySlow.onclick = () => speakText(makeSpeakPrompt(item));

      const exitBtn = document.getElementById("btn-exit-quiz");
      if (exitBtn) {
        exitBtn.onclick = () => {
          saveUnfinishedQuizProgress();
          state.view = "setup";
          render();
        };
      }

      const puHint = document.getElementById("pu-hint");
      if (puHint) {
        puHint.onclick = () => {
          if (q.powerups.hint <= 0) return;
          q.powerups.hint -= 1;
          q.hintsUsed = (q.hintsUsed || 0) + 1;
          window.EggyAudio.click();
          q.feedback = { ok: true, msg: `🎈 提示氣球：注音「${item.z}」，部件【${item.parts.join(" + ")}】` };
          renderQuizFeedbackOnly();
          puHint.textContent = `🎈 提示氣球 (${q.powerups.hint})`;
          if (q.powerups.hint <= 0) puHint.disabled = true;
          persistCurrentQuiz();
        };
      }
      const puDouble = document.getElementById("pu-double");
      if (puDouble) {
        puDouble.onclick = () => {
          if (q.powerups.doubleStar <= 0 || q.doubleActive) return;
          q.powerups.doubleStar -= 1;
          q.doubleActive = true;
          window.EggyAudio.click();
          render();
        };
      }
      const puShield = document.getElementById("pu-shield");
      if (puShield) {
        puShield.onclick = () => {
          if (q.powerups.shield <= 0 || q.shieldActive) return;
          q.powerups.shield -= 1;
          q.shieldActive = true;
          window.EggyAudio.click();
          render();
        };
      }

      if (q.mode === "puzzle") {
        document.querySelectorAll("[data-tile-id]").forEach((btn) => {
          btn.onclick = () => {
            window.EggyAudio.click();
            const tile = q.puzzleTiles.find((t) => t.id === btn.dataset.tileId);
            if (!tile || tile.used) return;
            const emptyIdx = q.puzzleSlots.findIndex((s) => s === null);
            if (emptyIdx === -1) return;
            tile.used = true;
            q.puzzleSlots[emptyIdx] = tile;
            render();
          };
        });

        document.querySelectorAll("[data-slot-idx]").forEach((slotEl) => {
          slotEl.onclick = () => {
            const idx = Number(slotEl.dataset.slotIdx);
            const tile = q.puzzleSlots[idx];
            if (!tile) return;
            window.EggyAudio.click();
            tile.used = false;
            q.puzzleSlots[idx] = null;
            render();
          };
        });

        const resetBtn = document.getElementById("btn-puzzle-reset");
        if (resetBtn) {
          resetBtn.onclick = () => {
            q.puzzleSlots.fill(null);
            q.puzzleTiles.forEach((t) => (t.used = false));
            render();
          };
        }

        const submitBtn = document.getElementById("btn-puzzle-submit");
        if (submitBtn) submitBtn.onclick = handleCheckPuzzle;
      } else {
        const canvas = document.getElementById("hw-canvas");
        if (canvas) {
          state.hwPad = new window.HandwritingPad(canvas);
          if (q.difficulty === "assist") {
            state.hwPad.setTraceChar(item.c);
          }
          const penBtn = document.getElementById("tool-pen");
          const eraBtn = document.getElementById("tool-eraser");
          const undoBtn = document.getElementById("tool-undo");
          const clrBtn = document.getElementById("tool-clear");
          const recBtn = document.getElementById("btn-recognize");

          if (penBtn) {
            penBtn.onclick = () => {
              state.hwPad.setMode("pen");
              penBtn.classList.add("active");
              eraBtn.classList.remove("active");
            };
          }
          if (eraBtn) {
            eraBtn.onclick = () => {
              state.hwPad.setMode("eraser");
              eraBtn.classList.add("active");
              penBtn.classList.remove("active");
            };
          }
          if (undoBtn) undoBtn.onclick = () => state.hwPad.undo();
          if (clrBtn) clrBtn.onclick = () => state.hwPad.clear();
          if (recBtn) recBtn.onclick = handleRecognize;
        }
      }
      renderQuizFeedbackOnly();
      const btnQuiz2d = document.getElementById("btn-quiz-2d-mode");
      if (btnQuiz2d) {
        btnQuiz2d.onclick = () => {
          window.Game3DBridge?.updateSettings({ enabled3d: false });
          window.Game3DBridge?.destroy();
          render();
        };
      }
      const btnAutoHop = document.getElementById("btn-quiz-auto-hop");
      if (btnAutoHop) {
        btnAutoHop.onclick = () => {
          window.Game3DBridge?.islandCtrl?.moveToPlatform(state.quiz.index);
        };
      }
    }

    // 結算頁
    const v3dHost = document.getElementById("victory3d-host");
    if (v3dHost && window.Game3DBridge?.canUse3D()) {
      window.Game3DBridge.mountVictoryStage(v3dHost, state.currentStudent, state.studentProgress);
    }
    const btnNextStage = document.getElementById("btn-next-task-stage");
    if (btnNextStage && state.quiz?.taskId) {
      btnNextStage.onclick = () => {
        const task = state.assignedTasks.find((t) => t.id === state.quiz.taskId);
        if (task) {
          startAssignedTask(task, (state.quiz.stageIndex || 0) + 1);
        }
      };
    }
    const btnGacha = document.getElementById("btn-open-gacha");
    if (btnGacha) {
      btnGacha.onclick = () => {
        window.EggyAudio.fanfare();
        const pool = PARTY_BLIND_BOX_ITEMS;
        const reward = pool[Math.floor(Math.random() * pool.length)];
        state.gachaReward = reward;
        if (!state.studentProgress.badges.includes(reward)) {
          state.studentProgress.badges.push(reward);
        }
        saveStudentProgress();
        render();
      };
    }
    const btnGenWs = document.getElementById("btn-gen-session-ws");
    if (btnGenWs) {
      btnGenWs.onclick = () => {
        state.worksheetStudentId = state.quiz.studentId;
        state.worksheetCustomErrors = state.quiz.errors;
        state.worksheetTitle = `${state.quiz.lessonTitle} 錯字訂正練習單`;
        state.wsReturnView = "summary";
        state.view = "worksheet";
        render();
      };
    }
    const btnBackSetup = document.getElementById("btn-back-setup");
    if (btnBackSetup) {
      btnBackSetup.onclick = () => {
        state.view = "setup";
        render();
      };
    }
    const btnBackHome = document.getElementById("btn-back-home");
    if (btnBackHome) {
      btnBackHome.onclick = () => {
        state.currentStudent = null;
        state.view = "login";
        render();
      };
    }

    // 學習單頁
    const btnPrintWs = document.getElementById("btn-print-ws");
    if (btnPrintWs) btnPrintWs.onclick = () => window.print();
    const btnWsBack = document.getElementById("btn-ws-back");
    if (btnWsBack) {
      btnWsBack.onclick = () => {
        state.view = state.wsReturnView || "setup";
        render();
      };
    }
    const wsCharTraceSel = document.getElementById("ws-char-trace-sel");
    if (wsCharTraceSel) {
      wsCharTraceSel.onchange = (e) => {
        state.wsCharTraceCount = Number(e.target.value);
        render();
      };
    }
    const wsCharBlankSel = document.getElementById("ws-char-blank-sel");
    if (wsCharBlankSel) {
      wsCharBlankSel.onchange = (e) => {
        state.wsCharBlankCount = Number(e.target.value);
        render();
      };
    }
    const wsWordTraceSel = document.getElementById("ws-word-trace-sel");
    if (wsWordTraceSel) {
      wsWordTraceSel.onchange = (e) => {
        state.wsWordTraceCount = Number(e.target.value);
        render();
      };
    }
    const wsWordBlankSel = document.getElementById("ws-word-blank-sel");
    if (wsWordBlankSel) {
      wsWordBlankSel.onchange = (e) => {
        state.wsWordBlankCount = Number(e.target.value);
        render();
      };
    }
    const wsBoxSizeSel = document.getElementById("ws-box-size-sel");
    if (wsBoxSizeSel) {
      wsBoxSizeSel.onchange = (e) => {
        state.wsBoxSize = Number(e.target.value) || 58;
        render();
      };
    }

    if (state.view === "eggy_room") {
      const backBtn = document.getElementById("btn-room-back");
      if (backBtn) backBtn.onclick = () => {
        window.Game3DBridge?.destroy();
        state.view = window.Game3DBridge?.canUse3D() ? "lobby3d" : "setup";
        render();
      };
      const btnTabWardrobe = document.getElementById("btn-tab-wardrobe");
      if (btnTabWardrobe) btnTabWardrobe.onclick = () => { state.roomTab = "wardrobe"; render(); };
      const btnTabShop = document.getElementById("btn-tab-shop");
      if (btnTabShop) btnTabShop.onclick = () => { state.roomTab = "shop"; render(); };
      const w3dHost = document.getElementById("wardrobe3d-host");
      if (w3dHost && window.Game3DBridge?.canUse3D()) {
        window.Game3DBridge.mountWardrobePreview(w3dHost, state.currentStudent, state.studentProgress);
      }

      const triggerAct = (act) => {
        const lines = {
          roll: ["滾蛋衝刺！誰都追不上我～🌀", "咻咻咻！滾過去拿第一名！"],
          jump: ["跳高高！噗通！⬆️", "看我的蛋仔飛撲！"],
          dance: ["一起來蛋仔派對跳舞吧！💃🎵", "扭一扭，答題更有精神！"],
          pet: ["好喜歡你喔！我們一起加油！💖", "摸摸頭～今天一定會寫出 90 分以上！"]
        };
        const pool = lines[act] || lines.pet;
        state.eggySpeech = pool[Math.floor(Math.random() * pool.length)];
        state.eggyAnim = `anim-${act}`;
        if (act === "roll") window.EggyAudio.whoosh();
        else if (act === "jump") window.EggyAudio.boing();
        else if (act === "dance") window.EggyAudio.correct();
        else window.EggyAudio.coin();
        render();
        // 在蛋仔周圍噴發活潑粒子特效
        const stageEl = document.getElementById("eggy-stage-avatar");
        if (stageEl) {
          const fxIcons = { roll: "💨", jump: "✨", dance: "🎵", pet: "💖" };
          const icon = fxIcons[act] || "✨";
          for (let i = 0; i < 6; i++) {
            const p = document.createElement("span");
            p.className = "eggy-fx-pop";
            p.textContent = icon;
            p.style.left = (20 + Math.random() * 60) + "%";
            p.style.top = (20 + Math.random() * 40) + "%";
            p.style.setProperty("--fx-x", `${Math.round((Math.random() - 0.5) * 90)}px`);
            p.style.animationDelay = (i * 0.06).toFixed(2) + "s";
            stageEl.appendChild(p);
            setTimeout(() => p.remove(), 1000);
          }
        }
        setTimeout(() => { state.eggyAnim = ""; }, 1100);
      };

      const stageAv = document.getElementById("eggy-stage-avatar");
      if (stageAv) stageAv.onclick = () => triggerAct("pet");

      document.querySelectorAll("[data-eggy-act]").forEach((btn) => {
        btn.onclick = () => triggerAct(btn.dataset.eggyAct);
      });

      document.querySelectorAll("[data-wardrobe-id]").forEach((el) => {
        el.onclick = () => {
          const item = window.EGGY_WARDROBE.find((w) => w.id === el.dataset.wardrobeId);
          if (!item) return;
          const prog = state.studentProgress;
          if (!prog.outfit) prog.outfit = { hat: "", face: "", aura: "" };
          if (!prog.unlockedItems) prog.unlockedItems = ["hat_crown", "face_blush"];

          const owned = prog.unlockedItems.includes(item.id) || item.price === 0;
          if (!owned) {
            const coins = state.currentStudent.coins || 0;
            if (coins < item.price) {
              window.EggyAudio.wrong();
              state.eggySpeech = `金幣還差 ${item.price - coins} 🪙，快去寫生字賺金幣吧！`;
              render();
              return;
            }
            state.currentStudent.coins = coins - item.price;
            prog.unlockedItems.push(item.id);
            prog.outfit[item.slot] = item.id;
            window.EggyAudio.fanfare();
            state.eggySpeech = `🎉 太棒了！解鎖並穿上了「${item.name}」！`;
            saveStudents();
            saveStudentProgress();
            render();
          } else {
            window.EggyAudio.click();
            prog.outfit[item.slot] = prog.outfit[item.slot] === item.id ? "" : item.id;
            state.eggySpeech = prog.outfit[item.slot]
              ? `✨ 換上「${item.name}」好帥氣！`
              : `已卸下「${item.name}」囉！`;
            saveStudentProgress();
            render();
          }
        };
      });
    }

    // 自由練習區
    if (state.view === "practice") {
      const lesson = window.HANZI_LESSONS.find((l) => l.id === state.practiceLessonId) || window.HANZI_LESSONS[0];
      const item = lesson.items[Math.min(state.practiceCharIdx, lesson.items.length - 1)];

      const backBtn = document.getElementById("btn-practice-back");
      if (backBtn) backBtn.onclick = () => { state.view = "setup"; render(); };

      document.querySelectorAll("[data-prac-group]").forEach((btn) => {
        btn.onclick = () => {
          state.practiceBookGroup = btn.dataset.pracGroup;
          const first = window.HANZI_LESSONS.find((l) => l.group === state.practiceBookGroup);
          if (first) state.practiceLessonId = first.id;
          state.practiceCharIdx = 0;
          state.practiceFeedback = null;
          render();
        };
      });

      document.querySelectorAll("[data-prac-lesson]").forEach((btn) => {
        btn.onclick = () => {
          state.practiceLessonId = btn.dataset.pracLesson;
          state.practiceCharIdx = 0;
          state.practiceFeedback = null;
          render();
        };
      });

      document.querySelectorAll("[data-prac-idx]").forEach((btn) => {
        btn.onclick = () => {
          state.practiceCharIdx = Number(btn.dataset.pracIdx);
          state.practiceFeedback = null;
          render();
        };
      });

      const speakBtn = document.getElementById("btn-prac-speak");
      if (speakBtn) speakBtn.onclick = () => speakText(makeSpeakPrompt(item));

      document.querySelectorAll("[data-prac-mode]").forEach((btn) => {
        btn.onclick = () => {
          state.practiceMode = btn.getAttribute("data-prac-mode") || "stroke";
          state.practiceFeedback = "";
          render();
        };
      });

      const writerBox = document.getElementById("hanzi-writer-box");
      if (writerBox && window.HanziWriter) {
        state.hanziWriter = window.HanziWriter.create("hanzi-writer-box", item.c, {
          width: 300,
          height: 300,
          padding: 12,
          showOutline: true,
          showCharacter: false,
          strokeColor: "#1e293b",
          radicalColor: "#2563eb",
          highlightColor: "#f59f00",
          outlineColor: "#cbd5e1",
          drawingColor: "#2563eb",
          drawingWidth: 16
        });

        const startStrokeQuiz = () => {
          if (!state.hanziWriter) return;
          state.practiceFeedback = "";
          const fb = document.getElementById("practice-feedback-text");
          if (fb) fb.textContent = "請依序寫出每一筆畫，寫錯 2 次會自動提示筆順喔！";
          state.hanziWriter.quiz({
            showHintAfterMisses: 2,
            highlightOnComplete: true,
            onComplete: () => {
              window.EggyAudio.correct();
              if (typeof triggerEggyCelebrate === "function") {
                triggerEggyCelebrate(`太棒了！「${item.c}」筆順完全正確！`);
              }
              state.practiceFeedback = `🎉 太棒了！「${item.c}」筆順練習完成！`;
              const fbDone = document.getElementById("practice-feedback-text");
              if (fbDone) fbDone.textContent = state.practiceFeedback;
            }
          });
        };

        startStrokeQuiz();

        const animateBtn = document.getElementById("btn-hw-animate");
        if (animateBtn) {
          animateBtn.onclick = () => {
            if (!state.hanziWriter) return;
            state.hanziWriter.cancelQuiz();
            state.hanziWriter.animateCharacter();
          };
        }

        const quizBtn = document.getElementById("btn-hw-quiz");
        if (quizBtn) {
          quizBtn.onclick = () => startStrokeQuiz();
        }
      }

      const traceBtn = document.getElementById("btn-toggle-trace");
      if (traceBtn) {
        traceBtn.onclick = () => {
          state.practiceTrace = !state.practiceTrace;
          render();
        };
      }

      const canvas = document.getElementById("hw-canvas");
      if (canvas) {
        state.hwPad = new window.HandwritingPad(canvas);
        if (state.practiceTrace) state.hwPad.setTraceChar(item.c);
        const penBtn = document.getElementById("tool-pen");
        const eraBtn = document.getElementById("tool-eraser");
        const undoBtn = document.getElementById("tool-undo");
        const clrBtn = document.getElementById("tool-clear");
        if (penBtn) penBtn.onclick = () => { state.hwPad.setMode("pen"); penBtn.classList.add("active"); eraBtn.classList.remove("active"); };
        if (eraBtn) eraBtn.onclick = () => { state.hwPad.setMode("eraser"); eraBtn.classList.add("active"); penBtn.classList.remove("active"); };
        if (undoBtn) undoBtn.onclick = () => state.hwPad.undo();
        if (clrBtn) clrBtn.onclick = () => state.hwPad.clear();

        const recBtn = document.getElementById("btn-prac-recognize");
        if (recBtn) {
          recBtn.onclick = async () => {
            if (!state.hwPad.hasInk()) {
              state.practiceFeedback = { ok: false, msg: "請先在右側寫字再辨識喔！" };
              render();
              return;
            }
            recBtn.disabled = true;
            recBtn.textContent = "辨識中...";
            const res = await state.hwPad.recognize(item.c);
            const matched = (res.candidates || []).slice(0, 3).includes(item.c);
            if (matched) {
              window.EggyAudio.correct();
              triggerEggyCelebrate(`太棒了！「${item.c}」寫對了！`);
              state.practiceFeedback = { ok: true, msg: `🎉 寫得很好！正確寫出「${item.c}」（${item.w}）！` };
            } else {
              window.EggyAudio.wrong();
              const top1 = (res.candidates || [])[0] || "";
              state.practiceFeedback = { ok: false, msg: `💪 再練習一次看看！${top1 ? `（目前辨識為「${top1}」）` : ""}` };
            }
            render();
          };
        }
      }
    }

    // 錯次練習區
    if (state.view === "error_practice") {
      const backBtn = document.getElementById("btn-err-back");
      if (backBtn) backBtn.onclick = () => { state.view = "setup"; render(); };

      const printBtn = document.getElementById("btn-err-print-ws");
      if (printBtn) {
        printBtn.onclick = () => {
          state.worksheetStudentId = state.currentStudent.id;
          state.worksheetCustomErrors = null;
          state.worksheetTitle = "錯次加強練習單（依錯誤次數排序）";
          state.wsReturnView = "error_practice";
          state.view = "worksheet";
          render();
        };
      }

      const errors = getStudentErrors(state.currentStudent.id);
      if (errors.length > 0) {
        const err = errors[Math.min(state.errorPracticeIdx, errors.length - 1)];

        document.querySelectorAll("[data-err-idx]").forEach((btn) => {
          btn.onclick = () => {
            state.errorPracticeIdx = Number(btn.dataset.errIdx);
            state.practiceFeedback = null;
            render();
          };
        });

        const speakBtn = document.getElementById("btn-err-speak");
        if (speakBtn) speakBtn.onclick = () => speakText(makeSpeakPrompt(err));

        const traceBtn = document.getElementById("btn-toggle-err-trace");
        if (traceBtn) {
          traceBtn.onclick = () => {
            state.practiceTrace = !state.practiceTrace;
            render();
          };
        }

        const canvas = document.getElementById("hw-canvas");
        if (canvas) {
          state.hwPad = new window.HandwritingPad(canvas);
          if (state.practiceTrace) state.hwPad.setTraceChar(err.c);
          const penBtn = document.getElementById("tool-pen");
          const eraBtn = document.getElementById("tool-eraser");
          const undoBtn = document.getElementById("tool-undo");
          const clrBtn = document.getElementById("tool-clear");
          if (penBtn) penBtn.onclick = () => { state.hwPad.setMode("pen"); penBtn.classList.add("active"); eraBtn.classList.remove("active"); };
          if (eraBtn) eraBtn.onclick = () => { state.hwPad.setMode("eraser"); eraBtn.classList.add("active"); penBtn.classList.remove("active"); };
          if (undoBtn) undoBtn.onclick = () => state.hwPad.undo();
          if (clrBtn) clrBtn.onclick = () => state.hwPad.clear();

          const recBtn = document.getElementById("btn-err-recognize");
          if (recBtn) {
            recBtn.onclick = async () => {
              if (!state.hwPad.hasInk()) {
                state.practiceFeedback = { ok: false, msg: "請先在右側寫字再辨識訂正喔！" };
                render();
                return;
              }
              recBtn.disabled = true;
              recBtn.textContent = "辨識中...";
              const res = await state.hwPad.recognize(err.c);
              const matched = (res.candidates || []).slice(0, 3).includes(err.c);
              if (matched) {
                window.EggyAudio.correct();
                triggerEggyCelebrate(`訂正成功！「${err.c}」寫得超棒！`);
                state.errorFixedChars[err.c] = true;
                state.practiceFeedback = { ok: true, msg: `🎉 訂正成功！「${err.c}」（${err.w}）已經寫對囉！` };
              } else {
                window.EggyAudio.wrong();
                const top1 = (res.candidates || [])[0] || "";
                state.practiceFeedback = { ok: false, msg: `💪 還差一點點！${top1 ? `（目前辨識為「${top1}」）` : ""} 可以開啟描紅輔助再寫一次！` };
              }
              render();
            };
          }
        }
      }
    }

    // 老師端
    const btnTLogin = document.getElementById("btn-teacher-login");
    if (btnTLogin) {
      btnTLogin.onclick = () => {
        const pin = (document.getElementById("teacher-pin")?.value || "").trim();
        if (pin === "1234" || pin === "0000") {
          state.teacherUnlocked = true;
          render();
        } else {
          alert("密碼錯誤（預設密碼為 1234）");
        }
      };
    }
    const btnTCancel = document.getElementById("btn-teacher-cancel");
    if (btnTCancel) {
      btnTCancel.onclick = () => {
        state.view = state.currentStudent ? "setup" : "login";
        render();
      };
    }
    const btnBackStu = document.getElementById("btn-back-student");
    if (btnBackStu) {
      btnBackStu.onclick = () => {
        state.view = state.currentStudent ? "setup" : "login";
        render();
      };
    }

    // 老師端分頁與控制
    document.querySelectorAll("[data-t-tab]").forEach((btn) => {
      btn.onclick = () => {
        state.teacherTab = btn.dataset.tTab;
        render();
      };
    });
    document.querySelectorAll("[data-track-tab]").forEach((btn) => {
      btn.onclick = () => {
        state.trackingTab = btn.dataset.trackTab;
        render();
      };
    });

    // 1. 派發任務分頁
    const draft = state.teacherTaskDraft;
    document.querySelectorAll("[data-task-tmode]").forEach((btn) => {
      btn.onclick = () => {
        draft.targetMode = btn.dataset.taskTmode;
        render();
      };
    });
    document.querySelectorAll("[data-task-stu]").forEach((btn) => {
      btn.onclick = () => {
        const sid = btn.dataset.taskStu;
        draft.targetStudentIds = draft.targetStudentIds || [];
        const i = draft.targetStudentIds.indexOf(sid);
        if (i >= 0) draft.targetStudentIds.splice(i, 1);
        else draft.targetStudentIds.push(sid);
        render();
      };
    });
    const btnPickStuAll = document.getElementById("btn-stu-pick-all");
    if (btnPickStuAll) btnPickStuAll.onclick = () => { draft.targetStudentIds = state.students.map((s) => s.id); render(); };
    const btnPickStuG5 = document.getElementById("btn-stu-pick-g5");
    if (btnPickStuG5) btnPickStuG5.onclick = () => { draft.targetStudentIds = state.students.filter((s) => s.grade === 5).map((s) => s.id); render(); };
    const btnPickStuG4 = document.getElementById("btn-stu-pick-g4");
    if (btnPickStuG4) btnPickStuG4.onclick = () => { draft.targetStudentIds = state.students.filter((s) => s.grade === 4).map((s) => s.id); render(); };
    const btnPickStuNone = document.getElementById("btn-stu-pick-none");
    if (btnPickStuNone) btnPickStuNone.onclick = () => { draft.targetStudentIds = []; render(); };

    document.querySelectorAll("[data-task-group]").forEach((btn) => {
      btn.onclick = () => {
        draft.group = btn.dataset.taskGroup;
        render();
      };
    });
    document.querySelectorAll("[data-task-lesson]").forEach((btn) => {
      btn.onclick = () => {
        const lid = btn.dataset.taskLesson;
        const arr = draft.lessonIds;
        const idx = arr.indexOf(lid);
        if (idx >= 0) arr.splice(idx, 1);
        else arr.push(lid);
        render();
      };
    });
    const tCustomEl = document.getElementById("task-custom-chars");
    if (tCustomEl) tCustomEl.oninput = () => { draft.customChars = tCustomEl.value; };

    document.querySelectorAll("[data-task-stage]").forEach((btn) => {
      btn.onclick = () => {
        const m = btn.dataset.taskStage;
        draft.stages = draft.stages || ["listen"];
        const i = draft.stages.indexOf(m);
        if (i >= 0) {
          if (draft.stages.length > 1) draft.stages.splice(i, 1);
        } else {
          draft.stages.push(m);
        }
        draft.mode = draft.stages[0];
        render();
      };
    });
    document.querySelectorAll("[data-stage-up]").forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.stageUp);
        if (idx > 0) {
          const tmp = draft.stages[idx - 1];
          draft.stages[idx - 1] = draft.stages[idx];
          draft.stages[idx] = tmp;
          draft.mode = draft.stages[0];
          render();
        }
      };
    });
    document.querySelectorAll("[data-stage-down]").forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.stageDown);
        if (idx < draft.stages.length - 1) {
          const tmp = draft.stages[idx + 1];
          draft.stages[idx + 1] = draft.stages[idx];
          draft.stages[idx] = tmp;
          draft.mode = draft.stages[0];
          render();
        }
      };
    });

    const bindSel = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.onchange = () => fn(el.value);
    };
    bindSel("task-qcount-sel", (v) => { draft.questionsPerStage = v; });
    bindSel("task-order-sel", (v) => { draft.charOrder = v; });
    bindSel("task-scene-sel", (v) => { draft.scene = v; });
    bindSel("task-diff-sel", (v) => { draft.difficulty = v; });
    bindSel("task-hint-sel", (v) => { draft.allowHints = v === "1"; });
    bindSel("task-corr-sel", (v) => { draft.correctionCount = Number(v); });
    bindSel("task-eval-sel", (v) => { draft.evalType = v; });
    bindSel("task-start-date", (v) => { draft.startDate = v; });
    bindSel("task-due-date", (v) => { draft.dueDate = v; });
    const tplNameEl = document.getElementById("task-tpl-name");
    if (tplNameEl) tplNameEl.oninput = () => { draft.templateName = tplNameEl.value; };

    const btnSaveTpl = document.getElementById("btn-save-tpl");
    if (btnSaveTpl) {
      btnSaveTpl.onclick = () => {
        const name = (draft.templateName || "").trim() || `範本 ${(state.teacherSettings.taskTemplates || []).length + 1}`;
        state.teacherSettings.taskTemplates = state.teacherSettings.taskTemplates || [];
        state.teacherSettings.taskTemplates.push({
          id: `tpl_${Date.now()}`,
          name,
          config: JSON.parse(JSON.stringify(draft))
        });
        saveSettings();
        window.EggyAudio.correct();
        render();
      };
    }
    document.querySelectorAll("[data-load-tpl]").forEach((btn) => {
      btn.onclick = () => {
        const tpl = (state.teacherSettings.taskTemplates || []).find((x) => x.id === btn.dataset.loadTpl);
        if (tpl && tpl.config) {
          state.teacherTaskDraft = Object.assign({}, state.teacherTaskDraft, JSON.parse(JSON.stringify(tpl.config)));
          render();
        }
      };
    });
    document.querySelectorAll("[data-del-tpl]").forEach((btn) => {
      btn.onclick = () => {
        state.teacherSettings.taskTemplates = (state.teacherSettings.taskTemplates || []).filter((x) => x.id !== btn.dataset.delTpl);
        saveSettings();
        render();
      };
    });

    const btnCopyLast = document.getElementById("btn-copy-last-task");
    if (btnCopyLast) {
      btnCopyLast.onclick = () => {
        if (state.teacherSettings.lastTaskConfig) {
          state.teacherTaskDraft = Object.assign({}, state.teacherTaskDraft, JSON.parse(JSON.stringify(state.teacherSettings.lastTaskConfig)));
          render();
        }
      };
    }
    const btnClearAllTasks = document.getElementById("btn-clear-all-tasks");
    if (btnClearAllTasks) {
      btnClearAllTasks.onclick = () => {
        if (!confirm("確定要一鍵取消全部已指派的任務嗎？")) return;
        state.assignedTasks = [];
        saveTasks();
        render();
      };
    }

    const btnAssignTask = document.getElementById("btn-assign-task");
    if (btnAssignTask) {
      btnAssignTask.onclick = () => {
        const hasCustom = (draft.customChars || "").replace(/[^\u4e00-\u9fff]/g, "").length > 0;
        if (!draft.lessonIds.length && !hasCustom) {
          alert("請至少勾選 1 組課別或輸入自訂生字！");
          return;
        }
        if (draft.targetMode === "multi" && (!draft.targetStudentIds || !draft.targetStudentIds.length)) {
          alert("請至少勾選 1 位學生！");
          return;
        }
        const selectedLessons = window.HANZI_LESSONS.filter((l) => draft.lessonIds.includes(l.id));
        const itemsPreview = buildItemsForConfig({
          lessonIds: draft.lessonIds,
          customChars: draft.customChars,
          charOrder: draft.charOrder,
          questionsPerStage: draft.questionsPerStage
        });
        const charCount = itemsPreview.length;
        const lessonTitle = selectedLessons.map((l) => l.title).join(" + ");
        const title = lessonTitle ? (hasCustom ? `${lessonTitle} + 自訂字` : lessonTitle) : `自訂生字 (${charCount}字)`;

        let targetLabel = "全體五年級";
        let targetStudentIds = [];
        if (draft.targetMode === "all4") targetLabel = "全體四年級";
        else if (draft.targetMode === "all") targetLabel = "全體學生";
        else if (draft.targetMode === "multi") {
          targetStudentIds = draft.targetStudentIds.slice();
          targetLabel = `自選 ${targetStudentIds.length} 位學生`;
        }

        const stages = Array.isArray(draft.stages) && draft.stages.length ? draft.stages.slice() : ["listen"];
        const newTask = {
          id: `task_${Date.now()}`,
          target: draft.targetMode,
          targetStudentIds,
          targetLabel,
          stages,
          mode: stages[0],
          group: draft.group,
          lessonIds: draft.lessonIds.slice(),
          customChars: draft.customChars || "",
          questionsPerStage: draft.questionsPerStage || "all",
          charOrder: draft.charOrder || "random",
          scene: draft.scene || "space",
          difficulty: draft.difficulty || "normal",
          allowHints: draft.allowHints !== false,
          correctionCount: typeof draft.correctionCount === "number" ? draft.correctionCount : 2,
          evalType: draft.evalType || "practice",
          startDate: draft.startDate || "",
          dueDate: draft.dueDate || "",
          title,
          charCount,
          createdAt: new Date().toISOString()
        };
        state.assignedTasks.unshift(newTask);
        state.teacherSettings.lastTaskConfig = JSON.parse(JSON.stringify(draft));
        saveSettings();
        saveTasks();
        window.EggyAudio.correct();
        render();
      };
    }

    // 2. 快速開始分頁
    const qs = state.quickStartDraft;
    bindSel("qs-student-sel", (v) => { qs.studentId = v; });
    bindSel("qs-mode-sel", (v) => { qs.mode = v; });
    bindSel("qs-scene-sel", (v) => { qs.scene = v; });
    bindSel("qs-diff-sel", (v) => { qs.difficulty = v; });
    document.querySelectorAll("[data-qs-group]").forEach((btn) => {
      btn.onclick = () => { qs.group = btn.dataset.qsGroup; render(); };
    });
    document.querySelectorAll("[data-qs-lesson]").forEach((btn) => {
      btn.onclick = () => {
        const lid = btn.dataset.qsLesson;
        qs.lessonIds = qs.lessonIds || [];
        const i = qs.lessonIds.indexOf(lid);
        if (i >= 0) qs.lessonIds.splice(i, 1);
        else qs.lessonIds.push(lid);
        render();
      };
    });
    const qsCustomEl = document.getElementById("qs-custom-chars");
    if (qsCustomEl) qsCustomEl.oninput = () => { qs.customChars = qsCustomEl.value; };
    const btnQsGo = document.getElementById("btn-qs-go");
    if (btnQsGo) btnQsGo.onclick = () => startQuickQuiz(qs);
    const btnQsSave = document.getElementById("btn-qs-save-preset");
    if (btnQsSave) {
      btnQsSave.onclick = () => {
        if (!qs.studentId) return;
        state.teacherSettings.studentPresets = state.teacherSettings.studentPresets || {};
        state.teacherSettings.studentPresets[qs.studentId] = JSON.parse(JSON.stringify(qs));
        saveSettings();
        window.EggyAudio.correct();
        render();
      };
    }
    document.querySelectorAll("[data-qs-launch-preset]").forEach((btn) => {
      btn.onclick = () => {
        const sid = btn.dataset.qsLaunchPreset;
        const preset = state.teacherSettings.studentPresets?.[sid];
        if (preset) startQuickQuiz(preset);
      };
    });

    // 3. 自由冒險權限與同步分頁
    bindSel("cfg-free-policy", (v) => {
      state.teacherSettings.freeExplorePolicy = v;
      saveSettings();
    });
    document.querySelectorAll("[data-cfg-mode]").forEach((btn) => {
      btn.onclick = () => {
        const m = btn.dataset.cfgMode;
        const arr = state.teacherSettings.allowedFreeModes || ["listen", "parts", "puzzle", "pk"];
        const i = arr.indexOf(m);
        if (i >= 0) { if (arr.length > 1) arr.splice(i, 1); }
        else arr.push(m);
        state.teacherSettings.allowedFreeModes = arr;
        saveSettings();
        render();
      };
    });
    document.querySelectorAll("[data-cfg-group]").forEach((btn) => {
      btn.onclick = () => {
        const g = btn.dataset.cfgGroup;
        const arr = state.teacherSettings.allowedFreeGroups || ["nanyi5a", "nanyi5b", "kang4a", "kang4b", "basic"];
        const i = arr.indexOf(g);
        if (i >= 0) { if (arr.length > 1) arr.splice(i, 1); }
        else arr.push(g);
        state.teacherSettings.allowedFreeGroups = arr;
        saveSettings();
        render();
      };
    });
    const btnSaveCfg = document.getElementById("btn-save-cfg");
    if (btnSaveCfg) {
      btnSaveCfg.onclick = async () => {
        state.teacherSettings.cloudSyncUrl = (document.getElementById("cfg-cloud-url")?.value || "").trim();
        await saveSettings();
        await saveTasks();
        window.EggyAudio.correct();
        alert("設定與同步資料已儲存！");
        render();
      };
    }
    const btnPullCloud = document.getElementById("btn-pull-cloud");
    if (btnPullCloud) {
      btnPullCloud.onclick = async () => {
        state.teacherSettings.cloudSyncUrl = (document.getElementById("cfg-cloud-url")?.value || "").trim();
        const ok = await pullCloudSync();
        alert(ok ? "✅ 已成功從雲端同步最新任務與紀錄！" : "⚠️ 未設定有效的雲端 URL 或目前無法連線。");
        render();
      };
    }
    const btnSyncQr = document.getElementById("btn-sync-qr");
    if (btnSyncQr) {
      btnSyncQr.onclick = () => {
        state.qrModal = { url: encodeSyncUrl(), lanUrl: null, fileName: "老師設定同步_QR碼" };
        render();
      };
    }
    document.querySelectorAll("[data-task-qr]").forEach((btn) => {
      btn.onclick = () => {
        const t = state.assignedTasks.find((x) => x.id === btn.dataset.taskQr);
        if (t) {
          state.qrModal = { url: encodeTaskUrl(t), lanUrl: null, fileName: makeQrFileName(t) };
          render();
        }
      };
    });
    document.querySelectorAll("[data-del-task]").forEach((btn) => {
      btn.onclick = () => {
        state.assignedTasks = state.assignedTasks.filter((x) => x.id !== btn.dataset.delTask);
        saveTasks();
        render();
      };
    });
    document.querySelectorAll("[data-view-stu]").forEach((btn) => {
      btn.onclick = () => {
        state.teacherSelectedStudentId = btn.dataset.viewStu;
        render();
      };
    });
    document.querySelectorAll("[data-print-stu]").forEach((btn) => {
      btn.onclick = () => {
        state.worksheetStudentId = btn.dataset.printStu;
        state.worksheetCustomErrors = null;
        state.worksheetTitle = "老師指派・個人錯字加強學習單";
        state.wsReturnView = "teacher";
        state.view = "worksheet";
        render();
      };
    });
    const btnCloseStu = document.getElementById("btn-close-stu-detail");
    if (btnCloseStu) {
      btnCloseStu.onclick = () => {
        state.teacherSelectedStudentId = null;
        render();
      };
    }
    const btnExportCsv = document.getElementById("btn-export-csv");
    if (btnExportCsv) {
      btnExportCsv.onclick = () => {
        const rows = [["班級", "姓名", "課別", "模式", "總題數", "一次寫對", "錯字", "時間"]];
        for (const r of state.results) {
          rows.push([
            r.studentCls,
            r.studentName,
            r.lessonTitle,
            r.mode,
            r.total,
            r.firstTryCorrect,
            (r.errors || []).map((e) => e.c).join(" "),
            r.timestamp
          ]);
        }
        const csv = "\uFEFF" + rows.map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `蛋仔生字測驗紀錄_${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
      };
    }
    const btnClearRes = document.getElementById("btn-clear-results");
    if (btnClearRes) {
      btnClearRes.onclick = async () => {
        if (!confirm("確定要清除所有學生的測驗紀錄嗎？")) return;
        state.results = [];
        localStorage.removeItem(STORAGE_RESULTS);
        try {
          await fetch("/api/results", { method: "DELETE" });
        } catch (_) {}
        render();
      };
    }

    // 答錯即時描寫訂正彈窗事件
    if (state.correctionModal) {
      const m = state.correctionModal;
      const item = m.item;
      const modalSpeak = document.getElementById("btn-modal-speak");
      if (modalSpeak) modalSpeak.onclick = () => speakText(`正確答案是，${makeSpeakPrompt(item)}`);

      const mCanvas = document.getElementById("modal-hw-canvas");
      if (mCanvas) {
        state.modalHwPad = new window.HandwritingPad(mCanvas);
        state.modalHwPad.setTraceChar(item.c);

        const penBtn = document.getElementById("modal-tool-pen");
        const eraBtn = document.getElementById("modal-tool-eraser");
        const undoBtn = document.getElementById("modal-tool-undo");
        const clrBtn = document.getElementById("modal-tool-clear");
        if (penBtn) penBtn.onclick = () => { state.modalHwPad.setMode("pen"); penBtn.classList.add("active"); eraBtn.classList.remove("active"); };
        if (eraBtn) eraBtn.onclick = () => { state.modalHwPad.setMode("eraser"); eraBtn.classList.add("active"); penBtn.classList.remove("active"); };
        if (undoBtn) undoBtn.onclick = () => state.modalHwPad.undo();
        if (clrBtn) clrBtn.onclick = () => state.modalHwPad.clear();

        const doneBtn = document.getElementById("btn-modal-done");
        if (doneBtn) {
          doneBtn.onclick = async () => {
            if (!state.modalHwPad.hasInk()) {
              document.getElementById("modal-feedback").textContent = `請先在田字格上描寫一次「${item.c}」喔！`;
              return;
            }
            doneBtn.disabled = true;
            doneBtn.textContent = "檢查中...";
            const res = await state.modalHwPad.recognize(item.c);
            const candidates = res.candidates || [];
            const shape = state.modalHwPad.offlineMatch(item.c);
            const tracePct = candidates.length > 0 && candidates[0] === item.c
              ? Math.min(100, Math.max(92, Math.round(88 + 12 * Math.min(1, shape.score / 0.85))))
              : Math.min(100, Math.round(shape.score * 120));
            const matched = tracePct >= 90 || (candidates.length > 0 && candidates.slice(0, 2).includes(item.c));

            if (matched) {
              m.traceDone = (m.traceDone || 0) + 1;
              const targetCount = m.traceTarget || 2;
              if (m.traceDone < targetCount) {
                window.EggyAudio.coin();
                m.feedback = `✅ 第 ${m.traceDone} 次描寫成功（準確度 ${tracePct}%）！請再描寫第 ${m.traceDone + 1} 次！`;
                render();
              } else {
                window.EggyAudio.correct();
                const q = state.quiz;
                state.correctionModal = null;
                if (q && !q.completedCurrent) {
                  q.details.push({ c: item.c, w: item.w, firstTryOk: false, recognized: `描寫訂正完成2次 (${tracePct}%)` });
                  q.completedCurrent = true;
                  q.feedback = { ok: true, msg: `✅ 太棒了！已完成「${item.c}」2 次描寫訂正（準確度 ${tracePct}%）！即將前往下一題...` };
                  persistCurrentQuiz();
                  scheduleAutoNextQuestion(1200);
                }
                render();
              }
            } else {
              window.EggyAudio.wrong();
              doneBtn.disabled = false;
              doneBtn.textContent = "✅ 描寫完成";
              const top1 = candidates[0] || "";
              const why = top1 && top1 !== item.c ? `（系統看成「${top1}」）` : "";
              document.getElementById("modal-feedback").textContent =
                `❌ 描寫還不夠正確喔（準確度 ${tracePct}%）${why}！請照著淺灰底字「${item.c}」一筆一畫描清楚！`;
            }
          };
        }
      }
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    initSpaceBackground();
    loadInitialData();

    // 全域工具列按鈕事件委派，確保畫筆／橡皮擦／復原／清除在任何情況皆可點擊
    document.addEventListener("click", (e) => {
      const btn = e.target && e.target.closest ? e.target.closest("#tool-pen, #tool-eraser, #tool-undo, #tool-clear, #modal-tool-pen, #modal-tool-eraser, #modal-tool-undo, #modal-tool-clear") : null;
      if (!btn) return;
      const id = btn.id;
      const isModal = id.startsWith("modal-");
      const pad = isModal ? state.modalHwPad : state.hwPad;
      if (!pad) return;
      const penEl = document.getElementById(isModal ? "modal-tool-pen" : "tool-pen");
      const eraEl = document.getElementById(isModal ? "modal-tool-eraser" : "tool-eraser");
      if (id.endsWith("pen")) {
        pad.setMode("pen");
        if (penEl) penEl.classList.add("active");
        if (eraEl) eraEl.classList.remove("active");
      } else if (id.endsWith("eraser")) {
        pad.setMode("eraser");
        if (eraEl) eraEl.classList.add("active");
        if (penEl) penEl.classList.remove("active");
      } else if (id.endsWith("undo")) {
        pad.undo();
      } else if (id.endsWith("clear")) {
        pad.clear();
      }
    });
  });
})();
