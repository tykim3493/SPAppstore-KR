'use strict';

// =============================================================================
// Sensus Play Community Board & Full Rich Editor (board.js)
// - 3-View Board: List <-> Detail (+Comments) <-> Write/Edit
// - Full rich text toolbar + inline code + links + colors + lists + alignment
// - Drag & Drop / Ctrl+V paste image compression (WebP/JPEG max 1600px, q=0.84)
//   and immediate server upload -> stored permanently on server
// - Inline image resizing (25/50/75/100% presets + bottom-right drag handle)
// - Image ordering (tray drag & drop + ◀/▶ + inline ▲/▼ + insert all in order)
// - Open comments with links, images, and attachments + official "뚜따미" highlight
// =============================================================================

(function () {
  const esc = window.SP_SITE.esc;
  const fmtBytes = window.SP_SITE.fmtBytes;
  const FB_API = window.SP_SITE.fbApiBase();
  const API_ORIGIN = FB_API.startsWith('http') ? FB_API.replace(/\/api\/feedback$/, '') : '';
  const STATUS_LABEL = { notice: '공지', received: '접수됨', reviewing: '확인중', resolved: '반영완료' };
  const PAGE_SIZE = 12;
  const ADMIN_KEY_STORAGE = 'sp_board_admin_key_v1';

  const CATEGORY_TEMPLATES = {
    '버그제보': [
      '1. 안 되거나 이상한 증상 (어느 화면 · 어떤 앱에서):',
      '2. 발생 시점 · 재현 조건 (시동 직후 / 케이블·동글 연결 시 / 특정 메뉴 조작 시):',
      '3. 정상 작동하는 기능 및 이미 시도해 본 설정:',
    ],
    '진단로그': [
      '1. 안 되거나 이상한 증상 (어느 화면 · 어떤 앱에서):',
      '2. 발생 시점 · 재현 조건 (시동 직후 / 케이블·동글 연결 시 / 특정 메뉴 조작 시):',
      '3. 정상 작동하는 기능 및 이미 시도해 본 설정:',
    ],
    '테스트후기': [
      '1. 잘 작동하는 기능 (전체화면 / 내비 / 음악 등):',
      '2. 아쉽거나 아직 안 되는 부분 (어느 화면 · 어떤 앱에서):',
      '3. 추가 의견:',
    ],
    '자유·질문': [
      '1. 궁금한 점 또는 막히는 단계:',
      '2. 현재 화면 상태 (오류 문구가 있다면 함께 적어주세요):',
    ],
    '기능제안': [
      '1. 제안하고 싶은 기능:',
      '2. 실차에서 필요한 상황:',
    ],
  };

  const STRICT_ENV_CATS = new Set(['버그제보', '진단로그', '테스트후기']);

  function buildTemplateHtml(cat) {
    const items = CATEGORY_TEMPLATES[cat];
    if (!items || !items.length) return '';
    return items.map((line) => `<p><strong>${esc(line)}</strong></p><p>- </p>`).join('');
  }

  function normPlain(str) {
    return String(str || '').replace(/[\s\u00A0-]+/g, '').trim();
  }

  const TEMPLATE_PLAIN_SET = new Set(
    Object.keys(CATEGORY_TEMPLATES).map((cat) => normPlain(CATEGORY_TEMPLATES[cat].join(' ')))
  );

  function isEditorUnmodifiedTemplate() {
    if (editorBody.querySelector('img, figure.sp-img-fig')) return false;
    const raw = normPlain(editorBody.innerText || editorBody.textContent || '');
    return !raw || TEMPLATE_PLAIN_SET.has(raw);
  }

  function applyCategoryTemplate(cat, mode = 'auto') {
    const html = buildTemplateHtml(cat);
    if (!html) {
      if (mode === 'auto' && isEditorUnmodifiedTemplate()) editorBody.innerHTML = '';
      return;
    }
    if (isEditorUnmodifiedTemplate()) {
      editorBody.innerHTML = html;
      return;
    }
    if (mode === 'append') {
      editorBody.innerHTML = `${editorBody.innerHTML}<hr>${html}`;
    }
  }

  function stripEnvQuoteHtml(html) {
    return String(html || '').replace(/<blockquote[^>]*>\s*<strong[^>]*>\s*\[구동\s*환경\]\s*<\/strong>[\s\S]*?<\/blockquote>\s*/gi, '');
  }

  function readEnvForm() {
    const cat = document.getElementById('wrCategory').value;
    if (cat === '공지') {
      return {
        carBase: '전 차종',
        carYearLabel: '',
        ihuGen: 'IHU 3.0 · 3.2',
        phoneOs: '',
        connType: '',
        connDetail: '',
        appVer: '',
      };
    }
    const carBase = document.getElementById('wrCarModel').value;
    const yearVal = document.getElementById('wrCarYear').value;
    let carYearLabel = '';
    let ihuGen = '';
    if (yearVal && yearVal.includes('|')) {
      const parts = yearVal.split('|');
      carYearLabel = parts[0] || '';
      ihuGen = parts[1] || '';
    }
    const phoneOs = document.getElementById('wrPhoneOs').value;
    const connType = document.getElementById('wrConnType').value;
    const connDetail = document.getElementById('wrConnDetail').value.trim().slice(0, 40);
    const appVer = document.getElementById('wrAppVer').value;
    return { carBase, carYearLabel, ihuGen, phoneOs, connType, connDetail, appVer };
  }

  function formatEnvSummaryFields(env, cat) {
    if (cat === '공지') {
      return { carModel: '전 차종', ihuConn: 'IHU 3.0 · 3.2' };
    }
    const compactCar = String(env.carBase || '기타').replace(/\s*·\s*/g, '·');
    const yearShort = env.carYearLabel && env.carYearLabel !== '연식미상' ? env.carYearLabel : '';
    const carModel = (yearShort ? `${compactCar} · ${yearShort}` : compactCar).slice(0, 32);

    const ihuPart = env.ihuGen || 'IHU 확인전';
    const connShort = env.connType === '무선동글' ? '무선' : env.connType;
    const tailParts = [];
    if (env.phoneOs && env.phoneOs !== '단독실행') tailParts.push(env.phoneOs);
    else if (env.phoneOs === '단독실행') tailParts.push('단독');
    if (connShort && connShort !== '해당없음') tailParts.push(connShort);
    const ihuConn = (tailParts.length ? `${ihuPart} · ${tailParts.join('·')}` : ihuPart).slice(0, 48);
    return { carModel, ihuConn };
  }

  function buildEnvQuoteHtml(env) {
    const segs = [];
    const carTxt = [env.carBase, env.carYearLabel && env.carYearLabel !== '연식미상' ? env.carYearLabel : ''].filter(Boolean).join(' ');
    const ihuTxt = env.ihuGen ? ` (${env.ihuGen})` : '';
    if (carTxt) segs.push(`차종: ${esc(carTxt + ihuTxt)}`);
    if (env.phoneOs) {
      const pTxt = env.phoneOs === 'iPhone' ? 'iPhone (CarPlay)'
        : env.phoneOs === 'Android' ? 'Android (안드로이드 오토)'
        : '폰 미연결 (단독 실행)';
      segs.push(`스마트폰: ${esc(pTxt)}`);
    }
    if (env.connType && env.connType !== '해당없음') {
      const cTxt = env.connType === '무선동글' ? '무선 동글 · AI Box' : '유선 케이블 직결';
      segs.push(`연결: ${esc(cTxt)}`);
    }
    if (env.connDetail) {
      const label = env.connType === '무선동글' ? '동글·사용 앱' : '사용 앱';
      segs.push(`${label}: ${esc(env.connDetail)}`);
    }
    if (env.appVer) segs.push(`버전: ${esc(env.appVer)}`);
    if (!segs.length) return '';
    return `<blockquote><strong>[구동 환경]</strong> ${segs.join(' ｜ ')}</blockquote>`;
  }

  function syncEnvFormUi() {
    const cat = document.getElementById('wrCategory').value;
    const isNotice = cat === '공지';
    document.getElementById('wrEnvGrid').style.display = isNotice ? 'none' : '';
    document.getElementById('wrGuideNote').style.display = isNotice ? 'none' : '';

    const connType = document.getElementById('wrConnType').value;
    const detailLabel = document.getElementById('wrConnDetailLabel');
    const detailInput = document.getElementById('wrConnDetail');
    if (connType === '무선동글') {
      detailLabel.textContent = '동글 모델명 · 사용 앱 (필수)';
      detailInput.placeholder = '예: 카링킷 5.0, 메이튼, MStick / 티맵';
    } else {
      detailLabel.textContent = '주 사용 내비 · 음악 앱';
      detailInput.placeholder = '예: 티맵, 카카오내비, 멜론';
    }
  }

  function parseEnvFromLegacyPost(post) {
    if (post.envMeta && typeof post.envMeta === 'object') {
      return {
        carBase: post.envMeta.carBase || '',
        carYearLabel: post.envMeta.carYearLabel || '',
        ihuGen: post.envMeta.ihuGen || '',
        phoneOs: post.envMeta.phoneOs || '',
        connType: post.envMeta.connType || '',
        connDetail: post.envMeta.connDetail || '',
        appVer: post.envMeta.appVer || '확인 전',
      };
    }
    const out = { carBase: '', carYearLabel: '', ihuGen: '', phoneOs: '', connType: '', connDetail: '', appVer: '확인 전' };
    const cm = String(post.carModel || '');
    const ic = String(post.ihuConn || '');
    const knownCars = ['XC90', 'XC60', 'XC40', 'S90', 'V90', 'S60', 'V60', '전 차종', '기타'];
    if (cm.includes('V90')) out.carBase = 'V90 · V90 CC';
    else if (cm.includes('V60')) out.carBase = 'V60 · V60 CC';
    else {
      const hit = knownCars.find((c) => cm.includes(c));
      if (hit) out.carBase = hit;
    }
    if (cm.includes('16~18년식')) { out.carYearLabel = '16~18년식'; out.ihuGen = 'IHU 3.0'; }
    else if (cm.includes('19년식(3.0)')) { out.carYearLabel = '19년식(3.0)'; out.ihuGen = 'IHU 3.0'; }
    else if (cm.includes('19년식(3.2)')) { out.carYearLabel = '19년식(3.2)'; out.ihuGen = 'IHU 3.2'; }
    else if (cm.includes('20년식')) { out.carYearLabel = '20년식'; out.ihuGen = 'IHU 3.2'; }
    else if (cm.includes('21~22년식')) { out.carYearLabel = '21~22년식'; out.ihuGen = 'IHU 3.2'; }
    else if (ic.includes('3.0') && !ic.includes('3.2')) { out.carYearLabel = '16~18년식'; out.ihuGen = 'IHU 3.0'; }
    else if (ic.includes('3.2') && !ic.includes('3.0')) { out.carYearLabel = '20년식'; out.ihuGen = 'IHU 3.2'; }

    if (/iPhone|CarPlay/i.test(ic)) out.phoneOs = 'iPhone';
    else if (/Android/i.test(ic)) out.phoneOs = 'Android';
    else if (/단독/i.test(ic)) out.phoneOs = '단독실행';

    if (/무선/.test(ic)) out.connType = '무선동글';
    else if (/유선/.test(ic)) out.connType = '유선';
    return out;
  }

  const state = {
    view: 'list', // 'list' | 'detail' | 'write'
    posts: [],
    activeCat: '전체',
    page: 1,
    currentPost: null,
    editPostId: null,
    editPostPin: '',
    adminKey: '',
    isAdmin: false,
    // Write view media trays
    wrImages: [], // [{ id, origName, url, size, width, height }]
    wrFiles: [],  // [{ id, origName, url, size, isPrivateLog }]
    selectedFig: null,
    dragTrayIdx: -1,
    // Comment view attachments
    cmMedia: [],  // [{ id, origName, url, size, isImage, isPrivateLog }]
    // Link modal target
    linkTarget: 'editor', // 'editor' | 'comment'
    savedRange: null,
    latestAppVer: (document.querySelector('#wrAppVer option')?.value || 'v2.3.1'),
  };

  function parseSemverTuple(ver) {
    const parts = String(ver || '').replace(/^[vV]/, '').split('.').map((t) => {
      const d = t.replace(/\D+/g, '');
      return d ? Number(d) : 0;
    });
    while (parts.length < 3) parts.push(0);
    return parts.slice(0, 3);
  }

  function cmpSemverDesc(a, b) {
    const pa = parseSemverTuple(a);
    const pb = parseSemverTuple(b);
    for (let i = 0; i < 3; i += 1) {
      if (pb[i] !== pa[i]) return pb[i] - pa[i];
    }
    return 0;
  }

  function ensureAppVerOption(ver) {
    const sel = document.getElementById('wrAppVer');
    const clean = String(ver || '').trim();
    if (!sel || !clean) return;
    if ([...sel.options].some((o) => o.value === clean)) return;
    const opt = document.createElement('option');
    opt.value = clean;
    opt.textContent = clean;
    const anchor = [...sel.options].find((o) => o.value === '이전 구버전' || o.value === '확인 전') || null;
    sel.insertBefore(opt, anchor);
  }

  async function hydrateAppVersionDropdown() {
    const sel = document.getElementById('wrAppVer');
    if (!sel) return;
    const found = new Set();
    const [catRes, upRes] = await Promise.allSettled([
      fetch('./catalog.json', { cache: 'no-store' }),
      fetch('./updates.html', { cache: 'no-store' }),
    ]);

    let catalogLatest = '';
    if (catRes.status === 'fulfilled' && catRes.value.ok) {
      const cat = await catRes.value.json().catch(() => null);
      const ccVer = cat?.coreComponents?.sensusPlay?.version
        || (Array.isArray(cat?.apps) ? cat.apps.find((a) => String(a.id || '').toUpperCase() === '0X000000EC')?.version : '');
      const cleanCc = String(ccVer || '').replace(/^[vV]/, '').trim();
      if (/^\d+\.\d+\.\d+$/.test(cleanCc)) {
        catalogLatest = cleanCc;
        found.add(cleanCc);
      }
    }

    if (upRes.status === 'fulfilled' && upRes.value.ok) {
      const html = await upRes.value.text().catch(() => '');
      const re = /<span class="app-name[^"]*">\s*v(\d+\.\d+\.\d+)\s*<\/span>/g;
      let m;
      while ((m = re.exec(html)) !== null) {
        found.add(m[1]);
      }
    }

    if (!found.size) return;
    const versions = [...found].sort(cmpSemverDesc).slice(0, 14);
    const latestNum = catalogLatest && (!versions.length || cmpSemverDesc(catalogLatest, versions[0]) <= 0)
      ? catalogLatest
      : versions[0];
    if (!versions.includes(latestNum)) versions.unshift(latestNum);
    const latestVer = `v${latestNum}`;
    const prevValue = sel.value;

    sel.innerHTML = '';
    versions.slice(0, 14).forEach((v, idx) => {
      const opt = document.createElement('option');
      const val = `v${v}`;
      opt.value = val;
      opt.textContent = idx === 0 ? `${val} (최신)` : val;
      sel.appendChild(opt);
    });
    const oldOpt = document.createElement('option');
    oldOpt.value = '이전 구버전';
    oldOpt.textContent = '이전 버전 (구버전)';
    sel.appendChild(oldOpt);
    const unkOpt = document.createElement('option');
    unkOpt.value = '확인 전';
    unkOpt.textContent = '확인 전 / 설치 전';
    sel.appendChild(unkOpt);

    state.latestAppVer = latestVer;
    const adminVerInput = document.getElementById('adminVerInput');
    if (adminVerInput) adminVerInput.placeholder = `반영 버전 (예: ${latestVer})`;
    const wrResolvedVer = document.getElementById('wrResolvedVer');
    if (wrResolvedVer) wrResolvedVer.placeholder = `반영 버전 (예: ${latestVer})`;

    if (state.editPostId && prevValue) {
      ensureAppVerOption(prevValue);
      sel.value = prevValue;
    } else {
      sel.value = latestVer;
    }
  }

  function resolveUrl(u) {
    if (!u) return '';
    if (/^https?:\/\//i.test(u)) return u;
    return API_ORIGIN + u;
  }

  function adminHeaders(extra = {}) {
    const h = { ...extra };
    if (state.adminKey) h['X-Admin-Key'] = state.adminKey;
    return h;
  }

  function setMsg(el, text, cls = '') {
    if (!el) return;
    el.className = 'fb-msg' + (cls ? ' ' + cls : '');
    el.textContent = text;
  }

  // --- Client-side Smart Image Compression (keeps aspect ratio, <=1600px, WebP/JPEG q=0.84) ---
  function readBlobAsDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result || ''));
      r.onerror = () => reject(new Error('파일을 읽지 못했습니다.'));
      r.readAsDataURL(blob);
    });
  }

  function compressImageFile(file) {
    return new Promise((resolve) => {
      const isGif = file.type === 'image/gif' || /\.gif$/i.test(file.name || '');
      if (isGif || (file.size > 0 && file.size < 220 * 1024 && /^image\/(png|jpeg|webp)$/i.test(file.type))) {
        readBlobAsDataUrl(file).then((dataUrl) => {
          const probe = new Image();
          probe.onload = () => resolve({
            name: file.name || 'image.png',
            dataBase64: dataUrl,
            width: probe.naturalWidth || 0,
            height: probe.naturalHeight || 0,
            size: file.size,
          });
          probe.onerror = () => resolve({ name: file.name || 'image.png', dataBase64: dataUrl, width: 0, height: 0, size: file.size });
          probe.src = dataUrl;
        }).catch(() => resolve(null));
        return;
      }

      const objUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(objUrl);
        let w = img.naturalWidth || 1;
        let h = img.naturalHeight || 1;
        const maxSide = 1600;
        if (w > maxSide || h > maxSide) {
          const ratio = Math.min(maxSide / w, maxSide / h);
          w = Math.max(1, Math.round(w * ratio));
          h = Math.max(1, Math.round(h * ratio));
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);

        let outType = 'image/webp';
        let dataUrl = canvas.toDataURL(outType, 0.84);
        if (!dataUrl.startsWith('data:image/webp')) {
          outType = 'image/jpeg';
          dataUrl = canvas.toDataURL(outType, 0.84);
        }
        const ext = outType === 'image/webp' ? '.webp' : '.jpg';
        const base = (file.name || 'image').replace(/\.[^.]+$/, '') || 'image';
        const estSize = Math.round(((dataUrl.split(',')[1] || '').length * 3) / 4);
        resolve({
          name: `${base}${ext}`,
          dataBase64: dataUrl,
          width: w,
          height: h,
          size: estSize,
        });
      };
      img.onerror = async () => {
        URL.revokeObjectURL(objUrl);
        const raw = await readBlobAsDataUrl(file).catch(() => '');
        resolve(raw ? { name: file.name || 'image.png', dataBase64: raw, width: 0, height: 0, size: file.size } : null);
      };
      img.src = objUrl;
    });
  }

  async function uploadImageToServer(file) {
    const packed = await compressImageFile(file);
    if (!packed || !packed.dataBase64) throw new Error('이미지 처리에 실패했습니다.');
    const r = await fetch(`${FB_API}/upload`, {
      method: 'POST',
      headers: adminHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        name: packed.name,
        dataBase64: packed.dataBase64,
        width: packed.width,
        height: packed.height,
        isPrivateLog: false,
      }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok || !data.ok) throw new Error(data.error || '이미지 업로드 실패');
    return data.media;
  }

  async function uploadAnyFileToServer(file, isPrivateLog) {
    if (/^image\//i.test(file.type) || /\.(png|jpe?g|webp|gif)$/i.test(file.name || '')) {
      return uploadImageToServer(file);
    }
    if (file.size > 10 * 1024 * 1024) {
      throw new Error(`${file.name} 용량이 10MB를 초과합니다.`);
    }
    const dataBase64 = await readBlobAsDataUrl(file);
    const r = await fetch(`${FB_API}/upload`, {
      method: 'POST',
      headers: adminHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        name: file.name,
        dataBase64,
        isPrivateLog: isPrivateLog !== false,
      }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok || !data.ok) throw new Error(data.error || '파일 업로드 실패');
    return data.media;
  }

  // --- View Switching & URL Sync ---
  function switchView(next, pushUrl = true, postId = '') {
    state.view = next;
    document.getElementById('viewList').style.display = next === 'list' ? 'block' : 'none';
    document.getElementById('viewDetail').style.display = next === 'detail' ? 'block' : 'none';
    document.getElementById('viewWrite').style.display = next === 'write' ? 'block' : 'none';
    if (next !== 'write') selectFigure(null);
    if (pushUrl) {
      const url = new URL(location.href);
      if (next === 'detail' && postId) url.searchParams.set('post', postId);
      else url.searchParams.delete('post');
      history.pushState({ view: next, postId }, '', url.toString());
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // --- Admin Auth ("뚜따미") ---
  function applyAdminUi() {
    const on = state.isAdmin;
    document.getElementById('btnAdminAuthOpen').style.display = on ? 'none' : 'inline-flex';
    document.getElementById('adminActiveChip').style.display = on ? 'inline-flex' : 'none';
    document.getElementById('cmAdminNote').style.display = on ? 'inline' : 'none';
    const cmAuthor = document.getElementById('cmAuthor');
    if (on) {
      cmAuthor.value = '뚜따미';
      cmAuthor.readOnly = true;
    } else {
      if (cmAuthor.value === '뚜따미') cmAuthor.value = '';
      cmAuthor.readOnly = false;
    }
    const wrAuthor = document.getElementById('wrAuthor');
    document.getElementById('wrCatNoticeOpt').style.display = on ? 'block' : 'none';
    document.getElementById('wrAdminRow').style.display = on ? 'flex' : 'none';
    if (on && !wrAuthor.value.trim()) wrAuthor.value = '뚜따미';
    if (state.currentPost) {
      document.getElementById('detailAdminBar').style.display = on ? 'flex' : 'none';
    }
  }

  async function verifyAdminKey(key, silent = false) {
    const clean = String(key || '').trim();
    if (!clean) return false;
    try {
      const r = await fetch(`${FB_API}/admin/verify`, {
        method: 'POST',
        headers: { 'X-Admin-Key': clean },
      });
      const data = await r.json().catch(() => ({}));
      if (r.ok && data.ok) {
        state.adminKey = clean;
        state.isAdmin = true;
        sessionStorage.setItem(ADMIN_KEY_STORAGE, clean);
        if (!silent) sessionStorage.removeItem('sp_fb_local_logout');
        applyAdminUi();
        return true;
      }
      if (!silent) {
        document.getElementById('adminModalMsg').textContent = data.error || '인증 키가 일치하지 않습니다.';
      }
      return false;
    } catch {
      if (!silent) document.getElementById('adminModalMsg').textContent = '서버와 통신하지 못했습니다.';
      return false;
    }
  }

  // --- List View ---
  async function loadPosts() {
    const tbody = document.getElementById('fbTableBody');
    const meta = document.getElementById('fbMetaCount');
    try {
      const r = await fetch(`${FB_API}/posts`, { cache: 'no-store' });
      const data = await r.json();
      if (!r.ok || !data.ok) throw new Error(data.error || '조회 실패');
      state.posts = data.posts || [];
      meta.textContent = `총 ${data.total}건 · 로그 비공개 보호`;
      renderList();
    } catch {
      meta.textContent = '연결 대기';
      tbody.innerHTML = '<tr><td colspan="6" class="board-empty">게시판 서버에 연결하지 못했습니다. 잠시 후 다시 확인해 주십시오.</td></tr>';
    }
  }

  function getFiltered() {
    const st = document.getElementById('fbStatusFilter').value;
    const q = document.getElementById('fbSearch').value.trim().toLowerCase();
    return state.posts.filter((p) => {
      const catOk = state.activeCat === '전체' || p.category === state.activeCat || p.pinned;
      const stOk = st === 'all' || p.status === st || p.pinned;
      const envTxt = p.envMeta ? `${p.envMeta.carBase || ''} ${p.envMeta.carYearLabel || ''} ${p.envMeta.ihuGen || ''} ${p.envMeta.phoneOs || ''} ${p.envMeta.connDetail || ''} ${p.envMeta.appVer || ''}` : '';
      const qOk = !q || `${p.title} ${p.carModel} ${p.author} ${p.ihuConn} ${envTxt}`.toLowerCase().includes(q);
      return catOk && stOk && qOk;
    });
  }

  function renderPager(totalItems) {
    const pager = document.getElementById('fbPager');
    const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
    if (state.page > totalPages) state.page = totalPages;
    if (totalPages <= 1) { pager.innerHTML = ''; return; }
    const btns = [];
    for (let i = 1; i <= totalPages; i++) {
      btns.push(`<button type="button" class="page-btn ${i === state.page ? 'active' : ''}" data-fb-page="${i}">${i}</button>`);
    }
    pager.innerHTML = btns.join('');
    pager.querySelectorAll('[data-fb-page]').forEach((b) => {
      b.addEventListener('click', () => {
        state.page = Number(b.dataset.fbPage);
        renderList();
      });
    });
  }

  function renderList() {
    const tbody = document.getElementById('fbTableBody');
    const filtered = getFiltered();
    renderPager(filtered.length);
    const start = (state.page - 1) * PAGE_SIZE;
    const rows = filtered.slice(start, start + PAGE_SIZE);
    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="board-empty">조건에 맞는 게시글이 없습니다.</td></tr>';
      return;
    }

    tbody.innerHTML = rows.map((p) => {
      const stCls = p.status || 'received';
      const stTxt = STATUS_LABEL[stCls] || '접수됨';
      const stFull = stCls === 'resolved' && p.resolvedVer ? `${stTxt} ${esc(p.resolvedVer)}` : stTxt;
      const numCell = p.pinned ? '<span class="notice-pin">공지</span>' : `<span class="tabular-nums">${p.num || '-'}</span>`;
      const badges = [];
      if (p.hasImage) badges.push('<span class="row-ico" title="이미지 포함">사진</span>');
      if (p.fileCount > 0) badges.push(`<span class="row-ico" title="첨부파일">파일 ${p.fileCount}</span>`);
      const cmBadge = p.commentCount > 0 ? `<span class="row-cm-cnt tabular-nums">[${p.commentCount}]</span>` : '';
      const authorHtml = p.isOfficial
        ? `<span class="author-official">${esc(p.author)}</span>`
        : esc(p.author);

      const envSub = !p.pinned ? [p.carModel, p.ihuConn].filter(Boolean).join(' · ') : '';

      return `<tr class="fb-row-main ${p.pinned ? 'is-pinned' : ''}" data-post-id="${esc(p.id)}">
        <td class="col-num nowrap">${numCell}</td>
        <td class="col-cat nowrap"><span class="fb-cat-tag">${esc(p.category)}</span></td>
        <td class="col-title">
          <div class="title-line">
            <span class="fb-title-cell">${esc(p.title)}</span>${cmBadge}
            ${badges.length ? `<span class="row-badges">${badges.join('')}</span>` : ''}
          </div>
          ${envSub ? `<div class="fb-title-sub">${esc(envSub)}</div>` : ''}
        </td>
        <td class="col-st nowrap"><span class="fb-status ${esc(stCls)}">${stFull}</span></td>
        <td class="col-author nowrap">${authorHtml}</td>
        <td class="col-date nowrap"><span class="tabular-nums">${esc(p.createdAtKst || '')}</span><span class="sub-name tabular-nums">조회 ${p.views || 0}</span></td>
      </tr>`;
    }).join('');

    tbody.querySelectorAll('[data-post-id]').forEach((tr) => {
      tr.addEventListener('click', () => openDetail(tr.dataset.postId));
    });
  }

  // --- Detail View + Comments ---
  function normalizeRichImgUrls(container) {
    container.querySelectorAll('img').forEach((img) => {
      const raw = img.getAttribute('src') || '';
      if (raw.startsWith('/api/feedback/')) img.src = resolveUrl(raw);
      img.style.cursor = 'zoom-in';
      img.addEventListener('click', () => openLightbox(img.src, img.alt));
    });
  }

  function renderAttachmentsList(files, targetEl) {
    if (!files || !files.length) { targetEl.innerHTML = ''; return; }
    targetEl.innerHTML = files.map((f) => {
      const href = f.url ? resolveUrl(f.url) : '';
      const isLog = !f.isImage && f.isPrivateLog;
      if (href && (!isLog || state.isAdmin)) {
        const dlUrl = isLog && state.adminKey
          ? `${href}${href.includes('?') ? '&' : '?'}adminKey=${encodeURIComponent(state.adminKey)}`
          : href;
        return `<a class="attach-pill" href="${esc(dlUrl)}" target="_blank" rel="noopener">
          <span class="attach-kind ${isLog ? 'log' : ''}">${isLog ? '비공개 로그' : '첨부'}</span>
          <span>${esc(f.origName)}</span>
          <span class="attach-sz tabular-nums">${fmtBytes(f.size)}</span>
        </a>`;
      }
      return `<span class="attach-pill is-locked">
        <span class="attach-kind log">운영자 전용</span>
        <span>${esc(f.origName)}</span>
        <span class="attach-sz tabular-nums">${fmtBytes(f.size)}</span>
      </span>`;
    }).join('');
  }

  function renderComments(comments) {
    const listEl = document.getElementById('commentList');
    document.getElementById('commentCountNum').textContent = String((comments || []).length);
    if (!comments || !comments.length) {
      listEl.innerHTML = '<div class="comment-empty">아직 댓글이 없습니다. 첫 댓글을 남겨 주세요.</div>';
      return;
    }

    listEl.innerHTML = comments.map((c) => {
      const isOff = !!c.isOfficial;
      const imgsHtml = (c.images || []).filter((m) => !String(c.contentHtml || '').includes(m.id)).map((m) => {
        const src = resolveUrl(m.url);
        return `<img class="cm-thumb-img" src="${esc(src)}" alt="${esc(m.origName)}" loading="lazy" />`;
      }).join('');
      const filesHtml = (c.files || []).map((f) => {
        const isLog = !!f.isPrivateLog;
        if (f.url && (!isLog || state.isAdmin)) {
          const href = resolveUrl(f.url) + (isLog && state.adminKey ? `?adminKey=${encodeURIComponent(state.adminKey)}` : '');
          return `<a class="attach-pill sm-pill" href="${esc(href)}" target="_blank" rel="noopener">
            <span class="attach-kind ${isLog ? 'log' : ''}">${isLog ? '비공개' : '파일'}</span>
            <span>${esc(f.origName)}</span>
          </a>`;
        }
        return `<span class="attach-pill sm-pill is-locked"><span class="attach-kind log">비공개</span><span>${esc(f.origName)}</span></span>`;
      }).join('');

      const isLegacyReply = String(c.id).startsWith('legacy-reply-');
      const canDel = isLegacyReply ? state.isAdmin : ((!isOff && c.hasPin) || state.isAdmin);
      const delBtn = canDel
        ? `<button type="button" class="btn-link-inline cm-del" data-cm-del="${esc(c.id)}" data-cm-off="${isOff ? '1' : '0'}">삭제</button>`
        : '';

      return `<div class="comment-item ${isOff ? 'is-official' : ''}">
        <div class="comment-head">
          <div class="comment-author-wrap">
            <strong class="comment-author ${isOff ? 'is-official' : ''}">${esc(c.author)}</strong>
            ${isOff ? '<span class="official-sub">공식 답변</span>' : ''}
          </div>
          <div class="comment-meta">
            <span class="tabular-nums">${esc(c.createdAtKst || '')}</span>
            ${delBtn}
          </div>
        </div>
        <div class="comment-body rich-content">${c.contentHtml || esc(c.content)}</div>
        ${imgsHtml ? `<div class="comment-imgs">${imgsHtml}</div>` : ''}
        ${filesHtml ? `<div class="comment-files">${filesHtml}</div>` : ''}
      </div>`;
    }).join('');

    listEl.querySelectorAll('.rich-content, .comment-imgs').forEach(normalizeRichImgUrls);
    listEl.querySelectorAll('[data-cm-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const cmId = btn.dataset.cmDel;
        const wasOfficial = btn.dataset.cmOff === '1';
        let pin = '';
        if (!state.isAdmin) {
          pin = prompt('댓글 등록 시 입력한 비밀번호를 입력해 주십시오.') || '';
          if (!pin) return;
        } else if (!confirm('이 댓글을 삭제할까요?')) return;

        let postData = null;
        if (String(cmId).startsWith('legacy-reply-')) {
          const r = await fetch(`${FB_API}/admin/posts/${encodeURIComponent(state.currentPost.id)}`, {
            method: 'POST',
            headers: adminHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ reply: '' }),
          });
          const data = await r.json().catch(() => ({}));
          if (!r.ok || !data.ok) { alert(data.error || '댓글 삭제에 실패했습니다.'); return; }
          postData = data.post;
        } else {
          const r = await fetch(`${FB_API}/posts/${encodeURIComponent(state.currentPost.id)}/comments/${encodeURIComponent(cmId)}`, {
            method: 'DELETE',
            headers: adminHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ pin }),
          });
          const data = await r.json().catch(() => ({}));
          if (!r.ok || !data.ok) { alert(data.error || '댓글 삭제에 실패했습니다.'); return; }
          postData = data.post;

          // Fallback for pre-deploy API where deleting an official comment leaves legacy post.reply
          if (wasOfficial && state.isAdmin && (postData.comments || []).some((x) => String(x.id).startsWith('legacy-reply-'))) {
            const r2 = await fetch(`${FB_API}/admin/posts/${encodeURIComponent(state.currentPost.id)}`, {
              method: 'POST',
              headers: adminHeaders({ 'Content-Type': 'application/json' }),
              body: JSON.stringify({ reply: '' }),
            });
            const d2 = await r2.json().catch(() => ({}));
            if (r2.ok && d2.ok && d2.post) postData = d2.post;
          }
        }
        state.currentPost = postData;
        renderDetail(postData);
        loadPosts();
      });
    });
  }

  function renderDetail(p) {
    state.currentPost = p;
    const stCls = p.status || 'received';
    const stTxt = STATUS_LABEL[stCls] || '접수됨';
    const stFull = stCls === 'resolved' && p.resolvedVer ? `${stTxt} ${esc(p.resolvedVer)}` : stTxt;
    const detailBadges = [
      `<span class="fb-status ${esc(stCls)}">${stFull}</span>`,
      `<span class="meta-pill">${esc(p.category)}</span>`,
      `<span class="meta-pill">${esc(p.carModel)} · ${esc(p.ihuConn)}</span>`,
    ];
    if (p.envMeta && p.envMeta.appVer && p.envMeta.appVer !== '확인 전') {
      detailBadges.push(`<span class="meta-pill">${esc(p.envMeta.appVer)}</span>`);
    }
    document.getElementById('detailBadges').innerHTML = detailBadges.join('');
    document.getElementById('detailTitle').textContent = p.title;
    const authorHtml = p.isOfficial
      ? `<strong class="author-official">${esc(p.author)}</strong>`
      : `<strong>${esc(p.author)}</strong>`;
    document.getElementById('detailMeta').innerHTML = [
      authorHtml,
      `<span class="tabular-nums">${esc(p.createdAtKst || '')}${p.updatedAtKst ? ` (수정 ${esc(p.updatedAtKst)})` : ''}</span>`,
      `<span class="tabular-nums">조회 ${p.views || 0}</span>`,
      `<span class="tabular-nums">댓글 ${(p.comments || []).length}</span>`,
    ].join('<span class="meta-dot">·</span>');

    const bodyEl = document.getElementById('detailBody');
    bodyEl.innerHTML = p.contentHtml || '';
    normalizeRichImgUrls(bodyEl);

    // Also render any attached images not already placed inside the body HTML
    const extraImgs = (p.images || []).filter((im) => !String(p.contentHtml || '').includes(im.id));
    if (extraImgs.length) {
      const wrap = document.createElement('div');
      wrap.className = 'post-extra-imgs';
      wrap.innerHTML = extraImgs.map((im) =>
        `<figure class="sp-img-fig" data-width="100%" data-align="center" style="width:100%;margin-left:auto;margin-right:auto;"><img src="${esc(resolveUrl(im.url))}" alt="${esc(im.origName)}" loading="lazy" /></figure>`
      ).join('');
      normalizeRichImgUrls(wrap);
      bodyEl.appendChild(wrap);
    }

    const filesBox = document.getElementById('detailFilesBox');
    const filesList = document.getElementById('detailFilesList');
    if ((p.files || []).length > 0) {
      filesBox.style.display = 'block';
      renderAttachmentsList(p.files, filesList);
    } else {
      filesBox.style.display = 'none';
      filesList.innerHTML = '';
    }

    // Admin bar
    const adminBar = document.getElementById('detailAdminBar');
    if (state.isAdmin) {
      adminBar.style.display = 'flex';
      document.getElementById('adminStatusSel').value = p.status || 'received';
      document.getElementById('adminVerInput').value = p.resolvedVer || '';
      document.getElementById('adminPinChk').checked = !!p.pinned;
    } else {
      adminBar.style.display = 'none';
    }

    // Edit/Delete button visibility
    document.getElementById('btnEditPost').style.display = (state.isAdmin || p.hasPin) ? 'inline-flex' : 'none';
    document.getElementById('btnDeletePost').style.display = (state.isAdmin || (!p.pinned && p.hasPin)) ? 'inline-flex' : 'none';

    renderComments(p.comments || []);
  }

  async function openDetail(postId, pushUrl = true) {
    try {
      const r = await fetch(`${FB_API}/posts/${encodeURIComponent(postId)}`, {
        headers: adminHeaders(),
        cache: 'no-store',
      });
      const data = await r.json();
      if (!r.ok || !data.ok) { alert(data.error || '게시글을 불러오지 못했습니다.'); return; }
      renderDetail(data.post);
      // Reset comment composer
      document.getElementById('cmEditor').innerHTML = '';
      state.cmMedia = [];
      renderCmAttachPreview();
      setMsg(document.getElementById('cmMsg'), '');
      switchView('detail', pushUrl, postId);
      loadPosts(); // refresh view count in background
    } catch {
      alert('게시글을 불러오지 못했습니다.');
    }
  }

  // --- Lightbox ---
  function openLightbox(src, alt) {
    document.getElementById('lightboxImg').src = src;
    document.getElementById('lightboxImg').alt = alt || '원본 이미지';
    document.getElementById('imgLightbox').style.display = 'flex';
  }

  // --- Rich Editor Figure Builder, Resize & Ordering ---
  const editorBody = document.getElementById('editorBody');
  const imgToolBar = document.getElementById('imgToolBar');

  function makeEditorFigure(media, widthPct = '100%', align = 'center') {
    const fig = document.createElement('figure');
    fig.className = 'sp-img-fig';
    fig.setAttribute('contenteditable', 'false');
    fig.dataset.mediaId = media.id;
    fig.dataset.width = widthPct;
    fig.dataset.align = align;
    applyFigureStyle(fig, widthPct, align);

    const img = document.createElement('img');
    img.src = resolveUrl(media.url);
    img.alt = media.origName || '첨부 이미지';
    img.dataset.mediaId = media.id;
    fig.appendChild(img);

    const handle = document.createElement('span');
    handle.className = 'img-resize-handle';
    handle.title = '드래그하여 이미지 크기 조정';
    handle.setAttribute('aria-hidden', 'true');
    fig.appendChild(handle);
    return fig;
  }

  function applyFigureStyle(fig, width, align) {
    fig.dataset.width = width;
    fig.dataset.align = align;
    fig.style.width = width;
    if (align === 'left') {
      fig.style.marginLeft = '0';
      fig.style.marginRight = 'auto';
    } else if (align === 'right') {
      fig.style.marginLeft = 'auto';
      fig.style.marginRight = '0';
    } else {
      fig.style.marginLeft = 'auto';
      fig.style.marginRight = 'auto';
    }
  }

  function selectFigure(fig) {
    if (state.selectedFig && state.selectedFig !== fig) {
      state.selectedFig.classList.remove('is-selected');
    }
    state.selectedFig = fig;
    if (fig) {
      fig.classList.add('is-selected');
      imgToolBar.style.display = 'flex';
      const w = fig.dataset.width || '100%';
      const a = fig.dataset.align || 'center';
      imgToolBar.querySelectorAll('[data-img-w]').forEach((b) => b.classList.toggle('active', b.dataset.imgW === w));
      imgToolBar.querySelectorAll('[data-img-align]').forEach((b) => b.classList.toggle('active', b.dataset.imgAlign === a));
    } else {
      imgToolBar.style.display = 'none';
    }
  }

  function ensureTrailingParagraph(afterNode) {
    if (!afterNode.nextSibling || afterNode.nextSibling.nodeType !== 1 || afterNode.nextSibling.tagName !== 'P') {
      const p = document.createElement('p');
      p.innerHTML = '<br>';
      afterNode.parentNode.insertBefore(p, afterNode.nextSibling);
    }
  }

  function insertFigureIntoEditor(media, widthPct = '100%') {
    editorBody.focus();
    const fig = makeEditorFigure(media, widthPct, 'center');
    const sel = window.getSelection();
    let inserted = false;
    if (sel && sel.rangeCount > 0 && editorBody.contains(sel.anchorNode)) {
      const range = sel.getRangeAt(0);
      let block = range.startContainer;
      if (block.nodeType === 3) block = block.parentElement;
      while (block && block !== editorBody && block.parentElement !== editorBody) {
        block = block.parentElement;
      }
      if (block && block.parentElement === editorBody) {
        editorBody.insertBefore(fig, block.nextSibling);
        inserted = true;
      }
    }
    if (!inserted) editorBody.appendChild(fig);
    ensureTrailingParagraph(fig);
    selectFigure(fig);
  }

  function moveFigureInline(dir) {
    const fig = state.selectedFig;
    if (!fig || !fig.parentElement) return;
    if (dir < 0) {
      let prev = fig.previousElementSibling;
      while (prev && prev.tagName === 'P' && !prev.textContent.trim() && !prev.querySelector('img')) {
        const p2 = prev.previousElementSibling;
        if (!p2) break;
        prev = p2;
      }
      if (prev) fig.parentElement.insertBefore(fig, prev);
    } else {
      let next = fig.nextElementSibling;
      while (next && next.tagName === 'P' && !next.textContent.trim() && !next.querySelector('img')) {
        const n2 = next.nextElementSibling;
        if (!n2) break;
        next = n2;
      }
      if (next) fig.parentElement.insertBefore(fig, next.nextSibling);
    }
    fig.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // Click selection & drag-resize handle inside editor
  let resizeState = null;
  editorBody.addEventListener('click', (ev) => {
    const fig = ev.target.closest('figure.sp-img-fig');
    if (fig && editorBody.contains(fig)) {
      selectFigure(fig);
    } else {
      selectFigure(null);
    }
  });

  editorBody.addEventListener('mousedown', (ev) => {
    if (!ev.target.classList.contains('img-resize-handle')) return;
    const fig = ev.target.closest('figure.sp-img-fig');
    if (!fig) return;
    ev.preventDefault();
    ev.stopPropagation();
    selectFigure(fig);
    resizeState = {
      fig,
      startX: ev.clientX,
      startW: fig.getBoundingClientRect().width,
      editorW: Math.max(240, editorBody.clientWidth - 36),
    };
  });

  window.addEventListener('mousemove', (ev) => {
    if (!resizeState) return;
    const dx = ev.clientX - resizeState.startX;
    const nextPx = Math.max(96, Math.min(resizeState.editorW, resizeState.startW + dx));
    const pct = Math.max(15, Math.min(100, Math.round((nextPx / resizeState.editorW) * 100)));
    applyFigureStyle(resizeState.fig, `${pct}%`, resizeState.fig.dataset.align || 'center');
  });

  window.addEventListener('mouseup', () => {
    if (!resizeState) return;
    const fig = resizeState.fig;
    resizeState = null;
    selectFigure(fig);
  });

  // Image tray rendering + drag & drop reorder
  function renderImgTray() {
    const wrap = document.getElementById('imgTrayDrop');
    const empty = document.getElementById('imgTrayEmpty');
    document.getElementById('imgTrayCount').textContent = String(state.wrImages.length);
    document.getElementById('btnInsertAllImgs').style.display = state.wrImages.length >= 2 ? 'inline-flex' : 'none';
    wrap.querySelectorAll('.tray-img-card').forEach((el) => el.remove());
    empty.style.display = state.wrImages.length ? 'none' : 'block';

    state.wrImages.forEach((im, idx) => {
      const card = document.createElement('div');
      card.className = 'tray-img-card';
      card.draggable = true;
      card.dataset.idx = String(idx);
      card.innerHTML = `
        <div class="tray-thumb-wrap">
          <img src="${esc(resolveUrl(im.url))}" alt="${esc(im.origName)}" />
          <span class="tray-order-num tabular-nums">${idx + 1}</span>
        </div>
        <div class="tray-img-meta">
          <span class="tray-img-name" title="${esc(im.origName)}">${esc(im.origName)}</span>
          <span class="tray-img-sz tabular-nums">${fmtBytes(im.size)}${im.width ? ` · ${im.width}×${im.height}` : ''}</span>
        </div>
        <div class="tray-img-acts">
          <button type="button" class="it-btn" data-t-act="left" ${idx === 0 ? 'disabled' : ''} title="앞으로 이동">◀</button>
          <button type="button" class="it-btn" data-t-act="right" ${idx === state.wrImages.length - 1 ? 'disabled' : ''} title="뒤로 이동">▶</button>
          <button type="button" class="it-btn it-btn-prim" data-t-act="insert">본문 삽입</button>
          <button type="button" class="it-btn it-btn-danger" data-t-act="remove" title="삭제">×</button>
        </div>
      `;

      card.addEventListener('dragstart', () => { state.dragTrayIdx = idx; card.classList.add('is-dragging'); });
      card.addEventListener('dragend', () => { state.dragTrayIdx = -1; card.classList.remove('is-dragging'); });
      card.addEventListener('dragover', (e) => { e.preventDefault(); card.classList.add('is-over'); });
      card.addEventListener('dragleave', () => card.classList.remove('is-over'));
      card.addEventListener('drop', (e) => {
        e.preventDefault();
        card.classList.remove('is-over');
        if (state.dragTrayIdx < 0 || state.dragTrayIdx === idx) return;
        const [moved] = state.wrImages.splice(state.dragTrayIdx, 1);
        state.wrImages.splice(idx, 0, moved);
        renderImgTray();
      });

      card.querySelector('[data-t-act="left"]').addEventListener('click', () => {
        if (idx === 0) return;
        [state.wrImages[idx - 1], state.wrImages[idx]] = [state.wrImages[idx], state.wrImages[idx - 1]];
        renderImgTray();
      });
      card.querySelector('[data-t-act="right"]').addEventListener('click', () => {
        if (idx >= state.wrImages.length - 1) return;
        [state.wrImages[idx + 1], state.wrImages[idx]] = [state.wrImages[idx], state.wrImages[idx + 1]];
        renderImgTray();
      });
      card.querySelector('[data-t-act="insert"]').addEventListener('click', () => insertFigureIntoEditor(im));
      card.querySelector('[data-t-act="remove"]').addEventListener('click', () => {
        state.wrImages.splice(idx, 1);
        editorBody.querySelectorAll(`figure[data-media-id="${CSS.escape(im.id)}"]`).forEach((f) => f.remove());
        selectFigure(null);
        renderImgTray();
      });

      wrap.appendChild(card);
    });
  }

  function renderFileTray() {
    const wrap = document.getElementById('fileTrayDrop');
    const empty = document.getElementById('fileTrayEmpty');
    document.getElementById('fileTrayCount').textContent = String(state.wrFiles.length);
    wrap.querySelectorAll('.tray-file-pill').forEach((el) => el.remove());
    empty.style.display = state.wrFiles.length ? 'none' : 'block';

    state.wrFiles.forEach((f, idx) => {
      const pill = document.createElement('div');
      pill.className = 'tray-file-pill';
      pill.innerHTML = `
        <span class="attach-kind ${f.isPrivateLog ? 'log' : ''}">${f.isPrivateLog ? '비공개 로그' : '공개 파일'}</span>
        <span>${esc(f.origName)}</span>
        <span class="attach-sz tabular-nums">${fmtBytes(f.size)}</span>
        <button type="button" class="it-btn it-btn-danger" title="제거">×</button>
      `;
      pill.querySelector('button').addEventListener('click', () => {
        state.wrFiles.splice(idx, 1);
        renderFileTray();
      });
      wrap.appendChild(pill);
    });
  }

  function renderCmAttachPreview() {
    const wrap = document.getElementById('cmAttachPreview');
    if (!state.cmMedia.length) { wrap.style.display = 'none'; wrap.innerHTML = ''; return; }
    wrap.style.display = 'flex';
    wrap.innerHTML = state.cmMedia.map((m, idx) => `
      <div class="cm-att-item">
        ${m.isImage ? `<img src="${esc(resolveUrl(m.url))}" alt="${esc(m.origName)}" />` : `<span class="attach-kind ${m.isPrivateLog ? 'log' : ''}">${m.isPrivateLog ? '비공개' : '파일'}</span>`}
        <span class="cm-att-name">${esc(m.origName)}</span>
        <button type="button" class="it-btn it-btn-danger" data-cm-rm="${idx}">×</button>
      </div>
    `).join('');
    wrap.querySelectorAll('[data-cm-rm]').forEach((b) => {
      b.addEventListener('click', () => {
        const i = Number(b.dataset.cmRm);
        const rm = state.cmMedia.splice(i, 1)[0];
        if (rm) {
          document.getElementById('cmEditor').querySelectorAll(`img[data-media-id="${CSS.escape(rm.id)}"]`).forEach((img) => img.remove());
        }
        renderCmAttachPreview();
      });
    });
  }

  async function handleEditorImages(files, insertNow = true) {
    const msg = document.getElementById('wrMsg');
    const imgs = [...files].filter((f) => /^image\//i.test(f.type) || /\.(png|jpe?g|webp|gif)$/i.test(f.name || ''));
    if (!imgs.length) return;
    setMsg(msg, `이미지 ${imgs.length}장 최적화 업로드 중...`);
    let okCount = 0;
    for (const f of imgs) {
      try {
        const media = await uploadImageToServer(f);
        state.wrImages.push(media);
        if (insertNow) insertFigureIntoEditor(media);
        okCount += 1;
      } catch (e) {
        setMsg(msg, e.message || '이미지 업로드 실패', 'bad');
      }
    }
    renderImgTray();
    if (okCount > 0) setMsg(msg, `이미지 ${okCount}장 저용량 저장 완료`, 'ok');
  }

  async function handleEditorFiles(files) {
    const msg = document.getElementById('wrMsg');
    const isPriv = document.getElementById('wrLogPrivate').checked;
    const list = [...files];
    if (!list.length) return;
    for (const f of list) {
      if (/^image\//i.test(f.type) || /\.(png|jpe?g|webp|gif)$/i.test(f.name || '')) {
        await handleEditorImages([f], true);
        continue;
      }
      try {
        setMsg(msg, `${f.name} 업로드 중...`);
        const media = await uploadAnyFileToServer(f, isPriv);
        state.wrFiles.push(media);
        renderFileTray();
        setMsg(msg, `${f.name} 첨부 완료`, 'ok');
      } catch (e) {
        setMsg(msg, e.message || '파일 업로드 실패', 'bad');
      }
    }
  }

  function cleanEditorHtmlForSubmit(rawRoot) {
    const clone = rawRoot.cloneNode(true);
    clone.querySelectorAll('.img-resize-handle').forEach((h) => h.remove());
    clone.querySelectorAll('figure.sp-img-fig').forEach((fig) => {
      fig.classList.remove('is-selected');
      fig.removeAttribute('contenteditable');
      const w = fig.dataset.width || '100%';
      const a = fig.dataset.align || 'center';
      fig.setAttribute('style', a === 'left'
        ? `width:${w};margin-left:0;margin-right:auto;`
        : a === 'right'
          ? `width:${w};margin-left:auto;margin-right:0;`
          : `width:${w};margin-left:auto;margin-right:auto;`);
    });
    return clone.innerHTML.trim();
  }

  // Handle Ctrl/Cmd+V paste inside rich editor (images + external base64 images)
  editorBody.addEventListener('paste', async (ev) => {
    const cd = ev.clipboardData;
    if (!cd) return;
    const imgFiles = [];
    for (const item of [...(cd.items || [])]) {
      if (item.kind === 'file' && item.type.startsWith('image/')) {
        const f = item.getAsFile();
        if (f) imgFiles.push(f);
      }
    }
    if (imgFiles.length) {
      ev.preventDefault();
      await handleEditorImages(imgFiles, true);
      return;
    }
    // Check pasted HTML containing inline data:image/*
    const pastedHtml = cd.getData('text/html') || '';
    if (pastedHtml.includes('data:image/')) {
      setTimeout(async () => {
        const inlineImgs = [...editorBody.querySelectorAll('img')].filter((i) => /^data:image\//i.test(i.getAttribute('src') || ''));
        for (const imgEl of inlineImgs) {
          try {
            const blob = await fetch(imgEl.src).then((r) => r.blob());
            const media = await uploadImageToServer(new File([blob], 'pasted.png', { type: blob.type || 'image/png' }));
            state.wrImages.push(media);
            const fig = makeEditorFigure(media, '100%', 'center');
            imgEl.replaceWith(fig);
            renderImgTray();
          } catch {}
        }
      }, 40);
    }
  });

  // Drag & Drop inside editor & trays
  const dropWrap = document.getElementById('editorDropWrap');
  const dropOverlay = document.getElementById('editorDropOverlay');
  ['dragenter', 'dragover'].forEach((evt) => {
    dropWrap.addEventListener(evt, (e) => {
      if (state.dragTrayIdx >= 0) return;
      e.preventDefault();
      dropOverlay.classList.add('active');
    });
  });
  ['dragleave', 'drop'].forEach((evt) => {
    dropWrap.addEventListener(evt, (e) => {
      if (evt === 'dragleave' && dropWrap.contains(e.relatedTarget)) return;
      dropOverlay.classList.remove('active');
    });
  });
  dropWrap.addEventListener('drop', async (e) => {
    if (state.dragTrayIdx >= 0) return;
    e.preventDefault();
    const files = e.dataTransfer?.files || [];
    if (files.length) await handleEditorFiles(files);
  });

  const fileTrayDrop = document.getElementById('fileTrayDrop');
  ['dragenter', 'dragover'].forEach((ev) => fileTrayDrop.addEventListener(ev, (e) => { e.preventDefault(); fileTrayDrop.classList.add('is-over'); }));
  ['dragleave', 'drop'].forEach((ev) => fileTrayDrop.addEventListener(ev, () => fileTrayDrop.classList.remove('is-over')));
  fileTrayDrop.addEventListener('drop', async (e) => {
    e.preventDefault();
    if (e.dataTransfer?.files?.length) await handleEditorFiles(e.dataTransfer.files);
  });

  // Toolbar commands
  document.querySelectorAll('[data-ed-cmd]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cmd = btn.dataset.edCmd;
      editorBody.focus();
      if (cmd === 'inlineCode') {
        const sel = window.getSelection();
        const txt = sel && !sel.isCollapsed ? sel.toString() : 'code';
        document.execCommand('insertHTML', false, `<code>${esc(txt)}</code>`);
      } else {
        document.execCommand(cmd, false, null);
      }
    });
  });
  document.getElementById('tbBlockStyle').addEventListener('change', (ev) => {
    editorBody.focus();
    const tag = ev.target.value;
    document.execCommand('formatBlock', false, `<${tag}>`);
    ev.target.value = 'p';
  });
  document.getElementById('tbForeColor').addEventListener('input', (ev) => {
    editorBody.focus();
    document.execCommand('foreColor', false, ev.target.value);
  });

  // Image toolbar buttons
  imgToolBar.querySelectorAll('[data-img-w]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!state.selectedFig) return;
      applyFigureStyle(state.selectedFig, btn.dataset.imgW, state.selectedFig.dataset.align || 'center');
      selectFigure(state.selectedFig);
    });
  });
  imgToolBar.querySelectorAll('[data-img-align]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!state.selectedFig) return;
      applyFigureStyle(state.selectedFig, state.selectedFig.dataset.width || '100%', btn.dataset.imgAlign);
      selectFigure(state.selectedFig);
    });
  });
  document.getElementById('btnImgMoveUp').addEventListener('click', () => moveFigureInline(-1));
  document.getElementById('btnImgMoveDown').addEventListener('click', () => moveFigureInline(1));
  document.getElementById('btnImgRemove').addEventListener('click', () => {
    if (!state.selectedFig) return;
    state.selectedFig.remove();
    selectFigure(null);
  });

  document.getElementById('btnInsertAllImgs').addEventListener('click', () => {
    editorBody.querySelectorAll('figure.sp-img-fig').forEach((f) => f.remove());
    for (const im of state.wrImages) {
      const fig = makeEditorFigure(im, '100%', 'center');
      editorBody.appendChild(fig);
      ensureTrailingParagraph(fig);
    }
    selectFigure(null);
  });

  // File pickers
  document.getElementById('btnEdImage').addEventListener('click', () => document.getElementById('wrImageInput').click());
  document.getElementById('btnTrayAddImg').addEventListener('click', () => document.getElementById('wrImageInput').click());
  document.getElementById('wrImageInput').addEventListener('change', async (ev) => {
    if (ev.target.files?.length) await handleEditorImages(ev.target.files, true);
    ev.target.value = '';
  });
  document.getElementById('btnEdFile').addEventListener('click', () => document.getElementById('wrFileInput').click());
  document.getElementById('btnTrayAddFile').addEventListener('click', () => document.getElementById('wrFileInput').click());
  document.getElementById('wrFileInput').addEventListener('change', async (ev) => {
    if (ev.target.files?.length) await handleEditorFiles(ev.target.files);
    ev.target.value = '';
  });

  // --- Link Modal ---
  function openLinkModal(target) {
    state.linkTarget = target;
    const sel = window.getSelection();
    state.savedRange = (sel && sel.rangeCount > 0) ? sel.getRangeAt(0).cloneRange() : null;
    document.getElementById('linkUrlInput').value = 'https://';
    document.getElementById('linkTextInput').value = sel && !sel.isCollapsed ? sel.toString() : '';
    document.getElementById('linkModal').style.display = 'flex';
    setTimeout(() => document.getElementById('linkUrlInput').focus(), 20);
  }
  document.getElementById('btnEdLink').addEventListener('click', () => openLinkModal('editor'));
  document.getElementById('btnCmLink').addEventListener('click', () => openLinkModal('comment'));
  document.getElementById('btnInsertLinkConfirm').addEventListener('click', () => {
    const url = document.getElementById('linkUrlInput').value.trim();
    const txt = document.getElementById('linkTextInput').value.trim() || url;
    if (!/^https?:\/\/|^mailto:/i.test(url)) { alert('http:// 또는 https://로 시작하는 주소를 입력해 주십시오.'); return; }
    const box = state.linkTarget === 'comment' ? document.getElementById('cmEditor') : editorBody;
    box.focus();
    if (state.savedRange) {
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(state.savedRange);
    }
    document.execCommand('insertHTML', false, `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(txt)}</a>&nbsp;`);
    document.getElementById('linkModal').style.display = 'none';
  });

  // --- Open Write / Edit ---
  function openWriteNew() {
    state.editPostId = null;
    state.editPostPin = '';
    document.getElementById('writeModeTitle').textContent = '새 글 작성';
    document.getElementById('btnSubmitPost').textContent = '등록하기';
    document.getElementById('wrCategory').value = '버그제보';
    document.getElementById('wrCarModel').value = '';
    document.getElementById('wrCarYear').value = '';
    document.getElementById('wrPhoneOs').value = '';
    document.getElementById('wrConnType').value = '';
    document.getElementById('wrConnDetail').value = '';
    const defVer = state.latestAppVer || document.querySelector('#wrAppVer option')?.value || '확인 전';
    ensureAppVerOption(defVer);
    document.getElementById('wrAppVer').value = defVer;
    document.getElementById('wrAuthor').value = state.isAdmin ? '뚜따미' : '';
    document.getElementById('wrAuthor').readOnly = state.isAdmin;
    document.getElementById('wrTitle').value = '';
    document.getElementById('wrPin').value = '';
    document.getElementById('wrPinWrap').style.display = 'flex';
    document.querySelector('.write-title-row')?.classList.remove('is-edit');
    document.getElementById('wrPinned').checked = false;
    document.getElementById('wrStatus').value = 'received';
    document.getElementById('wrResolvedVer').value = '';
    editorBody.innerHTML = '';
    applyCategoryTemplate('버그제보', 'auto');
    syncEnvFormUi();
    state.wrImages = [];
    state.wrFiles = [];
    renderImgTray();
    renderFileTray();
    setMsg(document.getElementById('wrMsg'), '');
    switchView('write');
  }

  function openWriteEdit(post, pin) {
    state.editPostId = post.id;
    state.editPostPin = pin || '';
    const cat = post.category || '버그제보';
    const env = parseEnvFromLegacyPost(post);
    document.getElementById('writeModeTitle').textContent = '게시글 수정';
    document.getElementById('btnSubmitPost').textContent = '수정 저장';
    document.getElementById('wrCategory').value = cat;
    document.getElementById('wrCarModel').value = env.carBase || '';
    document.getElementById('wrCarYear').value = (env.carYearLabel && env.ihuGen) ? `${env.carYearLabel}|${env.ihuGen}` : '';
    document.getElementById('wrPhoneOs').value = env.phoneOs || '';
    document.getElementById('wrConnType').value = env.connType || '';
    document.getElementById('wrConnDetail').value = env.connDetail || '';
    const targetVer = env.appVer || state.latestAppVer || '확인 전';
    ensureAppVerOption(targetVer);
    document.getElementById('wrAppVer').value = targetVer;
    syncEnvFormUi();
    document.getElementById('wrAuthor').value = post.author || '';
    document.getElementById('wrAuthor').readOnly = true;
    document.getElementById('wrTitle').value = post.title || '';
    document.getElementById('wrPinWrap').style.display = 'none';
    document.querySelector('.write-title-row')?.classList.add('is-edit');
    document.getElementById('wrPinned').checked = !!post.pinned;
    document.getElementById('wrStatus').value = post.status || 'received';
    document.getElementById('wrResolvedVer').value = post.resolvedVer || '';

    editorBody.innerHTML = stripEnvQuoteHtml(post.contentHtml || '');
    // Re-attach resize handles & non-editable state on existing figures
    editorBody.querySelectorAll('figure.sp-img-fig').forEach((fig) => {
      fig.setAttribute('contenteditable', 'false');
      const img = fig.querySelector('img');
      if (img && img.getAttribute('src')?.startsWith('/api/feedback/')) img.src = resolveUrl(img.getAttribute('src'));
      if (!fig.querySelector('.img-resize-handle')) {
        const h = document.createElement('span');
        h.className = 'img-resize-handle';
        fig.appendChild(h);
      }
    });

    state.wrImages = (post.images || []).filter((m) => !m.legacy).map((m) => ({ ...m }));
    state.wrFiles = (post.files || []).filter((f) => !f.legacy).map((f) => ({ ...f }));
    renderImgTray();
    renderFileTray();
    setMsg(document.getElementById('wrMsg'), '');
    switchView('write');
  }

  document.getElementById('wrCategory').addEventListener('change', (ev) => {
    const cat = ev.target.value;
    syncEnvFormUi();
    if (!state.editPostId) applyCategoryTemplate(cat, 'auto');
  });
  document.getElementById('wrPhoneOs').addEventListener('change', (ev) => {
    if (ev.target.value === '단독실행' && !document.getElementById('wrConnType').value) {
      document.getElementById('wrConnType').value = '해당없음';
    }
    syncEnvFormUi();
  });
  document.getElementById('wrConnType').addEventListener('change', syncEnvFormUi);
  document.getElementById('btnEdTemplate').addEventListener('click', () => {
    const cat = document.getElementById('wrCategory').value;
    applyCategoryTemplate(cat, 'append');
    editorBody.focus();
  });

  document.getElementById('postForm').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const msg = document.getElementById('wrMsg');
    const btn = document.getElementById('btnSubmitPost');
    const cat = document.getElementById('wrCategory').value;
    const env = readEnvForm();

    if (cat !== '공지' && !state.isAdmin) {
      if (!env.carBase) {
        setMsg(msg, '차종을 선택해 주십시오.', 'bad');
        document.getElementById('wrCarModel').focus();
        return;
      }
      if (STRICT_ENV_CATS.has(cat)) {
        if (!env.carYearLabel) {
          setMsg(msg, '연식 · IHU 세대를 선택해 주십시오.', 'bad');
          document.getElementById('wrCarYear').focus();
          return;
        }
        if (!env.phoneOs) {
          setMsg(msg, '스마트폰 · OS를 선택해 주십시오.', 'bad');
          document.getElementById('wrPhoneOs').focus();
          return;
        }
        if (!env.connType) {
          setMsg(msg, '연결 방식을 선택해 주십시오.', 'bad');
          document.getElementById('wrConnType').focus();
          return;
        }
        if (env.connType === '무선동글' && !env.connDetail) {
          setMsg(msg, '사용 중인 무선 동글 · AI Box 모델명을 입력해 주십시오.', 'bad');
          document.getElementById('wrConnDetail').focus();
          return;
        }
      }
    }

    const hasMedia = state.wrImages.length > 0 || state.wrFiles.length > 0 || !!editorBody.querySelector('img, figure.sp-img-fig');
    if (cat !== '공지' && !hasMedia && isEditorUnmodifiedTemplate()) {
      setMsg(msg, '본문 항목에 증상이나 내용을 한 줄 이상 작성해 주십시오.', 'bad');
      editorBody.focus();
      return;
    }

    btn.disabled = true;
    setMsg(msg, '저장 중...');
    try {
      const cleanedBody = stripEnvQuoteHtml(cleanEditorHtmlForSubmit(editorBody));
      const envQuote = cat === '공지' ? '' : buildEnvQuoteHtml(env);
      const contentHtml = envQuote ? `${envQuote}\n${cleanedBody}` : cleanedBody;
      const summaryFields = formatEnvSummaryFields(env, cat);
      const mediaIds = [...new Set([
        ...state.wrImages.map((m) => m.id),
        ...state.wrFiles.map((f) => f.id),
      ])];
      const payload = {
        category: cat,
        carModel: summaryFields.carModel,
        ihuConn: summaryFields.ihuConn,
        envMeta: cat === '공지' ? null : env,
        author: document.getElementById('wrAuthor').value.trim(),
        title: document.getElementById('wrTitle').value.trim(),
        contentHtml,
        mediaIds,
      };
      if (state.isAdmin) {
        payload.pinned = document.getElementById('wrPinned').checked;
        payload.status = document.getElementById('wrStatus').value;
        payload.resolvedVer = document.getElementById('wrResolvedVer').value.trim();
      }

      let r;
      if (state.editPostId) {
        payload.pin = state.editPostPin;
        r = await fetch(`${FB_API}/posts/${encodeURIComponent(state.editPostId)}`, {
          method: 'PUT',
          headers: adminHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify(payload),
        });
      } else {
        payload.pin = document.getElementById('wrPin').value.trim();
        r = await fetch(`${FB_API}/posts`, {
          method: 'POST',
          headers: adminHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify(payload),
        });
      }
      const data = await r.json().catch(() => ({}));
      if (!r.ok || !data.ok) throw new Error(data.error || '저장에 실패했습니다.');
      await Promise.all([hydrateAppVersionDropdown(), loadPosts()]);
      await openDetail(data.post.id);
    } catch (e) {
      setMsg(msg, e.message || '오류가 발생했습니다.', 'bad');
    } finally {
      btn.disabled = false;
    }
  });

  // --- Comment Composer (Links, Images, Files, Paste/Drop) ---
  const cmEditor = document.getElementById('cmEditor');
  document.querySelectorAll('[data-cm-cmd]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cmd = btn.dataset.cmCmd;
      cmEditor.focus();
      if (cmd === 'code') {
        const sel = window.getSelection();
        const txt = sel && !sel.isCollapsed ? sel.toString() : 'code';
        document.execCommand('insertHTML', false, `<code>${esc(txt)}</code>`);
      } else {
        document.execCommand(cmd, false, null);
      }
    });
  });

  async function handleCmFiles(files) {
    const msg = document.getElementById('cmMsg');
    for (const f of [...files]) {
      try {
        setMsg(msg, `${f.name} 업로드 중...`);
        const isImg = /^image\//i.test(f.type) || /\.(png|jpe?g|webp|gif)$/i.test(f.name || '');
        const media = await uploadAnyFileToServer(f, !isImg && /\.(txt|log|zip)$/i.test(f.name || ''));
        state.cmMedia.push(media);
        if (isImg) {
          cmEditor.focus();
          document.execCommand('insertHTML', false, `<figure class="sp-img-fig" data-media-id="${esc(media.id)}" data-width="60%" data-align="left" style="width:60%;margin-left:0;margin-right:auto;"><img src="${esc(resolveUrl(media.url))}" alt="${esc(media.origName)}" data-media-id="${esc(media.id)}" /></figure><p><br></p>`);
        }
        renderCmAttachPreview();
        setMsg(msg, `${f.name} 첨부 완료`, 'ok');
      } catch (e) {
        setMsg(msg, e.message || '업로드 실패', 'bad');
      }
    }
  }

  document.getElementById('btnCmImage').addEventListener('click', () => document.getElementById('cmImageInput').click());
  document.getElementById('btnCmFile').addEventListener('click', () => document.getElementById('cmFileInput').click());
  document.getElementById('cmImageInput').addEventListener('change', async (ev) => {
    if (ev.target.files?.length) await handleCmFiles(ev.target.files);
    ev.target.value = '';
  });
  document.getElementById('cmFileInput').addEventListener('change', async (ev) => {
    if (ev.target.files?.length) await handleCmFiles(ev.target.files);
    ev.target.value = '';
  });
  cmEditor.addEventListener('paste', async (ev) => {
    const items = [...(ev.clipboardData?.items || [])];
    const imgs = items.filter((it) => it.kind === 'file' && it.type.startsWith('image/')).map((it) => it.getAsFile()).filter(Boolean);
    if (imgs.length) {
      ev.preventDefault();
      await handleCmFiles(imgs);
    }
  });
  cmEditor.addEventListener('dragover', (e) => e.preventDefault());
  cmEditor.addEventListener('drop', async (e) => {
    if (!e.dataTransfer?.files?.length) return;
    e.preventDefault();
    await handleCmFiles(e.dataTransfer.files);
  });

  document.getElementById('commentForm').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (!state.currentPost) return;
    const msg = document.getElementById('cmMsg');
    const btn = document.getElementById('btnCmSubmit');
    btn.disabled = true;
    setMsg(msg, '댓글 등록 중...');
    try {
      const payload = {
        author: state.isAdmin ? '뚜따미' : document.getElementById('cmAuthor').value.trim(),
        pin: document.getElementById('cmPin').value.trim(),
        contentHtml: cmEditor.innerHTML.trim(),
        mediaIds: state.cmMedia.map((m) => m.id),
      };
      const r = await fetch(`${FB_API}/posts/${encodeURIComponent(state.currentPost.id)}/comments`, {
        method: 'POST',
        headers: adminHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok || !data.ok) throw new Error(data.error || '댓글 등록 실패');
      cmEditor.innerHTML = '';
      if (!state.isAdmin) document.getElementById('cmPin').value = '';
      state.cmMedia = [];
      renderCmAttachPreview();
      renderDetail(data.post);
      setMsg(msg, '댓글이 등록되었습니다.', 'ok');
      loadPosts();
    } catch (e) {
      setMsg(msg, e.message || '오류가 발생했습니다.', 'bad');
    } finally {
      btn.disabled = false;
    }
  });

  // --- Wire Filters, Navigation, Admin & Modals ---
  document.querySelectorAll('[data-fb-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeCat = btn.dataset.fbCat;
      state.page = 1;
      document.querySelectorAll('[data-fb-cat]').forEach((b) => b.classList.toggle('active', b === btn));
      renderList();
    });
  });
  document.getElementById('fbStatusFilter').addEventListener('change', () => { state.page = 1; renderList(); });
  document.getElementById('fbSearch').addEventListener('input', () => { state.page = 1; renderList(); });

  document.getElementById('btnOpenWrite').addEventListener('click', openWriteNew);
  document.getElementById('btnCancelWrite').addEventListener('click', () => switchView('list'));
  document.getElementById('btnCancelWriteFoot').addEventListener('click', () => switchView('list'));
  document.getElementById('btnBackToList').addEventListener('click', () => switchView('list'));

  document.getElementById('btnCopyPostLink').addEventListener('click', async () => {
    const url = location.href;
    try { await navigator.clipboard.writeText(url); alert('게시글 링크를 복사했습니다.'); }
    catch { prompt('아래 링크를 복사하세요.', url); }
  });
  document.getElementById('btnEditPost').addEventListener('click', () => {
    if (!state.currentPost) return;
    if (state.isAdmin) { openWriteEdit(state.currentPost, ''); return; }
    const pin = prompt('글 작성 시 입력한 비밀번호를 입력해 주십시오.') || '';
    if (!pin) return;
    openWriteEdit(state.currentPost, pin);
  });
  document.getElementById('btnDeletePost').addEventListener('click', async () => {
    if (!state.currentPost) return;
    let pin = '';
    if (!state.isAdmin) {
      pin = prompt('글 작성 시 입력한 삭제 비밀번호를 입력해 주십시오.') || '';
      if (!pin) return;
    } else if (!confirm('이 게시글을 영구 삭제할까요?')) return;

    const r = await fetch(`${FB_API}/posts/${encodeURIComponent(state.currentPost.id)}`, {
      method: 'DELETE',
      headers: adminHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ pin }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok || !data.ok) { alert(data.error || '삭제에 실패했습니다.'); return; }
    state.currentPost = null;
    switchView('list');
    loadPosts();
  });

  document.getElementById('btnAdminSaveStatus').addEventListener('click', async () => {
    if (!state.isAdmin || !state.currentPost) return;
    const payload = {
      status: document.getElementById('adminStatusSel').value,
      resolvedVer: document.getElementById('adminVerInput').value.trim(),
      pinned: document.getElementById('adminPinChk').checked,
    };
    const r = await fetch(`${FB_API}/admin/posts/${encodeURIComponent(state.currentPost.id)}`, {
      method: 'POST',
      headers: adminHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok || !data.ok) { alert(data.error || '상태 저장 실패'); return; }
    renderDetail(data.post);
    loadPosts();
  });

  document.getElementById('btnAdminAuthOpen').addEventListener('click', () => {
    document.getElementById('adminKeyInput').value = '';
    document.getElementById('adminModalMsg').textContent = '';
    document.getElementById('adminModal').style.display = 'flex';
    setTimeout(() => document.getElementById('adminKeyInput').focus(), 20);
  });
  document.getElementById('btnAdminVerifySubmit').addEventListener('click', async () => {
    const key = document.getElementById('adminKeyInput').value.trim();
    const ok = await verifyAdminKey(key);
    if (ok) {
      document.getElementById('adminModal').style.display = 'none';
      if (state.currentPost) openDetail(state.currentPost.id, false);
    }
  });
  document.getElementById('adminKeyInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); document.getElementById('btnAdminVerifySubmit').click(); }
  });
  document.getElementById('btnAdminLogout').addEventListener('click', () => {
    state.adminKey = '';
    state.isAdmin = false;
    sessionStorage.removeItem(ADMIN_KEY_STORAGE);
    sessionStorage.setItem('sp_fb_local_logout', '1');
    applyAdminUi();
    if (state.currentPost) openDetail(state.currentPost.id, false);
  });

  document.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', () => {
      document.getElementById(el.dataset.closeModal).style.display = 'none';
    });
  });

  window.addEventListener('popstate', () => {
    const pid = new URLSearchParams(location.search).get('post');
    if (pid) openDetail(pid, false);
    else switchView('list', false);
  });

  // --- Boot ---
  (async function init() {
    const savedKey = sessionStorage.getItem(ADMIN_KEY_STORAGE);
    if (savedKey) {
      await verifyAdminKey(savedKey, true);
    } else if (location.port === '4840' && location.pathname.startsWith('/preview') && sessionStorage.getItem('sp_fb_local_logout') !== '1') {
      try {
        const lr = await fetch('/api/local-admin-key');
        const ld = await lr.json().catch(() => ({}));
        if (lr.ok && ld.adminKey) await verifyAdminKey(ld.adminKey, true);
        else applyAdminUi();
      } catch { applyAdminUi(); }
    } else {
      applyAdminUi();
    }

    await Promise.all([hydrateAppVersionDropdown(), loadPosts()]);
    const pid = new URLSearchParams(location.search).get('post');
    if (pid) openDetail(pid, false);
  })();
})();
