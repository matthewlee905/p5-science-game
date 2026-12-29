import { leaderboard } from './firebase-config.js';
import { LESSON_NAMES } from './questions.js';

// 老師後台登入密碼（可自行在此修改）
const TEACHER_PASSCODE = 'p5sci';
const SESSION_KEY = 'p5_sci_teacher_authed';

const $ = (id) => document.getElementById(id);

let allRecords = [];
let wrongViewMode = 'topic'; // 'topic' | 'question'

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatTime(ms) {
  if (!ms) return '—';
  const d = new Date(ms);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function toDatetimeLocalValue(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function lessonBadgeText(key) {
  if (key === 'all') return '四課綜合';
  return `第 ${key} 課`;
}

// ==================== PASSCODE GATE ====================
function checkGate() {
  if (sessionStorage.getItem(SESSION_KEY) === '1') {
    unlockDashboard();
  }
}

function tryLogin() {
  const val = $('gate-input').value.trim();
  if (val === TEACHER_PASSCODE) {
    sessionStorage.setItem(SESSION_KEY, '1');
    $('gate-error').textContent = '';
    unlockDashboard();
  } else {
    $('gate-error').textContent = '密碼不正確，請再試一次。';
  }
}

async function unlockDashboard() {
  $('gate-screen').classList.add('hidden');
  $('dashboard').classList.remove('hidden');

  const cloudReady = await leaderboard.init();
  $('cloud-badge').textContent = cloudReady
    ? '☁️ 已連線 Firebase 雲端資料庫（支援即時讀取與個別刪除）'
    : '📱 本機試玩模式（未偵測到 Firebase 連線）';

  await loadData();
}

// ==================== LOAD & FILTER ====================
async function loadData() {
  $('tbody-leaderboard').innerHTML = '<tr><td colspan="10" class="empty-box">載入數據中...</td></tr>';
  const { rows } = await leaderboard.fetchAllRecords();
  allRecords = rows;
  populateClassFilter();
  renderAllViews();
}

function populateClassFilter() {
  const sel = $('filter-class');
  const prev = sel.value;
  const classes = Array.from(new Set(allRecords.map((r) => (r.studentClass || '未填班別').trim())))
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b, 'zh-HK'));

  sel.innerHTML = '<option value="ALL">全部班別</option>';
  classes.forEach((cls) => {
    const opt = document.createElement('option');
    opt.value = cls;
    opt.textContent = cls;
    sel.appendChild(opt);
  });

  if (classes.includes(prev)) sel.value = prev;
}

function getFilteredRecords() {
  const cls = $('filter-class').value;
  const lesson = $('filter-lesson').value;
  const startVal = $('filter-start').value;
  const endVal = $('filter-end').value;

  const startMs = startVal ? new Date(startVal).getTime() : 0;
  const endMs = endVal ? new Date(endVal).getTime() : Infinity;

  return allRecords.filter((r) => {
    if (cls !== 'ALL' && (r.studentClass || '未填班別').trim() !== cls) return false;
    if (lesson !== 'ALL' && String(r.lessonKey) !== lesson) return false;
    const t = r.createdAtMs || 0;
    if (startMs && t < startMs) return false;
    if (endMs !== Infinity && t > endMs) return false;
    return true;
  });
}

function applyTimePreset(preset) {
  document.querySelectorAll('.preset-btn[data-preset]').forEach((b) => {
    b.classList.toggle('active', b.dataset.preset === preset);
  });

  const now = new Date();
  if (preset === 'all') {
    $('filter-start').value = '';
    $('filter-end').value = '';
  } else if (preset === 'today') {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0);
    $('filter-start').value = toDatetimeLocalValue(start);
    $('filter-end').value = toDatetimeLocalValue(now);
  } else if (preset === '7d') {
    const start = new Date(now.getTime() - 7 * 24 * 3600 * 1000);
    $('filter-start').value = toDatetimeLocalValue(start);
    $('filter-end').value = toDatetimeLocalValue(now);
  } else if (preset === '30d') {
    const start = new Date(now.getTime() - 30 * 24 * 3600 * 1000);
    $('filter-start').value = toDatetimeLocalValue(start);
    $('filter-end').value = toDatetimeLocalValue(now);
  }
  renderAllViews();
}

