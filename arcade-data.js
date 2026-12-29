// 極速分類街機（60 秒動作挑戰）專用題庫
// 每個波次（Deck）對應不同課次的快速拖拉／點按分類關卡

export const ARCADE_DECKS = [
  {
    id: 'deck-6',
    lesson: 6,
    title: '🎈 第 6 課：空氣特性分類廠',
    subtitle: '把生活實例送入正確的「空氣特性」閘口！',
    bins: [
      { id: 'space', label: '📦 佔有空間', color: 'bin-blue' },
      { id: 'pressure', label: '⬇️ 大氣壓強', color: 'bin-purple' },
      { id: 'flow', label: '🌬️ 流動/對流', color: 'bin-green' },
    ],
    items: [
      { text: '充氣沙灘球', icon: '🏖️', bin: 'space', explanation: '充氣沙灘球利用空氣佔有空間撐起球體。' },
      { text: '單車充氣輪胎', icon: '🚲', bin: 'space', explanation: '單車輪胎充氣後變得鼓脹，證明空氣佔有空間。' },
      { text: '充氣零食包裝袋', icon: '🍟', bin: 'space', explanation: '零食袋充入氣體佔有空間，可防止薯片壓碎。' },
      { text: '紙巾杯垂直倒插水中不濕', icon: '🥛', bin: 'space', explanation: '杯內空氣佔有空間阻止水進入，所以紙巾不濕。' },
      { text: '充氣水泡（泳圈）', icon: '🛟', bin: 'space', explanation: '充氣水泡利用空氣佔有空間撐起並提供浮力。' },
      { text: '用力吸飲品盒令盒子壓扁', icon: '🧃', bin: 'pressure', explanation: '吸走盒內空氣後壓強變小，外部較大大氣壓強將盒壓扁。' },
      { text: '吸盤掛鉤緊貼牆壁', icon: '🪝', bin: 'pressure', explanation: '擠出吸盤內空氣後，外部大氣壓強把吸盤緊壓在牆上。' },
      { text: '真空包裝食物', icon: '🥩', bin: 'pressure', explanation: '抽走袋內空氣，利用外部大氣壓強壓緊包裝。' },
      { text: '天燈升上天空', icon: '🏮', bin: 'flow', explanation: '燈內空氣受熱上升，帶動天燈升空。' },
      { text: '冷氣機裝在房間高處', icon: '❄️', bin: 'flow', explanation: '冷空氣較重會下降，裝在高處可令全室均勻降溫。' },
      { text: '火警時蹲下爬行逃生', icon: '🔥', bin: 'flow', explanation: '濃煙隨熱空氣上升，地面附近有較清新空氣。' },
      { text: '撥動扇子與放風箏', icon: '🪁', bin: 'flow', explanation: '風源於空氣的流動，如撥扇和放風箏。' },
    ],
  },
  {
    id: 'deck-7-change',
    lesson: 7,
    title: '🧊 第 7 課：可逆 vs 不可逆變化',
    subtitle: '判斷沒有生成新物質（可逆轉）還是生成了新物質（不可逆轉）！',
    bins: [
      { id: 'rev', label: '🔄 可逆轉（物理）', color: 'bin-blue' },
      { id: 'irrev', label: '🔥 不可逆轉（化學）', color: 'bin-red' },
    ],
    items: [
      { text: '水冷卻結成冰粒', icon: '🧊', bin: 'rev', explanation: '水的三態變化沒有生成新物質，屬可逆轉變化。' },
      { text: '水受熱蒸發成水蒸氣', icon: '♨️', bin: 'rev', explanation: '蒸發與凝結可反覆進行，屬可逆轉變化。' },
      { text: '固體巧克力加熱熔化', icon: '🍫', bin: 'rev', explanation: '巧克力熔化後冷卻可再凝固，屬可逆轉變化。' },
      { text: '雪糕熔化與再凝固', icon: '🍦', bin: 'rev', explanation: '屬可逆轉變化，但記住熔化後易滋生細菌，再凝固不可進食！' },
      { text: '玻璃窗上出現霧氣', icon: '🪟', bin: 'rev', explanation: '水蒸氣遇冷凝結成小水滴，屬可逆轉變化。' },
      { text: '木炭燃燒變成灰燼', icon: '🪵', bin: 'irrev', explanation: '燃燒生成灰燼等新物質，不可恢復原狀，屬不可逆轉變化。' },
      { text: '紙張燒成灰', icon: '📄', bin: 'irrev', explanation: '紙張燃燒生成新物質，屬不可逆轉變化。' },
      { text: '把生豬扒煮成熟豬扒', icon: '🥩', bin: 'irrev', explanation: '烹調生肉變熟生成新物質，不可逆轉。' },
      { text: '煎熟生雞蛋', icon: '🍳', bin: 'irrev', explanation: '生雞蛋煎熟後不能變回生雞蛋，屬不可逆轉變化。' },
      { text: '煎熟生魚', icon: '🐟', bin: 'irrev', explanation: '煮熟生魚生成新物質，屬不可逆轉變化。' },
      { text: '鐵釘接觸水和空氣生鏽', icon: '🔩', bin: 'irrev', explanation: '金屬腐蝕（生鏽）生成鐵鏽新物質，屬不可逆轉變化。' },
    ],
  },
  {
    id: 'deck-7-rust',
    lesson: 7,
    title: '🛡️ 第 7 課：防鏽加工廠',
    subtitle: '把鐵製品送到最合適的防鏽處理線！',
    bins: [
      { id: 'paint', label: '🎨 塗上油漆', color: 'bin-amber' },
      { id: 'plastic', label: '🧤 包裹塑膠層', color: 'bin-green' },
      { id: 'plate', label: '⚡ 電鍍薄金屬', color: 'bin-purple' },
    ],
    items: [
      { text: '學校或屋苑鐵閘', icon: '🚪', bin: 'paint', explanation: '鐵閘通常塗上油漆，隔絕水和空氣防鏽。' },
      { text: '公園金屬爬架', icon: '🛝', bin: 'paint', explanation: '戶外公園爬架常塗上彩色油漆防鏽。' },
      { text: '艾菲爾鐵塔（每七年重塗）', icon: '🗼', bin: 'paint', explanation: '艾菲爾鐵塔每七年重塗一次油漆防鏽。' },
      { text: '彩色萬字夾', icon: '📎', bin: 'plastic', explanation: '萬字夾常包裹塑膠層以防生鏽。' },
      { text: '金屬衣架', icon: '🧥', bin: 'plastic', explanation: '衣架外包裹塑膠層，既防鏽又不刮傷衣物。' },
      { text: '鉗子手柄', icon: '🔧', bin: 'plastic', explanation: '鉗子手柄包裹塑膠層，防鏽又防滑。' },
      { text: '亮晶晶的水龍頭', icon: '🚰', bin: 'plate', explanation: '水龍頭利用電流電鍍不易腐蝕的薄金屬防鏽。' },
      { text: '金屬門柄', icon: '🔑', bin: 'plate', explanation: '門柄常以電鍍覆蓋一層薄金屬，美觀又防鏽。' },
    ],
  },
  {
    id: 'deck-8',
    lesson: 8,
    title: '⛈️ 第 8 課：氣象觀測分類站',
    subtitle: '根據狀態與形成條件，把天氣線索送入正確閘口！',
    bins: [
      { id: 'fog', label: '🌫️ 霧（近地水滴）', color: 'bin-blue' },
      { id: 'rain', label: '🌧️ 雨（高於0°C）', color: 'bin-green' },
      { id: 'snow', label: '❄️ 雪（≤0°C冰晶）', color: 'bin-purple' },
      { id: 'frost_hail', label: '🧊 霜 / ☄️ 雹', color: 'bin-red' },
    ],
    items: [
      { text: '近地面水蒸氣遇冷凝結成小水滴', icon: '🌫️', bin: 'fog', explanation: '明顯降溫時，接近地面的水蒸氣凝結成小水滴便是霧。' },
      { text: '雲中小水滴積聚變重落下', icon: '🌧️', bin: 'rain', explanation: '小水滴積聚太重而落下便形成雨。' },
      { text: '冰晶下降遇高於 0°C 空氣熔化', icon: '☔', bin: 'rain', explanation: '雲中冰晶下降時遇高於 0°C 空氣熔化便會下雨。' },
      { text: '冰晶下降時空氣維持 0°C 或以下', icon: '❄️', bin: 'snow', explanation: '雲中冰晶下降時溫度 ≤0°C 不會熔化，便形成雪。' },
      { text: '表面低於 0°C 直接變冰晶（無液態）', icon: '🌿', bin: 'frost_hail', explanation: '物體表面低於 0°C，水蒸氣不經液態直接凝結成冰晶便是霜。' },
      { text: '香港冬季常見「白霜」（霜降 10月23/24日）', icon: '🗓️', bin: 'frost_hail', explanation: '節氣「霜降」在 10 月 23 或 24 日，香港冬季常見白霜。' },
      { text: '遇強烈上升暖氣流反覆翻滾結冰', icon: '☄️', bin: 'frost_hail', explanation: '冰晶在凍結層以上不停翻滾、反覆結冰變大掉落便是雹。' },
    ],
  },
  {
    id: 'deck-10',
    lesson: 10,
    title: '♻️ 第 10 課：香港環保轉廢為能中心',
    subtitle: '把各類廢物送到正確的香港大型環保設施！',
    bins: [
      { id: 'opark', label: '🍽️ O·PARK（廚餘）', color: 'bin-green' },
      { id: 'ypark', label: '🌳 Y·PARK（園林）', color: 'bin-amber' },
      { id: 'tpark', label: '💧 T·PARK（污泥）', color: 'bin-blue' },
    ],
    items: [
      { text: '剩菜剩飯與果皮（廚餘）', icon: '🥗', bin: 'opark', explanation: 'O·PARK 有機資源回收中心專門分解廚餘並轉化為生物氣發電。' },
      { text: '轉化為生物氣以發電', icon: '⚡', bin: 'opark', explanation: 'O·PARK 把廚餘轉化為生物氣發電，減少固體廢物和空氣污染。' },
      { text: '颱風後塌下的枯枝落葉', icon: '🪵', bin: 'ypark', explanation: 'Y·PARK [林·區] 專門回收園林廢物並轉化為有用物料。' },
      { text: '公園修剪後的樹幹木材', icon: '🌳', bin: 'ypark', explanation: 'Y·PARK 回收園林廢物，減少固體廢物。' },
      { text: '污水處理廠產生的半固體污泥', icon: '💧', bin: 'tpark', explanation: 'T·PARK [源·區] 處理污泥並轉化為電力，減少半固體廢物。' },
      { text: '餘熱用作加熱場內水療池', icon: '♨️', bin: 'tpark', explanation: 'T·PARK 焚化污泥發電，餘熱更用來加熱場內水療池！' },
    ],
  },
];

