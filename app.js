import { QUESTIONS, LESSON_NAMES, SCIENCE_SKILLS } from './questions.js';
import { ARCADE_DECKS, HEROES, BOSSES } from './arcade-data.js';
import { DIAGRAMS } from './diagrams.js';
import { sound } from './audio.js';
import { leaderboard } from './firebase-config.js';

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

const LETTERS = ['A', 'B', 'C', 'D'];
const SOLO_COUNT = 12;
const SOLO_SECONDS = 20;
const VS_MAX_ROUNDS = 15;
const VS_WIN_TUG = 5;

const state = {
  selectedLesson: 'all',
  selectedHeroId: HEROES[0].id,
  lastMode: 'solo',
  lbLesson: 'all',

  solo: {
    questions: [],
    index: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    correctCount: 0,
    timeLeft: SOLO_SECONDS,
    timerId: null,
    locked: false,
    wrongList: [],
    heroHp: 5,
    heroMaxHp: 5,
    bossHp: 1200,
    bossMaxHp: 1200,
    ultCharge: 0,
    ultBoostNext: false,
  },

  arcade: {
    running: false,
    rafId: null,
    timerId: null,
    lastFrame: 0,
    spawnAccum: 0,
    timeLeft: 60,
    hearts: 5,
    score: 0,
    combo: 0,
    maxCombo: 0,
    correctCount: 0,
    totalHandled: 0,
    decks: [],
    deckIdx: 0,
    items: [],
    nextItemId: 1,
    wrongList: [],
    dragging: null,
    toastTimer: null,
  },

  vs: {
    questions: [],
    index: 0,
    p1Score: 0,
    p2Score: 0,
    p1Streak: 0,
    p2Streak: 0,
    p1Shield: false,
    p2Shield: false,
    pendingFreezeTarget: 0, // 1 or 2: freeze that player for 5s when next round starts
    tug: 0,
    p1Frozen: false,
    p2Frozen: false,
    p1FreezeInterval: null,
    p2FreezeInterval: null,
    p1CorrectIdx: 0,
    p2CorrectIdx: 0,
    roundResolved: false,
    wrongList: [],
    missedCurrentRound: false,
  },
};

function getSelectedHero() {
  return HEROES.find((h) => h.id === state.selectedHeroId) || HEROES[0];
}

function stopAllTimers() {
  clearInterval(state.solo.timerId);
  stopArcadeLoops();
  clearInterval(state.vs.p1FreezeInterval);
  clearInterval(state.vs.p2FreezeInterval);
}

function showScreen(name) {
  sound.stopSpeech();
  stopAllTimers();
  document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
  $(`screen-${name}`).classList.add('active');
}

function loadProfile() {
  $('input-class').value = localStorage.getItem('p5_sci_class') || '';
  $('input-name').value = localStorage.getItem('p5_sci_name') || '';
}

function saveProfile() {
  localStorage.setItem('p5_sci_class', $('input-class').value.trim());
  localStorage.setItem('p5_sci_name', $('input-name').value.trim());
}

// ==================== HERO PICKER ====================
function renderHeroPicker() {
  const wrap = $('hero-picker');
  wrap.innerHTML = '';
  HEROES.forEach((h) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `hero-pick-btn ${h.id === state.selectedHeroId ? 'active' : ''}`;
    btn.innerHTML = `
      <span class="hp-emoji">${h.emoji}</span>
      <strong>${h.name}</strong>
      <small>必殺：${h.ultimateName.slice(0, 6)}</small>
    `;
    btn.addEventListener('click', () => {
      sound.playClick();
      state.selectedHeroId = h.id;
      renderHeroPicker();
    });
    wrap.appendChild(btn);
  });
}

// ==================== MODE 1: 怪獸 BOSS 闖關戰 ====================
function startSolo() {
  saveProfile();
  state.lastMode = 'solo';

  const pool = shuffle(getPool(state.selectedLesson));
  const picked = pool.slice(0, Math.min(SOLO_COUNT, pool.length)).map(prepareQuestion);
  const boss = BOSSES[state.selectedLesson] || BOSSES.all;
  const hero = getSelectedHero();

  showScreen('solo');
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
    heroHp: 5,
    heroMaxHp: 5,
    bossHp: picked.length * 110,
    bossMaxHp: picked.length * 110,
    ultCharge: 0,
    ultBoostNext: false,
  };

  $('rpg-hero-name').textContent = `${hero.emoji} ${hero.name}`;
  $('rpg-hero-sprite').textContent = hero.emoji;
  $('rpg-boss-name').textContent = `${boss.emoji} ${boss.name}`;
  $('rpg-boss-sprite').textContent = boss.emoji;

  updateRpgVisuals();
  renderSoloQuestion();
}

