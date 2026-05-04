import { chapters, teachers } from "./content.js";

const STORAGE_KEY = "moonbeam-chess-garden-progress";
const HOLD_DELAY_MS = 900;
const AUTO_ADVANCE_DELAY_MS = 1250;
const AUTO_REVEAL_DELAY_MS = 1350;

const defaultProgress = {
  selectedTeacherId: null,
  audioEnabled: true,
  completedChapters: [],
  unlockedChapters: ["board"],
  sparkleCount: 0,
  lastChapterId: "board"
};

const appState = {
  progress: loadProgress(),
  screen: "welcome",
  currentChapterId: null,
  currentStepIndex: 0,
  helperMessage: "",
  helperTone: "neutral",
  attemptCount: 0,
  revealAnswers: false,
  settingsOpen: false,
  holdTimerId: null,
  autoTimerId: null,
  boardOverride: null
};

let audioContext = null;

const app = document.querySelector("#app");

if (appState.progress.selectedTeacherId) {
  appState.screen = "home";
}

applyTheme();
renderApp();

document.addEventListener("click", handleClick);
document.addEventListener("pointerdown", handlePointerDown);
document.addEventListener("pointerup", clearHoldTimer);
document.addEventListener("pointercancel", clearHoldTimer);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    stopSpeech();
  }
});

function renderApp(options = {}) {
  applyTheme();
  app.innerHTML = `
    ${renderScreen()}
    ${appState.settingsOpen ? renderSettingsModal() : ""}
  `;

  if (options.speak) {
    speakCurrentLine();
  }
}

function renderScreen() {
  if (appState.screen === "home") {
    return renderHomeScreen();
  }

  if (appState.screen === "lesson") {
    return renderLessonScreen();
  }

  return renderWelcomeScreen();
}