export const HEROES = [
  {
    id: 'airbot',
    name: '氣壓機械人',
    emoji: '🤖',
    color: '#2563eb',
    ultimateName: '大氣壓強超電磁砲',
    projectile: '⚡',
  },
  {
    id: 'icedragon',
    name: '冰晶飛龍',
    emoji: '🐉',
    color: '#0891b2',
    ultimateName: '絕對零度冰雹風暴',
    projectile: '❄️',
  },
  {
    id: 'ecohero',
    name: '環保超人',
    emoji: '🦸',
    color: '#16a34a',
    ultimateName: '轉廢為能淨化光束',
    projectile: '🌟',
  },
];

export const BOSSES = {
  6: { name: '濃煙風暴怪', emoji: '🌪️', subtitle: '第 6 課大魔王', projectile: '💨' },
  7: { name: '生鏽鐵魔王', emoji: '🦀', subtitle: '第 7 課大魔王', projectile: '🔥' },
  8: { name: '冰雹巨獸', emoji: '👾', subtitle: '第 8 課大魔王', projectile: '☄️' },
  10: { name: '污染毒霧怪', emoji: '👹', subtitle: '第 10 課大魔王', projectile: '☣️' },
  all: { name: '終極混沌科學王', emoji: '😈', subtitle: '四課終極 Boss', projectile: '💥' },
};
