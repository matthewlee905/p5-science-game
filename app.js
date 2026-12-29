import { QUESTIONS, LESSON_NAMES, SCIENCE_SKILLS } from './questions.js';
import { sound } from './audio.js';
import { leaderboard } from './firebase-config.js';

// ==================== 工具函式 ====================
const $ = (id) => document.getElementById(id);

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function prepareQuestion(q) {
  const indexed = q.options.map((text, idx) => ({ text, isCorrect: idx === q.answer }));
  const shuffledOpts = shuffle(indexed);
  return {
    ...q,
    shuffledOptions: shuffledOpts.map((o) => o.text),
    correctIndex: shuffledOpts.findIndex((o) => o.isCorrect),
  };
}

function getPool(lessonKey) {
  if (lessonKey === 'all') return QUESTIONS;
  const num = Number(lessonKey);
  return QUESTIONS.filter((q) => q.lesson === num);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ==================== 全局狀態 ====================
const state = {
  selectedLesson: 'all',
  lastMode: 'solo',
  // Solo state
  solo: {
    questions: [],
    index: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    correctCount: 0,
    timeLeft: 20,
    timerId: null,
    locked: false,
    wrongList: [],
  },
  // Versus state
  vs: {
    questions: [],
    index: 0,
    p1Score: 0,
    p2Score: 0,
    tug: 0, // -5 (P1 wins) to +5 (P2 wins)
    p1Frozen: false,
    p2Frozen: false,
    p1FreezeTimer: null,
    p2FreezeTimer: null,
    roundResolved: false,
    wrongList: [],
    missedCurrentRound: false,
  },
  lbLesson: 'all',
};

const LETTERS = ['A', 'B', 'C', 'D'];
const SOLO_COUNT = 12;
const SOLO_SECONDS = 20;
const VS_MAX_ROUNDS = 15;
const VS_WIN_TUG = 5;

// ==================== 畫面切換 ====================
function showScreen(name) {
  sound.stopSpeech();
  document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
  $(`screen-${name}`).classList.add('active');
}

// ==================== 學生資料記憶 ====================
function loadProfile() {
  $('input-class').value = localStorage.getItem('p5_sci_class') || '';
  $('input-name').value = localStorage.getItem('p5_sci_name') || '';
}

function saveProfile() {
  localStorage.setItem('p5_sci_class', $('input-class').value.trim());
  localStorage.setItem('p5_sci_name', $('input-name').value.trim());
}

// ==================== 模式一：單人衝分挑戰 ====================
function startSolo() {
  saveProfile();
  state.lastMode = 'solo';

  const pool = shuffle(getPool(state.selectedLesson));
  const picked = pool.slice(0, Math.min(SOLO_COUNT, pool.length)).map(prepareQuestion);

  clearInterval(state.solo.timerId);
  state.solo = {
    questions: picked,
    index: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    correctCount: 0,
    timeLeft: SOLO_SECONDS,
    timerId: null,
    locked: false,
    wrongList: [],
  };

  showScreen('solo');
  renderSoloQuestion();
}

function renderSoloQuestion() {
  const s = state.solo;
  const q = s.questions[s.index];
  if (!q) {
    finishSolo();
    return;
  }

  s.locked = false;
  s.timeLeft = SOLO_SECONDS;

  $('solo-progress').textContent = `${s.index + 1} / ${s.questions.length}`;
  $('solo-progress-fill').style.width = `${(s.index / s.questions.length) * 100}%`;
  $('solo-score').textContent = s.score;
  $('solo-combo').textContent = `x${getComboMultiplier(s.combo)}`;
  $('solo-timer').textContent = `${s.timeLeft}s`;
  $('solo-lesson-tag').textContent = `第 ${q.lesson} 課`;
  $('solo-topic-tag').textContent = q.topic;
  $('solo-question-text').textContent = q.question;

  const grid = $('solo-options');
  grid.innerHTML = '';
  q.shuffledOptions.forEach((optText, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'option-btn';
    btn.innerHTML = `<span class="opt-letter">${LETTERS[idx]}</span><span>${escapeHtml(optText)}</span>`;
    btn.addEventListener('click', () => handleSoloAnswer(idx, btn));
    grid.appendChild(btn);
  });

  sound.speak(q.question);

  clearInterval(s.timerId);
  s.timerId = setInterval(() => {
    s.timeLeft -= 1;
    $('solo-timer').textContent = `${Math.max(0, s.timeLeft)}s`;
    if (s.timeLeft <= 0) {
      clearInterval(s.timerId);
      handleSoloTimeout();
    }
  }, 1000);
}

function getComboMultiplier(combo) {
  if (combo >= 8) return 3;
  if (combo >= 5) return 2.5;
  if (combo >= 3) return 2;
  if (combo >= 2) return 1.5;
  return 1;
}

function handleSoloAnswer(idx, clickedBtn) {
  const s = state.solo;
  if (s.locked) return;
  s.locked = true;
  clearInterval(s.timerId);

  const q = s.questions[s.index];
  const buttons = Array.from($('solo-options').children);

  if (idx === q.correctIndex) {
    clickedBtn.classList.add('correct');
    s.combo += 1;
    s.maxCombo = Math.max(s.maxCombo, s.combo);
    s.correctCount += 1;

    const mult = getComboMultiplier(s.combo);
    const speedBonus = Math.round(s.timeLeft * 5);
    const gained = Math.round((100 + speedBonus) * mult);
    s.score += gained;

    $('solo-score').textContent = s.score;
    $('solo-combo').textContent = `x${mult}`;
    sound.playCorrect(s.combo);

    setTimeout(() => {
      s.index += 1;
      renderSoloQuestion();
    }, 650);
  } else {
    clickedBtn.classList.add('wrong');
    if (buttons[q.correctIndex]) buttons[q.correctIndex].classList.add('correct');
    s.combo = 0;
    $('solo-combo').textContent = 'x1';
    sound.playWrong();
    s.wrongList.push(q);
    openExplainModal(q);
  }
}

function handleSoloTimeout() {
  const s = state.solo;
  if (s.locked) return;
  s.locked = true;
  const q = s.questions[s.index];
  const buttons = Array.from($('solo-options').children);
  if (buttons[q.correctIndex]) buttons[q.correctIndex].classList.add('correct');
  s.combo = 0;
  $('solo-combo').textContent = 'x1';
  sound.playWrong();
  s.wrongList.push(q);
  openExplainModal(q, true);
}

function openExplainModal(q, isTimeout = false) {
  const correctText = q.shuffledOptions[q.correctIndex];
  $('explain-correct-answer').textContent = correctText;
  $('explain-text').textContent = (isTimeout ? '⏰ 時間到！' : '') + q.explanation;
  $('solo-explain-modal').classList.remove('hidden');
  sound.speak(`正確答案係：${correctText}。${q.explanation}`);
}

function closeExplainModalAndNext() {
  sound.playClick();
  sound.stopSpeech();
  $('solo-explain-modal').classList.add('hidden');
  state.solo.index += 1;
  renderSoloQuestion();
}

async function finishSolo() {
  clearInterval(state.solo.timerId);
  sound.playVictory();
  $('solo-progress-fill').style.width = '100%';

  const s = state.solo;
  const total = s.questions.length || 1;
  const accuracy = Math.round((s.correctCount / total) * 100);
  const studentClass = $('input-class').value.trim() || '未填班別';
  const studentName = $('input-name').value.trim() || '匿名科學家';

  // 上傳排行榜
  const res = await leaderboard.submitScore(state.selectedLesson, {
    studentClass,
    studentName,
    score: s.score,
    accuracy,
    maxCombo: s.maxCombo,
  });

  $('result-trophy').textContent = accuracy >= 80 ? '🏆' : accuracy >= 50 ? '🎖️' : '🌱';
  $('result-title').textContent = accuracy >= 80 ? '太厲害喇！科學大師！' : '挑戰完成，繼續加油！';
  $('result-subtitle').textContent =
    `${studentClass} ${studentName}｜範圍：${LESSON_NAMES[state.selectedLesson]}｜` +
    (res.mode === 'cloud' ? '✅ 已即時同步至全班雲端排行榜！' : '📱 已記錄至本機試玩排行榜');

  $('result-stats').innerHTML = `
    <div class="stat-box"><span>總積分</span><strong>${s.score}</strong></div>
    <div class="stat-box"><span>答對題數</span><strong>${s.correctCount} / ${total}</strong></div>
    <div class="stat-box"><span>準確率</span><strong>${accuracy}%</strong></div>
    <div class="stat-box"><span>最高連擊</span><strong>${s.maxCombo} 連擊</strong></div>
  `;

  renderWrongReview(s.wrongList);
  showScreen('result');
}

// ==================== 模式二：雙人左右並排同屏對戰 ====================
function startVersus() {
  saveProfile();
  state.lastMode = 'versus';

  const pool = shuffle(getPool(state.selectedLesson));
  const picked = pool.slice(0, Math.min(VS_MAX_ROUNDS, pool.length)).map(prepareQuestion);

  clearTimeout(state.vs.p1FreezeTimer);
  clearTimeout(state.vs.p2FreezeTimer);

  state.vs = {
    questions: picked,
    index: 0,
    p1Score: 0,
    p2Score: 0,
    tug: 0,
    p1Frozen: false,
    p2Frozen: false,
    p1FreezeTimer: null,
    p2FreezeTimer: null,
    roundResolved: false,
    wrongList: [],
    missedCurrentRound: false,
  };

  $('p1-freeze').classList.add('hidden');
  $('p2-freeze').classList.add('hidden');
  updateTugBar();
  showScreen('versus');
  renderVersusRound();
}

function updateTugBar() {
  // tug ranges from -VS_WIN_TUG (P1 wins, 100% blue) to +VS_WIN_TUG (P2 wins, 0% blue)
  const pct = 50 - (state.vs.tug / VS_WIN_TUG) * 50;
  const clamped = Math.max(0, Math.min(100, pct));
  $('tug-p1-fill').style.width = `${clamped}%`;
  $('tug-marker').style.left = `${clamped}%`;
  $('vs-p1-score').textContent = state.vs.p1Score;
  $('vs-p2-score').textContent = state.vs.p2Score;
}

function renderVersusRound() {
  const v = state.vs;
  const q = v.questions[v.index];
  if (!q) {
    finishVersus();
    return;
  }

  v.roundResolved = false;
  v.missedCurrentRound = false;
  $('vs-skill-banner').classList.add('hidden');
  $('vs-round-label').textContent = `第 ${v.index + 1} / ${v.questions.length} 回合`;
  $('vs-lesson-tag').textContent = `第 ${q.lesson} 課 · ${q.topic}`;
  $('vs-question-text').textContent = q.question;

  renderPlayerOptions(1, q);
  renderPlayerOptions(2, q);
  sound.speak(q.question);
}

function renderPlayerOptions(playerNum, q) {
  const container = $(`vs-p${playerNum}-options`);
  container.innerHTML = '';
  q.shuffledOptions.forEach((optText, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'vs-opt-btn';
    btn.innerHTML = `<span class="opt-letter">${LETTERS[idx]}</span><span>${escapeHtml(optText)}</span>`;
    btn.addEventListener('click', () => handleVersusAnswer(playerNum, idx, btn));
    container.appendChild(btn);
  });
}

function freezePlayer(playerNum) {
  const v = state.vs;
  const key = playerNum === 1 ? 'p1Frozen' : 'p2Frozen';
  const timerKey = playerNum === 1 ? 'p1FreezeTimer' : 'p2FreezeTimer';
  const overlay = $(`p${playerNum}-freeze`);
  const secEl = $(`p${playerNum}-freeze-sec`);

  v[key] = true;
  overlay.classList.remove('hidden');
  secEl.textContent = '2';
  sound.playFreeze();

  clearTimeout(v[timerKey]);
  setTimeout(() => {
    if (v[key]) secEl.textContent = '1';
  }, 1000);

  v[timerKey] = setTimeout(() => {
    v[key] = false;
    overlay.classList.add('hidden');
  }, 2000);
}

function handleVersusAnswer(playerNum, idx, btn) {
  const v = state.vs;
  if (v.roundResolved) return;
  if (playerNum === 1 && v.p1Frozen) return;
  if (playerNum === 2 && v.p2Frozen) return;

  const q = v.questions[v.index];

  if (idx === q.correctIndex) {
    v.roundResolved = true;
    btn.classList.add('correct');

    if (playerNum === 1) {
      v.p1Score += 1;
      v.tug -= 1; // Push towards P1 (blue fills right)
    } else {
      v.p2Score += 1;
      v.tug += 1; // Push towards P2 (red fills left)
    }

    const skill = SCIENCE_SKILLS[Math.floor(Math.random() * SCIENCE_SKILLS.length)];
    const banner = $('vs-skill-banner');
    banner.textContent = `${playerNum === 1 ? '🔵 藍隊' : '🔴 紅隊'}發動：${skill}`;
    banner.classList.remove('hidden');

    updateTugBar();
    sound.playCorrect(3);

    setTimeout(() => {
      if (Math.abs(v.tug) >= VS_WIN_TUG) {
        finishVersus();
      } else {
        v.index += 1;
        renderVersusRound();
      }
    }, 950);
  } else {
    btn.classList.add('wrong');
    if (!v.missedCurrentRound) {
      v.missedCurrentRound = true;
      v.wrongList.push(q);
    }
    freezePlayer(playerNum);
  }
}

function finishVersus() {
  const v = state.vs;
  clearTimeout(v.p1FreezeTimer);
  clearTimeout(v.p2FreezeTimer);
  sound.playVictory();

  let winnerText = '平手！勢均力敵！';
  let trophy = '🤝';
  if (v.tug < 0 || (v.tug === 0 && v.p1Score > v.p2Score)) {
    winnerText = '🔵 藍隊（左邊同學）勝出！';
    trophy = '🏆';
  } else if (v.tug > 0 || (v.tug === 0 && v.p2Score > v.p1Score)) {
    winnerText = '🔴 紅隊（右邊同學）勝出！';
    trophy = '🏆';
  }

  $('result-trophy').textContent = trophy;
  $('result-title').textContent = winnerText;
  $('result-subtitle').textContent = `對戰範圍：${LESSON_NAMES[state.selectedLesson]}｜記得一齊睇下面嘅「錯題溫習小教室」！`;

  $('result-stats').innerHTML = `
    <div class="stat-box"><span>🔵 藍隊搶答勝出</span><strong>${v.p1Score} 題</strong></div>
    <div class="stat-box"><span>🔴 紅隊搶答勝出</span><strong>${v.p2Score} 題</strong></div>
    <div class="stat-box"><span>完成回合</span><strong>${Math.min(v.index + 1, v.questions.length)} 回合</strong></div>
  `;

  renderWrongReview(v.wrongList);
  showScreen('result');
}

// ==================== 錯題溫習小教室 ====================
function renderWrongReview(wrongList) {
  const section = $('wrong-review-section');
  const listEl = $('wrong-review-list');
  listEl.innerHTML = '';

  if (!wrongList || wrongList.length === 0) {
    section.classList.add('hidden');
    return;
  }

  section.classList.remove('hidden');
  wrongList.forEach((q) => {
    const correctAns = q.shuffledOptions[q.correctIndex];
    const item = document.createElement('div');
    item.className = 'wrong-item';
    item.innerHTML = `
      <div class="wrong-item-top">
        <div class="wrong-item-q">【第 ${q.lesson} 課】${escapeHtml(q.question)}</div>
        <button class="btn-speak" type="button">🗣️ 朗讀</button>
      </div>
      <div class="wrong-item-ans">✅ 正確答案：${escapeHtml(correctAns)}</div>
      <div class="wrong-item-exp">💡 ${escapeHtml(q.explanation)}</div>
    `;
    item.querySelector('.btn-speak').addEventListener('click', () => {
      sound.speak(`${q.question}。正確答案係：${correctAns}。${q.explanation}`, true);
    });
    listEl.appendChild(item);
  });
}

// ==================== 排行榜介面 ====================
function openLeaderboard(lessonKey = state.selectedLesson) {
  sound.playClick();
  state.lbLesson = lessonKey;
  $('leaderboard-modal').classList.remove('hidden');

  document.querySelectorAll('.lb-tab').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.lbLesson === lessonKey);
  });

  $('lb-list').innerHTML = '<div class="lb-empty">載入排行榜中...</div>';
  leaderboard.subscribe(lessonKey, renderLeaderboardRows);
}