function updateRpgVisuals() {
  const s = state.solo;
  const hero = getSelectedHero();
  const hearts = '❤️'.repeat(Math.max(0, s.heroHp)) + '🖤'.repeat(Math.max(0, s.heroMaxHp - s.heroHp));
  $('rpg-hero-hearts').textContent = hearts;

  const bossPct = Math.max(0, (s.bossHp / s.bossMaxHp) * 100);
  $('rpg-boss-hp-fill').style.width = `${bossPct}%`;
  $('rpg-boss-hp-text').textContent = `${Math.max(0, s.bossHp)} / ${s.bossMaxHp} HP`;

  const ultPct = Math.min(100, (s.ultCharge / 3) * 100);
  $('rpg-ult-fill').style.width = `${ultPct}%`;
  const ultBtn = $('btn-rpg-ult');
  if (s.ultCharge >= 3) {
    ultBtn.disabled = false;
    ultBtn.classList.add('ready');
    ultBtn.textContent = `🔥 發動：${hero.ultimateName}！`;
  } else {
    ultBtn.disabled = true;
    ultBtn.classList.remove('ready');
    ultBtn.textContent = s.ultBoostNext
      ? '⚡ 下一擊雙倍傷害已就緒！'
      : `⚡ 必殺技儲氣 (${s.ultCharge}/3)`;
  }
}

function spawnBattleFx(direction, emoji, popupText, popupClass = '') {
  const layer = $('rpg-fx-layer');
  const proj = document.createElement('div');
  proj.className = `projectile ${direction === 'right' ? 'fly-right' : 'fly-left'}`;
  proj.textContent = emoji;
  layer.appendChild(proj);

  const stage = $('rpg-stage');
  const attacker = direction === 'right' ? $('rpg-hero-sprite') : $('rpg-boss-sprite');
  const defender = direction === 'right' ? $('rpg-boss-sprite') : $('rpg-hero-sprite');

  attacker.classList.add(direction === 'right' ? 'lunge-right' : 'lunge-left');
  setTimeout(() => attacker.classList.remove('lunge-right', 'lunge-left'), 220);

  setTimeout(() => {
    proj.remove();
    defender.classList.add('hit-flash');
    stage.classList.add('shake');
    setTimeout(() => {
      defender.classList.remove('hit-flash');
      stage.classList.remove('shake');
    }, 360);

    const dmg = document.createElement('div');
    dmg.className = `dmg-popup ${popupClass}`;
    dmg.style.left = direction === 'right' ? '72%' : '18%';
    dmg.textContent = popupText;
    layer.appendChild(dmg);
    setTimeout(() => dmg.remove(), 860);
  }, 320);
}

function triggerUltimate() {
  const s = state.solo;
  if (s.ultCharge < 3 || s.locked) return;
  const hero = getSelectedHero();
  s.ultCharge = 0;
  s.ultBoostNext = true;

  const bonusDmg = 220;
  s.bossHp = Math.max(0, s.bossHp - bonusDmg);
  s.score += 250;
  if (s.heroHp < s.heroMaxHp) s.heroHp += 1;

  $('solo-score').textContent = s.score;
  $('rpg-stage').classList.add('ult-flash');
  setTimeout(() => $('rpg-stage').classList.remove('ult-flash'), 650);

  sound.playUltimate();
  spawnBattleFx('right', '🌟', `必殺 -${bonusDmg}! +1❤️`, 'crit');
  updateRpgVisuals();

  if (s.bossHp <= 0) {
    s.locked = true;
    clearInterval(s.timerId);
    setTimeout(() => finishSolo(true), 700);
  }
}

function renderSoloQuestion() {
  const s = state.solo;
  if (s.heroHp <= 0) {
    finishSolo(false);
    return;
  }
  const q = s.questions[s.index];
  if (!q || s.bossHp <= 0) {
    finishSolo(s.bossHp <= 0 || s.heroHp > 0);
    return;
  }

  s.locked = false;
  s.timeLeft = SOLO_SECONDS;

  $('solo-progress').textContent = `${s.index + 1} / ${s.questions.length}`;
  $('solo-score').textContent = s.score;
  $('solo-combo').textContent = `x${getComboMultiplier(s.combo)}`;
  $('solo-timer').textContent = `${s.timeLeft}s`;
  $('solo-lesson-tag').textContent = `第 ${q.lesson} 課`;
  $('solo-topic-tag').textContent = q.topic;
  $('solo-question-text').textContent = q.question;

  const soloDiag = $('solo-diagram');
  if (q.diagram && DIAGRAMS[q.diagram]) {
    soloDiag.innerHTML = DIAGRAMS[q.diagram];
    soloDiag.classList.remove('hidden');
  } else {
    soloDiag.innerHTML = '';
    soloDiag.classList.add('hidden');
  }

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
  const hero = getSelectedHero();
  const boss = BOSSES[state.selectedLesson] || BOSSES.all;

  if (idx === q.correctIndex) {
    clickedBtn.classList.add('correct');
    s.combo += 1;
    s.maxCombo = Math.max(s.maxCombo, s.combo);
    s.correctCount += 1;
    s.ultCharge = Math.min(3, s.ultCharge + 1);

    const mult = getComboMultiplier(s.combo);
    const speedBonus = Math.round(s.timeLeft * 5);
    const ultMult = s.ultBoostNext ? 2 : 1;
    s.ultBoostNext = false;

    const dmg = Math.round((110 + s.combo * 18) * ultMult);
    const gained = Math.round((100 + speedBonus) * mult * (ultMult > 1 ? 1.5 : 1));
    s.bossHp = Math.max(0, s.bossHp - dmg);
    s.score += gained;

    $('solo-score').textContent = s.score;
    $('solo-combo').textContent = `x${mult}`;
    updateRpgVisuals();

    sound.playLaser();
    sound.playCorrect(s.combo);
    spawnBattleFx('right', hero.projectile, ultMult > 1 ? `CRIT -${dmg}!` : `-${dmg}!`, ultMult > 1 || s.combo >= 3 ? 'crit' : '');

    setTimeout(() => {
      s.index += 1;
      renderSoloQuestion();
    }, 750);
  } else {
    clickedBtn.classList.add('wrong');
    if (buttons[q.correctIndex]) buttons[q.correctIndex].classList.add('correct');
    s.combo = 0;
    s.heroHp = Math.max(0, s.heroHp - 1);
    $('solo-combo').textContent = 'x1';
    updateRpgVisuals();
    sound.playWrong();
    spawnBattleFx('left', boss.projectile, '-1 ❤️', '');
    s.wrongList.push(q);
    setTimeout(() => openExplainModal(q), 420);
  }
}