// ==================== RENDER ALL ====================
function renderAllViews() {
  const filtered = getFilteredRecords();

  // KPIs
  const uniqueStudents = new Set(
    filtered.map((r) => `${(r.studentClass || '').trim()}::${(r.studentName || '').trim()}`)
  );
  const avgAcc = filtered.length
    ? Math.round(filtered.reduce((acc, r) => acc + (Number(r.accuracy) || 0), 0) / filtered.length)
    : 0;
  const topScore = filtered.length ? Math.max(...filtered.map((r) => Number(r.score) || 0)) : 0;

  $('kpi-plays').textContent = String(filtered.length);
  $('kpi-students').textContent = String(uniqueStudents.size);
  $('kpi-accuracy').textContent = `${avgAcc}%`;
  $('kpi-topscore').textContent = String(topScore);

  renderLeaderboardTable(filtered);
  renderWrongRanking(filtered);
  renderStudentSummary(filtered);
}

// TAB 1: LEADERBOARD TABLE WITH INDIVIDUAL DELETE
function renderLeaderboardTable(rows) {
  const tbody = $('tbody-leaderboard');
  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="10" class="empty-box">所選班別與時間範圍內暫無作答紀錄。</td></tr>';
    return;
  }

  const sorted = [...rows].sort((a, b) => (b.score || 0) - (a.score || 0) || (b.createdAtMs || 0) - (a.createdAtMs || 0));
  tbody.innerHTML = '';

  sorted.forEach((r, idx) => {
    const tr = document.createElement('tr');
    const acc = Number(r.accuracy) || 0;
    const accClass = acc >= 80 ? 'b-green' : acc >= 50 ? 'b-amber' : 'b-red';
    tr.innerHTML = `
      <td><strong>#${idx + 1}</strong></td>
      <td><span class="badge b-blue">${escapeHtml(r.studentClass || '未填班別')}</span></td>
      <td><strong>${escapeHtml(r.studentName || '匿名')}</strong></td>
      <td><span class="badge b-purple">${escapeHtml(r.gameMode || '🐉 Boss戰')}</span></td>
      <td>${escapeHtml(lessonBadgeText(r.lessonKey))}</td>
      <td><strong style="color:#2563eb;">${r.score || 0}</strong></td>
      <td><span class="badge ${accClass}">${acc}%</span></td>
      <td>${r.maxCombo || 0}</td>
      <td>${formatTime(r.createdAtMs)}</td>
      <td><button class="btn-danger-sm" type="button">🗑️ 刪除</button></td>
    `;

    tr.querySelector('.btn-danger-sm').addEventListener('click', async () => {
      const ok = window.confirm(
        `確定要永久刪除這筆排行榜紀錄嗎？\n\n班別：${r.studentClass}\n姓名：${r.studentName}\n分數：${r.score} 分\n時間：${formatTime(r.createdAtMs)}`
      );
      if (!ok) return;

      try {
        await leaderboard.deleteRecord(r.collectionName, r.docId);
        allRecords = allRecords.filter((item) => !(item.collectionName === r.collectionName && item.docId === r.docId));
        renderAllViews();
      } catch (err) {
        alert('刪除失敗！請確認 Firebase 安全規則已容許刪除權限。\n錯誤：' + err.message);
      }
    });

    tbody.appendChild(tr);
  });
}

