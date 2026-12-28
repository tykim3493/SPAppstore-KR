/* Sensus Play v2.0 — Digital Cockpit (Lysview 2.0.2 KR 1:1)
 * Vehicle/studio visuals (assets/car*.png, lamps.png, wall*.png):
 *   Copyright (C) 2026 Zephyre195 (https://github.com/Zephyre195/lysviewv2.0), GPL-2.0.
 */
'use strict';

(() => {
  const PREFS_KEY = 'sp_v2_prefs_kr2';

  // Toss/Apple-grade high-contrast accent palettes (Day / Night)
  const ACCENTS = [
    { name: '스노우', day: '#191f28', dayGrad: 'linear-gradient(145deg,#2b3340 0%,#191f28 100%)', dayText: '#ffffff', dayText2: 'rgba(255,255,255,0.78)', night: '#f2f4f6', nightGrad: 'linear-gradient(145deg,#ffffff 0%,#dbe1e8 100%)', nightText: '#191f28', nightText2: 'rgba(25,31,40,0.72)' },
    { name: '블루',   day: '#3182f6', dayGrad: 'linear-gradient(145deg,#3b82f6 0%,#1b64da 100%)', dayText: '#ffffff', dayText2: 'rgba(255,255,255,0.86)', night: '#3182f6', nightGrad: 'linear-gradient(145deg,#4f95ff 0%,#1b64da 100%)', nightText: '#ffffff', nightText2: 'rgba(255,255,255,0.86)' },
    { name: '코퍼',   day: '#c2410c', dayGrad: 'linear-gradient(145deg,#ea580c 0%,#9a3412 100%)', dayText: '#ffffff', dayText2: 'rgba(255,255,255,0.86)', night: '#d97706', nightGrad: 'linear-gradient(145deg,#f59e0b 0%,#b45309 100%)', nightText: '#191f28', nightText2: 'rgba(25,31,40,0.76)' },
    { name: '샌드',   day: '#785a32', dayGrad: 'linear-gradient(145deg,#927042 0%,#5f4523 100%)', dayText: '#ffffff', dayText2: 'rgba(255,255,255,0.86)', night: '#d4b88c', nightGrad: 'linear-gradient(145deg,#e6cfa8 0%,#b89668 100%)', nightText: '#191f28', nightText2: 'rgba(25,31,40,0.76)' },
    { name: '그린',   day: '#059669', dayGrad: 'linear-gradient(145deg,#10b981 0%,#047857 100%)', dayText: '#ffffff', dayText2: 'rgba(255,255,255,0.86)', night: '#10b981', nightGrad: 'linear-gradient(145deg,#34d399 0%,#059669 100%)', nightText: '#052016', nightText2: 'rgba(5,32,22,0.78)' },
  ];

  // 6 Koreanized shortcuts (Android Auto switches automatically via phoneMode — no default Android button)
  const SHORTCUT_META = {
    wheel: { label: '계기판',   icon: 'cluster' },
    fuel:  { label: '주유소',   icon: 'fuel' },
    naver: { label: '네이버',   icon: 'naver' },
    news:  { label: '뉴스',     icon: 'news' },
    web:   { label: '브라우저', icon: 'web' },
    game:  { label: '퍼즐',     icon: 'game' },
  };
  const ALL_SHORTCUTS = ['wheel', 'fuel', 'naver', 'news', 'web', 'game'];

  const NAV_PROVIDERS = {
    tmap:  { label: '티맵',       color: '#2563eb', text: '#ffffff', route: ['#1d4ed8', '#3b82f6', '#7dd3fc'] },
    kakao: { label: '카카오내비', color: '#facc15', text: '#1e293b', route: ['#ca8a04', '#facc15', '#fef08a'] },
    naver: { label: '네이버지도', color: '#03c75a', text: '#ffffff', route: ['#047857', '#03c75a', '#6ee7b7'] },
  };
  const MUSIC_PROVIDERS = {
    melon:   { label: '멜론',     short: '멜론',   accent: '#00cd3c', text: '#052010' },
    ytmusic: { label: 'YT뮤직',   short: 'YT뮤직', accent: '#ff2e55', text: '#ffffff' },
    spotify: { label: '스포티파이', short: '스포티', accent: '#1ed760', text: '#052010' },
    apple:   { label: '애플뮤직', short: '애플',   accent: '#fa2d48', text: '#ffffff' },
  };

  const ROUTES = {
    office: { name: '성수 연무장길', dist: '350m 우회전', road: '테헤란로', eta: '13:18 · 8.6km', limit: 60, speed: 58, arrow: '↱' },
    home:   { name: '반포자이',      dist: '600m 좌회전', road: '신반포로', eta: '13:25 · 14.8km', limit: 70, speed: 64, arrow: '↰' },
    pangyo: { name: '판교 테크노밸리', dist: '1.2km 직진', road: '경부고속도로', eta: '13:34 · 21.4km', limit: 100, speed: 94, arrow: '↑' },
  };

  const TRACKS = [
    {
      title: '밤양갱', artist: '비비 (BIBI)', grad: 'linear-gradient(135deg,#00cd3c,#0d9488)', short: 'BG', dur: 146,
      lyrics: ['떠나는 길에 네가 내게 말했지', '너는 바라는 게 너무나 많아', '달디달고 달디달고 달디단 밤양갱', '내가 먹고 싶었던 건 달디단 밤양갱'],
    },
    {
      title: 'APT.', artist: '로제 & Bruno Mars', grad: 'linear-gradient(135deg,#f43f5e,#fb7185)', short: 'AP', dur: 170,
      lyrics: ['채영이가 좋아하는 랜덤 게임', '아파트 아파트, 아파트 아파트', "Kiss your face, I'll see you tonight", "Don't you want me like I want you, baby"],
    },
    {
      title: 'Welcome to the Show', artist: 'DAY6', grad: 'linear-gradient(135deg,#3182f6,#6366f1)', short: 'D6', dur: 217,
      lyrics: ['이젠 혼자가 아닐 무대', '너무나 감격스러워 끝없는 가능성 중에', 'Welcome to the show', '함께할 이 순간을 기억해 줘'],
    },
  ];

  const CITIES = [
    { id: 'seoul',  name: '서울 성수동', lat: 37.5446, lon: 127.0560, temp: 2.9, sky: '맑음', pm25: 18, pmText: '보통' },
    { id: 'pangyo', name: '성남 판교',   lat: 37.3948, lon: 127.1112, temp: 2.4, sky: '구름 조금', pm25: 16, pmText: '보통' },
    { id: 'busan',  name: '부산 해운대', lat: 35.1631, lon: 129.1636, temp: 8.1, sky: '맑음', pm25: 12, pmText: '좋음' },
    { id: 'daejeon',name: '대전 둔산',   lat: 36.3504, lon: 127.3845, temp: 3.6, sky: '맑음', pm25: 20, pmText: '보통' },
    { id: 'jeju',   name: '제주 노형',   lat: 33.4857, lon: 126.4791, temp: 10.2, sky: '구름 조금', pm25: 11, pmText: '좋음' },
  ];

  const FUEL_TYPES = {
    gasoline: { label: '휘발유', add: 0 },
    premium:  { label: '고급유', add: 230 },
    diesel:   { label: '경유',   add: -115 },
  };
  const DEFAULT_STATIONS = [
    { idx: 0, name: '자양동 알뜰주유소', brand: '알뜰주유소', base: 1639, distKm: 3.4 },
    { idx: 1, name: '성수 에스오일 주유소', brand: 'S-OIL', base: 1648, distKm: 1.2 },
    { idx: 2, name: '뚝섬 현대오일뱅크', brand: 'HD현대', base: 1655, distKm: 1.8 },
    { idx: 3, name: '건대입구 GS칼텍스', brand: 'GS칼텍스', base: 1669, distKm: 2.4 },
    { idx: 4, name: '서울숲 SK에너지', brand: 'SK에너지', base: 1678, distKm: 2.9 },
  ];

  const WEB_SITES = {
    naver: {
      name: '네이버', domain: 'm.naver.com', brandCls: 'naver', brand: 'NAVER',
      items: (city) => [
        { t: `${city.name} 현재 날씨`, d: `${city.temp.toFixed(1)}° · ${city.sky} · 초미세 ${city.pmText}` },
        { t: '실시간 교통 정보', d: '올림픽대로 원활 · 성수대교 북단 서행' },
        { t: '주요 헤드라인', d: '볼보 Sensus 9인치 CarPlay 연동 업데이트 안내' },
      ],
    },
    daum: {
      name: '다음', domain: 'm.daum.net', brandCls: 'daum', brand: 'Daum',
      items: () => [
        { t: '모빌리티 소식', d: '겨울철 타이어 적정 공기압 점검 가이드' },
        { t: '주말 드라이브 코스', d: '양평 · 남양주 강변 도로 안내' },
        { t: '생활 정보', d: '수도권 주요 주유소 휘발유 평균 가격 동향' },
      ],
    },
    news: {
      name: '실시간 뉴스', domain: 'news.naver.com', brandCls: 'news', brand: '실시간 뉴스',
      items: () => [
        { t: '국내 자동차 시장 동향', d: 'SUV 및 하이브리드 차량 수요 증가 지속' },
        { t: 'IT · 플랫폼 뉴스', d: '차량용 내비게이션 실시간 경로 정확도 고도화' },
        { t: '경제 브리핑', d: '국제 유가 및 국내 주유 가격 주간 변동 요약' },
      ],
    },
    volvo: {
      name: '볼보 커뮤니티', domain: 'cafe.naver.com/volvocrew', brandCls: 'volvo', brand: 'VOLVO COMMUNITY',
      items: () => [
        { t: 'XC90 Sensus Play 설치 후기', d: '카링킷프로2 무선 CarPlay 전체화면 작동 확인' },
        { t: '계기판 지도 설정 안내', d: '지도·안내 / 지도만 / 다음 안내만 전환 방법' },
        { t: '정비 · 관리 정보', d: 'SPA 플랫폼 엔진오일 · 와이퍼 교체 주기' },
      ],
    },
  };

  // --- Vector SVG Icons ---
  const ICONS = {
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    fwd: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2.5 12H5M19 12h2.5M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>',
    fuel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v15"/><path d="M3 20h13"/><path d="M15 8h2a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2V9l-3-3"/><path d="M7 7h5v4H7z"/></svg>',
    cluster: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14l4-4"/><path d="M3.3 17A9 9 0 1 1 20.7 17"/><circle cx="12" cy="14" r="1.5"/></svg>',
    android: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="10" width="12" height="9" rx="2"/><path d="M7 10a5 5 0 0 1 10 0"/><path d="M8.5 5.5L7 3.5M15.5 5.5l1.5-2"/></svg>',
    web: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/></svg>',
    naver: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 4h4.5l5 8.5V4H19v16h-4.5l-5-8.5V20H5V4z"/></svg>',
    news: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h13v14H6a2 2 0 0 1-2-2V5z"/><path d="M17 9h3v8a2 2 0 0 1-2 2h-1"/><path d="M8 9h5M8 13h5"/></svg>',
    game: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="3"/><line x1="10" y1="18.5" x2="14" y2="18.5"/></svg>',
    nav: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>',
    music: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l11-2v12"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>',
    dash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="10" rx="2"/><rect x="3" y="15" width="8" height="6" rx="1.5"/><rect x="13" y="15" width="8" height="6" rx="1.5"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 5.5v13a.8.8 0 0 1-1.26.65l-9.2-6.5a.8.8 0 0 1 0-1.3l9.2-6.5A.8.8 0 0 1 16 5.5z"/><rect x="5" y="5" width="2.2" height="14" rx="1"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a.8.8 0 0 0 1.26.65l9.2-6.5a.8.8 0 0 0 0-1.3l-9.2-6.5A.8.8 0 0 0 8 5.5z"/><rect x="16.8" y="5" width="2.2" height="14" rx="1"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7.5 5v14a.9.9 0 0 0 1.38.76l11-7a.9.9 0 0 0 0-1.52l-11-7A.9.9 0 0 0 7.5 5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4.5" width="4.4" height="15" rx="1.4"/><rect x="13.6" y="4.5" width="4.4" height="15" rx="1.4"/></svg>',
    msg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    call: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    turnR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19V9a2 2 0 0 1 2-2h7"/><path d="M14 3l4 4-4 4"/></svg>',
    turnL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 19V9a2 2 0 0 0-2-2H6"/><path d="M10 3L6 7l4 4"/></svg>',
    turnUp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="M7 10l5-5 5 5"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5"/></svg>',
  };

  function turnSvg(arrow) {
    if (arrow === '↰') return ICONS.turnL;
    if (arrow === '↑') return ICONS.turnUp;
    return ICONS.turnR;
  }

  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fmtTime(sec) {
    return `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
  }
  function fmtWon(n) {
    return `${Number(n).toLocaleString('ko-KR')}원`;
  }
  function kstTime() {
    return new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date());
  }

  // --- Persistent State ---
  function loadPrefs() {
    try {
      const r = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
      const shortcuts = Array.isArray(r.shortcuts) ? r.shortcuts.filter(k => ALL_SHORTCUTS.includes(k)) : ['wheel', 'fuel', 'naver', 'news', 'web'];
      return {
        theme: r.theme === 'day' ? 'day' : 'night',
        lookMode: [0, 1, 2].includes(r.lookMode) ? r.lookMode : 0,
        accent: typeof r.accent === 'number' && ACCENTS[r.accent] ? r.accent : 1,
        welcomeLights: r.welcomeLights !== false,
        wantWeather: r.wantWeather !== false,
        wantFuel: r.wantFuel !== false,
        shortcuts: shortcuts.length ? shortcuts : ['wheel', 'fuel', 'naver', 'news', 'web'],
        carplaySize: r.carplaySize === 'oem' ? 'oem' : 'full',
        dimMapOn: r.dimMapOn !== false,
        dimKind: [0, 1, 2].includes(r.dimKind) ? r.dimKind : 0, // 0: map+turn, 1: map, 2: turn
        dimFit: [0, 1, 2].includes(r.dimFit) ? r.dimFit : 0, // 0: safe (recommended), 1: narrow, 2: full
        dimChip: r.dimChip === 1 ? 1 : 0, // 0: Processor, 1: Video chip
        dimGauge: r.dimGauge !== false,
        navProvider: NAV_PROVIDERS[r.navProvider] ? r.navProvider : 'tmap',
        musicProvider: MUSIC_PROVIDERS[r.musicProvider] ? r.musicProvider : 'melon',
        cityId: CITIES.some(c => c.id === r.cityId) ? r.cityId : 'seoul',
        fuelType: FUEL_TYPES[r.fuelType] ? r.fuelType : 'gasoline',
      };
    } catch {
      return {
        theme: 'night', lookMode: 0, accent: 1, welcomeLights: true,
        wantWeather: true, wantFuel: true,
        shortcuts: ['wheel', 'fuel', 'naver', 'news', 'web'],
        carplaySize: 'full', dimMapOn: true, dimKind: 0, dimFit: 0, dimChip: 0, dimGauge: true,
        navProvider: 'tmap', musicProvider: 'melon', cityId: 'seoul', fuelType: 'gasoline',
      };
    }
  }
  const prefs = loadPrefs();
  function savePrefs() { try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch {} }

  // --- Runtime State ---
  let vState = 'home';          // 'home' (Sensus Play full) | 'carplay' (748x856 full CarPlay) | 'tile' (OEM 4-tile)
  let page = 'home';            // 'home' | 'weather' | 'fuel' | 'car' | 'web' | 'android' | 'aa' | 'setup' | 'game' | 'waiting'
  let setupTab = 0;             // 0: 테마, 1: 홈, 2: 연결, 3: 계기판, 4: 차량
  let cpView = 'cp-dash';       // 'cp-dash' | 'cp-nav' | 'cp-music' | 'cp-apps'
  let phoneMode = 'iphone';     // 'iphone' | 'android' | 'none'
  let offlineMode = false;
  let doorWarning = false;
  let calibrated = true;
  let androidOn = false;
  let androidDimMap = true;
  let androidFps = 60;
  let webSite = 'naver';
  let webQuery = '';
  let routeState = { ...ROUTES.office, key: 'office' };
  let trackIdx = 0;
  let playing = true;
  let mediaSec = 58;
  let toastTimer = null;
  let externalStations = null;
  let externalRangeKm = 482;
  let externalAvgKmL = 11.4;

  // Lights Off 5x5 grid
  let lights = [];
  let lightMoves = 0;
  function resetLights() {
    lights = Array(25).fill(false);
    lightMoves = 0;
    const seeds = [6, 12, 18, 10, 14];
    seeds.forEach(idx => toggleLightRaw(idx));
  }
  function toggleLightRaw(idx) {
    const r = Math.floor(idx / 5), c = idx % 5;
    [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(([nr, nc]) => {
      if (nr >= 0 && nr < 5 && nc >= 0 && nc < 5) lights[nr * 5 + nc] = !lights[nr * 5 + nc];
    });
  }
  resetLights();

  function getCity() { return CITIES.find(c => c.id === prefs.cityId) || CITIES[0]; }
  function getStations() {
    const add = (FUEL_TYPES[prefs.fuelType] || FUEL_TYPES.gasoline).add;
    const baseList = externalStations && externalStations.length ? externalStations : DEFAULT_STATIONS;
    return baseList.map(s => ({
      idx: s.idx,
      name: s.name,
      brand: s.brand,
      distKm: s.distKm,
      price: (s.base || 1650) + add,
    })).sort((a, b) => a.price - b.price);
  }
  function getNav() { return NAV_PROVIDERS[prefs.navProvider] || NAV_PROVIDERS.tmap; }
  function getMusic() { return MUSIC_PROVIDERS[prefs.musicProvider] || MUSIC_PROVIDERS.melon; }

  function showToast(msg) {
    const el = document.getElementById('cockpitToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  // Real GPL-2.0 Lysview 2.0.2 vehicle + Thor's Hammer lamps overlay (640x450 aspect locked)
  function renderVehicleHtml(isDay, lightsOn) {
    const carSrc = `./assets/${isDay ? 'car-day.png' : 'car.png'}`;
    return `<span class="lv-car-frame">
      <img class="lv-car-img" src="${carSrc}" alt="Volvo" draggable="false" />
      <img class="lv-lamps-img ${lightsOn ? 'lit' : ''}" src="./assets/lamps.png" alt="" aria-hidden="true" draggable="false" />
    </span>`;
  }
  function renderWallHtml(isDay) {
    const wallSrc = `./assets/${isDay ? 'wall-day.png' : 'wall.png'}`;
    return `<img class="lv-wall-bg" src="${wallSrc}" alt="" aria-hidden="true" draggable="false" /><span class="lv-wall-scrim" aria-hidden="true"></span>`;
  }

  function renderMapSvg() {
    const [c1, c2, c3] = getNav().route;
    return `<svg class="tmap-svg" viewBox="0 0 420 340" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="spMapBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#091122"/><stop offset="100%" stop-color="#0e1a32"/></linearGradient>
        <linearGradient id="spRoute" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="${c1}"/><stop offset="55%" stop-color="${c2}"/><stop offset="100%" stop-color="${c3}"/></linearGradient>
      </defs>
      <rect width="420" height="340" fill="url(#spMapBg)"/>
      <path d="M-20 112 Q120 78 240 120 T440 100 L440 144 Q320 164 230 150 T-20 148 Z" fill="#12274a" opacity="0.88"/>
      <rect x="24" y="182" width="90" height="58" rx="14" fill="#0f2928" opacity="0.5"/>
      <rect x="298" y="198" width="96" height="68" rx="16" fill="#0f2928" opacity="0.46"/>
      <g stroke="#1c2e4c" stroke-width="4" stroke-linecap="round"><path d="M0 210 L420 202"/><path d="M0 278 L420 272"/><path d="M98 0 L84 340"/><path d="M210 0 L218 340"/><path d="M332 0 L316 340"/></g>
      <g stroke="#294066" stroke-width="7" stroke-linecap="round"><path d="M0 168 L420 158"/><path d="M180 0 L196 340"/></g>
      <path d="M192 342 L192 206 Q192 162 238 160 L358 156 Q378 154 374 128 L352 44" fill="none" stroke="url(#spRoute)" stroke-width="9" stroke-linecap="round" opacity="0.95"/>
      <path d="M192 342 L192 206 Q192 162 238 160 L358 156 Q378 154 374 128 L352 44" fill="none" stroke="#e0f2fe" stroke-width="2" stroke-dasharray="6 10" stroke-linecap="round"/>
      <circle cx="352" cy="44" r="9.5" fill="#f43f5e" stroke="#ffffff" stroke-width="2.5"/>
      <g transform="translate(192,208)"><circle r="17" fill="rgba(59,130,246,0.22)"/><circle r="10" fill="${c2}" stroke="#ffffff" stroke-width="2.5"/><polygon points="0,-6 4.5,4.5 0,2 -4.5,4.5" fill="${getNav().text}"/></g>
    </svg>`;
  }

  // --- Apply Theme + Sync 12.3" DIM ---
  function syncScreens() {
    const screen = document.querySelector('.sensus-screen');
    const isDay = prefs.theme === 'day';
    if (screen) {
      screen.classList.toggle('theme-day', isDay);
      const a = ACCENTS[prefs.accent] || ACCENTS[1];
      screen.style.setProperty('--sp-main', isDay ? a.day : a.night);
      screen.style.setProperty('--sp-main-grad', isDay ? a.dayGrad : a.nightGrad);
      screen.style.setProperty('--sp-main-text', isDay ? a.dayText : a.nightText);
      screen.style.setProperty('--sp-main-text2', isDay ? a.dayText2 : a.nightText2);
    }

    // Outside mode bar
    document.querySelectorAll('.seg-btn[data-vstate]').forEach(b => {
      b.classList.toggle('active', b.dataset.vstate === vState);
      if (b.dataset.vstate === 'carplay') {
        b.textContent = phoneMode === 'android' ? 'Android Auto' : 'CarPlay';
      }
    });
    const btnTheme = document.getElementById('btnSimTheme');
    if (btnTheme) {
      btnTheme.textContent = isDay ? '주간' : '야간';
      btnTheme.classList.toggle('active-dark', !isDay);
    }
    const btnPhone = document.getElementById('btnSimPhone');
    if (btnPhone) {
      btnPhone.textContent = phoneMode === 'iphone' ? 'iPhone 연결' : phoneMode === 'android' ? 'Android 연결' : '미연결';
      btnPhone.classList.toggle('offline', phoneMode === 'none');
    }
    const connBadge = document.getElementById('simConnBadge');
    if (connBadge) {
      connBadge.textContent = offlineMode ? '오프라인' : (phoneMode === 'iphone' ? '카링킷 · LTE' : phoneMode === 'android' ? 'Android · USB' : '연결 대기 · LTE');
    }

    // 12.3" DIM
    const speedNum = Number(routeState.speed) || 58;
    const rpmVal = (1.1 + speedNum * 0.013).toFixed(1);
    const dimSpeed = document.getElementById('dimSpeed');
    if (dimSpeed) dimSpeed.textContent = speedNum;
    const speedArc = document.querySelector('.gauge-fill.blue');
    if (speedArc) speedArc.style.strokeDashoffset = String(Math.max(40, Math.round(264 - (speedNum / 220) * 264)));
    const rpmEl = document.getElementById('dimRpm');
    if (rpmEl) rpmEl.textContent = rpmVal;
    const rpmArc = document.getElementById('dimRpmArc');
    if (rpmArc) rpmArc.style.strokeDashoffset = String(Math.max(44, Math.round(264 - (Number(rpmVal) / 7) * 264)));

    const dimMap = document.getElementById('dimMapArea');
    if (dimMap) {
      dimMap.classList.toggle('fit-safe', prefs.dimFit === 0);
      dimMap.classList.toggle('fit-narrow', prefs.dimFit === 1);
      dimMap.classList.toggle('fit-full', prefs.dimFit === 2);
      const svg = dimMap.querySelector('svg');
      const turnPill = document.getElementById('dimTurnPill');
      const eta = document.getElementById('dimEta');
      const gaugeCard = document.getElementById('dimGaugeCard');
      const offMsg = document.getElementById('dimOffMsg');
      const stops = document.querySelectorAll('#dimRouteGrad stop');
      if (stops.length === 2) {
        stops[0].setAttribute('stop-color', getNav().route[0]);
        stops[1].setAttribute('stop-color', getNav().route[2]);
      }
      document.getElementById('dimTurnArrow').textContent = routeState.arrow;
      document.getElementById('dimTurnDist').textContent = routeState.dist.split(' ')[0];
      document.getElementById('dimTurnRoad').textContent = routeState.name;
      eta.textContent = routeState.eta;
      turnPill.classList.remove('turn-only');

      if (prefs.dimMapOn) {
        if (gaugeCard) gaugeCard.style.display = 'none';
        offMsg.style.display = 'none';
        if (prefs.dimKind === 0) {
          svg.style.opacity = '1';
          turnPill.style.display = 'inline-flex';
          eta.style.display = 'block';
        } else if (prefs.dimKind === 1) {
          svg.style.opacity = '1';
          turnPill.style.display = 'none';
          eta.style.display = 'none';
        } else {
          svg.style.opacity = '0.08';
          turnPill.style.display = 'inline-flex';
          turnPill.classList.add('turn-only');
          eta.style.display = 'none';
        }
      } else if (prefs.dimGauge) {
        svg.style.opacity = '0';
        turnPill.style.display = 'none';
        eta.style.display = 'none';
        offMsg.style.display = 'none';
        if (gaugeCard) {
          gaugeCard.style.display = 'flex';
          const gr = document.getElementById('dimGcRange');
          const ge = document.getElementById('dimGcEcon');
          if (gr) gr.innerHTML = `${externalRangeKm}<small>km</small>`;
          if (ge) ge.innerHTML = `${externalAvgKmL.toFixed(1)}<small>km/L</small>`;
        }
      } else {
        svg.style.opacity = '0.06';
        turnPill.style.display = 'none';
        eta.style.display = 'none';
        if (gaugeCard) gaugeCard.style.display = 'none';
        offMsg.style.display = 'flex';
      }
    }
  }

  // --- Subpage Header Helper ---
  function subHead(title, backPage = 'home') {
    return `<div class="lv-sub-head">
      <div class="lv-sub-left">
        <button class="lv-back-btn" data-go-page="${backPage}" aria-label="뒤로">${ICONS.back}</button>
        <h4>${esc(title)}</h4>
      </div>
      <span class="lv-sub-clock js-lv-clock">${kstTime()}</span>
    </div>`;
  }

  // --- Page Renderers ---
  function renderHome() {
    const city = getCity();
    const stations = getStations();
    const cheapest = stations[0];
    const fuelLabel = (FUEL_TYPES[prefs.fuelType] || FUEL_TYPES.gasoline).label;
    const isDay = prefs.theme === 'day';
    const noteText = phoneMode === 'none'
      ? 'iPhone 또는 Android 연결 시 전체화면으로 자동 실행됩니다'
      : (phoneMode === 'iphone' && prefs.carplaySize === 'oem')
        ? '전체화면 적용을 위해 케이블 재연결이 필요합니다'
        : '';
    const primaryTitle = phoneMode === 'android' ? 'Android Auto' : 'CarPlay';
    const primarySub = phoneMode === 'iphone'
      ? 'iPhone 연결됨 · 전체화면'
      : phoneMode === 'android'
        ? 'Android 연결됨 · 전체화면'
        : '스마트폰 연결 대기';

    return `<div class="lv-home">
      ${renderWallHtml(isDay)}
      ${doorWarning ? `<button class="lv-alarm" data-go-page="car"><span class="lv-alarm-dot"></span><span>운전석 도어 열림 · 탭하여 확인</span>${ICONS.fwd}</button>` : ''}

      <div class="lv-top-row">
        <span class="lv-clock js-lv-clock" id="spHomeClock">${kstTime()}</span>
        <button class="lv-status-btn" data-go-page="car">
          <span class="lv-status-dot ${doorWarning ? 'warn' : ''}"></span>
          <span>${doorWarning ? '도어 열림' : '모든 도어 닫힘'}</span>
        </button>
        <button class="lv-gear-btn" data-go-page="setup" data-setup-tab="0" aria-label="설정">${ICONS.gear}</button>
      </div>

      ${(prefs.wantWeather || prefs.wantFuel) ? `<div class="lv-chip-row">
        ${prefs.wantWeather ? `<button class="lv-pill" data-go-page="weather">${ICONS.sun}<span>${city.temp.toFixed(1)}° ${esc(city.sky)} · 미세 ${esc(city.pmText)}</span></button>` : '<span></span>'}
        ${prefs.wantFuel && cheapest ? `<button class="lv-pill" data-go-page="fuel">${ICONS.fuel}<span>${esc(fuelLabel)} ${fmtWon(cheapest.price)}</span></button>` : ''}
      </div>` : ''}

      <button class="lv-car-stage" data-go-page="car" aria-label="내 차 상태 보기">
        ${renderVehicleHtml(isDay, prefs.welcomeLights)}
        ${noteText ? `<span class="lv-car-note">${esc(noteText)}</span>` : ''}
      </button>

      <div class="lv-dual-row">
        <button class="lv-cta-card primary" data-act="open-carplay">
          <div class="lv-cta-text">
            <strong class="lv-cta-title">${primaryTitle}</strong>
            <span class="lv-cta-sub">${primarySub}</span>
          </div>
          <span class="lv-cta-circle">${ICONS.fwd}</span>
        </button>
        <button class="lv-cta-card" data-go-page="car">
          <div class="lv-cta-text">
            <div class="lv-range-wrap"><strong class="lv-range-num">${externalRangeKm}</strong><span class="lv-range-unit">km</span></div>
            <span class="lv-cta-sub">주행 가능 · ${externalAvgKmL.toFixed(1)} km/L</span>
          </div>
          <span class="lv-cta-circle ghost">${ICONS.fwd}</span>
        </button>
      </div>

      ${prefs.shortcuts.length ? `<div class="lv-bar" style="grid-template-columns:repeat(${prefs.shortcuts.length},minmax(0,1fr));">
        ${prefs.shortcuts.map(id => {
          const m = SHORTCUT_META[id];
          const dot = id === 'wheel' && prefs.dimMapOn;
          return `<button class="lv-bar-item" data-shortcut="${id}">
            ${dot ? '<span class="lv-bar-dot"></span>' : ''}
            ${ICONS[m.icon]}
            <span>${esc(m.label)}</span>
          </button>`;
        }).join('')}
      </div>` : ''}
    </div>`;
  }

  function renderWaiting() {
    return `<div class="lv-subpage">
      ${subHead('스마트폰 연결')}
      <div class="lv-waiting">
        <div class="lv-waiting-ico">${ICONS.phone}</div>
        <strong>스마트폰 연결 대기 중</strong>
        <p>하얀색 USB 포트(또는 무선 동글)에 연결된 기기에 따라 CarPlay 또는 Android Auto가 9인치 전체화면으로 자동 전환됩니다.</p>
        <div class="lv-waiting-acts">
          <button class="lv-btn-sm primary" data-act="sim-connect-iphone">iPhone 연결</button>
          <button class="lv-btn-sm" data-act="sim-connect-android">Android 연결</button>
        </div>
      </div>
    </div>`;
  }

  function renderWeather() {
    const c = getCity();
    const hours = [
      ['지금', c.temp, c.sky],
      ['+1시간', c.temp + 0.4, c.sky],
      ['+2시간', c.temp - 0.5, '구름 조금'],
      ['+3시간', c.temp - 1.3, '구름 조금'],
      ['+4시간', c.temp - 2.1, '맑음'],
    ];
    const days = [
      ['오늘', c.sky, Math.round(c.temp - 3), Math.round(c.temp + 4), 22, 54],
      ['내일', '맑음', Math.round(c.temp - 2), Math.round(c.temp + 5), 28, 56],
      ['모레', '흐림', Math.round(c.temp - 1), Math.round(c.temp + 3), 34, 42],
      ['수', '맑음', Math.round(c.temp - 4), Math.round(c.temp + 2), 14, 48],
      ['목', '맑음', Math.round(c.temp - 2), Math.round(c.temp + 5), 26, 60],
    ];
    return `<div class="lv-subpage">
      ${subHead('실시간 날씨')}
      <div class="lv-city-bar">${CITIES.map(ct => `<button class="lv-chip-btn ${ct.id === c.id ? 'active' : ''}" data-city="${ct.id}">${esc(ct.name)}</button>`).join('')}</div>
      <div class="lv-sub-scroll">
        <div class="lv-wx-hero">
          <span class="lv-wx-temp">${c.temp.toFixed(1)}°</span>
          <div class="lv-wx-meta">
            <strong>${esc(c.sky)}</strong>
            <span>초미세먼지 ${esc(c.pmText)} (${Math.round(c.pm25)}㎍/㎥)</span>
            <span>체감 ${(c.temp - 1.4).toFixed(1)}° · 세차 적합</span>
          </div>
        </div>
        <div class="lv-wx-hours">${hours.map(([h, t, s]) => `<div class="lv-wx-h"><span>${h}</span><strong>${t.toFixed(0)}°</strong><span>${esc(s)}</span></div>`).join('')}</div>
        <div class="lv-panel">${days.map(([d, s, lo, hi, l, w]) => `<div class="lv-wx-day"><strong>${d}</strong><span>${esc(s)}</span><div class="lv-wx-bar"><i style="left:${l}%;width:${w}%;"></i></div><span style="text-align:right;color:var(--sp-text2);">${lo}°</span><strong style="text-align:right;">${hi}°</strong></div>`).join('')}</div>
      </div>
    </div>`;
  }

  function renderFuel() {
    const stations = getStations();
    return `<div class="lv-subpage">
      ${subHead('주변 주유소')}
      <div class="lv-seg">${Object.entries(FUEL_TYPES).map(([k, v]) => `<button class="${prefs.fuelType === k ? 'active' : ''}" data-fuel-type="${k}">${esc(v.label)}</button>`).join('')}</div>
      <div class="lv-sub-scroll">
        <div class="lv-panel">${stations.map(s => `
          <div class="lv-fuel-row">
            <div class="lv-fuel-info">
              <strong>${esc(s.name)}</strong>
              <span>${esc(s.brand)} · ${Number(s.distKm).toFixed(1)}km</span>
            </div>
            <div class="lv-fuel-right">
              <span class="lv-fuel-price">${fmtWon(s.price)}</span>
              <button class="lv-btn-sm primary" data-route-station="${s.idx}">경로 안내</button>
            </div>
          </div>`).join('')}
        </div>
      </div>
    </div>`;
  }

  function renderCar() {
    return `<div class="lv-subpage">
      ${subHead('내 차 상태')}
      <div class="lv-sub-scroll">
        <div class="lv-car-hero-sm">${renderWallHtml(prefs.theme === 'day')}${renderVehicleHtml(prefs.theme === 'day', prefs.welcomeLights)}</div>
        <div class="lv-kpi-grid">
          <div class="lv-kpi-card"><span>주행 가능 거리</span><strong>${externalRangeKm} km</strong></div>
          <div class="lv-kpi-card"><span>평균 연비</span><strong>${externalAvgKmL.toFixed(1)} km/L</strong></div>
          <div class="lv-kpi-card"><span>도어 · 트렁크</span><strong class="${doorWarning ? 'warn' : 'good'}">${doorWarning ? '운전석 열림' : '5개 모두 닫힘'}</strong></div>
          <div class="lv-kpi-card"><span>타이어 · 창문</span><strong class="good">${calibrated ? '정상' : '기준점 필요'}</strong></div>
        </div>
        <div class="lv-btn-pair">
          <button class="lv-btn-sm ${doorWarning ? 'primary' : ''}" data-act="toggle-door">${doorWarning ? '도어 닫힘 복원' : '도어 알림 테스트'}</button>
          <button class="lv-btn-sm" data-act="calibrate-car">기준점 저장</button>
        </div>
        <p class="lv-note-text">차량 상태 정보는 센서스 메모리에서 읽기 전용으로 수신하며 차량 제어 시스템에 영향을 주지 않습니다.</p>
      </div>
    </div>`;
  }

  function renderWeb() {
    const site = WEB_SITES[webSite] || WEB_SITES.naver;
    const city = getCity();
    const items = webQuery
      ? [
          { t: `'${webQuery}' 검색 결과`, d: `m.naver.com — 관련 문서 및 위치 정보` },
          { t: `${webQuery} 주차 · 운영 정보`, d: '실시간 영업 상태 및 내비 연동 안내' },
        ]
      : site.items(city);
    return `<div class="lv-subpage">
      ${subHead('내장 브라우저')}
      <form class="lv-web-form" id="lvWebForm">
        <input class="lv-web-input" id="lvWebInput" type="text" value="${esc(webQuery)}" placeholder="검색어 또는 주소 입력 (${esc(site.domain)})" />
        <button class="lv-btn-sm primary" type="submit">이동</button>
      </form>
      <div class="lv-city-bar">${Object.entries(WEB_SITES).map(([k, v]) => `<button class="lv-chip-btn ${webSite === k && !webQuery ? 'active' : ''}" data-wsite="${k}">${esc(v.name)}</button>`).join('')}</div>
      <div class="lv-web-canvas">
        <div class="wb-brand ${site.brandCls}">${esc(webQuery ? 'NAVER 검색' : site.brand)}</div>
        <div class="wb-list">${items.map(it => `<div class="wb-item"><strong>${esc(it.t)}</strong><span>${esc(it.d)}</span></div>`).join('')}</div>
      </div>
    </div>`;
  }

  function renderAndroid() {
    return `<div class="lv-subpage">
      ${subHead('Android Auto')}
      <div class="lv-sub-scroll">
        <div class="lv-panel">
          <div class="lv-row lv-row-inline">
            <div class="lv-row-info"><strong>내장 엔진 (Auto.exe)</strong><span>${androidOn ? '활성화됨 · 연결 대기 중' : '비활성화됨'}</span></div>
            <button class="lv-toggle ${androidOn ? 'on' : ''}" data-act="toggle-aa" aria-label="Android Auto 켜기"></button>
          </div>
          <div class="lv-row lv-row-inline">
            <div class="lv-row-info"><strong>계기판 실시간 지도 연동</strong><span>12.3인치 중앙 화면에 경로 표시</span></div>
            <button class="lv-toggle ${androidDimMap ? 'on' : ''}" data-act="toggle-aa-map" aria-label="계기판 지도 연동"></button>
          </div>
          <div class="lv-row">
            <div class="lv-row-title">주사율</div>
            <div class="lv-seg">
              <button class="${androidFps === 30 ? 'active' : ''}" data-aa-fps="30">30 fps</button>
              <button class="${androidFps === 60 ? 'active' : ''}" data-aa-fps="60">60 fps</button>
            </div>
          </div>
        </div>
        <button class="lv-btn-sm primary" style="height:40px;border-radius:14px;" data-go-page="aa">Android Auto 화면 미리보기</button>
        <p class="lv-note-text">안드로이드 스마트폰을 USB로 연결하면 별도 앱 설치 없이 전체화면 및 계기판 실시간 지도를 사용할 수 있습니다.</p>
      </div>
    </div>`;
  }

  function renderAaPreview() {
    return `<div class="lv-subpage">
      ${subHead('Android Auto', 'android')}
      <div class="aa-surface">
        <div class="aa-map">
          ${renderMapSvg()}
          <div class="cp-turn-card">
            <div class="cp-turn-ico" style="background:#1d4ed8;color:#fff;">${turnSvg(routeState.arrow)}</div>
            <div class="cp-turn-txt"><strong>${esc(routeState.dist)}</strong><span>${esc(routeState.road)}</span></div>
          </div>
        </div>
        <div class="aa-dock">
          <span>${kstTime()} · ${androidFps}fps</span>
          <span>${androidDimMap ? '계기판 연동 ON' : '계기판 연동 OFF'}</span>
          <button class="cp-exit-btn" data-go-page="home">대시보드</button>
        </div>
      </div>
    </div>`;
  }

  function renderGame() {
    const won = lights.every(x => !x);
    return `<div class="lv-subpage">
      ${subHead('라이트 오프')}
      <div class="lv-sub-scroll" style="justify-content:center;">
        <p class="lv-note-text" style="text-align:center;">${won ? `${lightMoves}회 만에 모두 껐습니다.` : `타일을 누르면 상하좌우가 함께 반전됩니다. · 이동 ${lightMoves}회`}</p>
        <div class="lv-lights-grid">
          ${lights.map((on, idx) => `<button class="lv-light-cell ${on ? 'on' : ''}" data-light="${idx}" aria-label="타일 ${idx + 1}"></button>`).join('')}
        </div>
        <button class="lv-btn-sm primary" style="height:38px;border-radius:13px;" data-act="reset-game">새 게임</button>
      </div>
    </div>`;
  }

  function renderSetup() {
    const tabLabels = ['테마', '홈', '연결', '계기판', '차량'];
    const isDay = prefs.theme === 'day';
    let body = '';

    if (setupTab === 0) {
      body = `<div class="lv-panel">
        <div class="lv-row">
          <div class="lv-row-title">화면 모드</div>
          <div class="lv-seg">
            <button class="${prefs.lookMode === 0 ? 'active' : ''}" data-look="0">차량 연동</button>
            <button class="${prefs.lookMode === 1 ? 'active' : ''}" data-look="1">주간</button>
            <button class="${prefs.lookMode === 2 ? 'active' : ''}" data-look="2">야간</button>
          </div>
        </div>
        <div class="lv-row">
          <div class="lv-row-title">포인트 색상</div>
          <div class="lv-swatches">
            ${ACCENTS.map((a, i) => `<button class="lv-swatch ${prefs.accent === i ? 'active' : ''}" data-accent="${i}">
              <span class="lv-sw-ring"><i class="lv-sw-dot" style="background:${isDay ? a.day : a.night};"></i></span>
              <span>${a.name}</span>
            </button>`).join('')}
          </div>
        </div>
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>웰컴 헤드램프</strong><span>대시보드 진입 시 LED 주간주행등 점등</span></div>
          <button class="lv-toggle ${prefs.welcomeLights ? 'on' : ''}" data-pref="welcomeLights"></button>
        </div>
      </div>`;
    } else if (setupTab === 1) {
      body = `<div class="lv-panel">
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>상단 날씨 표시</strong><span>홈 상단에 현재 기온·미세먼지 표시</span></div>
          <button class="lv-toggle ${prefs.wantWeather ? 'on' : ''}" data-pref="wantWeather"></button>
        </div>
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>상단 주유가 표시</strong><span>홈 상단에 주변 최저가 주유 가격 표시</span></div>
          <button class="lv-toggle ${prefs.wantFuel ? 'on' : ''}" data-pref="wantFuel"></button>
        </div>
        <div class="lv-row">
          <div class="lv-row-title">하단 바로가기 순서·선택 <small>${prefs.shortcuts.length}/6</small></div>
          <div class="lv-sc-grid">
            ${ALL_SHORTCUTS.map(id => {
              const idx = prefs.shortcuts.indexOf(id);
              const m = SHORTCUT_META[id];
              return `<button class="lv-sc-btn ${idx >= 0 ? 'active' : ''}" data-toggle-sc="${id}">
                ${idx >= 0 ? `<em class="lv-sc-ord">${idx + 1}</em>` : ''}
                ${ICONS[m.icon]}
                <span>${esc(m.label)}</span>
              </button>`;
            }).join('')}
          </div>
        </div>
      </div>
      <p class="lv-note-text">번호는 홈 하단 바로가기 배치 순서입니다. 해제 후 다시 선택하면 맨 뒤로 이동합니다.</p>`;
    } else if (setupTab === 2) {
      body = `<div class="lv-panel">
        <div class="lv-row">
          <div class="lv-row-title">CarPlay 화면 크기</div>
          <div class="lv-seg">
            <button class="${prefs.carplaySize === 'full' ? 'active' : ''}" data-cpsize="full">9인치 전체화면</button>
            <button class="${prefs.carplaySize === 'oem' ? 'active' : ''}" data-cpsize="oem">순정 기본 크기</button>
          </div>
        </div>
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>현재 출력 상태</strong><span>${prefs.carplaySize === 'full' ? '748 × 856 · 60fps 활성' : '748 × 480 · 순정 크기'}</span></div>
          <span class="lv-status-badge ${prefs.carplaySize === 'full' ? '' : 'warn'}">${prefs.carplaySize === 'full' ? '전체화면' : '재연결 필요'}</span>
        </div>
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>iPhone (CarPlay)</strong><span>${phoneMode === 'iphone' ? '카링킷프로2 무선 연결됨' : '연결 대기 중'}</span></div>
          <span class="lv-status-badge ${phoneMode === 'iphone' ? '' : 'warn'}">${phoneMode === 'iphone' ? '연결됨' : '미연결'}</span>
        </div>
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>Android Auto</strong><span>${phoneMode === 'android' ? 'USB 연결됨' : (androidOn ? '활성화됨' : '자동 감지 대기')}</span></div>
          <button class="lv-btn-sm" data-go-page="android">열기</button>
        </div>
      </div>`;
    } else if (setupTab === 3) {
      body = `<div class="lv-panel">
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>계기판 실시간 지도</strong><span>${prefs.dimMapOn ? '12.3인치 계기판 중앙에 투사 중' : '꺼짐'}</span></div>
          <button class="lv-toggle ${prefs.dimMapOn ? 'on' : ''}" data-pref="dimMapOn"></button>
        </div>
        <div class="lv-row">
          <div class="lv-row-title">표시 구성</div>
          <div class="lv-seg">
            <button class="${prefs.dimKind === 0 ? 'active' : ''}" data-dim-kind="0">지도·안내</button>
            <button class="${prefs.dimKind === 1 ? 'active' : ''}" data-dim-kind="1">지도만</button>
            <button class="${prefs.dimKind === 2 ? 'active' : ''}" data-dim-kind="2">다음 안내만</button>
          </div>
        </div>
        <div class="lv-row">
          <div class="lv-row-title">화면 여백 <small>즉시 적용</small></div>
          <div class="lv-seg">
            <button class="${prefs.dimFit === 0 ? 'active' : ''}" data-dim-fit="0">표준 (권장)</button>
            <button class="${prefs.dimFit === 1 ? 'active' : ''}" data-dim-fit="1">좁게</button>
            <button class="${prefs.dimFit === 2 ? 'active' : ''}" data-dim-fit="2">전체</button>
          </div>
        </div>
        <div class="lv-row">
          <div class="lv-row-title">디코딩 방식</div>
          <div class="lv-seg">
            <button class="${prefs.dimChip === 0 ? 'active' : ''}" data-dim-chip="0">프로세서</button>
            <button class="${prefs.dimChip === 1 ? 'active' : ''}" data-dim-chip="1">비디오 칩</button>
          </div>
        </div>
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>지도 미사용 시 주행정보 표시</strong><span>주행 가능 거리 · 평균 연비 카드 표시</span></div>
          <button class="lv-toggle ${prefs.dimGauge ? 'on' : ''}" data-pref="dimGauge"></button>
        </div>
      </div>
      <p class="lv-note-text">계기판 지도 설정은 상단 12.3인치 계기판 시뮬레이터에 즉시 반영됩니다.</p>`;
    } else {
      const c = getCity();
      body = `<div class="lv-panel">
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>도어 · 창문 · 타이어 기준점</strong><span>${calibrated ? '정상 저장됨' : '재설정 필요'}</span></div>
          <button class="lv-btn-sm" data-act="calibrate-car">다시 저장</button>
        </div>
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>날씨 · 주유 지역</strong><span>${esc(c.name)}</span></div>
          <button class="lv-btn-sm" data-go-page="weather">변경</button>
        </div>
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>내 차량 이미지</strong><span>기본 XC90 (USB로 사용자 이미지 적용 가능)</span></div>
          <span class="lv-status-badge">기본</span>
        </div>
      </div>`;
    }

    return `<div class="lv-subpage">
      ${subHead('설정')}
      <div class="lv-tabs">${tabLabels.map((l, i) => `<button class="lv-tab ${setupTab === i ? 'active' : ''}" data-setup-tab="${i}">${l}</button>`).join('')}</div>
      <div class="lv-sub-scroll">${body}</div>
    </div>`;
  }

  // --- Full-Screen 9" Apple CarPlay (748x856) ---
  function renderCarPlay() {
    const nav = getNav();
    const mus = getMusic();
    const tr = TRACKS[trackIdx];
    const pct = Math.min(100, (mediaSec / tr.dur) * 100);
    const lyricIdx = Math.min(tr.lyrics.length - 1, Math.floor((mediaSec / tr.dur) * tr.lyrics.length));

    const mapBlock = (cls) => `<div class="cp-map-card ${cls}">
      ${renderMapSvg()}
      <div class="cp-turn-card">
        <div class="cp-turn-ico" style="background:${nav.color};color:${nav.text};">${turnSvg(routeState.arrow)}</div>
        <div class="cp-turn-txt"><strong>${esc(routeState.dist)}</strong><span>${esc(routeState.road)}</span></div>
      </div>
      <div class="cp-prov-row">${Object.entries(NAV_PROVIDERS).map(([k, v]) => `<button class="cp-prov-pill ${prefs.navProvider === k ? 'on' : ''}" style="--pcol:${v.color};--ptxt:${v.text};" data-nav-prov="${k}">${esc(v.label)}</button>`).join('')}</div>
      <div class="cp-dest-chips">
        <button class="cp-dest-chip ${routeState.key === 'office' ? 'active' : ''}" data-dest="office">회사</button>
        <button class="cp-dest-chip ${routeState.key === 'home' ? 'active' : ''}" data-dest="home">자택</button>
        <button class="cp-dest-chip ${routeState.key === 'pangyo' ? 'active' : ''}" data-dest="pangyo">판교</button>
        <button class="cp-dest-chip ${routeState.key === 'fuel' ? 'active' : ''}" data-dest="fuel">최저가 주유소</button>
      </div>
      <div class="cp-eta-bar"><strong>${esc(routeState.name)}</strong><span>${esc(routeState.eta)}</span></div>
    </div>`;

    let canvas = '';
    if (cpView === 'cp-dash') {
      canvas = `${mapBlock('dash')}
        <div class="cp-dash-bottom">
          <div class="cp-widget" style="--maccent:${mus.accent};--mtxt:${mus.text};">
            <div class="cp-prov-row inline">${Object.entries(MUSIC_PROVIDERS).map(([k, v]) => `<button class="cp-prov-pill ${prefs.musicProvider === k ? 'on' : ''}" style="--pcol:${v.accent};--ptxt:${v.text};" data-mus-prov="${k}">${esc(v.short)}</button>`).join('')}</div>
            <div class="cp-m-top">
              <div class="cp-m-art" style="background:${tr.grad};">${esc(tr.short)}</div>
              <div class="cp-m-info"><strong>${esc(tr.title)}</strong><span>${esc(tr.artist)}</span></div>
              <div class="cp-m-ctrl">
                <button class="m-btn" data-m-act="prev" aria-label="이전 곡">${ICONS.prev}</button>
                <button class="m-btn play" data-m-act="play" aria-label="재생">${playing ? ICONS.pause : ICONS.play}</button>
                <button class="m-btn" data-m-act="next" aria-label="다음 곡">${ICONS.next}</button>
              </div>
            </div>
            <div class="cp-prog"><span class="js-cp-cur">${fmtTime(mediaSec)}</span><div class="prog-bar"><div class="prog-fill js-cp-fill" style="width:${pct}%;"></div></div><span>${fmtTime(tr.dur)}</span></div>
          </div>
        </div>`;
    } else if (cpView === 'cp-nav') {
      canvas = mapBlock('full');
    } else if (cpView === 'cp-music') {
      canvas = `<div class="cp-music-full" style="--maccent:${mus.accent};--mtxt:${mus.text};">
        <div class="cp-prov-row inline">${Object.entries(MUSIC_PROVIDERS).map(([k, v]) => `<button class="cp-prov-pill ${prefs.musicProvider === k ? 'on' : ''}" style="--pcol:${v.accent};--ptxt:${v.text};" data-mus-prov="${k}">${esc(v.short)}</button>`).join('')}</div>
        <div class="cp-mf-hero">
          <div class="cp-mf-art" style="background:${tr.grad};">${esc(tr.short)}</div>
          <div class="cp-mf-meta"><strong>${esc(tr.title)}</strong><span>${esc(tr.artist)} · ${esc(mus.label)}</span></div>
        </div>
        <div class="cp-lyrics">${tr.lyrics.map((l, i) => `<div class="lyric-line ${i === lyricIdx ? 'active' : ''}">${esc(l)}</div>`).join('')}</div>
        <div class="cp-prog"><span class="js-cp-cur">${fmtTime(mediaSec)}</span><div class="prog-bar"><div class="prog-fill js-cp-fill" style="width:${pct}%;"></div></div><span>${fmtTime(tr.dur)}</span></div>
        <div class="cp-mf-controls">
          <button class="m-btn lg" data-m-act="prev" aria-label="이전 곡">${ICONS.prev}</button>
          <button class="m-btn play lg" data-m-act="play" aria-label="재생">${playing ? ICONS.pause : ICONS.play}</button>
          <button class="m-btn lg" data-m-act="next" aria-label="다음 곡">${ICONS.next}</button>
        </div>
        <div class="cp-playlist">${TRACKS.map((t, i) => `<button class="cp-track ${i === trackIdx ? 'active' : ''}" data-track-idx="${i}"><span class="cp-tdot" style="background:${t.grad};"></span><span class="cp-tname"><strong>${esc(t.title)}</strong><small>${esc(t.artist)}</small></span><span class="cp-tdur">${fmtTime(t.dur)}</span></button>`).join('')}</div>
      </div>`;
    } else {
      const items = [
        { lbl: '티맵',       bg: '#2563eb', ico: 'nav',   act: 'nav:tmap' },
        { lbl: '카카오내비', bg: '#facc15', ico: 'nav',   act: 'nav:kakao', col: '#1e293b' },
        { lbl: '네이버지도', bg: '#03c75a', ico: 'nav',   act: 'nav:naver' },
        { lbl: '멜론',       bg: '#00cd3c', ico: 'music', act: 'mus:melon', col: '#052010' },
        { lbl: 'YT뮤직',     bg: '#ff2e55', ico: 'music', act: 'mus:ytmusic' },
        { lbl: '스포티파이', bg: '#1ed760', ico: 'music', act: 'mus:spotify', col: '#052010' },
        { lbl: '애플뮤직',   bg: '#fa2d48', ico: 'music', act: 'mus:apple' },
        { lbl: '전화',       bg: '#22c55e', ico: 'call',  act: 'toast:전화 앱은 iPhone CarPlay 기본 앱입니다.' },
        { lbl: '메시지',     bg: '#10b981', ico: 'msg',   act: 'toast:메시지는 Siri 음성 안내로 지원됩니다.' },
        { lbl: '대시보드',   bg: '#334155', ico: 'dash',  act: 'view:cp-dash' },
        { lbl: '설정',       bg: '#475569', ico: 'gear',  act: 'go:setup' },
        { lbl: 'Sensus 복귀',bg: '#1f5aa8', ico: 'home',  act: 'go:home' },
      ];
      canvas = `<div class="cp-apps-grid">${items.map(it => `<button class="cp-app-tile" data-cp-app="${esc(it.act)}">
        <span class="cp-squircle" style="background:${it.bg};color:${it.col || '#fff'};">${ICONS[it.ico]}</span>
        <span>${esc(it.lbl)}</span>
      </button>`).join('')}</div>`;
    }

    return `<div class="cp-shell">
      <div class="cp-bridge-bar">
        <span class="cp-live-ind"><span class="cp-live-dot"></span>CarPlay 전체화면 (748×856 · 60fps)</span>
        <button class="cp-exit-btn" data-act="back-to-sp">Sensus Play 홈</button>
      </div>
      <div class="cp-canvas">${canvas}</div>
      <div class="cp-dock">
        <div class="cp-dock-left">
          <button class="cp-dock-btn home-grid ${cpView === 'cp-apps' ? 'active' : ''}" data-cp-view="${cpView === 'cp-apps' ? 'cp-dash' : 'cp-apps'}" aria-label="CarPlay 홈">${cpView === 'cp-apps' ? ICONS.dash : ICONS.game}</button>
          <div class="cp-dock-apps">
            <button class="cp-dock-btn ${cpView === 'cp-nav' ? 'active' : ''}" style="background:${nav.color};color:${nav.text};border-color:transparent;" data-cp-view="cp-nav" aria-label="내비게이션">${ICONS.nav}</button>
            <button class="cp-dock-btn ${cpView === 'cp-music' ? 'active' : ''}" style="background:${mus.accent};color:${mus.text};border-color:transparent;" data-cp-view="cp-music" aria-label="음악">${ICONS.music}</button>
            <button class="cp-dock-btn ${cpView === 'cp-dash' ? 'active' : ''}" data-cp-view="cp-dash" aria-label="분할 대시보드">${ICONS.dash}</button>
          </div>
        </div>
        <button class="cp-dock-btn sensus-ret" data-act="back-to-sp">홈 복귀</button>
      </div>
    </div>`;
  }

  // --- Volvo Sensus OEM 4-Tile Home (!plane.full) ---
  function renderTile() {
    const tr = TRACKS[trackIdx];
    const isDay = prefs.theme === 'day';
    const tileSub = phoneMode === 'iphone'
      ? 'iPhone이 연결되었습니다.'
      : phoneMode === 'android'
        ? 'Android Auto가 연결되었습니다.'
        : '스마트폰을 연결해 주십시오.';
    return `<div class="sensus-oem-home">
      <div class="oem-tile"><span>내비게이션</span><strong>${esc(routeState.name)} · ${esc(routeState.eta)}</strong></div>
      <div class="oem-tile"><span>미디어</span><strong>${esc(tr.title)} — ${esc(tr.artist)}</strong></div>
      <div class="oem-tile"><span>전화</span><strong>${phoneMode === 'iphone' ? 'iPhone 연결됨 (무선)' : phoneMode === 'android' ? 'Android 연결됨 (USB)' : '연결된 기기 없음'}</strong></div>
      <div class="oem-sp-tile" data-act="open-home">
        ${renderWallHtml(isDay)}
        <div class="oem-sp-top">
          <div>
            <div class="oem-sp-clock js-lv-clock">${kstTime()}</div>
            <div class="oem-sp-meta">
              <strong>Sensus Play</strong>
              <span>${tileSub}</span>
            </div>
          </div>
          <div class="oem-sp-car">${renderVehicleHtml(isDay, prefs.welcomeLights)}</div>
        </div>
        <button class="oem-sp-btn" data-act="open-home">전체화면 열기</button>
      </div>
    </div>`;
  }

  function renderViewport() {
    const vp = document.getElementById('spViewport');
    if (!vp) return;
    if (vState === 'tile') vp.innerHTML = renderTile();
    else if (vState === 'carplay') vp.innerHTML = (phoneMode === 'android' ? renderAaPreview() : renderCarPlay());
    else if (page === 'weather') vp.innerHTML = renderWeather();
    else if (page === 'fuel') vp.innerHTML = renderFuel();
    else if (page === 'car') vp.innerHTML = renderCar();
    else if (page === 'web') vp.innerHTML = renderWeb();
    else if (page === 'android') vp.innerHTML = renderAndroid();
    else if (page === 'aa') vp.innerHTML = renderAaPreview();
    else if (page === 'setup') vp.innerHTML = renderSetup();
    else if (page === 'game') vp.innerHTML = renderGame();
    else if (page === 'waiting') vp.innerHTML = renderWaiting();
    else vp.innerHTML = renderHome();
    bindViewport(vp);
  }

  function bindViewport(vp) {
    vp.querySelectorAll('[data-go-page]').forEach(el => {
      el.onclick = () => {
        if (el.dataset.setupTab !== undefined) setupTab = Number(el.dataset.setupTab);
        vState = 'home';
        page = el.dataset.goPage;
        syncScreens();
        renderViewport();
      };
    });
    vp.querySelectorAll('[data-act]').forEach(el => {
      el.onclick = (e) => {
        e.stopPropagation();
        const act = el.dataset.act;
        if (act === 'open-carplay') {
          if (phoneMode === 'iphone') { vState = 'carplay'; cpView = 'cp-dash'; }
          else if (phoneMode === 'android') { vState = 'carplay'; androidOn = true; }
          else { vState = 'home'; page = 'waiting'; }
        } else if (act === 'sim-connect-iphone') {
          phoneMode = 'iphone';
          vState = 'carplay';
          cpView = 'cp-dash';
          showToast('iPhone이 감지되어 CarPlay로 전환되었습니다.');
        } else if (act === 'sim-connect-android') {
          phoneMode = 'android';
          androidOn = true;
          vState = 'carplay';
          showToast('Android가 감지되어 Android Auto로 전환되었습니다.');
        } else if (act === 'back-to-sp' || act === 'open-home') {
          vState = 'home';
          page = 'home';
        } else if (act === 'toggle-door') {
          doorWarning = !doorWarning;
          showToast(doorWarning ? '운전석 도어 열림 알림이 활성화되었습니다.' : '모든 도어가 닫힘 상태로 복원되었습니다.');
        } else if (act === 'calibrate-car') {
          calibrated = true;
          doorWarning = false;
          showToast('도어·창문·타이어 기준점이 저장되었습니다.');
        } else if (act === 'toggle-aa') {
          androidOn = !androidOn;
        } else if (act === 'toggle-aa-map') {
          androidDimMap = !androidDimMap;
        } else if (act === 'reset-game') {
          resetLights();
        }
        syncScreens();
        renderViewport();
      };
    });
    vp.querySelectorAll('[data-shortcut]').forEach(el => {
      el.onclick = () => {
        const id = el.dataset.shortcut;
        vState = 'home';
        if (id === 'wheel') { page = 'setup'; setupTab = 3; }
        else if (id === 'naver') { webSite = 'naver'; webQuery = ''; page = 'web'; }
        else if (id === 'news') { webSite = 'news'; webQuery = ''; page = 'web'; }
        else page = id;
        syncScreens();
        renderViewport();
      };
    });
    vp.querySelectorAll('.lv-tabs [data-setup-tab]').forEach(el => {
      el.onclick = () => { setupTab = Number(el.dataset.setupTab); renderViewport(); };
    });
    vp.querySelectorAll('[data-look]').forEach(el => {
      el.onclick = () => {
        prefs.lookMode = Number(el.dataset.look);
        if (prefs.lookMode === 1) prefs.theme = 'day';
        else if (prefs.lookMode === 2) prefs.theme = 'night';
        savePrefs(); syncScreens(); renderViewport();
      };
    });
    vp.querySelectorAll('[data-accent]').forEach(el => {
      el.onclick = () => { prefs.accent = Number(el.dataset.accent); savePrefs(); syncScreens(); renderViewport(); };
    });
    vp.querySelectorAll('[data-pref]').forEach(el => {
      el.onclick = () => {
        const k = el.dataset.pref;
        prefs[k] = !prefs[k];
        savePrefs(); syncScreens(); renderViewport();
      };
    });
    vp.querySelectorAll('[data-toggle-sc]').forEach(el => {
      el.onclick = () => {
        const id = el.dataset.toggleSc;
        const idx = prefs.shortcuts.indexOf(id);
        if (idx >= 0) {
          if (prefs.shortcuts.length <= 1) return showToast('최소 1개 이상의 바로가기가 필요합니다.');
          prefs.shortcuts.splice(idx, 1);
        } else {
          prefs.shortcuts.push(id);
        }
        savePrefs(); renderViewport();
      };
    });
    vp.querySelectorAll('[data-cpsize]').forEach(el => {
      el.onclick = () => { prefs.carplaySize = el.dataset.cpsize; savePrefs(); renderViewport(); };
    });
    vp.querySelectorAll('[data-dim-kind]').forEach(el => {
      el.onclick = () => { prefs.dimKind = Number(el.dataset.dimKind); prefs.dimMapOn = true; savePrefs(); syncScreens(); renderViewport(); };
    });
    vp.querySelectorAll('[data-dim-fit]').forEach(el => {
      el.onclick = () => { prefs.dimFit = Number(el.dataset.dimFit); savePrefs(); syncScreens(); renderViewport(); };
    });
    vp.querySelectorAll('[data-dim-chip]').forEach(el => {
      el.onclick = () => { prefs.dimChip = Number(el.dataset.dimChip); savePrefs(); renderViewport(); };
    });
    vp.querySelectorAll('[data-city]').forEach(el => {
      el.onclick = () => {
        prefs.cityId = el.dataset.city;
        savePrefs();
        renderViewport();
        fetchLiveWeather();
      };
    });
    vp.querySelectorAll('[data-fuel-type]').forEach(el => {
      el.onclick = () => { prefs.fuelType = el.dataset.fuelType; savePrefs(); renderViewport(); };
    });
    vp.querySelectorAll('[data-route-station]').forEach(el => {
      el.onclick = () => {
        const s = getStations().find(x => String(x.idx) === el.dataset.routeStation);
        if (!s) return;
        routeState = {
          key: 'fuel',
          name: s.name,
          dist: `${Number(s.distKm).toFixed(1)}km`,
          road: `${s.brand} · ${fmtWon(s.price)}`,
          eta: `${Math.max(3, Math.round(s.distKm * 3))}분 · ${Number(s.distKm).toFixed(1)}km`,
          limit: 60, speed: 48, arrow: '↱',
        };
        syncScreens();
        showToast(`${s.name} 경로를 계기판에 반영했습니다.`);
      };
    });
    vp.querySelectorAll('[data-wsite]').forEach(el => {
      el.onclick = () => { webSite = el.dataset.wsite; webQuery = ''; renderViewport(); };
    });
    const wf = document.getElementById('lvWebForm');
    if (wf) wf.onsubmit = (e) => {
      e.preventDefault();
      webQuery = (document.getElementById('lvWebInput').value || '').trim();
      renderViewport();
    };
    vp.querySelectorAll('[data-aa-fps]').forEach(el => {
      el.onclick = () => { androidFps = Number(el.dataset.aaFps); renderViewport(); };
    });
    vp.querySelectorAll('[data-light]').forEach(el => {
      el.onclick = () => { toggleLightRaw(Number(el.dataset.light)); lightMoves++; renderViewport(); };
    });

    // CarPlay internal handlers
    vp.querySelectorAll('[data-cp-view]').forEach(el => {
      el.onclick = () => { cpView = el.dataset.cpView; renderViewport(); };
    });
    vp.querySelectorAll('[data-nav-prov]').forEach(el => {
      el.onclick = () => { prefs.navProvider = el.dataset.navProv; savePrefs(); syncScreens(); renderViewport(); };
    });
    vp.querySelectorAll('[data-mus-prov]').forEach(el => {
      el.onclick = () => { prefs.musicProvider = el.dataset.musProv; savePrefs(); renderViewport(); };
    });
    vp.querySelectorAll('[data-dest]').forEach(el => {
      el.onclick = () => {
        const d = el.dataset.dest;
        if (d === 'fuel') {
          const s = getStations()[0];
          if (s) routeState = { key: 'fuel', name: s.name, dist: `${s.distKm.toFixed(1)}km`, road: s.brand, eta: `${Math.max(3, Math.round(s.distKm * 3))}분 · ${s.distKm.toFixed(1)}km`, limit: 60, speed: 48, arrow: '↱' };
        } else if (ROUTES[d]) {
          routeState = { ...ROUTES[d], key: d };
        }
        syncScreens(); renderViewport();
      };
    });
    vp.querySelectorAll('[data-m-act]').forEach(el => {
      el.onclick = () => {
        const a = el.dataset.mAct;
        if (a === 'prev') { trackIdx = (trackIdx - 1 + TRACKS.length) % TRACKS.length; mediaSec = 0; }
        else if (a === 'next') { trackIdx = (trackIdx + 1) % TRACKS.length; mediaSec = 0; }
        else playing = !playing;
        renderViewport();
      };
    });
    vp.querySelectorAll('[data-track-idx]').forEach(el => {
      el.onclick = () => { trackIdx = Number(el.dataset.trackIdx); mediaSec = 0; playing = true; renderViewport(); };
    });
    vp.querySelectorAll('[data-cp-app]').forEach(el => {
      el.onclick = () => {
        const [kind, val] = el.dataset.cpApp.split(':');
        if (kind === 'nav') { prefs.navProvider = val; savePrefs(); cpView = 'cp-nav'; }
        else if (kind === 'mus') { prefs.musicProvider = val; savePrefs(); cpView = 'cp-music'; }
        else if (kind === 'view') { cpView = val; }
        else if (kind === 'go') { vState = 'home'; page = val; }
        else if (kind === 'toast') { showToast(val); return; }
        syncScreens(); renderViewport();
      };
    });
  }

  // --- Live Weather Fetch (Open-Meteo, no API key) ---
  function wmoText(code) {
    if (code === 0) return '맑음';
    if (code <= 3) return '구름 조금';
    if (code <= 48) return '안개';
    if (code <= 67) return '비';
    if (code <= 77) return '눈';
    return '흐림';
  }
  async function fetchLiveWeather() {
    if (offlineMode) return;
    const c = getCity();
    try {
      const [wRes, aRes] = await Promise.all([
        fetch(`https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lon}&current=temperature_2m,weather_code&timezone=Asia%2FSeoul`),
        fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${c.lat}&longitude=${c.lon}&current=pm2_5`),
      ]);
      if (wRes.ok) {
        const w = await wRes.json();
        if (w.current && typeof w.current.temperature_2m === 'number') {
          c.temp = w.current.temperature_2m;
          c.sky = wmoText(w.current.weather_code || 0);
        }
      }
      if (aRes.ok) {
        const a = await aRes.json();
        if (a.current && typeof a.current.pm2_5 === 'number') {
          c.pm25 = a.current.pm2_5;
          c.pmText = c.pm25 <= 15 ? '좋음' : c.pm25 <= 35 ? '보통' : c.pm25 <= 75 ? '나쁨' : '매우 나쁨';
        }
      }
      if (vState === 'home' && (page === 'home' || page === 'weather' || page === 'web')) renderViewport();
    } catch {}
  }

  // --- Public API for Local Console Integration ---
  window.SensusCockpit = {
    setState(patch = {}) {
      if (patch.vState) vState = patch.vState;
      if (patch.page) page = patch.page;
      if (patch.phoneMode && ['iphone', 'android', 'none'].includes(patch.phoneMode)) phoneMode = patch.phoneMode;
      if (typeof patch.offlineMode === 'boolean') offlineMode = patch.offlineMode;
      syncScreens();
      renderViewport();
    },
    getState() { return { vState, page, setupTab, cpView, phoneMode, offlineMode, prefs: { ...prefs } }; },
    updateExternalData(data = {}) {
      if (data.weather && typeof data.weather.temp === 'number') {
        const seoul = CITIES[0];
        seoul.temp = data.weather.temp;
        if (data.weather.text) seoul.sky = data.weather.text;
        if (typeof data.weather.pm25 === 'number') seoul.pm25 = data.weather.pm25;
        if (data.weather.pm25Text) seoul.pmText = data.weather.pm25Text;
      }
      if (data.fuel && Array.isArray(data.fuel.stations) && data.fuel.stations.length) {
        externalStations = data.fuel.stations.map((s, i) => ({
          idx: typeof s.idx === 'number' ? s.idx : i,
          name: s.name || `주유소 ${i + 1}`,
          brand: s.brand || '주유소',
          base: typeof s.price === 'number' ? s.price : 1650,
          distKm: typeof s.distKm === 'number' ? s.distKm : 1.5,
        }));
      }
      if (typeof data.rangeKm === 'number') externalRangeKm = data.rangeKm;
      if (typeof data.avgKmL === 'number') externalAvgKmL = data.avgKmL;
      syncScreens();
      if (vState === 'home' && (page === 'home' || page === 'weather' || page === 'fuel' || page === 'car')) renderViewport();
    },
  };

  function init() {
    document.querySelectorAll('.seg-btn[data-vstate]').forEach(b => b.addEventListener('click', () => {
      const next = b.dataset.vstate;
      if (next === 'carplay' && phoneMode === 'none') {
        vState = 'home';
        page = 'waiting';
      } else {
        vState = next;
        if (next === 'home') page = 'home';
        if (next === 'carplay' && phoneMode === 'iphone') cpView = 'cp-dash';
      }
      syncScreens();
      renderViewport();
    }));

    const btnTheme = document.getElementById('btnSimTheme');
    if (btnTheme) btnTheme.addEventListener('click', () => {
      prefs.theme = prefs.theme === 'day' ? 'night' : 'day';
      prefs.lookMode = prefs.theme === 'day' ? 1 : 2;
      savePrefs(); syncScreens(); renderViewport();
    });

    const btnPhone = document.getElementById('btnSimPhone');
    if (btnPhone) btnPhone.addEventListener('click', () => {
      if (phoneMode === 'iphone') {
        phoneMode = 'android';
        androidOn = true;
        showToast('Android 연결됨 — 메인 카드가 Android Auto로 전환됩니다.');
      } else if (phoneMode === 'android') {
        phoneMode = 'none';
        androidOn = false;
        if (vState === 'carplay') { vState = 'home'; page = 'waiting'; }
        showToast('스마트폰 연결 해제됨');
      } else {
        phoneMode = 'iphone';
        showToast('iPhone 연결됨 — 메인 카드가 CarPlay로 전환됩니다.');
      }
      syncScreens(); renderViewport();
    });

    // Physical Volvo Sensus home button simulation
    const btnHome = document.getElementById('btnSensusHome');
    if (btnHome) btnHome.addEventListener('click', () => {
      if (vState === 'carplay' || (vState === 'home' && page !== 'home')) {
        vState = 'home'; page = 'home';
      } else if (vState === 'home') {
        vState = 'tile';
      } else {
        vState = 'home'; page = 'home';
      }
      syncScreens(); renderViewport();
    });

    const tick = () => {
      const t = kstTime();
      const sc = document.getElementById('simClock');
      if (sc) sc.textContent = t;
      document.querySelectorAll('.js-lv-clock').forEach(el => { el.textContent = t; });
      if (playing) {
        const tr = TRACKS[trackIdx];
        mediaSec = (mediaSec + 1) % tr.dur;
        document.querySelectorAll('.js-cp-fill').forEach(el => { el.style.width = `${(mediaSec / tr.dur) * 100}%`; });
        document.querySelectorAll('.js-cp-cur').forEach(el => { el.textContent = fmtTime(mediaSec); });
        if (vState === 'carplay' && cpView === 'cp-music') {
          const li = Math.min(tr.lyrics.length - 1, Math.floor((mediaSec / tr.dur) * tr.lyrics.length));
          document.querySelectorAll('.cp-lyrics .lyric-line').forEach((line, i) => line.classList.toggle('active', i === li));
        }
      }
    };
    syncScreens();
    renderViewport();
    tick();
    setInterval(tick, 1000);
    fetchLiveWeather();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