function renderWelcomeScreen() {
  const teacherCards = teachers
    .map(
      (teacher) => `
        <button
          class="teacher-card ${teacher.id === appState.progress.selectedTeacherId ? "is-selected" : ""}"
          data-action="choose-teacher"
          data-teacher-id="${teacher.id}"
          data-teacher="${teacher.id}"
        >
          <div class="teacher-portrait-wrap">
            <img class="teacher-portrait" src="${teacher.portrait}" alt="${teacher.title}" />
          </div>
          <div class="teacher-meta">
            <span class="teacher-tag">${teacher.shortTitle}</span>
            <h2 class="teacher-name">${teacher.name}</h2>
            <p class="small-note">${teacher.title}</p>
          </div>
          <p class="teacher-preview">${teacher.greeting}</p>
        </button>
      `
    )
    .join("");

  const selectedTeacher = getSelectedTeacher();

  return `
    <section class="screen">
      <div class="hero-card">
        <div class="hero-header">
          <div class="brand">
            <div class="brand-badge">&#9823;</div>
            <div>
              <h1 class="brand-title">Moonbeam Chess Garden</h1>
              <p class="brand-subtitle">Tiny lessons. Soft voices. Gentle progress.</p>
            </div>
          </div>
          ${selectedTeacher ? `<button class="btn-secondary" data-action="go-home">Keep Going</button>` : ""}
        </div>
        <div class="hero-layout">
          <div class="hero-copy">
            <span class="eyebrow">For young learners</span>
            <p class="display-line">Pick a teacher and learn one move at a time.</p>
            <p class="lead">
              Each chapter uses short spoken lines, bright board hints, gentle sounds, and easy touch exercises.
            </p>
            <div class="action-row">
              <button class="btn-primary" data-action="preview-teacher">
                ${selectedTeacher ? `Hear ${selectedTeacher.name}` : "Hear a teacher"}
              </button>
              <button class="btn-secondary" data-action="toggle-audio">
                ${appState.progress.audioEnabled ? "Voice is on" : "Voice is off"}
              </button>
            </div>
          </div>
          <div class="panel">
            <div class="top-bar">
              <h2 class="teacher-name">Choose your guide</h2>
              <p class="small-note">Two calm friends are ready.</p>
            </div>
            <div class="teacher-grid">
              ${teacherCards}
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderHomeScreen() {
  const teacher = getSelectedTeacher();

  if (!teacher) {
    return renderWelcomeScreen();
  }

  const chapterCards = chapters
    .map((chapter) => {
      const isComplete = appState.progress.completedChapters.includes(chapter.id);
      const isUnlocked = appState.progress.unlockedChapters.includes(chapter.id);
      const statusText = isComplete ? "Shining bright" : isUnlocked ? "Ready to play" : "Opens after the chapter before it";
      const buttonLabel = isComplete ? "Play Again" : isUnlocked ? "Start Chapter" : "Locked for now";

      return `
        <article class="chapter-card ${isComplete ? "is-complete" : ""} ${!isUnlocked ? "is-locked" : ""}">
          <span class="chapter-tag">Chapter ${chapter.chapterNumber}</span>
          <h3 class="chapter-title">${chapter.title}</h3>
          <p class="chapter-description">${chapter.description}</p>
          <span class="status-pill">${statusText}</span>
          <div class="chapter-actions">
            <button
              class="chapter-play"
              data-action="start-chapter"
              data-chapter-id="${chapter.id}"
              ${isUnlocked ? "" : "disabled"}
            >
              ${buttonLabel}
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  return `
    <section class="screen">
      <div class="hero-card">
        <div class="home-header">
          <div class="brand">
            <div class="brand-badge">&#10022;</div>
            <div>
              <h1 class="brand-title">${teacher.title}</h1>
              <p class="brand-subtitle">${teacher.worldLabel} is glowing for you.</p>
            </div>
          </div>
          <div class="home-actions">
            <button class="btn-secondary" data-action="preview-teacher">Hear ${teacher.name}</button>
            <button class="ghost-btn" data-action="back-to-welcome">Change teacher</button>
          </div>
        </div>
        <div class="home-grid">
          <aside class="summary-card">
            <div class="teacher-panel">
              <div class="teacher-hero">
                <img class="teacher-avatar" src="${teacher.portrait}" alt="${teacher.title}" />
                <div>
                  <p class="small-note">Your teacher</p>
                  <h2 class="teacher-world">${teacher.name}</h2>
                  <p class="small-note">${teacher.intro}</p>
                </div>
              </div>
              <div>
                <p class="small-note">Sparkles earned</p>
                <div class="sparkle-strip">${renderSparkles(appState.progress.sparkleCount)}</div>
              </div>
              <div>
                <p class="small-note">Chapter glow</p>
                <div class="meter">${renderMeter(appState.progress.completedChapters.length, chapters.length)}</div>
              </div>
              <div class="empty-note">
                Hold the grown-up button if you want audio settings or a progress reset.
              </div>
              <button class="ghost-btn" data-action="open-settings-hold">Hold for grown-ups</button>
            </div>
          </aside>
          <div class="panel">
            <div class="top-bar">
              <div>
                <h2 class="teacher-name">Story path</h2>
                <p class="small-note">Choose a tiny chapter and play with touches.</p>
              </div>
            </div>
            <div class="chapter-list">
              ${chapterCards}
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderLessonScreen() {
  const teacher = getSelectedTeacher();
  const chapter = getCurrentChapter();
  const step = getCurrentStep();
  const isExercise = Boolean(step.exercise);
  const helperMessage = appState.helperMessage || (isExercise ? "Touch the board when you are ready." : "");
  const helperToneClass = appState.helperTone === "success" ? "is-success" : "";

  return `
    <section class="screen">
      <div class="hero-card">
        <div class="lesson-header">
          <div class="brand">
            <div class="brand-badge">&#10022;</div>
            <div>
              <h1 class="brand-title">${chapter.title}</h1>
              <p class="brand-subtitle">Step ${appState.currentStepIndex + 1} of ${chapter.steps.length}</p>
            </div>
          </div>
          <div class="control-row">
            <button class="tiny-btn" data-action="replay-line">Replay voice</button>
            <button class="tiny-btn" data-action="toggle-audio">
              ${appState.progress.audioEnabled ? "Voice on" : "Voice off"}
            </button>
            <button class="ghost-btn" data-action="go-home">Back home</button>
          </div>
        </div>
        <div class="lesson-grid">
          <aside class="summary-card">
            <div class="teacher-panel">
              <div class="teacher-hero">
                <img class="teacher-avatar" src="${teacher.portrait}" alt="${teacher.title}" />
                <div>
                  <p class="small-note">${teacher.worldLabel}</p>
                  <h2 class="teacher-world">${teacher.name}</h2>
                  <p class="small-note">${teacher.accentMood}</p>
                </div>
              </div>
              <div class="speech-card">
                <p class="lesson-text">${step.text}</p>
                <p class="prompt-text">${step.prompt || ""}</p>
              </div>
              ${helperMessage ? `<div class="helper-banner ${helperToneClass}">${helperMessage}</div>` : ""}
              <div>
                <p class="small-note">Chapter glow</p>
                <div class="meter">${renderMeter(appState.currentStepIndex + 1, chapter.steps.length)}</div>
              </div>
            </div>
          </aside>
          <div class="board-card">
            <div class="board-stage">
              <div class="board-frame">
                ${renderBoard(step)}
              </div>
              <div class="legend">
                <span class="legend-chip"><span class="dot"></span> lesson glow</span>
                <span class="legend-chip"><span class="dot-answer"></span> answer glow</span>
              </div>
            </div>
            <div class="control-row">
              ${
                isExercise
                  ? `<span class="small-note">Tap the board to answer.</span>`
                  : `<button class="btn-primary" data-action="next-step">Next</button>`
              }
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderSettingsModal() {
  const teacher = getSelectedTeacher();

  return `
    <div class="modal-backdrop" data-action="close-settings-backdrop">
      <div class="modal-card" role="dialog" aria-modal="true" aria-label="Grown-up settings">
        <div class="top-bar">
          <div>
            <h2 class="teacher-name">Grown-up settings</h2>
            <p class="small-note">A small place for progress and sound.</p>
          </div>
          <button class="icon-btn" data-action="close-settings">Close</button>
        </div>
        <div class="setting-row">
          <div>
            <strong>Voice and sounds</strong>
            <p class="small-note">Replay every line with a tap and keep fun move sounds on.</p>
          </div>
          <button
            class="toggle ${appState.progress.audioEnabled ? "is-on" : ""}"
            data-action="toggle-audio"
            aria-pressed="${String(appState.progress.audioEnabled)}"
          ></button>
        </div>
        <div class="setting-row">
          <div>
            <strong>Selected teacher</strong>
            <p class="small-note">${teacher ? teacher.title : "None yet"}</p>
          </div>
          <button class="btn-secondary" data-action="back-to-welcome">Change</button>
        </div>
        <div class="setting-row">
          <div>
            <strong>Progress</strong>
            <p class="small-note">
              ${appState.progress.completedChapters.length} chapters glowing, ${appState.progress.sparkleCount} sparkles earned.
            </p>
          </div>
          <button class="btn-secondary" data-action="reset-progress">Reset</button>
        </div>
      </div>
    </div>
  `;
}

function renderBoard(step) {
  const board = getRenderedBoard(step);
  const labels = [];
  const piecesBySquare = new Map((board.pieces || []).map((piece) => [piece.square, piece]));
  const goalsBySquare = new Map((board.goals || []).map((goal) => [goal.square, goal]));
  const answerSquares = new Set(appState.revealAnswers && step.exercise ? step.exercise.correctSquares : []);
  const highlightSquares = new Set(board.highlights || []);

  for (let rank = 8; rank >= 1; rank -= 1) {
    for (let fileIndex = 0; fileIndex < 8; fileIndex += 1) {
      const file = "abcdefgh"[fileIndex];
      const square = `${file}${rank}`;
      const isDark = (fileIndex + rank) % 2 === 1;
      const piece = piecesBySquare.get(square);
      const goal = goalsBySquare.get(square);
      const classes = [
        "square",
        isDark ? "is-dark" : "",
        highlightSquares.has(square) ? "is-highlight" : "",
        answerSquares.has(square) ? "is-answer is-pulsing" : "",
        piece?.justMoved ? "is-move-target" : "",
        step.exercise ? "" : "is-disabled"
      ]
        .filter(Boolean)
        .join(" ");

      labels.push(`
        <button
          class="${classes}"
          data-action="tap-square"
          data-square="${square}"
          data-label="${square}"
          ${step.exercise ? "" : "tabindex='-1'"}
        >
          ${piece ? renderPiece(piece.kind, piece.justMoved) : ""}
          ${goal ? renderGoal(goal.kind) : ""}
        </button>
      `);
    }
  }

  return `<div class="board-grid">${labels.join("")}</div>`;
}

function renderPiece(kind, isMoved = false) {
  return `
    <div class="piece-token ${kind} ${isMoved ? "is-moved" : ""}" aria-hidden="true">
      <span class="piece-shadow"></span>
      <span class="piece-base"></span>
      <span class="piece-body"></span>
      <span class="piece-head"></span>
      ${kind === "king" ? '<span class="piece-crown"></span><span class="piece-cross"></span>' : ""}
      ${kind === "rook" ? '<span class="piece-castle-top"></span><span class="piece-castle-cut piece-castle-cut-a"></span><span class="piece-castle-cut piece-castle-cut-b"></span>' : ""}
    </div>
  `;
}

function renderGoal(kind) {
  return `<div class="goal-token ${kind}" aria-hidden="true"></div>`;
}

function renderSparkles(count) {
  if (!count) {
    return '<p class="small-note">No sparkles yet. Start chapter one.</p>';
  }

  return Array.from({ length: count }, () => '<span class="sparkle-chip"></span>').join("");
}

function renderMeter(value, total) {
  return Array.from({ length: total }, (_, index) => {
    const isFilled = index < value;
    return `<span class="meter-dot ${isFilled ? "is-filled" : ""}"></span>`;
  }).join("");
}

function handleClick(event) {
  const target = event.target.closest("[data-action]");

  if (!target) {
    return;
  }

  const { action } = target.dataset;

  if (action === "choose-teacher") {
    chooseTeacher(target.dataset.teacherId);
    return;
  }

  if (action === "preview-teacher") {
    previewTeacher();
    return;
  }

  if (action === "toggle-audio") {
    toggleAudio();
    return;
  }

  if (action === "back-to-welcome") {
    stopSpeech();
    appState.screen = "welcome";
    appState.settingsOpen = false;
    renderApp();
    return;
  }

  if (action === "go-home") {
    stopSpeech();
    appState.screen = "home";
    appState.currentChapterId = null;
    appState.settingsOpen = false;
    clearAutoTimer();
    resetExerciseState();
    renderApp();
    return;
  }

  if (action === "start-chapter") {
    startChapter(target.dataset.chapterId);
    return;
  }

  if (action === "next-step") {
    advanceStep();
    return;
  }

  if (action === "tap-square") {
    handleSquareTap(target.dataset.square);
    return;
  }

  if (action === "replay-line") {
    speakCurrentLine(true);
    return;
  }

  if (action === "close-settings") {
    appState.settingsOpen = false;
    renderApp();
    return;
  }

  if (action === "close-settings-backdrop" && target === event.target) {
    appState.settingsOpen = false;
    renderApp();
    return;
  }

  if (action === "reset-progress") {
    resetProgress();
  }
}

function handlePointerDown(event) {
  const target = event.target.closest("[data-action='open-settings-hold']");

  if (!target) {
    return;
  }

  target.classList.add("is-hold");
  clearHoldTimer();
  appState.holdTimerId = window.setTimeout(() => {
    target.classList.remove("is-hold");
    appState.settingsOpen = true;
    renderApp();
  }, HOLD_DELAY_MS);
}

function clearHoldTimer() {
  if (appState.holdTimerId) {
    window.clearTimeout(appState.holdTimerId);
    appState.holdTimerId = null;
  }

  const heldButton = document.querySelector(".ghost-btn.is-hold");

  if (heldButton) {
    heldButton.classList.remove("is-hold");
  }
}

function chooseTeacher(teacherId) {
  appState.progress.selectedTeacherId = teacherId;
  saveProgress();
  appState.screen = "home";
  renderApp();
  previewTeacher();
}

function previewTeacher() {
  const teacher = getSelectedTeacher() || teachers[0];
  speakText(teacher.greeting, teacher.voice);
}

function toggleAudio() {
  appState.progress.audioEnabled = !appState.progress.audioEnabled;
  saveProgress();

  if (!appState.progress.audioEnabled) {
    stopSpeech();
  }

  renderApp();
}

function startChapter(chapterId) {
  appState.currentChapterId = chapterId;
  appState.currentStepIndex = 0;
  appState.screen = "lesson";
  appState.helperMessage = "";
  appState.helperTone = "neutral";
  resetExerciseState();
  renderApp({ speak: true });
}

function handleSquareTap(square) {
  const step = getCurrentStep();

  if (!step?.exercise || appState.autoTimerId) {
    return;
  }

  const isCorrect = step.exercise.correctSquares.includes(square);

  if (isCorrect) {
    appState.helperMessage = step.exercise.successLine;
    appState.helperTone = "success";
    appState.boardOverride = buildResolvedBoard(step, square);
    appState.progress.sparkleCount += 1;
    saveProgress();
    playSuccessSequence(Boolean(step.exercise.move));
    clearAutoTimer();
    appState.autoTimerId = window.setTimeout(() => {
      advanceStep();
    }, AUTO_ADVANCE_DELAY_MS);
    renderApp();
    return;
  }

  appState.attemptCount += 1;
  playSound("hint");

  if (appState.attemptCount === 1) {
    appState.helperMessage = step.rescue.firstRetry;
    appState.helperTone = "neutral";
  } else if (appState.attemptCount === 2) {
    appState.helperMessage = step.rescue.secondRetry;
    appState.helperTone = "neutral";
    appState.revealAnswers = true;
  } else {
    appState.helperMessage = step.rescue.revealLine;
    appState.helperTone = "neutral";
    appState.revealAnswers = true;
    appState.boardOverride = buildResolvedBoard(step, step.exercise.correctSquares[0]);
    clearAutoTimer();
    appState.autoTimerId = window.setTimeout(() => {
      advanceStep();
    }, AUTO_REVEAL_DELAY_MS);
  }

  renderApp();
}

function advanceStep() {
  clearAutoTimer();
  const chapter = getCurrentChapter();
  const step = getCurrentStep();

  if (step?.completeChapter) {
    completeChapter(chapter.id);
    return;
  }

  const nextIndex = appState.currentStepIndex + 1;

  if (nextIndex >= chapter.steps.length) {
    completeChapter(chapter.id);
    return;
  }

  appState.currentStepIndex = nextIndex;
  appState.helperMessage = "";
  appState.helperTone = "neutral";
  resetExerciseState();
  renderApp({ speak: true });
}

function completeChapter(chapterId) {
  if (!appState.progress.completedChapters.includes(chapterId)) {
    appState.progress.completedChapters.push(chapterId);
  }

  unlockNextChapter(chapterId);
  appState.progress.lastChapterId = chapterId;
  appState.progress = normalizeProgress(appState.progress);
  saveProgress();
  playSound("complete");
  appState.screen = "home";
  appState.currentChapterId = null;
  appState.helperMessage = "";
  appState.helperTone = "neutral";
  resetExerciseState();
  renderApp();
}

function resetExerciseState() {
  appState.attemptCount = 0;
  appState.revealAnswers = false;
  appState.boardOverride = null;
}

function resetProgress() {
  stopSpeech();
  clearAutoTimer();
  appState.progress = structuredClone(defaultProgress);
  appState.screen = "welcome";
  appState.currentChapterId = null;
  appState.currentStepIndex = 0;
  appState.helperMessage = "";
  appState.helperTone = "neutral";
  appState.settingsOpen = false;
  resetExerciseState();
  saveProgress();
  renderApp();
}

function loadProgress() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return normalizeProgress(structuredClone(defaultProgress));
    }

    return normalizeProgress({
      ...structuredClone(defaultProgress),
      ...JSON.parse(saved)
    });
  } catch {
    return normalizeProgress(structuredClone(defaultProgress));
  }
}