// TAB 2: MOST-MISSED KNOWLEDGE POINTS
function renderWrongRanking(rows) {
  const tbody = $('tbody-wrong');
  $('th-wrong-label').textContent = wrongViewMode === 'topic' ? '知識點主題' : '具體常錯題目';

  const map = new Map();
  rows.forEach((r) => {
    const studentLabel = `${r.studentClass || ''} ${r.studentName || '匿名'}`.trim();
    const list = Array.isArray(r.wrongItems) ? r.wrongItems : [];
    list.forEach((w) => {
      const lessonNum = w.lesson || r.lessonKey || '';
      const key =
        wrongViewMode === 'topic'
          ? `${lessonNum}::${w.topic || '綜合知識'}`
          : `${lessonNum}::${w.question || w.topic || '未知題目'}`;
      if (!map.has(key)) {
        map.set(key, {
          lesson: lessonNum,
          label: wrongViewMode === 'topic' ? w.topic || '綜合知識' : w.question || w.topic || '未知題目',
          count: 0,
          students: new Set(),
        });
      }
      const agg = map.get(key);
      agg.count += 1;
      agg.students.add(studentLabel);
    });
  });

  const ranked = Array.from(map.values()).sort((a, b) => b.count - a.count || b.students.size - a.students.size);

  if (!ranked.length) {
    tbody.innerHTML =
      '<tr><td colspan="6" class="empty-box">此範圍內暫無錯題紀錄（註：只有升級後的新作答才會記錄詳細錯題知識點）。</td></tr>';
    return;
  }

  const maxCount = ranked[0].count || 1;
  tbody.innerHTML = '';
  ranked.forEach((item, idx) => {
    const pct = Math.round((item.count / maxCount) * 100);
    const names = Array.from(item.students).slice(0, 8).join('、') + (item.students.size > 8 ? ` 等 ${item.students.size} 人` : '');
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>#${idx + 1}</strong></td>
      <td><span class="badge b-blue">${item.lesson ? `第 ${item.lesson} 課` : '綜合'}</span></td>
      <td class="wrap-cell"><strong>${escapeHtml(item.label)}</strong></td>
      <td>
        <span class="bar-wrap"><span class="bar-fill" style="width:${pct}%"></span></span>
        <strong style="color:#dc2626;">${item.count} 次</strong>
      </td>
      <td>${item.students.size} 人</td>
      <td class="wrap-cell" style="color:#475569; font-size:0.85rem;">${escapeHtml(names)}</td>
    `;
    tbody.appendChild(tr);
  });
}

// TAB 3: STUDENT PERFORMANCE SUMMARY
function renderStudentSummary(rows) {
  const tbody = $('tbody-students');
  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="9" class="empty-box">所選範圍內暫無學生作答數據。</td></tr>';
    return;
  }

  const map = new Map();
  rows.forEach((r) => {
    const cls = (r.studentClass || '未填班別').trim();
    const name = (r.studentName || '匿名').trim();
    const key = `${cls}::${name}`;
    if (!map.has(key)) {
      map.set(key, {
        studentClass: cls,
        studentName: name,
        plays: 0,
        bestScore: 0,
        scoreSum: 0,
        accSum: 0,
        wrongTotal: 0,
        topicCounts: {},
        lastPlayed: 0,
      });
    }
    const st = map.get(key);
    st.plays += 1;
    const sc = Number(r.score) || 0;
    st.bestScore = Math.max(st.bestScore, sc);
    st.scoreSum += sc;
    st.accSum += Number(r.accuracy) || 0;
    st.lastPlayed = Math.max(st.lastPlayed, r.createdAtMs || 0);

    const wList = Array.isArray(r.wrongItems) ? r.wrongItems : [];
    st.wrongTotal += wList.length;
    wList.forEach((w) => {
      const t = w.topic || '綜合知識';
      st.topicCounts[t] = (st.topicCounts[t] || 0) + 1;
    });
  });

  const list = Array.from(map.values()).map((st) => {
    const avgScore = Math.round(st.scoreSum / st.plays);
    const avgAcc = Math.round(st.accSum / st.plays);
    const topWeak = Object.entries(st.topicCounts).sort((a, b) => b[1] - a[1])[0];
    return {
      ...st,
      avgScore,
      avgAcc,
      weakTopic: topWeak ? `${topWeak[0]} (${topWeak[1]}次)` : '—',
    };
  });

  const sortMode = $('sort-students').value;
  list.sort((a, b) => {
    if (sortMode === 'avgAccAsc') return a.avgAcc - b.avgAcc || b.wrongTotal - a.wrongTotal;
    if (sortMode === 'avgAccDesc') return b.avgAcc - a.avgAcc;
    if (sortMode === 'plays') return b.plays - a.plays;
    return b.bestScore - a.bestScore;
  });

  tbody.innerHTML = '';
  list.forEach((st) => {
    const accClass = st.avgAcc >= 80 ? 'b-green' : st.avgAcc >= 50 ? 'b-amber' : 'b-red';
    const accIcon = st.avgAcc >= 80 ? '🟢' : st.avgAcc >= 50 ? '🟡' : '🔴';
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><span class="badge b-blue">${escapeHtml(st.studentClass)}</span></td>
      <td><strong>${escapeHtml(st.studentName)}</strong></td>
      <td>${st.plays} 次</td>
      <td><strong style="color:#2563eb;">${st.bestScore}</strong></td>
      <td>${st.avgScore}</td>
      <td><span class="badge ${accClass}">${accIcon} ${st.avgAcc}%</span></td>
      <td>${st.wrongTotal} 題</td>
      <td>${escapeHtml(st.weakTopic)}</td>
      <td>${formatTime(st.lastPlayed)}</td>
    `;
    tbody.appendChild(tr);
  });
}