function closeLeaderboard() {
  sound.playClick();
  leaderboard.stopListening();
  $('leaderboard-modal').classList.add('hidden');
}

function renderLeaderboardRows(rows, mode) {
  $('lb-mode-hint').textContent =
    mode === 'cloud'
      ? '☁️ 已接駁 Firebase 雲端，全班即時同步最高分'
      : '📱 本機試玩模式（填入 Firebase 設定後即可全班跨 iPad 同步）';

  const listEl = $('lb-list');
  if (!rows || rows.length === 0) {
    listEl.innerHTML = '<div class="lb-empty">呢個課次暫時未有紀錄，快啲玩一局做第一位冠軍啦！🚀</div>';
    return;
  }

  listEl.innerHTML = '';
  rows.forEach((row, idx) => {
    const rank = idx + 1;
    const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `${rank}`;
    const div = document.createElement('div');
    div.className = `lb-row ${rank <= 3 ? `top-${rank}` : ''}`;
    div.innerHTML = `
      <div class="lb-rank">${medal}</div>
      <div class="lb-player">
        <strong>${escapeHtml(row.studentName)}</strong>
        <span class="tag tag-blue">${escapeHtml(row.studentClass)}</span>
        <small>準確率 ${row.accuracy}% ｜ 最高 ${row.maxCombo} 連擊</small>
      </div>
      <div class="lb-score">${row.score} 分</div>
    `;
    listEl.appendChild(div);
  });
}