function saveProgress() {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizeProgress(appState.progress)));
}

function normalizeProgress(progress) {
  const normalized = {
    ...structuredClone(defaultProgress),
    ...progress
  };
  const unlockedSet = new Set(normalized.unlockedChapters || []);
  const completedSet = new Set(normalized.completedChapters || []);

  unlockedSet.add(chapters[0].id);

  chapters.forEach((chapter, index) => {
    if (completedSet.has(chapter.id) && chapters[index + 1]) {
      unlockedSet.add(chapters[index + 1].id);
    }
  });

  normalized.unlockedChapters = chapters
    .map((chapter) => chapter.id)
    .filter((chapterId) => unlockedSet.has(chapterId));
  normalized.completedChapters = chapters
    .map((chapter) => chapter.id)
    .filter((chapterId) => completedSet.has(chapterId));

  if (!normalized.lastChapterId || !chapters.some((chapter) => chapter.id === normalized.lastChapterId)) {
    normalized.lastChapterId = chapters[0].id;
  }

  return normalized;
}

function unlockNextChapter(chapterId) {
  const currentIndex = chapters.findIndex((chapter) => chapter.id === chapterId);
  const nextChapter = chapters[currentIndex + 1];

  if (nextChapter && !appState.progress.unlockedChapters.includes(nextChapter.id)) {
    appState.progress.unlockedChapters.push(nextChapter.id);
  }
}

