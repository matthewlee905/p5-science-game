// 小學五年級科學課本風格線條圖解（SVG，免外部圖片連結，iPad Retina 高清顯示）

export const DIAGRAMS = {
  'balloon-balance': `
    <svg viewBox="0 0 360 130" class="sci-svg" aria-label="天平與氣球實驗圖">
      <rect width="360" height="130" rx="14" fill="#f8fafc"/>
      <!-- Stand -->
      <polygon points="180,55 162,115 198,115" fill="#94a3b8"/>
      <rect x="135" y="112" width="90" height="10" rx="4" fill="#475569"/>
      <!-- Tilted Beam -->
      <g transform="rotate(-11 180 58)">
        <rect x="65" y="54" width="230" height="7" rx="3" fill="#334155"/>
        <!-- Left: Inflated balloon (lower/heavier) -->
        <line x1="82" y1="61" x2="82" y2="80" stroke="#64748b" stroke-width="2"/>
        <ellipse cx="82" cy="98" rx="22" ry="18" fill="#3b82f6" stroke="#1d4ed8" stroke-width="2"/>
        <!-- Right: Uninflated balloon (higher/lighter) -->
        <line x1="278" y1="61" x2="278" y2="82" stroke="#64748b" stroke-width="2"/>
        <path d="M274,82 Q282,92 276,102 Q270,92 274,82 Z" fill="#fca5a5" stroke="#dc2626" stroke-width="2"/>
      </g>
      <circle cx="180" cy="58" r="5" fill="#f59e0b"/>
      <text x="54" y="25" font-size="12" font-weight="800" fill="#1d4ed8">充了氣的氣球</text>
      <text x="230" y="25" font-size="12" font-weight="800" fill="#dc2626">未充氣的氣球</text>
    </svg>`,

  'cup-tissue-vertical': `
    <svg viewBox="0 0 360 130" class="sci-svg" aria-label="紙巾玻璃杯垂直倒插水中實驗">
      <rect width="360" height="130" rx="14" fill="#f8fafc"/>
      <!-- Water tank -->
      <rect x="60" y="38" width="240" height="82" rx="6" fill="#bae6fd" stroke="#0284c7" stroke-width="2.5"/>
      <line x1="60" y1="48" x2="300" y2="48" stroke="#0284c7" stroke-width="2" stroke-dasharray="6 4"/>
      <!-- Inverted glass cup -->
      <path d="M145,105 L145,22 L215,22 L215,105" fill="#ffffff" fill-opacity="0.72" stroke="#334155" stroke-width="3"/>
      <!-- Dry tissue -->
      <path d="M155,26 Q180,45 205,26 L200,46 Q180,52 160,46 Z" fill="#fef08a" stroke="#ca8a04" stroke-width="2"/>
      <text x="163" y="42" font-size="11" font-weight="800" fill="#854d0e">乾紙巾</text>
      <text x="164" y="78" font-size="12" font-weight="800" fill="#0369a1">空氣</text>
      <text x="18" y="30" font-size="12" font-weight="800" fill="#0f172a">垂直壓入</text>
      <path d="M180,6 L180,18" stroke="#2563eb" stroke-width="3" marker-end="url(#arrow)"/>
      <text x="235" y="95" font-size="12" font-weight="800" fill="#0369a1">水被阻擋</text>
    </svg>`,

  'cup-tissue-tilted': `
    <svg viewBox="0 0 360 130" class="sci-svg" aria-label="玻璃杯傾斜空氣流走實驗">
      <rect width="360" height="130" rx="14" fill="#f8fafc"/>
      <rect x="55" y="42" width="250" height="78" rx="6" fill="#bae6fd" stroke="#0284c7" stroke-width="2.5"/>
      <!-- Tilted cup -->
      <g transform="rotate(28 180 78)">
        <path d="M148,110 L148,28 L212,28 L212,110" fill="#e0f2fe" fill-opacity="0.75" stroke="#334155" stroke-width="3"/>
        <path d="M156,32 Q180,48 204,32 L198,50 Q180,56 162,50 Z" fill="#93c5fd" stroke="#2563eb" stroke-width="2"/>
      </g>
      <!-- Air bubbles escaping -->
      <circle cx="140" cy="68" r="6" fill="#fff" stroke="#0284c7" stroke-width="2"/>
      <circle cx="130" cy="52" r="5" fill="#fff" stroke="#0284c7" stroke-width="2"/>
      <circle cx="122" cy="36" r="4" fill="#fff" stroke="#0284c7" stroke-width="2"/>
      <text x="18" y="34" font-size="12" font-weight="800" fill="#0284c7">氣泡流走！</text>
      <text x="230" y="34" font-size="12" font-weight="800" fill="#1d4ed8">杯子傾斜 → 水進入</text>
    </svg>`,

  'drink-box-pressure': `
    <svg viewBox="0 0 360 130" class="sci-svg" aria-label="吸飲品盒與大氣壓強">
      <rect width="360" height="130" rx="14" fill="#f8fafc"/>
      <!-- Straw -->
      <path d="M180,45 L180,18 L218,12" fill="none" stroke="#f97316" stroke-width="5" stroke-linecap="round"/>
      <!-- Squeezed drink box -->
      <path d="M145,45 L215,45 Q202,80 215,115 L145,115 Q158,80 145,45 Z" fill="#fde047" stroke="#ca8a04" stroke-width="3"/>
      <text x="163" y="84" font-size="11" font-weight="800" fill="#854d0e">壓強小</text>
      <!-- Outside pressure arrows -->
      <path d="M92,80 L138,80" stroke="#e11d48" stroke-width="4"/>
      <polygon points="142,80 130,73 130,87" fill="#e11d48"/>
      <path d="M268,80 L222,80" stroke="#e11d48" stroke-width="4"/>
      <polygon points="218,80 230,73 230,87" fill="#e11d48"/>
      <text x="20" y="70" font-size="12" font-weight="800" fill="#e11d48">外部大氣壓強</text>
      <text x="242" y="70" font-size="12" font-weight="800" fill="#e11d48">外部大氣壓強</text>
    </svg>`,

  'suction-cup': `
    <svg viewBox="0 0 360 130" class="sci-svg" aria-label="吸盤掛鉤與大氣壓強">
      <rect width="360" height="130" rx="14" fill="#f8fafc"/>
      <!-- Wall -->
      <rect x="65" y="15" width="22" height="100" fill="#cbd5e1" stroke="#475569" stroke-width="2.5"/>
      <text x="22" y="70" font-size="13" font-weight="800" fill="#334155">牆壁</text>
      <!-- Suction cup -->
      <path d="M88,35 Q122,42 122,65 Q122,88 88,95 Z" fill="#60a5fa" stroke="#1d4ed8" stroke-width="3"/>
      <path d="M122,65 L156,65 Q166,65 166,78 Q166,90 154,90" fill="none" stroke="#334155" stroke-width="5" stroke-linecap="round"/>
      <!-- Outside pressure arrows pushing left -->
      <path d="M235,45 L138,45" stroke="#e11d48" stroke-width="4"/>
      <polygon points="132,45 144,38 144,52" fill="#e11d48"/>
      <path d="M235,88 L138,88" stroke="#e11d48" stroke-width="4"/>
      <polygon points="132,88 144,81 144,95" fill="#e11d48"/>
      <text x="242" y="62" font-size="12" font-weight="800" fill="#e11d48">外部大氣壓強</text>
      <text x="242" y="80" font-size="12" font-weight="800" fill="#e11d48">把吸盤壓緊</text>
    </svg>`,

  'ac-convection': `
    <svg viewBox="0 0 360 130" class="sci-svg" aria-label="冷氣機安裝位置與空氣對流">
      <rect width="360" height="130" rx="14" fill="#f8fafc"/>
      <!-- Room -->
      <rect x="40" y="14" width="280" height="104" rx="8" fill="#ffffff" stroke="#334155" stroke-width="2.5"/>
      <!-- AC at Position A (top) -->
      <rect x="52" y="22" width="76" height="24" rx="5" fill="#dbeafe" stroke="#2563eb" stroke-width="2.5"/>
      <text x="64" y="38" font-size="11" font-weight="800" fill="#1d4ed8">高度 A</text>
      <!-- Cold air going down -->
      <path d="M90,52 Q92,86 145,98" fill="none" stroke="#0284c7" stroke-width="4" stroke-dasharray="6 4"/>
      <polygon points="150,99 138,91 140,104" fill="#0284c7"/>
      <text x="58" y="108" font-size="11" font-weight="800" fill="#0284c7">冷空氣下降</text>
      <!-- Warm air going up -->
      <path d="M260,98 Q265,58 210,36" fill="none" stroke="#ef4444" stroke-width="4" stroke-dasharray="6 4"/>
      <polygon points="204,34 216,32 212,44" fill="#ef4444"/>
      <text x="225" y="108" font-size="11" font-weight="800" fill="#ef4444">熱空氣上升</text>
    </svg>`,

  'fire-escape': `
    <svg viewBox="0 0 360 130" class="sci-svg" aria-label="火警濃煙上升與蹲下逃生">
      <rect width="360" height="130" rx="14" fill="#f8fafc"/>
      <!-- Room -->
      <rect x="30" y="12" width="300" height="106" rx="8" fill="#fff" stroke="#334155" stroke-width="2.5"/>
      <!-- Smoke at ceiling -->
      <path d="M32,14 L328,14 L328,54 Q260,64 200,52 Q120,66 32,52 Z" fill="#64748b" fill-opacity="0.72"/>
      <text x="112" y="38" font-size="13" font-weight="900" fill="#ffffff">濃煙隨熱空氣上升</text>
      <!-- Fresh air near floor -->
      <rect x="32" y="84" width="296" height="32" fill="#dcfce7" fill-opacity="0.8"/>
      <text x="84" y="105" font-size="12" font-weight="800" fill="#15803d">地面附近空氣較清新 → 蹲下爬行逃生</text>
    </svg>`,

  'water-states': `
    <svg viewBox="0 0 360 130" class="sci-svg" aria-label="水的三態可逆轉變化">
      <rect width="360" height="130" rx="14" fill="#f8fafc"/>
      <rect x="20" y="45" width="76" height="42" rx="10" fill="#dbeafe" stroke="#2563eb" stroke-width="2.5"/>
      <text x="36" y="71" font-size="14" font-weight="900" fill="#1d4ed8">🧊 冰粒</text>

      <rect x="142" y="45" width="76" height="42" rx="10" fill="#bae6fd" stroke="#0284c7" stroke-width="2.5"/>
      <text x="160" y="71" font-size="14" font-weight="900" fill="#0369a1">💧 水</text>

      <rect x="260" y="45" width="84" height="42" rx="10" fill="#ede9fe" stroke="#7c3aed" stroke-width="2.5"/>
      <text x="270" y="71" font-size="13" font-weight="900" fill="#6d28d9">♨️ 水蒸氣</text>

      <!-- Top arrows (heat) -->
      <path d="M98,52 L138,52" stroke="#ef4444" stroke-width="3"/>
      <polygon points="141,52 132,47 132,57" fill="#ef4444"/>
      <text x="103" y="38" font-size="11" font-weight="800" fill="#ef4444">受熱</text>

      <path d="M220,52 L256,52" stroke="#ef4444" stroke-width="3"/>
      <polygon points="259,52 250,47 250,57" fill="#ef4444"/>
      <text x="223" y="38" font-size="11" font-weight="800" fill="#ef4444">受熱（?）</text>

      <!-- Bottom arrows (cool) -->
      <path d="M140,80 L100,80" stroke="#2563eb" stroke-width="3"/>
      <polygon points="97,80 106,75 106,85" fill="#2563eb"/>
      <text x="104" y="102" font-size="11" font-weight="800" fill="#2563eb">結冰</text>

      <path d="M258,80 L222,80" stroke="#2563eb" stroke-width="3"/>
      <polygon points="219,80 228,75 228,85" fill="#2563eb"/>
      <text x="224" y="102" font-size="11" font-weight="800" fill="#2563eb">遇冷（?）</text>
    </svg>`,

  'rust-conditions': `
    <svg viewBox="0 0 360 130" class="sci-svg" aria-label="鐵生鏽條件圖">
      <rect width="360" height="130" rx="14" fill="#f8fafc"/>
      <rect x="20" y="38" width="76" height="54" rx="12" fill="#e2e8f0" stroke="#475569" stroke-width="2.5"/>
      <text x="35" y="70" font-size="14" font-weight="900" fill="#1e293b">🔩 鐵</text>

      <text x="104" y="71" font-size="20" font-weight="900" fill="#64748b">+</text>

      <rect x="122" y="24" width="102" height="82" rx="12" fill="#dbeafe" stroke="#2563eb" stroke-width="2.5"/>
      <text x="148" y="54" font-size="13" font-weight="900" fill="#0284c7">條件 1 ( ? )</text>
      <text x="155" y="72" font-size="12" font-weight="800" fill="#64748b">同時存在</text>
      <text x="148" y="92" font-size="13" font-weight="900" fill="#2563eb">條件 2 ( ? )</text>

      <text x="233" y="71" font-size="20" font-weight="900" fill="#64748b">→</text>

      <rect x="256" y="38" width="88" height="54" rx="12" fill="#ffedd5" stroke="#ea580c" stroke-width="2.5"/>
      <text x="267" y="62" font-size="13" font-weight="900" fill="#c2410c">鐵生鏽</text>
      <text x="264" y="80" font-size="11" font-weight="800" fill="#9a3412">(不可逆轉)</text>
    </svg>`,

  'weather-rain-snow': `
    <svg viewBox="0 0 360 130" class="sci-svg" aria-label="雨與雪形成溫度對照">
      <rect width="360" height="130" rx="14" fill="#f8fafc"/>
      <!-- Left: Rain -->
      <rect x="16" y="14" width="156" height="102" rx="12" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
      <text x="58" y="36" font-size="14" font-weight="900" fill="#0369a1">☁️ → 🌧️ 雨</text>
      <text x="32" y="64" font-size="12" font-weight="800" fill="#0f172a">下降時空氣溫度：</text>
      <text x="48" y="86" font-size="14" font-weight="900" fill="#ef4444">高於 0°C</text>
      <text x="36" y="105" font-size="11" font-weight="700" fill="#0369a1">冰晶熔化成水滴落下</text>

      <!-- Right: Snow -->
      <rect x="188" y="14" width="156" height="102" rx="12" fill="#ede9fe" stroke="#7c3aed" stroke-width="2"/>
      <text x="228" y="36" font-size="14" font-weight="900" fill="#6d28d9">☁️ → ❄️ 雪</text>
      <text x="204" y="64" font-size="12" font-weight="800" fill="#0f172a">下降時空氣溫度：</text>
      <text x="212" y="86" font-size="14" font-weight="900" fill="#2563eb">0°C 或以下</text>
      <text x="212" y="105" font-size="11" font-weight="700" fill="#6d28d9">保持冰晶狀態降落</text>
    </svg>`,

  'weather-hail': `
    <svg viewBox="0 0 360 130" class="sci-svg" aria-label="冰雹形成過程">
      <rect width="360" height="130" rx="14" fill="#f8fafc"/>
      <!-- Freezing line -->
      <line x1="20" y1="68" x2="340" y2="68" stroke="#2563eb" stroke-width="2" stroke-dasharray="6 4"/>
      <text x="24" y="60" font-size="11" font-weight="800" fill="#2563eb">0°C 凍結層</text>
      <!-- Updraft loop -->
      <path d="M135,104 C100,72 115,24 170,24 C225,24 230,72 195,86" fill="none" stroke="#f97316" stroke-width="4"/>
      <polygon points="135,104 126,95 140,94" fill="#f97316"/>
      <text x="28" y="104" font-size="11" font-weight="800" fill="#ea580c">強烈上升暖氣流</text>
      <!-- Growing hailstone -->
      <circle cx="155" cy="30" r="6" fill="#93c5fd" stroke="#1d4ed8" stroke-width="2"/>
      <circle cx="205" cy="40" r="10" fill="#60a5fa" stroke="#1d4ed8" stroke-width="2"/>
      <circle cx="265" cy="96" r="14" fill="#3b82f6" stroke="#1e3a8a" stroke-width="2.5"/>
      <text x="235" y="34" font-size="11" font-weight="800" fill="#1e3a8a">不停翻滾反覆結冰</text>
      <text x="286" y="100" font-size="12" font-weight="900" fill="#1e3a8a">變重掉落</text>
    </svg>`,

  'weather-frost-fog': `
    <svg viewBox="0 0 360 130" class="sci-svg" aria-label="霧與霜比較">
      <rect width="360" height="130" rx="14" fill="#f8fafc"/>
      <rect x="16" y="14" width="156" height="102" rx="12" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
      <text x="64" y="38" font-size="14" font-weight="900" fill="#0369a1">🌫️ 霧</text>
      <text x="32" y="64" font-size="12" font-weight="800" fill="#0f172a">狀態：小水滴（液態）</text>
      <text x="32" y="86" font-size="11" font-weight="700" fill="#0369a1">接近地面水蒸氣</text>
      <text x="32" y="104" font-size="11" font-weight="700" fill="#0369a1">明顯降溫遇冷凝結</text>

      <rect x="188" y="14" width="156" height="102" rx="12" fill="#f0f9ff" stroke="#2563eb" stroke-width="2"/>
      <text x="238" y="38" font-size="14" font-weight="900" fill="#1d4ed8">🧊 霜</text>
      <text x="202" y="64" font-size="12" font-weight="800" fill="#0f172a">狀態：冰晶（固態）</text>
      <text x="202" y="86" font-size="11" font-weight="700" fill="#1d4ed8">表面低於 0°C 直接凝結</text>
      <text x="202" y="104" font-size="11" font-weight="700" fill="#1d4ed8">沒有經過液態</text>
    </svg>`,

  'ph-scale': `
    <svg viewBox="0 0 360 115" class="sci-svg" aria-label="酸鹼值 pH 刻度尺">
      <rect width="360" height="115" rx="14" fill="#f8fafc"/>
      <defs>
        <linearGradient id="phGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#ef4444"/>
          <stop offset="48%" stop-color="#22c55e"/>
          <stop offset="100%" stop-color="#6366f1"/>
        </linearGradient>
      </defs>
      <rect x="24" y="42" width="312" height="24" rx="12" fill="url(#phGrad)"/>
      <line x1="180" y1="32" x2="180" y2="76" stroke="#0f172a" stroke-width="3"/>
      <text x="36" y="32" font-size="13" font-weight="900" fill="#dc2626">pH &lt; 7（ ? ）</text>
      <text x="160" y="26" font-size="13" font-weight="900" fill="#15803d">pH = 7</text>
      <text x="240" y="32" font-size="13" font-weight="900" fill="#4338ca">pH &gt; 7（ ? ）</text>
      <text x="28" y="92" font-size="12" font-weight="800" fill="#475569">0</text>
      <text x="166" y="92" font-size="12" font-weight="800" fill="#15803d">中性</text>
      <text x="318" y="92" font-size="12" font-weight="800" fill="#475569">14</text>
    </svg>`,

  'waste-parks': `
    <svg viewBox="0 0 360 120" class="sci-svg" aria-label="香港轉廢為能環保設施">
      <rect width="360" height="120" rx="14" fill="#f8fafc"/>
      <rect x="14" y="16" width="104" height="88" rx="12" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
      <text x="26" y="42" font-size="13" font-weight="900" fill="#15803d">🍽️ O·PARK</text>
      <text x="26" y="64" font-size="11" font-weight="800" fill="#0f172a">處理：廚餘</text>
      <text x="26" y="84" font-size="11" font-weight="700" fill="#15803d">→ 生物氣發電</text>

      <rect x="128" y="16" width="104" height="88" rx="12" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
      <text x="140" y="42" font-size="13" font-weight="900" fill="#b45309">🌳 Y·PARK</text>
      <text x="140" y="64" font-size="11" font-weight="800" fill="#0f172a">處理：園林廢物</text>
      <text x="140" y="84" font-size="11" font-weight="700" fill="#b45309">→ 有用物料</text>

      <rect x="242" y="16" width="104" height="88" rx="12" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
      <text x="254" y="42" font-size="13" font-weight="900" fill="#1d4ed8">💧 T·PARK</text>
      <text x="254" y="64" font-size="11" font-weight="800" fill="#0f172a">處理：污泥</text>
      <text x="254" y="84" font-size="11" font-weight="700" fill="#1d4ed8">→ 發電＋水療池</text>
    </svg>`,
};
