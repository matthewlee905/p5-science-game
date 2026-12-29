// =========================================================================
// Firebase 雲端全班排行榜 ＋ 老師數據管理服務
// =========================================================================

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDTxWpiISEECXwuzj1uB8Q4E_ltKczCW8s',
  authDomain: 'p5-science-game.firebaseapp.com',
  projectId: 'p5-science-game',
  storageBucket: 'p5-science-game.firebasestorage.app',
  messagingSenderId: '172898983739',
  appId: '1:172898983739:web:7d4868a3a486c4f071211e',
};

export const SCORE_COLLECTIONS = ['all', '6', '7', '8', '10'];
const LOCAL_STORAGE_KEY = 'p5_science_local_leaderboard_v1';

class LeaderboardService {
  constructor() {
    this.isCloud = false;
    this.db = null;
    this.firestoreMod = null;
    this.unsubscribe = null;
  }

  hasValidConfig() {
    return Boolean(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId);
  }

  async init() {
    if (!this.hasValidConfig()) {
      this.isCloud = false;
      return false;
    }

    try {
      const [{ initializeApp }, firestoreMod] = await Promise.all([
        import('https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js'),
        import('https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js'),
      ]);

      const app = initializeApp(FIREBASE_CONFIG);
      this.db = firestoreMod.getFirestore(app);
      this.firestoreMod = firestoreMod;
      this.isCloud = true;
      return true;
    } catch (err) {
      console.warn('Firebase 初始化失敗，已自動切換為本機排行榜：', err);
      this.isCloud = false;
      return false;
    }
  }

  getLocalScores(lessonKey) {
    try {
      const raw = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '{}');
      return Array.isArray(raw[lessonKey]) ? raw[lessonKey] : [];
    } catch {
      return [];
    }
  }

  saveLocalScore(lessonKey, entry) {
    try {
      const raw = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '{}');
      const list = Array.isArray(raw[lessonKey]) ? raw[lessonKey] : [];
      list.push({
        ...entry,
        docId: `local_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        lessonKey,
        collectionName: `scores_${lessonKey}`,
        createdAtMs: Date.now(),
      });
      list.sort((a, b) => b.score - a.score || b.accuracy - a.accuracy);
      raw[lessonKey] = list.slice(0, 100);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(raw));
    } catch (err) {
      console.warn('無法儲存本機排行榜：', err);
    }
  }

  async submitScore(
    lessonKey,
    { studentClass, studentName, score, accuracy, maxCombo, gameMode, correctCount, totalCount, wrongItems }
  ) {
    const cleanWrong = Array.isArray(wrongItems)
      ? wrongItems.slice(0, 20).map((w) => ({
          lesson: Number(w.lesson) || 0,
          topic: String(w.topic || '綜合知識').slice(0, 24),
          question: String(w.question || '').slice(0, 120),
        }))
      : [];

    const cleanEntry = {
      studentClass: (studentClass || '未填班別').trim().slice(0, 8),
      studentName: (studentName || '匿名科學家').trim().slice(0, 20),
      score: Math.max(0, Math.min(20000, Math.round(score))),
      accuracy: Math.max(0, Math.min(100, Math.round(accuracy))),
      maxCombo: Math.max(0, Math.round(maxCombo)),
      gameMode: (gameMode || '🐉 Boss戰').slice(0, 16),
      correctCount: Math.max(0, Math.round(correctCount || 0)),
      totalCount: Math.max(0, Math.round(totalCount || 0)),
      wrongItems: cleanWrong,
    };

    if (this.isCloud && this.db && this.firestoreMod) {
      try {
        const { collection, addDoc, serverTimestamp } = this.firestoreMod;
        await addDoc(collection(this.db, `scores_${lessonKey}`), {
          ...cleanEntry,
          createdAt: serverTimestamp(),
          createdAtMs: Date.now(),
        });
        return { ok: true, mode: 'cloud' };
      } catch (err) {
        console.warn('雲端上傳分數失敗，已暫存至本機：', err);
      }
    }

    this.saveLocalScore(lessonKey, cleanEntry);
    return { ok: true, mode: 'local' };
  }

  subscribe(lessonKey, onUpdate) {
    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }

    if (this.isCloud && this.db && this.firestoreMod) {
      const { collection, query, orderBy, limit, onSnapshot } = this.firestoreMod;
      const q = query(
        collection(this.db, `scores_${lessonKey}`),
        orderBy('score', 'desc'),
        limit(20)
      );

      this.unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const rows = snapshot.docs.map((d) => ({ docId: d.id, ...d.data() }));
          onUpdate(rows, 'cloud');
        },
        (err) => {
          console.warn('讀取雲端排行榜失敗：', err);
          onUpdate(this.getLocalScores(lessonKey), 'local');
        }
      );
      return;
    }

    onUpdate(this.getLocalScores(lessonKey), 'local');
  }

  stopListening() {
    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }
  }

  // ==================== 老師後台專用 API ====================
  async fetchAllRecords() {
    if (this.isCloud && this.db && this.firestoreMod) {
      const { collection, getDocs } = this.firestoreMod;
      const allRows = [];
      await Promise.all(
        SCORE_COLLECTIONS.map(async (lessonKey) => {
          const colName = `scores_${lessonKey}`;
          const snap = await getDocs(collection(this.db, colName));
          snap.forEach((docSnap) => {
            const d = docSnap.data();
            let tsMs = d.createdAtMs || 0;
            if (!tsMs && d.createdAt && typeof d.createdAt.toMillis === 'function') {
              tsMs = d.createdAt.toMillis();
            }
            allRows.push({
              ...d,
              docId: docSnap.id,
              lessonKey,
              collectionName: colName,
              createdAtMs: tsMs,
              wrongItems: Array.isArray(d.wrongItems) ? d.wrongItems : [],
            });
          });
        })
      );
      return { rows: allRows, mode: 'cloud' };
    }

    // Local fallback
    const localAll = [];
    SCORE_COLLECTIONS.forEach((lessonKey) => {
      const list = this.getLocalScores(lessonKey);
      list.forEach((item, idx) => {
        localAll.push({
          ...item,
          docId: item.docId || `local_${lessonKey}_${idx}`,
          lessonKey,
          collectionName: `scores_${lessonKey}`,
          createdAtMs: item.createdAtMs || item.createdAt || 0,
          wrongItems: Array.isArray(item.wrongItems) ? item.wrongItems : [],
        });
      });
    });
    return { rows: localAll, mode: 'local' };
  }

  async deleteRecord(collectionName, docId) {
    if (this.isCloud && this.db && this.firestoreMod) {
      const { doc, deleteDoc } = this.firestoreMod;
      await deleteDoc(doc(this.db, collectionName, docId));
      return { ok: true, mode: 'cloud' };
    }

    // Local delete
    const lessonKey = collectionName.replace('scores_', '');
    const raw = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '{}');
    if (Array.isArray(raw[lessonKey])) {
      raw[lessonKey] = raw[lessonKey].filter((item, idx) => (item.docId || `local_${lessonKey}_${idx}`) !== docId);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(raw));
    }
    return { ok: true, mode: 'local' };
  }
}

export const leaderboard = new LeaderboardService();