function buildResolvedBoard(step, answerSquare) {
  const board = structuredClone(step.board || {});

  if (!step.exercise?.move) {
    board.highlights = [answerSquare];
    return board;
  }

  const fromSquare = step.exercise.move.from;
  const pieces = structuredClone(board.pieces || []);
  const pieceIndex = pieces.findIndex((piece) => piece.square === fromSquare);

  if (pieceIndex >= 0) {
    pieces[pieceIndex].square = answerSquare;
    pieces[pieceIndex].justMoved = true;
  } else if (pieces[0]) {
    pieces[0].square = answerSquare;
    pieces[0].justMoved = true;
  }

  board.pieces = pieces;
  board.highlights = [answerSquare];
  board.goals = (board.goals || []).filter((goal) => goal.square !== answerSquare);
  return board;
}

function getRenderedBoard(step) {
  return appState.boardOverride || step.board || {};
}

function getSelectedTeacher() {
  return teachers.find((teacher) => teacher.id === appState.progress.selectedTeacherId) || null;
}

function getCurrentChapter() {
  return chapters.find((chapter) => chapter.id === appState.currentChapterId) || chapters[0];
}

function getCurrentStep() {
  const chapter = getCurrentChapter();
  return chapter.steps[appState.currentStepIndex];
}

function applyTheme() {
  const teacher = getSelectedTeacher();
  document.body.dataset.theme = teacher ? teacher.id : "unicorn";
}

