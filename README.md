# 🔬 五年級科學大挑戰（iPad 互動溫習遊戲）

專為香港小學五年級科學（第 6、7、8、10 課）設計的 iPad 網頁溫習遊戲，免安裝 App，透過 **GitHub Pages** 發佈後，學生用 iPad Safari 掃描 QR Code 即可即時遊玩！

## ✨ 遊戲功能一覽
- **單人衝分挑戰**：每局隨機抽 12 題，具備速度加分、連擊（Combo）倍率、答錯即時暫停計時並彈出科學解說卡、以及完場錯題小教室。
- **雙人左右並排同屏對戰**：專為 iPad 橫向操作設計，兩位同學並排搶答推進能量拔河條；答錯會被「冰凍」2 秒防止亂按；完局同樣附有錯題小教室。
- **音效 ＋ 廣東話讀題**：內建 Web Audio 街機音效及 iPadOS 原生廣東話（`zh-HK`）讀題功能，頂部設有一鍵開關。
- **Firebase 全班即時排行榜**：接駁免費 Firebase Firestore 後，全班所有 iPad 成績跨裝置即時同步（未接駁前會自動使用「本機試玩排行榜」）。

---

## 🚀 第一步：3 分鐘免費設定 Firebase 全班排行榜

1. 前往 [Firebase Console](https://console.firebase.google.com/) 並用 Google 帳戶登入。
2. 點擊 **「新增專案（Add project）」**，輸入名稱（例如 `p5-science-game`），關閉 Google Analytics 即可，按建立。
3. 在左側選單點擊 **Build（建構）→ Firestore Database → 建立資料庫（Create database）**：
   - 位置可選擇 `asia-east2`（香港）或 `asia-east1`（台灣）。
   - 安全規則先選 **「以正式版模式啟動」** 或 **「測試模式」**。
4. 建立後，點擊上方 **「規則（Rules）」** 分頁，貼上以下安全規則並按 **發佈（Publish）**（容許學生讀取及新增分數，但**禁止修改或刪除**他人紀錄）：

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{collectionName}/{docId} {
      allow read: if collectionName.matches('scores_(all|6|7|8|10)');
      allow create: if collectionName.matches('scores_(all|6|7|8|10)')
        && request.resource.data.score is number
        && request.resource.data.score >= 0
        && request.resource.data.score <= 20000
        && request.resource.data.studentName is string
        && request.resource.data.studentName.size() <= 20;
      allow update, delete: if false;
    }
  }
}
```

5. 點擊左上角齒輪 **⚙️ 專案設定（Project settings）** → 往下拉到「您的應用程式」→ 點擊 **網頁圖示 `</>`** 註冊應用程式（名稱隨意，例如 `web-game`）。
6. 複製畫面顯示的 `firebaseConfig` 物件，打開本專案的 `firebase-config.js`，將 6 個欄位貼入 `FIREBASE_CONFIG` 中並儲存。

---

## 🌐 第二步：上傳到 GitHub 並啟用 GitHub Pages

1. 登入 [GitHub](https://github.com/)，按右上角 `+` → **New repository**。
2. Repository name 輸入例如 `p5-science-game`，設為 **Public**，按 **Create repository**。
3. 點擊頁面上的 **uploading an existing file**，把本資料夾內所有檔案（`index.html`、`styles.css`、`app.js`、`questions.js`、`audio.js`、`firebase-config.js`、`README.md`）一次拖進去，然後按 **Commit changes**。
4. 點擊倉庫上方的 **Settings** → 左側選單 **Pages**：
   - 在 **Build and deployment → Branch** 選擇 `main`（資料夾選 `/ (root)`），按 **Save**。
5. 等待約 1–2 分鐘重新整理頁面，你就會看到遊戲網址：
   `https://<你的GitHub名稱>.github.io/p5-science-game/`
6. 把這個網址製作成 **QR Code** 投影在課室黑板，全班學生用 iPad 相機一掃即可開玩！

---

## 💡 課室使用小貼士
- **加題目／改題目**：只需編輯 `questions.js` 內的題庫陣列，再更新回 GitHub 即可。
- **清空排行榜（新學期／新班別）**：在 Firebase Firestore 控制台刪除對應的 `scores_all` 等集合即可重新計分。
- **iPad 廣東話語音**：建議 iPad 保持開啟鈴聲／媒體音量；如發音偏普通話，可在 iPad「設定 → 輔助使用 → 朗讀內容 → 聲音 → 中文（香港）」確認已下載廣東話語音（如 Sin-ji）。
