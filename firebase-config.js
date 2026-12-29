// =========================================================================
// Firebase 雲端全班排行榜設定檔
// 使用方法：請依照 README.md 的 3 分鐘教學，從 Firebase 控制台複製你的
// firebaseConfig 貼到下方取代空白欄位，推送到 GitHub Pages 即可啟用全班同步！
// （在未填入設定前，遊戲會自動以「本機試玩排行榜」運作，方便離線測試。）
// =========================================================================

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDTxWpiISEECXwuzj1uB8Q4E_ltKczCW8s',
  authDomain: 'p5-science-game.firebaseapp.com',
  projectId: 'p5-science-game',
  storageBucket: 'p5-science-game.firebasestorage.app',
  messagingSenderId: '172898983739',
  appId: '1:172898983739:web:7d4868a3a486c4f071211e',
};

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
      list.push({ ...entry, createdAt: Date.now() });
      list.sort((a, b) => b.score - a.score || b.accuracy - a.accuracy);
      raw[lessonKey] = list.slice(0, 30);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(raw));
    } catch (err) {
      console.warn('無法儲存本機排行榜：', err);
    }
  }

  async submitScore(lessonKey, { studentClass, studentName, score, accuracy, maxCombo, gameMode }) {
    const cleanEntry = {
      studentClass: (studentClass || '未填班別').trim().slice(0, 8),
      studentName: (studentName || '匿名科學家').trim().slice(0, 20),
      score: Math.max(0, Math.min(20000, Math.round(score))),
      accuracy: Math.max(0, Math.min(100, Math.round(accuracy))),
      maxCombo: Math.max(0, Math.round(maxCombo)),
      gameMode: (gameMode || '🐉 Boss戰').slice(0, 16),
    };

    if (this.isCloud && this.db && this.firestoreMod) {
      try {
        const { collection, addDoc, serverTimestamp } = this.firestoreMod;
        await addDoc(collection(this.db, `scores_${lessonKey}`), {
          ...cleanEntry,
          createdAt: serverTimestamp(),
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
          const rows = snapshot.docs.map((d) => d.data());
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
}

export const leaderboard = new LeaderboardService();