// ==================== 事件綁定與初始化 ====================
async function initApp() {
  loadProfile();

  const cloudReady = await leaderboard.init();
  $('cloud-status-badge').textContent = cloudReady
    ? '☁️ Firebase 全班雲端排行榜已連線'
    : '📱 本機試玩模式（可接駁 Firebase）';

  // 聲音開關
  $('btn-toggle-sfx').addEventListener('click', (e) => {
    sound.sfxEnabled = !sound.sfxEnabled;
    e.currentTarget.classList.toggle('active', sound.sfxEnabled);
    e.currentTarget.setAttribute('aria-pressed', String(sound.sfxEnabled));
    e.currentTarget.querySelector('.pill-icon').textContent = sound.sfxEnabled ? '🔊' : '🔇';
    if (sound.sfxEnabled) sound.playClick();
  });

  $('btn-toggle-tts').addEventListener('click', (e) => {
    sound.ttsEnabled = !sound.ttsEnabled;
    e.currentTarget.classList.toggle('active', sound.ttsEnabled);
    e.currentTarget.setAttribute('aria-pressed', String(sound.ttsEnabled));
    if (!sound.ttsEnabled) sound.stopSpeech();
    sound.playClick();
  });

  // 選課按鈕
  $('lesson-buttons').addEventListener('click', (e) => {
    const btn = e.target.closest('.lesson-btn');
    if (!btn) return;
    sound.playClick();
    state.selectedLesson = btn.dataset.lesson;
    document.querySelectorAll('.lesson-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
  });

  // 導航與啟動
  $('btn-home').addEventListener('click', () => {
    sound.playClick();
    clearInterval(state.solo.timerId);
    showScreen('home');
  });

  $('btn-start-solo').addEventListener('click', () => {
    sound.playClick();
    startSolo();
  });

  $('btn-start-versus').addEventListener('click', () => {
    sound.playClick();
    startVersus();
  });

  // 單人模式按鈕
  $('btn-solo-quit').addEventListener('click', () => {
    sound.playClick();
    clearInterval(state.solo.timerId);
    showScreen('home');
  });

  $('btn-solo-speak').addEventListener('click', () => {
    const q = state.solo.questions[state.solo.index];
    if (q) sound.speak(q.question, true);
  });

  $('btn-explain-speak').addEventListener('click', () => {
    const q = state.solo.questions[state.solo.index];
    if (q) {
      const correctText = q.shuffledOptions[q.correctIndex];
      sound.speak(`正確答案係：${correctText}。${q.explanation}`, true);
    }
  });

  $('btn-explain-next').addEventListener('click', closeExplainModalAndNext);

  // 雙人模式按鈕
  $('btn-vs-quit').addEventListener('click', () => {
    sound.playClick();
    finishVersus();
  });

  $('btn-vs-speak').addEventListener('click', () => {
    const q = state.vs.questions[state.vs.index];
    if (q) sound.speak(q.question, true);
  });

  // 結算畫面按鈕
  $('btn-play-again').addEventListener('click', () => {
    sound.playClick();
    if (state.lastMode === 'versus') startVersus();
    else startSolo();
  });

  $('btn-result-leaderboard').addEventListener('click', () => openLeaderboard(state.selectedLesson));
  $('btn-result-home').addEventListener('click', () => {
    sound.playClick();
    showScreen('home');
  });

  // 排行榜 Modal
  $('btn-open-leaderboard').addEventListener('click', () => openLeaderboard(state.selectedLesson));
  $('btn-close-leaderboard').addEventListener('click', closeLeaderboard);
  $('leaderboard-modal').addEventListener('click', (e) => {
    if (e.target.id === 'leaderboard-modal') closeLeaderboard();
  });

  document.querySelectorAll('.lb-tab').forEach((tab) => {
    tab.addEventListener('click', () => openLeaderboard(tab.dataset.lbLesson));
  });
}

initApp();