function speakCurrentLine(forceReplay = false) {
  if (appState.screen !== "lesson" && !(appState.screen === "welcome" && forceReplay)) {
    return;
  }

  if (!appState.progress.audioEnabled) {
    return;
  }

  if (appState.screen === "lesson") {
    const step = getCurrentStep();
    const teacher = getSelectedTeacher();
    speakText(step.text, teacher?.voice);
    return;
  }

  previewTeacher();
}

function speakText(text, voiceOptions) {
  if (!appState.progress.audioEnabled || !("speechSynthesis" in window) || !text) {
    return;
  }

  stopSpeech();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.pitch = voiceOptions?.pitch ?? 1;
  utterance.rate = voiceOptions?.rate ?? 0.92;
  utterance.volume = 0.95;
  window.speechSynthesis.speak(utterance);
}

function stopSpeech() {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

function clearAutoTimer() {
  if (appState.autoTimerId) {
    window.clearTimeout(appState.autoTimerId);
    appState.autoTimerId = null;
  }
}

function playSuccessSequence(includeMoveSound) {
  if (includeMoveSound) {
    playSound("move");
    window.setTimeout(() => playSound("success"), 120);
    return;
  }

  playSound("success");
}

function playSound(type) {
  if (!appState.progress.audioEnabled || !("AudioContext" in window || "webkitAudioContext" in window)) {
    return;
  }

  const Context = window.AudioContext || window.webkitAudioContext;

  if (!audioContext) {
    audioContext = new Context();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume();
  }

  const now = audioContext.currentTime;

  if (type === "move") {
    playTone(audioContext, now, 520, 0.07, "triangle", 0.07);
    playTone(audioContext, now + 0.06, 650, 0.09, "triangle", 0.05);
    return;
  }

  if (type === "success") {
    playTone(audioContext, now, 660, 0.11, "sine", 0.08);
    playTone(audioContext, now + 0.08, 880, 0.18, "sine", 0.07);
    return;
  }

  if (type === "complete") {
    playTone(audioContext, now, 660, 0.14, "triangle", 0.08);
    playTone(audioContext, now + 0.1, 880, 0.16, "triangle", 0.07);
    playTone(audioContext, now + 0.2, 1046, 0.24, "triangle", 0.06);
    return;
  }

  if (type === "hint") {
    playTone(audioContext, now, 320, 0.06, "square", 0.03);
    playTone(audioContext, now + 0.05, 280, 0.07, "square", 0.025);
  }
}

function playTone(context, startTime, frequency, duration, waveform, gainAmount) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = waveform;
  oscillator.frequency.setValueAtTime(frequency, startTime);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(gainAmount, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.03);
}