function handleSoloTimeout() {
  const s = state.solo;
  if (s.locked) return;
  s.locked = true;
  const q = s.questions[s.index];
  const boss = BOSSES[state.selectedLesson] || BOSSES.all;
  const buttons = Array.from($('solo-options').children);
  if (buttons[q.correctIndex]) buttons[q.correctIndex].classList.add('correct');
  s.combo = 0;
  s.heroHp = Math.max(0, s.heroHp - 1);
  $('solo-combo').textContent = 'x1';
  updateRpgVisuals();
  sound.playWrong();
  spawnBattleFx('left', boss.projectile, '超時 -1 ❤️', '');
  s.wrongList.push(q);
  setTimeout(() => openExplainModal(q, true), 420);
}

function openExplainModal(q, isTimeout = false) {
  const correctText = q.shuffledOptions[q.correctIndex];
  $('explain-correct-answer').textContent = correctText;
  $('explain-text').textContent = (isTimeout ? '⏰ 時間到！' : '') + q.explanation;
  $('solo-explain-modal').classList.remove('hidden');
  sound.speak(`正確破招係：${correctText}。${q.explanation}`);
}

function closeExplainModalAndNext() {
  sound.playClick();
  sound.stopSpeech();
  $('solo-explain-modal').classList.add('hidden');
  state.solo.index += 1;
  renderSoloQuestion();
}

async function finishSolo(victory = true) {
  clearInterval(state.solo.timerId);
  sound.playVictory();

  const s = state.solo;
  const boss = BOSSES[state.selectedLesson] || BOSSES.all;
  const total = Math.max(1, s.index);
  const accuracy = Math.round((s.correctCount / Math.max(1, s.questions.length)) * 100);
  const studentClass = $('input-class').value.trim() || '未填班別';
  const studentName = $('input-name').value.trim() || '匿名科學家';

  const bonusClear = s.bossHp <= 0 ? 300 : 0;
  const finalScore = s.score + bonusClear;

  const res = await leaderboard.submitScore(state.selectedLesson, {
    studentClass,
    studentName,
    score: finalScore,
    accuracy,
    maxCombo: s.maxCombo,
    gameMode: '🐉 Boss戰',
    correctCount: s.correctCount,
    totalCount: s.questions.length,
    wrongItems: s.wrongList.map((q) => ({
      lesson: q.lesson,
      topic: q.topic || '綜合知識',
      question: q.question,
    })),
  });

  $('result-trophy').textContent = s.bossHp <= 0 ? '👑' : victory ? '🏆' : '💥';
  $('result-title').textContent =
    s.bossHp <= 0
      ? `擊敗了 ${boss.name}！（通關 +300 分）`
      : s.heroHp <= 0
      ? `被 ${boss.name} 擊退了，睇完破招再戰！`
      : '戰鬥結束！表現出色！';
  $('result-subtitle').textContent =
    `${studentClass} ${studentName}｜範圍：${LESSON_NAMES[state.selectedLesson]}｜` +
    (res.mode === 'cloud' ? '✅ 已即時同步至全班雲端排行榜！' : '📱 已記錄至本機排行榜');

  $('result-stats').innerHTML = `
    <div class="stat-box"><span>最終積分</span><strong>${finalScore}</strong></div>
    <div class="stat-box"><span>答對題數</span><strong>${s.correctCount} / ${s.questions.length}</strong></div>
    <div class="stat-box"><span>剩餘生命</span><strong>${'❤️'.repeat(s.heroHp) || '0'}</strong></div>
    <div class="stat-box"><span>最高連擊</span><strong>${s.maxCombo} 連擊</strong></div>
  `;

  renderWrongReview(s.wrongList);
  showScreen('result');
}

// ==================== MODE 2: 60s 極速分類街機 ====================
function getArcadeDecksForLesson(lessonKey) {
  if (lessonKey === 'all') return shuffle(ARCADE_DECKS);
  const num = Number(lessonKey);
  const filtered = ARCADE_DECKS.filter((d) => d.lesson === num);
  return filtered.length ? filtered : ARCADE_DECKS;
}

