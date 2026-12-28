/* car3d.js - Sensus Play 60fps Continuous In-Place 3D Volvo Digital Twin Engine
 * Supports 5 Volvo SPA/CMA models (XC90, XC60, S90, V90 CC, XC40),
 * 6 OEM metallic clearcoat paint colors, smooth Catmull-Clark subdivided bodies,
 * locked telephoto turntable (0.00px pivot shift, 0.00% scale jump across 360°),
 * and 12 live animated vehicle states (doors, trunk, windows, sunroof, tyres,
 * seatbelts, Thor's Hammer headlights, amber hazards, sweeping wipers, 3300K dome light).
 */
(function () {
  'use strict';

  const THREE = window.THREE;
  if (!THREE) {
    console.warn('[car3d] THREE global not found');
    return;
  }

  // ── Volvo SPA / CMA Lineup Dimensions & Silhouette Profiles ─────────────────
  const VOLVO_MODELS = [
    {
      id: 'xc90', name: 'XC90', sub: '플래그십 7인승 SUV',
      length: 4.95, width: 1.94, height: 1.75, wheelbase: 2.98, clearance: 0.22,
      wheelR: 0.39, wheelW: 0.265,
      hoodH: 1.04, beltH: 1.12, roofH: 1.75,
      noseZ: 2.47, hoodZ: 1.12, aTopZ: 0.30, bZ: -0.16, cZ: -1.14, dTopZ: -1.84, tailZ: -2.44,
      rearDropZ: -2.42, rearDeckH: 1.15,
      type: 'suv', roofRails: true, rearWiper: true, cladding: false, contrastRoof: false,
      tailStyle: 'vertical-L', grilleH: 0.26, grilleW: 0.94, shoulderCrease: 1.0,
      greenhouseTumble: 0.78, roofWidth: 1.44,
      kinkRear: false,
    },
    {
      id: 'xc60', name: 'XC60', sub: '미드사이즈 다이내믹 SUV',
      length: 4.71, width: 1.90, height: 1.64, wheelbase: 2.87, clearance: 0.21,
      wheelR: 0.375, wheelW: 0.255,
      hoodH: 0.98, beltH: 1.05, roofH: 1.64,
      noseZ: 2.35, hoodZ: 1.04, aTopZ: 0.22, bZ: -0.18, cZ: -1.04, dTopZ: -1.62, tailZ: -2.30,
      rearDropZ: -2.28, rearDeckH: 1.08,
      type: 'suv', roofRails: true, rearWiper: true, cladding: false, contrastRoof: false,
      tailStyle: 'vertical-L-wide', grilleH: 0.24, grilleW: 0.92, shoulderCrease: 1.0,
      greenhouseTumble: 0.75, roofWidth: 1.38,
      kinkRear: false,
    },
    {
      id: 's90', name: 'S90', sub: '이그제큐티브 세단',
      length: 4.96, width: 1.88, height: 1.43, wheelbase: 2.94, clearance: 0.145,
      wheelR: 0.35, wheelW: 0.245,
      hoodH: 0.85, beltH: 0.92, roofH: 1.43,
      noseZ: 2.48, hoodZ: 1.08, aTopZ: 0.22, bZ: -0.16, cZ: -0.84, dTopZ: -0.92, tailZ: -2.44,
      rearDropZ: -2.36, rearDeckH: 0.96,
      type: 'sedan', roofRails: false, rearWiper: false, cladding: false, contrastRoof: false,
      tailStyle: 'sedan-C', grilleH: 0.22, grilleW: 0.94, shoulderCrease: 1.0,
      greenhouseTumble: 0.74, roofWidth: 1.30,
      kinkRear: false,
    },
    {
      id: 'v90cc', name: 'V90 CC', sub: '크로스컨트리 왜건',
      length: 4.94, width: 1.90, height: 1.53, wheelbase: 2.94, clearance: 0.21,
      wheelR: 0.365, wheelW: 0.25,
      hoodH: 0.90, beltH: 0.97, roofH: 1.53,
      noseZ: 2.47, hoodZ: 1.08, aTopZ: 0.24, bZ: -0.16, cZ: -1.08, dTopZ: -1.76, tailZ: -2.44,
      rearDropZ: -2.40, rearDeckH: 1.01,
      type: 'wagon', roofRails: true, rearWiper: true, cladding: true, contrastRoof: false,
      tailStyle: 'vertical-L-wide', grilleH: 0.23, grilleW: 0.92, shoulderCrease: 1.0,
      greenhouseTumble: 0.76, roofWidth: 1.38,
      kinkRear: false,
    },
    {
      id: 'xc40', name: 'XC40', sub: '컴팩트 어반 SUV',
      length: 4.44, width: 1.86, height: 1.64, wheelbase: 2.70, clearance: 0.21,
      wheelR: 0.36, wheelW: 0.245,
      hoodH: 0.98, beltH: 1.06, roofH: 1.64,
      noseZ: 2.22, hoodZ: 0.98, aTopZ: 0.22, bZ: -0.16, cZ: -0.96, dTopZ: -1.62, tailZ: -2.18,
      rearDropZ: -2.14, rearDeckH: 1.09,
      type: 'suv', roofRails: true, rearWiper: true, cladding: true, contrastRoof: true,
      tailStyle: 'vertical-L-compact', grilleH: 0.24, grilleW: 0.88, shoulderCrease: 1.0,
      greenhouseTumble: 0.77, roofWidth: 1.36,
      kinkRear: true,
    },
  ];

  // ── Volvo OEM Clearcoat Metallic Palette ────────────────────────────────────
  const VOLVO_PAINTS = [
    { id: 'onyx',    name: '오닉스 블랙',     hex: '#141923', metalness: 0.78, roughness: 0.19, clearcoat: 1.0, clearcoatRoughness: 0.06, envInt: 1.45 },
    { id: 'white',   name: '크리스탈 화이트',   hex: '#eef2f6', metalness: 0.24, roughness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.05, envInt: 1.15 },
    { id: 'denim',   name: '데님 블루',       hex: '#1c3e66', metalness: 0.72, roughness: 0.20, clearcoat: 1.0, clearcoatRoughness: 0.06, envInt: 1.38 },
    { id: 'thunder', name: '썬더 그레이',     hex: '#596370', metalness: 0.62, roughness: 0.21, clearcoat: 1.0, clearcoatRoughness: 0.06, envInt: 1.30 },
    { id: 'fusion',  name: '퓨전 레드',       hex: '#9a1b27', metalness: 0.68, roughness: 0.19, clearcoat: 1.0, clearcoatRoughness: 0.05, envInt: 1.38 },
    { id: 'silver',  name: '실버 던',         hex: '#b9c3cf', metalness: 0.82, roughness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.05, envInt: 1.35 },
  ];

  // ── Smooth Catmull-Clark Subdivision (All-Quad, Zero Pole Pinching) ─────────
  function catmullClark(verts, faces, iterations) {
    let V = verts.map(p => [p[0], p[1], p[2]]);
    let F = faces.map(f => f.slice());

    for (let it = 0; it < iterations; it++) {
      const fPts = F.map(f => {
        let sx = 0, sy = 0, sz = 0;
        for (let i = 0; i < f.length; i++) {
          const p = V[f[i]];
          sx += p[0]; sy += p[1]; sz += p[2];
        }
        const inv = 1 / f.length;
        return [sx * inv, sy * inv, sz * inv];
      });

      const edgeMap = new Map();
      const vFaces = Array.from({ length: V.length }, () => []);
      const vEdges = Array.from({ length: V.length }, () => []);

      for (let fi = 0; fi < F.length; fi++) {
        const f = F[fi];
        for (let i = 0; i < f.length; i++) {
          const a = f[i];
          const b = f[(i + 1) % f.length];
          vFaces[a].push(fi);
          const key = a < b ? `${a}_${b}` : `${b}_${a}`;
          let e = edgeMap.get(key);
          if (!e) {
            e = { a: Math.min(a, b), b: Math.max(a, b), faces: [], idx: -1 };
            edgeMap.set(key, e);
            vEdges[a].push(e);
            vEdges[b].push(e);
          }
          e.faces.push(fi);
        }
      }

      const newV = [];
      const vIdx = new Array(V.length);
      for (let i = 0; i < V.length; i++) {
        const n = vFaces[i].length;
        if (n === 0) {
          vIdx[i] = newV.length;
          newV.push(V[i].slice());
          continue;
        }
        const edges = vEdges[i];
        const bEdges = edges.filter(e => e.faces.length === 1);
        if (bEdges.length >= 2) {
          let bx = V[i][0] * 0.75, by = V[i][1] * 0.75, bz = V[i][2] * 0.75;
          for (let k = 0; k < 2; k++) {
            const other = bEdges[k].a === i ? bEdges[k].b : bEdges[k].a;
            bx += V[other][0] * 0.125;
            by += V[other][1] * 0.125;
            bz += V[other][2] * 0.125;
          }
          vIdx[i] = newV.length;
          newV.push([bx, by, bz]);
        } else {
          let fx = 0, fy = 0, fz = 0;
          for (const fi of vFaces[i]) {
            fx += fPts[fi][0]; fy += fPts[fi][1]; fz += fPts[fi][2];
          }
          fx /= n; fy /= n; fz /= n;
          let rx = 0, ry = 0, rz = 0;
          const m = edges.length;
          for (const e of edges) {
            rx += (V[e.a][0] + V[e.b][0]) * 0.5;
            ry += (V[e.a][1] + V[e.b][1]) * 0.5;
            rz += (V[e.a][2] + V[e.b][2]) * 0.5;
          }
          rx /= m; ry /= m; rz /= m;
          const p = V[i];
          vIdx[i] = newV.length;
          newV.push([
            (fx + 2 * rx + (n - 3) * p[0]) / n,
            (fy + 2 * ry + (n - 3) * p[1]) / n,
            (fz + 2 * rz + (n - 3) * p[2]) / n,
          ]);
        }
      }

      const fIdx = fPts.map(fp => {
        const id = newV.length;
        newV.push(fp);
        return id;
      });

      for (const e of edgeMap.values()) {
        const pa = V[e.a], pb = V[e.b];
        let mx = (pa[0] + pb[0]) * 0.5;
        let my = (pa[1] + pb[1]) * 0.5;
        let mz = (pa[2] + pb[2]) * 0.5;
        if (e.faces.length === 2) {
          const f0 = fPts[e.faces[0]], f1 = fPts[e.faces[1]];
          mx = (pa[0] + pb[0] + f0[0] + f1[0]) * 0.25;
          my = (pa[1] + pb[1] + f0[1] + f1[1]) * 0.25;
          mz = (pa[2] + pb[2] + f0[2] + f1[2]) * 0.25;
        }
        e.idx = newV.length;
        newV.push([mx, my, mz]);
      }

      const newF = [];
      for (let fi = 0; fi < F.length; fi++) {
        const f = F[fi];
        const fc = fIdx[fi];
        const len = f.length;
        for (let i = 0; i < len; i++) {
          const vCurr = f[i];
          const vNext = f[(i + 1) % len];
          const vPrev = f[(i - 1 + len) % len];
          const e1 = edgeMap.get(vCurr < vNext ? `${vCurr}_${vNext}` : `${vNext}_${vCurr}`).idx;
          const e2 = edgeMap.get(vPrev < vCurr ? `${vPrev}_${vCurr}` : `${vCurr}_${vPrev}`).idx;
          newF.push([vIdx[vCurr], e1, fc, e2]);
        }
      }
      V = newV;
      F = newF;
    }

    const pos = new Float32Array(F.length * 6 * 3);
    let o = 0;
    for (let fi = 0; fi < F.length; fi++) {
      const f = F[fi];
      const a = V[f[0]], b = V[f[1]], c = V[f[2]], d = V[f[3]];
      pos[o++] = a[0]; pos[o++] = a[1]; pos[o++] = a[2];
      pos[o++] = b[0]; pos[o++] = b[1]; pos[o++] = b[2];
      pos[o++] = c[0]; pos[o++] = c[1]; pos[o++] = c[2];
      pos[o++] = a[0]; pos[o++] = a[1]; pos[o++] = a[2];
      pos[o++] = c[0]; pos[o++] = c[1]; pos[o++] = c[2];
      pos[o++] = d[0]; pos[o++] = d[1]; pos[o++] = d[2];
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.computeVertexNormals();
    return geo;
  }

  // Smooth rounded all-quad grid box via Catmull-Clark
  function makeSculptedBox(sx, sy, sz, nx, ny, nz, iter, deform) {
    // Build closed all-quad shell with 6 subdivided faces indexed cleanly by integer grid coords
    const verts = [];
    const idxMap = new Map();
    const getV = (ix, iy, iz) => {
      const k = `${ix},${iy},${iz}`;
      if (idxMap.has(k)) return idxMap.get(k);
      let x = (ix / nx - 0.5) * sx;
      let y = (iy / ny - 0.5) * sy;
      let z = (iz / nz - 0.5) * sz;
      if (deform) {
        const p = deform(x, y, z, ix / nx, iy / ny, iz / nz);
        x = p[0]; y = p[1]; z = p[2];
      }
      const id = verts.length;
      verts.push([x, y, z]);
      idxMap.set(k, id);
      return id;
    };
    const quads = [];
    // +Z front
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++)
      quads.push([getV(x, y, nz), getV(x + 1, y, nz), getV(x + 1, y + 1, nz), getV(x, y + 1, nz)]);
    // -Z rear
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++)
      quads.push([getV(x + 1, y, 0), getV(x, y, 0), getV(x, y + 1, 0), getV(x + 1, y + 1, 0)]);
    // +X left side
    for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++)
      quads.push([getV(nx, y, z + 1), getV(nx, y, z), getV(nx, y + 1, z), getV(nx, y + 1, z + 1)]);
    // -X right side
    for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++)
      quads.push([getV(0, y, z), getV(0, y, z + 1), getV(0, y + 1, z + 1), getV(0, y + 1, z)]);
    // +Y top
    for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++)
      quads.push([getV(x, ny, z + 1), getV(x + 1, ny, z + 1), getV(x + 1, ny, z), getV(x, ny, z)]);
    // -Y bottom
    for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++)
      quads.push([getV(x, 0, z), getV(x + 1, 0, z), getV(x + 1, 0, z + 1), getV(x, 0, z + 1)]);

    return catmullClark(verts, quads, iter);
  }

  // Smoothly sample a 1D piecewise-linear curve with cosine/smoothstep rounding
  function sampleProfile(z, pts) {
    if (z >= pts[0][0]) return pts[0][1];
    if (z <= pts[pts.length - 1][0]) return pts[pts.length - 1][1];
    for (let i = 0; i < pts.length - 1; i++) {
      const z0 = pts[i][0], y0 = pts[i][1];
      const z1 = pts[i + 1][0], y1 = pts[i + 1][1];
      if (z <= z0 && z >= z1) {
        const t = (z0 - z) / (z0 - z1 || 1e-6);
        return y0 + (y1 - y0) * t;
      }
    }
    return pts[pts.length - 1][1];
  }

  // Build luxury dark studio reflection PMREM texture (prevents white blowout on tinted glass!)
  function createStudioEnvironment(renderer, isDay) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();

    // Rich dark studio dome with crisp overhead & side softbox strips
    const domeGeo = new THREE.SphereGeometry(28, 32, 16);
    const domeMat = new THREE.MeshBasicMaterial({
      color: isDay ? 0x2a313d : 0x0b0f17,
      side: THREE.BackSide,
    });
    envScene.add(new THREE.Mesh(domeGeo, domeMat));

    // Floor bounce (subtle cool grey so lower body panels have sculpted contrast)
    const floorStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 40),
      new THREE.MeshBasicMaterial({ color: isDay ? 0x3b4454 : 0x0e141f, side: THREE.DoubleSide })
    );
    floorStrip.rotation.x = -Math.PI / 2;
    floorStrip.position.y = -4;
    envScene.add(floorStrip);

    // Overhead longitudinal softbox strip (classic automotive photography highlight ribbon!)
    const addBox = (w, h, color, pos, rot) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
      );
      m.position.set(pos[0], pos[1], pos[2]);
      if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
      envScene.add(m);
    };

    const softWhite = new THREE.Color(isDay ? 0xf5f8ff : 0xeaf2ff).multiplyScalar(isDay ? 3.2 : 3.8);
    const softBlue = new THREE.Color(0x9ec5ff).multiplyScalar(isDay ? 1.5 : 2.1);
    const softWarm = new THREE.Color(0xfff1dc).multiplyScalar(isDay ? 1.6 : 1.5);

    // Main center overhead ribbon
    addBox(3.2, 22, softWhite, [0, 10.5, 0], [Math.PI / 2, 0, 0]);
    // Side rim highlight strips (sculpts Volvo shoulder line cleanly)
    addBox(2.2, 20, softBlue, [11.5, 4.8, 0], [0, -Math.PI / 2, 0]);
    addBox(2.2, 20, softWarm, [-11.5, 4.8, 0], [0, Math.PI / 2, 0]);
    // Narrow lower side horizon ribbons (gives crisp door crease reflection)
    addBox(16, 1.3, new THREE.Color(0xdde8f8).multiplyScalar(isDay ? 1.8 : 2.0), [0, 1.2, 14], [0, Math.PI, 0]);
    addBox(16, 1.2, new THREE.Color(0xc5d7f2).multiplyScalar(isDay ? 1.5 : 1.7), [0, 1.6, -14], [0, 0, 0]);
    // Subtle front/rear upper kickers
    addBox(12, 2.2, new THREE.Color(0xf0f6ff).multiplyScalar(2.4), [0, 7.6, 10], [0.55, Math.PI, 0]);
    addBox(12, 2.0, new THREE.Color(0xdce8fa).multiplyScalar(2.0), [0, 7.6, -10], [-0.55, 0, 0]);

    const rt = pmrem.fromScene(envScene, 0.025);
    pmrem.dispose();
    return rt.texture;
  }

  // Soft studio contact shadow canvas texture
  function createContactShadowTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 512, 512);
    // Elongated soft under-body shadow
    const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 236);
    grad.addColorStop(0.0, 'rgba(0,0,0,0.72)');
    grad.addColorStop(0.45, 'rgba(0,0,0,0.46)');
    grad.addColorStop(0.75, 'rgba(0,0,0,0.14)');
    grad.addColorStop(1.0, 'rgba(0,0,0,0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  // Soft radial light glow sprite texture
  function createGlowTexture(innerHex, midRgba) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0.0, innerHex);
    g.addColorStop(0.28, midRgba);
    g.addColorStop(1.0, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Soft forward headlight floor beam texture
  function createFloorBeamTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(128, 250, 128, 16);
    g.addColorStop(0.0, 'rgba(232,245,255,0.62)');
    g.addColorStop(0.45, 'rgba(200,228,255,0.22)');
    g.addColorStop(1.0, 'rgba(180,215,255,0.0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(96, 256);
    ctx.lineTo(160, 256);
    ctx.lineTo(250, 10);
    ctx.lineTo(6, 10);
    ctx.closePath();
    ctx.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // ── Shared Wheel Builder (Open 10-Spoke Diamond-Cut Rim + Recessed Brake Rotor) ──
  function createVolvoWheel(r, w, materials) {
    const g = new THREE.Group();

    // Sculpted tyre profile via LatheGeometry (rounded shoulders, deep sidewall)
    const rimR = r * 0.68;
    const hw = w * 0.5;
    const pts = [
      new THREE.Vector2(rimR, -hw * 0.86),
      new THREE.Vector2(rimR + (r - rimR) * 0.35, -hw * 0.96),
      new THREE.Vector2(r - 0.025, -hw * 0.92),
      new THREE.Vector2(r, -hw * 0.72),
      new THREE.Vector2(r, hw * 0.72),
      new THREE.Vector2(r - 0.025, hw * 0.92),
      new THREE.Vector2(rimR + (r - rimR) * 0.35, hw * 0.96),
      new THREE.Vector2(rimR, hw * 0.86),
    ];
    const tyreGeo = new THREE.LatheGeometry(pts, 40);
    tyreGeo.rotateZ(Math.PI / 2);
    const tyre = new THREE.Mesh(tyreGeo, materials.tyre);
    g.add(tyre);

    // Recessed dark gunmetal inner barrel (NEVER wider than spokes!)
    const barrelGeo = new THREE.CylinderGeometry(rimR * 0.92, rimR * 0.92, w * 0.74, 32, 1, true);
    barrelGeo.rotateZ(Math.PI / 2);
    const barrel = new THREE.Mesh(barrelGeo, materials.wheelDark);
    g.add(barrel);

    // Dark rear backing plate inside barrel (blocks seeing straight through the car)
    const backDiscGeo = new THREE.CircleGeometry(rimR * 0.93, 28);
    const backDisc = new THREE.Mesh(backDiscGeo, materials.wheelDark);
    backDisc.rotation.y = Math.PI / 2;
    backDisc.position.x = -hw * 0.1;
    g.add(backDisc);
    const backDiscIn = backDisc.clone();
    backDiscIn.rotation.y = -Math.PI / 2;
    backDiscIn.position.x = -hw * 0.1;
    g.add(backDiscIn);

    // Outer machined silver rim lip ring
    const lipGeo = new THREE.TorusGeometry(rimR * 0.985, 0.014, 10, 36);
    lipGeo.rotateY(Math.PI / 2);
    const lipOut = new THREE.Mesh(lipGeo, materials.alloy);
    lipOut.position.x = hw * 0.82;
    g.add(lipOut);

    // Brake rotor disc + silver caliper (visible behind open spokes!)
    const rotorGeo = new THREE.CylinderGeometry(rimR * 0.68, rimR * 0.68, 0.024, 28);
    rotorGeo.rotateZ(Math.PI / 2);
    const rotor = new THREE.Mesh(rotorGeo, materials.brakeRotor);
    rotor.position.x = hw * 0.20;
    g.add(rotor);

    const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.052, rimR * 0.42, rimR * 0.24), materials.caliper);
    caliper.position.set(hw * 0.28, rimR * 0.18, -rimR * 0.48);
    g.add(caliper);

    // 10 sculpted Volvo diamond-cut V-spokes sitting cleanly OUTSIDE barrel & rotor
    const spokeLen = rimR * 0.83;
    const spokeGeo = new THREE.BoxGeometry(0.024, spokeLen, 0.025);
    for (let i = 0; i < 5; i++) {
      const baseAngle = (i / 5) * Math.PI * 2;
      for (const sgn of [-1, 1]) {
        const sp = new THREE.Mesh(spokeGeo, materials.alloy);
        const a = baseAngle + sgn * 0.11;
        sp.position.set(hw * 0.72, Math.cos(a) * (spokeLen * 0.50), Math.sin(a) * (spokeLen * 0.50));
        sp.rotation.x = -(a + sgn * 0.12);
        sp.rotation.z = -0.10;
        g.add(sp);
        // Dark contrast inner flute beside spoke
        const fl = new THREE.Mesh(new THREE.BoxGeometry(0.016, spokeLen * 0.90, 0.016), materials.wheelDark);
        fl.position.set(hw * 0.63, Math.cos(a + sgn * 0.04) * (spokeLen * 0.48), Math.sin(a + sgn * 0.04) * (spokeLen * 0.48));
        fl.rotation.x = -(a + sgn * 0.14);
        g.add(fl);
      }
    }

    // Center cap + Volvo emblem dot
    const hubGeo = new THREE.CylinderGeometry(rimR * 0.20, rimR * 0.22, 0.042, 20);
    hubGeo.rotateZ(Math.PI / 2);
    const hub = new THREE.Mesh(hubGeo, materials.wheelDark);
    hub.position.x = hw * 0.76;
    g.add(hub);
    const capGeo = new THREE.CylinderGeometry(rimR * 0.11, rimR * 0.11, 0.012, 20);
    capGeo.rotateZ(Math.PI / 2);
    const cap = new THREE.Mesh(capGeo, materials.chrome);
    cap.position.x = hw * 0.86;
    g.add(cap);

    // Pulsing tyre pressure alert halo ring
    const alertGeo = new THREE.TorusGeometry(r * 1.07, 0.022, 10, 40);
    alertGeo.rotateY(Math.PI / 2);
    const alertRing = new THREE.Mesh(
      alertGeo,
      new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.0, depthWrite: false })
    );
    alertRing.position.x = hw * 0.65;
    alertRing.visible = false;
    g.add(alertRing);

    return { group: g, alertRing };
  }

  // ── Build Complete Volvo Model Mesh Assembly ────────────────────────────────
  function buildVolvoCar(model, paint, materials) {
    const root = new THREE.Group();
    const bodyMat = materials.body;
    bodyMat.color.set(paint.hex);
    bodyMat.metalness = paint.metalness;
    bodyMat.roughness = paint.roughness;
    bodyMat.clearcoat = paint.clearcoat;
    bodyMat.clearcoatRoughness = paint.clearcoatRoughness;
    bodyMat.envMapIntensity = paint.envInt;

    const L = model.length;
    const W = model.width;
    const H = model.height;
    const wb = model.wheelbase;
    const frontAxleZ = wb * 0.50;
    const rearAxleZ = -wb * 0.50;
    const bodyBottom = model.clearance + 0.04;
    const bodyMidH = model.beltH - bodyBottom;
    const halfW = W * 0.5;
    const wheelR = model.wheelR;

    // 1. Sculpted Lower Body Shell (Catmull-Clark subdivided all-quad cage!)
    const lowerGeo = makeSculptedBox(W, bodyMidH, L * 0.99, 8, 5, 16, 2, (x, y, z, u, v, w) => {
      const zn = z / (L * 0.5); // -1 rear .. +1 front
      const yn = v; // 0 bottom .. 1 beltline
      const absX = Math.abs(x) / halfW;

      // Plan-view corner rounding (athletic taper at nose & tail corners)
      let planTaper = 1.0;
      if (zn > 0.68) {
        const t = (zn - 0.68) / 0.32;
        planTaper = 1.0 - 0.17 * t * t;
      } else if (zn < -0.72) {
        const t = (-0.72 - zn) / 0.28;
        planTaper = 1.0 - 0.13 * t * t;
      }

      // Hood/deck longitudinal height profile (sleek sloping Volvo hood!)
      let topY = model.beltH;
      if (z > model.hoodZ - 0.08) {
        const t = Math.min(1, Math.max(0, (z - (model.hoodZ - 0.08)) / (model.noseZ - (model.hoodZ - 0.08))));
        topY = model.beltH - 0.05 * t - 0.16 * t * t - 0.12 * Math.pow(t, 4);
      } else if (model.type === 'sedan' && z < model.cZ) {
        const t = Math.min(1, (model.cZ - z) / (model.cZ - model.tailZ));
        topY = model.beltH + 0.035 - 0.08 * t * t;
      } else if (model.type !== 'sedan' && z < model.tailZ + 0.32) {
        const t = Math.min(1, (model.tailZ + 0.32 - z) / 0.32);
        topY = model.beltH + 0.01 - 0.05 * t * t;
      }

      // Side section crown (athletic inward lower rocker & subtle upper shoulder crease)
      let secW = 1.0;
      if (yn < 0.28) {
        const t = (0.28 - yn) / 0.28;
        secW -= 0.08 * t * t;
      } else if (yn > 0.68) {
        const t = (yn - 0.68) / 0.32;
        secW -= 0.055 * t * t;
      }
      // Signature Volvo fender flare bulge around front & rear wheel arches
      const df = Math.abs(z - frontAxleZ);
      const dr = Math.abs(z - rearAxleZ);
      const nearWheel = Math.max(
        df < wheelR * 1.38 ? Math.cos((df / (wheelR * 1.38)) * Math.PI * 0.5) : 0,
        dr < wheelR * 1.38 ? Math.cos((dr / (wheelR * 1.38)) * Math.PI * 0.5) : 0
      );
      secW += nearWheel * 0.042 * (1 - Math.abs(yn - 0.42));

      // Gentle hood crown center dome + crisp sculpted shoulder
      let py = bodyBottom + yn * (topY - bodyBottom);
      if (yn > 0.88 && z > model.hoodZ - 0.1) {
        py += 0.040 * (1.0 - absX * absX);
      }
      // Swept-back outer corners on front & rear bumpers
      let pz = z;
      if (zn > 0.76) {
        pz -= 0.18 * absX * absX * ((zn - 0.76) / 0.24);
      } else if (zn < -0.78) {
        pz += 0.12 * absX * absX * ((-0.78 - zn) / 0.22);
      }
      // Slight bumper slope-in at lower chin & rear diffuser
      if (yn < 0.26) {
        const t = (0.26 - yn) / 0.26;
        if (zn > 0.82) { py += 0.065 * t * ((zn - 0.82) / 0.18); pz -= 0.05 * t * ((zn - 0.82) / 0.18); }
        if (zn < -0.82) { py += 0.065 * t * ((-0.82 - zn) / 0.18); pz += 0.04 * t * ((-0.82 - zn) / 0.18); }
      }

      // Carve deep circular wheel-well pockets so wheels sit cleanly in real arches
      let px = x * planTaper * secW;
      if (absX > 0.58 && yn < 0.74) {
        const checkArch = (az) => {
          const dz = z - az;
          const dy = py - wheelR;
          const dist = Math.hypot(dz, dy);
          if (dist < wheelR * 1.15 && py > model.clearance - 0.05) {
            return Math.max(0, 1 - dist / (wheelR * 1.15));
          }
          return 0;
        };
        const arch = Math.max(checkArch(frontAxleZ), checkArch(rearAxleZ));
        if (arch > 0) {
          // Push body inward strongly inside wheel arch so full 10-spoke rim shines unobstructed
          px *= (1.0 - Math.min(0.42, Math.pow(arch, 0.55) * 0.65));
        }
      }
      return [px, py, pz];
    });
    const lowerBody = new THREE.Mesh(lowerGeo, bodyMat);
    root.add(lowerBody);

    // 2. Dark matte wheel-arch liners (OPEN-ENDED inside arch, BackSide!) & under-floor pan
    const underPan = new THREE.Mesh(
      new THREE.BoxGeometry(W * 0.72, 0.08, L * 0.84),
      materials.trimDark
    );
    underPan.position.set(0, bodyBottom + 0.03, 0);
    root.add(underPan);

    for (const az of [frontAxleZ, rearAxleZ]) {
      for (const side of [-1, 1]) {
        // Open-ended recessed dark arch sleeve sitting strictly INSIDE behind the wheel face
        const linerGeo = new THREE.CylinderGeometry(wheelR * 1.07, wheelR * 1.07, model.wheelW * 1.15, 28, 1, true, 0, Math.PI);
        linerGeo.rotateZ(Math.PI / 2);
        linerGeo.rotateX(-Math.PI / 2); // arc goes over top (+Y), open at bottom (-Y)
        const linerMat = materials.trimDark.clone();
        linerMat.side = THREE.DoubleSide;
        const liner = new THREE.Mesh(linerGeo, linerMat);
        liner.position.set(side * (halfW - model.wheelW * 0.72), wheelR + 0.01, az);
        root.add(liner);

        // Inner circular shadow bulkhead far behind the wheel so you never see through
        const wellBack = new THREE.Mesh(
          new THREE.CircleGeometry(wheelR * 1.08, 24),
          linerMat
        );
        wellBack.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
        wellBack.position.set(side * (halfW - model.wheelW * 1.25), wheelR + 0.01, az);
        root.add(wellBack);

        // Thin sculpted wheel-arch fender eyebrow lip framing the TOP edge of each wheel
        const lipArchGeo = new THREE.TorusGeometry(wheelR * 1.09, model.cladding ? 0.028 : 0.018, 8, 28, Math.PI * 1.02);
        lipArchGeo.rotateY(Math.PI / 2);
        const lipArch = new THREE.Mesh(lipArchGeo, model.cladding ? materials.trimDark : bodyMat);
        lipArch.position.set(side * (halfW - 0.03), wheelR + 0.01, az);
        root.add(lipArch);
      }
    }

    // 3. Sculpted Greenhouse / Upper Cabin Shell (Dark Tinted Glass Core + Body-Colored Pillars & Roof!)
    const cabinBottomY = model.beltH - 0.08;
    const cabinTopY = model.roofH;
    const sedanRearGlassZ = -1.72;
    const cabinEndZ = model.type === 'sedan' ? -1.74 : model.tailZ + 0.14;
    const cabinLen = model.hoodZ - cabinEndZ;
    const cabinCenterZ = (model.hoodZ + cabinEndZ) * 0.5;
    const roofW = model.roofWidth;
    const cabinBaseW = W * 0.87;

    const glassProfileTop = model.type === 'sedan'
      ? [
          [model.hoodZ - 0.06, model.beltH - 0.02],
          [model.aTopZ, model.roofH],
          [model.bZ, model.roofH + 0.012],
          [model.dTopZ, model.roofH - 0.03],
          [sedanRearGlassZ, model.beltH + 0.01],
        ]
      : model.type === 'wagon'
      ? [
          [model.hoodZ - 0.06, model.beltH - 0.02],
          [model.aTopZ, model.roofH],
          [model.bZ, model.roofH + 0.015],
          [model.cZ, model.roofH - 0.01],
          [model.dTopZ, model.roofH - 0.07],
          [model.tailZ + 0.12, model.rearDeckH - 0.04],
        ]
      : [
          [model.hoodZ - 0.08, model.beltH - 0.02],
          [model.aTopZ, model.roofH],
          [model.bZ, model.roofH + 0.012],
          [model.cZ, model.roofH - 0.01],
          [model.dTopZ, model.roofH - 0.055],
          [model.tailZ + 0.12, model.rearDeckH - 0.04],
        ];

    const glassH = cabinTopY - cabinBottomY;
    const glassGeo = makeSculptedBox(cabinBaseW, glassH, cabinLen, 6, 4, 10, 2, (x, y, z, u, v, w) => {
      const yn = v; // 0 belt .. 1 roof
      const pz = z + cabinCenterZ;
      const topAtZ = sampleProfile(pz, glassProfileTop);
      const tumble = 1.0 - (1.0 - roofW / cabinBaseW) * Math.pow(yn, 0.92);
      const zCurve = 1.0 - 0.03 * Math.pow((x / (cabinBaseW * 0.5)), 2);
      let py = cabinBottomY + yn * Math.max(0.08, topAtZ - cabinBottomY);
      // Center roof subtle arch
      if (yn > 0.85) py += 0.026 * (1 - Math.pow(x / (roofW * 0.5), 2));
      return [x * tumble * zCurve, py, pz];
    });
    const glassCore = new THREE.Mesh(glassGeo, materials.glass);
    root.add(glassCore);

    // 4. Sculpted Interior Cabin (Dark luxury 5-seat Volvo interior visible inside windows!)
    const interiorGroup = new THREE.Group();
    const dash = new THREE.Mesh(
      new THREE.BoxGeometry(cabinBaseW * 0.84, 0.24, 0.50),
      materials.interiorDark
    );
    dash.position.set(0, model.beltH - 0.07, model.hoodZ - 0.52);
    interiorGroup.add(dash);

    // Sensus portrait center screen glow
    const sensusScr = new THREE.Mesh(
      new THREE.PlaneGeometry(0.16, 0.22),
      new THREE.MeshBasicMaterial({ color: 0x2f6ec4, transparent: true, opacity: 0.72 })
    );
    sensusScr.position.set(0, model.beltH - 0.02, model.hoodZ - 0.77);
    sensusScr.rotation.y = Math.PI;
    sensusScr.rotation.x = -0.18;
    interiorGroup.add(sensusScr);

    // Steering wheel (left-hand drive Korea spec!)
    const sw = new THREE.Mesh(
      new THREE.TorusGeometry(0.145, 0.018, 8, 20),
      materials.interiorDark
    );
    sw.position.set(0.35, model.beltH + 0.04, model.hoodZ - 0.78);
    sw.rotation.x = 0.35;
    interiorGroup.add(sw);

    // Seats + Seatbelt indicators (4 main seating positions + rear middle)
    const seatAnchors = {
      fl: [0.36, model.beltH - 0.14, model.bZ + 0.24],
      fr: [-0.36, model.beltH - 0.14, model.bZ + 0.24],
      rl: [0.36, model.beltH - 0.13, model.cZ + 0.28],
      rr: [-0.36, model.beltH - 0.13, model.cZ + 0.28],
    };
    const beltMeshes = {};
    for (const [k, pos] of Object.entries(seatAnchors)) {
      const seat = new THREE.Group();
      seat.position.set(pos[0], pos[1], pos[2]);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.11), materials.seat);
      back.position.set(0, 0.15, -0.12);
      back.rotation.x = -0.20;
      seat.add(back);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.18, 0.09), materials.seat);
      head.position.set(0, 0.44, -0.17);
      seat.add(head);
      // Glowing seatbelt warning strap (visible through glass when active!)
      const beltGlow = new THREE.Mesh(
        new THREE.BoxGeometry(0.055, 0.40, 0.03),
        new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.0, depthWrite: false })
      );
      beltGlow.position.set(0, 0.18, -0.05);
      beltGlow.rotation.x = -0.20;
      beltGlow.rotation.z = k.endsWith('l') ? -0.46 : 0.46;
      seat.add(beltGlow);
      beltMeshes[k] = beltGlow;
      interiorGroup.add(seat);
    }

    // Overhead warm 3300K dome light bar + PointLight (toggled by `실내등` or door open)
    const domeMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.036, 1.15),
      new THREE.MeshBasicMaterial({ color: 0xffe4be, transparent: true, opacity: 0.0 })
    );
    domeMesh.position.set(0, model.roofH - 0.10, model.bZ - 0.18);
    interiorGroup.add(domeMesh);

    const domeLight = new THREE.PointLight(0xffcb85, 0, 4.4, 1.2);
    domeLight.position.set(0, model.roofH - 0.18, model.bZ - 0.08);
    interiorGroup.add(domeLight);
    root.add(interiorGroup);

    // 5. Roof Panel + Panoramic Glass Sunroof + Brushed Silver Roof Rails
    const roofMat = model.contrastRoof ? materials.roofBlack : bodyMat;
    const roofLen = model.aTopZ - model.dTopZ + 0.18;
    const roofCenterZ = (model.aTopZ + model.dTopZ) * 0.5;
    const roofCap = new THREE.Mesh(
      makeSculptedBox(roofW + 0.04, 0.075, roofLen, 4, 2, 6, 2, (x, y, z) => {
        const ax = x / (roofW * 0.5);
        return [x, y + 0.025 * (1 - ax * ax), z];
      }),
      roofMat
    );
    roofCap.position.set(0, model.roofH - 0.02, roofCenterZ);
    root.add(roofCap);

    // Tilting Panoramic Sunroof Glass Group
    const sunroofGroup = new THREE.Group();
    const srPivotZ = model.aTopZ - 0.22;
    const srLen = Math.min(1.08, roofLen * 0.58);
    sunroofGroup.position.set(0, model.roofH + 0.022, srPivotZ);
    const srGlass = new THREE.Mesh(
      new THREE.BoxGeometry(roofW * 0.72, 0.026, srLen),
      materials.sunroofGlass
    );
    srGlass.position.set(0, 0, -srLen * 0.5);
    sunroofGroup.add(srGlass);
    const srFrame = new THREE.Mesh(
      new THREE.BoxGeometry(roofW * 0.76, 0.018, srLen + 0.04),
      materials.trimDark
    );
    srFrame.position.set(0, -0.008, -srLen * 0.5);
    sunroofGroup.add(srFrame);
    const srHighlight = new THREE.Mesh(
      new THREE.BoxGeometry(roofW * 0.77, 0.012, srLen + 0.06),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.0, depthWrite: false })
    );
    srHighlight.position.set(0, 0.018, -srLen * 0.5);
    sunroofGroup.add(srHighlight);
    root.add(sunroofGroup);

    // Integrated Brushed Silver Roof Rails (XC90, XC60, V90 CC, XC40)
    if (model.roofRails) {
      for (const side of [-1, 1]) {
        const railCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * (roofW * 0.45), model.roofH + 0.00, model.aTopZ - 0.26),
          new THREE.Vector3(side * (roofW * 0.46), model.roofH + 0.048, (model.aTopZ + model.dTopZ) * 0.5),
          new THREE.Vector3(side * (roofW * 0.45), model.roofH + 0.028, model.dTopZ + 0.14),
        ]);
        const rail = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 20, 0.016, 8, false), materials.chrome);
        root.add(rail);
      }
    }

    // Shark-fin roof antenna
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.095, 4), roofMat);
    fin.scale.set(0.55, 1.0, 2.0);
    fin.position.set(0, model.roofH + 0.045, model.dTopZ + 0.26);
    root.add(fin);

    // Body-colored A/B/C/D pillars + side chrome window beltline trim
    const pillarBuild = (xTop, yTop, zTop, xBot, yBot, zBot, thick, mat) => {
      const a = new THREE.Vector3(xTop, yTop, zTop);
      const b = new THREE.Vector3(xBot, yBot, zBot);
      const dir = new THREE.Vector3().subVectors(a, b);
      const len = dir.length();
      const m = new THREE.Mesh(new THREE.BoxGeometry(thick * 0.65, len, thick * 1.15), mat);
      m.position.copy(a).add(b).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      return m;
    };

    for (const side of [-1, 1]) {
      const xb = side * (cabinBaseW * 0.485);
      const xt = side * (roofW * 0.495);
      // A-pillar
      root.add(pillarBuild(xt, model.roofH - 0.03, model.aTopZ - 0.04, xb, model.beltH - 0.02, model.hoodZ - 0.08, 0.075, bodyMat));
      // B-pillar (gloss black!)
      root.add(pillarBuild(xt * 1.01, model.roofH - 0.02, model.bZ, xb * 1.01, model.beltH - 0.01, model.bZ + 0.04, 0.068, materials.glossBlack));
      // C-pillar / D-pillar
      if (model.type !== 'sedan') {
        root.add(pillarBuild(xt, model.roofH - 0.03, model.cZ, xb, model.beltH - 0.01, model.cZ - (model.kinkRear ? 0.14 : 0.06), 0.08, model.kinkRear ? bodyMat : materials.glossBlack));
        root.add(pillarBuild(xt, model.roofH - 0.06, model.dTopZ + 0.06, xb, model.rearDeckH - 0.03, model.tailZ + 0.18, 0.11, bodyMat));
      } else {
        // S90 single sleek fastback C-pillar flowing cleanly into trunk deck
        root.add(pillarBuild(xt, model.roofH - 0.04, model.dTopZ, xb, model.beltH + 0.01, -1.70, 0.135, bodyMat));
      }

      // Chrome lower window sill molding & lower door strip
      const sillZ0 = model.hoodZ - 0.18;
      const sillZ1 = model.type === 'sedan' ? -1.68 : model.dTopZ + 0.18;
      const sill = new THREE.Mesh(
        new THREE.BoxGeometry(0.022, 0.020, Math.abs(sillZ0 - sillZ1)),
        materials.chrome
      );
      sill.position.set(side * (cabinBaseW * 0.502), model.beltH + 0.004, (sillZ0 + sillZ1) * 0.5);
      root.add(sill);

      const lowerChrome = new THREE.Mesh(
        new THREE.BoxGeometry(0.022, 0.022, wb * 0.62),
        model.cladding ? materials.trimDark : materials.chrome
      );
      lowerChrome.position.set(side * (halfW - 0.015), bodyBottom + 0.16, (frontAxleZ + rearAxleZ) * 0.5);
      root.add(lowerChrome);
    }

    // 6. Articulated Doors (4 hinged panels + sliding window glass + mirrors!)
    const doorGroups = {};
    const doorWindowGroups = {};
    const doorMirrorBlink = [];
    const doorSpecs = [
      { key: 'fl', side: 1, zFront: model.hoodZ - 0.28, zRear: model.bZ + 0.02, hasMirror: true },
      { key: 'fr', side: -1, zFront: model.hoodZ - 0.28, zRear: model.bZ + 0.02, hasMirror: true },
      { key: 'rl', side: 1, zFront: model.bZ - 0.02, zRear: model.cZ + 0.06, hasMirror: false },
      { key: 'rr', side: -1, zFront: model.bZ - 0.02, zRear: model.cZ + 0.06, hasMirror: false },
    ];

    for (const ds of doorSpecs) {
      const hinge = new THREE.Group();
      const dLen = ds.zFront - ds.zRear;
      const dH = (model.beltH - bodyBottom) * 0.80;
      const hingeX = ds.side * (halfW - 0.01);
      const hingeY = bodyBottom + 0.12 + dH * 0.5;
      hinge.position.set(hingeX, hingeY, ds.zFront);

      // Subtle flush door shut-lines (thin recessed dark line) when closed
      const seam = new THREE.Mesh(
        new THREE.BoxGeometry(0.012, dH * 0.90, 0.010),
        materials.trimDark
      );
      seam.position.set(hingeX + ds.side * 0.002, hingeY, ds.zRear);
      root.add(seam);

      // Door panel skin — hidden seamlessly when closed so body curves stay 100% pure, swings open when active!
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(0.042, dH * 0.96, dLen * 0.98),
        bodyMat
      );
      panel.position.set(-ds.side * 0.018, 0, -dLen * 0.5);
      hinge.add(panel);

      // Dark inner door card visible when door swings open
      const card = new THREE.Mesh(
        new THREE.BoxGeometry(0.048, dH * 0.90, dLen * 0.92),
        materials.interiorDark
      );
      card.position.set(-ds.side * 0.038, 0, -dLen * 0.5);
      hinge.add(card);

      // Sculpted body-colored door handle (ALWAYS visible on closed car!)
      const handleFixed = new THREE.Mesh(
        makeSculptedBox(0.036, 0.032, 0.19, 2, 1, 2, 1),
        bodyMat
      );
      handleFixed.position.set(hingeX + ds.side * 0.010, hingeY + dH * 0.28, ds.zFront - dLen * 0.78);
      root.add(handleFixed);

      // Warning puddle LED edge when door is ajar
      const edgeWarn = new THREE.Mesh(
        new THREE.BoxGeometry(0.022, dH * 0.16, 0.045),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.0 })
      );
      edgeWarn.position.set(-ds.side * 0.045, -dH * 0.25, -dLen + 0.03);
      hinge.add(edgeWarn);

      // Sliding Window Glass inside Door Frame (only overlays cleanly when lowering or door open)
      const winH = (model.roofH - model.beltH) * 0.78;
      const winGroup = new THREE.Group();
      const winX = -ds.side * ((halfW - roofW * 0.5) * 0.44);
      winGroup.position.set(winX, dH * 0.5 + winH * 0.40, -dLen * 0.5);
      const winPane = new THREE.Mesh(
        new THREE.BoxGeometry(0.020, winH, dLen * 0.88),
        materials.doorGlass
      );
      winPane.rotation.z = ds.side * 0.28;
      winPane.visible = false;
      winGroup.add(winPane);
      const winEdgeGlow = new THREE.Mesh(
        new THREE.BoxGeometry(0.028, 0.018, dLen * 0.88),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.0 })
      );
      winEdgeGlow.position.set(ds.side * (winH * 0.14), winH * 0.46, 0);
      winGroup.add(winEdgeGlow);
      hinge.add(winGroup);

      // Sculpted Volvo Wing Mirror + Integrated Amber LED Turn Strip (mounted directly on root so mirror stays when door closes!)
      if (ds.hasMirror) {
        const mir = new THREE.Group();
        mir.position.set(hingeX + ds.side * 0.04, hingeY + dH * 0.46, ds.zFront - 0.18);
        const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.048, 0.075), materials.glossBlack);
        stalk.position.set(0, -0.022, 0);
        mir.add(stalk);
        const cap = new THREE.Mesh(
          makeSculptedBox(0.19, 0.10, 0.14, 3, 2, 3, 1),
          model.contrastRoof ? materials.glossBlack : bodyMat
        );
        cap.position.set(ds.side * 0.08, 0.018, -0.02);
        mir.add(cap);
        const blinkStrip = new THREE.Mesh(
          new THREE.BoxGeometry(0.16, 0.015, 0.024),
          materials.amberOff.clone()
        );
        blinkStrip.position.set(ds.side * 0.08, 0.018, 0.056);
        mir.add(blinkStrip);
        doorMirrorBlink.push(blinkStrip);
        root.add(mir);
      }

      hinge.visible = false;
      root.add(hinge);
      doorGroups[ds.key] = { hinge, side: ds.side, edgeWarn, panel, card, handleFixed, winPane };
      doorWindowGroups[ds.key] = { group: winGroup, baseY: winGroup.position.y, winH, glow: winEdgeGlow, winPane };
    }

    // 7. Signature Volvo Grille (Upper Fascia Wide Concave Vertical Chrome Slats + Iron Mark)
    const frontFaceZ = model.noseZ - 0.01;
    const grilleY = bodyBottom + (model.hoodH - bodyBottom) * 0.65;
    const grilleFrame = new THREE.Mesh(
      makeSculptedBox(model.grilleW + 0.06, model.grilleH + 0.05, 0.06, 4, 2, 2, 1),
      materials.chrome
    );
    grilleFrame.position.set(0, grilleY, frontFaceZ - 0.03);
    root.add(grilleFrame);

    const grilleVoid = new THREE.Mesh(
      new THREE.BoxGeometry(model.grilleW - 0.02, model.grilleH - 0.02, 0.065),
      materials.glossBlack
    );
    grilleVoid.position.set(0, grilleY, frontFaceZ - 0.025);
    root.add(grilleVoid);

    // 17 vertical chrome slats
    const slats = 17;
    const slatGeo = new THREE.BoxGeometry(0.012, model.grilleH - 0.035, 0.026);
    for (let i = 0; i < slats; i++) {
      const t = (i / (slats - 1)) - 0.5;
      const sx = t * (model.grilleW - 0.09);
      const sl = new THREE.Mesh(slatGeo, materials.chrome);
      sl.position.set(sx, grilleY, frontFaceZ + 0.008 - Math.abs(t) * 0.024);
      root.add(sl);
    }
    // Iconic diagonal Volvo slash + Iron Mark badge
    const slash = new THREE.Mesh(new THREE.BoxGeometry(0.016, model.grilleH * 1.12, 0.02), materials.chrome);
    slash.position.set(0, grilleY, frontFaceZ + 0.018);
    slash.rotation.z = -1.04;
    root.add(slash);
    const badge = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.010, 8, 24), materials.chrome);
    badge.position.set(0, grilleY, frontFaceZ + 0.024);
    root.add(badge);
    const badgeCore = new THREE.Mesh(new THREE.CircleGeometry(0.046, 20), materials.glossBlack);
    badgeCore.position.set(0, grilleY, frontFaceZ + 0.021);
    root.add(badgeCore);

    // Lower front air intake + sleek dark corner air-blade pockets
    const lowerIntake = new THREE.Mesh(new THREE.BoxGeometry(W * 0.68, 0.11, 0.055), materials.trimDark);
    lowerIntake.position.set(0, bodyBottom + 0.13, frontFaceZ - 0.055);
    root.add(lowerIntake);
    for (const side of [-1, 1]) {
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.075), materials.trimDark);
      pocket.position.set(side * (halfW - 0.30), bodyBottom + 0.15, frontFaceZ - 0.08);
      pocket.rotation.y = side * 0.24;
      root.add(pocket);
    }

    // Clean blank dark front plate
    const plateMat = new THREE.MeshStandardMaterial({ color: 0x161b24, roughness: 0.45, metalness: 0.1 });
    const fPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.10, 0.016), plateMat);
    fPlate.position.set(0, bodyBottom + 0.23, frontFaceZ - 0.002);
    root.add(fPlate);

    // 8. Signature Thor's Hammer T-LED Headlights + Headlight Floor Beams + Front Turn Bars
    const headDrlMeshes = [];
    const headBeamMeshes = [];
    const hazardFrontMeshes = [];
    const headGlowSprites = [];
    const hlY = grilleY + 0.02;
    const beamTex = createFloorBeamTexture();
    const whiteGlowTex = createGlowTexture('rgba(255,255,255,0.95)', 'rgba(200,228,255,0.38)');
    const amberGlowTex = createGlowTexture('rgba(255,196,60,0.95)', 'rgba(255,130,0,0.36)');

    for (const side of [-1, 1]) {
      // Wide wrap-around Volvo Thor's Hammer headlamp bridging grille to outer fender
      const hx = side * (halfW - 0.34);
      const hz = frontFaceZ - 0.115;
      const housing = new THREE.Group();
      housing.position.set(hx, hlY, hz);
      housing.rotation.y = side * 0.28;

      const lens = new THREE.Mesh(
        makeSculptedBox(0.38, 0.105, 0.10, 3, 2, 2, 1),
        materials.lampLens
      );
      housing.add(lens);

      // Thor's Hammer Horizontal Stem + Inner Vertical Hammer Head (flush!)
      const drlStem = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.028, 0.040),
        materials.drlMat.clone()
      );
      drlStem.position.set(side * 0.01, 0.008, 0.056);
      housing.add(drlStem);

      const drlHeadTop = new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.072, 0.042), materials.drlMat.clone());
      drlHeadTop.position.set(-side * 0.105, 0.008, 0.058);
      housing.add(drlHeadTop);

      // Dedicated amber blinker bar along T-head (replaces DRL when blinking!)
      const turnBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.032, 0.046), materials.amberOff.clone());
      turnBar.position.set(side * 0.01, 0.008, 0.068);
      housing.add(turnBar);

      // Soft bloom sprite
      const hGlow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: whiteGlowTex, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.28, depthWrite: false
      }));
      hGlow.scale.set(0.68, 0.40, 1);
      hGlow.position.set(side * 0.01, 0.0, 0.11);
      housing.add(hGlow);

      const aGlow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: amberGlowTex, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.0, depthWrite: false
      }));
      aGlow.scale.set(0.82, 0.50, 1);
      aGlow.position.set(side * 0.01, 0.0, 0.13);
      housing.add(aGlow);

      headDrlMeshes.push(drlStem, drlHeadTop);
      hazardFrontMeshes.push({ mesh: turnBar, sprite: aGlow });
      headGlowSprites.push(hGlow);
      root.add(housing);

      // Forward Volumetric Headlight Floor Pool (shown when 라이트 is ON)
      const beam = new THREE.Mesh(
        new THREE.PlaneGeometry(1.15, 2.7),
        new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      beam.rotation.x = -Math.PI / 2;
      beam.position.set(side * 0.56, 0.012, frontFaceZ + 1.32);
      root.add(beam);
      headBeamMeshes.push(beam);
    }

    // 9. Articulated Tailgate / Trunk Lid + Volvo Vertical L/C-Shaped LED Tail Lamps!
    const tailPivot = new THREE.Group();
    const isSedan = model.type === 'sedan';
    const tailPivotY = isSedan ? model.beltH + 0.02 : model.roofH - 0.06;
    const tailPivotZ = isSedan ? model.dTopZ - 0.34 : model.dTopZ + 0.04;
    tailPivot.position.set(0, tailPivotY, tailPivotZ);

    const lidH = isSedan ? 0.46 : (model.roofH - bodyBottom) * 0.78;
    const lidMesh = new THREE.Mesh(
      new THREE.BoxGeometry(W * 0.68, isSedan ? 0.06 : lidH * 0.46, isSedan ? 0.56 : 0.08),
      bodyMat
    );
    if (isSedan) {
      lidMesh.position.set(0, -0.02, -0.28);
    } else {
      lidMesh.position.set(0, -lidH * 0.62, model.tailZ - tailPivotZ + 0.09);
    }
    tailPivot.add(lidMesh);

    if (!isSedan) {
      const rWin = new THREE.Mesh(
        new THREE.BoxGeometry(roofW * 0.80, lidH * 0.42, 0.04),
        materials.glass
      );
      rWin.position.set(0, -lidH * 0.24, (model.tailZ - tailPivotZ) * 0.50);
      rWin.rotation.x = 0.36;
      tailPivot.add(rWin);

      // Sleek roof spoiler lip (stationary on roof edge)
      const spoiler = new THREE.Mesh(
        makeSculptedBox(roofW * 0.92, 0.055, 0.22, 4, 1, 2, 1),
        model.contrastRoof ? materials.glossBlack : bodyMat
      );
      spoiler.position.set(0, model.roofH - 0.015, model.dTopZ - 0.04);
      root.add(spoiler);
    }
    // Hide floating hinged tailgate slab when completely shut; reveal smoothly on lift!
    tailPivot.visible = false;

    // Static Rear Blank Dark License Plate on rear bumper/tailgate
    const rPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.10, 0.018), plateMat);
    rPlate.position.set(0, isSedan ? model.beltH - 0.18 : model.rearDeckH - 0.30, model.tailZ + 0.005);
    root.add(rPlate);

    // Rear Wiper (SUV / Wagon models — flush against rear window)
    let rearWiperPivot = null;
    if (model.rearWiper) {
      rearWiperPivot = new THREE.Group();
      rearWiperPivot.position.set(0.0, model.rearDeckH + 0.04, model.tailZ + 0.075);
      const rwArm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.016, 0.020), materials.trimDark);
      rwArm.position.set(0.16, 0.01, 0);
      rearWiperPivot.add(rwArm);
      root.add(rearWiperPivot);
    }
    root.add(tailPivot);

    // Iconic Volvo Ruby-Red Vertical L-Shaped / C-Shaped Tail Lamps — FLUSH with exact D-pillar slope!
    const tailRedMeshes = [];
    const hazardRearMeshes = [];
    const redGlowTex = createGlowTexture('rgba(255,60,60,0.92)', 'rgba(220,20,28,0.36)');
    for (const side of [-1, 1]) {
      const tx = side * (halfW - 0.14);
      if (model.tailStyle === 'sedan-C') {
        // S90 unmistakable C-shaped LED tail light
        const cTop = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.036, 0.048), materials.tailOff.clone());
        cTop.position.set(side * (halfW - 0.28), model.beltH - 0.05, model.tailZ + 0.018);
        const cBot = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.036, 0.048), materials.tailOff.clone());
        cBot.position.set(side * (halfW - 0.28), model.beltH - 0.22, model.tailZ + 0.018);
        const cVert = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.21, 0.055), materials.tailOff.clone());
        cVert.position.set(side * (halfW - 0.115), model.beltH - 0.135, model.tailZ + 0.042);
        root.add(cTop, cBot, cVert);
        tailRedMeshes.push(cTop, cBot, cVert);
      } else {
        // SUV / Wagon vertical D-pillar climbing L-shaped LED tail lamp (exact pillarBuild endpoints!)
        const pTop = new THREE.Vector3(side * (roofW * 0.495 + 0.01), model.roofH - 0.09, model.dTopZ + 0.04);
        const pBot = new THREE.Vector3(side * (cabinBaseW * 0.485 + 0.03), model.rearDeckH - 0.10, model.tailZ + 0.14);
        const dir = new THREE.Vector3().subVectors(pTop, pBot);
        const vLen = dir.length();
        const vertBar = new THREE.Mesh(new THREE.BoxGeometry(0.058, vLen, 0.068), materials.tailOff.clone());
        vertBar.position.copy(pTop).add(pBot).multiplyScalar(0.5);
        vertBar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        const horizBar = new THREE.Mesh(
          new THREE.BoxGeometry(model.tailStyle === 'vertical-L' ? 0.30 : 0.38, 0.058, 0.065),
          materials.tailOff.clone()
        );
        horizBar.position.set(side * (halfW - 0.28), model.rearDeckH - 0.12, model.tailZ + 0.018);
        root.add(vertBar, horizBar);
        tailRedMeshes.push(vertBar, horizBar);
      }

      const rGlow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: redGlowTex, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.24, depthWrite: false
      }));
      rGlow.scale.set(0.58, 0.50, 1);
      rGlow.position.set(tx, model.rearDeckH - 0.08, model.tailZ - 0.04);
      root.add(rGlow);
      tailRedMeshes.push({ isSprite: true, sprite: rGlow });

      const rTurn = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.028, 0.058), materials.amberOff.clone());
      rTurn.position.set(side * (halfW - 0.28), model.rearDeckH - 0.17, model.tailZ + 0.020);
      const raGlow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: amberGlowTex, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.0, depthWrite: false
      }));
      raGlow.scale.set(0.55, 0.36, 1);
      raGlow.position.set(side * (halfW - 0.28), model.rearDeckH - 0.17, model.tailZ - 0.06);
      root.add(rTurn, raGlow);
      hazardRearMeshes.push({ mesh: rTurn, sprite: raGlow });
    }

    // Dual Integrated Chrome Rear Exhaust Tips + Rear Skid Accent
    for (const side of [-1, 1]) {
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.058, 0.05), materials.chrome);
      tip.position.set(side * (halfW - 0.32), bodyBottom + 0.11, model.tailZ + 0.025);
      root.add(tip);
      const tipIn = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.036, 0.055), materials.trimDark);
      tipIn.position.set(side * (halfW - 0.32), bodyBottom + 0.11, model.tailZ + 0.02);
      root.add(tipIn);
    }

    // 10. Animated Front Twin Windshield Wipers
    const frontWipers = [];
    const wsAngle = Math.atan2(model.hoodZ - model.aTopZ, model.roofH - model.beltH);
    for (const px of [-0.08, 0.42]) {
      const wp = new THREE.Group();
      wp.position.set(px, model.beltH + 0.015, model.hoodZ - 0.10);
      wp.rotation.x = -(Math.PI / 2 - wsAngle) * 0.85;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.018, 0.020), materials.trimDark);
      arm.position.set(-0.24, 0.01, 0);
      wp.add(arm);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.024, 0.028), materials.glossBlack);
      blade.position.set(-0.34, 0.012, 0.008);
      wp.add(blade);
      root.add(wp);
      frontWipers.push(wp);
    }

    // 11. Four Sculpted 10-Spoke Diamond-Cut Volvo Wheels (flush muscular stance!)
    const wheelPositions = {
      fl: [halfW - model.wheelW * 0.44, wheelR, frontAxleZ, 1],
      fr: [-(halfW - model.wheelW * 0.44), wheelR, frontAxleZ, -1],
      rl: [halfW - model.wheelW * 0.44, wheelR, rearAxleZ, 1],
      rr: [-(halfW - model.wheelW * 0.44), wheelR, rearAxleZ, -1],
    };
    const wheelRings = {};
    for (const [key, [wx, wy, wz, side]] of Object.entries(wheelPositions)) {
      const { group: wg, alertRing } = createVolvoWheel(wheelR, model.wheelW, materials);
      wg.position.set(wx, wy, wz);
      if (side < 0) wg.rotation.y = Math.PI;
      root.add(wg);
      wheelRings[key] = alertRing;
    }

    // 12. Soft Ground Contact Shadow Plane (locked to car origin)
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(W * 1.48, L * 1.24),
      new THREE.MeshBasicMaterial({
        map: createContactShadowTexture(),
        transparent: true,
        opacity: 0.90,
        depthWrite: false,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.004;
    root.add(shadowPlane);

    // 13. 3D Anchor Points for Floating Zone Status Beacons (pixel-locked projection!)
    const anchors = {
      'doors:fl':        new THREE.Vector3(halfW + 0.04, bodyBottom + bodyMidH * 0.55, (model.hoodZ + model.bZ) * 0.5 - 0.14),
      'doors:fr':        new THREE.Vector3(-(halfW + 0.04), bodyBottom + bodyMidH * 0.55, (model.hoodZ + model.bZ) * 0.5 - 0.14),
      'doors:rl':        new THREE.Vector3(halfW + 0.04, bodyBottom + bodyMidH * 0.55, (model.bZ + model.cZ) * 0.5),
      'doors:rr':        new THREE.Vector3(-(halfW + 0.04), bodyBottom + bodyMidH * 0.55, (model.bZ + model.cZ) * 0.5),
      'doors:trunk':     new THREE.Vector3(0, model.rearDeckH + 0.18, model.tailZ - 0.05),
      'windows:fl':      new THREE.Vector3(halfW * 0.90, model.beltH + 0.22, (model.hoodZ + model.bZ) * 0.5 - 0.22),
      'windows:fr':      new THREE.Vector3(-halfW * 0.90, model.beltH + 0.22, (model.hoodZ + model.bZ) * 0.5 - 0.22),
      'windows:rl':      new THREE.Vector3(halfW * 0.90, model.beltH + 0.22, (model.bZ + model.cZ) * 0.5),
      'windows:rr':      new THREE.Vector3(-halfW * 0.90, model.beltH + 0.22, (model.bZ + model.cZ) * 0.5),
      'windows:sunroof': new THREE.Vector3(0, model.roofH + 0.12, model.bZ - 0.15),
      'tyres:fl':        new THREE.Vector3(halfW + 0.04, wheelR, frontAxleZ),
      'tyres:fr':        new THREE.Vector3(-(halfW + 0.04), wheelR, frontAxleZ),
      'tyres:rl':        new THREE.Vector3(halfW + 0.04, wheelR, rearAxleZ),
      'tyres:rr':        new THREE.Vector3(-(halfW + 0.04), wheelR, rearAxleZ),
      'belts:fl':        new THREE.Vector3(0.36, model.beltH + 0.12, model.bZ + 0.16),
      'belts:fr':        new THREE.Vector3(-0.36, model.beltH + 0.12, model.bZ + 0.16),
      'belts:rl':        new THREE.Vector3(0.36, model.beltH + 0.12, model.cZ + 0.20),
      'belts:rr':        new THREE.Vector3(-0.36, model.beltH + 0.12, model.cZ + 0.20),
    };

    return {
      root,
      shadowPlane,
      doorGroups,
      doorWindowGroups,
      doorMirrorBlink,
      sunroofGroup,
      srHighlight,
      tailPivot,
      rearWiperPivot,
      frontWipers,
      headDrlMeshes,
      headBeamMeshes,
      headGlowSprites,
      tailRedMeshes,
      hazardFrontMeshes,
      hazardRearMeshes,
      wheelRings,
      beltMeshes,
      domeMesh,
      domeLight,
      anchors,
      bounds: { height: model.roofH, length: model.length, width: model.width },
    };
  }

  // ── Singleton WebGL Controller ──────────────────────────────────────────────
  class VolvoCar3DController {
    constructor() {
      this.canvas = document.createElement('canvas');
      this.canvas.className = 'lv-car3d-canvas';
      this.canvas.setAttribute('aria-label', '3D Volvo Interactive Digital Twin');

      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true,
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.12;

      this.scene = new THREE.Scene();
      // Fixed telephoto studio camera => ZERO perspective scale jump when orbiting 360°!
      this.camera = new THREE.PerspectiveCamera(26, 16 / 10, 0.5, 40);
      this.pivotTarget = new THREE.Vector3(0, 0.78, 0);
      this.camDist = 9.2;
      this.camElev = 2.02;

      // Studio lighting rig
      this.ambient = new THREE.HemisphereLight(0xdbe8ff, 0x263042, 0.72);
      this.keyLight = new THREE.DirectionalLight(0xf8fbff, 2.25);
      this.keyLight.position.set(5.5, 8.5, 6.2);
      this.fillLight = new THREE.DirectionalLight(0xaad0ff, 0.92);
      this.fillLight.position.set(-6.5, 4.2, -3.5);
      this.rimLight = new THREE.DirectionalLight(0xffffff, 1.05);
      this.rimLight.position.set(0.0, 5.4, -7.8);
      this.scene.add(this.ambient, this.keyLight, this.fillLight, this.rimLight);

      this.envNight = createStudioEnvironment(this.renderer, false);
      this.envDay = createStudioEnvironment(this.renderer, true);
      this.scene.environment = this.envNight;

      // Shared PBR materials
      this.materials = {
        body: new THREE.MeshPhysicalMaterial({
          color: 0x141923, metalness: 0.78, roughness: 0.19,
          clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 1.45,
        }),
        roofBlack: new THREE.MeshPhysicalMaterial({
          color: 0x0d1118, metalness: 0.45, roughness: 0.16,
          clearcoat: 1.0, clearcoatRoughness: 0.05, envMapIntensity: 1.35,
        }),
        glass: new THREE.MeshPhysicalMaterial({
          color: 0x0b1018, metalness: 0.18, roughness: 0.07,
          transparent: true, opacity: 0.82, clearcoat: 1.0, clearcoatRoughness: 0.04,
          envMapIntensity: 1.15, depthWrite: false,
        }),
        doorGlass: new THREE.MeshPhysicalMaterial({
          color: 0x0c131d, metalness: 0.16, roughness: 0.08,
          transparent: true, opacity: 0.56, clearcoat: 1.0, clearcoatRoughness: 0.04,
          envMapIntensity: 1.10, side: THREE.DoubleSide,
        }),
        sunroofGlass: new THREE.MeshPhysicalMaterial({
          color: 0x080d14, metalness: 0.20, roughness: 0.06,
          transparent: true, opacity: 0.80, clearcoat: 1.0, clearcoatRoughness: 0.04,
          envMapIntensity: 1.15,
        }),
        chrome: new THREE.MeshStandardMaterial({ color: 0xe6edf6, metalness: 0.96, roughness: 0.16, envMapIntensity: 1.3 }),
        alloy: new THREE.MeshStandardMaterial({ color: 0xdce3ed, metalness: 0.92, roughness: 0.20, envMapIntensity: 1.35 }),
        brakeRotor: new THREE.MeshStandardMaterial({ color: 0x8d97a5, metalness: 0.85, roughness: 0.36 }),
        caliper: new THREE.MeshStandardMaterial({ color: 0xc2cbd6, metalness: 0.72, roughness: 0.28 }),
        wheelDark: new THREE.MeshStandardMaterial({ color: 0x171b22, metalness: 0.45, roughness: 0.42 }),
        tyre: new THREE.MeshStandardMaterial({ color: 0x181c22, metalness: 0.08, roughness: 0.84 }),
        trimDark: new THREE.MeshStandardMaterial({ color: 0x1a1f28, metalness: 0.18, roughness: 0.62 }),
        glossBlack: new THREE.MeshPhysicalMaterial({ color: 0x0b0e14, metalness: 0.30, roughness: 0.12, clearcoat: 1.0, clearcoatRoughness: 0.04 }),
        interiorDark: new THREE.MeshStandardMaterial({ color: 0x1c212b, metalness: 0.08, roughness: 0.78 }),
        seat: new THREE.MeshStandardMaterial({ color: 0x262c38, metalness: 0.06, roughness: 0.72 }),
        lampLens: new THREE.MeshPhysicalMaterial({ color: 0x1b2533, metalness: 0.3, roughness: 0.08, clearcoat: 1.0, transparent: true, opacity: 0.88 }),
        drlMat: new THREE.MeshStandardMaterial({ color: 0xf4f8ff, emissive: 0xdbeeff, emissiveIntensity: 1.6, roughness: 0.2 }),
        tailOff: new THREE.MeshStandardMaterial({ color: 0x4d0d13, emissive: 0xb91c1c, emissiveIntensity: 0.55, roughness: 0.22 }),
        amberOff: new THREE.MeshStandardMaterial({ color: 0x3b2810, emissive: 0xff8c00, emissiveIntensity: 0.0, roughness: 0.2 }),
      };

      this.modelIdx = -1;
      this.paintIdx = 0;
      this.isDay = false;
      this.car = null;
      this.turntable = new THREE.Group();
      this.scene.add(this.turntable);

      // Smooth continuous rotation state
      this.yawRad = 0;
      this.targetYawRad = 0;
      this.velYaw = 0;
      this.dragging = false;

      // Animated vehicle state
      this.state = {
        doors:   { fl: false, fr: false, rl: false, rr: false, trunk: false },
        windows: { fl: false, fr: false, rl: false, rr: false, sunroof: false },
        tyres:   { fl: false, fr: false, rl: false, rr: false },
        belts:   { fl: false, fr: false, rl: false, rr: false },
        systems: { headlights: false, hazards: false, wipers: false, interior: false },
        welcomeLights: true,
      };
      this.anim = {
        doors: { fl: 0, fr: 0, rl: 0, rr: 0, trunk: 0 },
        windows: { fl: 0, fr: 0, rl: 0, rr: 0, sunroof: 0 },
        wiperPhase: 0,
        interior: 0,
        headlights: 0,
      };

      this.container = null;
      this.onFrameCallback = null;
      this.rafId = null;
      this.lastTime = 0;
      this.clockSec = 0;
      this.width = 400;
      this.height = 250;

      this._ro = new ResizeObserver(() => this._resize());
      this.setModelAndPaint(0, 0);
      this._updateCamera();
    }

    setModelAndPaint(modelIdx, paintIdx) {
      const mIdx = Math.max(0, Math.min(VOLVO_MODELS.length - 1, modelIdx | 0));
      const pIdx = Math.max(0, Math.min(VOLVO_PAINTS.length - 1, paintIdx | 0));
      this.paintIdx = pIdx;
      const paint = VOLVO_PAINTS[pIdx];

      if (mIdx !== this.modelIdx) {
        if (this.car) this.turntable.remove(this.car.root);
        this.modelIdx = mIdx;
        this.car = buildVolvoCar(VOLVO_MODELS[mIdx], paint, this.materials);
        this.turntable.add(this.car.root);
        this._updateCamera();
      } else {
        const b = this.materials.body;
        b.color.set(paint.hex);
        b.metalness = paint.metalness;
        b.roughness = paint.roughness;
        b.clearcoat = paint.clearcoat;
        b.clearcoatRoughness = paint.clearcoatRoughness;
        b.envMapIntensity = paint.envInt;
      }
      this._renderNow();
    }

    setDayMode(isDay) {
      this.isDay = !!isDay;
      this.scene.environment = this.isDay ? this.envDay : this.envNight;
      this.ambient.intensity = this.isDay ? 0.92 : 0.72;
      this.keyLight.intensity = this.isDay ? 2.55 : 2.25;
      if (this.car && this.car.shadowPlane) {
        this.car.shadowPlane.material.opacity = this.isDay ? 0.56 : 0.92;
      }
      this._renderNow();
    }

    setVehicleState(nextState) {
      if (!nextState) return;
      if (nextState.doors) Object.assign(this.state.doors, nextState.doors);
      if (nextState.windows) Object.assign(this.state.windows, nextState.windows);
      if (nextState.tyres) Object.assign(this.state.tyres, nextState.tyres);
      if (nextState.belts) Object.assign(this.state.belts, nextState.belts);
      if (nextState.systems) Object.assign(this.state.systems, nextState.systems);
      if (typeof nextState.welcomeLights === 'boolean') this.state.welcomeLights = nextState.welcomeLights;
      this._ensureLoop();
    }

    getAngleDeg() {
      const deg = ((this.yawRad * 180) / Math.PI) % 360;
      return Math.round((deg + 360) % 360);
    }

    setTargetAngleDeg(deg, instant) {
      const rad = (deg * Math.PI) / 180;
      if (instant) {
        this.yawRad = rad;
        this.targetYawRad = rad;
        this.velYaw = 0;
        this.turntable.rotation.y = this.yawRad;
        this._renderNow();
        return;
      }
      // Shortest angular path around circle
      let delta = (rad - this.yawRad) % (Math.PI * 2);
      if (delta > Math.PI) delta -= Math.PI * 2;
      if (delta < -Math.PI) delta += Math.PI * 2;
      this.targetYawRad = this.yawRad + delta;
      this._ensureLoop();
    }

    nudgeDrag(dxPx) {
      const deltaRad = dxPx * 0.0115;
      this.yawRad += deltaRad;
      this.targetYawRad = this.yawRad;
      this.velYaw = deltaRad;
      this.turntable.rotation.y = this.yawRad;
      this._renderNow();
      this._ensureLoop();
    }

    setDragging(active) {
      this.dragging = !!active;
      if (!active) this._ensureLoop();
    }

    _updateCamera() {
      if (!this.car) return;
      // Fit FIXED telephoto bounding sphere (5.3m) so ZERO scale jump or edge clipping at 90°/45°!
      const aspect = Math.max(1.0, this.width / Math.max(1, this.height));
      const baseDist = aspect < 1.35 ? 12.6 : 10.6;
      const effDist = baseDist * (1.60 / Math.min(1.66, Math.max(1.10, aspect)));
      const lenRatio = 4.95 / Math.max(4.40, this.car.bounds.length);
      this.camDist = Math.min(15.0, Math.max(9.8, effDist / Math.pow(lenRatio, 0.25)));
      this.camElev = this.camDist * 0.205;
      this.pivotTarget.set(0, this.car.bounds.height * 0.46, 0);
      this.camera.position.set(0, this.camElev, this.camDist);
      this.camera.lookAt(this.pivotTarget);
      this.camera.aspect = this.width / Math.max(1, this.height);
      this.camera.updateProjectionMatrix();
    }

    _resize() {
      if (!this.container) return;
      const rect = this.container.getBoundingClientRect();
      const w = Math.max(80, Math.round(rect.width));
      const h = Math.max(60, Math.round(rect.height));
      if (w === this.width && h === this.height && this.canvas.width > 0) return;
      this.width = w;
      this.height = h;
      this.renderer.setSize(w, h, false);
      this._updateCamera();
      this._renderNow();
    }

    mount(containerEl, opts) {
      if (!containerEl) return;
      if (this.container && this.container !== containerEl) {
        try { this._ro.unobserve(this.container); } catch {}
      }
      this.container = containerEl;
      if (this.canvas.parentElement !== containerEl) {
        containerEl.insertBefore(this.canvas, containerEl.firstChild);
      }
      this._ro.observe(containerEl);
      if (opts) {
        if (typeof opts.onFrame === 'function') this.onFrameCallback = opts.onFrame;
        if (typeof opts.isDay === 'boolean') this.setDayMode(opts.isDay);
        if (opts.modelIdx !== undefined || opts.paintIdx !== undefined) {
          this.setModelAndPaint(opts.modelIdx ?? this.modelIdx, opts.paintIdx ?? this.paintIdx);
        }
        if (opts.vehicleState) this.setVehicleState(opts.vehicleState);
      }
      this._resize();
      this._renderNow();
      this._ensureLoop();
    }

    getProjectedBeacons(alertList) {
      if (!this.car || !alertList || !alertList.length) return [];
      this.turntable.updateMatrixWorld(true);
      this.camera.updateMatrixWorld(true);
      const out = [];
      const v = new THREE.Vector3();
      for (const a of alertList) {
        const key = `${a.group}:${a.key}`;
        const local = this.car.anchors[key];
        if (!local) continue;
        v.copy(local).applyMatrix4(this.turntable.matrixWorld).project(this.camera);
        out.push({
          ...a,
          x: Math.max(8, Math.min(92, (v.x * 0.5 + 0.5) * 100)),
          y: Math.max(12, Math.min(86, (-v.y * 0.5 + 0.5) * 100)),
        });
      }
      return out;
    }

    getProjectedBounds() {
      if (!this.car) return null;
      this.turntable.updateMatrixWorld(true);
      // Exclude ground shadow plane & headlight floor cones so we measure true vehicle silhouette height
      const box = new THREE.Box3();
      this.car.root.traverse((obj) => {
        if (!obj.isMesh || !obj.visible) return;
        if (obj === this.car.shadowPlane) return;
        if (this.car.headBeamMeshes && this.car.headBeamMeshes.includes(obj)) return;
        box.expandByObject(obj);
      });
      let minY = 1, maxY = -1, minX = 1, maxX = -1;
      const p = new THREE.Vector3();
      for (const x of [box.min.x, box.max.x]) {
        for (const y of [box.min.y, box.max.y]) {
          for (const z of [box.min.z, box.max.z]) {
            p.set(x, y, z).project(this.camera);
            minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
            minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
          }
        }
      }
      return {
        heightPct: ((maxY - minY) * 0.5) * 100,
        widthPct: ((maxX - minX) * 0.5) * 100,
        centerX: ((minX + maxX) * 0.25 + 0.5) * 100,
        centerY: (-(minY + maxY) * 0.25 + 0.5) * 100,
      };
    }

    _step(dt) {
      let busy = false;
      this.clockSec += dt;

      // Smooth spring / inertia turntable rotation
      if (!this.dragging) {
        if (Math.abs(this.velYaw) > 0.0004 && Math.abs(this.targetYawRad - this.yawRad) < 0.001) {
          this.yawRad += this.velYaw;
          this.targetYawRad = this.yawRad;
          this.velYaw *= Math.pow(0.90, dt * 60);
          busy = true;
        } else {
          const diff = this.targetYawRad - this.yawRad;
          if (Math.abs(diff) > 0.0008) {
            this.yawRad += diff * Math.min(1, dt * 8.5);
            busy = true;
          } else {
            this.yawRad = this.targetYawRad;
          }
        }
      } else {
        busy = true;
      }
      this.turntable.rotation.y = this.yawRad;

      const c = this.car;
      if (!c) return busy;

      // Articulated doors (0° -> 34° outward swing; cleanly hidden inside body when fully closed!)
      for (const k of ['fl', 'fr', 'rl', 'rr']) {
        const target = this.state.doors[k] ? 1 : 0;
        this.anim.doors[k] += (target - this.anim.doors[k]) * Math.min(1, dt * 8);
        if (Math.abs(target - this.anim.doors[k]) > 0.005) busy = true;
        const dg = c.doorGroups[k];
        if (dg) {
          const openAmt = this.anim.doors[k];
          dg.hinge.visible = openAmt > 0.015 || this.state.windows[k];
          dg.panel.visible = openAmt > 0.015;
          dg.card.visible = openAmt > 0.015;
          dg.hinge.rotation.y = dg.side * -openAmt * 0.58;
          dg.edgeWarn.material.opacity = openAmt * 0.92;
          if (dg.handleFixed) dg.handleFixed.visible = openAmt <= 0.03;
        }
      }

      // Articulated tailgate / trunk lid (0° -> 38°; hidden flush when shut!)
      const trunkTarget = this.state.doors.trunk ? 1 : 0;
      this.anim.doors.trunk += (trunkTarget - this.anim.doors.trunk) * Math.min(1, dt * 7);
      if (Math.abs(trunkTarget - this.anim.doors.trunk) > 0.005) busy = true;
      c.tailPivot.visible = this.anim.doors.trunk > 0.015;
      c.tailPivot.rotation.x = this.anim.doors.trunk * 0.66;

      // Sliding Door Windows (lower 65%)
      for (const k of ['fl', 'fr', 'rl', 'rr']) {
        const target = this.state.windows[k] ? 1 : 0;
        this.anim.windows[k] += (target - this.anim.windows[k]) * Math.min(1, dt * 8);
        if (Math.abs(target - this.anim.windows[k]) > 0.005) busy = true;
        const wg = c.doorWindowGroups[k];
        if (wg) {
          const wOpen = this.anim.windows[k];
          if (wg.winPane) wg.winPane.visible = wOpen > 0.02;
          wg.group.position.y = wg.baseY - wOpen * (wg.winH * 0.58);
          wg.glow.material.opacity = wOpen * 0.92;
        }
      }

      // Tilting Panoramic Sunroof
      const srTarget = this.state.windows.sunroof ? 1 : 0;
      this.anim.windows.sunroof += (srTarget - this.anim.windows.sunroof) * Math.min(1, dt * 8);
      if (Math.abs(srTarget - this.anim.windows.sunroof) > 0.005) busy = true;
      c.sunroofGroup.rotation.x = -this.anim.windows.sunroof * 0.16;
      c.srHighlight.material.opacity = this.anim.windows.sunroof * 0.82;

      // Thor's Hammer Headlights + Volumetric Beams + Tail Lamps
      const hlTarget = this.state.systems.headlights ? 1 : 0;
      this.anim.headlights += (hlTarget - this.anim.headlights) * Math.min(1, dt * 9);
      if (Math.abs(hlTarget - this.anim.headlights) > 0.005) busy = true;
      const drlOn = this.state.welcomeLights || this.state.systems.headlights;
      const drlEm = this.anim.headlights > 0.05 ? (1.8 + this.anim.headlights * 2.2) : (drlOn ? 1.4 : 0.12);
      for (const m of c.headDrlMeshes) m.material.emissiveIntensity = drlEm;
      for (const sp of c.headGlowSprites) sp.material.opacity = this.anim.headlights > 0.05 ? (0.35 + this.anim.headlights * 0.58) : (drlOn ? 0.24 : 0.0);
      for (const bm of c.headBeamMeshes) bm.material.opacity = this.anim.headlights * (this.isDay ? 0.42 : 0.82);

      const tailEm = this.anim.headlights > 0.05 ? (1.4 + this.anim.headlights * 2.0) : (this.state.welcomeLights ? 0.65 : 0.22);
      for (const t of c.tailRedMeshes) {
        if (t.isSprite) t.sprite.material.opacity = this.anim.headlights > 0.05 ? 0.68 : (this.state.welcomeLights ? 0.26 : 0.08);
        else t.material.emissiveIntensity = tailEm;
      }

      // 6-Point Synchronized Amber Hazard Blinkers (~1.5 Hz relay cadence)
      const hazOn = this.state.systems.hazards;
      const blink = hazOn && ((this.clockSec % 0.66) < 0.34);
      if (hazOn) busy = true;
      const ambInt = blink ? 4.2 : 0.0;
      const ambOp = blink ? 0.94 : 0.0;
      for (const h of c.hazardFrontMeshes) {
        h.mesh.visible = blink;
        h.mesh.material.emissiveIntensity = ambInt;
        h.sprite.material.opacity = ambOp;
      }
      for (const h of c.hazardRearMeshes) {
        h.mesh.visible = blink;
        h.mesh.material.emissiveIntensity = ambInt;
        h.sprite.material.opacity = ambOp;
      }
      for (const mb of c.doorMirrorBlink) {
        mb.visible = blink;
        mb.material.emissiveIntensity = ambInt;
      }

      // Sweeping Front & Rear Windshield Wipers
      if (this.state.systems.wipers) {
        this.anim.wiperPhase += dt * 3.8;
        busy = true;
      } else if (this.anim.wiperPhase > 0.01) {
        this.anim.wiperPhase = 0;
      }
      const wSweep = this.state.systems.wipers ? (Math.sin(this.anim.wiperPhase) * 0.5 + 0.5) * 1.12 : 0;
      for (const wp of c.frontWipers) wp.rotation.z = -wSweep;
      if (c.rearWiperPivot) c.rearWiperPivot.rotation.z = this.state.systems.wipers ? wSweep * 1.8 : 0;

      // Warm 3300K Interior Cabin Dome Light (also turns softly ON when any door opens!)
      const anyDoorOpen = this.state.doors.fl || this.state.doors.fr || this.state.doors.rl || this.state.doors.rr || this.state.doors.trunk;
      const intTarget = this.state.systems.interior ? 1.0 : (anyDoorOpen ? 0.68 : 0.0);
      this.anim.interior += (intTarget - this.anim.interior) * Math.min(1, dt * 6);
      if (Math.abs(intTarget - this.anim.interior) > 0.005) busy = true;
      c.domeLight.intensity = this.anim.interior * 18.0;
      c.domeMesh.material.opacity = this.anim.interior * 0.98;
      this.materials.glass.opacity = 0.82 - this.anim.interior * 0.22;

      // Pulsing Tyre Pressure Warning Rings
      const pulse = 0.5 + 0.5 * Math.sin(this.clockSec * 5.2);
      for (const k of ['fl', 'fr', 'rl', 'rr']) {
        const ring = c.wheelRings[k];
        if (this.state.tyres[k]) {
          ring.visible = true;
          ring.material.opacity = 0.45 + 0.48 * pulse;
          busy = true;
        } else {
          ring.visible = false;
        }
      }

      // Pulsing Cabin Seatbelt Indicators
      for (const k of ['fl', 'fr', 'rl', 'rr']) {
        const bm = c.beltMeshes[k];
        if (this.state.belts[k]) {
          bm.material.opacity = 0.55 + 0.45 * pulse;
          busy = true;
        } else {
          bm.material.opacity = 0.0;
        }
      }

      return busy;
    }

    _renderNow() {
      if (!this.renderer || !this.scene || !this.camera) return;
      this.renderer.render(this.scene, this.camera);
      if (this.onFrameCallback) this.onFrameCallback();
    }

    _ensureLoop() {
      if (this.rafId !== null) return;
      this.lastTime = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
        this.lastTime = now;
        const busy = this._step(dt);
        this._renderNow();
        if (busy) {
          this.rafId = requestAnimationFrame(tick);
        } else {
          this.rafId = null;
        }
      };
      this.rafId = requestAnimationFrame(tick);
    }

    // Utility used by Playwright & bake script for exact deterministic frame capture
    renderSnapshot(modelIdx, paintIdx, angleDeg, isDay, vehicleState) {
      this.setDayMode(isDay);
      this.setModelAndPaint(modelIdx, paintIdx);
      if (vehicleState) {
        this.state = {
          doors:   { fl: false, fr: false, rl: false, rr: false, trunk: false, ...(vehicleState.doors || {}) },
          windows: { fl: false, fr: false, rl: false, rr: false, sunroof: false, ...(vehicleState.windows || {}) },
          tyres:   { fl: false, fr: false, rl: false, rr: false, ...(vehicleState.tyres || {}) },
          belts:   { fl: false, fr: false, rl: false, rr: false, ...(vehicleState.belts || {}) },
          systems: { headlights: false, hazards: false, wipers: false, interior: false, ...(vehicleState.systems || {}) },
          welcomeLights: vehicleState.welcomeLights !== false,
        };
        // Fast-forward animations to steady state
        for (let i = 0; i < 40; i++) this._step(0.04);
        if (this.state.systems.hazards) {
          this.clockSec = 0.12;
          this._step(0.001);
        }
        if (this.state.systems.wipers) {
          this.anim.wiperPhase = 1.05;
          this._step(0.001);
        }
      }
      this.setTargetAngleDeg(angleDeg, true);
      return this.getProjectedBounds();
    }
  }

  let singleton = null;
  window.VolvoCar3D = {
    MODELS: VOLVO_MODELS,
    PAINTS: VOLVO_PAINTS,
    get() {
      if (!singleton) singleton = new VolvoCar3DController();
      return singleton;
    },
    mount(el, opts) { return this.get().mount(el, opts); },
    setModelAndPaint(m, p) { return this.get().setModelAndPaint(m, p); },
    setDayMode(d) { return this.get().setDayMode(d); },
    setVehicleState(s) { return this.get().setVehicleState(s); },
    setTargetAngleDeg(deg, instant) { return this.get().setTargetAngleDeg(deg, instant); },
    nudgeDrag(dx) { return this.get().nudgeDrag(dx); },
    setDragging(b) { return this.get().setDragging(b); },
    getAngleDeg() { return this.get().getAngleDeg(); },
    getProjectedBeacons(list) { return this.get().getProjectedBeacons(list); },
    getProjectedBounds() { return this.get().getProjectedBounds(); },
    getCanvas() { return this.get().canvas; },
    getDebugState() {
      const i = this.get();
      return {
        modelIdx: i.modelIdx,
        paintIdx: i.paintIdx,
        angleDeg: i.getAngleDeg(),
        anim: JSON.parse(JSON.stringify(i.anim)),
        state: JSON.parse(JSON.stringify(i.state)),
        bounds: i.getProjectedBounds(),
        canvasRect: i.canvas.getBoundingClientRect().toJSON(),
      };
    },
  };
})();
