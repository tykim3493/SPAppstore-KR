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
    tmap:  { label: 'TMAP',     short: 'TMAP',   turnBg: '#009c5b', turnSub: '#065f3c', turnText: '#ffffff', route: ['#0078ff', '#00b2ff', '#7dd3fc'] },
    kakao: { label: '카카오내비', short: '카카오', turnBg: '#1e3a8a', turnSub: '#172554', turnText: '#facc15', route: ['#ca8a04', '#facc15', '#fef08a'] },
    naver: { label: '네이버지도', short: '네이버', turnBg: '#03c75a', turnSub: '#047857', turnText: '#ffffff', route: ['#059669', '#03c75a', '#6ee7b7'] },
  };
  const MUSIC_PROVIDERS = {
    melon:   { label: '멜론',     short: '멜론',   accent: '#00cd3c', text: '#052010', tag: 'Melon FLAC' },
    ytmusic: { label: 'YT Music', short: 'YTMusic', accent: '#ff0033', text: '#ffffff', tag: 'YouTube Music' },
    spotify: { label: 'Spotify',  short: 'Spotify', accent: '#1db954', text: '#052010', tag: 'Spotify Lossless' },
    apple:   { label: 'Music',    short: 'Music',   accent: '#fa2d48', text: '#ffffff', tag: 'Apple Music' },
    podcast: { label: '팟캐스트', short: '팟캐스트', accent: '#a855f7', text: '#ffffff', tag: 'Apple Podcasts' },
  };

  const PHONE_RECENTS = [
    { name: '김서연', label: '휴대전화', dir: '발신', time: '오후 8:40', num: '010-****-0101', fav: true },
    { name: '볼보 성수 서비스센터', label: '대표번호', dir: '수신', time: '오후 4:12', num: '02-****-0700', fav: true },
    { name: '박준호 이사', label: '직장 · 부재중', dir: '부재중', time: '오후 1:30', num: '010-****-0304', missed: true, fav: true },
    { name: '우리집', label: '자택', dir: '발신', time: '어제', num: '02-****-0800', fav: true },
  ];

  const CARPLAY_MESSAGES = [
    { sender: '김서연', time: '방금', text: '조심히 운전해서 와! 도착 10분 전에 연락줘.', unread: true },
    { sender: '박준호 이사', time: '오후 7:20', text: '내일 오전 10시 성수 오피스 미팅 확정입니다.', unread: false },
    { sender: '볼보 성수 서비스센터', time: '오후 2:00', text: 'XC90 정기점검 예약이 완료되었습니다.', unread: false },
  ];

  function fmtDial(raw) {
    const d = String(raw || '').replace(/[^0-9*#]/g, '');
    if (!d) return '';
    if (d.startsWith('02')) {
      if (d.length <= 2) return d;
      if (d.length <= 5) return `${d.slice(0, 2)}-${d.slice(2)}`;
      if (d.length <= 9) return `${d.slice(0, 2)}-${d.slice(2, 5)}-${d.slice(5)}`;
      return `${d.slice(0, 2)}-${d.slice(2, 6)}-${d.slice(6, 10)}`;
    }
    if (d.length <= 3) return d;
    if (d.length <= 7) return `${d.slice(0, 3)}-${d.slice(3)}`;
    return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7, 11)}`;
  }

  function maskDialForCall(raw) {
    const d = String(raw || '').replace(/[^0-9*#]/g, '');
    if (!d) return '010-****-0000';
    if (d.startsWith('02')) {
      return d.length >= 6 ? `02-****-${d.slice(-4)}` : `02-****`;
    }
    if (d.length <= 4) return `${d.slice(0, 3)}****`;
    return `${d.slice(0, 3)}-****-${d.slice(-4)}`;
  }

  const ROUTES = {
    office: { name: '성수 오피스',    label: '성수 오피스',    dist: '350m', turnLabel: '우회전', nextDist: '1.2km', nextRoad: '영동대교 남단', road: '성수 연무장길', etaMin: 18, etaKm: '8.6km', eta: '18분 · 8.6km', limit: 60, speed: 58, camDist: '420m', arrow: '↱', nextArrow: '↑' },
    home:   { name: '반포자이',       label: '반포자이',       dist: '600m', turnLabel: '좌회전', nextDist: '2.4km', nextRoad: '올림픽대로 진입', road: '신반포로',     etaMin: 24, etaKm: '14.8km', eta: '24분 · 14.8km', limit: 70, speed: 64, camDist: '650m', arrow: '↰', nextArrow: '↱' },
    pangyo: { name: '판교 테크노밸리', label: '판교 테크노밸리', dist: '1.2km', turnLabel: '직진',   nextDist: '4.8km', nextRoad: '판교IC 진출',     road: '경부고속도로', etaMin: 31, etaKm: '21.4km', eta: '31분 · 21.4km', limit: 100, speed: 94, camDist: '1.1km', arrow: '↑', nextArrow: '↱' },
  };

  const TRACKS = [
    {
      title: '밤양갱', artist: '비비 (BIBI)', album: '밤양갱 · Single', grad: 'linear-gradient(135deg,#00cd3c,#0d9488)', bg: '#0c2620', glow: '#14b8a6', short: 'BG', dur: 146, artId: 'yanggaeng',
      lyrics: ['떠나는 길에 네가 내게 말했지', '너는 바라는 게 너무나 많아', '달디달고 달디달고 달디단 밤양갱', '내가 먹고 싶었던 건 달디단 밤양갱'],
    },
    {
      title: 'APT.', artist: '로제 & Bruno Mars', album: 'rosie · Single', grad: 'linear-gradient(135deg,#f43f5e,#fb7185)', bg: '#2d0d1c', glow: '#f43f5e', short: 'AP', dur: 170, artId: 'apt',
      lyrics: ['채영이가 좋아하는 랜덤 게임', '아파트 아파트, 아파트 아파트', "Kiss your face, I'll see you tonight", "Don't you want me like I want you, baby"],
    },
    {
      title: 'Welcome to the Show', artist: 'DAY6', album: 'Fourever · Mini', grad: 'linear-gradient(135deg,#3182f6,#6366f1)', bg: '#101c3a', glow: '#3b82f6', short: 'D6', dur: 217, artId: 'day6',
      lyrics: ['이젠 혼자가 아닐 무대', '너무나 감격스러워 끝없는 가능성 중에', 'Welcome to the show', '함께할 이 순간을 기억해 줘'],
    },
    {
      title: 'Whiplash', artist: 'aespa', album: 'Whiplash · Mini', grad: 'linear-gradient(135deg,#475569,#0f172a)', bg: '#111622', glow: '#94a3b8', short: 'ae', dur: 183, artId: 'whiplash',
      lyrics: ['One look give em whiplash', 'Beat drop with a big flash', '집중해 좀 더 Think fast', '이유 넌 이해 못 해'],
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
        autoBoot: r.autoBoot !== false,
        autoCarplay: r.autoCarplay !== false,
        homePill: r.homePill !== false,
        pinchOn: r.pinchOn !== false,
        tilePreview: r.tilePreview !== false,
        ambientOn: r.ambientOn !== false,
        fpsBadge: r.fpsBadge === true,
        hudOn: r.hudOn !== false,
        ihuGen: r.ihuGen === 30 ? 30 : 32,
        picQuality30: [0, 1, 2].includes(r.picQuality30) ? r.picQuality30 : 1,
        clickVol: [0, 1, 2, 3].includes(r.clickVol) ? r.clickVol : 0,
        dimMapOn: r.dimMapOn !== false,
        dimKind: [0, 1, 2].includes(r.dimKind) ? r.dimKind : 0, // 0: map+turn, 1: map, 2: turn
        dimFit: r.dimFit === 1 ? 1 : 0, // 0: inward text/safeArea on 100% full map (default), 1: shrink whole frame
        dimChip: r.dimChip === 1 ? 1 : 0, // 0: Processor, 1: Video chip
        dimScale: (r.dimScale >= 72 && r.dimScale <= 128) ? Math.round(Number(r.dimScale)) : 100,
        dimOffsetY: (r.dimOffsetY >= -32 && r.dimOffsetY <= 40) ? Math.round(Number(r.dimOffsetY)) : 0,
        dimOffsetX: (r.dimOffsetX !== undefined && Number.isFinite(Number(r.dimOffsetX)) && Number(r.dimOffsetX) >= -36 && Number(r.dimOffsetX) <= 36) ? Math.round(Number(r.dimOffsetX) / 2) * 2 : 0,
        dimCarSize: (r.dimCarSize >= 0 && r.dimCarSize <= 2) ? Number(r.dimCarSize) : 1,
        dimBg: (r.dimBg >= 0 && r.dimBg <= 4) ? Number(r.dimBg) : 0, // 0: 기본, 1: 블랙, 2: 미드나잇, 3: 앰버, 4: 이미지
        dimSplit: (r.dimSplit >= 0 && r.dimSplit <= 3) ? Number(r.dimSplit) : 0, // 0: 단독, 1: 뮤직자동, 2: 차량·날씨, 3: 대시보드
        carModel: (typeof r.carModel === 'number' && r.carModel >= 0 && r.carModel <= 5) ? Math.floor(r.carModel) : 0,
        carPaint: (typeof r.carPaint === 'number' && r.carPaint >= 0 && r.carPaint <= 4) ? Math.floor(r.carPaint) : 0,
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
        carplaySize: 'full', autoBoot: true, autoCarplay: true, homePill: true, pinchOn: true, tilePreview: true, ambientOn: true, fpsBadge: false, hudOn: true, ihuGen: 32, picQuality30: 1, clickVol: 0, dimMapOn: true, dimKind: 0, dimFit: 0, dimChip: 0, dimScale: 100, dimOffsetY: 0, dimOffsetX: 0, dimCarSize: 1, dimBg: 0, dimSplit: 0, carModel: 0, carPaint: 0, dimGauge: true,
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
  let wheelSubTab = 0;          // 0: 지도 · 연동, 1: 화면 맞춤 · 배경
  let cpView = 'cp-dash';       // 'cp-dash' | 'cp-nav' | 'cp-music' | 'cp-phone' | 'cp-msg' | 'cp-apps'
  let melonTab = 'now';         // 'now' | 'library' | 'top100' | 'rec'
  let phoneTab = 'recents';     // 'favorites' | 'recents' | 'contacts' | 'keypad'
  let dialNumber = '';
  let activeCall = null;        // null | { name, sub, sec, muted, speaker }
  let activeSiriMsg = null;     // null | { idx, sender, text, replied }
  let navMuted = false;
  let likedTracks = { 0: true };
  let shuffleOn = false;
  let repeatOn = false;
  const climateState = { leftTemp: 21.0, rightTemp: 21.0, leftSeat: 2, rightSeat: 0, auto: true, fan: 3 };
  let phoneMode = 'iphone';     // 'iphone' | 'android' | 'none'
  let offlineMode = false;
  const carZones = {
    doors:   { fl: false, fr: false, rl: false, rr: false, trunk: false },
    windows: { fl: false, fr: false, rl: false, rr: false, sunroof: false },
    tyres:   { fl: false, fr: false, rl: false, rr: false },
  };
  let audioCtx = null;
  // Single global tactile click sound ("ttogak") for every button inside the Sensus screen bezel
  document.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest && e.target.closest('.sensus-bezel button, .sensus-bezel [role="button"], .sensus-mode-bar button');
    if (!btn) return;
    if (btn.dataset && btn.dataset.clickVol !== undefined) return;
    playTactileClick();
  }, true);

  function playTactileClick() {
    const level = prefs.clickVol;
    if (!level) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const gainScale = [0, 0.08, 0.18, 0.34][level] || 0.18;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const g2 = audioCtx.createGain();
      osc.type = 'sine';
      osc2.type = 'sine';
      osc.frequency.setValueAtTime(1380, now);
      osc2.frequency.setValueAtTime(2760, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainScale * 0.68, now + 0.0004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.007);
      g2.gain.setValueAtTime(0.0001, now);
      g2.gain.linearRampToValueAtTime(gainScale * 0.32, now + 0.0004);
      g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.003);
      osc.connect(gain);
      osc2.connect(g2);
      gain.connect(audioCtx.destination);
      g2.connect(audioCtx.destination);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.01);
      osc2.stop(now + 0.006);
    } catch {}
  }

  function getActiveCarAlerts() {
    const list = [];
    const doorNames = { fl: '운전석 문', fr: '조수석 문', rl: '2열 좌측 문', rr: '2열 우측 문', trunk: '트렁크' };
    const winNames  = { fl: '운전석 창문', fr: '조수석 창문', rl: '2열 좌 창문', rr: '2열 우 창문', sunroof: '선루프' };
    const tyreNames = { fl: '전방 좌 타이어', fr: '전방 우 타이어', rl: '후방 좌 타이어', rr: '후방 우 타이어' };
    for (const [k, v] of Object.entries(carZones.doors))   if (v) list.push({ group: 'doors', key: k, label: `${doorNames[k]} 열림`, col: '#f59e0b' });
    for (const [k, v] of Object.entries(carZones.windows)) if (v) list.push({ group: 'windows', key: k, label: `${winNames[k]} 열림`, col: '#38bdf8' });
    for (const [k, v] of Object.entries(carZones.tyres))   if (v) list.push({ group: 'tyres', key: k, label: `${tyreNames[k]} 점검`, col: '#ef4444' });
    return list;
  }

  // 5 Volvo showroom front studio profiles (real-world scale: XC90 > XC60 > S90·V90 > XC40 > S60·V60)
  const CAR_MODELS_META = [
    { label: 'XC90',      short: 'XC90',    slug: '_xc90', padX: 112, dimDy: 6,  webDy: 10 },
    { label: 'XC60',      short: 'XC60',    slug: '_xc60', padX: 115, dimDy: 5,  webDy: 8 },
    { label: 'S90 · V90', short: 'S90·V90', slug: '',      padX: 115, dimDy: 0,  webDy: 0 },
    { label: 'S60 · V60', short: 'S60·V60', slug: '_s60',  padX: 129, dimDy: -5, webDy: -4 },
    { label: 'XC40',      short: 'XC40',    slug: '_xc40', padX: 124, dimDy: 2,  webDy: 3 },
    { label: '빈화면',    short: '빈화면',  slug: '',      padX: 115, dimDy: 0,  webDy: 0, isBlank: true },
  ];
  const CAR_PAINTS_META = [
    { label: '오닉스 블랙',     short: '블랙',     slug: '',   swatch: '#181c24' },
    { label: '크리스탈 화이트', short: '화이트',   slug: '_p1', swatch: '#eef1f5' },
    { label: '실버 던',         short: '실버',     slug: '_p2', swatch: '#b8c0c9' },
    { label: '플래티넘 그레이', short: '그레이',   slug: '_p3', swatch: '#596069' },
    { label: '데님 블루',       short: '데님 블루', slug: '_p4', swatch: '#283f59' },
  ];
  const FRONT_ZONE_PROFILES = [
    // 0: XC90
    { 'doors:fl':[84.1,35.6], 'doors:fr':[15.9,35.6], 'doors:rl':[82.8,20.6], 'doors:rr':[17.2,20.6], 'doors:trunk':[50.0,4.7],
      'windows:fl':[72.4,22.7], 'windows:fr':[27.6,22.7], 'windows:rl':[70.9,14.7], 'windows:rr':[29.1,14.7], 'windows:sunroof':[50.0,11.0],
      'tyres:fl':[75.4,75.1], 'tyres:fr':[24.6,75.1], 'tyres:rl':[75.4,70.7], 'tyres:rr':[24.6,70.7] },
    // 1: XC60
    { 'doors:fl':[83.8,36.2], 'doors:fr':[16.4,36.2], 'doors:rl':[82.4,22.4], 'doors:rr':[17.7,22.4], 'doors:trunk':[50.1,7.6],
      'windows:fl':[72.2,24.3], 'windows:fr':[27.9,24.3], 'windows:rl':[70.7,16.8], 'windows:rr':[29.5,16.8], 'windows:sunroof':[50.1,13.3],
      'tyres:fl':[75.1,73.1], 'tyres:fr':[25.0,73.1], 'tyres:rl':[75.1,68.7], 'tyres:rr':[25.0,68.7] },
    // 2: S90 / V90
    { 'doors:fl':[84.0,48.0], 'doors:fr':[16.0,48.0], 'doors:rl':[84.0,36.0], 'doors:rr':[16.0,36.0], 'doors:trunk':[50.0,9.5],
      'windows:fl':[76.0,22.0], 'windows:fr':[24.0,22.0], 'windows:rl':[76.0,16.5], 'windows:rr':[24.0,16.5], 'windows:sunroof':[50.0,12.0],
      'tyres:fl':[78.0,70.0], 'tyres:fr':[22.0,70.0], 'tyres:rl':[78.0,66.0], 'tyres:rr':[22.0,66.0] },
    // 3: S60 / V60
    { 'doors:fl':[81.3,43.3], 'doors:fr':[18.7,43.3], 'doors:rl':[80.1,32.4], 'doors:rr':[19.9,32.4], 'doors:trunk':[50.0,18.4],
      'windows:fl':[70.6,32.0], 'windows:fr':[29.4,32.0], 'windows:rl':[69.2,25.7], 'windows:rr':[30.8,25.7], 'windows:sunroof':[50.0,22.9],
      'tyres:fl':[73.3,72.0], 'tyres:fr':[26.7,72.0], 'tyres:rl':[73.3,67.6], 'tyres:rr':[26.7,67.6] },
    // 4: XC40
    { 'doors:fl':[82.2,38.9], 'doors:fr':[17.8,38.9], 'doors:rl':[80.9,26.1], 'doors:rr':[19.1,26.1], 'doors:trunk':[50.0,11.1],
      'windows:fl':[71.1,26.7], 'windows:fr':[28.9,26.7], 'windows:rl':[69.7,19.6], 'windows:rr':[30.3,19.6], 'windows:sunroof':[50.0,16.4],
      'tyres:fl':[73.9,72.4], 'tyres:fr':[26.1,72.4], 'tyres:rl':[73.9,68.0], 'tyres:rr':[26.1,68.0] },
  ];
  function getCarModelMeta() {
    const idx = (typeof prefs.carModel === 'number' && CAR_MODELS_META[prefs.carModel]) ? prefs.carModel : 0;
    return { idx, ...CAR_MODELS_META[idx] };
  }
  function getCarPaintMeta() {
    const idx = (typeof prefs.carPaint === 'number' && CAR_PAINTS_META[prefs.carPaint]) ? prefs.carPaint : 0;
    return { idx, ...CAR_PAINTS_META[idx] };
  }
  function getZoneMask14() {
    const order = [
      ['doors', 'fl'], ['doors', 'fr'], ['doors', 'rl'], ['doors', 'rr'], ['doors', 'trunk'],
      ['windows', 'fl'], ['windows', 'fr'], ['windows', 'rl'], ['windows', 'rr'], ['windows', 'sunroof'],
      ['tyres', 'fl'], ['tyres', 'fr'], ['tyres', 'rl'], ['tyres', 'rr'],
    ];
    let mask = 0;
    order.forEach(([g, k], i) => { if (carZones[g] && carZones[g][k]) mask |= (1 << i); });
    return mask;
  }
  function getFrontZonePos(group, key) {
    const idx = getCarModelMeta().idx;
    const table = FRONT_ZONE_PROFILES[idx] || FRONT_ZONE_PROFILES[0];
    const pt = table[`${group}:${key}`] || [50, 50];
    return { x: pt[0], y: pt[1] };
  }
  let calibrated = true;
  let androidOn = false;
  let androidDimMap = true;
  let androidFps = 60;
  let androidRes = 720;
  let androidBtAudio = 1;
  let androidGuidVol = 130;
  let androidDuck = 1;
  let webSite = 'naver';
  let webQuery = '';
  let weatherMood = 'auto';
  let cpMapZoom = 1.0;
  let hudPreset = 'left';
  let spWasm = null;
  let spWasmDistDecoder = new TextDecoder('utf-8');
  let liveQmlMode = false;
  let liveQmlState = null;
  let liveQmlImgUrl = '';
  let liveGaugeImg = null;
  let liveGaugeCardImg = null;
  let liveGaugeKey = '';
  let liveCardKey = '';
  let livePollTimer = null;
  let hudDiagMsg = '';
  let isPointerDown = false;
  let deferredRender = false;
  let qmlInputChain = Promise.resolve();
  let vehTipTimer = null;
  const whudExtractCache = new Map();
  let lastWhudStateKey = '';
  let lastClusterKey = '';
  let qmlSettleTimer = null;
  let prefRenderTimer = null;
  let isDraggingPill = false;
  let pillDragRef = { x: 564, y: 834 };
  let cpMapCache = { key: '', canvas: null };

  function showVehicleOnlyTip(targetEl, msg) {
    let tip = document.getElementById('spVehTooltip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'spVehTooltip';
      tip.className = 'sp-veh-tooltip';
      document.body.appendChild(tip);
    }
    tip.textContent = msg;
    tip.classList.add('show');
    if (targetEl && targetEl.getBoundingClientRect) {
      const r = targetEl.getBoundingClientRect();
      const tw = Math.min(290, window.innerWidth - 24);
      tip.style.maxWidth = `${tw}px`;
      const left = Math.max(12, Math.min(window.innerWidth - tw - 12, r.left + r.width / 2 - tw / 2));
      const top = Math.max(12, r.top - 56);
      tip.style.left = `${left}px`;
      tip.style.top = `${top}px`;
    }
    clearTimeout(vehTipTimer);
    vehTipTimer = setTimeout(() => { tip.classList.remove('show'); }, 3200);
    showToast(msg);
  }

  function kstTime12() {
    const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Seoul' }));
    let h = d.getHours();
    const m = String(d.getMinutes()).padStart(2, '0');
    const ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h}:${m} <small>${ap}</small>`;
  }

  function kstTime12Plain() {
    const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Seoul' }));
    let h = d.getHours();
    const m = String(d.getMinutes()).padStart(2, '0');
    const ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h}:${m} ${ap}`;
  }

  function whudArrowSvg(code) {
    const s = 'fill="none" stroke="#F4F8FF" stroke-width="5.2" stroke-linecap="square" stroke-linejoin="miter"';
    if (code === 2) return `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M31 40V17H14" ${s}/><polygon points="15,8 5,17 15,26" fill="#F4F8FF"/></svg>`;
    if (code === 3) return `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M17 40V17H34" ${s}/><polygon points="33,8 43,17 33,26" fill="#F4F8FF"/></svg>`;
    if (code === 1) return `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 41V14" ${s}/><polygon points="14,16 24,5 34,16" fill="#F4F8FF"/></svg>`;
    if (code === 6) return `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M32 39V16C32 10 16 10 16 16V31" ${s}/><polygon points="7,29 16,40 25,29" fill="#F4F8FF"/></svg>`;
    if (code === 7) return `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="26" r="10" fill="none" stroke="#F4F8FF" stroke-width="4.4"/><path d="M24 42V36M24 16V9" ${s}/><polygon points="16,11 24,3 32,11" fill="#F4F8FF"/></svg>`;
    return `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 41V14" ${s}/><polygon points="14,16 24,5 34,16" fill="#F4F8FF"/></svg>`;
  }

  const WHUD_PRESETS = {
    left:     { active: true,  arrow: '↰', code: 2, dist: '23m',   road: '교차로 좌회전',   speed: 58 },
    right:    { active: true,  arrow: '↱', code: 3, dist: '1.2km', road: '테헤란로 우회전', speed: 62 },
    straight: { active: true,  arrow: '↑', code: 1, dist: '450m',  road: '강남대로 직진',   speed: 74 },
    uturn:    { active: true,  arrow: '↶', code: 6, dist: '80m',   road: '교차로 유턴',     speed: 32 },
    round:    { active: true,  arrow: '↻', code: 7, dist: '320m',  road: '회전교차로',      speed: 40 },
    free:     { active: false, arrow: '•', code: 0, dist: '',      road: '일반 주행 중',    speed: 68 },
  };
  const ARROW_CODE_MAP = { 0: '•', 1: '↑', 2: '↰', 3: '↱', 4: '↖', 5: '↗', 6: '↶', 7: '↻' };
  const ARROW_NAME_MAP = { 0: '일반주행', 1: '직진', 2: '좌회전', 3: '우회전', 4: '좌측 방향', 5: '우측 방향', 6: '유턴', 7: '회전교차로' };

  function getActiveAmbientMood() {
    const city = getCity();
    const sky = (city.sky || '').toLowerCase();
    const hr = new Date().getHours();
    let key = 'clear';
    if (weatherMood !== 'auto') key = weatherMood;
    else if (sky.includes('뇌우') || sky.includes('비') || sky.includes('소나기')) key = 'rain';
    else if (sky.includes('눈')) key = 'snow';
    else if (sky.includes('안개')) key = 'fog';
    else if (sky.includes('흐림')) key = 'cloud';
    else if (hr >= 5 && hr < 8) key = 'dawn';
    else if (hr >= 17 && hr < 20) key = 'dusk';
    else if (hr >= 20 || hr < 5) key = 'night';
    const isDay = prefs.theme === 'day';
    const grad = key === 'rain' ? (isDay ? 'linear-gradient(180deg,#3b5978 0%,transparent 65%)' : 'linear-gradient(180deg,#0b1a2e 0%,transparent 65%)')
      : key === 'snow' ? (isDay ? 'linear-gradient(180deg,#8fa8c2 0%,transparent 65%)' : 'linear-gradient(180deg,#162436 0%,transparent 65%)')
      : key === 'fog' ? (isDay ? 'linear-gradient(180deg,#7d8892 0%,transparent 65%)' : 'linear-gradient(180deg,#1a2029 0%,transparent 65%)')
      : key === 'cloud' ? (isDay ? 'linear-gradient(180deg,#5c6f84 0%,transparent 65%)' : 'linear-gradient(180deg,#131c28 0%,transparent 65%)')
      : key === 'dawn' ? (isDay ? 'linear-gradient(180deg,#c98b7b 0%,transparent 65%)' : 'linear-gradient(180deg,#2b1c2e 0%,transparent 65%)')
      : key === 'dusk' ? (isDay ? 'linear-gradient(180deg,#b8745c 0%,transparent 65%)' : 'linear-gradient(180deg,#281826 0%,transparent 65%)')
      : key === 'night' ? 'linear-gradient(180deg,#071022 0%,transparent 65%)'
      : 'linear-gradient(180deg,#4f86c6 0%,transparent 65%)';
    return { key, grad };
  }

  function renderAmbientHtml() {
    if (!prefs.ambientOn) return '';
    const m = getActiveAmbientMood();
    let particles = '';
    if (m.key === 'rain' || m.key === 'snow') {
      const cls = m.key === 'snow' ? 'lv-ambient-snow' : 'lv-ambient-rain';
      particles = `<div class="${cls}">` + Array.from({ length: 12 }, (_, i) =>
        `<i style="left:${(i * 8.5 + 3) % 96}%;animation-delay:${(i * 0.23).toFixed(2)}s;"></i>`
      ).join('') + `</div>`;
    }
    return `<div class="lv-ambient-mood" style="background:${m.grad};">${particles}</div>`;
  }

  function renderFpsBadgeHtml() {
    if (!prefs.fpsBadge) return '';
    const way = prefs.ihuGen === 30 ? 'GL3' : 'EGL';
    return `<div class="lv-fps-badge">60fps · 16ms · ${way}</div>`;
  }

  async function loadSpWasm() {
    if (spWasm || typeof WebAssembly === 'undefined') return;
    try {
      const resp = await fetch('./sp_core.wasm', { cache: 'no-store' });
      if (!resp.ok) return;
      const bytes = await resp.arrayBuffer();
      const { instance } = await WebAssembly.instantiate(bytes, {});
      spWasm = instance.exports;
      updateWhudFromCluster();
    } catch {}
  }

  function drawWhudTestBannerCanvas(presetKey) {
    const p = WHUD_PRESETS[presetKey] || WHUD_PRESETS.left;
    const W = 864, H = 512;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#a8c6e0'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#d6e2ce'; ctx.fillRect(0, 220, W, H - 220);
    ctx.fillStyle = '#a6d2ae'; ctx.fillRect(0, 0, 240, 260);
    ctx.fillStyle = '#eef0f4';
    for (let x = 40; x < W; x += 120) ctx.fillRect(x, 0, 10, H);
    if (!p.active) return c;

    const bx0 = 230, by0 = 32, bx1 = 634, by1 = 186;
    ctx.fillStyle = '#4c5662';
    roundRectPath(ctx, bx0, by0, bx1 - bx0, by1 - by0, 22);
    ctx.fill();

    const ax0 = bx0 + 26, ay0 = by0 + 26, ax1 = bx0 + 132, ay1 = by1 - 26;
    const cx = Math.floor((ax0 + ax1) / 2), cy = Math.floor((ay0 + ay1) / 2);
    ctx.fillStyle = '#f8f8f8'; ctx.strokeStyle = '#f8f8f8';
    if (presetKey === 'straight') {
      ctx.fillRect(cx - 8, ay0 + 30, 16, ay1 - ay0 - 34);
      ctx.beginPath(); ctx.moveTo(cx, ay0 + 2); ctx.lineTo(cx - 28, ay0 + 38); ctx.lineTo(cx + 28, ay0 + 38); ctx.closePath(); ctx.fill();
    } else if (presetKey === 'left') {
      ctx.fillRect(ax1 - 28, ay0 + 28, 16, ay1 - ay0 - 32);
      ctx.fillRect(ax0 + 28, ay0 + 28, ax1 - ax0 - 40, 16);
      ctx.beginPath(); ctx.moveTo(ax0 + 2, ay0 + 36); ctx.lineTo(ax0 + 38, ay0 + 10); ctx.lineTo(ax0 + 38, ay0 + 62); ctx.closePath(); ctx.fill();
    } else if (presetKey === 'right') {
      ctx.fillRect(ax0 + 12, ay0 + 28, 16, ay1 - ay0 - 32);
      ctx.fillRect(ax0 + 12, ay0 + 28, ax1 - ax0 - 40, 16);
      ctx.beginPath(); ctx.moveTo(ax1 - 2, ay0 + 36); ctx.lineTo(ax1 - 38, ay0 + 10); ctx.lineTo(ax1 - 38, ay0 + 62); ctx.closePath(); ctx.fill();
    } else if (presetKey === 'uturn') {
      ctx.fillRect(ax1 - 24, ay0 + 30, 14, ay1 - ay0 - 34);
      ctx.fillRect(ax0 + 14, ay0 + 18, ax1 - ax0 - 24, 14);
      ctx.fillRect(ax0 + 14, ay0 + 18, 14, ay1 - ay0 - 50);
      ctx.beginPath(); ctx.moveTo(ax0 + 21, ay1 - 4); ctx.lineTo(ax0 + 2, ay1 - 38); ctx.lineTo(ax0 + 40, ay1 - 38); ctx.closePath(); ctx.fill();
    } else if (presetKey === 'round') {
      ctx.lineWidth = 11;
      ctx.beginPath(); ctx.ellipse(cx, cy + 10, 32, 32, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillRect(cx - 6, cy + 36, 12, ay1 - (cy + 36));
      ctx.fillRect(cx - 6, ay0 + 14, 12, cy - 16 - (ay0 + 14));
      ctx.beginPath(); ctx.moveTo(cx, ay0); ctx.lineTo(cx - 18, ay0 + 22); ctx.lineTo(cx + 18, ay0 + 22); ctx.closePath(); ctx.fill();
    }
    ctx.font = 'bold 40px Helvetica, Arial, sans-serif';
    ctx.textBaseline = 'top'; ctx.textAlign = 'left';
    ctx.fillStyle = '#f8f8f8';
    ctx.fillText(p.dist, bx0 + 158, by0 + 30);
    ctx.fillStyle = '#dce0e6';
    ctx.fillText('Turn', bx0 + 158, by0 + 88);
    return c;
  }

  function applyWhudUi(res, preset) {
    const grp = document.getElementById('whudTurnGrp');
    const ico = document.getElementById('whudTurnIcon');
    const dst = document.getElementById('whudDist');
    const rd  = document.getElementById('whudRoad');
    const spd = document.getElementById('whudSpeed');
    const lim = document.querySelector('.whud-limit');
    if (spd) spd.textContent = String(preset.speed || 58);
    if (lim) lim.textContent = String(routeState.limit || 60);
    if (!grp || !ico || !dst || !rd) return;
    if (!prefs.hudOn) {
      grp.classList.add('idle');
      ico.innerHTML = ''; dst.textContent = ''; rd.textContent = '';
      return;
    }
    if (res && res.active) {
      grp.classList.remove('idle');
      ico.innerHTML = whudArrowSvg(res.arrow || preset.code);
      const rawDist = String(res.distance || preset.dist || '');
      const cleanDist = (preset.code === 3 && rawDist === '.2m') ? '1.2km' : rawDist;
      dst.textContent = cleanDist.replace(/(\d)(km|m)$/i, '$1 $2');
      rd.textContent = preset.road || ARROW_NAME_MAP[res.arrow] || '안내';
    } else {
      grp.classList.add('idle');
      ico.innerHTML = ''; dst.textContent = ''; rd.textContent = '';
    }
  }

  async function updateWhudFromCluster() {
    const preset = WHUD_PRESETS[hudPreset] || WHUD_PRESETS.left;
    const grp = document.getElementById('whudTurnGrp');
    if (!grp) return;
    const modeTag = liveQmlMode ? 'native' : (spWasm && spWasm.wasm_hud_extract ? 'wasm' : 'preview');
    const cacheKey = `${modeTag}:${hudPreset}`;
    if (whudExtractCache.has(cacheKey)) {
      applyWhudUi(whudExtractCache.get(cacheKey), preset);
      return;
    }
    const c = drawWhudTestBannerCanvas(hudPreset);
    if (liveQmlMode) {
      try {
        const pngB64 = c.toDataURL('image/png').split(',')[1];
        const r = await fetch('/qml-sim/hud-extract', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pngBase64: pngB64 }),
        });
        if (r.ok) {
          const data = await r.json();
          whudExtractCache.set(cacheKey, data);
          return applyWhudUi(data, preset);
        }
      } catch {}
    }
    if (spWasm && spWasm.wasm_rgba_buf && spWasm.wasm_hud_extract) {
      const ctx = c.getContext('2d');
      const img = ctx.getImageData(0, 0, c.width, c.height);
      const ptr = spWasm.wasm_rgba_buf();
      new Uint8Array(spWasm.memory.buffer, ptr, img.data.length).set(img.data);
      const packed = spWasm.wasm_hud_extract(c.width, c.height);
      const active = (packed & 1) !== 0;
      const arrow = (packed >>> 8) & 0xFF;
      let distance = '';
      if (active && spWasm.wasm_hud_dist) {
        const dptr = spWasm.wasm_hud_dist();
        const raw = new Uint8Array(spWasm.memory.buffer, dptr, 24);
        let end = 0; while (end < 24 && raw[end] !== 0) end++;
        distance = spWasmDistDecoder.decode(raw.subarray(0, end));
      }
      const data = { active, arrow, distance };
      whudExtractCache.set(cacheKey, data);
      return applyWhudUi(data, preset);
    }
    const data = { active: preset.active, arrow: preset.code, distance: preset.dist };
    whudExtractCache.set(cacheKey, data);
    applyWhudUi(data, preset);
  }

  let routeState = { ...ROUTES.office, key: 'office' };
  let trackIdx = 0;
  let playing = true;
  let mediaSec = 58;
  let toastTimer = null;
  let externalStations = null;
  let externalRangeKm = 482;
  let externalAvgKmL = 11.4;
  let cloudFuelData = null;
  let cloudState = {
    connected: false,
    base: '',
    deviceId: '',
    deviceToken: '',
    pairCode: '',
    backupAt: '',
    snapshotAt: '',
    restoreCode: '',
  };
  const CLOUD_APP_ID = '0x000000EC';
  const CLOUD_CHANNEL = 'tykim3493/SPAppstore-KR';
  const CLOUD_SALT = 'SENSUS-PLAY-KR-OFFICIAL-v2';
  const cloudBc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('sensus-play-cloud') : null;

  function computeCloudProof(deviceId) {
    const s = `${deviceId}|${CLOUD_APP_ID}|${CLOUD_CHANNEL}|${CLOUD_SALT}`;
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      h1 ^= c; h1 = Math.imul(h1, 0x01000193);
      h2 ^= c + i; h2 = Math.imul(h2, 0x85ebca6b);
    }
    return ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0'));
  }

  function getOrCreateDeviceId() {
    try {
      let id = localStorage.getItem('sp_device_id');
      if (!id) {
        id = 'xc90-web-' + Math.random().toString(36).slice(2, 8);
        localStorage.setItem('sp_device_id', id);
      }
      return id;
    } catch {
      return 'xc90-web-demo';
    }
  }

  function fallbackPairCode(id) {
    const alph = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let h = 2166136261;
    for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619); }
    let out = '';
    for (let i = 0; i < 6; i++) { h = Math.imul(h ^ (i + 17), 2246822519); out += alph[(h >>> 0) % alph.length]; }
    return `${out.slice(0, 3)}-${out.slice(3)}`;
  }

  function cloudBases() {
    const list = ['/cloud-api'];
    if (location.hostname === '127.0.0.1' || location.hostname === 'localhost') {
      list.push('http://127.0.0.1:4845/v1');
    }
    return list;
  }

  function buildEmbeddedSnapshotParam() {
    const c = getCity();
    const alerts = getActiveCarAlerts();
    const payload = {
      carModel: getCarModelMeta().idx,
      rangeKm: externalRangeKm,
      avgKmL: externalAvgKmL,
      placeName: c.name,
      lat: c.lat,
      lon: c.lon,
      allShut: alerts.length === 0,
      openList: alerts.map(a => a.label),
      zones: carZones,
    };
    try {
      const json = JSON.stringify(payload);
      return btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    } catch {
      return '';
    }
  }

  function getCompanionUrl() {
    const pair = cloudState.pairCode || fallbackPairCode(getOrCreateDeviceId());
    const c = getCity();
    const alerts = getActiveCarAlerts();
    const avg10 = Math.round(externalAvgKmL * 10);
    const d = `${getCarModelMeta().idx}.${getCarPaintMeta().idx}.${externalRangeKm}.${avg10}.${getZoneMask14().toString(16)}.${alerts.length}.${encodeURIComponent(c.name.slice(0, 8))}`;
    const base = (location.protocol === 'http:' || location.protocol === 'https:')
      ? new URL('./companion.html', location.href).href
      : 'https://tykim3493.github.io/SPAppstore-KR/companion.html';
    return `${base}?p=${encodeURIComponent(pair)}&d=${d}`;
  }

  async function cloudRegister() {
    const deviceId = getOrCreateDeviceId();
    cloudState.deviceId = deviceId;
    if (!cloudState.pairCode) cloudState.pairCode = fallbackPairCode(deviceId);
    const body = JSON.stringify({
      deviceId,
      appId: CLOUD_APP_ID,
      channel: CLOUD_CHANNEL,
      proof: computeCloudProof(deviceId),
      version: '2.1.5',
      label: 'Volvo Sensus Web',
    });
    for (const base of cloudBases()) {
      try {
        const r = await fetch(`${base}/device/register`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body,
        });
        if (r.ok) {
          const d = await r.json();
          if (d.ok && d.deviceToken) {
            cloudState.connected = true;
            cloudState.base = base;
            cloudState.deviceToken = d.deviceToken;
            cloudState.pairCode = d.pairCode;
            cloudFetchFuel();
            cloudPushSnapshot();
            cloudPullCommands();
            if (page === 'cloud' || page === 'fuel') renderViewport();
            return;
          }
        }
      } catch {}
    }
  }

  async function cloudFetchFuel() {
    if (!cloudState.connected || !cloudState.deviceToken) return;
    const c = getCity();
    try {
      const r = await fetch(`${cloudState.base}/kr/fuel?lat=${c.lat}&lon=${c.lon}&fuelType=${prefs.fuelType}&cityId=${c.id}`, {
        headers: { 'X-SP-Token': cloudState.deviceToken },
        cache: 'no-store',
      });
      if (r.ok) {
        const d = await r.json();
        if (d.ok && Array.isArray(d.stations)) {
          cloudFuelData = d;
          externalStations = d.stations.map((s, i) => ({
            idx: i,
            name: s.name,
            brand: s.brand,
            distKm: s.distKm,
            base: s.price,
            exactPrice: s.price,
            hasHighOctane: !!s.hasHighOctane,
            hasCarWash: !!s.hasCarWash,
            isSelf: !!s.isSelf,
            savings50L: s.savings50L || 0,
          }));
          syncScreens();
          if (page === 'fuel' || page === 'home') renderViewport();
        }
      }
    } catch {}
  }

  let pushTimer = null;
  function cloudPushSnapshot() {
    const c = getCity();
    const alerts = getActiveCarAlerts();
    const snap = {
      carModel: getCarModelMeta().idx,
      carPaint: getCarPaintMeta().idx,
      rangeKm: externalRangeKm,
      avgKmL: externalAvgKmL,
      placeName: c.name,
      lat: c.lat,
      lon: c.lon,
      zones: JSON.parse(JSON.stringify(carZones)),
      openList: alerts.map(a => a.label),
      allShut: alerts.length === 0,
      version: '2.2.3',
    };
    if (cloudBc) {
      try {
        cloudBc.postMessage({
          type: 'snapshot',
          pairCode: cloudState.pairCode || fallbackPairCode(getOrCreateDeviceId()),
          snapshot: snap,
          fuelSummary: cloudFuelData ? { source: cloudFuelData.source, averages: cloudFuelData.averages, cheapest: cloudFuelData.stations[0], washBriefing: cloudFuelData.washBriefing } : null,
          hasBackup: !!cloudState.backupAt,
          backupAt: cloudState.backupAt,
        });
      } catch {}
    }
    if (!cloudState.connected || !cloudState.deviceToken) return;
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(async () => {
      try {
        const r = await fetch(`${cloudState.base}/snapshot/push`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-SP-Token': cloudState.deviceToken },
          body: JSON.stringify(snap),
        });
        if (r.ok) {
          const d = await r.json();
          cloudState.snapshotAt = d.updatedAtKst || '';
        }
      } catch {}
    }, 120);
  }

  async function cloudBackupProfile() {
    const profile = { ...prefs };
    try { localStorage.setItem(`sp_backup_${cloudState.pairCode}`, JSON.stringify(profile)); } catch {}
    if (!cloudState.connected || !cloudState.deviceToken) {
      cloudState.backupAt = kstTime() + ' (로컬)';
      showToast('클라우드 오프라인: 로컬 브라우저에 백업되었습니다.');
      renderViewport();
      return;
    }
    try {
      const r = await fetch(`${cloudState.base}/profile/backup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-SP-Token': cloudState.deviceToken },
        body: JSON.stringify({ profile, version: '2.1.5' }),
      });
      if (r.ok) {
        const d = await r.json();
        cloudState.backupAt = d.backedUpAtKst || kstTime();
        showToast(`설정 백업 완료 (${cloudState.pairCode})`);
        renderViewport();
        return;
      }
    } catch {}
    showToast('설정 백업에 실패했습니다. 잠시 후 다시 시도해 주십시오.');
  }

  async function cloudRestoreProfile(rawCode) {
    const code = String(rawCode || cloudState.pairCode || '').toUpperCase().replace(/[^A-Z0-9-]/g, '').trim();
    const norm = code.length === 6 && !code.includes('-') ? `${code.slice(0,3)}-${code.slice(3)}` : code;
    if (!norm) return showToast('6자리 페어링 코드를 입력해 주십시오.');
    if (cloudState.base) {
      try {
        const r = await fetch(`${cloudState.base}/profile/restore?pair=${encodeURIComponent(norm)}`, { cache: 'no-store' });
        if (r.ok) {
          const d = await r.json();
          if (d.ok && d.profile) {
            Object.assign(prefs, d.profile);
            savePrefs();
            showToast(`1초 복원 완료 (${norm})`);
            syncScreens(); renderViewport();
            return;
          }
        }
      } catch {}
    }
    try {
      const local = JSON.parse(localStorage.getItem(`sp_backup_${norm}`) || 'null');
      if (local) {
        Object.assign(prefs, local);
        savePrefs();
        showToast(`로컬 백업 복원 완료 (${norm})`);
        syncScreens(); renderViewport();
        return;
      }
    } catch {}
    showToast(`백업 없음 (${norm}) — 먼저 [현재 설정 백업]을 눌러 주십시오.`);
  }

  function applyRemoteCommand(cmd) {
    if (!cmd || !cmd.type) return;
    const p = cmd.payload || {};
    if (cmd.type === 'nav' && p.name) {
      routeState = {
        key: 'remote',
        name: String(p.name).slice(0, 32),
        addr: String(p.addr || '리모트 전송 목적지').slice(0, 48),
        distKm: Number(p.distKm || 6.4),
        etaMin: Number(p.etaMin || 14),
        turnDist: '250m',
        turnName: `${String(p.name).slice(0, 20)} 방면 우회전`,
        nextDist: '1.1km',
        arrow: 'right',
        limit: 60,
        speed: 54,
      };
      syncScreens();
      renderViewport();
      showToast(`리모트 목적지 수신: ${routeState.name}`);
      return;
    }
    if (cmd.type === 'prefs') {
      let changed = false;
      if (typeof p.toggleDimMap === 'boolean' && p.toggleDimMap) {
        prefs.dimMapOn = !prefs.dimMapOn;
        changed = true;
      } else if (typeof p.dimMapOn === 'boolean') {
        prefs.dimMapOn = p.dimMapOn;
        changed = true;
      }
      if (p.toggleTheme) {
        prefs.theme = prefs.theme === 'day' ? 'night' : 'day';
        prefs.lookMode = prefs.theme === 'day' ? 1 : 2;
        changed = true;
      } else if (p.theme === 'day' || p.theme === 'night') {
        prefs.theme = p.theme;
        prefs.lookMode = p.theme === 'day' ? 1 : 2;
        changed = true;
      }
      if (p.toggleClickVol) {
        prefs.clickVol = prefs.clickVol > 0 ? 0 : 2;
        changed = true;
      } else if (typeof p.clickVol === 'number') {
        prefs.clickVol = Math.max(0, Math.min(3, Math.round(p.clickVol)));
        changed = true;
      }
      if (changed) {
        savePrefs();
        syncScreens();
        renderViewport();
        cloudPushSnapshot();
        showToast('리모트 원격 설정이 적용되었습니다.');
      }
    }
  }

  async function cloudPullCommands() {
    if (!cloudState.connected || !cloudState.deviceToken) return;
    try {
      const r = await fetch(`${cloudState.base}/command/pull`, {
        headers: { 'X-SP-Token': cloudState.deviceToken },
        cache: 'no-store',
      });
      if (r.ok) {
        const d = await r.json();
        if (d.ok && Array.isArray(d.commands) && d.commands.length) {
          d.commands.forEach(applyRemoteCommand);
        }
      }
    } catch {}
  }

  if (cloudBc) {
    cloudBc.onmessage = (ev) => {
      const msg = ev.data;
      if (!msg || msg.type !== 'command') return;
      const myPair = cloudState.pairCode || fallbackPairCode(getOrCreateDeviceId());
      if (!msg.pairCode || msg.pairCode === myPair) {
        applyRemoteCommand(msg.command);
      }
    };
  }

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
      price: typeof s.exactPrice === 'number' ? s.exactPrice : (s.base || 1650) + add,
      hasHighOctane: !!s.hasHighOctane,
      hasCarWash: !!s.hasCarWash,
      isSelf: !!s.isSelf,
      savings50L: s.savings50L || 0,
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

  function getActiveSystemsSummary() {
    const names = { headlights: '라이트', hazards: '비상등', wipers: '와이퍼', interior: '실내등' };
    return Object.entries(carZones.systems).filter(([, v]) => v).map(([k]) => names[k]);
  }

  // Original Volvo front studio render (car.png / car-day.png + lamps.png welcome + unified alert beacons)
  function renderVehicleHtml(isDay, lightsOn, showBeacons = true) {
    const meta = getCarModelMeta();
    const paint = getCarPaintMeta();
    const carSrc = `./assets/car${meta.slug}${paint.slug}${isDay ? '-day' : ''}.png`;
    const lampSrc = `./assets/lamps${meta.slug}.png`;
    const lampCls = lightsOn ? 'lit' : '';
    const alerts = showBeacons ? getActiveCarAlerts().map(a => ({ ...a, pt: getFrontZonePos(a.group, a.key) })) : [];
    const beaconsHtml = alerts.length ? `<span class="lv-beacon-layer" aria-hidden="true">${alerts.map((a, idx) => {
      const below = a.group === 'tyres' || (a.group === 'doors' && (a.key === 'fl' || a.key === 'fr')) || alerts.some((o, j) => j !== idx && Math.abs(o.pt.x - a.pt.x) < 22 && a.pt.y - o.pt.y >= 0 && a.pt.y - o.pt.y < 16);
      return `<span class="lv-zone-beacon${below ? ' tag-below' : ''}" style="left:${a.pt.x.toFixed(1)}%;top:${a.pt.y.toFixed(1)}%;--zcol:${a.col};">
        <i class="lv-zb-ring"></i><i class="lv-zb-dot"></i>
      </span>`;
    }).join('')}${alerts.map((a, idx) => {
      const below = a.group === 'tyres' || (a.group === 'doors' && (a.key === 'fl' || a.key === 'fr')) || alerts.some((o, j) => j !== idx && Math.abs(o.pt.x - a.pt.x) < 22 && a.pt.y - o.pt.y >= 0 && a.pt.y - o.pt.y < 16);
      return `<em class="lv-zb-tag lv-zb-tag-abs${below ? ' tag-below' : ''}" style="left:${a.pt.x.toFixed(1)}%;top:${a.pt.y.toFixed(1)}%;--zcol:${a.col};">${esc(a.label)}</em>`;
    }).join('')}</span>` : '';
    return `<span class="lv-car-frame lv-front-studio" style="transform:translateY(${meta.webDy || 0}px);">
      <img class="lv-car-img" src="${carSrc}" alt="Volvo ${esc(meta.label)} 정면" draggable="false" />
      <img class="lv-lamps-img ${lampCls}" src="${lampSrc}" alt="" aria-hidden="true" draggable="false" />
      ${beaconsHtml}
    </span>`;
  }
  function renderWallHtml(isDay) {
    const wallSrc = `./assets/${isDay ? 'wall-day.png' : 'wall.png'}`;
    return `<img class="lv-wall-bg" src="${wallSrc}" alt="" aria-hidden="true" draggable="false" /><span class="lv-wall-scrim" aria-hidden="true"></span>`;
  }

  function fmtArrivalKst(addMin) {
    const d = new Date(Date.now() + (addMin || 18) * 60000);
    const parts = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', hour: 'numeric', minute: '2-digit', hour12: true }).format(d);
    return `${parts} 도착`;
  }

  function fmtClimateTemp(t) {
    if (t <= 16.0) return 'LO';
    if (t >= 28.0) return 'HI';
    return `${t.toFixed(1)}°`;
  }

  function renderVolvoSeatSvg(level, flip) {
    const bar = (n, x) => `<rect x="${x}" y="${level >= n ? 14 : 16}" width="2.4" height="${level >= n ? 6 : 4}" rx="1.2" fill="${level >= n ? '#f97316' : 'rgba(255,255,255,0.22)'}"/>`;
    const glow = level > 0 ? ' filter="url(#none)"' : '';
    return `<svg class="sc-seat-svg" viewBox="0 0 28 24" aria-hidden="true"${flip ? ' style="transform:scaleX(-1)"' : ''}>
      <path d="M8.5 5.2c0-.9.7-1.6 1.6-1.6h1.2c.8 0 1.5.6 1.6 1.4l.9 8.6h6.4c1 0 1.8.8 1.8 1.8v1.1c0 .8-.7 1.5-1.5 1.5H10.5c-1 0-1.9-.8-2-1.8L8.5 5.2z" fill="none" stroke="${level > 0 ? '#f8fafc' : 'rgba(226,232,240,0.68)'}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M12.2 12.2h6.8" stroke="rgba(226,232,240,0.3)" stroke-width="1" stroke-linecap="round"/>
      <g${glow}>${bar(1, 13)}${bar(2, 16.8)}${bar(3, 20.6)}</g>
    </svg>`;
  }

  function renderSensusChrome() {
    const statusEl = document.querySelector('.sensus-status');
    if (statusEl) {
      const online = !offlineMode;
      statusEl.innerHTML = `
        <div class="st-left">
          <svg class="st-ico ${online ? 'on' : ''}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="8" cy="8" r="6"/><path d="M2.2 8h11.6M8 2c2 2.2 2 9.8 0 12M8 2C6 4.2 6 11.8 8 14"/></svg>
          <svg class="st-ico ${phoneMode !== 'none' ? 'on' : ''}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"><path d="M8 2.2v11.6l3.4-3L5 5.2"/><path d="M8 2.2l3.4 3L5 10.8"/></svg>
          <svg class="st-ico on" viewBox="0 0 16 16" fill="currentColor"><path d="M2 8.2l11.5-5.2L8.4 14.5 7.2 9.4z"/></svg>
          <svg class="st-ico ${online ? 'on' : ''}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M2.2 6.4a8.2 8.2 0 0 1 11.6 0"/><path d="M4.6 9a5 5 0 0 1 6.8 0"/><circle cx="8" cy="12" r="1" fill="currentColor" stroke="none"/></svg>
        </div>
        <span class="st-handle double" aria-hidden="true"><i></i><i></i></span>
        <div class="st-right">
          <span class="st-play" aria-hidden="true">${playing ? '❚❚' : '▶'}</span>
          <span class="st-clock" id="simClock">${kstTime12()}</span>
        </div>`;
    }

    const climEl = document.querySelector('.sensus-climate');
    if (climEl) {
      const lt = Math.round(climateState.leftTemp), rt = Math.round(climateState.rightTemp);
      climEl.innerHTML = `
        <div class="sc-zone left">
          <button class="sc-temp-btn" data-clim="l-cycle" aria-label="운전석 온도 변경">
            <span class="sc-temp-val"><strong>${lt}<small>°C</small></strong><span class="sc-temp-bars"><i class="${lt <= 21 ? 'on' : ''}"></i><i class="${lt >= 22 ? 'on' : ''}"></i></span></span>
          </button>
          <button class="sc-seat-btn ${climateState.leftSeat > 0 ? 'lit' : ''}" data-clim="l-seat" aria-label="운전석 열선시트 ${climateState.leftSeat}단">
            ${renderVolvoSeatSvg(climateState.leftSeat, false)}
            <span class="sc-heat-bars">${[1,2,3].map(n => `<i class="${climateState.leftSeat >= n ? 'on' : ''}"></i>`).join('')}</span>
          </button>
        </div>
        <button class="sc-center" data-clim="fan" aria-label="공조 풍량 제어">
          <svg class="sc-person-svg" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="13" cy="6.2" r="2.1"/>
            <path d="M13 10.2l-3.4 2.8v4.2h5.2"/>
            <path d="M10 12.6L5.5 11.2M10 15l-4.2 1.2" opacity="0.65"/>
          </svg>
          <span class="sc-mid-stack">
            <strong>${climateState.auto ? 'AUTO' : `풍량 ${climateState.fan}`}</strong>
            <span class="sc-fan-ticks">${[1,2,3,4,5].map(n => `<i class="${climateState.fan >= n ? 'on' : ''}"></i>`).join('')}</span>
          </span>
          <span class="sc-ac-tag">AC<br/>OFF</span>
        </button>
        <div class="sc-zone right">
          <button class="sc-seat-btn ${climateState.rightSeat > 0 ? 'lit' : ''}" data-clim="r-seat" aria-label="동승석 열선시트 ${climateState.rightSeat}단">
            <span class="sc-heat-bars">${[1,2,3].map(n => `<i class="${climateState.rightSeat >= n ? 'on' : ''}"></i>`).join('')}</span>
            ${renderVolvoSeatSvg(climateState.rightSeat, true)}
          </button>
          <button class="sc-temp-btn" data-clim="r-cycle" aria-label="동승석 온도 변경">
            <span class="sc-temp-val"><strong>${rt}<small>°C</small></strong><span class="sc-temp-bars"><i class="${rt <= 21 ? 'on' : ''}"></i><i class="${rt >= 22 ? 'on' : ''}"></i></span></span>
          </button>
        </div>`;
      climEl.querySelectorAll('[data-clim]').forEach(btn => {
        btn.onclick = () => {
          const act = btn.dataset.clim;
          if (act === 'l-cycle') climateState.leftTemp = climateState.leftTemp >= 25 ? 19 : Math.round(climateState.leftTemp) + 1;
          else if (act === 'r-cycle') climateState.rightTemp = climateState.rightTemp >= 25 ? 19 : Math.round(climateState.rightTemp) + 1;
          else if (act === 'l-seat') climateState.leftSeat = (climateState.leftSeat + 3) % 4;
          else if (act === 'r-seat') climateState.rightSeat = (climateState.rightSeat + 3) % 4;
          else if (act === 'fan') {
            if (climateState.auto) { climateState.auto = false; climateState.fan = 1; }
            else if (climateState.fan < 5) climateState.fan += 2;
            else { climateState.auto = true; climateState.fan = 3; }
          }
          renderSensusChrome();
          showVehicleOnlyTip(btn, '실제 차량(IHU) 연동 시 순정 공조기 하드웨어와 직접 동기화됩니다.');
        };
      });
    }
  }

  function renderAlbumArtSvg(artId, size = 'sm') {
    const cls = `cp-art-svg ${size}`;
    if (artId === 'yanggaeng') {
      return `<svg class="${cls}" viewBox="0 0 80 80"><defs><linearGradient id="ag1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0b3b2e"/><stop offset="55%" stop-color="#14b8a6"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient></defs><rect width="80" height="80" fill="url(#ag1)"/><circle cx="58" cy="24" r="14" fill="#fef08a" opacity="0.86"/><path d="M-4 60 Q22 36 44 52 T88 46 L88 86 L-4 86 Z" fill="#062c22" opacity="0.88"/><rect x="16" y="46" width="28" height="16" rx="5" fill="#7c2d12" stroke="#fdba74" stroke-width="1.5" opacity="0.92"/><circle cx="30" cy="54" r="4" fill="#fef3c7" opacity="0.7"/></svg>`;
    }
    if (artId === 'apt') {
      return `<svg class="${cls}" viewBox="0 0 80 80"><defs><linearGradient id="ag2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e1b2e"/><stop offset="50%" stop-color="#e11d48"/><stop offset="100%" stop-color="#fb7185"/></linearGradient></defs><rect width="80" height="80" fill="url(#ag2)"/><circle cx="40" cy="40" r="24" fill="none" stroke="#fff" stroke-width="2" opacity="0.5"/><rect x="14" y="18" width="18" height="44" rx="3" fill="#fff" opacity="0.92"/><rect x="36" y="12" width="14" height="50" rx="3" fill="#fda4af" opacity="0.92"/><rect x="54" y="24" width="12" height="38" rx="3" fill="#18181b" opacity="0.88"/><g fill="#f43f5e"><rect x="18" y="24" width="4" height="4" rx="1"/><rect x="24" y="24" width="4" height="4" rx="1"/><rect x="18" y="34" width="4" height="4" rx="1"/><rect x="24" y="44" width="4" height="4" rx="1"/></g></svg>`;
    }
    if (artId === 'day6') {
      return `<svg class="${cls}" viewBox="0 0 80 80"><defs><linearGradient id="ag3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="50%" stop-color="#2563eb"/><stop offset="100%" stop-color="#38bdf8"/></linearGradient></defs><rect width="80" height="80" fill="url(#ag3)"/><circle cx="40" cy="40" r="28" fill="none" stroke="#bae6fd" stroke-width="1.5" opacity="0.5"/><path d="M12 58 L28 24 L40 44 L52 20 L68 58" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="28" cy="24" r="4" fill="#fde047"/><circle cx="52" cy="20" r="4" fill="#38bdf8"/></svg>`;
    }
    return `<svg class="${cls}" viewBox="0 0 80 80"><defs><linearGradient id="ag4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#020617"/><stop offset="55%" stop-color="#334155"/><stop offset="100%" stop-color="#94a3b8"/></linearGradient></defs><rect width="80" height="80" fill="url(#ag4)"/><polygon points="40,12 68,40 40,68 12,40" fill="none" stroke="#e2e8f0" stroke-width="3"/><polygon points="40,22 58,40 40,58 22,40" fill="#e2e8f0" opacity="0.22"/><line x1="8" y1="40" x2="72" y2="40" stroke="#f8fafc" stroke-width="2" opacity="0.7"/></svg>`;
  }

  function renderBrandSquircle(id, extraCls = '') {
    const svgMap = {
      tmap: `<svg viewBox="0 0 40 40" class="cp-sq-svg"><defs><linearGradient id="tm1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#00d4aa"/><stop offset="45%" stop-color="#0078ff"/><stop offset="100%" stop-color="#ff2e63"/></linearGradient></defs><rect width="40" height="40" rx="10" fill="#0d1117"/><path d="M10 13.5h20v4.8h-7.4V29h-5.2V18.3H10z" fill="url(#tm1)"/><circle cx="29" cy="27" r="2.6" fill="#00d4aa"/></svg>`,
      kakao: `<svg viewBox="0 0 40 40" class="cp-sq-svg"><rect width="40" height="40" rx="10" fill="#fee500"/><path d="M20 9.5L9.5 29h4.6l5.9-11.2L25.9 29h4.6L20 9.5z" fill="#1d4ed8"/><path d="M20 20.5l-2.6 5.2h5.2z" fill="#38bdf8"/></svg>`,
      naver: `<svg viewBox="0 0 40 40" class="cp-sq-svg"><rect width="40" height="40" rx="10" fill="#03c75a"/><path d="M11 11h5.8l6.4 9.8V11H29v18h-5.8l-6.4-9.8V29H11z" fill="#fff"/></svg>`,
      melon: `<svg viewBox="0 0 40 40" class="cp-sq-svg"><rect width="40" height="40" rx="10" fill="#111613"/><circle cx="20" cy="20" r="11" fill="#00cd3c"/><path d="M14.5 24.5v-9l5.5 5 5.5-5v9" fill="none" stroke="#111613" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      ytmusic: `<svg viewBox="0 0 40 40" class="cp-sq-svg"><rect width="40" height="40" rx="10" fill="#ff0033"/><circle cx="20" cy="20" r="10.5" fill="none" stroke="#fff" stroke-width="1.9"/><polygon points="17.5,15.5 25,20 17.5,24.5" fill="#fff"/></svg>`,
      spotify: `<svg viewBox="0 0 40 40" class="cp-sq-svg"><rect width="40" height="40" rx="10" fill="#121212"/><circle cx="20" cy="20" r="11.5" fill="#1db954"/><path d="M13.5 16.5c4.5-1.3 9.2-1 13.4.9M14.5 20.5c3.7-1 7.6-.8 11 .8M15.6 24.2c3-.8 6-.6 8.8.6" fill="none" stroke="#121212" stroke-width="2.1" stroke-linecap="round"/></svg>`,
      apple: `<svg viewBox="0 0 40 40" class="cp-sq-svg"><defs><linearGradient id="am1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fc5c7d"/><stop offset="100%" stop-color="#fa233b"/></linearGradient></defs><rect width="40" height="40" rx="10" fill="url(#am1)"/><path d="M16 25.5V14.2l11-2.2v11.5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="14" cy="25.8" r="3" fill="#fff"/><circle cx="25" cy="23.8" r="3" fill="#fff"/></svg>`,
      phone: `<svg viewBox="0 0 40 40" class="cp-sq-svg"><defs><linearGradient id="ph1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5cf278"/><stop offset="100%" stop-color="#1cb841"/></linearGradient></defs><rect width="40" height="40" rx="10" fill="url(#ph1)"/><path d="M27.4 24.3c-1.4-.2-2.7-.6-3.9-1.2-.5-.2-1-.1-1.3.3l-1.5 1.8c-2.5-1.3-4.6-3.4-5.9-5.9l1.8-1.5c.4-.3.5-.8.3-1.3-.6-1.2-1-2.5-1.2-3.9-.1-.6-.6-1.1-1.2-1.1h-2.9c-.7 0-1.3.6-1.2 1.3.6 8.3 7.4 15.1 15.7 15.7.7.1 1.3-.5 1.3-1.2v-2.8c0-.6-.5-1.1-1-1.2z" fill="#fff"/></svg>`,
      msg: `<svg viewBox="0 0 40 40" class="cp-sq-svg"><defs><linearGradient id="mg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5ef57a"/><stop offset="100%" stop-color="#1fbc44"/></linearGradient></defs><rect width="40" height="40" rx="10" fill="url(#mg1)"/><path d="M20 10.5c-6.1 0-11 4.1-11 9.1 0 2.9 1.6 5.5 4.2 7.2l-.9 3.7 3.9-2c1.2.3 2.5.5 3.8.5 6.1 0 11-4.1 11-9.1s-4.9-9.4-11-9.4z" fill="#fff"/></svg>`,
      podcast: `<svg viewBox="0 0 40 40" class="cp-sq-svg"><defs><linearGradient id="pc1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#c084fc"/><stop offset="100%" stop-color="#7e22ce"/></linearGradient></defs><rect width="40" height="40" rx="10" fill="url(#pc1)"/><circle cx="20" cy="18" r="3" fill="#fff"/><path d="M18 22h4l-1 8h-2z" fill="#fff"/><path d="M14.5 21.5a6.5 6.5 0 1 1 11 0M11.5 23.5a10 10 0 1 1 17 0" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>`,
      volvo: `<svg viewBox="0 0 40 40" class="cp-sq-svg"><rect width="40" height="40" rx="10" fill="#101827"/><circle cx="19" cy="21" r="8.5" fill="none" stroke="#e2e8f0" stroke-width="2.1"/><path d="M25.2 14.8l4.3-4.3M25.2 10.5h4.3v4.3" fill="none" stroke="#e2e8f0" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><rect x="12.5" y="19" width="13" height="4" rx="1" fill="#101827" stroke="#e2e8f0" stroke-width="1.2"/><text x="19" y="22.1" font-size="3.4" font-weight="800" fill="#fff" text-anchor="middle" font-family="system-ui,sans-serif">VOLVO</text></svg>`,
      sensus: `<svg viewBox="0 0 40 40" class="cp-sq-svg"><defs><linearGradient id="sp1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#1d4ed8"/></linearGradient></defs><rect width="40" height="40" rx="10" fill="url(#sp1)"/><path d="M9 17.5h15l5.5-3.2v11.4L24 22.5H9z" fill="none" stroke="#fff" stroke-width="2.1" stroke-linejoin="round"/><path d="M12.5 20h10.5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    };
    return `<span class="cp-brand-sq ${extraCls}">${svgMap[id] || svgMap.tmap}</span>`;
  }

  function renderMapSvg() {
    const [c1, c2, c3] = getNav().route;
    return `<svg class="tmap-svg" viewBox="0 0 420 380" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="spMapBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0d1726"/><stop offset="100%" stop-color="#09111e"/></linearGradient>
        <linearGradient id="spRoute" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="${c1}"/><stop offset="55%" stop-color="${c2}"/><stop offset="100%" stop-color="${c3}"/></linearGradient>
      </defs>
      <rect width="420" height="380" fill="url(#spMapBg)"/>
      <g fill="#122136" opacity="0.72">
        <rect x="20" y="180" width="54" height="34" rx="4"/><rect x="88" y="186" width="60" height="32" rx="4"/>
        <rect x="26" y="232" width="48" height="42" rx="4"/><rect x="92" y="238" width="56" height="36" rx="4"/>
        <rect x="228" y="190" width="70" height="38" rx="4"/><rect x="228" y="244" width="66" height="42" rx="4"/>
        <rect x="316" y="188" width="72" height="40" rx="4"/><rect x="312" y="246" width="78" height="44" rx="4"/>
        <rect x="46" y="294" width="104" height="48" rx="4"/><rect x="234" y="302" width="146" height="44" rx="4"/>
      </g>
      <path d="M-20 96 Q110 64 235 104 T440 84 L440 134 Q315 156 225 138 T-20 138 Z" fill="#123059" opacity="0.92"/>
      <path d="M-20 104 Q110 74 235 112 T440 92" fill="none" stroke="#1e497a" stroke-width="1.5" opacity="0.55"/>
      <rect x="22" y="148" width="78" height="22" rx="10" fill="#11312a" opacity="0.82"/>
      <rect x="292" y="152" width="98" height="24" rx="10" fill="#11312a" opacity="0.72"/>
      <g stroke="#1b2c44" stroke-width="3.2" stroke-linecap="round">
        <path d="M0 226 L420 220"/><path d="M0 290 L420 284"/><path d="M80 0 L72 380"/>
        <path d="M214 0 L218 380"/><path d="M306 0 L298 380"/><path d="M396 0 L388 380"/>
      </g>
      <g stroke="#293f60" stroke-width="6.5" stroke-linecap="round">
        <path d="M0 166 L420 160"/><path d="M174 0 L186 380"/><path d="M342 0 L348 168"/>
      </g>
      <path d="M188 384 L188 228 Q188 164 234 162 L322 160 Q352 158 348 124 L336 64" fill="none" stroke="#082447" stroke-width="15" stroke-linecap="round"/>
      <path d="M188 384 L188 228 Q188 164 234 162 L322 160 Q352 158 348 124 L336 64" fill="none" stroke="url(#spRoute)" stroke-width="9.5" stroke-linecap="round"/>
      <path d="M188 292 L188 240" fill="none" stroke="#22c55e" stroke-width="3.5" stroke-linecap="round" opacity="0.9"/>
      <path d="M236 162 L292 161" fill="none" stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round" opacity="0.9"/>
      <path d="M188 362 L188 228 Q188 164 234 162 L322 160 Q352 158 348 124 L336 64" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="4 14" stroke-linecap="round" opacity="0.88"/>
      <g fill="#64748b" font-size="8.5" font-weight="600" font-family="system-ui,sans-serif">
        <text x="128" y="122" fill="#60a5fa" opacity="0.72">한강</text>
        <text x="196" y="114">성수대교</text>
        <text x="36" y="162">서울숲</text>
        <text x="236" y="152">성수 연무장길</text>
      </g>
      <circle cx="336" cy="64" r="11" fill="#ef4444" stroke="#ffffff" stroke-width="2.5"/>
      <text x="336" y="67.5" font-size="8.5" font-weight="800" fill="#fff" text-anchor="middle" font-family="system-ui,sans-serif">착</text>
      <g transform="translate(188,248)">
        <ellipse cx="0" cy="4" rx="22" ry="14" fill="rgba(0,178,255,0.22)"/>
        <polygon points="0,-13 11,10 0,5 -11,10" fill="#0078ff" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/>
      </g>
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
    const btnIhu = document.getElementById('btnSimIhuGen');
    if (btnIhu) {
      btnIhu.textContent = prefs.ihuGen === 30 ? 'IHU 3.0' : 'IHU 3.2';
      btnIhu.classList.toggle('active-dark', prefs.ihuGen === 30);
    }
    const btnEng = document.getElementById('btnSimEngine');
    if (btnEng) {
      btnEng.textContent = liveQmlMode ? '라이브 엔진' : '웹 프리뷰';
      btnEng.classList.toggle('active-live', liveQmlMode);
    }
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
    const activeDimPill = !prefs.dimMapOn ? 'gauge' : (Number(prefs.dimSplit) === 1 ? 'split-music' : (Number(prefs.dimSplit) === 2 ? 'split-car' : 'map'));
    document.querySelectorAll('[data-dim-mode-pill]').forEach(p => {
      p.classList.toggle('active', p.dataset.dimModePill === activeDimPill);
    });
    renderSensusChrome();

    // 12.3" DIM Hardware-Accurate Canvas Compositor (Sharp LQ123B5RW01 1440×540 / DU1 640×480)
    renderDimCluster();
  }

  // --- 1:1 Volvo SPA 12.3" DIM Hardware Calibration & Renderer ---
  const DIM_PANEL_W = 1440;
  const DIM_PANEL_H = 540;
  const DIM_DU_W = 640;
  const DIM_DU_H = 480;
  const DIM_DU_X = 360;            // central 720x540 region inside 1440x540 (scale 1.125x)
  const DIM_DU_SCALE = 1.125;      // 720 / 640 == 540 / 480
  const DIM_DIAL_EDGE_L = 88.5;    // 640 - 463 = 177 -> 88.5px each side (463 visible DU1 dots at midline)
  const DIM_DIAL_EDGE_R = 551.5;
  const DIM_TOP_BAR = 40;
  const DIM_BOT_BAR = 440;

  const dimCal = {
    gaugeLeft: 142,
    carW: 194,
    carY: 94,
    bgMode: 1,                     // 0 solid, 1 gradient, 2 custom image
    bgStyle: 0,                    // 0 radial, 1 vertical, 2 horizontal
    bgC1: '#16243d',
    bgC2: '#05080f',
    bgFade: 48,
    safeX: 131,
    safeY: 33,
    duTop: 44,
    shrinkBx: 40,
    shrinkBy: 28,
    shrinkBh: 420,
    gradSide: 44,
    gradTop: 38,
    doorPreview: false,
    previewMode: 'auto',
    showGuides: false,
    customBgUrl: '',
  };

  let dimFrameCanvas = null;
  let dimDuCanvas = null;
  const dimAssets = {
    wall: null,
    car: null,
    cars: [null, null, null, null, null],
    paintCache: {},
    customBg: null,
    fontMeta: null,
    spriteWhite: null,
    spriteGrey: null,
    started: false,
  };

  function makeTintedSprite(img, rgb) {
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    const id = g.getImageData(0, 0, c.width, c.height);
    const d = id.data;
    const [r, gr, b] = rgb;
    for (let i = 0; i < d.length; i += 4) {
      const a = d[i];
      d[i] = r; d[i + 1] = gr; d[i + 2] = b; d[i + 3] = a;
    }
    g.putImageData(id, 0, 0);
    return c;
  }

  function ensureDimAssets() {
    if (dimAssets.started) return;
    dimAssets.started = true;
    const loadImg = (src, cb) => {
      const im = new Image();
      im.onload = () => { cb(im); renderDimCluster(); };
      im.src = src;
    };
    loadImg('./assets/wall.png', im => { dimAssets.wall = im; });
    CAR_MODELS_META.forEach((m, i) => {
      loadImg(`./assets/car${m.slug}.png`, im => {
        dimAssets.cars[i] = im;
        if (i === 2) dimAssets.car = im;
      });
    });
    loadImg('./assets/gauge.png', im => {
      dimAssets.spriteWhite = makeTintedSprite(im, [255, 255, 255]);
      dimAssets.spriteGrey = makeTintedSprite(im, [180, 187, 197]);
    });
    fetch('./assets/gauge_font.json')
      .then(r => r.ok ? r.json() : null)
      .then(meta => { if (meta) { dimAssets.fontMeta = meta; renderDimCluster(); } })
      .catch(() => {});
  }

  function gaugeTextWidth(sizeIdx, str) {
    if (/[^\x20-\x7E]/.test(str)) {
      const cv = dimFrameCanvas || document.createElement('canvas');
      const cx = cv.getContext('2d');
      cx.save();
      cx.font = '600 17.5px Pretendard, "Apple SD Gothic Neo", -apple-system, sans-serif';
      const w = Math.ceil(cx.measureText(str).width);
      cx.restore();
      return w;
    }
    const meta = dimAssets.fontMeta;
    if (!meta || !meta.fonts[sizeIdx]) return str.length * (sizeIdx === 0 ? 46 : sizeIdx === 1 ? 32 : 12);
    const cells = meta.fonts[sizeIdx].cells;
    let w = 0;
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      const idx = code < 32 || code > 126 ? 0 : code - 32;
      w += cells[idx][2];
    }
    return w;
  }

  function drawGaugeText(ctx, sizeIdx, x, y, str, isGrey) {
    if (/[^\x20-\x7E]/.test(str)) {
      ctx.save();
      ctx.fillStyle = isGrey ? '#b4bbc5' : '#ffffff';
      ctx.font = '600 17.5px Pretendard, "Apple SD Gothic Neo", -apple-system, sans-serif';
      ctx.textBaseline = 'top';
      ctx.fillText(str, x, y + 6);
      ctx.restore();
      return;
    }
    const meta = dimAssets.fontMeta;
    const sprite = isGrey ? dimAssets.spriteGrey : dimAssets.spriteWhite;
    if (!meta || !sprite || !meta.fonts[sizeIdx]) {
      ctx.save();
      ctx.fillStyle = isGrey ? '#b4bbc5' : '#ffffff';
      const px = sizeIdx === 0 ? 74 : sizeIdx === 1 ? 54 : sizeIdx === 2 ? 32 : 21;
      ctx.font = `${sizeIdx < 2 ? '300' : '500'} ${px}px Inter, -apple-system, sans-serif`;
      ctx.textBaseline = 'top';
      ctx.fillText(str, x, y + 6);
      ctx.restore();
      return;
    }
    const f = meta.fonts[sizeIdx];
    const h = f.high;
    let cx = x;
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      const idx = code < 32 || code > 126 ? 0 : code - 32;
      const [gx, gy, step] = f.cells[idx];
      if (step > 0) {
        const sw = step + 4;
        ctx.drawImage(sprite, gx, gy, sw, h, cx - 2, y, sw, h);
        cx += step;
      }
    }
  }

  function resolveDimActive() {
    const m = dimCal.previewMode;
    const isV200 = m === 'v200-bug';
    const isGauge = m === 'gauge' || m === 'gauge-large' || m === 'gauge-small' || m === 'v200-bug' || (m === 'auto' && !prefs.dimMapOn && prefs.dimGauge);
    const isMap = !isGauge && (m !== 'auto' || prefs.dimMapOn);
    const userScale = Math.max(72, Math.min(128, Number(prefs.dimScale) || 100));
    const userOffY = Math.max(-32, Math.min(40, Number(prefs.dimOffsetY) || 0));
    const rawOffX = Number(prefs.dimOffsetX);
    const userOffX = isV200 ? 0 : Math.max(-36, Math.min(36, Number.isFinite(rawOffX) ? Math.round(rawOffX / 2) * 2 : 0));
    const isUserZoom = !isV200 && (m === 'auto' || m === 'gauge' || m === 'tmap') && userScale > 100;
    const isFitShrink = isV200 ? false
      : (m === 'gauge-small' || m === 'tmap-small') ? true
      : (m === 'gauge-large' || m === 'tmap-large') ? false
      : (userScale < 100 || prefs.dimFit === 1);
    const baseTop = isV200 ? 40 : dimCal.duTop;
    const top = Math.max(0, Math.min(96, baseTop + (isV200 ? 0 : userOffY)));
    const L = isV200 ? 96 : dimCal.gaugeLeft;
    const sx = isV200 ? 96 : (m === 'tmap-full' ? 14 : dimCal.safeX);
    const sy = isV200 ? 16 : (m === 'tmap-full' ? 10 : dimCal.safeY);
    const sw = 640 - 2 * sx;
    const sh = Math.min(384 - sy - 10, Math.max(328, 372 - sy));
    return { m, isV200, isGauge, isMap, isFitShrink, isUserZoom, top, L, R: 640 - L, sx, sy, sw, sh, userScale, userOffY, userOffX };
  }

  function dimShrinkBox() {
    const s = resolveDimActive();
    if ((s.m === 'auto' || s.m === 'gauge' || s.m === 'tmap') && s.userScale !== 100) {
      let dstW = Math.floor((640 * s.userScale) / 100) & ~1;
      let dstH = Math.round((dstW * 384) / 640);
      if (s.userScale < 100) {
        if (dstH > 464) { dstH = 464; dstW = Math.round((dstH * 640) / 384) & ~1; }
        const left = Math.max(0, Math.min(640 - dstW, Math.floor((640 - dstW) / 2) + s.userOffX));
        const top = Math.max(0, Math.min(480 - dstH, 236 - Math.floor(dstH / 2) + s.userOffY));
        return { bx: left, bw: dstW, by: top, bh: dstH, left, top, dstW, dstH, sc: dstW / 640, isUserScale: true };
      }
      const left = Math.floor((640 - dstW) / 2) + s.userOffX;
      const top = 236 - Math.floor(dstH / 2) + s.userOffY;
      return { bx: left, bw: dstW, by: top, bh: dstH, left, top, dstW, dstH, sc: dstW / 640, isUserScale: true };
    }
    const bx = dimCal.shrinkBx;
    const bw = Math.max(16, 640 - 2 * bx);
    const by = dimCal.shrinkBy;
    const bh = dimCal.shrinkBh;
    let dstW = bw;
    let dstH = Math.round((bw * 384) / 640);
    if (dstH > bh) { dstH = bh; dstW = Math.round((bh * 640) / 384); }
    const left = Math.max(0, Math.min(640 - dstW, bx + Math.floor((bw - dstW) / 2) + s.userOffX));
    const top = Math.max(0, Math.min(480 - dstH, by + Math.floor((bh - dstH) / 2) + s.userOffY));
    return { bx, bw, by, bh, left, top, dstW, dstH, sc: dstW / 640, isUserScale: false };
  }

  function computeDimClearance() {
    const s = resolveDimActive();
    const safeMinX = DIM_DIAL_EDGE_L + dimCal.gradSide;     // clear of left dial + feather
    const safeMaxX = DIM_DIAL_EDGE_R - dimCal.gradSide;     // clear of right dial + feather
    const safeMinY = DIM_TOP_BAR + dimCal.gradTop;          // clear of top bar + feather
    const safeMaxY = DIM_BOT_BAR - 26;

    if (!s.isGauge && !s.isMap) {
      return { active: false, isClear: true, leftClearPx: 0, rightClearPx: 0, topClearPx: 0, modeLabel: '꺼짐' };
    }

    let x0, x1, y0, y1, modeLabel;
    if (s.isGauge) {
      const carH = Math.round((dimCal.carW * 450) / 640);
      const cy = dimCal.carY + carH / 2;
      const numY = Math.max(36, Math.round(cy - 48));
      const meanY = Math.min(300, dimCal.carY + carH + 26);
      if (s.isFitShrink || s.isUserZoom) {
        const sb = dimShrinkBox();
        x0 = sb.left + s.L * sb.sc;
        x1 = sb.left + s.R * sb.sc;
        y0 = sb.top + numY * sb.sc;
        y1 = sb.top + (meanY + 26) * sb.sc;
      } else {
        x0 = s.L + s.userOffX;
        x1 = s.R + s.userOffX;
        y0 = s.top + numY;
        y1 = s.top + meanY + 26;
      }
      modeLabel = s.isUserZoom ? '기본화면 · 확대 버전' : (s.isFitShrink ? '기본화면 · 작은 버전' : '기본화면 · 기본 버전');
    } else if (Number(prefs.dimSplit) > 0) {
      if (s.isFitShrink || s.isUserZoom) {
        const sb = dimShrinkBox();
        x0 = sb.left + 138 * sb.sc;
        x1 = sb.left + 506 * sb.sc;
        y0 = sb.top + 38 * sb.sc;
        y1 = sb.top + 346 * sb.sc;
      } else {
        x0 = 138 + s.userOffX;
        x1 = 506 + s.userOffX;
        y0 = s.top + 38;
        y1 = s.top + 346;
      }
      modeLabel = Number(prefs.dimSplit) === 1 ? '분할화면 · 뮤직자동' : (Number(prefs.dimSplit) === 3 ? '분할화면 · 대시보드 뮤직' : '분할화면 · 차량·날씨');
    } else {
      if (s.isFitShrink || s.isUserZoom) {
        const sb = dimShrinkBox();
        x0 = sb.left + s.sx * sb.sc;
        x1 = sb.left + (s.sx + s.sw) * sb.sc;
        y0 = sb.top + s.sy * sb.sc;
        y1 = sb.top + (s.sy + s.sh) * sb.sc;
      } else {
        x0 = s.sx + s.userOffX;
        x1 = s.sx + s.sw + s.userOffX;
        y0 = s.top + s.sy;
        y1 = s.top + s.sy + s.sh;
      }
      modeLabel = s.isUserZoom ? '티맵 · 확대 버전' : (s.isFitShrink ? '티맵 · 작은 버전' : '티맵 · 기본 버전');
    }

    const leftClearPx = Math.round(x0 - safeMinX);
    const rightClearPx = Math.round(safeMaxX - x1);
    const topClearPx = Math.round(y0 - safeMinY);
    const hardClip = x0 < DIM_DIAL_EDGE_L || x1 > DIM_DIAL_EDGE_R || y0 < DIM_TOP_BAR;
    const isClear = leftClearPx >= 0 && rightClearPx >= 0 && topClearPx >= 0 && !hardClip;
    return { active: true, isClear, hardClip, leftClearPx, rightClearPx, topClearPx, box: { x0, x1, y0, y1 }, safe: { safeMinX, safeMaxX, safeMinY, safeMaxY }, modeLabel };
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function drawVolvoOverheadCar(ctx, cx, cy) {
    ctx.save();
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(cx - 26, cy - 15, 52, 30, 8) : roundRectPath(ctx, cx - 26, cy - 15, 52, 30, 8);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, -Math.PI * 0.8, -Math.PI * 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 24, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(cx - 11, cy - 10, 22, 20, 5) : roundRectPath(ctx, cx - 11, cy - 10, 22, 20, 5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.9)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  function drawRealisticKoreanMap(fctx, x0, y0, w, h, showTbtBanner) {
    fctx.save();
    fctx.beginPath();
    fctx.rect(x0, y0, w, h);
    fctx.clip();

    // Base Volvo/TMAP slate-day-evening urban map background matching IMG_4713.jpg / IMG_4714.jpg
    const mbg = fctx.createLinearGradient(x0, y0, x0, y0 + h);
    mbg.addColorStop(0, '#1e2c42');
    mbg.addColorStop(0.55, '#2b3c54');
    mbg.addColorStop(1, '#31445f');
    fctx.fillStyle = mbg;
    fctx.fillRect(x0, y0, w, h);

    // Subtle park / green zone
    fctx.fillStyle = '#2d4b44';
    fctx.beginPath();
    fctx.moveTo(x0 + w * 0.56, y0 + h * 0.55);
    fctx.lineTo(x0 + w * 0.92, y0 + h * 0.58);
    fctx.lineTo(x0 + w * 0.96, y0 + h * 0.95);
    fctx.lineTo(x0 + w * 0.58, y0 + h * 0.95);
    fctx.closePath();
    fctx.fill();

    // 3D-perspective apartment/urban blocks
    const blocks = [
      [0.06, 0.34, 0.16, 0.11, '305'], [0.25, 0.36, 0.14, 0.10, '306'],
      [0.62, 0.35, 0.16, 0.10, '603'], [0.80, 0.37, 0.14, 0.09, '601'],
      [0.08, 0.52, 0.18, 0.13, '301'], [0.64, 0.58, 0.17, 0.11, '309'],
      [0.06, 0.72, 0.19, 0.14, '307'], [0.62, 0.76, 0.18, 0.13, '310'],
    ];
    for (const [bx, by, bw, bh, lbl] of blocks) {
      const px = x0 + w * bx, py = y0 + h * by, pw = w * bw, ph = h * bh;
      fctx.fillStyle = 'rgba(15, 23, 38, 0.45)';
      fctx.fillRect(px + 4, py + 5, pw, ph);
      fctx.fillStyle = '#3b4f6b';
      fctx.fillRect(px, py, pw, ph);
      fctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      fctx.lineWidth = 1;
      fctx.strokeRect(px, py, pw, ph);
      fctx.fillStyle = 'rgba(226, 232, 240, 0.65)';
      fctx.font = '600 11px SensusPlayKR, Pretendard, sans-serif';
      fctx.textAlign = 'center';
      fctx.textBaseline = 'middle';
      fctx.fillText(lbl, px + pw / 2, py + ph / 2);
    }

    // Perspective roads (main arterial + cross)
    fctx.fillStyle = '#4e6480';
    // Vertical main road tapering toward horizon
    fctx.beginPath();
    fctx.moveTo(x0 + w * 0.47, y0);
    fctx.lineTo(x0 + w * 0.53, y0);
    fctx.lineTo(x0 + w * 0.61, y0 + h);
    fctx.lineTo(x0 + w * 0.39, y0 + h);
    fctx.closePath();
    fctx.fill();
    // Cross arterial road
    fctx.fillRect(x0, y0 + h * 0.47, w, h * 0.068);
    // Dashed center lines
    fctx.strokeStyle = 'rgba(241, 245, 249, 0.35)';
    fctx.lineWidth = 1.8;
    fctx.setLineDash([8, 8]);
    fctx.beginPath();
    fctx.moveTo(x0 + w * 0.5, y0);
    fctx.lineTo(x0 + w * 0.5, y0 + h);
    fctx.stroke();
    fctx.beginPath();
    fctx.moveTo(x0, y0 + h * 0.504);
    fctx.lineTo(x0 + w, y0 + h * 0.504);
    fctx.stroke();
    fctx.setLineDash([]);

    // Korean POI labels like IMG_4713.jpg / IMG_4714.jpg
    const pois = [
      [0.24, 0.30, '중계청구3차', '#f1f5f9', 12],
      [0.72, 0.31, '수암초교앞', '#e2e8f0', 11.5],
      [0.74, 0.66, '다람쥐공원', '#a7f3d0', 11.5],
      [0.25, 0.67, '세븐일레븐', '#fde68a', 11],
      [0.77, 0.44, 'GS25', '#bae6fd', 11],
    ];
    fctx.textAlign = 'center';
    for (const [lx, ly, txt, col, sz] of pois) {
      fctx.font = `700 ${sz}px SensusPlayKR, Pretendard, sans-serif`;
      fctx.lineWidth = 3;
      fctx.strokeStyle = 'rgba(15, 23, 38, 0.85)';
      fctx.strokeText(txt, x0 + w * lx, y0 + h * ly);
      fctx.fillStyle = col;
      fctx.fillText(txt, x0 + w * lx, y0 + h * ly);
    }

    // Active blue route path with bright white chevrons
    fctx.lineCap = 'round';
    fctx.lineJoin = 'round';
    fctx.strokeStyle = '#0c4a6e';
    fctx.lineWidth = 17;
    fctx.beginPath();
    fctx.moveTo(x0 + w * 0.5, y0 + h * 0.92);
    fctx.lineTo(x0 + w * 0.5, y0 + h * 0.504);
    fctx.lineTo(x0 + w * (hudPreset === 'right' ? 0.86 : 0.16), y0 + h * 0.504);
    fctx.stroke();

    fctx.strokeStyle = '#0ea5e9';
    fctx.lineWidth = 11;
    fctx.stroke();

    fctx.strokeStyle = 'rgba(255,255,255,0.9)';
    fctx.lineWidth = 2.6;
    fctx.setLineDash([6, 12]);
    fctx.stroke();
    fctx.setLineDash([]);

    // 3D Car Avatar at bottom-center (matching IMG_4706.jpg / IMG_4713.jpg blue vehicle marker)
    const cx = x0 + w * 0.5;
    const cy = y0 + h * 0.80;
    fctx.fillStyle = 'rgba(37, 99, 235, 0.30)';
    fctx.beginPath();
    fctx.arc(cx, cy, 24, 0, Math.PI * 2);
    fctx.fill();
    fctx.fillStyle = '#1d4ed8';
    fctx.strokeStyle = '#93c5fd';
    fctx.lineWidth = 2;
    roundRectPath(fctx, cx - 11, cy - 19, 22, 38, 7);
    fctx.fill();
    fctx.stroke();
    fctx.fillStyle = '#dbeafe';
    roundRectPath(fctx, cx - 8, cy - 11, 16, 10, 3);
    fctx.fill();
    fctx.fillStyle = '#eff6ff';
    roundRectPath(fctx, cx - 7, cy + 5, 14, 7, 2);
    fctx.fill();

    // Exact IMG_4713.jpg frosted slate-gray CarPlay top TBT maneuver banner
    if (showTbtBanner && hudPreset !== 'free') {
      const p = WHUD_PRESETS[hudPreset] || WHUD_PRESETS.left;
      const bw = Math.min(w - 116, 360);
      const bh = 86;
      const bx = x0 + Math.round((w - bw) / 2);
      const by = y0 + 18;
      fctx.fillStyle = 'rgba(84, 96, 112, 0.88)';
      fctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
      fctx.lineWidth = 1.5;
      roundRectPath(fctx, bx, by, bw, bh, 18);
      fctx.fill();
      fctx.stroke();

      // White geometric turn arrow inside left area
      fctx.save();
      fctx.strokeStyle = '#ffffff';
      fctx.fillStyle = '#ffffff';
      fctx.lineWidth = 6.5;
      fctx.lineCap = 'square';
      fctx.lineJoin = 'miter';
      const ax = bx + 54, ay = by + 44;
      if (p.code === 2) {
        fctx.beginPath(); fctx.moveTo(ax + 12, ay + 20); fctx.lineTo(ax + 12, ay - 10); fctx.lineTo(ax - 12, ay - 10); fctx.stroke();
        fctx.beginPath(); fctx.moveTo(ax - 10, ay - 22); fctx.lineTo(ax - 24, ay - 10); fctx.lineTo(ax - 10, ay + 2); fctx.closePath(); fctx.fill();
      } else if (p.code === 3) {
        fctx.beginPath(); fctx.moveTo(ax - 12, ay + 20); fctx.lineTo(ax - 12, ay - 10); fctx.lineTo(ax + 12, ay - 10); fctx.stroke();
        fctx.beginPath(); fctx.moveTo(ax + 10, ay - 22); fctx.lineTo(ax + 24, ay - 10); fctx.lineTo(ax + 10, ay + 2); fctx.closePath(); fctx.fill();
      } else if (p.code === 6) {
        fctx.beginPath(); fctx.moveTo(ax + 10, ay + 20); fctx.lineTo(ax + 10, ay - 8); fctx.arc(ax - 1, ay - 8, 11, 0, Math.PI, true); fctx.lineTo(ax - 12, ay + 12); fctx.stroke();
        fctx.beginPath(); fctx.moveTo(ax - 22, ay + 8); fctx.lineTo(ax - 12, ay + 22); fctx.lineTo(ax - 2, ay + 8); fctx.closePath(); fctx.fill();
      } else if (p.code === 7) {
        fctx.lineWidth = 5;
        fctx.beginPath(); fctx.arc(ax, ay + 2, 12, 0, Math.PI * 2); fctx.stroke();
        fctx.beginPath(); fctx.moveTo(ax, ay + 24); fctx.lineTo(ax, ay + 14); fctx.moveTo(ax, ay - 10); fctx.lineTo(ax, ay - 18); fctx.stroke();
        fctx.beginPath(); fctx.moveTo(ax - 9, ay - 16); fctx.lineTo(ax, ay - 27); fctx.lineTo(ax + 9, ay - 16); fctx.closePath(); fctx.fill();
      } else {
        fctx.beginPath(); fctx.moveTo(ax, ay + 22); fctx.lineTo(ax, ay - 12); fctx.stroke();
        fctx.beginPath(); fctx.moveTo(ax - 12, ay - 10); fctx.lineTo(ax, ay - 24); fctx.lineTo(ax + 12, ay - 10); fctx.closePath(); fctx.fill();
      }
      fctx.restore();

      fctx.textAlign = 'left';
      fctx.textBaseline = 'top';
      fctx.fillStyle = '#ffffff';
      fctx.font = '800 28px SensusPlayKR, Pretendard, sans-serif';
      fctx.fillText(p.dist.replace(/(\d)(km|m)$/i, '$1$2'), bx + 102, by + 16);
      fctx.fillStyle = 'rgba(241, 245, 249, 0.9)';
      fctx.font = '600 18px SensusPlayKR, Pretendard, sans-serif';
      fctx.fillText(p.road, bx + 102, by + 51);
    }

    fctx.restore();
  }

  function drawDial(ctx, cx, cy, R, value, maxVal, isSpeed) {
    // Opaque circular face that masks map edges behind Volvo XC90 Dynamic round dials (IMG_4713.jpg)
    ctx.save();
    ctx.fillStyle = '#04060a';
    ctx.beginPath();
    ctx.arc(cx, cy, R + 6, 0, Math.PI * 2);
    ctx.fill();

    // Soft outer black halo where the round dial meets the center map
    const halo = ctx.createRadialGradient(cx, cy, R - 2, cx, cy, R + 22);
    halo.addColorStop(0, 'rgba(4, 6, 10, 0.95)');
    halo.addColorStop(1, 'rgba(4, 6, 10, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, R + 22, 0, Math.PI * 2);
    ctx.fill();

    // Authentic Volvo XC90 Dynamic matte-black dial interior (IMG_4713.jpg — zero radial red glow smear)
    ctx.fillStyle = '#05070b';
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();

    // Scale geometry matching Volvo XC90 Dynamic: 252° sweep
    const aStart = (144 * Math.PI) / 180;
    const aSweep = (252 * Math.PI) / 180;
    const frac = Math.max(0, Math.min(1, value / maxVal));

    // Double crimson/silver Volvo Dynamic outer bezel rings (IMG_4713.jpg)
    ctx.lineWidth = 6.5;
    ctx.strokeStyle = '#c81e1e';
    ctx.beginPath();
    ctx.arc(cx, cy, R - 4, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255, 160, 160, 0.55)';
    ctx.beginPath();
    ctx.arc(cx, cy, R - 8, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.30)';
    ctx.beginPath();
    ctx.arc(cx, cy, R - 1.5, 0, Math.PI * 2);
    ctx.stroke();

    // Dense crisp Volvo white graduation ticks & bold numerals (0..260 left, 0..7 right)
    const majorCount = isSpeed ? 13 : 7;
    const minorPerMajor = isSpeed ? 2 : 5;
    const total = majorCount * minorPerMajor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i <= total; i++) {
      const a = aStart + (aSweep * i) / total;
      const isMajor = i % minorPerMajor === 0;
      const isRed = !isSpeed && (i / total) >= 0.85;
      const r1 = R - 13;
      const r2 = isMajor ? R - 34 : R - 24;
      ctx.strokeStyle = isRed ? '#ef4444' : (isMajor ? '#ffffff' : 'rgba(226, 232, 240, 0.62)');
      ctx.lineWidth = isMajor ? 2.8 : 1.3;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.stroke();
      if (isMajor && (isSpeed ? (i / minorPerMajor) % 2 === 0 || i === total : true)) {
        const numVal = isSpeed ? (i / minorPerMajor) * 20 : (i / minorPerMajor);
        const rl = R - 58;
        ctx.fillStyle = isRed ? '#f87171' : '#f8fafc';
        ctx.font = '700 22px Inter, Pretendard, sans-serif';
        ctx.fillText(String(numVal), cx + Math.cos(a) * rl, cy + Math.sin(a) * rl);
      }
    }

    // Left dial: RSI red-ring speed limit badge inside lower-left (IMG_4706.jpg)
    if (isSpeed) {
      const lx = cx + 70, ly = cy + 92;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(lx, ly, 23, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.font = '800 20px Inter, sans-serif';
      ctx.fillText(String(routeState.limit || 60), lx, ly + 1);
    }

    // Right dial: Green (A) Auto Hold + vertical P R N D + lower-right fuel arc (IMG_4706.jpg)
    if (!isSpeed) {
      // Green (A) hold icon
      const ax = cx - 44, ay = cy + 96;
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(ax, ay, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#22c55e';
      ctx.font = '800 16px Inter, sans-serif';
      ctx.fillText('A', ax, ay + 1);

      // Vertical P R N D indicator
      const gx = cx + 62;
      const gears = ['P', 'R', 'N', 'D'];
      gears.forEach((g, idx) => {
        const gy = cy - 42 + idx * 30;
        ctx.fillStyle = g === 'D' ? '#ffffff' : 'rgba(148, 163, 184, 0.5)';
        ctx.font = g === 'D' ? '800 22px Inter, sans-serif' : '600 17px Inter, sans-serif';
        ctx.fillText(g, gx, gy);
      });

      // Lower-right white fuel arc (0 .. 1/2 .. 1)
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.85)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, R - 50, (32 * Math.PI) / 180, (78 * Math.PI) / 180);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, R - 50, (10 * Math.PI) / 180, (32 * Math.PI) / 180);
      ctx.stroke();
      ctx.fillStyle = '#f1f5f9';
      ctx.font = '700 12px Inter, sans-serif';
      ctx.fillText('1/2', cx + 108, cy + 162);
      ctx.fillText('⛽', cx + 56, cy + 138);
    }

    // Crisp Volvo white needle bar
    const na = aStart + aSweep * frac;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(na);
    ctx.fillStyle = '#ffffff';
    roundRectPath(ctx, R - 68, -3.2, 54, 6.4, 2);
    ctx.fill();
    ctx.restore();

    // Center digital readout
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 68px Inter, sans-serif';
    ctx.fillText(isSpeed ? String(Math.round(value)) : '', cx, cy - 8);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 19px Inter, sans-serif';
    ctx.fillText(isSpeed ? 'km/h' : '', cx, cy + 40);
    ctx.restore();
  }

  function renderDimCluster() {
    const canvas = document.getElementById('dimCanvas');
    if (!canvas) return;
    ensureDimAssets();
    if (!dimFrameCanvas) {
      dimFrameCanvas = document.createElement('canvas');
      dimFrameCanvas.width = 640;
      dimFrameCanvas.height = 384;
    }
    if (!dimDuCanvas) {
      dimDuCanvas = document.createElement('canvas');
      dimDuCanvas.width = DIM_DU_W;
      dimDuCanvas.height = DIM_DU_H;
    }

    const s = resolveDimActive();
    const fctx = dimFrameCanvas.getContext('2d');
    const dctx = dimDuCanvas.getContext('2d');
    const ctx = canvas.getContext('2d');

    // --- Step A: Render exact 640×384 frame (gauge.c OR CarPlay altScreen) ---
    fctx.fillStyle = '#000000';
    fctx.fillRect(0, 0, 640, 384);

    if (s.isGauge) {
      // Admin :4840 live mode: draw pixel-exact native C gauge.c 640x384 output!
      if (liveQmlMode && liveQmlState) {
        const gKey = `${liveQmlState.carModel}|${liveQmlState.carPaint}|${liveQmlState.dimCarSize}|${liveQmlState.dimBg}|${externalRangeKm}|${liveQmlState.weatherShort}|${JSON.stringify(liveQmlState.zones)}`;
        if (gKey !== liveGaugeKey) {
          liveGaugeKey = gKey;
          const im = new Image();
          im.onload = () => { liveGaugeImg = im; renderDimCluster(); };
          im.src = `/qml-sim/gauge.png?mode=full&k=${Date.now()}`;
        }
        if (liveGaugeImg && liveGaugeImg.complete && liveGaugeImg.naturalWidth > 0) {
          fctx.drawImage(liveGaugeImg, 0, 0, 640, 384);
          // Skip JS gauge drawing and go straight to Step B compositor!
        } else {
          fctx.fillStyle = '#070c17';
          fctx.fillRect(0, 0, 640, 384);
        }
      } else {
      // Exact gauge.c custom background (solid / gradient / custom image + soft black vignette)
      let mode = dimCal.bgMode;
      let style = dimCal.bgStyle;
      let c1 = dimCal.bgC1 || '#16243d';
      let c2 = dimCal.bgC2 || '#05080f';
      let fade = Math.max(0, Math.min(110, dimCal.bgFade || 0));
      if (prefs.dimBg === 1) { mode = 0; c1 = '#000000'; c2 = '#000000'; fade = 0; }
      else if (prefs.dimBg === 2) { mode = 1; style = 0; c1 = '#14223b'; c2 = '#05080f'; }
      else if (prefs.dimBg === 3) { mode = 1; style = 0; c1 = '#241910'; c2 = '#05080f'; }
      else if (prefs.dimBg === 4) { mode = 2; }
      let drewImg = false;
      if (mode === 2) {
        const img = dimAssets.customBg || dimAssets.wall;
        if (img && img.width && img.height) {
          const ir = img.width / img.height, tr = 640 / 384;
          let sw = img.width, sh = img.height, ox = 0, oy = 0;
          if (ir > tr) { sw = Math.round(img.height * tr); ox = Math.floor((img.width - sw) / 2); }
          else { sh = Math.round(img.width / tr); oy = Math.floor((img.height - sh) / 2); }
          fctx.drawImage(img, ox, oy, sw, sh, 0, 0, 640, 384);
          drewImg = true;
        }
      }
      if (!drewImg) {
        if (mode === 0) {
          fctx.fillStyle = c1;
          fctx.fillRect(0, 0, 640, 384);
        } else if (style === 1) {
          const bg = fctx.createLinearGradient(0, 0, 0, 384);
          bg.addColorStop(0, c1); bg.addColorStop(1, c2);
          fctx.fillStyle = bg; fctx.fillRect(0, 0, 640, 384);
        } else if (style === 2) {
          const bg = fctx.createLinearGradient(0, 0, 640, 0);
          bg.addColorStop(0, c1); bg.addColorStop(1, c2);
          fctx.fillStyle = bg; fctx.fillRect(0, 0, 640, 384);
        } else {
          fctx.fillStyle = c2;
          fctx.fillRect(0, 0, 640, 384);
          fctx.save();
          fctx.translate(320, 180);
          fctx.scale(1, 0.625);
          const bg = fctx.createRadialGradient(0, 0, 12, 0, 0, 320);
          bg.addColorStop(0, c1); bg.addColorStop(1, c2);
          fctx.fillStyle = bg;
          fctx.fillRect(-340, -340, 680, 680);
          fctx.restore();
        }
      }
      // Soft quadratic edge vignette matching gauge.c apply_vignette(BG_FADE)
      if (fade > 0) {
        const gL = fctx.createLinearGradient(0, 0, fade, 0);
        gL.addColorStop(0, 'rgba(0,0,0,1)'); gL.addColorStop(0.5, 'rgba(0,0,0,0.32)'); gL.addColorStop(1, 'rgba(0,0,0,0)');
        fctx.fillStyle = gL; fctx.fillRect(0, 0, fade, 384);
        const gR = fctx.createLinearGradient(640 - fade, 0, 640, 0);
        gR.addColorStop(0, 'rgba(0,0,0,0)'); gR.addColorStop(0.5, 'rgba(0,0,0,0.32)'); gR.addColorStop(1, 'rgba(0,0,0,1)');
        fctx.fillStyle = gR; fctx.fillRect(640 - fade, 0, fade, 384);
        const gT = fctx.createLinearGradient(0, 0, 0, fade);
        gT.addColorStop(0, 'rgba(0,0,0,1)'); gT.addColorStop(0.5, 'rgba(0,0,0,0.32)'); gT.addColorStop(1, 'rgba(0,0,0,0)');
        fctx.fillStyle = gT; fctx.fillRect(0, 0, 640, fade);
        const gB = fctx.createLinearGradient(0, 384 - fade, 0, 384);
        gB.addColorStop(0, 'rgba(0,0,0,0)'); gB.addColorStop(0.5, 'rgba(0,0,0,0.32)'); gB.addColorStop(1, 'rgba(0,0,0,1)');
        fctx.fillStyle = gB; fctx.fillRect(0, 384 - fade, 640, fade);
      }

      // Enlarged vertically centered car.png placement (synced with gauge.c eff_car_w / eff_car_y)
      const carSz = s.isV200 ? 1 : (prefs.dimCarSize === 0 || prefs.dimCarSize === 2 ? prefs.dimCarSize : 1);
      const carW = s.isV200 ? 240 : (dimCal.carW + (carSz - 1) * 24);
      const carH = Math.round((carW * 450) / 640);
      const carX = Math.floor((640 - carW) / 2);
      const activeCarMeta = getCarModelMeta();
      const dimDy = s.isV200 ? 0 : (activeCarMeta.dimDy || 0);
      const carYBase = s.isV200 ? 34 : (dimCal.carY - (carSz - 1) * 8);
      const carY = carYBase + dimDy;
      const activePaintMeta = getCarPaintMeta();
      let activeCarImg = dimAssets.cars[activeCarMeta.idx] || dimAssets.car;
      if (activePaintMeta.idx > 0) {
        const key = `${activeCarMeta.idx}_p${activePaintMeta.idx}`;
        if (!dimAssets.paintCache[key]) {
          const im = new Image();
          im.onload = () => { dimAssets.paintCache[key] = im; renderDimCluster(); };
          im.src = `./assets/car${activeCarMeta.slug}${activePaintMeta.slug}.png`;
          dimAssets.paintCache[key] = 'loading';
        }
        if (dimAssets.paintCache[key] && dimAssets.paintCache[key] !== 'loading') activeCarImg = dimAssets.paintCache[key];
      }
      if (!activeCarMeta.isBlank && activeCarImg) fctx.drawImage(activeCarImg, carX, carY, carW, carH);

      // Equidistant alignment from the actual solid car body edges (car.png pad 115/640 per side)
      const cy = carYBase + carH / 2;
      const rangeStr = String(externalRangeKm);
      const econStr = externalAvgKmL.toFixed(1);
      const numSize = 1;
      const numY = Math.max(36, Math.round(cy - 48));
      const unitY = numY + 68;
      const meanY = Math.min(300, carYBase + carH + 26);
      const lCol = Math.max(gaugeTextWidth(numSize, rangeStr), gaugeTextWidth(3, 'km left'));
      const rCol = Math.max(gaugeTextWidth(numSize, econStr), gaugeTextWidth(3, 'km/l'));
      const pad = Math.floor((carW * (activeCarMeta.padX || 115)) / 640);
      const bodyL = carX + pad;
      const bodyR = carX + carW - pad;
      const gap = 16;
      let leftCx = Math.floor(bodyL - gap - lCol / 2);
      let rightCx = Math.floor(bodyR + gap + rCol / 2);
      const minLeftCx = s.L + Math.ceil(lCol / 2);
      const maxRightCx = s.R - Math.ceil(rCol / 2);
      if (leftCx < minLeftCx) leftCx = minLeftCx;
      if (rightCx > maxRightCx) rightCx = maxRightCx;
      let meanStr = `평균 ${econStr} km/l · 28.7 km/h`;
      if (gaugeTextWidth(3, meanStr) > s.R - s.L + 36) meanStr = `평균 ${econStr} km/l`;

      drawGaugeText(fctx, numSize, Math.round(leftCx - gaugeTextWidth(numSize, rangeStr) / 2), numY, rangeStr, false);
      drawGaugeText(fctx, 3, Math.round(leftCx - gaugeTextWidth(3, 'km left') / 2), unitY, 'km left', true);
      drawGaugeText(fctx, numSize, Math.round(rightCx - gaugeTextWidth(numSize, econStr) / 2), numY, econStr, false);
      drawGaugeText(fctx, 3, Math.round(rightCx - gaugeTextWidth(3, 'km/l') / 2), unitY, 'km/l', true);
      drawGaugeText(fctx, 3, Math.floor((640 - gaugeTextWidth(3, meanStr)) / 2), meanY, meanStr, true);

      // Real-time door/window/tyre warning beacons on DIM center Volvo (matching Car.qml & gauge.c)
      const prof = FRONT_ZONE_PROFILES[activeCarMeta.idx] || FRONT_ZONE_PROFILES[0];
      const beaconKeys = [
        ['doors', 'fl', '#f59e0b', '운전석 도어 열림'],
        ['doors', 'fr', '#f59e0b', '조수석 도어 열림'],
        ['doors', 'rl', '#f59e0b', '뒷좌석(좌) 도어 열림'],
        ['doors', 'rr', '#f59e0b', '뒷좌석(우) 도어 열림'],
        ['doors', 'trunk', '#f59e0b', '트렁크 열림'],
        ['windows', 'fl', '#38bdf8', '운전석 창문 열림'],
        ['windows', 'fr', '#38bdf8', '조수석 창문 열림'],
        ['windows', 'rl', '#38bdf8', '뒷좌석(좌) 창문 열림'],
        ['windows', 'rr', '#38bdf8', '뒷좌석(우) 창문 열림'],
        ['windows', 'sunroof', '#38bdf8', '선루프 열림'],
        ['tyres', 'fl', '#ef4444', '전방 좌측 타이어 점검'],
        ['tyres', 'fr', '#ef4444', '전방 우측 타이어 점검'],
        ['tyres', 'rl', '#ef4444', '후방 좌측 타이어 점검'],
        ['tyres', 'rr', '#ef4444', '후방 우측 타이어 점검'],
      ];
      const beaconCoords = beaconKeys.map(([g, k, col, msg]) => {
        const pt = prof[`${g}:${k}`] || [50, 50];
        return [g, k, pt[0] / 100, pt[1] / 100, col, msg];
      });
      const activeBeacons = beaconCoords.filter(([g, k]) => (carZones[g] && carZones[g][k]) || (dimCal.doorPreview && ((g === 'doors' && k === 'fl') || (g === 'windows' && k === 'sunroof'))));
      for (const [, , nx, ny, col] of activeBeacons) {
        const bx = carX + nx * carW;
        const by = carY + ny * carH;
        fctx.save();
        fctx.globalAlpha = 0.32;
        fctx.fillStyle = col;
        fctx.beginPath(); fctx.arc(bx, by, 13, 0, Math.PI * 2); fctx.fill();
        fctx.globalAlpha = 1;
        fctx.fillStyle = '#ffffff';
        fctx.beginPath(); fctx.arc(bx, by, 7, 0, Math.PI * 2); fctx.fill();
        fctx.fillStyle = col;
        fctx.beginPath(); fctx.arc(bx, by, 5, 0, Math.PI * 2); fctx.fill();
        fctx.restore();
      }
      if (activeBeacons.length > 0) {
        const doorCnt = activeBeacons.filter(b => b[0] === 'doors').length;
        const winCnt = activeBeacons.filter(b => b[0] === 'windows').length;
        const tyreCnt = activeBeacons.filter(b => b[0] === 'tyres').length;
        const warnTxt = doorCnt > 1 ? `도어 ${doorCnt}곳 열림`
          : doorCnt === 0 && winCnt > 1 ? `창문 ${winCnt}곳 열림`
          : doorCnt === 0 && winCnt === 0 && tyreCnt > 1 ? `타이어 ${tyreCnt}곳 점검`
          : activeBeacons[0][5];
        const warnCol = doorCnt > 0 ? '#f59e0b' : winCnt > 0 ? '#38bdf8' : '#ef4444';
        const wy = Math.min(344, meanY + 34);
        const ww = gaugeTextWidth(3, warnTxt);
        fctx.fillStyle = warnCol;
        fctx.beginPath(); fctx.arc(Math.floor((640 - ww) / 2) - 10, wy + 12, 5, 0, Math.PI * 2); fctx.fill();
        drawGaugeText(fctx, 3, Math.floor((640 - ww) / 2) + 6, wy, warnTxt, false);
      } else if (externalRangeKm < 80) {
        const warnTxt = '연료 부족';
        const wy = Math.min(344, meanY + 34);
        const ww = gaugeTextWidth(3, warnTxt);
        fctx.fillStyle = '#f59e0b';
        fctx.beginPath(); fctx.arc(Math.floor((640 - ww) / 2) - 10, wy + 12, 5, 0, Math.PI * 2); fctx.fill();
        drawGaugeText(fctx, 3, Math.floor((640 - ww) / 2) + 6, wy, warnTxt, false);
      }
      } // end !liveQmlMode
    } else if (s.isMap && Number(prefs.dimSplit) > 0) {
      // --- Borderless full-height dual split-screen (x=64..572, y=0..384; soft black vignette into dials) ---
      const [c1, c2, c3] = getNav().route;
      const spMode = Number(prefs.dimSplit);
      fctx.fillStyle = '#000000';
      fctx.fillRect(0, 0, 640, 384);

      // Left pane: realistic 3D-perspective Korean map
      const lx = 64, ly = 0, lw = 292, lh = 384;
      drawRealisticKoreanMap(fctx, lx, ly, lw, lh, false);
      // Subtle 10px edge shadow on right edge of map pane before seam
      const sh = fctx.createLinearGradient(lx + lw - 10, 0, lx + lw, 0);
      sh.addColorStop(0, 'rgba(0,0,0,0)');
      sh.addColorStop(1, 'rgba(0,0,0,0.45)');
      fctx.fillStyle = sh; fctx.fillRect(lx + lw - 10, 0, 10, lh);

      // Right pane: (216 x 384, visual center cx=86 -> global 442; right edge fades behind RPM ring)
      const rx = 356, ry = 0, rw = 216, rh = 384, rcx = rx + 86;
      fctx.save();
      fctx.beginPath();
      fctx.rect(rx, ry, rw, rh);
      fctx.clip();
      if (spMode === 1 || spMode === 3) {
        // Exact 1:1 preview of upgraded real-car display.c sp_draw_music_reflow() (216x384, ~2.35x larger tight-cropped text)
        const tr = TRACKS[trackIdx] || TRACKS[0];
        const mbg = fctx.createLinearGradient(rx, ry, rx, ry + rh);
        mbg.addColorStop(0, tr.bg || '#0d261d'); mbg.addColorStop(0.58, '#08111a'); mbg.addColorStop(1, '#04060a');
        fctx.fillStyle = mbg; fctx.fillRect(rx, ry, rw, rh);
        // Zone A: 112x112 crisp rounded album art (dx=30, dy=34)
        const ag = fctx.createLinearGradient(rx + 30, ry + 34, rx + 142, ry + 146);
        ag.addColorStop(0, tr.glow || '#10b981'); ag.addColorStop(0.55, '#0ea5e9'); ag.addColorStop(1, '#1e293b');
        fctx.fillStyle = ag; roundRectPath(fctx, rx + 30, ry + 34, 112, 112, 10); fctx.fill();
        fctx.fillStyle = 'rgba(255,255,255,0.92)'; fctx.font = '800 30px Pretendard, sans-serif'; fctx.textAlign = 'center'; fctx.textBaseline = 'middle';
        fctx.fillText('♪', rcx, ry + 90);
        // Zone B1: Tight-cropped, luma-sharpened Song Title (dx=2..170, dy=168..210)
        fctx.fillStyle = '#ffffff'; fctx.font = '800 22px SensusPlayKR, Pretendard, sans-serif';
        fctx.fillText(tr.title, rcx, ry + 189, 160);
        // Zone B2: Tight-cropped Artist Name (dx=6..166, dy=218..254)
        fctx.fillStyle = '#cbd5e1'; fctx.font = '600 16px SensusPlayKR, Pretendard, sans-serif';
        fctx.fillText(tr.artist, rcx, ry + 236, 152);
        // Zone C: CarPlay progress scrubber + timestamps anchored cleanly near bottom (dy=316..340)
        const frac = tr.dur ? Math.max(0.08, Math.min(0.95, mediaSec / tr.dur)) : 0.4;
        fctx.fillStyle = 'rgba(255,255,255,0.18)'; roundRectPath(fctx, rx + 10, ry + 318, 152, 4, 2); fctx.fill();
        fctx.fillStyle = '#f8fafc'; roundRectPath(fctx, rx + 10, ry + 318, Math.round(152 * frac), 4, 2); fctx.fill();
        const fmtSec = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
        fctx.fillStyle = 'rgba(203,213,225,0.85)'; fctx.font = '600 11px Inter, Pretendard, sans-serif';
        fctx.textAlign = 'left'; fctx.fillText(fmtSec(mediaSec), rx + 10, ry + 336);
        fctx.textAlign = 'right'; fctx.fillText(fmtSec(tr.dur || 146), rx + 162, ry + 336);
        fctx.textAlign = 'center';
      } else if (liveQmlMode && liveQmlState) {
        const cKey = `${liveQmlState.carModel}|${liveQmlState.carPaint}|${liveQmlState.dimBg}|${externalRangeKm}|${liveQmlState.weatherShort}|${JSON.stringify(liveQmlState.zones)}`;
        if (cKey !== liveCardKey) {
          liveCardKey = cKey;
          const im = new Image();
          im.onload = () => { liveGaugeCardImg = im; renderDimCluster(); };
          im.src = `/qml-sim/gauge.png?mode=card&k=${Date.now()}`;
        }
        if (liveGaugeCardImg && liveGaugeCardImg.complete && liveGaugeCardImg.naturalWidth > 0) {
          fctx.drawImage(liveGaugeCardImg, rx, ry, rw, rh);
        }
      } else {
        const bgp = Number(prefs.dimBg) || 0;
        const cTop = bgp === 1 ? '#05070c' : (bgp === 3 ? '#22170e' : '#132038');
        const cBot = bgp === 1 ? '#000000' : (bgp === 3 ? '#06080e' : '#060a12');
        const cbg = fctx.createLinearGradient(rx, ry, rx, ry + rh);
        cbg.addColorStop(0, cTop); cbg.addColorStop(1, cBot);
        fctx.fillStyle = cbg; fctx.fillRect(rx, ry, rw, rh);
        const carDrawW = 140, carDrawH = Math.round(carDrawW * 450 / 640);
        const sCarMeta = getCarModelMeta();
        const sPaintMeta = getCarPaintMeta();
        if (sCarMeta.isBlank) {
          const ct = getCity();
          const alerts = getActiveCarAlerts();
          fctx.textAlign = 'center'; fctx.textBaseline = 'middle';
          fctx.fillStyle = '#ffffff'; fctx.font = '800 26px SensusPlayKR, Pretendard, sans-serif';
          fctx.fillText(`${Math.round(ct.temp)}° ${ct.sky}`, rcx, ry + 78);
          fctx.fillStyle = alerts.length ? '#f59e0b' : '#94a3b8';
          fctx.font = '700 13px SensusPlayKR, Pretendard, sans-serif';
          fctx.fillText(alerts.length ? `● ${alerts[0].label}` : '모든 도어 · 창문 정상', rcx, ry + 118);
        } else {
          let sCarImg = dimAssets.cars[sCarMeta.idx] || dimAssets.car;
          if (sPaintMeta.idx > 0) {
            const sKey = `${sCarMeta.idx}_p${sPaintMeta.idx}`;
            if (!dimAssets.paintCache[sKey]) {
              const im = new Image();
              im.onload = () => { dimAssets.paintCache[sKey] = im; renderDimCluster(); };
              im.src = `./assets/car${sCarMeta.slug}${sPaintMeta.slug}.png`;
              dimAssets.paintCache[sKey] = 'loading';
            }
            if (dimAssets.paintCache[sKey] && dimAssets.paintCache[sKey] !== 'loading') sCarImg = dimAssets.paintCache[sKey];
          }
          if (sCarImg && sCarImg.complete && sCarImg.naturalWidth > 0) {
            fctx.drawImage(sCarImg, rcx - Math.round(carDrawW / 2), ry + 48, carDrawW, carDrawH);
          }
        }
        const h1 = fctx.createLinearGradient(rx + 14, 0, rx + 158, 0);
        h1.addColorStop(0, 'rgba(30,45,66,0)'); h1.addColorStop(0.2, 'rgba(30,45,66,0.95)'); h1.addColorStop(0.8, 'rgba(30,45,66,0.95)'); h1.addColorStop(1, 'rgba(30,45,66,0)');
        fctx.fillStyle = h1;
        fctx.fillRect(rx + 14, ry + 168, 144, 1);
        fctx.fillRect(rx + 14, ry + 280, 144, 1);
        const v1 = fctx.createLinearGradient(0, ry + 194, 0, ry + 258);
        v1.addColorStop(0, 'rgba(30,45,66,0)'); v1.addColorStop(0.25, 'rgba(30,45,66,0.95)'); v1.addColorStop(0.75, 'rgba(30,45,66,0.95)'); v1.addColorStop(1, 'rgba(30,45,66,0)');
        fctx.fillStyle = v1;
        fctx.fillRect(rcx, ry + 194, 1, 64);
        fctx.textAlign = 'center'; fctx.textBaseline = 'middle';
        fctx.fillStyle = '#ffffff'; fctx.font = '700 28px Pretendard, sans-serif';
        fctx.fillText(String(Math.round(externalRangeKm)), rx + 44, ry + 214);
        fctx.fillText('12', rx + 128, ry + 214);
        fctx.fillStyle = '#94a3b8'; fctx.font = '600 12.5px Pretendard, sans-serif';
        fctx.fillText('km left', rx + 44, ry + 246);
        fctx.fillText('km/l', rx + 128, ry + 246);
        fctx.fillStyle = '#cbd5e1'; fctx.font = '700 13.5px Pretendard, sans-serif';
        fctx.fillText(externalRangeKm < 80 ? '● 연료 부족' : '평균 6.8 km/l', rcx, ry + 318);
      }
      fctx.restore();

      // Subtle fading 1px vertical seam at x=356
      const seam = fctx.createLinearGradient(0, 0, 0, 384);
      seam.addColorStop(0, 'rgba(29,43,64,0)'); seam.addColorStop(0.12, 'rgba(29,43,64,0.95)'); seam.addColorStop(0.88, 'rgba(29,43,64,0.95)'); seam.addColorStop(1, 'rgba(29,43,64,0)');
      fctx.fillStyle = seam; fctx.fillRect(356, 0, 1, 384);

      // Soft black outer vignette fade into Volvo dials (zero hard box borders)
      const fl = fctx.createLinearGradient(lx, 0, lx + 48, 0);
      fl.addColorStop(0, '#000000'); fl.addColorStop(1, 'rgba(0,0,0,0)');
      fctx.fillStyle = fl; fctx.fillRect(lx, 0, 48, 384);
      const fr = fctx.createLinearGradient(rx + rw - 56, 0, rx + rw, 0);
      fr.addColorStop(0, 'rgba(0,0,0,0)'); fr.addColorStop(1, '#000000');
      fctx.fillStyle = fr; fctx.fillRect(rx + rw - 56, 0, 56, 384);
      const ft = fctx.createLinearGradient(0, 0, 0, 22);
      ft.addColorStop(0, '#000000'); ft.addColorStop(1, 'rgba(0,0,0,0)');
      fctx.fillStyle = ft; fctx.fillRect(lx, 0, lw + rw, 22);
      const fb = fctx.createLinearGradient(0, 362, 0, 384);
      fb.addColorStop(0, 'rgba(0,0,0,0)'); fb.addColorStop(1, '#000000');
      fctx.fillStyle = fb; fctx.fillRect(lx, 362, lw + rw, 22);
    } else if (s.isMap) {
      if (prefs.dimKind !== 2) {
        drawRealisticKoreanMap(fctx, 40, 0, 560, 384, prefs.dimKind !== 1);
      } else {
        fctx.fillStyle = '#04060a';
        fctx.fillRect(0, 0, 640, 384);
        drawRealisticKoreanMap(fctx, 40, 0, 560, 384, true);
      }
      // Authentic display.c 4-edge black feather_rect_ex (zero hard top/bottom/side cutoff lines)
      const fl = fctx.createLinearGradient(40, 0, 84, 0);
      fl.addColorStop(0, '#000000'); fl.addColorStop(1, 'rgba(0,0,0,0)');
      fctx.fillStyle = fl; fctx.fillRect(40, 0, 44, 384);
      const fr = fctx.createLinearGradient(556, 0, 600, 0);
      fr.addColorStop(0, 'rgba(0,0,0,0)'); fr.addColorStop(1, '#000000');
      fctx.fillStyle = fr; fctx.fillRect(556, 0, 44, 384);
      const ft = fctx.createLinearGradient(0, 0, 0, 26);
      ft.addColorStop(0, '#000000'); ft.addColorStop(1, 'rgba(0,0,0,0)');
      fctx.fillStyle = ft; fctx.fillRect(40, 0, 560, 26);
      const fb = fctx.createLinearGradient(0, 358, 0, 384);
      fb.addColorStop(0, 'rgba(0,0,0,0)'); fb.addColorStop(1, '#000000');
      fctx.fillStyle = fb; fctx.fillRect(40, 358, 560, 26);
    }

    // --- Step B: display.c transform onto DU1 640×480 ---
    dctx.fillStyle = '#000000';
    dctx.fillRect(0, 0, DIM_DU_W, DIM_DU_H);
    if (s.isGauge || s.isMap) {
      if (s.isFitShrink || s.isUserZoom) {
        const sb = dimShrinkBox();
        dctx.drawImage(dimFrameCanvas, 0, 0, 640, 384, sb.left, sb.top, sb.dstW, sb.dstH);
        if (s.isMap && s.userScale < 100) {
          const fe = 10;
          const fL = dctx.createLinearGradient(sb.left, 0, sb.left + fe, 0);
          fL.addColorStop(0, '#000'); fL.addColorStop(1, 'rgba(0,0,0,0)');
          dctx.fillStyle = fL; dctx.fillRect(sb.left, sb.top, fe, sb.dstH);
          const fR = dctx.createLinearGradient(sb.left + sb.dstW - fe, 0, sb.left + sb.dstW, 0);
          fR.addColorStop(0, 'rgba(0,0,0,0)'); fR.addColorStop(1, '#000');
          dctx.fillStyle = fR; dctx.fillRect(sb.left + sb.dstW - fe, sb.top, fe, sb.dstH);
          const fT = dctx.createLinearGradient(0, sb.top, 0, sb.top + fe);
          fT.addColorStop(0, '#000'); fT.addColorStop(1, 'rgba(0,0,0,0)');
          dctx.fillStyle = fT; dctx.fillRect(sb.left, sb.top, sb.dstW, fe);
          const fB = dctx.createLinearGradient(0, sb.top + sb.dstH - fe, 0, sb.top + sb.dstH);
          fB.addColorStop(0, 'rgba(0,0,0,0)'); fB.addColorStop(1, '#000');
          dctx.fillStyle = fB; dctx.fillRect(sb.left, sb.top + sb.dstH - fe, sb.dstW, fe);
        }
      } else {
        dctx.drawImage(dimFrameCanvas, 0, 0, 640, 384, s.userOffX, s.top, 640, 384);
      }
    }

    // --- Step C: Authentic Volvo XC90 1440×540 Hardware Composite (IMG_4706.jpg / IMG_4713.jpg) ---
    ctx.fillStyle = '#030508';
    ctx.fillRect(0, 0, DIM_PANEL_W, DIM_PANEL_H);
    ctx.drawImage(dimDuCanvas, 0, 0, DIM_DU_W, DIM_DU_H, DIM_DU_X, 0, DIM_DU_W * DIM_DU_SCALE, DIM_PANEL_H);

    // Top & bottom subtle black fade bars matching Volvo DIM frame
    const topFade = ctx.createLinearGradient(0, 0, 0, 88);
    topFade.addColorStop(0, '#030508');
    topFade.addColorStop(0.68, 'rgba(3,5,8,0.92)');
    topFade.addColorStop(1, 'rgba(3,5,8,0)');
    ctx.fillStyle = topFade;
    ctx.fillRect(0, 0, DIM_PANEL_W, 88);

    const botFade = ctx.createLinearGradient(0, 452, 0, DIM_PANEL_H);
    botFade.addColorStop(0, 'rgba(3,5,8,0)');
    botFade.addColorStop(0.42, 'rgba(3,5,8,0.94)');
    botFade.addColorStop(1, '#030508');
    ctx.fillStyle = botFade;
    ctx.fillRect(0, 452, DIM_PANEL_W, DIM_PANEL_H - 452);

    // Off message
    if (!s.isGauge && !s.isMap) {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
      ctx.font = '600 22px SensusPlayKR, Pretendard, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('표시 꺼짐', DIM_PANEL_W / 2, DIM_PANEL_H / 2);
    }

    // Draw opaque Volvo XC90 Dynamic round dials OVER the curved map edges (zero numeral clipping!)
    const speedNum = Number(routeState.speed) || 58;
    const rpmVal = 1.1 + speedNum * 0.014;
    drawDial(ctx, 238, 270, 230, speedNum, 260, true);
    drawDial(ctx, 1202, 270, 230, rpmVal, 7, false);

    // Volvo authentic top status bar (2°C ❄ · low-beam · 3D wireframe car · / \ LKA · 10:42 PM)
    const ct = getCity();
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 24px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${Math.round(ct.temp)}°C`, 464, 34);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '600 18px Inter, sans-serif';
    ctx.fillText('❄', 524, 34);
    ctx.fillStyle = '#4ade80';
    ctx.font = '700 18px Inter, sans-serif';
    ctx.fillText('ED', 572, 34);
    drawVolvoOverheadCar(ctx, 720, 34);
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.82)';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(812, 46); ctx.lineTo(824, 22); ctx.moveTo(850, 46); ctx.lineTo(838, 22); ctx.stroke();
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(831, 46); ctx.lineTo(831, 22); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'right';
    ctx.font = '700 24px Inter, sans-serif';
    ctx.fillText(kstTime12Plain(), 978, 34);

    // Volvo authentic bottom odometer & range bar
    ctx.fillStyle = '#cbd5e1';
    ctx.textAlign = 'left';
    ctx.font = '600 19px Inter, sans-serif';
    ctx.fillText('904 km', 48, 514);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 19px SensusPlayKR, Pretendard, sans-serif';
    ctx.fillText('위치  ---', 494, 512);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#f1f5f9';
    ctx.font = '700 19px Inter, sans-serif';
    ctx.fillText(`→ ⛽ ${externalRangeKm} km`, 1392, 514);
    // ZERO debug guide lines rendered!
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

    const alerts = getActiveCarAlerts();
    const hasAlert = alerts.length > 0;
    const tyreAlerts = alerts.filter(a => a.group === 'tyres');
    const hasTyre = tyreAlerts.length > 0;
    const isBlank = !!getCarModelMeta().isBlank;
    const statusText = hasTyre
      ? `타이어 점검 · ${tyreAlerts.length}곳`
      : (!hasAlert ? '모든 도어 닫힘' : alerts.length === 1 ? alerts[0].label : `${alerts.length}곳 확인 필요`);

    if (isBlank) {
      const d = new Date();
      const wk = ['일요일','월요일','화요일','수요일','목요일','금요일','토요일'][d.getDay()];
      const wxIcon = city.sky.includes('비') ? 'rain' : (city.sky.includes('눈') ? 'snow' : (city.sky.includes('흐림') ? 'cloud' : (city.sky.includes('구름') ? 'partly' : (isDay ? 'sun' : 'moon'))));
      const wxSrc = `./assets/qml/${wxIcon}${isDay ? '-day' : ''}.png`;
      const dimModeTxt = !prefs.dimMapOn ? (prefs.dimGauge ? '12.3인치 차량 게이지' : '계기판 연동 대기') : (Number(prefs.dimSplit) === 1 ? '듀얼 분할 · 지도 + 미디어' : (Number(prefs.dimSplit) === 2 ? '듀얼 분할 · 지도 + 차량' : '12.3인치 전체 길안내'));
      return `<div class="lv-home is-blank">
        ${renderAmbientHtml()}
        ${hasAlert ? `<button class="lv-alarm" data-go-page="car"><span class="lv-alarm-dot"></span><span>${esc(statusText)} · 탭하여 확인</span>${ICONS.fwd}</button>` : ''}
        <div class="lv-top-row lv-blank-top">
          <div class="lv-blank-clock-grp">
            <span class="lv-clock js-lv-clock" id="spHomeClock">${kstTime()}</span>
            <span class="lv-blank-date-inline">${d.getMonth() + 1}월 ${d.getDate()}일 ${wk}</span>
          </div>
          <div class="lv-blank-top-right">
            <button class="lv-status-btn ${hasTyre ? 'tyre-warn' : ''}" data-go-page="car">
              <span class="lv-status-dot ${hasAlert ? 'warn' : ''}"></span>
              <span>${esc(hasTyre ? '타이어 점검' : statusText)}</span>
            </button>
            <button class="lv-gear-btn" data-go-page="setup" data-setup-tab="0" aria-label="설정"><img src="./assets/qml/sliders${isDay ? '-day' : ''}.png" alt="" style="width:18px;height:18px;display:block;" /></button>
          </div>
        </div>
        <div class="lv-blank-dual-hero">
          <button class="lv-bdh-cell" data-go-page="car">
            <span class="lv-bdh-k">주행 가능 거리 · 연비</span>
            <div class="lv-bdh-v"><strong class="tabular-nums">${externalRangeKm}</strong><span>km</span></div>
            <span class="lv-bdh-sub">평균 ${externalAvgKmL.toFixed(1)} km/L · 실시간 CAN</span>
          </button>
          <span class="lv-bdh-sep" aria-hidden="true"></span>
          <button class="lv-bdh-cell" data-go-page="weather">
            <div class="lv-bdh-k-row">
              <span class="lv-bdh-k">현재 위치 날씨 · ${esc(city.name.split(' ')[0])}</span>
              <img class="lv-bdh-wx-ico" src="${wxSrc}" alt="" />
            </div>
            <div class="lv-bdh-v"><strong class="tabular-nums">${Math.round(city.temp)}°</strong><span class="sky">${esc(city.sky)}</span></div>
            <span class="lv-bdh-sub">미세먼지 ${esc(city.pmText)} · GPS 실시간 기상</span>
          </button>
        </div>
        <div class="lv-blank-brief-grid">
          <button class="lv-blank-brief-card" data-go-page="fuel">
            <div class="top"><span>주변 최저가 · 최단 주유소</span><em class="tabular-nums">${cheapest ? `${Number(cheapest.distKm).toFixed(1)} km` : 'GPS'}</em></div>
            <div class="val sm">${cheapest ? esc(cheapest.name) : '반경 5km 주유소 조회'}</div>
            <div class="sub">${cheapest ? `${fmtWon(cheapest.price)} · ${esc(fuelLabel)}` : '탭하여 유종별 가격 · 거리 보기'}</div>
          </button>
          <button class="lv-blank-brief-card" data-shortcut="wheel">
            <div class="top"><span>계기판 · 순정 W-HUD</span><i class="lv-brief-dot ${prefs.dimMapOn ? 'on' : ''}"></i></div>
            <div class="val sm">${dimModeTxt}</div>
            <div class="sub">${prefs.hudOn ? 'W-HUD 길안내 켜짐' : 'W-HUD 꺼짐'} · 탭하여 설정</div>
          </button>
        </div>
        <div class="lv-dual-row lv-blank-cta">
          <button class="lv-cta-card primary" data-act="open-carplay">
            <div class="lv-cta-text">
              <strong class="lv-cta-title">${primaryTitle}</strong>
              <span class="lv-cta-sub">${primarySub}</span>
            </div>
            <span class="lv-cta-circle">${ICONS.fwd}</span>
          </button>
          <button class="lv-cta-card" data-go-page="car">
            <div class="lv-cta-text">
              <strong class="lv-cta-title">내 차 상태</strong>
              <span class="lv-cta-sub ${hasAlert ? 'warn' : ''}">${hasAlert ? '열림 · 점검 항목 확인' : '도어 · 창문 · 타이어 정상'}</span>
            </div>
            <span class="lv-cta-circle ghost">${ICONS.fwd}</span>
          </button>
        </div>
        ${prefs.shortcuts.length ? `<div class="lv-bar lv-blank-bar" style="grid-template-columns:repeat(${prefs.shortcuts.length},minmax(0,1fr));">
          ${prefs.shortcuts.map(id => {
            const m = SHORTCUT_META[id];
            const dot = id === 'wheel' && prefs.dimMapOn;
            return `<button class="lv-bar-item" data-shortcut="${id}">${dot ? '<span class="lv-bar-dot"></span>' : ''}${ICONS[m.icon]}<span>${esc(m.label)}</span></button>`;
          }).join('')}
        </div>` : ''}
      </div>`;
    }

    return `<div class="lv-home">
      ${renderAmbientHtml()}
      ${renderWallHtml(isDay)}
      ${hasAlert ? `<button class="lv-alarm" data-go-page="car"><span class="lv-alarm-dot"></span><span>${esc(statusText)} · 탭하여 확인</span>${ICONS.fwd}</button>` : ''}

      <div class="lv-top-row">
        <span class="lv-clock js-lv-clock" id="spHomeClock">${kstTime()}</span>
        <button class="lv-status-btn ${hasTyre ? 'tyre-warn' : ''}" data-go-page="car">
          <span class="lv-status-dot ${hasAlert ? 'warn' : ''}"></span>
          <span>${esc(statusText)}</span>
        </button>
        <button class="lv-gear-btn" data-go-page="setup" data-setup-tab="0" aria-label="설정"><img src="./assets/qml/sliders${isDay ? '-day' : ''}.png" alt="" style="width:18px;height:18px;display:block;" /></button>
      </div>

      ${(prefs.wantWeather || prefs.wantFuel) ? `<div class="lv-chip-row">
        ${prefs.wantWeather ? `<button class="lv-pill" data-go-page="weather">${ICONS.sun}<span>${city.temp.toFixed(1)}° ${esc(city.sky)} · 미세 ${esc(city.pmText)}</span></button>` : '<span></span>'}
        ${prefs.wantFuel && cheapest ? `<button class="lv-pill" data-go-page="fuel">${ICONS.fuel}<span>${esc(fuelLabel)} ${fmtWon(cheapest.price)}</span></button>` : ''}
      </div>` : ''}

      <div class="lv-car-stage" id="homeCarStage" role="button" tabindex="0" data-go-page="car" aria-label="내 차 상태 보기">
        ${renderVehicleHtml(isDay, prefs.welcomeLights, true)}
        ${noteText ? `<span class="lv-car-note">${esc(noteText)}</span>` : ''}
      </div>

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
    const wb = cloudFuelData && cloudFuelData.washBriefing;
    const srcLabel = cloudFuelData ? (cloudFuelData.source === 'opinet-live' ? '오피넷 공식' : '실시간 한국 유가') : '공식 클라우드';
    return `<div class="lv-subpage">
      ${subHead('주변 주유소')}
      <div class="lv-seg">${Object.entries(FUEL_TYPES).map(([k, v]) => `<button class="${prefs.fuelType === k ? 'active' : ''}" data-fuel-type="${k}">${esc(v.label)}</button>`).join('')}</div>
      <div class="lv-fuel-brief">
        <span><strong>${wb ? `세차 ${wb.score}점` : '세차 적합'}</strong> · ${esc(wb ? wb.summary : '강수 확률 낮음')}</span>
        <em>${esc(srcLabel)}</em>
      </div>
      <div class="lv-sub-scroll">
        <div class="lv-panel">${stations.map(s => `
          <div class="lv-fuel-row">
            <div class="lv-fuel-info">
              <strong>${esc(s.name)}</strong>
              <span class="lv-fuel-meta">${esc(s.brand)} · ${Number(s.distKm).toFixed(1)}km${s.savings50L >= 500 ? ` · 50L ${fmtWon(s.savings50L)} 절약` : ''}</span>
              ${(s.hasHighOctane || s.hasCarWash || s.isSelf) ? `<span class="lv-fuel-tags">${s.hasHighOctane ? '<i class="hi">고급유</i>' : ''}${s.hasCarWash ? '<i class="wash">세차</i>' : ''}${s.isSelf ? '<i>셀프</i>' : ''}</span>` : ''}
            </div>
            <div class="lv-fuel-right">
              <span class="lv-fuel-price">${fmtWon(s.price)}</span>
              <button class="lv-btn-sm" data-navi-station="${s.idx}">순정 내비</button>
              <button class="lv-btn-sm primary" data-route-station="${s.idx}">경로 안내</button>
            </div>
          </div>`).join('')}
        </div>
      </div>
    </div>`;
  }

  function renderCloud() {
    const pair = cloudState.pairCode || fallbackPairCode(getOrCreateDeviceId());
    const url = getCompanionUrl();
    const qrSvg = window.SensusQR
      ? window.SensusQR.toSvg(url, { margin: 4, fg: '#0f172a', bg: '#ffffff' })
      : '';
    return `<div class="lv-subpage lv-cloud-page">
      ${subHead('스마트폰 QR · 백업', 'car')}
      <div class="lv-cloud-hero">
        <div class="lv-qr-box" id="cloudQrSvg">${qrSvg}</div>
        <div class="lv-cloud-meta">
          <span class="lv-cloud-pill ${cloudState.connected ? 'ok' : ''}">${cloudState.connected ? '● 공식 클라우드 연동' : '● QR 스냅샷 모드'}</span>
          <strong class="lv-pair-code" id="cloudPairCode">${esc(pair)}</strong>
          <p>스마트폰 카메라로 QR을 스캔하면 도어 닫힘·주행거리·주차 위치·최저가 주유를 바로 확인할 수 있습니다.</p>
          <a class="lv-btn-sm primary lv-link-btn" id="btnOpenCompanion" href="${esc(url)}" target="_blank" rel="noopener">리모트 웹앱 열기</a>
        </div>
      </div>
      <div class="lv-panel lv-cloud-panel">
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>클라우드 설정 백업</strong><span>${cloudState.backupAt ? `저장됨 · ${esc(cloudState.backupAt)}` : '테마·바로가기·계기판 설정 1초 백업'}</span></div>
          <button class="lv-btn-sm primary" data-act="cloud-backup">현재 설정 백업</button>
        </div>
        <div class="lv-row">
          <div class="lv-row-title">코드로 1초 설정 복원</div>
          <div class="lv-cloud-input-row">
            <input type="text" id="inpRestoreCode" maxlength="7" value="${esc(cloudState.restoreCode || pair)}" placeholder="XXX-XXX" />
            <button class="lv-btn-sm" data-act="cloud-restore">1초 복원</button>
          </div>
        </div>
      </div>
    </div>`;
  }

  function renderCar() {
    const doorNames = { fl: '운전석', fr: '조수석', rl: '2열 좌', rr: '2열 우', trunk: '트렁크' };
    const winNames  = { fl: '운전석', fr: '조수석', rl: '2열 좌', rr: '2열 우', sunroof: '선루프' };
    const tyreNames = { fl: '전방 좌', fr: '전방 우', rl: '후방 좌', rr: '후방 우' };
    const openDoors = Object.entries(carZones.doors).filter(([, v]) => v).map(([k]) => doorNames[k]);
    const openWins  = Object.entries(carZones.windows).filter(([, v]) => v).map(([k]) => winNames[k]);
    const badTyres  = Object.entries(carZones.tyres).filter(([, v]) => v).map(([k]) => tyreNames[k]);
    const isDay = prefs.theme === 'day';
    const rowHtml = (name, detail, stateCls, extra = '') => `
      <div class="lv-ro-row">
        <div class="lv-ro-left">
          <i class="lv-ro-dot ${stateCls}"></i>
          <strong>${esc(name)}</strong>
        </div>
        <div class="lv-ro-right">
          <span class="lv-ro-val ${stateCls}">${esc(detail)}</span>
          ${extra}
        </div>
      </div>`;
    const carMeta = getCarModelMeta();
    const heroHtml = carMeta.isBlank
      ? `<div class="lv-blank-brief-grid" style="margin-bottom:12px;">
          <div class="lv-blank-brief-card">
            <span class="lv-blank-brief-lbl">주행 가능 거리</span>
            <strong class="lv-blank-brief-val">${externalRangeKm} km</strong>
            <span class="lv-blank-brief-sub">실시간 연료 · CAN 센서</span>
          </div>
          <div class="lv-blank-brief-card">
            <span class="lv-blank-brief-lbl">평균 연비 · 상태</span>
            <strong class="lv-blank-brief-val">${externalAvgKmL.toFixed(1)} km/L</strong>
            <span class="lv-blank-brief-sub">${badTyres.length || openDoors.length ? '점검 항목 있음' : '전 항목 정상'}</span>
          </div>
        </div>`
      : `<div class="lv-car360-stage lv-front-stage" id="carPageStage">
          ${renderWallHtml(isDay)}
          ${renderVehicleHtml(isDay, prefs.welcomeLights, true)}
          <span class="lv-car360-deg">내 볼보 ${esc(carMeta.label)} · 실시간 센서</span>
        </div>`;
    return `<div class="lv-subpage lv-car-page">
      ${subHead('내 차 상태')}
      ${heroHtml}
      <div class="lv-panel lv-car-readonly-panel">
        ${rowHtml('도어 · 트렁크', openDoors.length ? `열림: ${openDoors.join(', ')}` : '모두 닫힘', openDoors.length ? 'warn' : 'ok')}
        ${rowHtml('창문 · 선루프', openWins.length ? `열림: ${openWins.join(', ')}` : '모두 닫힘', openWins.length ? 'warn' : 'ok')}
        ${rowHtml('타이어 공기압', badTyres.length ? `점검: ${badTyres.join(', ')}` : '4륜 정상', badTyres.length ? 'bad' : 'ok')}
        ${rowHtml('외부 라이트 · 조도', isDay ? '주간 자동 (DRL)' : '켜짐 (야간·터널 자동)', isDay ? 'ok' : 'info')}
        ${rowHtml('주행 · 리모트', `${externalRangeKm} km · ${externalAvgKmL.toFixed(1)} km/L`, 'neutral', `<button class="lv-qr-mini-btn" data-go-page="cloud">QR 리모트</button>`)}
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
            <div class="lv-row-title">화면 화질</div>
            <div class="lv-seg">
              <button class="${androidRes === 720 ? 'active' : ''}" data-aa-res="720">표준 720p</button>
              <button class="${androidRes === 1080 ? 'active' : ''}" data-aa-res="1080">선명 1080p HD</button>
            </div>
          </div>
          <div class="lv-row">
            <div class="lv-row-title">주사율</div>
            <div class="lv-seg">
              <button class="${androidFps === 30 ? 'active' : ''}" data-aa-fps="30">30 fps</button>
              <button class="${androidFps === 60 ? 'active' : ''}" data-aa-fps="60">60 fps</button>
            </div>
          </div>
          <div class="lv-row">
            <div class="lv-row-title">음악 오디오 출력</div>
            <div class="lv-seg">
              <button class="${androidBtAudio === 1 ? 'active' : ''}" data-aa-bt="1">차량 블루투스 순정</button>
              <button class="${androidBtAudio === 0 ? 'active' : ''}" data-aa-bt="0">USB 직접 출력</button>
            </div>
          </div>
          <div class="lv-row">
            <div class="lv-row-title">길안내 음성 크기 (${androidGuidVol}%)</div>
            <div class="lv-seg">
              <button class="${androidGuidVol <= 85 ? 'active' : ''}" data-aa-gvol="70">작게</button>
              <button class="${androidGuidVol > 85 && androidGuidVol <= 115 ? 'active' : ''}" data-aa-gvol="100">보통</button>
              <button class="${androidGuidVol > 115 && androidGuidVol <= 145 ? 'active' : ''}" data-aa-gvol="130">크게</button>
              <button class="${androidGuidVol > 145 ? 'active' : ''}" data-aa-gvol="160">최대</button>
            </div>
          </div>
          <div class="lv-row">
            <div class="lv-row-title">안내 중 음악 줄임</div>
            <div class="lv-seg">
              <button class="${androidDuck === 0 ? 'active' : ''}" data-aa-duck="0">끄기</button>
              <button class="${androidDuck === 1 ? 'active' : ''}" data-aa-duck="1">약하게</button>
              <button class="${androidDuck === 2 ? 'active' : ''}" data-aa-duck="2">많이</button>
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
        <div class="lv-row">
          <div class="lv-row-title">버튼 터치음</div>
          <div class="lv-seg">
            ${['꺼짐', '작게', '보통', '크게'].map((lbl, i) => `<button class="${prefs.clickVol === i ? 'active' : ''}" data-click-vol="${i}">${lbl}</button>`).join('')}
          </div>
        </div>
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>웰컴 헤드램프</strong><span>대시보드 진입 시 LED 주간주행등 점등</span></div>
          <button class="lv-toggle ${prefs.welcomeLights ? 'on' : ''}" data-pref="welcomeLights"></button>
        </div>
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>날씨·시간대 분위기 배경</strong><span>맑음·흐림·비·눈·새벽·노을·야간 7가지 자동 연출</span></div>
          <button class="lv-toggle ${prefs.ambientOn ? 'on' : ''}" data-pref="ambientOn"></button>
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
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>시동 시 자동 실행</strong><span>시동 후 전체화면 자동 시작</span></div>
          <button class="lv-toggle ${prefs.autoBoot ? 'on' : ''}" data-pref="autoBoot"></button>
        </div>
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>스마트폰 자동 전환</strong><span>CarPlay · Android Auto 연결 시 바로 전체화면 표시</span></div>
          <button class="lv-toggle ${prefs.autoCarplay ? 'on' : ''}" data-pref="autoCarplay"></button>
        </div>
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>CarPlay 내 홈 버튼 <button type="button" class="lv-inline-reset" data-act="reset-pill">초기화</button></strong><span>하단 빈 공간 표시 · 길게 눌러 위치 이동</span></div>
          <button class="lv-toggle ${prefs.homePill ? 'on' : ''}" data-pref="homePill"></button>
        </div>
        ${prefs.ihuGen !== 30 ? `<div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>CarPlay 두 손가락 확대·축소</strong><span>${prefs.pinchOn ? '작동 중 (지도 핀치 줌 활성)' : '꺼짐 (단일 터치 모드)'}</span></div>
          <button class="lv-toggle ${prefs.pinchOn ? 'on' : ''}" data-pref="pinchOn"></button>
        </div>` : ''}
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>4분할 홈 실시간 CarPlay 미리보기</strong><span>홈 전환 시에도 영상 유지 (녹색·검정 화면 방지)</span></div>
          <button class="lv-toggle ${prefs.tilePreview ? 'on' : ''}" data-pref="tilePreview"></button>
        </div>
        <div class="lv-row">
          <div class="lv-row-title">CarPlay 화면 크기 <small>${prefs.carplaySize === 'full' ? '748×856 적용됨' : '748×480 순정'}</small></div>
          <div class="lv-seg">
            <button class="${prefs.carplaySize === 'full' ? 'active' : ''}" data-cpsize="full">9인치 전체화면</button>
            <button class="${prefs.carplaySize === 'oem' ? 'active' : ''}" data-cpsize="oem">순정 기본 크기</button>
          </div>
        </div>
        ${prefs.ihuGen === 30 ? `<div class="lv-row">
          <div class="lv-row-title">CarPlay 화질 · 프레임 <small>IHU 3.0 전용 · 재연결 시 적용</small></div>
          <div class="lv-seg">
            <button class="${prefs.picQuality30 === 0 ? 'active' : ''}" data-pic30="0">기본 30fps</button>
            <button class="${prefs.picQuality30 === 1 ? 'active' : ''}" data-pic30="1">60fps</button>
            <button class="${prefs.picQuality30 === 2 ? 'active' : ''}" data-pic30="2">고해상도</button>
          </div>
        </div>` : ''}
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>iPhone (CarPlay)</strong><span>${phoneMode === 'iphone' ? (prefs.carplaySize === 'full' ? '연결됨 · 준비 완료' : '재연결 필요') : '연결 대기 중'}</span></div>
          <span class="lv-status-badge ${phoneMode === 'iphone' ? '' : 'warn'}">${phoneMode === 'iphone' ? '연결됨' : '미연결'}</span>
        </div>
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>Android Auto</strong><span>${phoneMode === 'android' ? 'USB 연결됨' : (androidOn ? '활성화됨' : '자동 감지 대기')}</span></div>
          <button class="lv-btn-sm" data-go-page="android">열기</button>
        </div>
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>Sensus Play 종료</strong><span>앱을 닫고 순정 CarPlay 화면으로 복귀</span></div>
          <button class="lv-btn-sm" data-act="quit-sp">종료</button>
        </div>
      </div>`;
    } else if (setupTab === 3) {
      const subBar = `<div class="lv-subtabs" role="tablist" aria-label="계기판 세부 설정">
        <button type="button" class="${wheelSubTab === 0 ? 'active' : ''}" data-wheel-sub="0">지도 · 연동</button>
        <button type="button" class="${wheelSubTab === 1 ? 'active' : ''}" data-wheel-sub="1">화면 맞춤 · 배경</button>
      </div>`;
      if (wheelSubTab === 0) {
        body = `${subBar}<div class="lv-panel">
          <div class="lv-row lv-row-inline">
            <div class="lv-row-info"><strong>계기판 실시간 지도</strong><span>${prefs.dimMapOn ? '12.3인치 계기판 중앙에 투사 중' : '꺼짐'}</span></div>
            <button class="lv-toggle ${prefs.dimMapOn ? 'on' : ''}" data-pref="dimMapOn"></button>
          </div>
          <div class="lv-row">
            <div class="lv-row-title">계기판 분할화면 <small>좌 내비 · 우 뮤직/차량</small></div>
            <div class="lv-seg">
              <button class="${(prefs.dimSplit || 0) === 0 ? 'active' : ''}" data-dim-split="0">단독</button>
              <button class="${Number(prefs.dimSplit) === 1 ? 'active' : ''}" data-dim-split="1">뮤직자동</button>
              <button class="${Number(prefs.dimSplit) === 2 ? 'active' : ''}" data-dim-split="2">차량·날씨</button>
              <button class="${Number(prefs.dimSplit) === 3 ? 'active' : ''}" data-dim-split="3">대시보드</button>
            </div>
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
            <div class="lv-row-title">화면 크기 프리셋 <small>화면 맞춤에서 72~128% 조절</small></div>
            <div class="lv-seg">
              <button class="${prefs.dimScale < 100 || prefs.dimFit === 1 ? 'active' : ''}" data-dim-preset="88">축소 (88%)</button>
              <button class="${prefs.dimScale === 100 && prefs.dimFit === 0 ? 'active' : ''}" data-dim-preset="100">기본 (100%)</button>
              <button class="${prefs.dimScale > 100 ? 'active' : ''}" data-dim-preset="112">확대 (112%)</button>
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
            <div class="lv-row-info"><strong>볼보 순정 W-HUD 길안내</strong><span>${prefs.hudOn ? 'W-HUD 준비 완료 (AA · CarPlay 연동)' : 'W-HUD 꺼짐'}</span></div>
            <button class="lv-toggle ${prefs.hudOn ? 'on' : ''}" data-pref="hudOn"></button>
          </div>
          <div class="lv-row lv-row-inline">
            <div class="lv-row-info"><strong>지도 미사용 시 주행정보 표시</strong><span>주행 가능 거리 · 평균 연비 카드 표시</span></div>
            <button class="lv-toggle ${prefs.dimGauge ? 'on' : ''}" data-pref="dimGauge"></button>
          </div>
        </div>
        <p class="lv-note-text">8인치·12.3인치 자동 맞춤 · W-HUD는 장착 차량 3단계 안전검사 후 자동 동작합니다.<br/>뮤직자동: 음악 앱(멜론·지니·YT뮤직)은 확대, 내비는 차량·날씨로 전환합니다.</p>`;
      } else {
        const offY = Number(prefs.dimOffsetY) || 0;
        const offX = Number.isFinite(Number(prefs.dimOffsetX)) ? Math.round(Number(prefs.dimOffsetX)) : 0;
        const offTxt = (offY > 0 ? '+' : '') + offY + 'px';
        const offXTxt = (offX > 0 ? '+' : '') + offX + 'px';
        body = `${subBar}<div class="lv-panel lv-panel-compact">
          <div class="lv-row" style="padding:7px 12px;gap:5px">
            <div class="lv-row-title">화면 크기 (전체 공통) <small>72~128% · 기본 100% (±28%)</small></div>
            <div class="lv-stepper">
              <button type="button" data-dim-scale-step="-2" ${prefs.dimScale <= 72 ? 'disabled' : ''}>−</button>
              <strong class="tabular-nums">${prefs.dimScale}%</strong>
              <button type="button" data-dim-scale-step="2" ${prefs.dimScale >= 128 ? 'disabled' : ''}>+</button>
            </div>
          </div>
          <div class="lv-row lv-row-two" style="padding:7px 12px;gap:8px">
            <div class="lv-mini-col">
              <div class="lv-row-title">상하 위치</div>
              <div class="lv-stepper lv-stepper-sm">
                <button type="button" data-dim-oy-step="-4" ${offY <= -32 ? 'disabled' : ''}>위로</button>
                <strong class="tabular-nums">${offTxt}</strong>
                <button type="button" data-dim-oy-step="4" ${offY >= 40 ? 'disabled' : ''}>아래</button>
              </div>
            </div>
            <div class="lv-mini-col">
              <div class="lv-row-title">좌우 위치</div>
              <div class="lv-stepper lv-stepper-sm">
                <button type="button" data-dim-ox-step="-4" ${offX <= -36 ? 'disabled' : ''}>왼쪽</button>
                <strong class="tabular-nums">${offXTxt}</strong>
                <button type="button" data-dim-ox-step="4" ${offX >= 36 ? 'disabled' : ''}>오른쪽</button>
              </div>
            </div>
          </div>
          <div class="lv-row" style="padding:7px 12px;gap:5px">
            <div class="lv-row-title">계기판 차량 크기 <small>즉시 적용</small></div>
            <div class="lv-seg">
              <button class="${prefs.dimCarSize === 0 ? 'active' : ''}" data-dim-car="0">작게</button>
              <button class="${prefs.dimCarSize === 1 ? 'active' : ''}" data-dim-car="1">보통</button>
              <button class="${prefs.dimCarSize === 2 ? 'active' : ''}" data-dim-car="2">크게</button>
            </div>
          </div>
          <div class="lv-row" style="padding:7px 12px;gap:5px">
            <div class="lv-row-title">계기판 배경 <small>즉시 적용</small></div>
            <div class="lv-seg">
              <button class="${prefs.dimBg === 0 ? 'active' : ''}" data-dim-bg="0">기본</button>
              <button class="${prefs.dimBg === 1 ? 'active' : ''}" data-dim-bg="1">블랙</button>
              <button class="${prefs.dimBg === 2 ? 'active' : ''}" data-dim-bg="2">미드나잇</button>
              <button class="${prefs.dimBg === 3 ? 'active' : ''}" data-dim-bg="3">앰버</button>
              <button class="${prefs.dimBg === 4 ? 'active' : ''}" data-dim-bg="4">이미지</button>
            </div>
          </div>
          <div class="lv-row lv-row-inline" style="padding:7px 12px">
            <div class="lv-row-info"><strong>권장값 초기화</strong><span>크기 100% · 상하 0 · 좌우 0px · 기본 배경</span></div>
            <button type="button" class="lv-btn-sm" data-act="dim-tune-reset">초기화</button>
          </div>
        </div>`;
      }
    } else {
      const c = getCity();
      const cm = getCarModelMeta();
      const cp = getCarPaintMeta();
      body = `<div class="lv-panel">
        <div class="lv-row" style="padding:8px 12px;gap:5px">
          <div class="lv-row-title">내 차량 모델 <small>홈 · 계기판 · 리모트 연동</small></div>
          <div class="lv-seg">
            ${CAR_MODELS_META.map((m, i) => `<button type="button" class="${cm.idx === i ? 'active' : ''}" data-car-model="${i}">${m.short}</button>`).join('')}
          </div>
        </div>
        <div class="lv-row" style="padding:8px 12px;gap:5px">
          <div class="lv-row-title">차량 외장 색상 <small>${esc(cp.label)}</small></div>
          <div class="lv-seg">
            ${CAR_PAINTS_META.map((p, i) => `<button type="button" class="${cp.idx === i ? 'active' : ''}" data-car-paint="${i}"><i style="display:inline-block;width:9px;height:9px;border-radius:99px;background:${p.swatch};border:1px solid rgba(255,255,255,.35);margin-right:4px;vertical-align:-1px;"></i>${p.short}</button>`).join('')}
          </div>
        </div>
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>도어 · 창문 · 타이어 기준점</strong><span>${calibrated ? '정상 저장됨' : '재설정 필요'}</span></div>
          <button class="lv-btn-sm" data-act="calibrate-car">다시 저장</button>
        </div>
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>날씨 · 주유 지역</strong><span>${esc(c.name)}</span></div>
          <button class="lv-btn-sm" data-go-page="weather">변경</button>
        </div>
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>스마트폰 QR · 클라우드 백업</strong><span>${esc(cloudState.pairCode || '페어링 준비됨')} · 원격 명령·스냅샷</span></div>
          <button class="lv-btn-sm primary" data-go-page="cloud">열기</button>
        </div>
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>실시간 FPS · 지연시간 배지</strong><span>CarPlay 화면 우상단에 프레임·응답속도 표시</span></div>
          <button class="lv-toggle ${prefs.fpsBadge ? 'on' : ''}" data-pref="fpsBadge"></button>
        </div>
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>IHU 시스템 상태</strong><span>CPU 14% · RAM 여유 612MB(60%) · 저장 5920MB · ${prefs.ihuGen === 30 ? 'GL3' : 'EGL'}</span></div>
          <span class="lv-status-badge">정상</span>
        </div>
        <div class="lv-row lv-row-inline">
          <div class="lv-row-info"><strong>배포 채널 · HUD 연구 진단</strong><span>${esc(hudDiagMsg || '공식 · SPAppstore-KR · v2.3.1')}</span></div>
          <button class="lv-btn-sm" data-act="hud-diag">HUD 진단</button>
        </div>
      </div>`;
    }

    return `<div class="lv-subpage">
      ${subHead('설정')}
      <div class="lv-tabs">${tabLabels.map((l, i) => `<button class="lv-tab ${setupTab === i ? 'active' : ''}" data-setup-tab="${i}">${l}</button>`).join('')}</div>
      <div class="lv-sub-scroll">${body}</div>
    </div>`;
  }

  // --- Full-Screen 9" Apple CarPlay (748x856 Authentic Portrait UI) ---
  function renderCarPlay() {
    const nav = getNav();
    const mus = getMusic();
    const tr = TRACKS[trackIdx];
    const pct = Math.min(100, (mediaSec / tr.dur) * 100);
    const remSec = Math.max(0, tr.dur - mediaSec);
    const arrivalStr = fmtArrivalKst(routeState.etaMin || 18);
    const isLiked = !!likedTracks[trackIdx];

    const speedSign = `<div class="cp-speed-cluster">
      <div class="cp-limit-sign"><span>${routeState.limit || 60}</span></div>
      <div class="cp-gps-speed"><strong>${routeState.speed || 58}</strong><small>km/h</small></div>
    </div>`;

    const tmapTurnBox = (compact) => `<div class="cp-tmap-turn ${compact ? 'compact' : ''}" style="--tbg:${nav.turnBg};--tsub:${nav.turnSub};--ttxt:${nav.turnText};">
      <div class="cp-tmap-turn-main">
        <span class="cp-tmap-arrow">${turnSvg(routeState.arrow)}</span>
        <div class="cp-tmap-dist">
          <strong>${esc(routeState.dist)}</strong>
          <span>${esc(routeState.road)}</span>
        </div>
      </div>
      ${compact ? '' : `<div class="cp-tmap-turn-sub">
        <span class="cp-tmap-sub-tag">다음</span>
        <span class="cp-tmap-sub-ico">${turnSvg(routeState.nextArrow || '↑')}</span>
        <strong>${esc(routeState.nextDist || '1.2km')}</strong>
        <span class="cp-tmap-sub-road">${esc(routeState.nextRoad || '')}</span>
      </div>`}
    </div>`;

    let canvas = '';
    if (cpView === 'cp-dash') {
      canvas = `<div class="cp-dash-wrap">
        <div class="cp-dash-map" data-cp-view="cp-nav" role="button" tabindex="0" aria-label="TMAP 전체화면 열기">
          <canvas class="cp-live-map-canvas" width="520" height="320" data-cp-map="dash"></canvas>
          ${tmapTurnBox(true)}
          ${speedSign}
        </div>
        <div class="cp-dash-cards">
          <div class="cp-eta-card">
            <div class="cp-eta-card-top">
              <div>
                <div class="cp-eta-dest">${esc(routeState.name)}</div>
                <div class="cp-eta-meta"><strong>${esc(arrivalStr)}</strong> · ${esc(routeState.eta)}</div>
              </div>
              <button class="cp-nav-open-btn" data-cp-view="cp-nav">${esc(nav.short)}</button>
            </div>
            <div class="cp-dest-row">
              <button class="cp-dest-chip ${routeState.key === 'office' ? 'active' : ''}" data-dest="office">회사</button>
              <button class="cp-dest-chip ${routeState.key === 'home' ? 'active' : ''}" data-dest="home">자택</button>
              <button class="cp-dest-chip ${routeState.key === 'pangyo' ? 'active' : ''}" data-dest="pangyo">판교</button>
              <button class="cp-dest-chip ${routeState.key === 'fuel' ? 'active' : ''}" data-dest="fuel">주유소</button>
            </div>
          </div>
          <div class="cp-np-card" style="--maccent:${mus.accent};--mtxt:${mus.text};">
            <button class="cp-np-main" data-cp-view="cp-music">
              ${renderAlbumArtSvg(tr.artId, 'sm')}
              <div class="cp-m-info">
                <div class="cp-m-prov"><i style="background:${mus.accent}"></i>${esc(mus.label)}</div>
                <strong>${esc(tr.title)}</strong>
                <span>${esc(tr.artist)}</span>
              </div>
            </button>
            <div class="cp-m-ctrl">
              <button class="m-btn" data-m-act="prev" aria-label="이전 곡">${ICONS.prev}</button>
              <button class="m-btn play" data-m-act="play" aria-label="재생">${playing ? ICONS.pause : ICONS.play}</button>
              <button class="m-btn" data-m-act="next" aria-label="다음 곡">${ICONS.next}</button>
            </div>
            <div class="cp-np-prog"><div class="prog-bar"><div class="prog-fill js-cp-fill" style="width:${pct}%;"></div></div></div>
          </div>
        </div>
      </div>`;
    } else if (cpView === 'cp-nav') {
      canvas = `<div class="cp-nav-full">
        <canvas class="cp-live-map-canvas" width="520" height="540" data-cp-map="nav"></canvas>
        ${tmapTurnBox(false)}
        ${speedSign}
        <div class="cp-nav-top-right">
          <button class="cp-map-pill" data-act="cycle-dest">${esc(routeState.key === 'office' ? '회사' : routeState.key === 'home' ? '자택' : routeState.key === 'pangyo' ? '판교' : '주유소')} ▾</button>
          <button class="cp-map-circle ${navMuted ? 'muted' : ''}" data-act="toggle-mute" aria-label="음성 안내 전환">${navMuted
            ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
            : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.8 5.5a9.5 9.5 0 0 1 0 13"/></svg>'}</button>
        </div>
        <div class="cp-map-zoom">
          <button data-cp-app="toast:지도를 확대합니다." aria-label="확대">+</button>
          <button data-cp-app="toast:지도를 축소합니다." aria-label="축소">−</button>
          <button class="compass" data-cp-app="toast:3D 주행 방향 기준">3D</button>
        </div>
        <div class="cp-tmap-eta">
          <div class="cp-tmap-eta-info">
            <strong>${esc(arrivalStr)}</strong>
            <span>${esc(routeState.etaMin || 18)}분 · ${esc(routeState.etaKm || '8.6km')}</span>
          </div>
          <div class="cp-tmap-eta-btns">
            <button class="cp-eta-opt" data-act="cycle-dest">경로변경</button>
            <button class="cp-eta-end" data-cp-view="cp-dash">안내종료</button>
          </div>
        </div>
      </div>`;
    } else if (cpView === 'cp-music') {
      const tabs = [
        { id: 'now', label: '지금 재생 중' },
        { id: 'library', label: '보관함' },
        { id: 'top100', label: 'TOP100' },
        { id: 'rec', label: '추천' },
      ];
      let body = '';
      if (melonTab === 'now') {
        body = `<div class="cp-melon-now ios-np" style="background:radial-gradient(ellipse 90% 60% at 50% 24%, ${tr.glow || '#10b981'}38, transparent 70%);">
          <div class="cp-np-top-bar">
            <button class="cp-np-back" data-cp-view="cp-dash" aria-label="대시보드로">‹</button>
            <span class="cp-melon-tag" style="color:${mus.accent};margin:0;">${esc(mus.tag)}</span>
            <button class="cp-np-list-btn" data-melon-tab="top100">목록</button>
          </div>
          <div class="cp-np-art-center">${renderAlbumArtSvg(tr.artId, 'lg')}</div>
          <div class="cp-np-title-stack">
            <strong>${esc(tr.title)}</strong>
            <span>${esc(tr.artist)}</span>
          </div>
          <div class="cp-mf-controls melon">
            <button class="m-btn-plain" data-m-act="prev" aria-label="이전 곡">${ICONS.prev}</button>
            <button class="m-btn-plain play" data-m-act="play" aria-label="재생">${playing ? ICONS.pause : ICONS.play}</button>
            <button class="m-btn-plain" data-m-act="next" aria-label="다음 곡">${ICONS.next}</button>
          </div>
          <div class="cp-prog melon" style="width:100%;">
            <span class="js-cp-cur">${fmtTime(mediaSec)}</span>
            <div class="prog-bar"><div class="prog-fill js-cp-fill" style="width:${pct}%;"></div></div>
            <span class="js-cp-rem">-${fmtTime(remSec)}</span>
          </div>
          <div class="cp-np-icons-row">
            <button class="cp-np-mini-btn ${isLiked ? 'active' : ''}" data-act="toggle-like" aria-label="좋아요">
              <svg viewBox="0 0 24 24" fill="${isLiked ? '#ef4444' : 'none'}" stroke="${isLiked ? '#ef4444' : 'currentColor'}" stroke-width="2"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>
            </button>
            <button class="cp-np-mini-btn ${shuffleOn ? 'active-g' : ''}" data-act="toggle-shuffle" aria-label="셔플">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/></svg>
            </button>
            <button class="cp-np-mini-btn ${repeatOn ? 'active-g' : ''}" data-act="toggle-repeat" aria-label="반복">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>
            </button>
          </div>
        </div>`;
      } else {
        const list = melonTab === 'rec' ? [TRACKS[2], TRACKS[0], TRACKS[3], TRACKS[1]] : TRACKS;
        body = `<div class="cp-melon-list">
          ${list.map((t, idx) => {
            const realIdx = TRACKS.indexOf(t);
            const isAct = realIdx === trackIdx;
            return `<button class="cp-melon-row ${isAct ? 'active' : ''}" data-track-idx="${realIdx}">
              <span class="cp-mrank ${isAct ? 'on' : ''}">${idx + 1}</span>
              ${renderAlbumArtSvg(t.artId, 'xs')}
              <span class="cp-tname"><strong>${esc(t.title)}</strong><small>${esc(t.artist)}</small></span>
              <span class="cp-tdur">${isAct && playing ? '<span class="cp-eq"><i></i><i></i><i></i></span>' : fmtTime(t.dur)}</span>
            </button>`;
          }).join('')}
        </div>`;
      }

      canvas = `<div class="cp-music-full melon" style="--maccent:${mus.accent};--mtxt:${mus.text};--mbg:${tr.bg};--mglow:${tr.glow};">
        <div class="cp-melon-tabbar">
          ${tabs.map(tb => `<button class="cp-melon-tab ${melonTab === tb.id ? 'active' : ''}" data-melon-tab="${tb.id}">${esc(tb.label)}</button>`).join('')}
        </div>
        ${body}
      </div>`;
    } else if (cpView === 'cp-phone') {
      if (activeCall) {
        const isNum = /^[0-9*#]/.test(activeCall.name);
        const avInner = isNum
          ? '<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M20 15.5c-1.2 0-2.4-.2-3.5-.6-.4-.1-.8 0-1 .2l-2.2 2.2a15 15 0 0 1-6.6-6.6l2.2-2.2c.3-.3.4-.7.2-1-.4-1.1-.6-2.3-.6-3.5 0-.6-.4-1-1-1H4c-.6 0-1 .4-1 1 0 9.4 7.6 17 17 17 .6 0 1-.4 1-1v-3.5c0-.6-.4-1-1-1z"/></svg>'
          : esc(activeCall.name.slice(0, 1));
        canvas = `<div class="cp-call-live">
          <div class="cp-call-head">
            <div class="cp-call-avatar">${avInner}</div>
            <strong class="cp-call-name">${esc(activeCall.name)}</strong>
            <span class="cp-call-sub">${esc(activeCall.sub)} · CarPlay 핸즈프리</span>
            <span class="cp-call-timer js-call-timer">${activeCall.sec < 1 ? '연결 중...' : fmtTime(activeCall.sec)}</span>
          </div>
          <div class="cp-call-ctrls">
            <button class="cp-call-act ${activeCall.muted ? 'on' : ''}" data-phone-act="mute" aria-label="소리 끔">
              <span class="cp-call-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/>${activeCall.muted ? '<line x1="3" y1="3" x2="21" y2="21"/>' : ''}</svg></span>
              <small>${activeCall.muted ? '음소거됨' : '소리 끔'}</small>
            </button>
            <button class="cp-call-act" data-phone-act="to-keypad" aria-label="키패드">
              <span class="cp-call-ico"><svg viewBox="0 0 24 24" fill="currentColor"><circle cx="6" cy="5.5" r="1.8"/><circle cx="12" cy="5.5" r="1.8"/><circle cx="18" cy="5.5" r="1.8"/><circle cx="6" cy="11.5" r="1.8"/><circle cx="12" cy="11.5" r="1.8"/><circle cx="18" cy="11.5" r="1.8"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="12" cy="17.5" r="1.8"/><circle cx="18" cy="17.5" r="1.8"/></svg></span>
              <small>키패드</small>
            </button>
            <button class="cp-call-act ${activeCall.speaker ? 'on' : ''}" data-phone-act="speaker" aria-label="오디오 출력">
              <span class="cp-call-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg></span>
              <small>${activeCall.speaker ? '차량 스피커' : 'iPhone'}</small>
            </button>
            <button class="cp-call-act end" data-phone-act="hangup" aria-label="통화 종료">
              <span class="cp-call-ico"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 15.5c-2.6-2.2-5.7-3.5-9-3.5s-6.4 1.3-9 3.5a1.5 1.5 0 0 0-.2 2.2l1.6 1.7a1.5 1.5 0 0 0 2 .2l2.3-1.6a1.5 1.5 0 0 0 .6-1.2v-2.1a14 14 0 0 1 5.4 0v2.1c0 .5.2.9.6 1.2l2.3 1.6a1.5 1.5 0 0 0 2-.2l1.6-1.7a1.5 1.5 0 0 0-.2-2.2z"/></svg></span>
              <small>종료</small>
            </button>
          </div>
        </div>`;
      } else {
        const pTabs = [
          { id: 'favorites', label: '즐겨찾기' },
          { id: 'recents', label: '최근 통화' },
          { id: 'contacts', label: '연락처' },
          { id: 'keypad', label: '키패드' },
        ];
        let pBody = '';
        if (phoneTab === 'keypad') {
          const keys = [
            ['1', ''], ['2', 'ABC'], ['3', 'DEF'],
            ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'],
            ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'],
            ['*', ''], ['0', '+'], ['#', ''],
          ];
          pBody = `<div class="cp-keypad-wrap">
            <div class="cp-dial-bar">
              <span class="cp-dial-num ${dialNumber ? '' : 'empty'}">${esc(dialNumber ? fmtDial(dialNumber) : '번호 입력')}</span>
              <button class="cp-dial-back" data-dial-key="back" aria-label="지우기">⌫</button>
            </div>
            <div class="cp-key-grid">
              ${keys.map(([k, sub]) => `<button class="cp-key-btn" data-dial-key="${k}"><strong>${k}</strong><small>${sub || '&nbsp;'}</small></button>`).join('')}
            </div>
            <div class="cp-dial-foot">
              <button class="cp-dial-go" data-phone-act="dial-call" aria-label="전화 걸기">
                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 15.5c-1.2 0-2.4-.2-3.5-.6-.4-.1-.8 0-1 .2l-2.2 2.2a15 15 0 0 1-6.6-6.6l2.2-2.2c.3-.3.4-.7.2-1-.4-1.1-.6-2.3-.6-3.5 0-.6-.4-1-1-1H4c-.6 0-1 .4-1 1 0 9.4 7.6 17 17 17 .6 0 1-.4 1-1v-3.5c0-.6-.4-1-1-1z"/></svg>
                <span>통화 걸기</span>
              </button>
            </div>
          </div>`;
        } else {
          const list = phoneTab === 'favorites'
            ? PHONE_RECENTS.filter(r => r.fav)
            : phoneTab === 'contacts'
              ? [...PHONE_RECENTS].sort((a, b) => a.name.localeCompare(b.name, 'ko'))
              : PHONE_RECENTS;
          pBody = `<div class="cp-phone-list">
            ${list.map((r) => {
              const rIdx = PHONE_RECENTS.indexOf(r);
              return `<button class="cp-call-row" data-call-idx="${rIdx}">
                <span class="cp-call-av ${r.missed && phoneTab === 'recents' ? 'missed' : ''}">${esc(r.name.slice(0, 1))}</span>
                <span class="cp-call-meta">
                  <strong class="${r.missed && phoneTab === 'recents' ? 'missed' : ''}">${esc(r.name)}</strong>
                  <small>${phoneTab === 'recents' ? esc(`${r.dir} · ${r.num}`) : esc(`${r.label} · ${r.num}`)}</small>
                </span>
                <span class="cp-call-right">
                  ${phoneTab === 'recents' ? `<span>${esc(r.time)}</span>` : `<span class="cp-call-mini"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 15.5c-1.2 0-2.4-.2-3.5-.6-.4-.1-.8 0-1 .2l-2.2 2.2a15 15 0 0 1-6.6-6.6l2.2-2.2c.3-.3.4-.7.2-1-.4-1.1-.6-2.3-.6-3.5 0-.6-.4-1-1-1H4c-.6 0-1 .4-1 1 0 9.4 7.6 17 17 17 .6 0 1-.4 1-1v-3.5c0-.6-.4-1-1-1z"/></svg></span>`}
                </span>
              </button>`;
            }).join('')}
          </div>`;
        }
        canvas = `<div class="cp-phone-wrap">
          <div class="cp-phone-tabbar">
            ${pTabs.map(tb => `<button class="cp-phone-tab ${phoneTab === tb.id ? 'active' : ''}" data-phone-tab="${tb.id}">${esc(tb.label)}</button>`).join('')}
          </div>
          ${pBody}
        </div>`;
      }
    } else if (cpView === 'cp-msg') {
      const siriOrb = `<svg class="cp-siri-orb" viewBox="0 0 36 36" aria-hidden="true"><defs><radialGradient id="sr1" cx="35%" cy="30%" r="65%"><stop offset="0%" stop-color="#60a5fa"/><stop offset="50%" stop-color="#a855f7"/><stop offset="100%" stop-color="#ec4899"/></radialGradient></defs><circle cx="18" cy="18" r="16" fill="url(#sr1)" opacity="0.92"/><ellipse cx="18" cy="18" rx="12" ry="6" fill="none" stroke="#fff" stroke-width="1.6" opacity="0.8"/><ellipse cx="18" cy="18" rx="6" ry="12" fill="none" stroke="#67e8f9" stroke-width="1.4" opacity="0.75"/></svg>`;
      canvas = `<div class="cp-msg-wrap">
        <div class="cp-msg-head">
          <strong>메시지</strong>
          <button class="cp-msg-new" data-msg-act="new">새 메시지</button>
        </div>
        ${activeSiriMsg ? `<div class="cp-siri-sheet">
          <div class="cp-siri-top">
            ${siriOrb}
            <div class="cp-siri-title"><strong>${esc(activeSiriMsg.sender)}</strong><span>Siri 음성 안내 중</span></div>
          </div>
          <p class="cp-siri-text">"${esc(activeSiriMsg.text)}"</p>
          <div class="cp-siri-btns">
            <button class="cp-siri-btn primary" data-msg-act="reply">${activeSiriMsg.replied ? '답장 전송됨' : '운전 중 답장'}</button>
            <button class="cp-siri-btn" data-msg-act="close">닫기</button>
          </div>
        </div>` : `<div class="cp-msg-list">
          ${CARPLAY_MESSAGES.map((m, idx) => `<button class="cp-msg-row" data-msg-idx="${idx}">
            <span class="cp-msg-dot ${m.unread ? 'on' : ''}"></span>
            <span class="cp-call-av">${esc(m.sender.slice(0, 1))}</span>
            <span class="cp-call-meta">
              <strong>${esc(m.sender)}</strong>
              <small>${esc(m.text)}</small>
            </span>
            <span class="cp-msg-time">${esc(m.time)}</span>
          </button>`).join('')}
        </div>`}
      </div>`;
    } else {
      const items = [
        { lbl: 'TMAP',        sq: 'tmap',    act: 'nav:tmap' },
        { lbl: '멜론',        sq: 'melon',   act: 'mus:melon' },
        { lbl: '전화',        sq: 'phone',   act: 'view:cp-phone' },
        { lbl: '메시지',      sq: 'msg',     act: 'view:cp-msg' },
        { lbl: '카카오내비',  sq: 'kakao',   act: 'nav:kakao' },
        { lbl: '네이버지도',  sq: 'naver',   act: 'nav:naver' },
        { lbl: 'YT Music',    sq: 'ytmusic', act: 'mus:ytmusic' },
        { lbl: 'Spotify',     sq: 'spotify', act: 'mus:spotify' },
        { lbl: 'Apple Music', sq: 'apple',   act: 'mus:apple' },
        { lbl: '팟캐스트',    sq: 'podcast', act: 'podcast:open' },
        { lbl: 'Volvo',       sq: 'volvo',   act: 'tile:oem' },
        { lbl: 'Sensus Play', sq: 'sensus',  act: 'go:home' },
      ];
      canvas = `<div class="cp-apps-wrap">
        <div class="cp-apps-grid">${items.map(it => `<button class="cp-app-tile" data-cp-app="${esc(it.act)}">
          ${renderBrandSquircle(it.sq, 'lg')}
          <span>${esc(it.lbl)}</span>
        </button>`).join('')}</div>
        <div class="cp-page-dots" aria-hidden="true"><i class="on"></i><i></i></div>
      </div>`;
    }

    const navSqId = prefs.navProvider === 'kakao' ? 'kakao' : prefs.navProvider === 'naver' ? 'naver' : 'tmap';
    const musSqId = prefs.musicProvider === 'ytmusic' ? 'ytmusic' : prefs.musicProvider === 'spotify' ? 'spotify' : prefs.musicProvider === 'apple' ? 'apple' : prefs.musicProvider === 'podcast' ? 'podcast' : 'melon';

    return `<div class="cp-shell" style="position:relative;">
      ${renderFpsBadgeHtml()}
      ${prefs.pinchOn && prefs.ihuGen !== 30 && (cpView === 'cp-dash' || cpView === 'cp-nav') ? `<div class="cp-pinch-btns" title="핀치 줌 테스트"><button type="button" data-cp-zoom="-0.15">−</button><button type="button" data-cp-zoom="+0.15">+</button></div>` : ''}
      <div class="cp-canvas ${cpView}" ${cpMapZoom !== 1 ? `style="--cp-map-zoom:${cpMapZoom.toFixed(2)};"` : ''}>${canvas}</div>
      <div class="cp-dock">
        <div class="cp-dock-left">
          <button class="cp-dock-grid" data-cp-view="${cpView === 'cp-apps' ? 'cp-dash' : 'cp-apps'}" aria-label="CarPlay 홈 / 분할 대시보드">
            ${cpView === 'cp-apps'
              ? '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="11" height="18" rx="3"/><rect x="16" y="3" width="5" height="8" rx="2"/><rect x="16" y="13" width="5" height="8" rx="2"/></svg>'
              : '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="2.5" y="4" width="4.4" height="4.4" rx="1.2"/><rect x="9.8" y="4" width="4.4" height="4.4" rx="1.2"/><rect x="17.1" y="4" width="4.4" height="4.4" rx="1.2"/><rect x="2.5" y="10.2" width="4.4" height="4.4" rx="1.2"/><rect x="9.8" y="10.2" width="4.4" height="4.4" rx="1.2"/><rect x="17.1" y="10.2" width="4.4" height="4.4" rx="1.2"/><rect x="2.5" y="16.4" width="4.4" height="4.4" rx="1.2"/><rect x="9.8" y="16.4" width="4.4" height="4.4" rx="1.2"/><rect x="17.1" y="16.4" width="4.4" height="4.4" rx="1.2"/></svg>'}
          </button>
          <div class="cp-dock-status">
            <strong class="js-lv-clock">${kstTime()}</strong>
          </div>
        </div>
        <div class="cp-dock-apps">
          <button class="cp-dock-sq ${cpView === 'cp-nav' ? 'active' : ''}" data-cp-view="cp-nav" aria-label="내비게이션">${renderBrandSquircle(navSqId)}</button>
          <button class="cp-dock-sq ${cpView === 'cp-music' ? 'active' : ''}" data-cp-view="cp-music" aria-label="음악">${renderBrandSquircle(musSqId)}</button>
          <button class="cp-dock-sq ${cpView === 'cp-phone' ? 'active' : ''} ${activeCall ? 'calling' : ''}" data-cp-view="cp-phone" aria-label="전화">${renderBrandSquircle('phone')}</button>
          <button class="cp-dock-sq ${cpView === 'cp-msg' ? 'active' : ''}" data-cp-view="cp-msg" aria-label="메시지">${renderBrandSquircle('msg')}</button>
        </div>
        <div class="cp-dock-right">
          <div class="cp-dock-sig">
            <span class="cp-sig-bars"><i></i><i></i><i></i><i></i></span>
            <span class="cp-batt"><i></i></span>
          </div>
        </div>
      </div>
    </div>`;
  }

  // --- Volvo Sensus OEM 4-Tile Home (!plane.full) ---
  function renderTile() {
    const tr = TRACKS[trackIdx];
    const isDay = prefs.theme === 'day';
    const tileLiveOn = prefs.tilePreview && phoneMode === 'iphone';
    const tileSub = phoneMode === 'iphone'
      ? (prefs.dimMapOn ? 'Apple CarPlay 연결됨 · 계기판 지도 작동 중' : 'Apple CarPlay 연결됨 · 탭하여 열기')
      : phoneMode === 'android'
        ? 'Android Auto 연결됨 · 탭하여 열기'
        : '스마트폰을 연결하거나 탭하여 전체화면 열기';
    return `<div class="sensus-oem-home">
      <div class="oem-tile"><span>내비게이션</span><strong>${esc(routeState.name)} · ${esc(routeState.eta)}</strong></div>
      <div class="oem-tile"><span>미디어</span><strong>${esc(tr.title)} — ${esc(tr.artist)}</strong></div>
      <div class="oem-tile"><span>전화</span><strong>${phoneMode === 'iphone' ? 'iPhone 연결됨 (무선)' : phoneMode === 'android' ? 'Android 연결됨 (USB)' : '연결된 기기 없음'}</strong></div>
      <div class="oem-sp-tile" data-act="open-home" style="padding:0;overflow:hidden;position:relative;">
        <div class="oem-tile-banner">
          <img src="./assets/tile_icon.png" alt="" />
          <div style="min-width:0;"><strong>Sensus Play</strong><span>${tileSub}</span></div>
        </div>
        ${tileLiveOn ? `<div style="position:relative;flex:1;width:100%;min-height:170px;background:#0a101d;">
          ${renderMapSvg()}
          ${renderFpsBadgeHtml()}
          <button type="button" class="oem-tile-live-pill" data-act="open-home"><i></i>전체화면</button>
        </div>` : `<div style="position:relative;padding:10px 12px;display:flex;flex-direction:column;gap:8px;flex:1;">
          ${renderWallHtml(isDay)}
          <div class="oem-sp-top">
            <div class="oem-sp-clock js-lv-clock">${kstTime()}</div>
            ${!getCarModelMeta().isBlank ? `<div class="oem-sp-car">${renderVehicleHtml(isDay, prefs.welcomeLights)}</div>` : `<div style="text-align:right;"><strong style="font-size:18px;">${externalRangeKm} km</strong><div style="font-size:10px;color:var(--sp-text2);">주행 가능 · ${cityTempSafe()}</div></div>`}
          </div>
          <button class="oem-sp-btn" data-act="open-home">전체화면 열기</button>
        </div>`}
      </div>
    </div>`;
  }
  function cityTempSafe() { const c = getCity(); return `${c.temp.toFixed(1)}° ${c.sky}`; }

  function applyLiveQmlState(st) {
    if (!st || !st.ok) return;
    const prevToast = liveQmlState ? liveQmlState.lastToast : '';
    const prevClick = liveQmlState ? liveQmlState.clickSeq : 0;
    const prevFrame = liveQmlState ? liveQmlState.frameSeq : 0;
    liveQmlState = st;
    vState = st.vState || 'home';
    page = st.page || 'home';
    phoneMode = st.phoneMode || 'iphone';
    prefs.ihuGen = st.ihuGen === 30 ? 30 : 32;
    prefs.lookMode = [0, 1, 2].includes(st.look) ? st.look : 2;
    prefs.theme = st.day ? 'day' : 'night';
    prefs.accent = typeof st.accent === 'number' ? st.accent : prefs.accent;
    prefs.carModel = typeof st.carModel === 'number' ? st.carModel : prefs.carModel;
    prefs.carPaint = typeof st.carPaint === 'number' ? st.carPaint : prefs.carPaint;
    prefs.dimMapOn = !!st.dimMapOn;
    prefs.dimSplit = Number(st.dimSplit) || 0;
    prefs.dimKind = Number(st.dimKind) || 0;
    prefs.dimChip = Number(st.dimChip) || 0;
    prefs.dimScale = Number(st.dimScale) || 100;
    prefs.dimOffsetX = Number(st.dimOffsetX) || 0;
    prefs.dimOffsetY = Number(st.dimOffsetY) || 0;
    prefs.dimCarSize = Number(st.dimCarSize);
    prefs.dimBg = Number(st.dimBg) || 0;
    prefs.dimGauge = !!st.dimGauge;
    prefs.hudOn = !!st.hudOn;
    prefs.pinchOn = !!st.pinchOn;
    prefs.tilePreview = !!st.tilePreview;
    prefs.ambientOn = !!st.ambientOn;
    prefs.fpsBadge = !!st.fpsBadge;
    prefs.homePill = !!st.homePill;
    prefs.clickVol = Number(st.clickVol) || 0;
    if (st.zones) {
      for (const g of ['doors', 'windows', 'tyres']) {
        if (st.zones[g]) Object.assign(carZones[g], st.zones[g]);
      }
    }
    if (st.lastToast && st.lastToast !== prevToast) showToast(st.lastToast);
    if (st.clickSeq > prevClick && prefs.clickVol > 0) playTactileClick();
    if (st.frameDataUrl) {
      liveQmlImgUrl = st.frameDataUrl;
      renderViewport();
    } else if (st.frameSeq !== prevFrame) {
      liveQmlImgUrl = `/qml-sim/overlay.png?seq=${st.frameSeq}&t=${Date.now()}`;
      renderViewport();
    }
    const cKey = `${vState}|${phoneMode}|${prefs.ihuGen}|${prefs.theme}|${prefs.accent}|${prefs.carModel}|${prefs.carPaint}|${prefs.dimMapOn}|${prefs.dimSplit}|${prefs.dimKind}|${prefs.dimScale}|${prefs.dimOffsetX}|${prefs.dimOffsetY}|${prefs.dimCarSize}|${prefs.dimBg}|${prefs.dimGauge}|${prefs.hudOn}|${routeState.key}|${routeState.speed}|${trackIdx}|${st.weatherShort || ''}|${JSON.stringify(carZones)}`;
    if (cKey !== lastClusterKey) {
      lastClusterKey = cKey;
      syncScreens();
    }
    const wKey = `${liveQmlMode}|${hudPreset}|${prefs.hudOn}|${prefs.dimMapOn}`;
    if (wKey !== lastWhudStateKey) {
      lastWhudStateKey = wKey;
      updateWhudFromCluster();
    }
  }

  function scheduleQmlSettleFetch() {
    clearTimeout(qmlSettleTimer);
    qmlSettleTimer = setTimeout(async () => {
      if (!liveQmlMode || isPointerDown) return;
      try {
        const r = await fetch('/qml-sim/state?frame=1');
        if (r.ok) applyLiveQmlState(await r.json());
      } catch {}
    }, 150);
  }

  async function qmlControl(patch) {
    if (!liveQmlMode) return;
    try {
      const r = await fetch('/qml-sim/control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (r.ok) {
        applyLiveQmlState(await r.json());
        scheduleQmlSettleFetch();
      }
    } catch {}
  }

  async function qmlSendInput(payload) {
    if (!liveQmlMode) return;
    qmlInputChain = qmlInputChain.then(async () => {
      try {
        const r = await fetch('/qml-sim/input', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (r.ok) {
          applyLiveQmlState(await r.json());
          if (payload.type === 'tap' || payload.type === 'up') scheduleQmlSettleFetch();
        }
      } catch {}
    });
    return qmlInputChain;
  }

  function attachQmlPointerHandlers(el, isTile, fullOverlay) {
    let downPt = null;
    let downTime = 0;
    let dragMode = false;
    let longTimer = null;
    const toLocal = (e) => {
      const rect = el.getBoundingClientRect();
      const vw = 748;
      const vh = isTile ? 576 : 856;
      return {
        x: Math.max(0, Math.min(vw, ((e.clientX - rect.left) / rect.width) * vw)),
        y: Math.max(0, Math.min(vh, ((e.clientY - rect.top) / rect.height) * vh)),
      };
    };
    const inPill = (pt) => {
      if (!liveQmlState || !liveQmlState.homePill) return false;
      const px = (liveQmlState.pillX || 564) - 10;
      const py = (liveQmlState.pillY || 834) - 56;
      const pw = liveQmlState.pillW || 76;
      const ph = liveQmlState.pillH || 40;
      return pt.x >= px - 12 && pt.x <= px + pw + 12 && pt.y >= py - 12 && pt.y <= py + ph + 12;
    };
    el.onpointerdown = (e) => {
      const pt = toLocal(e);
      if (!fullOverlay && !isTile && !inPill(pt)) return;
      e.stopPropagation();
      e.preventDefault();
      isPointerDown = true;
      downPt = pt;
      downTime = Date.now();
      dragMode = false;
      try { el.setPointerCapture(e.pointerId); } catch {}
      clearTimeout(longTimer);
      if (!fullOverlay || inPill(pt)) {
        longTimer = setTimeout(() => {
          if (downPt && !dragMode) {
            dragMode = true;
            qmlSendInput({ type: 'down', x: downPt.x, y: downPt.y });
          }
        }, 320);
      }
    };
    el.onpointermove = (e) => {
      if (!downPt) return;
      const pt = toLocal(e);
      const dist = Math.hypot(pt.x - downPt.x, pt.y - downPt.y);
      if (!dragMode && dist > 6) {
        clearTimeout(longTimer);
        dragMode = true;
        qmlSendInput({ type: 'down', x: downPt.x, y: downPt.y });
      }
      if (dragMode) qmlSendInput({ type: 'move', x: pt.x, y: pt.y });
    };
    el.onpointerup = (e) => {
      if (!downPt) return;
      clearTimeout(longTimer);
      const pt = toLocal(e);
      const wasDrag = dragMode;
      downPt = null;
      dragMode = false;
      isPointerDown = false;
      if (wasDrag) qmlSendInput({ type: 'up', x: pt.x, y: pt.y });
      else qmlSendInput({ type: 'tap', x: pt.x, y: pt.y });
    };
    el.onpointercancel = () => {
      clearTimeout(longTimer);
      downPt = null;
      dragMode = false;
      isPointerDown = false;
    };
    el.onwheel = (e) => {
      if (!fullOverlay) return;
      e.preventDefault();
      const pt = toLocal(e);
      qmlSendInput({ type: 'wheel', x: pt.x, y: pt.y, deltaY: -Math.round(e.deltaY) });
    };
  }

  function paintCpMapCanvases(vp) {
    const canvases = vp.querySelectorAll('.cp-live-map-canvas');
    canvases.forEach(cv => {
      const mode = cv.dataset.cpMap || 'dash';
      const w = cv.width, h = cv.height;
      const cacheKey = `${mode}|${routeState.key}|${cpMapZoom.toFixed(2)}|${w}x${h}`;
      if (cpMapCache.key !== cacheKey || !cpMapCache.canvas) {
        const off = document.createElement('canvas');
        off.width = w; off.height = h;
        const octx = off.getContext('2d');
        if (cpMapZoom !== 1) {
          octx.save();
          octx.translate(w / 2, h * 0.62);
          octx.scale(cpMapZoom, cpMapZoom);
          octx.translate(-w / 2, -h * 0.62);
          drawRealisticKoreanMap(octx, 0, 0, w, h, false);
          octx.restore();
        } else {
          drawRealisticKoreanMap(octx, 0, 0, w, h, false);
        }
        cpMapCache = { key: cacheKey, canvas: off };
      }
      const ctx = cv.getContext('2d');
      ctx.drawImage(cpMapCache.canvas, 0, 0);
    });
  }

  function pillCssStyle(px, py) {
    const leftPct = (((px - 10) / 748) * 100).toFixed(3);
    const topPct = (((py - 56) / 856) * 100).toFixed(3);
    const wPct = ((76 / 748) * 100).toFixed(3);
    const hPct = ((40 / 856) * 100).toFixed(3);
    return `left:${leftPct}%;top:${topPct}%;width:${wPct}%;height:${hPct}%;`;
  }

  function bindFloatingHomePill(pillEl, vpEl) {
    if (!pillEl || !vpEl) return;
    let startClientX = 0, startClientY = 0;
    let startPillX = 564, startPillY = 834;
    let nextPillX = 564, nextPillY = 834;
    let holdTimer = null;
    let dragged = false;
    let activeId = null;

    pillEl.onpointerdown = (e) => {
      e.stopPropagation();
      e.preventDefault();
      activeId = e.pointerId;
      isPointerDown = true;
      isDraggingPill = false;
      dragged = false;
      startClientX = e.clientX;
      startClientY = e.clientY;
      startPillX = pillDragRef.x;
      startPillY = pillDragRef.y;
      nextPillX = startPillX;
      nextPillY = startPillY;
      try { pillEl.setPointerCapture(e.pointerId); } catch {}
      clearTimeout(holdTimer);
      holdTimer = setTimeout(() => {
        if (activeId !== null) {
          dragged = true;
          isDraggingPill = true;
          pillEl.classList.add('dragging');
        }
      }, 180);
    };

    pillEl.onpointermove = (e) => {
      if (activeId !== e.pointerId) return;
      const rect = vpEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dx748 = ((e.clientX - startClientX) / rect.width) * 748;
      const dy856 = ((e.clientY - startClientY) / rect.height) * 856;
      if (!dragged && Math.hypot(dx748, dy856) >= 5) {
        clearTimeout(holdTimer);
        dragged = true;
        isDraggingPill = true;
        pillEl.classList.add('dragging');
      }
      if (!dragged) return;
      // Clamp cleanly inside FULL_X=10..758, FULL_Y=56..912 for 76x40 pill
      nextPillX = Math.max(16, Math.min(676, Math.round(startPillX + dx748)));
      nextPillY = Math.max(62, Math.min(868, Math.round(startPillY + dy856)));
      const tx = ((nextPillX - startPillX) / 748) * 420.75;
      const ty = ((nextPillY - startPillY) / 856) * 481.5;
      pillEl.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
    };

    const finishDrag = (e) => {
      if (activeId === null || (e && e.pointerId !== undefined && e.pointerId !== activeId)) return;
      clearTimeout(holdTimer);
      try { pillEl.releasePointerCapture(activeId); } catch {}
      activeId = null;
      isPointerDown = false;
      const wasDragged = dragged;
      dragged = false;
      isDraggingPill = false;
      pillEl.classList.remove('dragging');
      if (!wasDragged) {
        // Clean tap -> instant return to Sensus Play Home
        if (liveQmlMode) qmlControl({ vState: 'home', page: 'home' });
        else { vState = 'home'; page = 'home'; syncScreens(); renderViewport(); }
        return;
      }
      pillDragRef = { x: nextPillX, y: nextPillY };
      prefs.pillX = nextPillX;
      prefs.pillY = nextPillY;
      savePrefs();
      pillEl.style.left = `${(((nextPillX - 10) / 748) * 100).toFixed(3)}%`;
      pillEl.style.top = `${(((nextPillY - 56) / 856) * 100).toFixed(3)}%`;
      pillEl.style.transform = '';
      if (liveQmlMode) {
        if (liveQmlState) { liveQmlState.pillX = nextPillX; liveQmlState.pillY = nextPillY; }
        fetch('/qml-sim/control', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pillX: nextPillX, pillY: nextPillY }),
        }).catch(() => {});
      }
    };
    pillEl.onpointerup = finishDrag;
    pillEl.onpointercancel = finishDrag;
  }

  function renderFloatingHomePill(vp) {
    const existing = document.getElementById('spFloatingHomePill');
    if (prefs.homePill === false) {
      if (existing) existing.remove();
      return;
    }
    const px = Number.isFinite(pillDragRef.x) ? pillDragRef.x : 564;
    const py = Number.isFinite(pillDragRef.y) ? pillDragRef.y : 834;
    if (existing) {
      if (!isDraggingPill) {
        existing.style.cssText = pillCssStyle(px, py);
      }
      return;
    }
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.id = 'spFloatingHomePill';
    pill.className = 'sp-floating-home-pill';
    pill.style.cssText = pillCssStyle(px, py);
    pill.title = '탭: 홈 복귀 · 드래그: 위치 이동';
    pill.setAttribute('aria-label', 'Sensus Play 홈으로 이동 (드래그로 위치 이동)');
    pill.innerHTML = '<i aria-hidden="true"></i><span>홈</span>';
    vp.appendChild(pill);
    bindFloatingHomePill(pill, vp);
  }

  function renderViewport() {
    const vp = document.getElementById('spViewport');
    if (!vp) return;
    if (liveQmlMode && liveQmlState) {
      const ls = liveQmlState.layoutState;
      const showCp = liveQmlState.showing || liveQmlState.androidShown;
      const imgSrc = liveQmlImgUrl || `/qml-sim/overlay.png?seq=${liveQmlState.frameSeq}`;
      if (ls === 4 && !showCp) {
        const existing = document.getElementById('qmlLiveFull');
        if (existing) {
          const im = existing.querySelector('img');
          if (im && im.getAttribute('src') !== imgSrc) im.src = imgSrc;
          return;
        }
        vp.innerHTML = `<div class="qml-live-wrap interactive" id="qmlLiveFull">
          <img class="qml-live-img" src="${imgSrc}" alt="Sensus Play 화면" draggable="false" />
        </div>`;
        const wrap = document.getElementById('qmlLiveFull');
        if (wrap) attachQmlPointerHandlers(wrap, false, true);
        return;
      }
      if (ls === 4 && showCp) {
        if (!isDraggingPill && Number.isFinite(liveQmlState.pillX) && Number.isFinite(liveQmlState.pillY)) {
          pillDragRef = { x: liveQmlState.pillX, y: liveQmlState.pillY };
        }
        vp.innerHTML = liveQmlState.androidShown ? renderAaPreview() : renderCarPlay();
        bindViewport(vp);
        paintCpMapCanvases(vp);
        renderFloatingHomePill(vp);
        return;
      }
      const existingTile = document.getElementById('qmlLiveTileInner');
      if (existingTile) {
        const im = existingTile.querySelector('img');
        if (im && im.getAttribute('src') !== imgSrc) im.src = imgSrc;
        return;
      }
      const tr = TRACKS[trackIdx];
      vp.innerHTML = `<div class="sensus-oem-home">
        <div class="oem-tile"><span>내비게이션</span><strong>${esc(routeState.name)} · ${esc(routeState.eta)}</strong></div>
        <div class="oem-tile"><span>미디어</span><strong>${esc(tr.title)} — ${esc(tr.artist)}</strong></div>
        <div class="oem-tile"><span>전화</span><strong>${phoneMode === 'iphone' ? 'iPhone 연결됨 (무선)' : phoneMode === 'android' ? 'Android 연결됨 (USB)' : '연결된 기기 없음'}</strong></div>
        <div class="qml-tile-slot" id="qmlLiveTile">
          ${liveQmlState.tileLive ? renderMapSvg() : ''}
          <div class="qml-live-wrap interactive" id="qmlLiveTileInner">
            <img class="qml-live-img" src="${imgSrc}" alt="4분할 화면" draggable="false" />
          </div>
        </div>
      </div>`;
      const ti = document.getElementById('qmlLiveTileInner');
      if (ti) attachQmlPointerHandlers(ti, true, true);
      return;
    }

    if (isPointerDown) { deferredRender = true; return; }
    if (!vp.dataset.ptrBound) {
      vp.dataset.ptrBound = '1';
      vp.addEventListener('pointerdown', () => { isPointerDown = true; });
      const endPtr = () => {
        if (!isPointerDown) return;
        isPointerDown = false;
        if (deferredRender) { deferredRender = false; renderViewport(); }
      };
      window.addEventListener('pointerup', endPtr);
      window.addEventListener('pointercancel', endPtr);
    }

    const prevScrollEl = vp.querySelector('.lv-sub-scroll');
    const prevScrollTop = prevScrollEl ? prevScrollEl.scrollTop : 0;
    const prevKey = vp.dataset.viewKey || '';
    const nextKey = `${vState}|${page}|${setupTab}`;
    vp.dataset.viewKey = nextKey;

    if (vState === 'tile') vp.innerHTML = renderTile();
    else if (vState === 'carplay') vp.innerHTML = (phoneMode === 'android' ? renderAaPreview() : renderCarPlay());
    else if (page === 'weather') vp.innerHTML = renderWeather();
    else if (page === 'fuel') vp.innerHTML = renderFuel();
    else if (page === 'car') vp.innerHTML = renderCar();
    else if (page === 'cloud') vp.innerHTML = renderCloud();
    else if (page === 'web') vp.innerHTML = renderWeb();
    else if (page === 'android') vp.innerHTML = renderAndroid();
    else if (page === 'aa') vp.innerHTML = renderAaPreview();
    else if (page === 'setup') vp.innerHTML = renderSetup();
    else if (page === 'game') vp.innerHTML = renderGame();
    else if (page === 'waiting') vp.innerHTML = renderWaiting();
    else vp.innerHTML = renderHome();
    bindViewport(vp);
    if (vState === 'carplay') {
      paintCpMapCanvases(vp);
      if (Number.isFinite(prefs.pillX) && Number.isFinite(prefs.pillY)) {
        pillDragRef = { x: prefs.pillX, y: prefs.pillY };
      }
      renderFloatingHomePill(vp);
    }
    if (prevKey === nextKey && prevScrollTop > 0) {
      const nextScrollEl = vp.querySelector('.lv-sub-scroll');
      if (nextScrollEl) nextScrollEl.scrollTop = prevScrollTop;
    }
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
        } else if (act === 'reset-pill') {
          pillDragRef = { x: 564, y: 834 };
          prefs.pillX = 564; prefs.pillY = 834; savePrefs();
          if (liveQmlMode) qmlControl({ resetPill: true });
          showToast('홈 버튼 위치가 기본값으로 초기화되었습니다.');
          return;
        } else if (act === 'cycle-dest') {
          const order = ['office', 'home', 'pangyo'];
          const nextKey = order[(order.indexOf(routeState.key) + 1) % order.length];
          routeState = { ...ROUTES[nextKey], key: nextKey };
          showToast(`${routeState.name} 경로로 변경했습니다.`);
        } else if (act === 'toggle-mute') {
          navMuted = !navMuted;
          showToast(navMuted ? '음성 안내 음소거' : '음성 안내 켜짐');
        } else if (act === 'toggle-like') {
          likedTracks[trackIdx] = !likedTracks[trackIdx];
        } else if (act === 'toggle-shuffle') {
          shuffleOn = !shuffleOn;
        } else if (act === 'toggle-repeat') {
          repeatOn = !repeatOn;
        } else if (act === 'clear-zones') {
          for (const g of Object.keys(carZones)) for (const k of Object.keys(carZones[g])) carZones[g][k] = false;
          cloudPushSnapshot();
          showToast('모든 차량 상태가 정상으로 복원되었습니다.');
        } else if (act === 'calibrate-car') {
          calibrated = true;
          for (const g of Object.keys(carZones)) for (const k of Object.keys(carZones[g])) carZones[g][k] = false;
          showVehicleOnlyTip(el, '실제 차량(IHU) 연동 시 CAN 버스 센서 기준점을 저장합니다 (시뮬레이터 초기화 완료).');
        } else if (act === 'toggle-aa') {
          androidOn = !androidOn;
        } else if (act === 'toggle-aa-map') {
          androidDimMap = !androidDimMap;
        } else if (act === 'quit-sp') {
          vState = 'tile';
          showToast('Sensus Play를 종료하고 순정 Sensus 화면으로 복귀했습니다.');
        } else if (act === 'reset-game') {
          resetLights();
        } else if (act === 'cloud-backup') {
          cloudBackupProfile();
          return;
        } else if (act === 'cloud-restore') {
          const inp = document.getElementById('inpRestoreCode');
          cloudRestoreProfile(inp ? inp.value : '');
          return;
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
    vp.querySelectorAll('[data-click-vol]').forEach(el => {
      el.onclick = () => { prefs.clickVol = Number(el.dataset.clickVol); savePrefs(); playTactileClick(); renderViewport(); };
    });
    vp.querySelectorAll('[data-toggle-zone]').forEach(el => {
      el.onclick = () => {
        const [grp, key] = el.dataset.toggleZone.split(':');
        if (!carZones[grp]) return;
        carZones[grp][key] = !carZones[grp][key];
        cloudPushSnapshot();
        syncScreens(); renderViewport();
      };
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
        el.classList.toggle('on', !!prefs[k]);
        savePrefs();
        const needsCluster = ['dimMapOn', 'dimGauge', 'hudOn', 'ambientOn', 'welcomeLights'].includes(k);
        const needsRerender = ['dimMapOn', 'dimGauge', 'hudOn', 'tilePreview', 'homePill', 'fpsBadge', 'wantWeather', 'wantFuel', 'pinchOn'].includes(k);
        if (k === 'hudOn') updateWhudFromCluster();
        if (needsCluster) requestAnimationFrame(() => syncScreens());
        if (needsRerender) {
          clearTimeout(prefRenderTimer);
          prefRenderTimer = setTimeout(() => renderViewport(), 165);
        }
      };
    });
    vp.querySelectorAll('[data-pic30]').forEach(el => {
      el.onclick = () => { prefs.picQuality30 = Number(el.dataset.pic30); savePrefs(); renderViewport(); };
    });
    vp.querySelectorAll('[data-cp-zoom]').forEach(el => {
      el.onclick = (e) => {
        e.stopPropagation();
        cpMapZoom = Math.max(0.85, Math.min(1.6, +(cpMapZoom + Number(el.dataset.cpZoom)).toFixed(2)));
        showToast(`CarPlay 핀치 줌: ${Math.round(cpMapZoom * 100)}%`);
        renderViewport();
      };
    });
    vp.querySelectorAll('[data-navi-station]').forEach(el => {
      el.onclick = (e) => {
        e.stopPropagation();
        const s = getStations()[Number(el.dataset.naviStation)] || getStations()[0];
        if (s) showToast(`순정 내비 목적지 전송됨: ${s.name}`);
      };
    });
    const hudDiagBtn = vp.querySelector('[data-act="hud-diag"]');
    if (hudDiagBtn) {
      hudDiagBtn.onclick = () => {
        hudDiagMsg = '실제 차량(IHU) 연동 시에만 제공 — 차량 USB에 HUD 진단 덤프 생성';
        showVehicleOnlyTip(hudDiagBtn, hudDiagMsg);
        renderViewport();
      };
    }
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
    vp.querySelectorAll('[data-dim-split]').forEach(el => {
      el.onclick = () => { prefs.dimSplit = Number(el.dataset.dimSplit); prefs.dimMapOn = true; dimCal.previewMode = 'auto'; savePrefs(); syncScreens(); renderViewport(); };
    });
    vp.querySelectorAll('[data-dim-fit]').forEach(el => {
      el.onclick = () => { prefs.dimFit = Number(el.dataset.dimFit); savePrefs(); syncScreens(); renderViewport(); };
    });
    vp.querySelectorAll('[data-dim-chip]').forEach(el => {
      el.onclick = () => { prefs.dimChip = Number(el.dataset.dimChip); savePrefs(); renderViewport(); };
    });
    vp.querySelectorAll('[data-wheel-sub]').forEach(el => {
      el.onclick = () => { wheelSubTab = Number(el.dataset.wheelSub); renderViewport(); };
    });
    vp.querySelectorAll('[data-dim-preset]').forEach(el => {
      el.onclick = () => {
        const s = Number(el.dataset.dimPreset);
        prefs.dimScale = s;
        prefs.dimFit = s < 100 ? 1 : 0;
        dimCal.previewMode = 'auto';
        savePrefs(); syncScreens(); renderViewport();
      };
    });
    vp.querySelectorAll('[data-dim-scale-step]').forEach(el => {
      el.onclick = () => {
        const next = Math.max(72, Math.min(128, (prefs.dimScale || 100) + Number(el.dataset.dimScaleStep)));
        prefs.dimScale = next;
        prefs.dimFit = next < 100 ? 1 : 0;
        dimCal.previewMode = 'auto';
        savePrefs(); syncScreens(); renderViewport();
      };
    });
    vp.querySelectorAll('[data-dim-oy-step]').forEach(el => {
      el.onclick = () => {
        const next = Math.max(-32, Math.min(40, (prefs.dimOffsetY || 0) + Number(el.dataset.dimOyStep)));
        prefs.dimOffsetY = next;
        savePrefs(); syncScreens(); renderViewport();
      };
    });
    vp.querySelectorAll('[data-dim-ox-step]').forEach(el => {
      el.onclick = () => {
        const cur = Number.isFinite(Number(prefs.dimOffsetX)) ? Number(prefs.dimOffsetX) : 0;
        const next = Math.max(-36, Math.min(36, cur + Number(el.dataset.dimOxStep)));
        prefs.dimOffsetX = Math.round(next / 2) * 2;
        savePrefs(); syncScreens(); renderViewport();
      };
    });
    vp.querySelectorAll('[data-car-model]').forEach(el => {
      el.onclick = () => {
        prefs.carModel = Number(el.dataset.carModel);
        savePrefs();
        cloudPushSnapshot();
        syncScreens();
        renderViewport();
      };
    });
    vp.querySelectorAll('[data-car-paint]').forEach(el => {
      el.onclick = () => {
        prefs.carPaint = Number(el.dataset.carPaint);
        savePrefs();
        cloudPushSnapshot();
        syncScreens();
        renderViewport();
      };
    });
    vp.querySelectorAll('[data-dim-car]').forEach(el => {
      el.onclick = () => {
        prefs.dimCarSize = Number(el.dataset.dimCar);
        savePrefs(); syncScreens(); renderViewport();
      };
    });
    vp.querySelectorAll('[data-dim-bg]').forEach(el => {
      el.onclick = () => { prefs.dimBg = Number(el.dataset.dimBg); savePrefs(); syncScreens(); renderViewport(); };
    });
    const dimResetBtn = vp.querySelector('[data-act="dim-tune-reset"]');
    if (dimResetBtn) {
      dimResetBtn.onclick = () => {
        prefs.dimScale = 100;
        prefs.dimOffsetY = 0;
        prefs.dimOffsetX = 0;
        prefs.dimCarSize = 1;
        prefs.dimBg = 0;
        prefs.dimSplit = 0;
        prefs.dimFit = 0;
        dimCal.previewMode = 'auto';
        savePrefs(); syncScreens(); renderViewport();
        showToast('계기판 화면 맞춤을 권장값으로 초기화했습니다.');
      };
    }
    vp.querySelectorAll('[data-city]').forEach(el => {
      el.onclick = () => {
        prefs.cityId = el.dataset.city;
        savePrefs();
        renderViewport();
        fetchLiveWeather();
      };
    });
    vp.querySelectorAll('[data-fuel-type]').forEach(el => {
      el.onclick = () => { prefs.fuelType = el.dataset.fuelType; savePrefs(); renderViewport(); cloudFetchFuel(); };
    });
    vp.querySelectorAll('[data-route-station]').forEach(el => {
      el.onclick = () => {
        const s = getStations().find(x => String(x.idx) === el.dataset.routeStation);
        if (!s) return;
        const mins = Math.max(3, Math.round(s.distKm * 3));
        const kmStr = `${Number(s.distKm).toFixed(1)}km`;
        routeState = {
          key: 'fuel',
          name: s.name,
          dist: kmStr,
          turnLabel: '우회전',
          nextDist: '300m',
          nextRoad: '주유소 진입',
          road: `${s.brand} · ${fmtWon(s.price)}`,
          etaMin: mins,
          etaKm: kmStr,
          eta: `${mins}분 · ${kmStr}`,
          limit: 60, speed: 48, arrow: '↱', nextArrow: '↱',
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
    vp.querySelectorAll('[data-aa-res]').forEach(el => {
      el.onclick = () => { androidRes = Number(el.dataset.aaRes); renderViewport(); };
    });
    vp.querySelectorAll('[data-aa-fps]').forEach(el => {
      el.onclick = () => { androidFps = Number(el.dataset.aaFps); renderViewport(); };
    });
    vp.querySelectorAll('[data-aa-bt]').forEach(el => {
      el.onclick = () => { androidBtAudio = Number(el.dataset.aaBt); renderViewport(); };
    });
    vp.querySelectorAll('[data-aa-gvol]').forEach(el => {
      el.onclick = () => { androidGuidVol = Number(el.dataset.aaGvol); renderViewport(); };
    });
    vp.querySelectorAll('[data-aa-duck]').forEach(el => {
      el.onclick = () => { androidDuck = Number(el.dataset.aaDuck); renderViewport(); };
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
          if (s) {
            const mins = Math.max(3, Math.round(s.distKm * 3));
            const kmStr = `${s.distKm.toFixed(1)}km`;
            routeState = { key: 'fuel', name: s.name, dist: kmStr, turnLabel: '우회전', nextDist: '300m', nextRoad: '주유소 진입', road: s.brand, etaMin: mins, etaKm: kmStr, eta: `${mins}분 · ${kmStr}`, limit: 60, speed: 48, arrow: '↱', nextArrow: '↱' };
          }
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
    vp.querySelectorAll('[data-melon-tab]').forEach(el => {
      el.onclick = () => { melonTab = el.dataset.melonTab; renderViewport(); };
    });
    vp.querySelectorAll('[data-phone-tab]').forEach(el => {
      el.onclick = () => { phoneTab = el.dataset.phoneTab; renderViewport(); };
    });
    vp.querySelectorAll('[data-call-idx]').forEach(el => {
      el.onclick = () => {
        const r = PHONE_RECENTS[Number(el.dataset.callIdx)];
        if (!r) return;
        activeCall = { name: r.name, sub: r.num, sec: 1, muted: false, speaker: true };
        renderViewport();
      };
    });
    vp.querySelectorAll('[data-dial-key]').forEach(el => {
      el.onclick = () => {
        const k = el.dataset.dialKey;
        if (k === 'back') dialNumber = dialNumber.slice(0, -1);
        else if (dialNumber.length < 13) dialNumber += k;
        renderViewport();
      };
    });
    vp.querySelectorAll('[data-phone-act]').forEach(el => {
      el.onclick = () => {
        const a = el.dataset.phoneAct;
        if (a === 'dial-call') {
          if (!dialNumber) { showToast('전화번호를 입력해 주세요.'); return; }
          activeCall = { name: maskDialForCall(dialNumber), sub: '가상 통화 체험 · 실제 발신 안 됨', sec: 1, muted: false, speaker: true };
        } else if (a === 'mute' && activeCall) {
          activeCall.muted = !activeCall.muted;
        } else if (a === 'speaker' && activeCall) {
          activeCall.speaker = !activeCall.speaker;
        } else if (a === 'to-keypad') {
          activeCall = null; phoneTab = 'keypad';
        } else if (a === 'hangup') {
          activeCall = null;
          showToast('통화를 종료했습니다.');
        }
        renderViewport();
      };
    });
    vp.querySelectorAll('[data-msg-idx]').forEach(el => {
      el.onclick = () => {
        const idx = Number(el.dataset.msgIdx);
        const m = CARPLAY_MESSAGES[idx];
        if (!m) return;
        m.unread = false;
        activeSiriMsg = { idx, sender: m.sender, text: m.text, replied: false };
        renderViewport();
      };
    });
    vp.querySelectorAll('[data-msg-act]').forEach(el => {
      el.onclick = () => {
        const a = el.dataset.msgAct;
        if (a === 'new') {
          activeSiriMsg = { idx: -1, sender: 'Siri', text: '누구에게 어떤 메시지를 보낼까요?', replied: false };
        } else if (a === 'reply' && activeSiriMsg) {
          activeSiriMsg.replied = true;
          showToast('"운전 중이라 도착 후 연락드리겠습니다." 전송됨');
        } else if (a === 'close') {
          activeSiriMsg = null;
        }
        renderViewport();
      };
    });
    vp.querySelectorAll('[data-cp-app]').forEach(el => {
      el.onclick = () => {
        const [kind, val] = el.dataset.cpApp.split(':');
        if (kind === 'nav') { prefs.navProvider = val; savePrefs(); cpView = 'cp-nav'; }
        else if (kind === 'mus') { prefs.musicProvider = val; savePrefs(); melonTab = 'now'; cpView = 'cp-music'; }
        else if (kind === 'podcast') { prefs.musicProvider = 'podcast'; savePrefs(); melonTab = 'now'; cpView = 'cp-music'; }
        else if (kind === 'view') { cpView = val; if (val === 'cp-msg') activeSiriMsg = null; }
        else if (kind === 'tile') { vState = 'tile'; }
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
      renderSensusChrome();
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
    getDimCalibration() { return { ...dimCal, clearance: computeDimClearance() }; },
    setDimCalibration(patch = {}) {
      for (const k of ['gaugeLeft', 'carW', 'carY', 'bgMode', 'bgStyle', 'bgFade', 'safeX', 'safeY', 'duTop', 'shrinkBx', 'shrinkBy', 'shrinkBh', 'gradSide', 'gradTop']) {
        if (typeof patch[k] === 'number' && Number.isFinite(patch[k])) dimCal[k] = Math.round(patch[k]);
      }
      if (typeof patch.bgC1 === 'string' && /^#[0-9a-fA-F]{6}$/.test(patch.bgC1)) dimCal.bgC1 = patch.bgC1.toLowerCase();
      if (typeof patch.bgC2 === 'string' && /^#[0-9a-fA-F]{6}$/.test(patch.bgC2)) dimCal.bgC2 = patch.bgC2.toLowerCase();
      if (typeof patch.previewMode === 'string') dimCal.previewMode = patch.previewMode;
      if (typeof patch.showGuides === 'boolean') dimCal.showGuides = patch.showGuides;
      if (typeof patch.doorPreview === 'boolean') dimCal.doorPreview = patch.doorPreview;
      if (typeof patch.customBgUrl === 'string') {
        if (!patch.customBgUrl) { dimAssets.customBg = null; renderDimCluster(); }
        else if (patch.customBgUrl !== dimCal.customBgUrl) {
          dimCal.customBgUrl = patch.customBgUrl;
          const im = new Image();
          im.onload = () => { dimAssets.customBg = im; renderDimCluster(); };
          im.src = patch.customBgUrl;
        }
      }
      const touchesBg = ['bgMode', 'bgStyle', 'bgC1', 'bgC2', 'bgFade', 'customBgUrl'].some(k => k in patch);
      if (touchesBg && prefs.dimBg !== 0) { prefs.dimBg = 0; savePrefs(); }
      if (patch.dimFit === 0 || patch.dimFit === 1) { prefs.dimFit = patch.dimFit; savePrefs(); }
      renderDimCluster();
      if (vState === 'home' && page === 'setup' && setupTab === 3) renderViewport();
      return { ...dimCal, clearance: computeDimClearance() };
    },
    computeDimClearance,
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

  function mountHardwareStage() {
    const screenEl = document.querySelector('.sensus-screen');
    if (!screenEl) return;
    if (!screenEl.querySelector('.sensus-stage-768')) {
      const stage = document.createElement('div');
      stage.className = 'sensus-stage-768';
      while (screenEl.firstChild) stage.appendChild(screenEl.firstChild);
      screenEl.appendChild(stage);
    }
    const updateScale = () => {
      const w = screenEl.clientWidth;
      if (w > 0) screenEl.style.setProperty('--sensus-scale', (w / 432).toFixed(5));
    };
    updateScale();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateScale);
      ro.observe(screenEl);
    }
    window.addEventListener('resize', updateScale);
  }

  function init() {
    mountHardwareStage();
    document.querySelectorAll('.seg-btn[data-vstate]').forEach(b => b.addEventListener('click', () => {
      const next = b.dataset.vstate;
      if (liveQmlMode) { qmlControl({ vState: next }); return; }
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

    const btnIhu = document.getElementById('btnSimIhuGen');
    if (btnIhu) btnIhu.addEventListener('click', () => {
      const nextGen = prefs.ihuGen === 30 ? 32 : 30;
      if (liveQmlMode) { qmlControl({ ihuGen: nextGen }); return; }
      prefs.ihuGen = nextGen;
      savePrefs(); syncScreens(); renderViewport();
      showToast(`${nextGen === 30 ? 'IHU 3.0 (Cortex-A9)' : 'IHU 3.2 (최신)'} 환경으로 전환했습니다.`);
    });

    const btnEng = document.getElementById('btnSimEngine');
    if (btnEng) btnEng.addEventListener('click', async () => {
      if (!liveQmlMode) {
        try {
          const r = await fetch('/qml-sim/state', { cache: 'no-store' });
          if (r.ok) {
            liveQmlMode = true;
            applyLiveQmlState(await r.json());
            showToast('실제 QtQuick QML + 네이티브 C 엔진에 연결되었습니다.');
            return;
          }
        } catch {}
        showToast('실제 QML 시뮬레이터 데몬이 실행 중이지 않습니다.');
      } else {
        liveQmlMode = false;
        syncScreens();
        renderViewport();
        updateWhudFromCluster();
        showToast('브라우저 웹 프리뷰 모드로 전환했습니다.');
      }
    });

    const btnTheme = document.getElementById('btnSimTheme');
    if (btnTheme) btnTheme.addEventListener('click', () => {
      if (liveQmlMode) { qmlControl({ toggleTheme: true }); return; }
      prefs.theme = prefs.theme === 'day' ? 'night' : 'day';
      prefs.lookMode = prefs.theme === 'day' ? 1 : 2;
      savePrefs(); syncScreens(); renderViewport();
    });

    const btnPhone = document.getElementById('btnSimPhone');
    if (btnPhone) btnPhone.addEventListener('click', () => {
      const nextPm = phoneMode === 'iphone' ? 'android' : (phoneMode === 'android' ? 'none' : 'iphone');
      if (liveQmlMode) { qmlControl({ phoneMode: nextPm }); return; }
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
      if (liveQmlMode) { qmlControl({ sensusHome: true }); return; }
      if (vState === 'carplay' || (vState === 'home' && page !== 'home')) {
        vState = 'home'; page = 'home';
      } else if (vState === 'home') {
        vState = 'tile';
      } else {
        vState = 'home'; page = 'home';
      }
      syncScreens(); renderViewport();
    });

    // Volvo W-HUD maneuver preset buttons
    document.querySelectorAll('[data-whud-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        hudPreset = btn.dataset.whudPreset;
        document.querySelectorAll('[data-whud-preset]').forEach(b => b.classList.toggle('active', b === btn));
        const p = WHUD_PRESETS[hudPreset];
        if (p) {
          routeState.arrow = p.arrow;
          routeState.dist = p.dist || '-';
          routeState.speed = p.speed;
          renderDimCluster();
        }
        updateWhudFromCluster();
      });
    });

    // 12.3" DIM cluster mode selector pills (synced 2-way with 9" settings & live QML)
    document.querySelectorAll('[data-dim-mode-pill]').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.dimModePill;
        if (mode === 'gauge') { prefs.dimMapOn = false; prefs.dimGauge = true; prefs.dimSplit = 0; }
        else if (mode === 'split-music') { prefs.dimMapOn = true; prefs.dimSplit = 1; }
        else if (mode === 'split-car') { prefs.dimMapOn = true; prefs.dimSplit = 2; }
        else { prefs.dimMapOn = true; prefs.dimSplit = 0; }
        savePrefs();
        if (liveQmlMode) {
          qmlControl({ dimSplit: prefs.dimSplit, map: prefs.dimMapOn ? 5 : 0 });
        }
        syncScreens();
      });
    });

    const tick = () => {
      const t = kstTime();
      const sc = document.getElementById('simClock');
      if (sc) sc.textContent = t;
      document.querySelectorAll('.js-lv-clock').forEach(el => { el.textContent = t; });
      if (activeCall) {
        activeCall.sec++;
        document.querySelectorAll('.js-call-timer').forEach(el => { el.textContent = fmtTime(activeCall.sec); });
      }
      if (playing) {
        const tr = TRACKS[trackIdx];
        mediaSec = (mediaSec + 1) % tr.dur;
        document.querySelectorAll('.js-cp-fill').forEach(el => { el.style.width = `${(mediaSec / tr.dur) * 100}%`; });
        document.querySelectorAll('.js-cp-cur').forEach(el => { el.textContent = fmtTime(mediaSec); });
        document.querySelectorAll('.js-cp-rem').forEach(el => { el.textContent = `-${fmtTime(Math.max(0, tr.dur - mediaSec))}`; });
      }
    };
    syncScreens();
    renderViewport();
    tick();
    setInterval(tick, 1000);
    const btnSensor = document.getElementById('btnSimSensor');
    const popSensor = document.getElementById('simSensorPop');
    const SENSOR_TEST_ITEMS = [
      { id: 'doors:fl',        lbl: '운전석 문' },
      { id: 'doors:fr',        lbl: '조수석 문' },
      { id: 'doors:rl',        lbl: '2열 좌측' },
      { id: 'doors:trunk',     lbl: '트렁크' },
      { id: 'windows:fl',      lbl: '운전석 창문' },
      { id: 'windows:sunroof', lbl: '선루프' },
      { id: 'tyres:fl',        lbl: '전방 좌 타이어' },
      { id: 'tyres:fr',        lbl: '전방 우 타이어' },
    ];
    function renderSensorPop() {
      const alerts = getActiveCarAlerts();
      if (btnSensor) {
        btnSensor.textContent = alerts.length ? `센서 · ${alerts.length}` : '센서';
        btnSensor.classList.toggle('active-warn', alerts.length > 0);
      }
      if (!popSensor) return;
      const MOODS = [
        ['auto', '자동'], ['clear', '맑음'], ['rain', '비'], ['snow', '눈'], ['dusk', '노을'], ['night', '야간'],
      ];
      popSensor.innerHTML = `
        <div class="ssp-head">
          <span>웹 센서 시뮬레이션 <small>실차 자동 감지</small></span>
          <button type="button" class="ssp-reset" id="btnResetSensors">모두 정상</button>
        </div>
        <div class="ssp-grid">
          ${SENSOR_TEST_ITEMS.map(it => {
            const [g, k] = it.id.split(':');
            const on = !!(carZones[g] && carZones[g][k]);
            return `<button type="button" class="ssp-chip ${on ? 'on' : ''}" data-sim-zone="${it.id}">${esc(it.lbl)}</button>`;
          }).join('')}
        </div>
        <div class="ssp-head" style="margin-top:8px;"><span>날씨 분위기 테스트</span></div>
        <div class="ssp-grid" style="grid-template-columns:repeat(3,minmax(0,1fr));">
          ${MOODS.map(([k, lbl]) => `<button type="button" class="ssp-chip ${weatherMood === k ? 'on' : ''}" data-sim-mood="${k}">${lbl}</button>`).join('')}
        </div>`;
      popSensor.querySelectorAll('[data-sim-mood]').forEach(btn => {
        btn.onclick = (e) => {
          e.stopPropagation();
          weatherMood = btn.dataset.simMood;
          if (liveQmlMode) qmlControl({ weatherMood });
          else renderViewport();
          renderSensorPop();
        };
      });
      popSensor.querySelectorAll('[data-sim-zone]').forEach(btn => {
        btn.onclick = (e) => {
          e.stopPropagation();
          const [g, k] = btn.dataset.simZone.split(':');
          if (!carZones[g]) return;
          carZones[g][k] = !carZones[g][k];
          if (liveQmlMode) {
            qmlControl({ zones: carZones });
            renderSensorPop();
            return;
          }
          if (vState !== 'home') { vState = 'home'; page = 'car'; }
          cloudPushSnapshot();
          syncScreens(); renderViewport(); renderSensorPop();
        };
      });
      const resetBtn = document.getElementById('btnResetSensors');
      if (resetBtn) resetBtn.onclick = (e) => {
        e.stopPropagation();
        for (const g of Object.keys(carZones)) for (const k of Object.keys(carZones[g])) carZones[g][k] = false;
        if (liveQmlMode) {
          qmlControl({ zones: carZones });
          renderSensorPop();
          showToast('모든 센서가 정상 상태로 초기화되었습니다.');
          return;
        }
        cloudPushSnapshot();
        syncScreens(); renderViewport(); renderSensorPop();
        showToast('모든 센서가 정상 상태로 초기화되었습니다.');
      };
    }
    if (btnSensor && popSensor) {
      btnSensor.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = popSensor.hidden;
        popSensor.hidden = !willOpen;
        if (willOpen) {
          renderSensorPop();
          if (vState !== 'home' || page === 'home') { /* keep current view so user sees home pill or car status */ }
        }
      });
      document.addEventListener('click', (e) => {
        if (!popSensor.hidden && !popSensor.contains(e.target) && e.target !== btnSensor) {
          popSensor.hidden = true;
        }
      });
      renderSensorPop();
    }

    fetchLiveWeather();
    loadSpWasm();
    updateWhudFromCluster();
    if (document.getElementById('btnSimEngine')) {
      fetch('/qml-sim/state', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(st => {
        if (st && st.ok) {
          liveQmlMode = true;
          applyLiveQmlState(st);
          if (!livePollTimer) {
            livePollTimer = setInterval(async () => {
              if (!liveQmlMode || isDraggingPill || isPointerDown) return;
              try {
                const rr = await fetch('/qml-sim/state', { cache: 'no-store' });
                if (!rr.ok) return;
                const st = await rr.json();
                if (isDraggingPill || isPointerDown) return;
                if (liveQmlState && vState === 'carplay' && st.vState === 'carplay' && st.frameSeq === liveQmlState.frameSeq) return;
                applyLiveQmlState(st);
              } catch {}
            }, 1500);
          }
        }
      }).catch(() => {});
    }
    cloudRegister();
    setInterval(cloudPullCommands, 10000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