function stopArcadeLoops() {
  state.arcade.running = false;
  cancelAnimationFrame(state.arcade.rafId);
  clearInterval(state.arcade.timerId);
  clearTimeout(state.arcade.toastTimer);
}

function startArcade() {
  saveProfile();
  state.lastMode = 'arcade';
  showScreen('arcade');

  const decks = getArcadeDecksForLesson(state.selectedLesson);
  state.arcade = {
    running: true,
    rafId: null,
    timerId: null,
    lastFrame: performance.now(),
    spawnAccum: 1.4,
    timeLeft: 60,
    hearts: 5,
    score: 0,
    combo: 0,
    maxCombo: 0,
    correctCount: 0,
    totalHandled: 0,
    decks,
    deckIdx: 0,
    items: [],
    nextItemId: 1,
    wrongList: [],
    dragging: null,
    toastTimer: null,
  };

  $('arcade-items-layer').innerHTML = '';
  $('arcade-field').classList.remove('fever');
  $('arcade-fever-badge').classList.add('hidden');
  setupArcadeDeck(0);
  updateArcadeHud();

  state.arcade.timerId = setInterval(() => {
    const a = state.arcade;
    if (!a.running) return;
    a.timeLeft -= 1;
    $('arcade-timer').textContent = `${Math.max(0, a.timeLeft)}s`;

    // 四課大綜合時每 20 秒切換一個新分類工廠波次！
    if (a.decks.length > 1 && (a.timeLeft === 40 || a.timeLeft === 20)) {
      a.deckIdx = (a.deckIdx + 1) % a.decks.length;
      clearArcadeItems();
      setupArcadeDeck(a.deckIdx);
      showArcadeToast(`🚀 切換關卡：${a.decks[a.deckIdx].title}`, true);
      sound.playPowerup();
    }

    if (a.timeLeft <= 0) {
      finishArcade();
    }
  }, 1000);

  state.arcade.rafId = requestAnimationFrame(arcadeTick);
}

function clearArcadeItems() {
  state.arcade.items.forEach((it) => it.el.remove());
  state.arcade.items = [];
}

function setupArcadeDeck(idx) {
  const deck = state.arcade.decks[idx];
  $('arcade-deck-title').textContent = deck.title;
  $('arcade-deck-sub').textContent = deck.subtitle;

  const binsWrap = $('arcade-bins');
  binsWrap.innerHTML = '';
  deck.bins.forEach((b) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `arcade-bin ${b.color}`;
    btn.dataset.binId = b.id;
    btn.textContent = b.label;
    btn.addEventListener('click', () => handleArcadeBinTap(b.id));
    binsWrap.appendChild(btn);
  });
}

function updateArcadeHud() {
  const a = state.arcade;
  $('arcade-hearts').textContent = '❤️'.repeat(Math.max(0, a.hearts)) + '🖤'.repeat(Math.max(0, 5 - a.hearts));
  $('arcade-timer').textContent = `${Math.max(0, a.timeLeft)}s`;
  $('arcade-combo').textContent = a.combo;
  $('arcade-score').textContent = a.score;

  const isFever = a.combo >= 5;
  $('arcade-field').classList.toggle('fever', isFever);
  $('arcade-fever-badge').classList.toggle('hidden', !isFever);
}

function showArcadeToast(msg, isOk) {
  const el = $('arcade-toast');
  el.textContent = msg;
  el.className = `arcade-toast ${isOk ? 'ok' : 'bad'}`;
  clearTimeout(state.arcade.toastTimer);
  state.arcade.toastTimer = setTimeout(() => el.classList.add('hidden'), 1500);
}

function spawnArcadeItem() {
  const a = state.arcade;
  if (a.items.length >= 4) return;
  const deck = a.decks[a.deckIdx];
  const field = $('arcade-field');
  const rect = field.getBoundingClientRect();
  const cardW = Math.min(240, rect.width * 0.72);
  const maxX = Math.max(10, rect.width - cardW - 12);

  const template = deck.items[Math.floor(Math.random() * deck.items.length)];
  const x = 8 + Math.random() * maxX;
  const y = -58;
  const baseSpeed = 48 + Math.min(55, a.score / 85);

  const el = document.createElement('div');
  el.className = 'falling-card';
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.innerHTML = `<span class="falling-icon">${template.icon}</span><span class="falling-text">${escapeHtml(template.text)}</span>`;

  const itemObj = {
    id: a.nextItemId++,
    data: template,
    deck,
    x,
    y,
    speed: baseSpeed + Math.random() * 14,
    el,
    dragging: false,
  };

  attachArcadeDrag(itemObj);
  $('arcade-items-layer').appendChild(el);
  a.items.push(itemObj);
}