// ==================== CSV EXPORT ====================
function exportCsv() {
  const rows = getFilteredRecords();
  if (!rows.length) {
    alert('目前篩選條件下沒有可匯出的數據。');
    return;
  }

  const header = ['班別', '姓名', '模式', '課次', '分數', '準確率(%)', '最高連擊', '答錯題目數', '作答時間'];
  const lines = [header.join(',')];
  rows.forEach((r) => {
    const cols = [
      r.studentClass || '',
      r.studentName || '',
      r.gameMode || '',
      LESSON_NAMES[r.lessonKey] || r.lessonKey || '',
      r.score || 0,
      r.accuracy || 0,
      r.maxCombo || 0,
      (r.wrongItems || []).length,
      formatTime(r.createdAtMs),
    ].map((v) => `"${String(v).replace(/"/g, '""')}"`);
    lines.push(cols.join(','));
  });

  const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `p5-science-report-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ==================== EVENTS ====================
$('btn-gate-login').addEventListener('click', tryLogin);
$('gate-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') tryLogin();
});

$('btn-logout').addEventListener('click', () => {
  sessionStorage.removeItem(SESSION_KEY);
  location.reload();
});

$('btn-refresh').addEventListener('click', loadData);
$('btn-export-csv').addEventListener('click', exportCsv);

$('filter-class').addEventListener('change', renderAllViews);
$('filter-lesson').addEventListener('change', renderAllViews);
$('filter-start').addEventListener('change', renderAllViews);
$('filter-end').addEventListener('change', renderAllViews);
$('sort-students').addEventListener('change', renderAllViews);

document.querySelectorAll('.preset-btn[data-preset]').forEach((btn) => {
  btn.addEventListener('click', () => applyTimePreset(btn.dataset.preset));
});

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.panel').forEach((p) => p.classList.remove('active'));
    btn.classList.add('active');
    $(`panel-${btn.dataset.tab}`).classList.add('active');
  });
});

$('btn-wrong-by-topic').addEventListener('click', () => {
  wrongViewMode = 'topic';
  $('btn-wrong-by-topic').classList.add('active');
  $('btn-wrong-by-question').classList.remove('active');
  renderAllViews();
});

$('btn-wrong-by-question').addEventListener('click', () => {
  wrongViewMode = 'question';
  $('btn-wrong-by-question').classList.add('active');
  $('btn-wrong-by-topic').classList.remove('active');
  renderAllViews();
});

checkGate();
