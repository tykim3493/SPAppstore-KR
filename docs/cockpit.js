'use strict';

(() => {
  // --- Window Manager State ---
  let windowMode = 'home';
  let fullApp = 'melon';
  let splitTopApp = 'tmap';
  let splitBottomApp = 'melon';
  let splitRatio = '6:4';
  let offlineMode = false;

  // --- App Sub-States ---
  let webSite = 'naver';
  let mediaSource = 'netflix';
  let mediaPlaying = true;
  let mediaSec = 42;
  let toastTimer = null;

  // --- Built-in Sample Weather & Stations (Updated live via Open-Meteo when online) ---
  let simState = {
    weather: { valid: true, city: '서울 시청', temp: 2.9, text: '맑음', pm25: 18, pm25Text: '보통', washScore: 84 },
    fuel: {
      stations: [
        { idx: 0, name: '성수 에스오일 주유소', brand: 'S-OIL · 1,648원', distKm: 1.2 },
        { idx: 1, name: '뚝섬 현대오일뱅크', brand: 'HD현대 · 1,655원', distKm: 1.8 },
        { idx: 2, name: '건대입구 GS칼텍스', brand: 'GS칼텍스 · 1,669원', distKm: 2.4 },
        { idx: 3, name: '서울숲 SK에너지', brand: 'SK · 1,678원', distKm: 2.9 },
        { idx: 4, name: '자양동 알뜰주유소', brand: '알뜰 · 1,639원', distKm: 3.4 },
      ],
    },
  };

  const INSTALLED_DEFAULT = new Set(['0x000000EC', '0x000000B9', '0x000000DA']);
  function loadInstalled() {
    try {
      const raw = JSON.parse(localStorage.getItem('sp_installed_v1') || 'null');
      return Array.isArray(raw) ? new Set(raw) : new Set(INSTALLED_DEFAULT);
    } catch {
      return new Set(INSTALLED_DEFAULT);
    }
  }
  const installedIds = loadInstalled();
  function saveInstalled() {
    try { localStorage.setItem('sp_installed_v1', JSON.stringify([...installedIds])); } catch {}
  }

  // --- Unified Minimal Vector SVG Icons ---
  const ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5"/></svg>',
    tmap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>',
    melon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l11-2v12"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>',
    web: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/></svg>',
    media: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.52.85l10.2-6.5a1 1 0 0 0 0-1.7L9.52 4.65A1 1 0 0 0 8 5.5z"/></svg>',
    korea: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2.5 12H5M19 12h2.5M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>',
    cluster: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14l4-4"/><path d="M3.3 17A9 9 0 1 1 20.7 17"/><circle cx="12" cy="14" r="1.6"/></svg>',
    split: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 12h18"/></svg>',
    store: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/></svg>',
    expand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>',
    swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M7 16V4m0 0L3.5 7.5M7 4l3.5 3.5"/><path d="M17 8v12m0 0l3.5-3.5M17 20l-3.5-3.5"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 5.5v13a.8.8 0 0 1-1.26.65l-9.2-6.5a.8.8 0 0 1 0-1.3l9.2-6.5A.8.8 0 0 1 16 5.5z"/><rect x="5" y="5" width="2.2" height="14" rx="1"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a.8.8 0 0 0 1.26.65l9.2-6.5a.8.8 0 0 0 0-1.3l-9.2-6.5A.8.8 0 0 0 8 5.5z"/><rect x="16.8" y="5" width="2.2" height="14" rx="1"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7.5 5v14a.9.9 0 0 0 1.38.76l11-7a.9.9 0 0 0 0-1.52l-11-7A.9.9 0 0 0 7.5 5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4.5" width="4.4" height="15" rx="1.4"/><rect x="13.6" y="4.5" width="4.4" height="15" rx="1.4"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    reload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>',
    turnR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19V9a2 2 0 0 1 2-2h7"/><path d="M14 3l4 4-4 4"/></svg>',
    turnL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 19V9a2 2 0 0 0-2-2H6"/><path d="M10 3L6 7l4 4"/></svg>',
    turnUp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="M7 10l5-5 5 5"/></svg>',
  };

  function turnSvg(arrow) {
    if (arrow === '↰') return ICONS.turnL;
    if (arrow === '↑') return ICONS.turnUp;
    return ICONS.turnR;
  }

  const ROUTES = {
    office: { name: '성수 연무장길', dist: '350m 우회전', road: '테헤란로', eta: '13:18 · 8.6km', limit: 60, speed: 58, arrow: '↱' },
    home: { name: '반포자이', dist: '600m 좌회전', road: '신반포로', eta: '13:25 · 14.8km', limit: 70, speed: 64, arrow: '↰' },
    pangyo: { name: '판교 테크노밸리', dist: '1.2km 직진', road: '경부고속도로', eta: '13:34 · 21.4km', limit: 100, speed: 94, arrow: '↑' },
  };
  let routeState = { ...ROUTES.office, key: 'office' };

  const TRACKS = [
    {
      title: '밤양갱', artist: '비비 (BIBI)', grad: 'linear-gradient(135deg,#00CD3C,#0D9488)', glow: 'rgba(0,205,60,0.34)', short: 'BG', dur: 146,
      lyrics: ['떠나는 길에 네가 내게 말했지', '너는 바라는 게 너무나 많아', '달디달고 달디달고 달디단 밤양갱', '내가 먹고 싶었던 건 달디단 밤양갱'],
    },
    {
      title: 'APT.', artist: '로제 & Bruno Mars', grad: 'linear-gradient(135deg,#F43F5E,#FB7185)', glow: 'rgba(244,63,94,0.34)', short: 'AP', dur: 170,
      lyrics: ['채영이가 좋아하는 랜덤 게임', '아파트 아파트, 아파트 아파트', "Kiss your face, I'll see you tonight", "Don't you want me like I want you, baby"],
    },
    {
      title: 'Welcome to the Show', artist: 'DAY6', grad: 'linear-gradient(135deg,#3182F6,#6366F1)', glow: 'rgba(49,130,246,0.34)', short: 'D6', dur: 217,
      lyrics: ['이젠 혼자가 아닐 무대', '너무나 감격스러워 끝없는 가능성 중에', 'Welcome to the show', '함께할 이 순간을 기억해 줘'],
    },
    {
      title: '첫 만남은 계획대로 되지 않아', artist: 'TWS', grad: 'linear-gradient(135deg,#06B6D4,#3B82F6)', glow: 'rgba(6,182,212,0.34)', short: 'TW', dur: 152,
      lyrics: ['거울 속에 표정 봐 봐 느낌 So good', '기다려온 D-day, 연습했던 말들', '첫 만남은 너무 어려워 계획대로 되는 게 없어서', '반가운 맘에 인사해 안녕'],
    },
  ];
  let trackIdx = 0, melonPlaying = true, melonSec = 58, melonList = 'TOP 100';
  let dimMode = 'map+turn', hudEnabled = true;

  // --- Customizable Preferences (localStorage) ---
  const NAV_PROVIDERS = {
    tmap:  { label: '티맵',       short: '티맵',   color: 'linear-gradient(145deg,#3B82F6,#1D4ED8)', iconColor: '#FFFFFF', routeStroke: ['#2563EB','#3B82F6','#7DD3FC'], accent: '#3B82F6', textOnBtn: '#FFFFFF' },
    kakao: { label: '카카오내비', short: '카카오', color: 'linear-gradient(145deg,#FACC15,#EAB308)', iconColor: '#1E293B', routeStroke: ['#D97706','#FACC15','#FEF08A'], accent: '#FACC15', textOnBtn: '#1E293B' },
    naver: { label: '네이버지도', short: '네이버', color: 'linear-gradient(145deg,#03C75A,#059669)', iconColor: '#FFFFFF', routeStroke: ['#047857','#03C75A','#6EE7B7'], accent: '#03C75A', textOnBtn: '#FFFFFF' },
  };
  const MUSIC_PROVIDERS = {
    melon:   { label: '멜론',       short: '멜론',     color: 'linear-gradient(145deg,#00D845,#059669)', accent: '#00CD3C', textOnBtn: '#052010' },
    ytmusic: { label: '유튜브뮤직', short: 'YT뮤직',   color: 'linear-gradient(145deg,#FF0033,#BE123C)', accent: '#FF2E55', textOnBtn: '#FFFFFF' },
    spotify: { label: '스포티파이', short: '스포티파이', color: 'linear-gradient(145deg,#1ED760,#15803D)', accent: '#1ED760', textOnBtn: '#052010' },
    apple:   { label: '애플뮤직',   short: '애플뮤직', color: 'linear-gradient(145deg,#FB7185,#E11D48)', accent: '#FA2D48', textOnBtn: '#FFFFFF' },
  };
  const DOCK_CANDIDATES = ['tmap', 'melon', 'web', 'media', 'korea', 'cluster', 'store'];

  function loadPrefs() {
    try {
      const raw = JSON.parse(localStorage.getItem('sp_prefs_v1') || '{}');
      const nav = NAV_PROVIDERS[raw.navProvider] ? raw.navProvider : 'tmap';
      const mus = MUSIC_PROVIDERS[raw.musicProvider] ? raw.musicProvider : 'melon';
      let dock = Array.isArray(raw.dockApps) ? raw.dockApps.filter(x => x === 'home' || DOCK_CANDIDATES.includes(x)) : ['home','tmap','melon','web','media','korea'];
      dock = ['home', ...dock.filter(x => x !== 'home')].slice(0, 6);
      if (dock.length < 3) dock = ['home','tmap','melon'];
      return { navProvider: nav, musicProvider: mus, dockApps: dock };
    } catch {
      return { navProvider: 'tmap', musicProvider: 'melon', dockApps: ['home','tmap','melon','web','media','korea'] };
    }
  }
  const prefs = loadPrefs();
  function savePrefs() { try { localStorage.setItem('sp_prefs_v1', JSON.stringify(prefs)); } catch {} }
  function getNavMeta() { return NAV_PROVIDERS[prefs.navProvider] || NAV_PROVIDERS.tmap; }
  function getMusicMeta() { return MUSIC_PROVIDERS[prefs.musicProvider] || MUSIC_PROVIDERS.melon; }

  const APP_META = {
    tmap: { label: '내비', color: 'linear-gradient(145deg,#3B82F6,#1D4ED8)', icon: 'tmap' },
    melon: { label: '뮤직', color: 'linear-gradient(145deg,#00D845,#059669)', icon: 'melon' },
    web: { label: '인터넷', color: 'linear-gradient(145deg,#22D3EE,#0284C7)', icon: 'web' },
    media: { label: '미디어', color: 'linear-gradient(145deg,#FB7185,#BE123C)', icon: 'media' },
    korea: { label: '날씨·주유', color: 'linear-gradient(145deg,#FBBF24,#D97706)', icon: 'korea' },
    cluster: { label: '맞춤 설정', color: 'linear-gradient(145deg,#A78BFA,#6D28D9)', icon: 'cluster' },
    split: { label: '분할 화면', color: 'linear-gradient(145deg,#64748B,#334155)', icon: 'split' },
    store: { label: '스토어', color: 'linear-gradient(145deg,#34D399,#0F766E)', icon: 'store' },
  };
  const SPLIT_CHOICES = ['tmap', 'melon', 'web', 'media', 'korea', 'cluster'];

  function getAppLabel(id) {
    if (id === 'tmap') return getNavMeta().label;
    if (id === 'melon') return getMusicMeta().label;
    return (APP_META[id] && APP_META[id].label) || id;
  }
  function getAppShortLabel(id) {
    if (id === 'home') return '홈';
    if (id === 'tmap') return getNavMeta().short;
    if (id === 'melon') return getMusicMeta().short;
    if (id === 'korea') return '날씨';
    if (id === 'cluster') return '설정';
    return (APP_META[id] && APP_META[id].label) || id;
  }
  function getAppColor(id) {
    if (id === 'tmap') return getNavMeta().color;
    if (id === 'melon') return getMusicMeta().color;
    return (APP_META[id] && APP_META[id].color) || '#3182F6';
  }

  const WEB_SITES = {
    naver: {
      name: '네이버', domain: 'm.naver.com',
      html: (w) => `
        <div class="wb-brand naver">NAVER</div>
        <div class="wb-search">${ICONS.search}<span>검색</span></div>
        <div class="wb-cards">
          <div class="wb-card"><strong>날씨</strong><span>${w.valid ? `${esc(w.city)} ${Number(w.temp).toFixed(1)}° · ${esc(w.text)}` : '서울 맑음'}</span></div>
          <div class="wb-card"><strong>교통</strong><span>테헤란로 원활 · 올림픽대로 서행</span></div>
          <div class="wb-card"><strong>뉴스</strong><span>볼보 Sensus 9인치 디스플레이 업데이트 안내</span></div>
        </div>`,
    },
    google: {
      name: '구글', domain: 'google.com',
      html: () => `
        <div class="wb-brand google"><span>G</span><span>o</span><span>o</span><span>g</span><span>l</span><span>e</span></div>
        <div class="wb-search">${ICONS.search}<span>Google 검색</span></div>
        <div class="wb-cards">
          <div class="wb-card"><strong>최근 검색</strong><span>성수동 카페 주차</span></div>
          <div class="wb-card"><strong>즐겨찾기</strong><span>GitHub · SPAppstore-KR</span></div>
        </div>`,
    },
    volvocrew: {
      name: '커뮤니티', domain: 'cafe.naver.com/volvocrew',
      html: () => `
        <div class="wb-brand volvo">VOLVO COMMUNITY</div>
        <div class="wb-cards">
          <div class="wb-card"><strong>Sensus Play 설치 안내</strong><span>조회 1,284 · 댓글 48</span></div>
          <div class="wb-card"><strong>XC90 전체화면 CarPlay</strong><span>계기판 지도 연동 안내</span></div>
          <div class="wb-card"><strong>드라이브 코스</strong><span>팔당 · 양평 추천 경로</span></div>
        </div>`,
    },
    wiki: {
      name: '위키백과', domain: 'ko.wikipedia.org',
      html: () => `
        <div class="wb-brand wiki">위키백과</div>
        <div class="wb-cards">
          <div class="wb-card"><strong>볼보 XC90</strong><span>2세대 SPA 플래그십 SUV</span></div>
          <div class="wb-card"><strong>Sensus</strong><span>9인치 세로형 터치 디스플레이</span></div>
        </div>`,
    },
  };

  const MEDIA_SOURCES = {
    netflix: { label: '넷플릭스', title: '흑백요리사', sub: '시즌 1 · 1화', dur: 3720, grad: 'linear-gradient(145deg,#18181b 0%,#7f1d1d 58%,#dc2626 100%)' },
    tving:   { label: '티빙', title: '환승연애 · KBO', sub: 'TVING LIVE', dur: 4200, grad: 'linear-gradient(145deg,#171717 0%,#991b1b 55%,#ef4444 100%)' },
    youtube: { label: '유튜브', title: '서울 드라이브 4K', sub: 'YouTube · 60fps', dur: 1840, grad: 'linear-gradient(145deg,#1e1b4b 0%,#9f1239 62%,#e11d48 100%)' },
    cinema:  { label: '시네마', title: '인터스텔라', sub: '4K HDR', dur: 10140, grad: 'linear-gradient(145deg,#0f172a 0%,#1d4ed8 55%,#06b6d4 100%)' },
  };

  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fmtTime(sec) {
    return `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
  }
  function showToast(msg) {
    const el = document.getElementById('cockpitToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function renderQuickDockIcons() {
    const dockEl = document.getElementById('sensusQuickDock');
    if (!dockEl) return;
    dockEl.style.gridTemplateColumns = `repeat(${prefs.dockApps.length}, minmax(0, 1fr))`;
    dockEl.innerHTML = prefs.dockApps.map(q => `
      <button class="qdock-btn" data-qapp="${q}" aria-label="${esc(getAppShortLabel(q))}">
        <span class="qd-ico">${ICONS[q] || ICONS.store}</span>
        <span class="qd-lbl">${esc(getAppShortLabel(q))}</span>
      </button>`).join('');
    dockEl.querySelectorAll('.qdock-btn[data-qapp]').forEach(b => {
      b.addEventListener('click', () => {
        if (b.dataset.qapp === 'home') openHome();
        else openFull(b.dataset.qapp);
      });
    });
  }

  function syncCockpitScreens() {
    const tr = TRACKS[trackIdx];
    const hud = document.getElementById('hudFrame');
    if (!hud) return;
    hud.classList.toggle('off', !hudEnabled);
    document.getElementById('hudLimit').textContent = routeState.limit;
    document.getElementById('hudSpeed').textContent = routeState.speed;
    document.getElementById('hudArrow').innerHTML = turnSvg(routeState.arrow);
    document.getElementById('hudDist').textContent = routeState.dist.split(' ')[0];
    document.getElementById('hudRoad').textContent = routeState.name;

    // Authentic OEM speed gauge & tachometer (RPM + Gear D)
    const speedNum = Number(routeState.speed) || 58;
    const rpmVal = (1.1 + speedNum * 0.013).toFixed(1);
    document.getElementById('dimSpeed').textContent = speedNum;
    const speedArc = document.querySelector('.gauge-fill.blue');
    if (speedArc) speedArc.style.strokeDashoffset = String(Math.max(40, Math.round(264 - (speedNum / 220) * 264)));
    const rpmEl = document.getElementById('dimRpm');
    if (rpmEl) rpmEl.textContent = rpmVal;
    const rpmArc = document.getElementById('dimRpmArc');
    if (rpmArc) rpmArc.style.strokeDashoffset = String(Math.max(44, Math.round(264 - (Number(rpmVal) / 7) * 264)));

    // Center 640x480 DIM area: Map+Turn / Map / Media (NowPlaying) / Off
    const dimMap = document.getElementById('dimMapArea');
    const dimOff = document.getElementById('dimOffMsg');
    const dimTurn = document.getElementById('dimTurnPill');
    const dimEta = document.getElementById('dimEta');
    const dimMedia = document.getElementById('dimMediaCard');
    const dimSvg = dimMap.querySelector('svg');
    if (dimMode === 'off') {
      dimSvg.style.opacity = '0.08'; dimTurn.style.display = 'none'; dimEta.style.display = 'none';
      if (dimMedia) dimMedia.style.display = 'none';
      dimOff.style.display = 'flex';
    } else if (dimMode === 'media') {
      dimSvg.style.opacity = '0'; dimTurn.style.display = 'none'; dimEta.style.display = 'none'; dimOff.style.display = 'none';
      if (dimMedia) {
        dimMedia.style.display = 'flex';
        const art = document.getElementById('dimMcArt');
        if (art) { art.style.background = tr.grad; art.textContent = tr.short; }
        document.getElementById('dimMcTitle').textContent = tr.title;
        document.getElementById('dimMcArtist').textContent = tr.artist;
      }
    } else if (dimMode === 'map') {
      dimSvg.style.opacity = '1'; dimTurn.style.display = 'none'; dimEta.style.display = 'none';
      if (dimMedia) dimMedia.style.display = 'none';
      dimOff.style.display = 'none';
    } else {
      dimSvg.style.opacity = '1'; dimTurn.style.display = 'inline-flex'; dimEta.style.display = 'block';
      if (dimMedia) dimMedia.style.display = 'none';
      dimOff.style.display = 'none';
    }

    document.getElementById('dimTurnArrow').textContent = routeState.arrow;
    document.getElementById('dimTurnDist').textContent = routeState.dist.split(' ')[0];
    document.getElementById('dimTurnRoad').textContent = routeState.name;
    document.getElementById('dimEta').textContent = routeState.eta;

    const nav = getNavMeta();
    const dimRouteStops = document.querySelectorAll('#dimRouteGrad stop');
    if (dimRouteStops.length === 2) {
      dimRouteStops[0].setAttribute('stop-color', nav.routeStroke[0]);
      dimRouteStops[1].setAttribute('stop-color', nav.routeStroke[2]);
    }

    document.querySelectorAll('.seg-btn[data-wmode]').forEach(b => b.classList.toggle('active', b.dataset.wmode === windowMode));
    document.querySelectorAll('.qdock-btn[data-qapp]').forEach(b => {
      const q = b.dataset.qapp;
      const active = (windowMode === 'home' && q === 'home') || (windowMode === 'full' && fullApp === q) || (windowMode === 'split' && (splitTopApp === q || splitBottomApp === q));
      b.classList.toggle('active', active);
    });
  }

  function setRouteByStation(station) {
    routeState = {
      key: 'nearestFuel',
      name: station.name,
      dist: `${Number(station.distKm).toFixed(1)}km`,
      road: station.brand,
      eta: `${Math.max(3, Math.round(station.distKm * 3))}분 · ${Number(station.distKm).toFixed(1)}km`,
      limit: 60,
      speed: 48,
      arrow: '↱',
    };
    syncCockpitScreens();
    renderSensusViewport();
    showToast(`${station.name} 경로 안내를 시작합니다.`);
  }

  function openHome() { windowMode = 'home'; syncCockpitScreens(); renderSensusViewport(); }
  function openFull(appId) { fullApp = APP_META[appId] && appId !== 'split' ? appId : 'melon'; windowMode = 'full'; syncCockpitScreens(); renderSensusViewport(); }
  function openSplit(topApp, bottomApp) {
    if (topApp) splitTopApp = topApp;
    if (bottomApp) splitBottomApp = bottomApp;
    if (splitTopApp === splitBottomApp) splitBottomApp = splitTopApp === 'melon' ? 'tmap' : 'melon';
    windowMode = 'split';
    syncCockpitScreens();
    renderSensusViewport();
  }

  function renderMapSvg() {
    const nav = getNavMeta();
    const [c1, c2, c3] = nav.routeStroke;
    return `<svg class="tmap-svg" viewBox="0 0 420 340" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="tmapBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#091122"/><stop offset="100%" stop-color="#0E1A32"/></linearGradient>
        <linearGradient id="tmapRoadGlow" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="${c1}"/><stop offset="55%" stop-color="${c2}"/><stop offset="100%" stop-color="${c3}"/></linearGradient>
      </defs>
      <rect width="420" height="340" fill="url(#tmapBg)"/>
      <path d="M-20 112 Q120 78 240 120 T440 100 L440 144 Q320 164 230 150 T-20 148 Z" fill="#12274A" opacity="0.88"/>
      <rect x="24" y="182" width="90" height="58" rx="14" fill="#0F2928" opacity="0.5"/>
      <rect x="298" y="198" width="96" height="68" rx="16" fill="#0F2928" opacity="0.46"/>
      <g stroke="#1C2E4C" stroke-width="4" stroke-linecap="round"><path d="M0 210 L420 202"/><path d="M0 278 L420 272"/><path d="M98 0 L84 340"/><path d="M210 0 L218 340"/><path d="M332 0 L316 340"/></g>
      <g stroke="#294066" stroke-width="7" stroke-linecap="round"><path d="M0 168 L420 158"/><path d="M180 0 L196 340"/></g>
      <path d="M192 342 L192 206 Q192 162 238 160 L358 156 Q378 154 374 128 L352 44" fill="none" stroke="url(#tmapRoadGlow)" stroke-width="9" stroke-linecap="round" opacity="0.95"/>
      <path d="M192 342 L192 206 Q192 162 238 160 L358 156 Q378 154 374 128 L352 44" fill="none" stroke="#E0F2FE" stroke-width="2" stroke-dasharray="6 10" stroke-linecap="round"/>
      <circle cx="352" cy="44" r="9.5" fill="#F43F5E" stroke="#FFFFFF" stroke-width="2.5"/>
      <g transform="translate(192,208)"><circle r="17" fill="rgba(59,130,246,0.22)"/><circle r="10" fill="${c2}" stroke="#FFFFFF" stroke-width="2.5"/><polygon points="0,-6 4.5,4.5 0,2 -4.5,4.5" fill="${nav.iconColor}"/></g>
    </svg>`;
  }

  function renderWindowHead(appId, isFull) {
    const rightBtns = isFull
      ? `<button class="win-btn" data-act-split="${appId}">${ICONS.split}<span>분할</span></button><button class="win-btn" data-act-home="1">${ICONS.home}<span>홈</span></button>`
      : `<button class="win-btn icon-only" data-expand-app="${appId}" aria-label="전체화면">${ICONS.expand}</button>`;
    return `<div class="win-bar"><strong>${esc(getAppLabel(appId))}</strong><div class="win-actions">${rightBtns}</div></div>`;
  }

  function renderTmapBody(isFull) {
    const nav = getNavMeta();
    const provBar = isFull ? `<div class="prov-bar">${Object.entries(NAV_PROVIDERS).map(([k, v]) =>
      `<button class="prov-pill ${prefs.navProvider === k ? 'on' : ''}" style="--pcol:${v.accent};--ptxt:${v.textOnBtn}" data-nav-prov="${k}">${esc(v.label)}</button>`
    ).join('')}</div>` : '';
    return `${provBar}<div class="tmap-wrap ${isFull ? 'full' : 'compact'}">${renderMapSvg()}
      <div class="tmap-turn-card"><div class="turn-icon" style="background:${nav.color};color:${nav.iconColor}">${turnSvg(routeState.arrow)}</div><div class="turn-text"><div class="turn-dist">${esc(routeState.dist)}</div><div class="turn-road">${esc(routeState.road)}</div></div>
      <div class="tmap-spd-inline"><span class="spd-lim sm">${routeState.limit}</span><strong class="tabular-nums">${routeState.speed}</strong></div></div>
      <div class="tmap-chips">
        <button class="tmap-chip ${routeState.key === 'office' ? 'active' : ''}" data-dest="office">회사</button>
        <button class="tmap-chip ${routeState.key === 'home' ? 'active' : ''}" data-dest="home">자택</button>
        <button class="tmap-chip ${routeState.key === 'pangyo' ? 'active' : ''}" data-dest="pangyo">판교</button>
        <button class="tmap-chip ${routeState.key === 'nearestFuel' ? 'active' : ''}" data-dest="nearestFuel">주유소</button>
      </div>
      <div class="tmap-eta-bar"><strong>${esc(routeState.name)}</strong><span>${esc(routeState.eta)}</span></div></div>`;
  }

  function renderMelonBody(isFull) {
    const tr = TRACKS[trackIdx];
    const mus = getMusicMeta();
    const pct = Math.min(100, (melonSec / tr.dur) * 100);
    const lyricIdx = Math.min(tr.lyrics.length - 1, Math.floor((melonSec / tr.dur) * tr.lyrics.length));
    const provStyle = `--mglow:${tr.glow};--maccent:${mus.accent};--mtxt:${mus.textOnBtn};`;
    if (!isFull) {
      return `<div class="melon-compact" style="${provStyle}">
        <div class="melon-top"><div class="melon-cover" style="background:${tr.grad};">${esc(tr.short)}</div>
          <div class="melon-info"><div class="melon-title">${esc(tr.title)}</div><div class="melon-artist">${esc(tr.artist)}</div></div>
          <div class="melon-ctrl"><button class="m-btn" data-m-act="prev" aria-label="이전 곡">${ICONS.prev}</button><button class="m-btn play" data-m-act="play" aria-label="재생">${melonPlaying ? ICONS.pause : ICONS.play}</button><button class="m-btn" data-m-act="next" aria-label="다음 곡">${ICONS.next}</button></div>
        </div>
        <div class="melon-prog"><span class="js-mcur">${fmtTime(melonSec)}</span><div class="prog-bar"><div class="prog-fill js-mfill" style="width:${pct}%;"></div></div><span>${fmtTime(tr.dur)}</span></div>
        <div class="deck-chips">${['TOP 100', '드라이브', '보관함'].map(p => `<button class="d-chip ${melonList === p ? 'active' : ''}" data-pl="${p}">${p}</button>`).join('')}</div>
      </div>`;
    }
    const provBar = `<div class="prov-bar">${Object.entries(MUSIC_PROVIDERS).map(([k, v]) =>
      `<button class="prov-pill ${prefs.musicProvider === k ? 'on' : ''}" style="--pcol:${v.accent};--ptxt:${v.textOnBtn}" data-mus-prov="${k}">${esc(v.short)}</button>`
    ).join('')}</div>`;
    return `${provBar}<div class="melon-full" style="${provStyle}">
      <div class="mf-hero"><div class="mf-cover" style="background:${tr.grad};">${esc(tr.short)}</div><div class="mf-meta"><div class="mf-title">${esc(tr.title)}</div><div class="mf-artist">${esc(tr.artist)}</div></div></div>
      <div class="lyrics-box">${tr.lyrics.map((l, i) => `<div class="lyric-line ${i === lyricIdx ? 'active' : ''}">${esc(l)}</div>`).join('')}</div>
      <div class="melon-prog"><span class="js-mcur">${fmtTime(melonSec)}</span><div class="prog-bar"><div class="prog-fill js-mfill" style="width:${pct}%;"></div></div><span>${fmtTime(tr.dur)}</span></div>
      <div class="mf-controls"><button class="m-btn lg" data-m-act="prev" aria-label="이전 곡">${ICONS.prev}</button><button class="m-btn play lg" data-m-act="play" aria-label="재생">${melonPlaying ? ICONS.pause : ICONS.play}</button><button class="m-btn lg" data-m-act="next" aria-label="다음 곡">${ICONS.next}</button></div>
      <div class="deck-chips">${['TOP 100', '드라이브', '보관함'].map(p => `<button class="d-chip ${melonList === p ? 'active' : ''}" data-pl="${p}">${p}</button>`).join('')}</div>
      <div class="mf-playlist">${TRACKS.map((t, i) => `<button class="mf-track ${i === trackIdx ? 'active' : ''}" data-track-idx="${i}"><span class="mf-tdot" style="background:${t.grad};"></span><span class="mf-tname"><strong>${esc(t.title)}</strong><small>${esc(t.artist)}</small></span><span class="mf-tdur tabular-nums">${fmtTime(t.dur)}</span></button>`).join('')}</div>
    </div>`;
  }

  function renderWebBody() {
    const site = WEB_SITES[webSite] || WEB_SITES.naver;
    return `<div class="web-surface">
      <div class="web-url-bar"><span class="web-ico">${ICONS.lock}</span><span class="web-url">${esc(site.domain)}</span><span class="web-ico">${ICONS.reload}</span></div>
      <div class="web-tabs">${Object.entries(WEB_SITES).map(([k, v]) => `<button class="web-tab ${webSite === k ? 'active' : ''}" data-wsite="${k}">${esc(v.name)}</button>`).join('')}</div>
      <div class="web-canvas">${site.html(simState.weather)}</div>
    </div>`;
  }

  function renderMediaBody(isFull) {
    const src = MEDIA_SOURCES[mediaSource] || MEDIA_SOURCES.netflix;
    const pct = Math.min(100, (mediaSec / src.dur) * 100);
    return `<div class="media-surface">
      <div class="web-tabs">${Object.entries(MEDIA_SOURCES).map(([k, v]) => `<button class="media-tab ${mediaSource === k ? 'active' : ''}" data-msrc="${k}">${esc(v.label)}</button>`).join('')}</div>
      <div class="cinema-stage" style="background:${src.grad};">
        <div class="cinema-center"><button class="cinema-play-btn" id="btnMediaPlay" aria-label="재생">${mediaPlaying ? ICONS.pause : ICONS.play}</button><div class="cinema-title">${esc(src.title)}</div><div class="cinema-sub">${esc(src.sub)}</div></div>
        <div class="cinema-prog"><span class="js-vcur">${fmtTime(mediaSec)}</span><div class="prog-bar"><div class="prog-fill red js-vfill" style="width:${pct}%;"></div></div><span>${fmtTime(src.dur)}</span></div>
      </div>
      ${isFull ? `<div class="media-grid">
        <button class="media-thumb ${mediaSource === 'netflix' ? 'active' : ''}" data-msrc="netflix"><strong>넷플릭스</strong><span>흑백요리사</span></button>
        <button class="media-thumb ${mediaSource === 'tving' ? 'active' : ''}" data-msrc="tving"><strong>티빙</strong><span>환승연애·KBO</span></button>
        <button class="media-thumb ${mediaSource === 'youtube' ? 'active' : ''}" data-msrc="youtube"><strong>유튜브</strong><span>서울 4K</span></button>
      </div>` : ''}
    </div>`;
  }

  function renderKoreaBody(isFull) {
    const w = simState.weather;
    const stations = simState.fuel.stations.slice(0, isFull ? 5 : 2);
    const sHtml = stations.map(s => `<div class="fuel-mini-row"><span class="fuel-st-info"><strong>${esc(s.name)}</strong><small>${esc(s.brand)} · ${Number(s.distKm).toFixed(1)}km</small></span><button data-stidx="${s.idx}">안내</button></div>`).join('');
    return `<div class="korea-surface">
      <div class="wf-card"><div><div class="wf-city">${esc(w.city)} · ${esc(w.text)}</div><div class="wf-meta">초미세 ${esc(w.pm25Text)} ${Math.round(w.pm25)} · 세차 지수 ${w.washScore}점</div></div><div class="wf-temp tabular-nums">${Number(w.temp).toFixed(1)}°</div></div>
      <div class="fuel-mini-list">${sHtml}</div>
    </div>`;
  }

  function renderClusterBody() {
    return `<div class="cluster-surface">
      <div class="cust-section">
        <div class="cust-label"><span>기본 내비게이션</span></div>
        <div class="cust-pills">${Object.entries(NAV_PROVIDERS).map(([k, v]) =>
          `<button class="cust-pill ${prefs.navProvider === k ? 'on' : ''}" data-nav-prov="${k}">${esc(v.label)}</button>`
        ).join('')}</div>
      </div>
      <div class="cust-section">
        <div class="cust-label"><span>기본 음악 앱</span></div>
        <div class="cust-pills">${Object.entries(MUSIC_PROVIDERS).map(([k, v]) =>
          `<button class="cust-pill ${prefs.musicProvider === k ? 'on' : ''}" data-mus-prov="${k}">${esc(v.label)}</button>`
        ).join('')}</div>
      </div>
      <div class="cust-section">
        <div class="cust-label"><span>하단 도크 구성</span><span>${prefs.dockApps.length - 1}/5 선택</span></div>
        <div class="cust-pills">${DOCK_CANDIDATES.map(id => {
          const on = prefs.dockApps.includes(id);
          return `<button class="cust-pill ${on ? 'on' : ''}" data-dock-toggle="${id}">${on ? '✓ ' : ''}${esc(getAppShortLabel(id))}</button>`;
        }).join('')}</div>
      </div>
      <div class="toggle-row"><span>계기판 중앙 표시</span><div class="pill-group">${[['map+turn','지도·안내'],['map','지도'],['media','미디어'],['off','끔']].map(([k, l]) => `<button class="mini-pill ${dimMode === k ? 'on' : ''}" data-dim="${k}">${l}</button>`).join('')}</div></div>
      <div class="toggle-row"><span>전면 HUD 표시</span><button class="mini-pill ${hudEnabled ? 'on' : ''}" id="btnHudTog">${hudEnabled ? 'ON' : 'OFF'}</button></div>
    </div>`;
  }

  function renderStoreBody() {
    const apps = Array.isArray(window.__SP_CATALOG_APPS__) ? window.__SP_CATALOG_APPS__ : [];
    const listHtml = apps.map(a => {
      const id = String(a.id || '');
      const on = installedIds.has(id);
      return `<div class="sp-app-row"><div><strong>${esc(a.name)}</strong><span>v${esc(a.version)} · IHU ${esc((a.ihu || ['3.2']).join(', '))}</span></div><button class="sp-store-btn ${on ? 'installed' : ''}" data-store-toggle="${esc(id)}">${on ? '설치됨' : '설치'}</button></div>`;
    }).join('');
    return `<div class="sp-store"><div class="sp-store-list">${listHtml || '<div class="wf-meta">목록을 불러오는 중입니다.</div>'}</div></div>`;
  }

  function renderAppSurface(appId, isFull) {
    let body = '';
    if (appId === 'tmap') body = renderTmapBody(isFull);
    else if (appId === 'melon') body = renderMelonBody(isFull);
    else if (appId === 'web') body = renderWebBody();
    else if (appId === 'media') body = renderMediaBody(isFull);
    else if (appId === 'korea') body = renderKoreaBody(isFull);
    else if (appId === 'cluster') body = renderClusterBody();
    else if (appId === 'store') body = renderStoreBody();
    return `<div class="win-surface ${isFull ? 'is-full' : 'is-pane'}">${renderWindowHead(appId, isFull)}<div class="win-body">${body}</div></div>`;
  }

  function renderHomeLauncher() {
    const w = simState.weather;
    const tr = TRACKS[trackIdx];
    const mus = getMusicMeta();
    const appIds = ['tmap', 'melon', 'web', 'media', 'korea', 'cluster', 'split', 'store'];
    return `<div class="home-launcher">
      <div class="bento-map" data-open-app="tmap" role="button" tabindex="0">
        ${renderMapSvg()}
        <div class="bm-turn"><span class="bm-turn-ico" style="color:${getNavMeta().accent}">${turnSvg(routeState.arrow)}</span><strong>${esc(routeState.dist)}</strong><span>${esc(routeState.road)}</span></div>
        <div class="bm-eta"><strong>${esc(routeState.name)}</strong><span>${esc(routeState.eta)}</span></div>
      </div>
      <div class="bento-row">
        <div class="bento-card bento-music" data-open-app="melon" role="button" tabindex="0" style="--mglow:${tr.glow};--maccent:${mus.accent};--mtxt:${mus.textOnBtn};">
          <div class="bm-m-top"><div class="bm-cover" style="background:${tr.grad};">${esc(tr.short)}</div><div class="bm-m-info"><strong>${esc(tr.title)}</strong><span>${esc(tr.artist)}</span></div></div>
          <div class="bm-m-ctrl"><button class="bm-mini-btn play" data-m-act="play" aria-label="재생">${melonPlaying ? ICONS.pause : ICONS.play}</button><button class="bm-mini-btn" data-m-act="next" aria-label="다음 곡">${ICONS.next}</button></div>
        </div>
        <div class="bento-card bento-weather" data-open-app="korea" role="button" tabindex="0">
          <div class="bw-top"><span class="bw-temp tabular-nums">${Number(w.temp).toFixed(1)}°</span><span class="bw-ico">${ICONS.korea}</span></div>
          <div class="bw-bot"><strong>${esc(w.city)}</strong><span>${esc(w.text)} · 초미세 ${esc(w.pm25Text)}</span></div>
        </div>
      </div>
      <div class="icon-grid-8">${appIds.map(id => {
        const m = APP_META[id];
        const icoCol = id === 'tmap' ? getNavMeta().iconColor : '#FFFFFF';
        return `<button class="icon-tile" data-open-app="${id}"><span class="squircle" style="background:${getAppColor(id)};color:${icoCol}">${ICONS[m.icon]}</span><span class="icon-label">${esc(getAppLabel(id))}</span></button>`;
      }).join('')}</div>
    </div>`;
  }

  function renderSensusViewport() {
    const vp = document.getElementById('spViewport');
    if (!vp) return;
    if (windowMode === 'home') vp.innerHTML = renderHomeLauncher();
    else if (windowMode === 'full') vp.innerHTML = renderAppSurface(fullApp, true);
    else {
      const topFlex = splitRatio === '6:4' ? 1.45 : splitRatio === '4:6' ? 0.78 : 1;
      const optHtml = (sel) => SPLIT_CHOICES.map(id => `<option value="${id}" ${id === sel ? 'selected' : ''}>${esc(getAppLabel(id))}</option>`).join('');
      vp.innerHTML = `<div class="split-shell">
        <div class="split-pane top" style="flex:${topFlex};">${renderAppSurface(splitTopApp, false)}</div>
        <div class="split-bar">
          <select class="split-sel" id="selSplitTop" aria-label="상단 앱">${optHtml(splitTopApp)}</select>
          <button class="split-act-btn icon" id="btnSwapSplit" aria-label="상하 전환">${ICONS.swap}</button>
          <button class="split-act-btn" id="btnRatioSplit" aria-label="화면 비율">${esc(splitRatio)}</button>
          <select class="split-sel" id="selSplitBottom" aria-label="하단 앱">${optHtml(splitBottomApp)}</select>
        </div>
        <div class="split-pane bottom" style="flex:1;">${renderAppSurface(splitBottomApp, false)}</div>
      </div>`;
    }
    bindViewportEvents(vp);
  }

  function bindViewportEvents(vp) {
    vp.querySelectorAll('[data-open-app]').forEach(el => {
      el.onclick = () => { if (el.dataset.openApp === 'split') openSplit(); else openFull(el.dataset.openApp); };
    });
    vp.querySelectorAll('[data-act-home]').forEach(b => b.onclick = () => openHome());
    vp.querySelectorAll('[data-act-split]').forEach(b => b.onclick = () => openSplit(b.dataset.actSplit, b.dataset.actSplit === 'melon' ? 'tmap' : 'melon'));
    vp.querySelectorAll('[data-expand-app]').forEach(b => b.onclick = () => openFull(b.dataset.expandApp));

    const selTop = document.getElementById('selSplitTop'), selBot = document.getElementById('selSplitBottom');
    const btnSwap = document.getElementById('btnSwapSplit'), btnRatio = document.getElementById('btnRatioSplit');
    if (selTop) selTop.onchange = () => { splitTopApp = selTop.value; syncCockpitScreens(); renderSensusViewport(); };
    if (selBot) selBot.onchange = () => { splitBottomApp = selBot.value; syncCockpitScreens(); renderSensusViewport(); };
    if (btnSwap) btnSwap.onclick = () => { const t = splitTopApp; splitTopApp = splitBottomApp; splitBottomApp = t; syncCockpitScreens(); renderSensusViewport(); };
    if (btnRatio) btnRatio.onclick = () => { splitRatio = splitRatio === '6:4' ? '5:5' : splitRatio === '5:5' ? '4:6' : '6:4'; renderSensusViewport(); };

    vp.querySelectorAll('[data-dest]').forEach(b => b.onclick = () => {
      const dest = b.dataset.dest;
      if (dest === 'nearestFuel') {
        const s0 = simState.fuel.stations[0];
        if (s0) return setRouteByStation(s0);
      }
      if (ROUTES[dest]) { routeState = { ...ROUTES[dest], key: dest }; syncCockpitScreens(); renderSensusViewport(); }
    });
    vp.querySelectorAll('[data-m-act]').forEach(b => b.onclick = (e) => {
      e.stopPropagation();
      const act = b.dataset.mAct;
      if (act === 'prev') { trackIdx = (trackIdx - 1 + TRACKS.length) % TRACKS.length; melonSec = 0; }
      else if (act === 'next') { trackIdx = (trackIdx + 1) % TRACKS.length; melonSec = 0; }
      else melonPlaying = !melonPlaying;
      syncCockpitScreens();
      renderSensusViewport();
    });
    vp.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => {
      melonList = b.dataset.pl;
      trackIdx = (trackIdx + 1) % TRACKS.length;
      melonSec = 24;
      syncCockpitScreens();
      renderSensusViewport();
    });
    vp.querySelectorAll('[data-track-idx]').forEach(b => b.onclick = () => {
      trackIdx = Number(b.dataset.trackIdx);
      melonSec = 0;
      melonPlaying = true;
      syncCockpitScreens();
      renderSensusViewport();
    });
    vp.querySelectorAll('[data-wsite]').forEach(b => b.onclick = () => { webSite = b.dataset.wsite; renderSensusViewport(); });
    vp.querySelectorAll('[data-msrc]').forEach(b => b.onclick = () => { mediaSource = b.dataset.msrc; mediaSec = 18; mediaPlaying = true; renderSensusViewport(); });
    const btnMediaPlay = document.getElementById('btnMediaPlay');
    if (btnMediaPlay) btnMediaPlay.onclick = () => { mediaPlaying = !mediaPlaying; renderSensusViewport(); };

    vp.querySelectorAll('[data-stidx]').forEach(btn => btn.onclick = () => {
      const st = simState.fuel.stations.find(x => String(x.idx) === btn.dataset.stidx);
      if (st) setRouteByStation(st);
    });
    vp.querySelectorAll('[data-dim]').forEach(b => b.onclick = () => { dimMode = b.dataset.dim; syncCockpitScreens(); renderSensusViewport(); });
    vp.querySelectorAll('[data-nav-prov]').forEach(b => b.onclick = () => {
      prefs.navProvider = b.dataset.navProv;
      savePrefs();
      renderQuickDockIcons();
      syncCockpitScreens();
      renderSensusViewport();
    });
    vp.querySelectorAll('[data-mus-prov]').forEach(b => b.onclick = () => {
      prefs.musicProvider = b.dataset.musProv;
      savePrefs();
      renderQuickDockIcons();
      syncCockpitScreens();
      renderSensusViewport();
    });
    vp.querySelectorAll('[data-dock-toggle]').forEach(b => b.onclick = () => {
      const id = b.dataset.dockToggle;
      const idx = prefs.dockApps.indexOf(id);
      if (idx >= 0) {
        if (prefs.dockApps.length <= 3) return showToast('하단 도크에는 최소 2개 이상의 앱이 필요합니다.');
        prefs.dockApps.splice(idx, 1);
      } else {
        if (prefs.dockApps.length >= 6) return showToast('하단 도크는 최대 5개 앱(홈 포함 6개)까지 표시됩니다.');
        prefs.dockApps.push(id);
      }
      savePrefs();
      renderQuickDockIcons();
      syncCockpitScreens();
      renderSensusViewport();
    });
    vp.querySelectorAll('[data-store-toggle]').forEach(b => b.onclick = () => {
      const id = b.dataset.storeToggle;
      if (installedIds.has(id)) {
        installedIds.delete(id);
        showToast('시뮬레이션에서 제거되었습니다.');
      } else {
        installedIds.add(id);
        showToast('시뮬레이션에 설치되었습니다.');
      }
      saveInstalled();
      renderSensusViewport();
    });
    const btnHud = document.getElementById('btnHudTog');
    if (btnHud) btnHud.onclick = () => { hudEnabled = !hudEnabled; syncCockpitScreens(); renderSensusViewport(); };
  }

  // --- Live Weather Refresh via Open-Meteo (Browser-side, No API Key) ---
  function wmoText(code) {
    if (code === 0) return '맑음';
    if (code <= 3) return '구름 조금';
    if (code <= 48) return '안개';
    if (code <= 67) return '비';
    if (code <= 77) return '눈';
    if (code <= 82) return '소나기';
    return '흐림';
  }
  async function fetchLiveWeather() {
    if (offlineMode) return;
    try {
      const [wRes, aRes] = await Promise.all([
        fetch('https://api.open-meteo.com/v1/forecast?latitude=37.5665&longitude=126.9780&current=temperature_2m,weather_code&timezone=Asia%2FSeoul'),
        fetch('https://air-quality-api.open-meteo.com/v1/air-quality?latitude=37.5665&longitude=126.9780&current=pm2_5'),
      ]);
      if (wRes.ok) {
        const w = await wRes.json();
        if (w.current && typeof w.current.temperature_2m === 'number') {
          simState.weather.temp = w.current.temperature_2m;
          simState.weather.text = wmoText(w.current.weather_code || 0);
        }
      }
      if (aRes.ok) {
        const a = await aRes.json();
        if (a.current && typeof a.current.pm2_5 === 'number') {
          const pm = a.current.pm2_5;
          simState.weather.pm25 = pm;
          simState.weather.pm25Text = pm <= 15 ? '좋음' : pm <= 35 ? '보통' : pm <= 75 ? '나쁨' : '매우 나쁨';
          simState.weather.washScore = Math.max(20, Math.min(95, Math.round(96 - pm * 0.8)));
        }
      }
      if (windowMode === 'home' || fullApp === 'korea' || fullApp === 'web' || splitTopApp === 'korea' || splitBottomApp === 'korea') {
        renderSensusViewport();
      }
    } catch {}
  }

  // Expose hook so catalog loader can refresh Store view
  window.__SP_REFRESH_STORE__ = () => {
    if (fullApp === 'store' && windowMode === 'full') renderSensusViewport();
  };

  // --- Wire Static Cockpit Controls ---
  function initCockpit() {
    document.querySelectorAll('.seg-btn[data-wmode]').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.wmode === 'home') openHome();
      else if (b.dataset.wmode === 'full') openFull(fullApp || 'melon');
      else openSplit();
    }));
    const btnHome = document.getElementById('btnSensusHome');
    if (btnHome) btnHome.addEventListener('click', () => { if (windowMode === 'home') openSplit(); else openHome(); });
    const btnEdit = document.getElementById('btnDockEdit');
    if (btnEdit) btnEdit.addEventListener('click', () => openFull('cluster'));
    const btnNet = document.getElementById('btnToggleOffline');
    if (btnNet) btnNet.addEventListener('click', () => {
      offlineMode = !offlineMode;
      btnNet.textContent = offlineMode ? '오프라인' : 'Wi-Fi';
      btnNet.classList.toggle('offline', offlineMode);
      const stNet = document.getElementById('simStatusNet');
      if (stNet) stNet.textContent = offlineMode ? '오프라인' : '5G';
      if (!offlineMode) fetchLiveWeather();
    });

    const updateClock = () => {
      const el = document.getElementById('simClock');
      if (!el) return;
      el.textContent = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date());
    };
    updateClock();
    setInterval(() => {
      updateClock();
      if (melonPlaying) {
        const tr = TRACKS[trackIdx];
        melonSec = (melonSec + 1) % tr.dur;
        document.querySelectorAll('.js-mfill').forEach(el => { el.style.width = `${(melonSec / tr.dur) * 100}%`; });
        document.querySelectorAll('.js-mcur').forEach(el => { el.textContent = fmtTime(melonSec); });
        // Refresh synced lyric line when inside full music screen
        if (windowMode === 'full' && fullApp === 'melon') {
          const lyricIdx = Math.min(tr.lyrics.length - 1, Math.floor((melonSec / tr.dur) * tr.lyrics.length));
          document.querySelectorAll('.lyrics-box .lyric-line').forEach((line, i) => line.classList.toggle('active', i === lyricIdx));
        }
      }
      if (mediaPlaying && (fullApp === 'media' || splitTopApp === 'media' || splitBottomApp === 'media')) {
        const src = MEDIA_SOURCES[mediaSource] || MEDIA_SOURCES.netflix;
        mediaSec = (mediaSec + 1) % src.dur;
        document.querySelectorAll('.js-vfill').forEach(el => { el.style.width = `${(mediaSec / src.dur) * 100}%`; });
        document.querySelectorAll('.js-vcur').forEach(el => { el.textContent = fmtTime(mediaSec); });
      }
    }, 1000);

    renderQuickDockIcons();
    syncCockpitScreens();
    renderSensusViewport();
    fetchLiveWeather();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initCockpit);
  else initCockpit();
})();