function attachArcadeDrag(itemObj) {
  const el = itemObj.el;
  let offsetX = 0;
  let offsetY = 0;

  el.addEventListener('pointerdown', (e) => {
    if (!state.arcade.running) return;
    e.preventDefault();
    itemObj.dragging = true;
    el.classList.add('dragging');
    el.setPointerCapture(e.pointerId);
    const fieldRect = $('arcade-field').getBoundingClientRect();
    offsetX = e.clientX - fieldRect.left - itemObj.x;
    offsetY = e.clientY - fieldRect.top - itemObj.y;
  });

  el.addEventListener('pointermove', (e) => {
    if (!itemObj.dragging) return;
    const fieldRect = $('arcade-field').getBoundingClientRect();
    itemObj.x = e.clientX - fieldRect.left - offsetX;
    itemObj.y = e.clientY - fieldRect.top - offsetY;
    el.style.left = `${itemObj.x}px`;
    el.style.top = `${itemObj.y}px`;

    // Highlight hovered bin
    document.querySelectorAll('.arcade-bin').forEach((binEl) => {
      const r = binEl.getBoundingClientRect();
      const over = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      binEl.classList.toggle('drag-over', over);
    });
  });

  const endDrag = (e) => {
    if (!itemObj.dragging) return;
    itemObj.dragging = false;
    el.classList.remove('dragging');

    let droppedBinId = null;
    document.querySelectorAll('.arcade-bin').forEach((binEl) => {
      binEl.classList.remove('drag-over');
      const r = binEl.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top - 24 && e.clientY <= r.bottom + 24) {
        droppedBinId = binEl.dataset.binId;
      }
    });

    if (droppedBinId) {
      resolveArcadeItem(itemObj, droppedBinId);
    }
  };

  el.addEventListener('pointerup', endDrag);
  el.addEventListener('pointercancel', endDrag);
}

function handleArcadeBinTap(binId) {
  const a = state.arcade;
  if (!a.running || a.items.length === 0) return;
  // 鎖定最接近危險線（y 最大）的一張卡！
  const lowest = [...a.items].sort((p, q) => q.y - p.y)[0];
  if (lowest) {
    resolveArcadeItem(lowest, binId);
  }
}

function resolveArcadeItem(itemObj, chosenBinId) {
  const a = state.arcade;
  const idx = a.items.findIndex((i) => i.id === itemObj.id);
  if (idx === -1) return;
  a.items.splice(idx, 1);
  itemObj.el.remove();
  a.totalHandled += 1;

  const isCorrect = chosenBinId === itemObj.data.bin;
  if (isCorrect) {
    a.combo += 1;
    a.maxCombo = Math.max(a.maxCombo, a.combo);
    a.correctCount += 1;
    const mult = a.combo >= 5 ? 2 : 1;
    const pts = 100 * mult + Math.min(50, a.combo * 5);
    a.score += pts;
    sound.playCorrect(a.combo);
    showArcadeToast(`✅ 正確！+${pts} 分${mult === 2 ? ' (🔥FEVER x2)' : ''}`, true);
  } else {
    a.combo = 0;
    a.hearts -= 1;
    sound.playWrong();
    const rightBin = itemObj.deck.bins.find((b) => b.id === itemObj.data.bin);
    showArcadeToast(`❌ 應該放入「${rightBin ? rightBin.label : ''}」！`, false);
    recordArcadeWrong(itemObj, rightBin ? rightBin.label : '');
    if (a.hearts <= 0) {
      updateArcadeHud();
      finishArcade();
      return;
    }
  }
  updateArcadeHud();
}

function recordArcadeWrong(itemObj, rightBinLabel) {
  const a = state.arcade;
  if (!a.wrongList.some((w) => w.question === itemObj.data.text)) {
    a.wrongList.push({
      lesson: itemObj.deck.lesson,
      topic: itemObj.deck.title.replace(/^[^：]+：/, ''),
      question: `【分類街機】「${itemObj.data.text}」應歸類到哪裡？`,
      shuffledOptions: [rightBinLabel],
      correctIndex: 0,
      explanation: itemObj.data.explanation,
    });
  }
}

function arcadeTick(now) {
  const a = state.arcade;
  if (!a.running) return;

  const dt = Math.min(0.05, (now - a.lastFrame) / 1000);
  a.lastFrame = now;

  const spawnInterval = Math.max(1.15, 2.25 - a.score / 2800);
  a.spawnAccum += dt;
  if (a.spawnAccum >= spawnInterval) {
    a.spawnAccum = 0;
    spawnArcadeItem();
  }

  const fieldH = $('arcade-field').clientHeight || 340;
  const dangerY = fieldH - 72;

  // Highlight lowest card so student knows which one quick-tap will shoot
  let lowest = null;
  for (const it of a.items) {
    if (!it.dragging) {
      it.y += it.speed * dt;
      it.el.style.top = `${it.y}px`;
    }
    if (!lowest || it.y > lowest.y) lowest = it;
  }

  for (let i = a.items.length - 1; i >= 0; i--) {
    const it = a.items[i];
    it.el.classList.toggle('target-lock', lowest && it.id === lowest.id);

    if (!it.dragging && it.y >= dangerY) {
      a.items.splice(i, 1);
      it.el.remove();
      a.totalHandled += 1;
      a.combo = 0;
      a.hearts -= 1;
      sound.playWrong();
      const rightBin = it.deck.bins.find((b) => b.id === it.data.bin);
      showArcadeToast(`💥 撞線漏接！正確是「${rightBin ? rightBin.label : ''}」`, false);
      recordArcadeWrong(it, rightBin ? rightBin.label : '');
      updateArcadeHud();
      if (a.hearts <= 0) {
        finishArcade();
        return;
      }
    }
  }

  a.rafId = requestAnimationFrame(arcadeTick);
}

async function finishArcade() {
  stopArcadeLoops();
  sound.playVictory();

  const a = state.arcade;
  const accuracy = a.totalHandled > 0 ? Math.round((a.correctCount / a.totalHandled) * 100) : 0;
  const studentClass = $('input-class').value.trim() || '未填班別';
  const studentName = $('input-name').value.trim() || '匿名科學家';

  const res = await leaderboard.submitScore(state.selectedLesson, {
    studentClass,
    studentName,
    score: a.score,
    accuracy,
    maxCombo: a.maxCombo,
    gameMode: '🏭 極速分類',
    correctCount: a.correctCount,
    totalCount: a.totalHandled,
    wrongItems: a.wrongList.map((w) => ({
      lesson: w.lesson,
      topic: w.topic || '極速分類',
      question: w.question,
    })),
  });

  $('result-trophy').textContent = a.score >= 1500 ? '🏆' : '⚡';
  $('result-title').textContent = a.hearts <= 0 ? '生命耗盡！工廠停機！' : '60 秒極速分類完成！';
  $('result-subtitle').textContent =
    `${studentClass} ${studentName}｜範圍：${LESSON_NAMES[state.selectedLesson]}｜` +
    (res.mode === 'cloud' ? '✅ 已即時同步至全班雲端排行榜！' : '📱 已記錄至本機排行榜');

  $('result-stats').innerHTML = `
    <div class="stat-box"><span>街機總分</span><strong>${a.score}</strong></div>
    <div class="stat-box"><span>成功分類</span><strong>${a.correctCount} 個</strong></div>
    <div class="stat-box"><span>準確率</span><strong>${accuracy}%</strong></div>
    <div class="stat-box"><span>最高連擊</span><strong>${a.maxCombo} 連擊</strong></div>
  `;

  renderWrongReview(a.wrongList);
  showScreen('result');
}

// ==================== MODE 3: 雙人怪獸道具大亂鬥 ====================
function startVersus() {
  saveProfile();
  state.lastMode = 'versus';

  const pool = shuffle(getPool(state.selectedLesson));
  const picked = pool.slice(0, Math.min(VS_MAX_ROUNDS, pool.length)).map(prepareQuestion);

  showScreen('versus');
  state.vs = {
    questions: picked,
    index: 0,
    p1Score: 0,
    p2Score: 0,
    p1Streak: 0,
    p2Streak: 0,
    p1Shield: false,
    p2Shield: false,
    pendingFreezeTarget: 0,
    tug: 0,
    p1Frozen: false,
    p2Frozen: false,
    p1FreezeInterval: null,
    p2FreezeInterval: null,
    p1CorrectIdx: 0,
    p2CorrectIdx: 0,
    roundResolved: false,
    wrongList: [],
    missedCurrentRound: false,
  };

  $('p1-freeze').classList.add('hidden');
  $('p2-freeze').classList.add('hidden');
  updateShieldBadges();
  updateTugBar();
  renderVersusRound();
}

function updateShieldBadges() {
  $('p1-shield-badge').classList.toggle('hidden', !state.vs.p1Shield);
  $('p2-shield-badge').classList.toggle('hidden', !state.vs.p2Shield);
}

function updateTugBar() {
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

  const vsDiag = $('vs-diagram');
  if (q.diagram && DIAGRAMS[q.diagram]) {
    vsDiag.innerHTML = DIAGRAMS[q.diagram];
    vsDiag.classList.remove('hidden');
  } else {
    vsDiag.innerHTML = '';
    vsDiag.classList.add('hidden');
  }

  // 左右兩邊獨立隨機打亂選項順序，防止偷睇對手按鈕位置！
  renderPlayerOptionsIndependent(1, q);
  renderPlayerOptionsIndependent(2, q);
  sound.speak(q.question);

  // 若上一回合觸發了「下回合冰凍 5 秒」，現在新題出現即開始冰凍倒數！
  if (v.pendingFreezeTarget === 1 || v.pendingFreezeTarget === 2) {
    const target = v.pendingFreezeTarget;
    v.pendingFreezeTarget = 0;
    const hasShield = target === 1 ? v.p1Shield : v.p2Shield;
    if (hasShield) {
      if (target === 1) v.p1Shield = false;
      else v.p2Shield = false;
      updateShieldBadges();
      const banner = $('vs-skill-banner');
      banner.textContent = `${target === 1 ? '🔵 藍隊' : '🔴 紅隊'}🛡️ 電鍍護盾抵擋了 5 秒冰凍！`;
      banner.classList.remove('hidden');
    } else {
      freezePlayer(target, 5);
    }
  }
}

function renderPlayerOptionsIndependent(playerNum, q) {
  const container = $(`vs-p${playerNum}-options`);
  container.innerHTML = '';
  const indexed = q.options.map((text, idx) => ({ text, isCorrect: idx === q.answer }));
  const shuffledOpts = shuffle(indexed);
  const correctIdx = shuffledOpts.findIndex((o) => o.isCorrect);

  if (playerNum === 1) state.vs.p1CorrectIdx = correctIdx;
  else state.vs.p2CorrectIdx = correctIdx;

  shuffledOpts.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'vs-opt-btn';
    btn.innerHTML = `<span class="opt-letter">${LETTERS[idx]}</span><span>${escapeHtml(opt.text)}</span>`;
    btn.addEventListener('click', () => handleVersusAnswer(playerNum, idx, btn));
    container.appendChild(btn);
  });
}

function freezePlayer(playerNum, seconds = 2) {
  const v = state.vs;
  const key = playerNum === 1 ? 'p1Frozen' : 'p2Frozen';
  const intervalKey = playerNum === 1 ? 'p1FreezeInterval' : 'p2FreezeInterval';
  const overlay = $(`p${playerNum}-freeze`);
  const secEl = $(`p${playerNum}-freeze-sec`);

  clearInterval(v[intervalKey]);
  let remain = seconds;
  v[key] = true;
  overlay.classList.remove('hidden');
  secEl.textContent = String(remain);
  sound.playFreeze();

  v[intervalKey] = setInterval(() => {
    remain -= 1;
    if (remain <= 0) {
      clearInterval(v[intervalKey]);
      v[key] = false;
      overlay.classList.add('hidden');
    } else {
      secEl.textContent = String(remain);
    }
  }, 1000);
}

function handleVersusAnswer(playerNum, idx, btn) {
  const v = state.vs;
  if (v.roundResolved) return;
  if (playerNum === 1 && v.p1Frozen) return;
  if (playerNum === 2 && v.p2Frozen) return;

  const q = v.questions[v.index];
  const opponent = playerNum === 1 ? 2 : 1;
  const expectedIdx = playerNum === 1 ? v.p1CorrectIdx : v.p2CorrectIdx;

  if (idx === expectedIdx) {
    v.roundResolved = true;
    btn.classList.add('correct');

    const av = $(`vs-p${playerNum}-avatar`);
    av.classList.add(playerNum === 1 ? 'attack-r' : 'attack-l');
    setTimeout(() => av.classList.remove('attack-r', 'attack-l'), 240);

    let pushPower = 1;
    let callout = SCIENCE_SKILLS[Math.floor(Math.random() * SCIENCE_SKILLS.length)];

    if (playerNum === 1) {
      v.p1Score += 1;
      v.p1Streak += 1;
      v.p2Streak = 0;
    } else {
      v.p2Score += 1;
      v.p2Streak += 1;
      v.p1Streak = 0;
    }

    const streak = playerNum === 1 ? v.p1Streak : v.p2Streak;
    // 連勝 2 題或 35% 機率觸發真正有戰略價值的道具！
    if (streak >= 2 || Math.random() < 0.35) {
      const roll = Math.random();
      sound.playPowerup();
      if (roll < 0.36) {
        v.pendingFreezeTarget = opponent;
        callout = '❄️ 道具：下回合開始冰凍對手 5 秒！';
      } else if (roll < 0.68) {
        if (playerNum === 1) v.p1Shield = true;
        else v.p2Shield = true;
        updateShieldBadges();
        callout = '🛡️ 道具：獲得電鍍護盾（抵擋一次攻擊或失誤）！';
      } else {
        pushPower = 2;
        callout = '⚡ 道具：雙倍重擊，一次推前 2 格！';
      }
    } else {
      sound.playLaser();
      sound.playCorrect(3);
    }

    // 若對方有護盾抵擋雙倍重擊，減傷為 1 格
    if (pushPower === 2) {
      const oppShield = opponent === 1 ? v.p1Shield : v.p2Shield;
      if (oppShield) {
        if (opponent === 1) v.p1Shield = false;
        else v.p2Shield = false;
        updateShieldBadges();
        pushPower = 1;
        callout = '🛡️ 對手電鍍護盾抵擋了雙倍重擊！';
      }
    }

    if (playerNum === 1) v.tug -= pushPower;
    else v.tug += pushPower;

    const banner = $('vs-skill-banner');
    banner.textContent = `${playerNum === 1 ? '🔵 藍隊' : '🔴 紅隊'}：${callout}`;
    banner.classList.remove('hidden');

    updateTugBar();

    setTimeout(() => {
      if (Math.abs(v.tug) >= VS_WIN_TUG) {
        finishVersus();
      } else {
        v.index += 1;
        renderVersusRound();
      }
    }, 1050);
  } else {
    btn.classList.add('wrong');
    if (playerNum === 1) v.p1Streak = 0;
    else v.p2Streak = 0;
    if (!v.missedCurrentRound) {
      v.missedCurrentRound = true;
      v.wrongList.push(q);
    }

    // 若自己有電鍍護盾，抵擋一次答錯冰凍！
    const selfShield = playerNum === 1 ? v.p1Shield : v.p2Shield;
    if (selfShield) {
      if (playerNum === 1) v.p1Shield = false;
      else v.p2Shield = false;
      updateShieldBadges();
      sound.playPowerup();
      const banner = $('vs-skill-banner');
      banner.textContent = `${playerNum === 1 ? '🔵 藍隊' : '🔴 紅隊'}🛡️ 電鍍護盾抵擋了答錯冰凍！`;
      banner.classList.remove('hidden');
    } else {
      freezePlayer(playerNum, 3);
    }
  }
}

function finishVersus() {
  stopAllTimers();
  const v = state.vs;
  sound.playVictory();

  let winnerText = '平手！勢均力敵！';
  let trophy = '🤝';
  if (v.tug < 0 || (v.tug === 0 && v.p1Score > v.p2Score)) {
    winnerText = '🔵 藍隊怪獸（左邊同學）KO 勝出！';
    trophy = '🏆';
  } else if (v.tug > 0 || (v.tug === 0 && v.p2Score > v.p1Score)) {
    winnerText = '🔴 紅隊怪獸（右邊同學）KO 勝出！';
    trophy = '🏆';
  }

  $('result-trophy').textContent = trophy;
  $('result-title').textContent = winnerText;
  $('result-subtitle').textContent = `對戰範圍：${LESSON_NAMES[state.selectedLesson]}｜記得一齊睇下面嘅「錯題溫習小教室」！`;

  $('result-stats').innerHTML = `
    <div class="stat-box"><span>🔵 藍隊勝出題數</span><strong>${v.p1Score} 題</strong></div>
    <div class="stat-box"><span>🔴 紅隊勝出題數</span><strong>${v.p2Score} 題</strong></div>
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

// ==================== 排行榜 ====================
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
    const modeTag = row.gameMode ? `<span class="tag tag-purple">${escapeHtml(row.gameMode)}</span>` : '';
    const div = document.createElement('div');
    div.className = `lb-row ${rank <= 3 ? `top-${rank}` : ''}`;
    div.innerHTML = `
      <div class="lb-rank">${medal}</div>
      <div class="lb-player">
        <strong>${escapeHtml(row.studentName)}</strong>
        <span class="tag tag-blue">${escapeHtml(row.studentClass)}</span>
        ${modeTag}
        <small>準確率 ${row.accuracy}% ｜ 最高 ${row.maxCombo} 連擊</small>
      </div>
      <div class="lb-score">${row.score} 分</div>
    `;
    listEl.appendChild(div);
  });
}

// ==================== 初始化 ====================
async function initApp() {
  loadProfile();
  renderHeroPicker();

  const cloudReady = await leaderboard.init();
  $('cloud-status-badge').textContent = cloudReady
    ? '☁️ Firebase 全班雲端排行榜已連線'
    : '📱 本機試玩模式（可接駁 Firebase）';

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

  $('lesson-buttons').addEventListener('click', (e) => {
    const btn = e.target.closest('.lesson-btn');
    if (!btn) return;
    sound.playClick();
    state.selectedLesson = btn.dataset.lesson;
    document.querySelectorAll('.lesson-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
  });

  $('btn-home').addEventListener('click', () => {
    sound.playClick();
    showScreen('home');
  });

  $('btn-start-solo').addEventListener('click', () => {
    sound.playClick();
    startSolo();
  });

  $('btn-start-arcade').addEventListener('click', () => {
    sound.playClick();
    startArcade();
  });

  $('btn-start-versus').addEventListener('click', () => {
    sound.playClick();
    startVersus();
  });

  $('btn-solo-quit').addEventListener('click', () => {
    sound.playClick();
    showScreen('home');
  });
  $('btn-rpg-ult').addEventListener('click', triggerUltimate);

  $('btn-solo-speak').addEventListener('click', () => {
    const q = state.solo.questions[state.solo.index];
    if (q) sound.speak(q.question, true);
  });

  $('btn-explain-speak').addEventListener('click', () => {
    const q = state.solo.questions[state.solo.index];
    if (q) {
      const correctText = q.shuffledOptions[q.correctIndex];
      sound.speak(`正確破招係：${correctText}。${q.explanation}`, true);
    }
  });

  $('btn-explain-next').addEventListener('click', closeExplainModalAndNext);

  $('btn-arcade-quit').addEventListener('click', () => {
    sound.playClick();
    finishArcade();
  });

  $('btn-vs-quit').addEventListener('click', () => {
    sound.playClick();
    finishVersus();
  });

  $('btn-vs-speak').addEventListener('click', () => {
    const q = state.vs.questions[state.vs.index];
    if (q) sound.speak(q.question, true);
  });

  $('btn-play-again').addEventListener('click', () => {
    sound.playClick();
    if (state.lastMode === 'versus') startVersus();
    else if (state.lastMode === 'arcade') startArcade();
    else startSolo();
  });

  $('btn-result-leaderboard').addEventListener('click', () => openLeaderboard(state.selectedLesson));
  $('btn-result-home').addEventListener('click', () => {
    sound.playClick();
    showScreen('home');
  });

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
