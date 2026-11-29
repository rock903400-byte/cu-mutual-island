/* ==========================================================================
   儲互社互助島 — 日系建築微縮模型 3D 世界 (Architectural Diorama v7)
   6 大精品工藝：
   1. 環抱低多邊形台灣山脈樹海＋7 座海上衛星小離島＋8 艘遊弋帆船渡輪
   2. 19 格精雕高密度微縮街區（每格 15~35 個細節構件、路燈、護欄、跨海木橋）
   3. 橫貫東西岸弧形高架大道（台灣高鐵＋迷你巴士車隊雙向行駛＋30 位散步小人）
   4. 日系莫蘭迪溫潤建築模型配色＋24H 清晨／暖陽／夕陽／星空夜景窗燈
   5. 低 FOV (29°) 微縮移軸望遠透視鏡頭
   6. 導覽站號名牌（1～8 站、已逛 ✅、你在這裡 📍）＋身分路線與協作線光弧（v16）
   ========================================================================== */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const HEX_R = 2.08;
const HEX_GAP = 1.03;

function hexToWorld(q, r) {
  const x = HEX_R * HEX_GAP * Math.sqrt(3) * (q + r / 2);
  const z = HEX_R * HEX_GAP * (3 / 2) * r;
  return { x, z };
}

// 19-Hex Architectural Diorama Map
const HEX_TILES = [
  // Center Civic Core
  { q: 0, r: 0, h: 0.52, biome: 'plaza', kind: 'hub', id: 'hub', num: '00', label: '儲互社核心', stages: ['kids', 'adult', 'officer', 'senior'] },

  // Ring 1 — 5 Playable Carnival Landmarks + Waterfront Harbor
  { q: -1, r: 1, h: 0.44, biome: 'plaza', kind: 'game', id: 'game1', num: '01', label: '核保快刷亭', stages: ['adult', 'officer'] },
  { q: 1, r: 0, h: 0.44, biome: 'meadow', kind: 'game', id: 'game2', num: '02', label: '互助配對診所', stages: ['kids', 'adult', 'officer', 'senior'] },
  { q: -1, r: 0, h: 0.48, biome: 'stone', kind: 'game', id: 'game3', num: '03', label: '理賠神探塔', stages: ['adult', 'senior'] },
  { q: 0, r: -1, h: 0.50, biome: 'meadow', kind: 'game', id: 'game4', num: '04', label: '85歲摩天輪', stages: ['kids', 'adult', 'senior'] },
  { q: 1, r: -1, h: 0.46, biome: 'plaza', kind: 'game', id: 'game5', num: '05', label: '25號郵政站', stages: ['officer', 'adult'] },
  { q: 0, r: 1, h: 0.34, biome: 'waterfront', kind: 'fund', id: 'accident', num: '06', label: '團體意外・交通', stages: ['adult'] },

  // Ring 2 — 7 Mutual Fund Districts + 5 Scenic Taiwanese Diorama Blocks
  { q: -2, r: 1, h: 0.44, biome: 'stone', kind: 'fund', id: 'lp', num: '07', label: '貸款安全 LP', stages: ['adult'] },
  { q: -2, r: 2, h: 0.38, biome: 'meadow', kind: 'fund', id: 'ls', num: '08', label: '人壽儲蓄 LS', stages: ['kids', 'adult', 'senior'] },
  { q: -1, r: 2, h: 0.40, biome: 'meadow', kind: 'fund', id: 'group', num: '09', label: '社員團體 A~F', stages: ['kids', 'adult'] },
  { q: 1, r: 1, h: 0.38, biome: 'waterfront', kind: 'scenic', id: 'scenic_hsr', num: '', label: '高鐵水岸站', fundRef: 'accident', stages: ['adult'] },
  { q: 2, r: 0, h: 0.50, biome: 'moss', kind: 'fund', id: 'senior', num: '10', label: '松年意外 85歲', stages: ['senior'] },
  { q: 2, r: -1, h: 0.46, biome: 'sakura', kind: 'fund', id: 'cancer', num: '11', label: '防癌互助', stages: ['kids', 'adult', 'senior'] },
  { q: 2, r: -2, h: 0.48, biome: 'stone', kind: 'fund', id: 'ci', num: '12', label: '重大疾病', stages: ['adult'] },
  { q: 1, r: -2, h: 0.54, biome: 'plaza', kind: 'fund', id: 'officer', num: '13', label: '各級幹部', stages: ['officer'] },

  // Scenic Perimeter Blocks (rich greenery & coastal architecture)
  { q: -1, r: -1, h: 0.58, biome: 'moss', kind: 'scenic', id: 'scenic_forest', num: '', label: '都市微森林', stages: [] },
  { q: -2, r: 0, h: 0.52, biome: 'stone', kind: 'scenic', id: 'scenic_oldtown', num: '', label: '文化街區', stages: [] },
  { q: 0, r: -2, h: 0.46, biome: 'sakura', kind: 'scenic', id: 'scenic_park', num: '', label: '櫻花湖公園', stages: [] },
  { q: 0, r: 2, h: 0.30, biome: 'waterfront', kind: 'scenic', id: 'scenic_pier', num: '', label: '水岸木棧道', stages: [] }
];

const SYNERGY_LINKS = {
  all: [
    ['hub', 'game1'], ['hub', 'game2'], ['hub', 'game3'], ['hub', 'game4'], ['hub', 'game5'],
    ['lp', 'ls'], ['group', 'accident'], ['senior', 'cancer'], ['officer', 'game5'], ['ci', 'cancer']
  ],
  kids: [['group', 'cancer'], ['group', 'ls'], ['ls', 'game4'], ['group', 'game2'], ['cancer', 'game2']],
  adult: [['lp', 'ls'], ['lp', 'game3'], ['group', 'accident'], ['accident', 'game1'], ['ci', 'cancer'], ['ci', 'game3'], ['group', 'game2']],
  officer: [['officer', 'game5'], ['officer', 'game1'], ['officer', 'game2'], ['hub', 'officer']],
  senior: [['senior', 'cancer'], ['senior', 'ls'], ['senior', 'game4'], ['ls', 'game3'], ['senior', 'game2']]
};

// Muted Japanese Architectural Diorama Palette (Morandi / Muji Model Exhibit Feel)
const PAL = {
  ivory: 0xf7f1e3,
  cream: 0xf0e6d2,
  sand: 0xe3d3b6,
  stone: 0xd8cfc0,
  concrete: 0xd6d3cc,
  asphalt: 0x767c82,
  wood: 0xc29972,
  woodDark: 0x8a6445,
  coral: 0xd86b52,
  coralSoft: 0xe38b74,
  sage: 0x95b47c,
  sageLight: 0xb7cc9d,
  moss: 0x7fa16a,
  pineDark: 0x5c8559,
  pineMid: 0x769f6c,
  sakura: 0xe8b0be,
  sakuraLight: 0xf4cdd6,
  teal: 0x4f9082,
  slateBlue: 0x5e7d9a,
  plum: 0x86688c,
  ochre: 0xde9e44,
  white: 0xfdfbf7
};

const BIOME_TOP = {
  plaza: 0xeee5d3,
  meadow: 0xb7cb99,
  stone: 0xe1d8c7,
  waterfront: 0xe6d9bf,
  moss: 0x9bb785,
  sakura: 0xbecf9f
};

// 24H Editorial Atmosphere Themes
const TIME_PRESETS = {
  dawn: {
    skyTop: 0x8aa8c7, skyMid: 0xe8c4b0, skyBot: 0xf6dfc8,
    fog: 0xebd4c2, sunColor: 0xffd7b0, sunIntensity: 1.35, sunPos: [-18, 11, 14],
    hemiSky: 0xfff0e2, hemiGround: 0x8a9c7d, hemiIntensity: 1.05,
    ocean: 0x6ea6b5, nightFactor: 0.22, foam: 0.5
  },
  day: {
    skyTop: 0x8ec4d8, skyMid: 0xc9e4ec, skyBot: 0xf1ebd9,
    fog: 0xd5e6e6, sunColor: 0xfff7e6, sunIntensity: 1.55, sunPos: [16, 24, 15],
    hemiSky: 0xfffdf8, hemiGround: 0x99b385, hemiIntensity: 1.18,
    ocean: 0x66aab8, nightFactor: 0.0, foam: 0.62
  },
  sunset: {
    skyTop: 0x4a466e, skyMid: 0xd47d64, skyBot: 0xf2c288,
    fog: 0xdca583, sunColor: 0xff9b56, sunIntensity: 1.45, sunPos: [20, 7.5, -12],
    hemiSky: 0xffc6a3, hemiGround: 0x6b584d, hemiIntensity: 0.92,
    ocean: 0x4a7d94, nightFactor: 0.62, foam: 0.42
  },
  night: {
    skyTop: 0x0f1830, skyMid: 0x1a2c4f, skyBot: 0x263f66,
    fog: 0x192948, sunColor: 0x9abdf5, sunIntensity: 0.6, sunPos: [-14, 18, -14],
    hemiSky: 0x48659c, hemiGround: 0x1e2838, hemiIntensity: 0.68,
    ocean: 0x1a3a54, nightFactor: 1.0, foam: 0.16
  }
};

let renderer, scene, camera, controls;
let raycaster, pointer;
let sunLight, hemiLight, oceanMesh, oceanWaveUniforms, skyMat, starField, fireflies;
let tileEntries = [];
let labelSprites = [];
let glowingWindows = [];
let lanternMats = [];
let synergyGroup = null;
let arcPulses = [];
let celebrationGroup = null;
let balloons = [];
let fireworkParticles = [];
let latestProgress = null;

const anim = {
  wheel: null,
  gondolas: [],
  stamp: null,
  cross: null,
  glass: null,
  windmills: [],
  lighthouseBeam: null,
  hsrCurve: null,
  hsrTrain: null,
  roadCars: [],
  boats: [],
  plane: null,
  citizens: [],
  clouds: [],
  steamPuffs: [],
  coinOrbs: []
};

let currentStageFilter = 'all';
let labelsVisible = true;
let showAllArcs = false;
let animPaused = false;
let hoveredEntry = null;
let flyTarget = null;
let isRunning = false;
let simTime = 0;
let lastFrameMs = 0;
let pointerDownPos = { x: 0, y: 0 };

// 導覽（v16）狀態：目前這站、身分路線、協作線、已逛紀錄、抽屜造成的鏡頭畫面偏移
let activeStopId = null;
let routeIds = null;
let tourLinkPairs = null;
let tourState = { order: [], visited: [] };
let latestTour = null;
const viewOffsetTarget = { x: 0, y: 0 };
const viewOffsetCur = { x: 0, y: 0 };

// ===== v17 Blender 混合升級：環境柔光、共用材質、InstancedMesh、GLB 精雕地標 =====
const GLB_URL_DEFAULT = 'assets/models/mutual_island.glb';
const DRACO_PATH = 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/gltf/';
const ENV_CLAY = 0.38;     // 霧面黏土材質的環境光強度（白天）
const ENV_SHINY = 0.7;     // 窗戶、金屬
let envTexture = null;     // 只套在精雕建築與金屬材質（不套滿版海面與遠山，省手機 75% IBL 算力）
let envMats = [];          // 需要隨日夜調整 envMapIntensity 的材質
let currentTimeKey = 'day';
let currentNight = 0;
const glbState = { loaded: false, failed: false, mascot: null, mascotArm: null, props: {} };
const matCache = new Map();
const propRegistry = new Map();   // host(Group) -> { tree: {round:[], pine:[], sakura:[]}, lamp: [] }
let instRecords = [];             // 已建好的 InstancedMesh 紀錄（GLB 載入後用精雕版重建）
let glowSprites = [];
let petals = null;
let isletRefs = {};

// Material helpers（相同顏色／參數共用同一個材質，減少手機的記憶體與切換成本）
function mat(color, opts = {}) {
  const cacheable = !opts.transparent;
  const key = cacheable ? `${color}|${JSON.stringify(opts)}` : null;
  if (key && matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.82,
    metalness: opts.metalness ?? 0.03,
    flatShading: opts.flat ?? true,
    ...opts
  });
  m.envMapIntensity = (opts.metalness ?? 0.03) > 0.2 ? ENV_SHINY : ENV_CLAY;
  envMats.push(m);
  if (key) matCache.set(key, m);
  return m;
}

function makeWinMat() {
  const m = new THREE.MeshStandardMaterial({
    color: 0xc2d8e4,
    emissive: 0xffcf70,
    emissiveIntensity: 0.06,
    roughness: 0.3,
    metalness: 0.08
  });
  m.envMapIntensity = ENV_SHINY;
  glowingWindows.push(m);
  envMats.push(m);
  return m;
}

function makeGlowMat(col = 0xffe28a) {
  const m = new THREE.MeshStandardMaterial({
    color: col,
    emissive: col,
    emissiveIntensity: 0.3,
    roughness: 0.35
  });
  lanternMats.push(m);
  return m;
}

// ----- 樹與路燈：先登記位置，最後用 InstancedMesh 一次畫出（每格每種只有 1～2 個 draw call） -----
function propHost(parent) {
  return (parent.userData && parent.userData.instHost) || parent;
}

function propBucket(parent) {
  const host = propHost(parent);
  let b = propRegistry.get(host);
  if (!b) {
    b = { tree: { round: [], pine: [], sakura: [] }, lamp: [] };
    propRegistry.set(host, b);
  }
  return b;
}

let procProtoCache = null;
function colorize(geo, hex) {
  const c = new THREE.Color(hex);
  const n = geo.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return geo;
}
function at(geo, x, y, z) { geo.translate(x, y, z); return geo; }
function toNonIndexed(geo) { return geo.index ? geo.toNonIndexed() : geo; }

function procProtos() {
  if (procProtoCache) return procProtoCache;
  const mk = (parts) => mergeGeometries(parts.map(toNonIndexed), false);
  const treeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0.03, flatShading: true });
  treeMat.envMapIntensity = ENV_CLAY;
  envMats.push(treeMat);
  const trunk = () => colorize(at(new THREE.CylinderGeometry(0.03, 0.045, 0.22, 5), 0, 0.11, 0), PAL.woodDark);
  const round = mk([trunk(), colorize(at(new THREE.DodecahedronGeometry(0.18, 0), 0, 0.34, 0), PAL.sage)]);
  const pine = mk([trunk(), colorize(at(new THREE.ConeGeometry(0.19, 0.34, 6), 0, 0.32, 0), PAL.pineDark),
    colorize(at(new THREE.ConeGeometry(0.13, 0.26, 6), 0, 0.50, 0), PAL.pineMid)]);
  const sakura = mk([trunk(), colorize(at(new THREE.DodecahedronGeometry(0.19, 0), 0, 0.36, 0), PAL.sakura)]);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x524c46, roughness: 0.82, metalness: 0.03, flatShading: true });
  envMats.push(poleMat);
  poleMat.envMapIntensity = ENV_CLAY;
  procProtoCache = {
    tree: {
      round: [{ geometry: round, material: treeMat }],
      pine: [{ geometry: pine, material: treeMat }],
      sakura: [{ geometry: sakura, material: treeMat }]
    },
    lamp: [
      { geometry: at(new THREE.CylinderGeometry(0.014, 0.018, 0.36, 5), 0, 0.18, 0), material: poleMat },
      { geometry: at(new THREE.SphereGeometry(0.045, 6, 6), 0, 0.38, 0), material: makeGlowMat(0xffe185) }
    ]
  };
  return procProtoCache;
}

function addMicroTree(parent, x, y, z, style = 'round', s = 1) {
  const b = propBucket(parent);
  (b.tree[style] || b.tree.round).push({ x, y, z, s });
}

function buildInstances(host, protos, placements, kind, style) {
  if (!placements.length || !protos || !protos.length) return;
  const meshes = [];
  const m4 = new THREE.Matrix4();
  protos.forEach((p) => {
    const im = new THREE.InstancedMesh(p.geometry, p.material, placements.length);
    placements.forEach((pl, i) => {
      m4.compose(new THREE.Vector3(pl.x, pl.y, pl.z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (pl.x * 7.3 + pl.z * 3.1) % 6.28),
        new THREE.Vector3(pl.s || 1, pl.s || 1, pl.s || 1));
      im.setMatrixAt(i, m4);
    });
    im.instanceMatrix.needsUpdate = true;
    const isFarOrLamp = kind === 'lamp' || Boolean(host.userData && host.userData.noShadow);
    im.castShadow = !isFarOrLamp;
    im.receiveShadow = !isFarOrLamp;
    host.add(im);
    meshes.push(im);
  });
  instRecords.push({ host, kind, style, placements, meshes });
}

function flushInstancedProps() {
  const protos = procProtos();
  propRegistry.forEach((b, host) => {
    ['round', 'pine', 'sakura'].forEach((st) => buildInstances(host, protos.tree[st], b.tree[st], 'tree', st));
    buildInstances(host, protos.lamp, b.lamp, 'lamp', null);
    b.lamp.forEach((pl) => addGlowSprite(host, new THREE.Vector3(pl.x, pl.y + 0.39, pl.z), 0.42));
  });
}

// GLB 載入後：樹與路燈改用 Blender 精雕版（多個材質 → 每個材質一個 InstancedMesh）
function swapInstancesToGlb() {
  const protoOf = (name) => {
    const root = glbState.props[name];
    if (!root) return null;
    root.updateMatrixWorld(true);
    const out = [];
    root.traverse((o) => {
      if (o.isMesh) {
        const g = o.geometry.clone();
        g.applyMatrix4(o.matrixWorld);
        out.push({ geometry: g, material: o.material });
      }
    });
    return out.length ? out : null;
  };
  const glbProtos = {
    tree: { round: protoOf('prop_tree_round'), pine: protoOf('prop_tree_pine'), sakura: protoOf('prop_tree_sakura') },
    lamp: protoOf('prop_lamp')
  };
  const old = instRecords;
  instRecords = [];
  old.forEach((rec) => {
    const protos = rec.kind === 'lamp' ? glbProtos.lamp : glbProtos.tree[rec.style];
    if (!protos) { instRecords.push(rec); return; }
    rec.meshes.forEach((im) => { rec.host.remove(im); im.dispose && im.dispose(); });
    buildInstances(rec.host, protos, rec.placements, rec.kind, rec.style);
  });
}

// Canvas 圓角路徑：不用 ctx.roundRect（iOS 16 以前的 Safari 沒有，會讓整座 3D 島載不出來）
function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

const LABEL_FONT_UI = '"Noto Sans TC", "Microsoft JhengHei", sans-serif';
const LABEL_FONT_NUM = '"Zen Maru Gothic", "Noto Sans TC", sans-serif';

function fundColorOf(id) {
  const f = (window.FUNDS_DATA || []).find(x => x.id === id);
  return f ? f.color : '#2C8C6D';
}

function stopNumOf(id) {
  const order = tourState.order.length ? tourState.order : ((window.TOUR_CONTENT && window.TOUR_CONTENT.order) || []);
  const i = order.indexOf(id);
  return i >= 0 ? String(i + 1) : '';
}

// 名牌三種：導覽站（主視覺：站號＋狀態）／挑戰區遊戲（次要白牌＋星等）／導覽起點
function drawLabelCanvas(canvas, spec) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (spec.style === 'stop') {
    const color = spec.color || '#2C8C6D';
    const state = spec.active ? 'active' : spec.visited ? 'visited' : 'new';
    ctx.save();
    ctx.shadowColor = 'rgba(30, 26, 22, 0.28)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = state === 'active' ? '#FFF4D6' : '#FFFDF7';
    roundRectPath(ctx, 12, 10, 436, 76, 38);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = color;
    ctx.lineWidth = state === 'active' ? 7 : 5;
    roundRectPath(ctx, 12, 10, 436, 76, 38);
    ctx.stroke();

    ctx.fillStyle = color;
    roundRectPath(ctx, 22, 20, 74, 56, 28);
    ctx.fill();

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 32px ${LABEL_FONT_NUM}`;
    ctx.fillText(String(spec.num || ''), 59, 49);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1E1510';
    ctx.font = `900 28px ${LABEL_FONT_UI}`;
    ctx.fillText(spec.text, 108, 38);

    const status = state === 'active' ? '📍 你在這裡' : state === 'visited' ? '✅ 已逛過' : '👉 點我看介紹';
    ctx.fillStyle = state === 'visited' ? '#21805F' : state === 'active' ? '#B5541C' : color;
    ctx.font = `900 21px ${LABEL_FONT_UI}`;
    ctx.fillText(status, 108, 68);
    return;
  }

  // 挑戰區遊戲與導覽起點：低調白牌
  ctx.save();
  ctx.shadowColor = 'rgba(30, 26, 22, 0.2)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = 'rgba(255, 253, 250, 0.9)';
  roundRectPath(ctx, 14, 14, 392, 54, 27);
  ctx.fill();
  ctx.restore();

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9E5A38';
  ctx.font = `900 23px ${LABEL_FONT_NUM}`;
  ctx.fillText(spec.num || '', 32, 42);

  let text = spec.text;
  if (spec.style === 'game' && spec.stars > 0) {
    text += `  ${'★'.repeat(spec.stars)}${spec.hardCleared ? '🔥' : ''}`;
  }
  ctx.fillStyle = '#332B26';
  ctx.font = `700 25px ${LABEL_FONT_UI}`;
  ctx.fillText(text, 74, 42);
}

function initialLabelSpec(tile) {
  if (tile.kind === 'fund') {
    return { style: 'stop', num: stopNumOf(tile.id), text: tile.label, color: fundColorOf(tile.id), visited: false, active: false };
  }
  if (tile.kind === 'game') {
    return { style: 'game', num: '🎮', text: tile.label, stars: 0, hardCleared: false };
  }
  return { style: 'hub', num: '🧭', text: '導覽起點・儲互社' };
}

function makeEditorialLabel(tile) {
  const isStop = tile.kind === 'fund';
  const c = document.createElement('canvas');
  c.width = isStop ? 460 : 420;
  c.height = isStop ? 96 : 82;
  const spec = initialLabelSpec(tile);
  drawLabelCanvas(c, spec);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sp.scale.set(isStop ? 2.75 : 2.15, isStop ? 0.57 : 0.42, 1);
  sp.renderOrder = isStop ? 15 : 11;
  sp.userData = { canvas: c, tex, spec };
  labelSprites.push(sp);
  return sp;
}

function redrawLabel(entry, patch) {
  const sp = entry.labelSprite;
  if (!sp || !sp.userData) return;
  const ud = sp.userData;
  ud.spec = { ...ud.spec, ...patch };
  drawLabelCanvas(ud.canvas, ud.spec);
  ud.tex.needsUpdate = true;
}

// 樹的建法已改成登記位置＋InstancedMesh（見上方 addMicroTree、flushInstancedProps）

// Fine-scale miniature house/building with subtle roof, window band & cornice
function addMiniBuilding(parent, x, y, z, w, h, d, wallCol, roofCol, winMat, rotY = 0, flatRoof = false) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(wallCol));
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Subtle architectural cornice + window strip(s)
  const floors = Math.max(1, Math.floor(h / 0.34));
  for (let f = 0; f < floors; f++) {
    const wy = 0.19 + f * 0.31;
    if (wy + 0.08 < h) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, 0.12, d + 0.025), winMat);
      strip.position.y = wy;
      g.add(strip);
      const stripSide = new THREE.Mesh(new THREE.BoxGeometry(w + 0.025, 0.12, d * 0.65), winMat);
      stripSide.position.y = wy;
      g.add(stripSide);
    }
  }

  if (flatRoof) {
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.05, d + 0.04), mat(roofCol));
    parapet.position.y = h + 0.025;
    g.add(parapet);
    const ac = new THREE.Mesh(new THREE.BoxGeometry(w * 0.28, 0.09, d * 0.28), mat(PAL.concrete));
    ac.position.set(w * 0.18, h + 0.08, -d * 0.14);
    g.add(ac);
  } else {
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.76, Math.min(0.36, w * 0.62), 4), mat(roofCol));
    roof.rotation.y = Math.PI / 4;
    roof.position.y = h + Math.min(0.36, w * 0.62) / 2;
    roof.castShadow = true;
    g.add(roof);
  }

  g.position.set(x, y, z);
  g.rotation.y = rotY;
  parent.add(g);
  return g;
}

// Tiny animated walking citizen (30+ scattered across the island!)
function addMiniCitizen(parent, cx, y, cz, radius, speed, shirtCol, phase, stayInProc = false) {
  const p = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.12, 6), mat(shirtCol));
  body.position.y = 0.07;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.045, 7, 7), mat(0xf7d8bc));
  head.position.y = 0.16;
  p.add(body, head);
  p.userData = { cx, y, cz, radius, speed, phase };
  (stayInProc ? parent : propHost(parent)).add(p);
  anim.citizens.push(p);
  return p;
}

// Tiny streetlamp
function addMicroLamp(parent, x, y, z) {
  propBucket(parent).lamp.push({ x, y, z, s: 1 });
}

// Striped waterfront railing segment (signature edge craft!)
function addWaterfrontTrim(parent, topY, edgeIndex) {
  const a1 = (edgeIndex * Math.PI) / 3 + Math.PI / 6;
  const a2 = ((edgeIndex + 1) * Math.PI) / 3 + Math.PI / 6;
  const r = HEX_R * 0.91;
  const p1 = new THREE.Vector3(Math.cos(a1) * r, topY, Math.sin(a1) * r);
  const p2 = new THREE.Vector3(Math.cos(a2) * r, topY, Math.sin(a2) * r);
  const mid = p1.clone().add(p2).multiplyScalar(0.5);
  const len = p1.distanceTo(p2);
  const angle = Math.atan2(p2.z - p1.z, p2.x - p1.x);

  const host = propHost(parent);
  const segs = 5;
  for (let i = 0; i < segs; i++) {
    const t = (i + 0.5) / segs - 0.5;
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(len / segs * 0.92, 0.11, 0.08),
      mat(i % 2 === 0 ? PAL.coral : PAL.ivory)
    );
    bar.position.set(mid.x + Math.cos(angle) * (t * len), topY + 0.055, mid.z + Math.sin(angle) * (t * len));
    bar.rotation.y = -angle;
    host.add(bar);
  }
}

// Build crisp layered architectural Hex Tile
function buildHexBase(tile) {
  const g = new THREE.Group();
  const h = tile.h;

  // Soft underwater pale coastal foam ring
  const foam = new THREE.Mesh(
    new THREE.CylinderGeometry(HEX_R * 1.05, HEX_R * 1.08, 0.06, 6),
    new THREE.MeshBasicMaterial({ color: 0xeaf6f7, transparent: true, opacity: 0.42 })
  );
  foam.position.y = -0.26;
  g.add(foam);

  // Warm sand-stone architectural plinth
  const cliff = new THREE.Mesh(new THREE.CylinderGeometry(HEX_R * 0.99, HEX_R * 0.95, h + 0.45, 6), mat(PAL.sand));
  cliff.position.y = (h - 0.45) / 2;
  cliff.castShadow = true;
  cliff.receiveShadow = true;
  g.add(cliff);

  // Subtle recessed top biome plate
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(HEX_R * 0.96, HEX_R * 0.99, 0.11, 6), mat(BIOME_TOP[tile.biome] || PAL.sageLight));
  cap.position.y = h + 0.05;
  cap.receiveShadow = true;
  g.add(cap);

  // Hover/Filter glow outline ring
  const rim = new THREE.Mesh(
    new THREE.RingGeometry(HEX_R * 0.87, HEX_R * 0.97, 6),
    new THREE.MeshBasicMaterial({ color: 0xf4bd4f, side: THREE.DoubleSide, transparent: true, opacity: 0.0 })
  );
  rim.rotation.x = -Math.PI / 2;
  rim.rotation.z = Math.PI / 6;
  rim.position.y = h + 0.115;
  g.add(rim);

  // Soft vertical spotlight pillar when filtered
  const pillar = new THREE.Mesh(
    new THREE.CylinderGeometry(HEX_R * 0.45, HEX_R * 0.72, 3.6, 6, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffe494, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false })
  );
  pillar.position.y = h + 1.9;
  g.add(pillar);

  return { group: g, topY: h + 0.11, rimMesh: rim, pillarMesh: pillar };
}

// Populate EVERY hex tile as a richly detailed miniature neighborhood!
function populateDioramaTile(tile, parent, topY) {
  const winMat = makeWinMat();
  const id = tile.id;

  // Add subtle paved courtyard or mini road band on urban tiles
  if (['hub', 'game1', 'game2', 'game3', 'game5', 'lp', 'officer', 'ci'].includes(id)) {
    const road = new THREE.Mesh(new THREE.BoxGeometry(HEX_R * 1.45, 0.025, 0.34), mat(PAL.stone));
    road.position.y = topY + 0.012;
    road.rotation.y = (tile.q + tile.r) * 0.5;
    parent.add(road);
  }

  // Waterfront striped boardwalk trim on outer south/east tiles
  if (tile.biome === 'waterfront') {
    addWaterfrontTrim(parent, topY, 0);
    addWaterfrontTrim(parent, topY, 1);
  }

  if (id === 'hub') {
    // 00 儲互社核心廣場 — Civic Clocktower + Colonnade + 2 Side Pavilions + Lamps + Walking Mascot!
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.44, 0.05, 24), mat(PAL.ivory));
    plaza.position.y = topY + 0.025;
    parent.add(plaza);

    addMiniBuilding(parent, 0, topY + 0.05, -0.15, 0.85, 0.65, 0.72, PAL.ivory, PAL.coral, winMat, 0, true);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.95, 0.42), mat(PAL.cream));
    tower.position.set(0, topY + 1.15, -0.15);
    tower.castShadow = true;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.48, 4), mat(PAL.coral));
    spire.rotation.y = Math.PI / 4;
    spire.position.set(0, topY + 1.86, -0.15);
    const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.14, 14), winMat);
    clockFace.position.set(0, topY + 1.32, 0.07);
    parent.add(tower, spire, clockFace);

    addMiniBuilding(parent, -0.95, topY, 0.45, 0.44, 0.42, 0.42, PAL.cream, PAL.teal, winMat, 0.3, false);
    addMiniBuilding(parent, 0.95, topY, 0.42, 0.46, 0.38, 0.40, PAL.ivory, PAL.ochre, winMat, -0.3, true);
    addMicroTree(parent, -1.1, topY, -0.65, 'round', 1.1);
    addMicroTree(parent, 1.12, topY, -0.62, 'sakura', 1.0);
    addMicroLamp(parent, -0.65, topY, 0.95);
    addMicroLamp(parent, 0.65, topY, 0.95);

    // Cute 3D Walking Mascot (stayInProc=true: GLB 3D 小管家載入後會取代這個舊版) + 2 Strolling Citizens
    const mascot = addMiniCitizen(parent, 0, topY + 0.05, 0.2, 0.72, 0.85, PAL.coral, 0, true);
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.025, 10), mat(PAL.ochre));
    hat.position.y = 0.21;
    mascot.add(hat);
    mascot.scale.setScalar(1.35);
    addMiniCitizen(parent, 0, topY + 0.05, 0.2, 1.05, -0.6, PAL.teal, 2.2);
    addMiniCitizen(parent, 0, topY + 0.05, 0.2, 0.9, 0.55, PAL.slateBlue, 4.1);
  } else if (id === 'game1') {
    // 01 核保快刷亭 — Striped Miniature Carnival Pavilion + Queue Stalls + Bouncing Stamp!
    for (let i = 0; i < 8; i++) {
      const wedge = new THREE.Mesh(
        new THREE.ConeGeometry(0.86, 0.56, 8, 1, false, (i * Math.PI * 2) / 8, (Math.PI * 2) / 8),
        mat(i % 2 === 0 ? PAL.coral : PAL.ivory)
      );
      wedge.position.set(-0.22, topY + 0.72, -0.1);
      wedge.castShadow = true;
      parent.add(wedge);
    }
    const tentBase = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.76, 0.44, 8), mat(PAL.ivory));
    tentBase.position.set(-0.22, topY + 0.22, -0.1);
    parent.add(tentBase);
    // Bouncing mini rubber stamp emblem on top
    const stamp = new THREE.Group();
    const sPad = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.24), mat(PAL.teal));
    const sHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.26, 8), mat(PAL.woodDark));
    sHandle.position.set(0, 0.18, 0);
    stamp.add(sPad, sHandle);
    stamp.position.set(-0.22, topY + 1.15, -0.1);
    stamp.userData = { baseY: topY + 1.15 };
    anim.stamp = stamp;
    parent.add(stamp);

    addMiniBuilding(parent, 0.85, topY, 0.35, 0.48, 0.46, 0.44, PAL.ivory, PAL.ochre, winMat, -0.2, false);
    addMiniBuilding(parent, 0.72, topY, -0.68, 0.42, 0.34, 0.38, PAL.cream, PAL.coralSoft, winMat, 0.4, true);
    addMicroTree(parent, -1.15, topY, 0.52, 'round', 1.0);
    addMicroTree(parent, -0.95, topY, -0.82, 'pine', 0.9);
    addMicroLamp(parent, 0.35, topY, 0.85);
    addMiniCitizen(parent, 0.1, topY, 0.45, 0.52, 0.7, PAL.slateBlue, 1.0);
    addMiniCitizen(parent, -0.3, topY, 0.62, 0.38, -0.8, PAL.ochre, 3.0);
  } else if (id === 'game2') {
    // 02 互助配對診所 — Multi-wing Community Clinic + Garden + Rotating Cross
    addMiniBuilding(parent, -0.15, topY, -0.22, 0.95, 0.62, 0.64, PAL.ivory, PAL.teal, winMat, 0, false);
    addMiniBuilding(parent, 0.72, topY, 0.28, 0.56, 0.46, 0.52, PAL.cream, PAL.teal, winMat, 0.15, true);
    addMiniBuilding(parent, -0.98, topY, 0.35, 0.42, 0.38, 0.40, PAL.ivory, PAL.wood, winMat, -0.2, false);
    const cross = new THREE.Group();
    const cm = makeGlowMat(PAL.coral);
    cross.add(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 0.09), cm), new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.36, 0.09), cm));
    cross.position.set(-0.15, topY + 1.18, -0.22);
    anim.cross = cross;
    parent.add(cross);
    addMicroTree(parent, 0.82, topY, -0.78, 'sakura', 1.05);
    addMicroTree(parent, -1.05, topY, -0.68, 'round', 1.1);
    addMicroTree(parent, 0.05, topY, 0.95, 'round', 0.85);
    addMicroLamp(parent, -0.45, topY, 0.78);
    addMiniCitizen(parent, 0.15, topY, 0.58, 0.42, 0.65, PAL.coral, 0.4);
  } else if (id === 'game3') {
    // 03 理賠神探鐘塔 — Detective Archive Complex + Orbiting Magnifier
    addMiniBuilding(parent, 0, topY, -0.1, 0.72, 0.95, 0.72, PAL.cream, PAL.slateBlue, winMat, 0.2, false);
    addMiniBuilding(parent, -0.85, topY, 0.38, 0.50, 0.52, 0.46, PAL.ivory, PAL.stone, winMat, 0, true);
    addMiniBuilding(parent, 0.85, topY, 0.42, 0.46, 0.44, 0.46, PAL.ivory, PAL.coralSoft, winMat, -0.25, false);
    const glass = new THREE.Group();
    const gRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 8, 18), mat(PAL.ochre, { metalness: 0.45, roughness: 0.3 }));
    const gLens = new THREE.Mesh(new THREE.CircleGeometry(0.21, 14), mat(0xcceeff, { transparent: true, opacity: 0.68, side: THREE.DoubleSide }));
    const gHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.32, 6), mat(PAL.woodDark));
    gHandle.position.set(0.22, -0.22, 0);
    gHandle.rotation.z = 0.75;
    glass.add(gRing, gLens, gHandle);
    glass.position.set(0, topY + 1.68, -0.1);
    anim.glass = glass;
    parent.add(glass);
    addMicroTree(parent, 0.92, topY, -0.68, 'pine', 1.0);
    addMicroTree(parent, -0.95, topY, -0.65, 'round', 0.95);
    addMicroLamp(parent, 0.2, topY, 0.88);
    addMiniCitizen(parent, 0.0, topY, 0.65, 0.4, -0.7, PAL.plum, 2.0);
  } else if (id === 'game4') {
    // 04 85歲人生摩天輪 — Delicate Slender Ferris Wheel + Waterfront Stalls
    const legMat = mat(PAL.woodDark);
    [[-0.45, -0.14], [0.45, -0.14], [-0.45, 0.14], [0.45, 0.14]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.05, 1.75, 6), legMat);
      leg.position.set(lx * 0.72, topY + 0.82, lz - 0.15);
      leg.rotation.z = lx > 0 ? 0.22 : -0.22;
      parent.add(leg);
    });
    const wheel = new THREE.Group();
    wheel.position.set(0, topY + 1.58, -0.15);
    [-0.12, 0.12].forEach(zOff => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.035, 8, 28), mat(PAL.ochre));
      rim.position.z = zOff;
      wheel.add(rim);
    });
    const pods = [PAL.coral, PAL.ochre, PAL.teal, PAL.slateBlue, PAL.coralSoft, PAL.plum, PAL.sage, PAL.sakura];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.95, 4), mat(PAL.ivory));
      spoke.rotation.z = a;
      wheel.add(spoke);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.042, 6, 6), makeGlowMat(pods[i]));
      bulb.position.set(Math.cos(a) * 1.0, Math.sin(a) * 1.0, 0.14);
      wheel.add(bulb);
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.24), mat(pods[i]));
      pod.position.set(Math.cos(a) * 0.98, Math.sin(a) * 0.98, 0);
      wheel.add(pod);
      anim.gondolas.push(pod);
    }
    anim.wheel = wheel;
    parent.add(wheel);

    addMiniBuilding(parent, -0.95, topY, 0.55, 0.42, 0.36, 0.38, PAL.ivory, PAL.coral, winMat, 0.2, false);
    addMiniBuilding(parent, 0.95, topY, 0.52, 0.44, 0.34, 0.38, PAL.cream, PAL.teal, winMat, -0.2, false);
    addMicroTree(parent, -1.15, topY, -0.55, 'sakura', 0.95);
    addMicroTree(parent, 1.12, topY, -0.55, 'round', 0.95);
    addMiniCitizen(parent, 0, topY, 0.65, 0.5, 0.75, PAL.coral, 1.5);
  } else if (id === 'game5') {
    // 05 25號郵政站 — Heritage Post Office + Tilted Cute Red/Green Taiwan Mailboxes!
    addMiniBuilding(parent, -0.1, topY, -0.28, 1.05, 0.68, 0.68, PAL.ivory, PAL.plum, winMat, 0, false);
    addMiniBuilding(parent, 0.92, topY, 0.35, 0.48, 0.42, 0.44, PAL.cream, PAL.ochre, winMat, -0.3, true);
    // Cute tilted Red & Green mailboxes
    const rBox = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.52, 0.22), mat(0xd14b3e));
    rBox.position.set(-0.34, topY + 0.26, 0.68);
    rBox.rotation.z = 0.08;
    const gBox = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.52, 0.22), mat(0x3a8762));
    gBox.position.set(0.02, topY + 0.26, 0.68);
    gBox.rotation.z = 0.08;
    parent.add(rBox, gBox);
    addMicroTree(parent, -1.1, topY, 0.45, 'round', 1.0);
    addMicroTree(parent, 0.95, topY, -0.72, 'pine', 0.9);
    addMicroLamp(parent, -0.68, topY, 0.78);
    addMiniCitizen(parent, 0.35, topY, 0.72, 0.28, 0.8, PAL.teal, 0.6);
  } else if (id === 'accident') {
    // 06 團體意外・交通港灣 — Coastal Terminal + Mini Pier + Striped Safety Bollards
    addMiniBuilding(parent, -0.35, topY, -0.25, 0.95, 0.55, 0.62, PAL.ivory, PAL.coral, winMat, 0.1, true);
    addMiniBuilding(parent, 0.78, topY, -0.35, 0.52, 0.68, 0.48, PAL.cream, PAL.slateBlue, winMat, 0, true);
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.58), mat(PAL.wood));
    pier.position.set(0.15, topY + 0.04, 0.75);
    parent.add(pier);
    addMicroTree(parent, -1.12, topY, 0.35, 'round', 0.9);
    addMicroLamp(parent, 0.7, topY, 0.62);
    addMiniCitizen(parent, 0.1, topY + 0.08, 0.72, 0.35, 0.6, PAL.ochre, 2.5);
  } else if (id === 'lp') {
    // 07 貸款安全 LP — Neoclassical Bank Vault District (3 buildings + golden medallion)
    addMiniBuilding(parent, 0, topY, -0.15, 0.98, 0.68, 0.72, PAL.ivory, PAL.slateBlue, winMat, 0, false);
    addMiniBuilding(parent, -0.95, topY, 0.45, 0.46, 0.55, 0.44, PAL.cream, PAL.concrete, winMat, 0.2, true);
    addMiniBuilding(parent, 0.92, topY, 0.42, 0.46, 0.44, 0.42, PAL.ivory, PAL.ochre, winMat, -0.2, true);
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.07, 14), makeGlowMat(PAL.ochre));
    coin.rotation.x = Math.PI / 2;
    coin.position.set(0, topY + 1.28, -0.15);
    coin.userData = { baseY: topY + 1.28, phase: 0 };
    anim.coinOrbs.push(coin);
    parent.add(coin);
    addMicroTree(parent, 0.98, topY, -0.68, 'pine', 0.95);
    addMicroTree(parent, -0.98, topY, -0.68, 'round', 0.95);
  } else if (id === 'ls') {
    // 08 人壽儲蓄 LS — Cozy Savings Garden + Golden Orchard + 3 Cottages
    addMiniBuilding(parent, -0.45, topY, 0.25, 0.65, 0.52, 0.58, PAL.ivory, PAL.coralSoft, winMat, 0.25, false);
    addMiniBuilding(parent, 0.78, topY, 0.45, 0.48, 0.42, 0.46, PAL.cream, PAL.ochre, winMat, -0.2, false);
    addMiniBuilding(parent, -0.82, topY, -0.62, 0.44, 0.36, 0.42, PAL.ivory, PAL.teal, winMat, 0.1, false);
    addMicroTree(parent, 0.45, topY, -0.42, 'round', 1.75);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), makeGlowMat(0xf5c84c));
      orb.position.set(0.45 + Math.cos(a) * 0.45, topY + 0.75 + i * 0.08, -0.42 + Math.sin(a) * 0.45);
      orb.userData = { baseY: orb.position.y, phase: i * 2 };
      anim.coinOrbs.push(orb);
      parent.add(orb);
    }
    addMiniCitizen(parent, 0.1, topY, 0.55, 0.35, 0.7, PAL.coral, 1.1);
  } else if (id === 'group') {
    // 09 社員團體 A~F — Dense Cozy Taiwanese Family Neighborhood (6 houses + park square!)
    const coords = [
      [-0.78, -0.55, PAL.coral], [0.05, -0.68, PAL.teal], [0.85, -0.35, PAL.ochre],
      [-0.88, 0.45, PAL.slateBlue], [0.78, 0.55, PAL.coralSoft]
    ];
    coords.forEach(([hx, hz, rc], idx) => {
      addMiniBuilding(parent, hx, topY, hz, 0.48, 0.38 + (idx % 2) * 0.14, 0.44, idx % 2 === 0 ? PAL.ivory : PAL.cream, rc, winMat, idx * 0.3, idx === 3);
    });
    const park = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.03, 12), mat(PAL.sageLight));
    park.position.set(0, topY + 0.015, 0.18);
    parent.add(park);
    addMicroTree(parent, -0.22, topY, 0.25, 'sakura', 0.9);
    addMicroTree(parent, 0.24, topY, 0.15, 'round', 0.9);
    addMiniCitizen(parent, 0, topY, 0.2, 0.38, 0.85, PAL.coral, 0.2);
    addMiniCitizen(parent, 0, topY, 0.2, 0.48, -0.65, PAL.teal, 2.8);
  } else if (id === 'senior') {
    // 10 松年意外 85歲 — Japanese-Taiwanese Wooden Hot-Spring Retreat + Pines + Steaming Pool
    addMiniBuilding(parent, -0.35, topY, -0.28, 0.92, 0.52, 0.72, PAL.cream, PAL.pineDark, winMat, 0.15, false);
    addMiniBuilding(parent, -0.82, topY, 0.58, 0.48, 0.38, 0.44, PAL.wood, PAL.pineDark, winMat, -0.1, false);
    const pool = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.06, 14), mat(0x90d3de, { roughness: 0.2 }));
    pool.position.set(0.65, topY + 0.03, 0.35);
    parent.add(pool);
    addMicroTree(parent, 0.88, topY, -0.58, 'pine', 1.35);
    addMicroTree(parent, 0.25, topY, -0.98, 'pine', 1.1);
    addMicroTree(parent, -1.15, topY, -0.35, 'pine', 1.1);
    addMicroLamp(parent, 0.2, topY, 0.82);
    for (let i = 0; i < 3; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 7), mat(0xffffff, { transparent: true, opacity: 0.5 }));
      puff.position.set(0.65 + (i - 1) * 0.16, topY + 0.25, 0.35);
      puff.userData = { baseY: topY + 0.18, phase: i * 2.1 };
      anim.steamPuffs.push(puff);
      parent.add(puff);
    }
  } else if (id === 'cancer') {
    // 11 防癌互助 — Curved Wellness Pavilion + Cherry Blossom Garden
    const hall = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.62, 0.58, 12), mat(PAL.ivory));
    hall.position.set(-0.1, topY + 0.29, -0.1);
    hall.castShadow = true;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.58, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(PAL.sakura));
    dome.position.set(-0.1, topY + 0.58, -0.1);
    parent.add(hall, dome);
    addMiniBuilding(parent, 0.85, topY, 0.42, 0.46, 0.45, 0.44, PAL.ivory, PAL.sakura, winMat, -0.2, true);
    addMicroTree(parent, -0.95, topY, 0.48, 'sakura', 1.3);
    addMicroTree(parent, 0.88, topY, -0.55, 'sakura', 1.2);
    addMicroTree(parent, -0.62, topY, -0.92, 'sakura', 1.0);
    addMicroTree(parent, 0.12, topY, 0.92, 'sakura', 1.0);
  } else if (id === 'ci') {
    // 12 重大疾病 — Modernist Medical Tower Cluster + Amethyst Beacon
    addMiniBuilding(parent, -0.15, topY, -0.18, 0.64, 1.08, 0.62, PAL.ivory, PAL.plum, winMat, 0, true);
    addMiniBuilding(parent, 0.68, topY, 0.22, 0.54, 0.72, 0.52, PAL.cream, PAL.slateBlue, winMat, 0.1, true);
    addMiniBuilding(parent, -0.88, topY, 0.48, 0.46, 0.44, 0.44, PAL.ivory, PAL.plum, winMat, 0, true);
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), makeGlowMat(0xe58eb8));
    crystal.position.set(-0.15, topY + 1.48, -0.18);
    crystal.userData = { baseY: topY + 1.48, phase: 0.9 };
    anim.coinOrbs.push(crystal);
    parent.add(crystal);
    addMicroTree(parent, 0.78, topY, -0.78, 'round', 1.0);
  } else if (id === 'officer') {
    // 13 各級幹部 — Civic Assembly Hall + Formal Courtyard + Flags
    addMiniBuilding(parent, 0, topY, -0.22, 1.15, 0.62, 0.75, PAL.ivory, PAL.ochre, winMat, 0, true);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.44, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(PAL.ochre));
    dome.position.set(0, topY + 0.65, -0.22);
    parent.add(dome);
    addMiniBuilding(parent, -0.92, topY, 0.55, 0.44, 0.42, 0.42, PAL.cream, PAL.slateBlue, winMat, 0.2, false);
    addMiniBuilding(parent, 0.92, topY, 0.52, 0.44, 0.42, 0.42, PAL.cream, PAL.coral, winMat, -0.2, false);
    addMicroTree(parent, -1.02, topY, -0.62, 'pine', 1.05);
    addMicroTree(parent, 1.02, topY, -0.62, 'pine', 1.05);
    addMicroLamp(parent, -0.35, topY, 0.85);
    addMicroLamp(parent, 0.35, topY, 0.85);
    addMiniCitizen(parent, 0, topY, 0.62, 0.35, 0.6, PAL.slateBlue, 1.4);
  } else {
    // Scenic Living Tiles (Urban Forest / Cultural Oldtown / Sakura Pond / Waterfront Pier / HSR Station)
    if (id === 'scenic_hsr') {
      addMiniBuilding(parent, 0, topY, -0.15, 1.15, 0.48, 0.55, PAL.white, PAL.concrete, winMat, 0.2, true);
      addMicroTree(parent, -0.95, topY, 0.52, 'round', 0.95);
      addMicroTree(parent, 0.95, topY, 0.48, 'round', 0.95);
    } else if (id === 'scenic_forest') {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addMicroTree(parent, Math.cos(a) * 0.88, topY, Math.sin(a) * 0.88, i % 2 === 0 ? 'pine' : 'round', 0.9 + (i % 3) * 0.2);
      }
      addMiniBuilding(parent, 0, topY, 0, 0.48, 0.36, 0.44, PAL.wood, PAL.coral, winMat, 0.3, false);
    } else if (id === 'scenic_oldtown') {
      addMiniBuilding(parent, -0.58, topY, -0.22, 0.54, 0.64, 0.50, PAL.ivory, PAL.coral, winMat, 0.1, false);
      addMiniBuilding(parent, 0.45, topY, -0.35, 0.52, 0.48, 0.48, PAL.cream, PAL.ochre, winMat, -0.1, false);
      addMiniBuilding(parent, 0.25, topY, 0.58, 0.58, 0.42, 0.44, PAL.ivory, PAL.teal, winMat, 0.2, true);
      addMicroTree(parent, -0.78, topY, 0.62, 'round', 1.0);
    } else if (id === 'scenic_park') {
      const pond = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.04, 16), mat(0x7cc1cf, { roughness: 0.2 }));
      pond.position.y = topY + 0.02;
      parent.add(pond);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        addMicroTree(parent, Math.cos(a) * 1.02, topY, Math.sin(a) * 1.02, 'sakura', 0.95 + (i % 2) * 0.2);
      }
    } else {
      // Waterfront Wooden Pier + Pergola
      const deck = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.06, 0.72), mat(PAL.wood));
      deck.position.set(0, topY + 0.03, 0.1);
      parent.add(deck);
      addMiniBuilding(parent, -0.45, topY + 0.06, -0.35, 0.52, 0.36, 0.44, PAL.ivory, PAL.coralSoft, winMat, 0, false);
      addMicroTree(parent, 0.78, topY, -0.45, 'round', 0.95);
    }
  }
}

// ⛰️ PILLAR 1: Sweeping Background Mountain Range (陽明山系環抱感!) + 7 Satellite Mini-Islands!
function buildBackdropMountainsAndSatellites() {
  const mtnGroup = new THREE.Group();
  mtnGroup.userData.noShadow = true;

  // Gentle sweeping northern/western hills enclosing the bay
  const hills = [
    [-22, -16, 12, 6.2, PAL.sageLight],
    [-11, -18, 13, 7.6, PAL.sage],
    [1, -19, 14, 8.8, PAL.sageLight],
    [13, -17, 13, 7.2, PAL.sage],
    [24, -14, 11, 5.8, PAL.sageLight],
    [-27, -6, 10, 4.6, PAL.sage],
    [27, -4, 9.5, 4.2, PAL.sage]
  ];
  hills.forEach(([x, z, r, h, col]) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mat(col));
    cone.position.set(x, h / 2 - 0.6, z);
    cone.rotation.y = x * 0.2;
    cone.receiveShadow = true;
    mtnGroup.add(cone);

    // Scatter miniature trees & tiny pastel cottages on the mountain slopes!
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 1.4 + 0.2;
      const dist = r * (0.38 + (i % 3) * 0.16);
      const ty = Math.max(0.1, h * (1 - dist / r) - 0.55);
      addMicroTree(mtnGroup, x + Math.cos(a) * dist, ty, z + Math.sin(a) * dist, i % 3 === 0 ? 'round' : 'pine', 1.2 + (i % 2) * 0.4);
    }
    if (Math.abs(x) < 20) {
      const cHouse = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.35, 0.4), mat(PAL.ivory));
      cHouse.position.set(x + 1.2, 0.35, z + r * 0.72);
      const cRoof = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.28, 4), mat(x > 0 ? PAL.coral : PAL.ochre));
      cRoof.rotation.y = Math.PI / 4;
      cRoof.position.set(x + 1.2, 0.65, z + r * 0.72);
      mtnGroup.add(cHouse, cRoof);
    }
  });
  scene.add(mtnGroup);

  // 7 Charming Circular Satellite Islets in the Bay
  function makeIslet(x, z, r, topCol) {
    const g = new THREE.Group();
    const foam = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.12, r * 1.15, 0.05, 16), new THREE.MeshBasicMaterial({ color: 0xeaf6f7, transparent: true, opacity: 0.45 }));
    foam.position.y = -0.25;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.92, 0.55, 14), mat(PAL.sand));
    base.position.y = -0.05;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.94, r, 0.12, 14), mat(topCol));
    top.position.y = 0.24;
    g.add(foam, base, top);
    g.position.set(x, 0, z);
    scene.add(g);
    return g;
  }

  // Islet 1: Twin Wind-Turbine Green Islet (Front Center!)
  const iWind = makeIslet(1.4, 11.4, 2.05, PAL.sageLight);
  const iWindProc = new THREE.Group();
  iWind.add(iWindProc);
  [-0.55, 0.55].forEach((wx, idx) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 1.75, 6), mat(PAL.white));
    pole.position.set(wx, 1.15, idx * 0.2 - 0.1);
    const hub = new THREE.Group();
    hub.position.set(wx, 2.02, idx * 0.2 - 0.02);
    for (let b = 0; b < 3; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.78, 0.02), mat(PAL.white));
      const a = (b * Math.PI * 2) / 3;
      blade.rotation.z = a;
      blade.position.set(Math.sin(a) * 0.36, Math.cos(a) * 0.36, 0);
      hub.add(blade);
    }
    anim.windmills.push(hub);
    iWindProc.add(pole, hub);
  });
  isletRefs.wind = { host: iWind, proc: iWindProc };

  // Islet 2: Sandbar & Rocks (Front Left)
  const iSand = makeIslet(-7.4, 10.6, 1.75, PAL.sand);
  const iSandProc = new THREE.Group();
  iSand.add(iSandProc);
  [[-0.4, 0.2, 0.28], [0.5, -0.3, 0.22], [0.1, 0.5, 0.18]].forEach(([rx, rz, rr]) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 0), mat(PAL.stone));
    rock.position.set(rx, 0.35, rz);
    iSandProc.add(rock);
  });
  isletRefs.sand = { host: iSand, proc: iSandProc };

  // Islet 3: Tea Terrace Hill Islet (Mid Left)
  const iTea = makeIslet(-11.4, 5.2, 1.85, PAL.sage);
  const iTeaProc = new THREE.Group();
  iTea.add(iTeaProc);
  [0, 1, 2, 3].forEach(lvl => {
    const step = new THREE.Mesh(new THREE.CylinderGeometry(1.4 - lvl * 0.28, 1.5 - lvl * 0.28, 0.22, 12), mat(lvl % 2 === 0 ? PAL.sage : PAL.sageLight));
    step.position.y = 0.38 + lvl * 0.2;
    iTeaProc.add(step);
  });
  isletRefs.tea = { host: iTea, proc: iTeaProc };

  // Islet 4: Beach Umbrellas Islet (Front Right)
  const iBeach = makeIslet(6.2, 8.6, 1.35, PAL.sand);
  const iBeachProc = new THREE.Group();
  iBeach.add(iBeachProc);
  [[-0.35, 0.15, PAL.coral], [0.35, -0.1, PAL.ochre], [0.0, 0.45, PAL.teal]].forEach(([ux, uz, uc]) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 5), mat(PAL.woodDark));
    p.position.set(ux, 0.48, uz);
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.16, 6), mat(uc));
    top.position.set(ux, 0.72, uz);
    iBeachProc.add(p, top);
  });
  isletRefs.beach = { host: iBeach, proc: iBeachProc };

  // Islet 5: Coastal Striped Lighthouse Islet (Far Right!)
  const iLight = makeIslet(11.6, 5.6, 1.4, PAL.stone);
  const iLightProc = new THREE.Group();
  iLight.add(iLightProc);
  for (let i = 0; i < 4; i++) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.28 - i * 0.03, 0.32 - i * 0.03, 0.42, 10), mat(i % 2 === 0 ? PAL.ivory : PAL.coral));
    seg.position.y = 0.48 + i * 0.42;
    iLightProc.add(seg);
  }
  const lLantern = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.25, 8), makeGlowMat(0xffe88c));
  lLantern.position.y = 2.18;
  const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.28, 8), mat(PAL.coral));
  lCap.position.y = 2.44;
  iLightProc.add(lLantern, lCap);
  const beamG = new THREE.Group();
  beamG.position.y = 2.18;
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.8, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe88c, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }));
  beam.rotation.z = -Math.PI / 2;
  beam.position.x = 1.4;
  beamG.add(beam);
  anim.lighthouseBeam = beamG;
  iLight.add(beamG);
  isletRefs.lighthouse = { host: iLight, proc: iLightProc };

  // Islet 6: Quiet Pine Islet (Far Left)
  const iPine = makeIslet(-13.4, -0.8, 1.45, PAL.sageLight);
  addMicroTree(iPine, -0.35, 0.28, 0.2, 'pine', 1.3);
  addMicroTree(iPine, 0.42, 0.28, -0.25, 'round', 1.2);
  addMicroTree(iPine, 0.0, 0.28, 0.45, 'pine', 1.0);
}

// 🚄 PILLAR 3: Sweeping Cross-Island Elevated HSR Viaduct + Boats + Plane!
function buildElevatedViaductAndVehicles() {
  // Sweeping arched elevated viaduct spanning West -> Center -> East across the island!
  const pts = [
    new THREE.Vector3(-10.2, 1.35, -0.4),
    new THREE.Vector3(-4.8, 1.72, -1.6),
    new THREE.Vector3(0.4, 1.88, -1.7),
    new THREE.Vector3(5.6, 1.65, -0.8),
    new THREE.Vector3(10.2, 1.25, 0.8)
  ];
  const curve = new THREE.CatmullRomCurve3(pts);
  anim.hsrCurve = curve;

  // Slender bridge deck：44 段橋面＋橋墩各合併成 1 個網格（少 50 幾個 draw call，也沒有接縫）
  const deckPts = curve.getPoints(44);
  const deckGeos = [];
  const pierGeos = [];
  const tmpObj = new THREE.Object3D();
  for (let i = 0; i < deckPts.length - 1; i++) {
    const a = deckPts[i];
    const b = deckPts[i + 1];
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const len = a.distanceTo(b) + 0.04;
    tmpObj.position.copy(mid);
    tmpObj.lookAt(b);
    tmpObj.updateMatrix();
    const dg = new THREE.BoxGeometry(0.62, 0.14, len);
    dg.applyMatrix4(tmpObj.matrix);
    deckGeos.push(dg);

    // Subtle guard rails
    if (i % 5 === 2) {
      const pg = new THREE.CylinderGeometry(0.11, 0.14, mid.y + 0.4, 6);
      pg.translate(mid.x, (mid.y - 0.4) / 2, mid.z);
      pierGeos.push(pg);
    }
  }
  const deckMesh = new THREE.Mesh(mergeGeometries(deckGeos, false), mat(PAL.ivory));
  deckMesh.castShadow = true;
  scene.add(deckMesh);
  scene.add(new THREE.Mesh(mergeGeometries(pierGeos, false), mat(PAL.concrete)));

  // Sleek 3-car Miniature Taiwan HSR Bullet Train gliding back & forth on the viaduct!
  const train = new THREE.Group();
  [-0.52, 0, 0.52].forEach((oz, idx) => {
    const car = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.20, 0.46), mat(PAL.white));
    car.position.set(0, 0.17, oz);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.05, 0.44), mat(0xe3762b));
    stripe.position.set(0, 0.14, oz);
    train.add(car, stripe);
    if (idx === 2) {
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 8), mat(PAL.white));
      nose.rotation.x = Math.PI / 2;
      nose.position.set(0, 0.16, oz + 0.34);
      train.add(nose);
    }
  });
  scene.add(train);
  anim.hsrTrain = train;

  // 2 Tiny Buses / Cars gliding on the opposite lane!
  [PAL.coral, PAL.teal, PAL.ochre].forEach((col, i) => {
    const car = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.28), mat(col));
    scene.add(car);
    anim.roadCars.push({ mesh: car, t: (i * 0.34) % 1, speed: 0.065 + i * 0.01 });
  });

  // 6 Tiny Sailboats & Ferries sailing smoothly across the calm teal sea!
  const boatConfigs = [
    { r: 12.6, speed: 0.11, phase: 0.4, col: PAL.coral, sail: true },
    { r: 14.2, speed: -0.09, phase: 2.1, col: PAL.white, sail: true },
    { r: 10.2, speed: 0.14, phase: 3.8, col: PAL.ochre, sail: false },
    { r: 15.6, speed: -0.07, phase: 5.0, col: PAL.coral, sail: true },
    { r: 13.4, speed: 0.08, phase: 1.4, col: PAL.teal, sail: false }
  ];
  boatConfigs.forEach(cfg => {
    const b = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.56), mat(cfg.col));
    b.add(hull);
    if (cfg.sail) {
      const s = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.65, 3), mat(PAL.white));
      s.position.y = 0.4;
      b.add(s);
    } else {
      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.18, 0.3), mat(PAL.ivory));
      cab.position.y = 0.14;
      b.add(cab);
    }
    b.userData = cfg;
    scene.add(b);
    anim.boats.push(b);
  });

  // Cute Miniature Airplane banking softly high above
  const plane = new THREE.Group();
  const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.58, 7), mat(PAL.white));
  fuse.rotation.x = Math.PI / 2;
  const wing = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.03, 0.16), mat(PAL.slateBlue));
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.18, 0.14), mat(PAL.coral));
  tail.position.set(0, 0.09, -0.24);
  plane.add(fuse, wing, tail);
  scene.add(plane);
  anim.plane = plane;
}

function buildAtmosphere() {
  skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(TIME_PRESETS.day.skyTop) },
      midColor: { value: new THREE.Color(TIME_PRESETS.day.skyMid) },
      botColor: { value: new THREE.Color(TIME_PRESETS.day.skyBot) }
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 botColor;
      varying vec3 vWorldPos;
      void main() {
        float h = normalize(vWorldPos).y;
        vec3 col = h > 0.0
          ? mix(midColor, topColor, pow(clamp(h, 0.0, 1.0), 0.6))
          : mix(midColor, botColor, clamp(-h * 3.0, 0.0, 1.0));
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(98, 24, 18), skyMat));

  // Twinkling Stars
  const sGeo = new THREE.BufferGeometry();
  const sPos = [];
  for (let i = 0; i < 240; i++) {
    const th = Math.random() * Math.PI * 2;
    const ph = Math.random() * Math.PI * 0.42;
    sPos.push(74 * Math.sin(ph) * Math.cos(th), 74 * Math.cos(ph) + 4, 74 * Math.sin(ph) * Math.sin(th));
  }
  sGeo.setAttribute('position', new THREE.Float32BufferAttribute(sPos, 3));
  starField = new THREE.Points(sGeo, new THREE.PointsMaterial({ color: 0xfff8dc, size: 0.45, transparent: true, opacity: 0.0 }));
  scene.add(starField);

  // Nighttime Golden Fireflies
  const fGeo = new THREE.BufferGeometry();
  const fPos = [];
  for (let i = 0; i < 45; i++) {
    const a = Math.random() * Math.PI * 2;
    const rad = 1.5 + Math.random() * 8.5;
    fPos.push(Math.cos(a) * rad, 1.2 + Math.random() * 2.8, Math.sin(a) * rad);
  }
  fGeo.setAttribute('position', new THREE.Float32BufferAttribute(fPos, 3));
  fireflies = new THREE.Points(fGeo, new THREE.PointsMaterial({ color: 0xffe680, size: 0.22, transparent: true, opacity: 0.0 }));
  scene.add(fireflies);

  // 漸層淺灘＋拍岸浪花＋柔和波光的海面（先預算 128×128 岸線距離貼圖，片段著色只查 1 次貼圖，手機與軟體算圖都極省資源）
  const oceanGeo = new THREE.PlaneGeometry(180, 180, 40, 40);
  oceanGeo.rotateX(-Math.PI / 2);
  const shoreList = [];
  HEX_TILES.forEach((t) => {
    const p = hexToWorld(t.q, t.r);
    shoreList.push([p.x, p.z, HEX_R * 0.98]);
  });
  [[1.4, 11.4, 2.05], [-7.4, 10.6, 1.75], [-11.4, 5.2, 1.85], [6.2, 8.6, 1.35], [11.6, 5.6, 1.4], [-13.4, -0.8, 1.45]]
    .forEach(s => shoreList.push(s));
  const SD_SIZE = 128;
  const sdData = new Uint8Array(SD_SIZE * SD_SIZE * 4);
  for (let iy = 0; iy < SD_SIZE; iy++) {
    const wz = ((iy + 0.5) / SD_SIZE) * 44 - 22;
    for (let ix = 0; ix < SD_SIZE; ix++) {
      const wx = ((ix + 0.5) / SD_SIZE) * 44 - 22;
      let d = 99;
      for (let k = 0; k < shoreList.length; k++) {
        const s = shoreList[k];
        const dist = Math.hypot(wx - s[0], wz - s[1]) - s[2];
        if (dist < d) d = dist;
      }
      const v = Math.round(Math.max(0, Math.min(1, (d + 1.0) / 5.0)) * 255);
      const idx = (iy * SD_SIZE + ix) * 4;
      sdData[idx] = sdData[idx + 1] = sdData[idx + 2] = v;
      sdData[idx + 3] = 255;
    }
  }
  const shoreMap = new THREE.DataTexture(sdData, SD_SIZE, SD_SIZE, THREE.RGBAFormat);
  shoreMap.minFilter = THREE.LinearFilter;
  shoreMap.magFilter = THREE.LinearFilter;
  shoreMap.wrapS = THREE.ClampToEdgeWrapping;
  shoreMap.wrapT = THREE.ClampToEdgeWrapping;
  shoreMap.needsUpdate = true;

  oceanWaveUniforms = {
    uWaveTime: { value: 0 },
    uFoam: { value: 0.62 },
    uShoreMap: { value: shoreMap }
  };
  const oceanMat = new THREE.MeshStandardMaterial({
    color: TIME_PRESETS.day.ocean,
    roughness: 0.38,
    metalness: 0.1,
    flatShading: true
  });
  oceanMat.envMapIntensity = 0.5;
  envMats.push(oceanMat);
  oceanMat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, oceanWaveUniforms);
    shader.vertexShader = 'uniform float uWaveTime;\nvarying vec3 vWPos;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       transformed.y += sin(position.x * 0.25 + uWaveTime * 1.1) * 0.075 + cos(position.z * 0.25 + uWaveTime * 0.9) * 0.075
         + sin(position.x * 0.11 - position.z * 0.17 + uWaveTime * 0.6) * 0.05;`
    );
    shader.vertexShader = shader.vertexShader.replace(
      '#include <project_vertex>',
      `#include <project_vertex>
       vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
    );
    shader.fragmentShader = 'uniform float uWaveTime;\nuniform float uFoam;\nuniform sampler2D uShoreMap;\nvarying vec3 vWPos;\n' + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
       vec2 suv = clamp((vWPos.xz + 22.0) / 44.0, 0.0, 1.0);
       float shoreD = texture2D(uShoreMap, suv).r * 5.0 - 1.0;
       vec3 deepCol = diffuseColor.rgb;
       vec3 shallowCol = deepCol * vec3(0.9, 1.22, 1.12) + vec3(0.05, 0.11, 0.09);
       float shallowT = 1.0 - smoothstep(0.0, 2.6, shoreD);
       diffuseColor.rgb = mix(deepCol, shallowCol, shallowT * 0.85);
       float surge = sin(uWaveTime * 1.3 + shoreD * 2.6) * 0.5 + 0.5;
       float foamBand = smoothstep(0.62 + surge * 0.2, 0.05, shoreD) * smoothstep(-0.7, 0.0, shoreD);
       diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.97, 0.99, 0.98), foamBand * uFoam);
       float sparkle = pow(max(0.0, sin(vWPos.x * 2.9 + uWaveTime * 1.6) * sin(vWPos.z * 2.5 - uWaveTime * 1.2)), 10.0);
       diffuseColor.rgb += vec3(0.1, 0.12, 0.12) * sparkle * uFoam;`
    );
  };
  oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.position.y = -0.3;
  oceanMesh.receiveShadow = true;
  scene.add(oceanMesh);

  // Soft High Clouds over the Mountain Ridge (kept far & gentle so they never cover the island!)
  for (let i = 0; i < 6; i++) {
    const cl = new THREE.Group();
    const cm = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xf0f4f8, emissiveIntensity: 0.35, roughness: 0.95 });
    const p1 = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 10), cm);
    const p2 = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 10), cm);
    p2.position.set(0.85, -0.1, 0);
    const p3 = new THREE.Mesh(new THREE.SphereGeometry(0.65, 10, 10), cm);
    p3.position.set(-0.75, -0.12, 0.1);
    cl.add(p1, p2, p3);
    const a = -Math.PI * 0.85 + (i / 5) * Math.PI * 0.7;
    cl.position.set(Math.cos(a) * 20, 8.6 + (i % 2) * 1.1, Math.sin(a) * 18 - 4);
    cl.userData = { baseX: cl.position.x, speed: 0.25 + i * 0.05, phase: i * 1.4 };
    scene.add(cl);
    anim.clouds.push(cl);
  }
}

function buildCelebrationBalloons() {
  celebrationGroup = new THREE.Group();
  celebrationGroup.visible = false;

  const configs = [
    { r: 7.4, y: 5.4, speed: 0.22, phase: 0.3, col1: PAL.coral, col2: PAL.ochre },
    { r: 8.6, y: 6.2, speed: -0.18, phase: 3.1, col1: PAL.teal, col2: PAL.sakura }
  ];
  configs.forEach(cfg => {
    const g = new THREE.Group();
    const env = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 10), mat(cfg.col1, { roughness: 0.55 }));
    env.scale.set(1, 1.18, 1);
    env.position.y = 0.85;
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.09, 6, 14), mat(cfg.col2));
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.85;
    const basket = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.28), mat(PAL.woodDark));
    basket.position.y = -0.12;
    g.add(env, band, basket);
    g.userData = cfg;
    celebrationGroup.add(g);
    balloons.push(g);
  });
  scene.add(celebrationGroup);
}

function buildHexIsland() {
  HEX_TILES.forEach((tile) => {
    const pos = hexToWorld(tile.q, tile.r);
    const { group, topY, rimMesh, pillarMesh } = buildHexBase(tile);
    group.position.set(pos.x, 0, pos.z);
    group.userData = { tile };

    const proc = new THREE.Group();          // 程式拼出的舊版建築（GLB 精雕版載入成功時會隱藏）
    proc.userData.instHost = group;          // 樹與路燈仍用 InstancedMesh 掛在格子上，跟著格子一起浮起
    group.add(proc);
    populateDioramaTile(tile, proc, topY);

    let labelSprite = null;
    let unplayedHalo = null;
    let clearedStar = null;

    if (tile.kind !== 'scenic') {
      labelSprite = makeEditorialLabel(tile);
      labelSprite.position.y = topY + (tile.id === 'game4' ? 2.85 : tile.id === 'hub' ? 2.35 : 1.85);
      group.add(labelSprite);
    }

    // 導覽站：還沒逛過的站有呼吸光圈（基金代表色）
    if (tile.kind === 'fund') {
      unplayedHalo = new THREE.Mesh(
        new THREE.RingGeometry(HEX_R * 0.78, HEX_R * 0.94, 6),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(fundColorOf(tile.id)), side: THREE.DoubleSide, transparent: true, opacity: 0.5 })
      );
      unplayedHalo.rotation.x = -Math.PI / 2;
      unplayedHalo.rotation.z = Math.PI / 6;
      unplayedHalo.position.y = topY + 0.03;
      group.add(unplayedHalo);
    }

    // 挑戰區遊戲：過關後的金星獎盃
    if (tile.kind === 'game') {
      clearedStar = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.24, 0),
        makeGlowMat(0xffd24c)
      );
      clearedStar.position.set(0.85, topY + 1.45, 0.72);
      clearedStar.visible = false;
      clearedStar.userData = { baseY: topY + 1.45, phase: tile.q + tile.r };
      group.add(clearedStar);
    }

    const hit = new THREE.Mesh(
      new THREE.CylinderGeometry(HEX_R * 0.94, HEX_R * 0.94, 2.8, 6),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.y = topY + 1.2;
    group.add(hit);

    scene.add(group);
    tileEntries.push({
      tile,
      group,
      procGroup: proc,
      topY,
      baseY: 0,
      pulseY: 0,
      stars: 0,
      rimMesh,
      pillarMesh,
      labelSprite,
      unplayedHalo,
      clearedStar,
      worldPos: new THREE.Vector3(pos.x, topY, pos.z)
    });
  });

  synergyGroup = new THREE.Group();
  scene.add(synergyGroup);
  buildCelebrationBalloons();
}

function syncProgress(progress) {
  latestProgress = progress;
  if (!progress || !tileEntries.length) return;

  tileEntries.forEach(entry => {
    if (entry.tile.kind !== 'game') return;
    const info = progress.perBooth?.[entry.tile.id] || { stars: 0, hardCleared: false };
    entry.stars = info.stars || 0;

    redrawLabel(entry, { stars: entry.stars, hardCleared: Boolean(info.hardCleared) });
    if (entry.clearedStar) {
      entry.clearedStar.visible = entry.stars > 0;
      const scale = entry.stars === 3 ? 1.28 : entry.stars === 2 ? 1.05 : 0.85;
      entry.clearedStar.scale.setScalar(scale);
    }
  });

  if (celebrationGroup) {
    celebrationGroup.visible = Boolean(progress.isAllCleared);
  }
}

function triggerFireworks(boothId, isPerfect = false) {
  if (!scene) return;
  const entry = tileEntries.find(e => e.tile.id === boothId) || tileEntries[0];
  if (!entry) return;
  const origin = entry.worldPos.clone().add(new THREE.Vector3(0, 2.0, 0));
  const palette = isPerfect
    ? [0xffd24c, 0xff6b57, 0x45d39c, 0x62b6ff, 0xf799c5]
    : [0xffd24c, 0xdf5646, 0x2c8c6d];

  const count = isPerfect ? 46 : 28;
  for (let i = 0; i < count; i++) {
    const mesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(isPerfect ? 0.12 : 0.1, 0),
      new THREE.MeshBasicMaterial({ color: palette[i % palette.length], transparent: true, opacity: 1 })
    );
    mesh.position.copy(origin);
    const theta = Math.random() * Math.PI * 2;
    const speed = 1.6 + Math.random() * 2.8;
    const vy = 3.2 + Math.random() * 3.4;
    scene.add(mesh);
    fireworkParticles.push({
      mesh,
      vx: Math.cos(theta) * speed,
      vy,
      vz: Math.sin(theta) * speed,
      life: 1.3 + Math.random() * 0.5,
      age: 0
    });
  }
  entry.pulseY = 0.55;
}

function pulseBooth(boothId, isCorrect = true) {
  const entry = tileEntries.find(e => e.tile.id === boothId);
  if (!entry) return;
  entry.pulseY = isCorrect ? 0.42 : -0.14;
}

function setTimeOfDay(key) {
  const p = TIME_PRESETS[key];
  if (!p || !scene) return;
  currentTimeKey = key;
  currentNight = p.nightFactor;
  skyMat.uniforms.topColor.value.setHex(p.skyTop);
  skyMat.uniforms.midColor.value.setHex(p.skyMid);
  skyMat.uniforms.botColor.value.setHex(p.skyBot);
  scene.fog.color.setHex(p.fog);

  sunLight.color.setHex(p.sunColor);
  sunLight.intensity = p.sunIntensity;
  sunLight.position.set(...p.sunPos);

  hemiLight.color.setHex(p.hemiSky);
  hemiLight.groundColor.setHex(p.hemiGround);
  hemiLight.intensity = p.hemiIntensity;

  oceanMesh.material.color.setHex(p.ocean);
  if (oceanWaveUniforms && oceanWaveUniforms.uFoam) oceanWaveUniforms.uFoam.value = p.foam ?? 0.5;
  starField.material.opacity = p.nightFactor > 0.5 ? (p.nightFactor - 0.35) * 1.4 : 0;
  fireflies.material.opacity = p.nightFactor > 0.5 ? 0.85 : 0;

  glowingWindows.forEach(m => { m.emissiveIntensity = 0.06 + p.nightFactor * 1.75; });
  lanternMats.forEach(m => { m.emissiveIntensity = 0.30 + p.nightFactor * 1.85; });

  // 環境柔光：白天讓黏土與金屬更立體，夜景降低避免洗掉窗燈
  const envK = 1 - p.nightFactor * 0.68;
  envMats.forEach(m => {
    const base = (m.metalness > 0.2 || (m.emissive && m.emissive.getHex() > 0 && m.emissiveIntensity > 0)) ? ENV_SHINY : ENV_CLAY;
    m.envMapIntensity = (m === oceanMesh.material ? 0.5 : base) * envK;
  });
  // 燈籠與地標窗燈的柔光暈（只有天色轉暗才出現）
  glowSprites.forEach(s => { s.material.opacity = Math.min(0.85, Math.max(0, (p.nightFactor - 0.25) * 1.15)); s.visible = s.material.opacity > 0.02; });
}

function disposeObject(obj) {
  if (obj.geometry) obj.geometry.dispose();
  if (obj.material) obj.material.dispose();
}

function isFundTile(id) {
  return tileEntries.some(e => e.tile.id === id && e.tile.kind === 'fund');
}

function fundOnlyPairs(pairs) {
  return (pairs || []).filter(([a, b]) => isFundTile(a) && isFundTile(b));
}

// 全島協作線：導覽內容裡每站寫的「可以搭配」＋舊有的基金對基金連線（去重）
function allTourPairs() {
  const stops = (window.TOUR_CONTENT && window.TOUR_CONTENT.stops) || {};
  const seen = new Set();
  const out = [];
  const add = (a, b) => {
    const key = [a, b].sort().join('|');
    if (a === b || seen.has(key) || !isFundTile(a) || !isFundTile(b)) return;
    seen.add(key);
    out.push([a, b]);
  };
  Object.entries(stops).forEach(([from, s]) => (s.pairs || []).forEach(p => add(from, p.to)));
  fundOnlyPairs(SYNERGY_LINKS.all).forEach(([a, b]) => add(a, b));
  return out;
}

// 光弧來源優先序：目前這站的協作線 → 身分路線（依序相連）→ 舊版生命時期 → 全島協作線開關
function currentArcPairs() {
  if (tourLinkPairs) return tourLinkPairs;
  if (currentStageFilter !== 'all') {
    if (routeIds && routeIds.length > 1) return routeIds.slice(1).map((id, i) => [routeIds[i], id]);
    return fundOnlyPairs(SYNERGY_LINKS[currentStageFilter]);
  }
  return showAllArcs ? allTourPairs() : [];
}

function rebuildArcs() {
  if (synergyGroup) {
    while (synergyGroup.children.length > 0) {
      const child = synergyGroup.children[0];
      synergyGroup.remove(child);
      disposeObject(child);
    }
  }
  arcPulses = [];

  const pairs = currentArcPairs();
  pairs.forEach(([idA, idB], idx) => {
    const a = tileEntries.find(e => e.tile.id === idA);
    const b = tileEntries.find(e => e.tile.id === idB);
    if (!a || !b) return;

    const p0 = a.worldPos.clone().add(new THREE.Vector3(0, 1.0, 0));
    const p2 = b.worldPos.clone().add(new THREE.Vector3(0, 1.0, 0));
    const mid = p0.clone().add(p2).multiplyScalar(0.5);
    mid.y += 2.2 + (idx % 2) * 0.55;

    const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 24, 0.042, 6, false),
      new THREE.MeshBasicMaterial({ color: 0xf4bd4f, transparent: true, opacity: 0.72 })
    );
    synergyGroup.add(tube);

    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    synergyGroup.add(orb);
    arcPulses.push({ curve, mesh: orb, t: (idx * 0.21) % 1, speed: 0.34 });
  });
}

// 身分路線：ids 給了就用導覽路線的站；沒給就退回舊版 tile.stages
function setStageFilter(stageKey, ids) {
  currentStageFilter = stageKey || 'all';
  routeIds = Array.isArray(ids) && ids.length ? ids.slice() : null;
  tileEntries.forEach((entry) => {
    entry.inFilter = currentStageFilter !== 'all' && (routeIds
      ? routeIds.includes(entry.tile.id)
      : Boolean(entry.tile.stages && entry.tile.stages.includes(currentStageFilter)));
  });
  rebuildArcs();
}

// 導覽站名牌：站號、已逛 ✅、呼吸光圈
function syncTour(data) {
  if (data) latestTour = data;
  if (!latestTour) return;
  tourState = { order: latestTour.order || [], visited: latestTour.visited || [] };
  tileEntries.forEach(e => {
    if (e.tile.kind !== 'fund') return;
    e.visited = tourState.visited.includes(e.tile.id);
    redrawLabel(e, { num: stopNumOf(e.tile.id), visited: e.visited, active: e.tile.id === activeStopId });
    if (e.unplayedHalo) e.unplayedHalo.visible = !e.visited && e.tile.id !== activeStopId;
  });
}

// 目前打開的這一站：金框呼吸＋光柱＋抬高，名牌顯示「你在這裡」
function setActiveStop(id) {
  const prev = activeStopId;
  activeStopId = id || null;
  if (prev === activeStopId) return;
  mascotGoTo(activeStopId);
  tileEntries.forEach(e => {
    if (e.tile.kind !== 'fund') return;
    if (e.tile.id !== prev && e.tile.id !== activeStopId) return;
    const isActive = e.tile.id === activeStopId;
    redrawLabel(e, { active: isActive });
    // 目前這站的名牌放大一點，鏡頭拉遠時還看得清楚
    if (e.labelSprite) e.labelSprite.scale.set(2.75 * (isActive ? 1.4 : 1), 0.57 * (isActive ? 1.4 : 1), 1);
    if (e.unplayedHalo) e.unplayedHalo.visible = !e.visited && !isActive;
  });
}

function setTourLinks(pairs) {
  tourLinkPairs = Array.isArray(pairs) && pairs.length ? pairs.slice() : null;
  rebuildArcs();
}

// 抽屜蓋住的區域（px）→ 鏡頭畫面往沒被蓋住的方向偏移，讓目前這站露出來
function setViewInset(inset) {
  viewOffsetTarget.x = inset ? (inset.right || 0) / 2 : 0;
  viewOffsetTarget.y = inset ? (inset.bottom || 0) / 2 : 0;
}

function applyViewOffset() {
  if (!camera) return;
  if (Math.abs(viewOffsetCur.x) < 0.5 && Math.abs(viewOffsetCur.y) < 0.5) {
    if (camera.view && camera.view.enabled) camera.clearViewOffset();
    return;
  }
  const W = window.innerWidth;
  const H = window.innerHeight;
  camera.setViewOffset(W, H, viewOffsetCur.x, viewOffsetCur.y, W, H);
}

function toggleLabels() {
  labelsVisible = !labelsVisible;
  labelSprites.forEach(sp => { sp.visible = labelsVisible; });
  return labelsVisible;
}

function toggleAllArcs() {
  showAllArcs = !showAllArcs;
  rebuildArcs();
  return showAllArcs;
}

function togglePauseAnim() {
  animPaused = !animPaused;
  controls.autoRotate = !animPaused;
  return animPaused;
}

// distScale：鏡頭離這格的距離倍數（1＝原本遊戲用的近景；導覽用 1.5～2，才看得到周圍幾站）
function flyToEntry(entry, onArrive, distScale = 1) {
  const p = entry.worldPos;
  const dir = new THREE.Vector3(p.x, 0, p.z);
  if (dir.length() < 0.5) dir.set(0.35, 0, 1);
  dir.normalize();
  // 北排地標（幹部、重大疾病、防癌、摩天輪等）鏡頭維持在南側正面，不退進後方山坡裡
  if (dir.z < 0.55) { dir.z = 0.55; dir.normalize(); }
  const k = Math.max(0.6, Math.min(3, distScale || 1));
  flyTarget = {
    camEnd: new THREE.Vector3(p.x + dir.x * 7.8 * k, p.y + 8.2 * k, p.z + (dir.z * 7.8 + 4.5) * k),
    lookEnd: new THREE.Vector3(p.x, p.y + 0.6, p.z),
    progress: 0,
    onArrive
  };
}

function focusById(id, onArrive, opts) {
  const entry = tileEntries.find(e => e.tile.id === id);
  if (!entry || !controls) {
    if (onArrive) onArrive();
    return;
  }
  controls.autoRotate = false;
  flyToEntry(entry, onArrive, opts && opts.distance);
}

function resetCamera() {
  if (!camera || !controls) return;
  flyTarget = null;
  const isMobile = window.innerWidth < 768;
  // Low FOV (29°) Telephoto Miniature Diorama Framing!
  camera.position.set(isMobile ? 0 : -2.5, isMobile ? 28.5 : 21.5, isMobile ? 41.0 : 30.5);
  controls.target.set(0, 0.3, 0.5);
  controls.autoRotate = !animPaused;
}

function zoomCamera(factor) {
  if (!camera || !controls) return;
  const offset = camera.position.clone().sub(controls.target);
  offset.setLength(Math.min(58, Math.max(12, offset.length() * factor)));
  camera.position.copy(controls.target).add(offset);
  controls.update();
}

function isCanvasOccluded() {
  const fullIds = ['laifu-gate', 'modal-intro-video', 'modal-handbook', 'modal-passport', 'modal-route-card', 'modal-result'];
  for (let i = 0; i < fullIds.length; i++) {
    const el = document.getElementById(fullIds[i]);
    if (el && !el.classList.contains('hidden')) return true;
  }
  const dr = document.getElementById('side-drawer');
  if (dr && !dr.classList.contains('hidden') && window.innerWidth <= 820 && (!dr.classList.contains('tour-sheet') || dr.classList.contains('tour-sheet-full'))) {
    return true;
  }
  return false;
}

function animate(nowMs) {
  requestAnimationFrame(animate);
  if (!isRunning || document.hidden) return;
  const dt = lastFrameMs ? Math.min(0.05, (nowMs - lastFrameMs) * 0.001) : 0.016;
  lastFrameMs = nowMs;
  if (isCanvasOccluded()) return;
  if (!animPaused) simTime += dt;
  const t = simTime;

  // GPU Shader Ocean Wave Uniform (Zero CPU overhead!)
  if (oceanWaveUniforms && !animPaused) {
    oceanWaveUniforms.uWaveTime.value = t;
  }

  // Celebration Hot-Air Balloons (unlocked when all 5 booths cleared!)
  if (celebrationGroup && celebrationGroup.visible) {
    balloons.forEach(b => {
      const cfg = b.userData;
      const a = t * cfg.speed + cfg.phase;
      b.position.set(Math.cos(a) * cfg.r, cfg.y + Math.sin(t * 1.4 + cfg.phase) * 0.35, Math.sin(a) * cfg.r);
      b.rotation.y = -a;
    });
  }

  // 3D Fireworks Particles
  for (let i = fireworkParticles.length - 1; i >= 0; i--) {
    const fp = fireworkParticles[i];
    fp.age += dt;
    if (fp.age >= fp.life) {
      scene.remove(fp.mesh);
      fp.mesh.geometry.dispose();
      fp.mesh.material.dispose();
      fireworkParticles.splice(i, 1);
      continue;
    }
    fp.vy -= 5.8 * dt;
    fp.mesh.position.x += fp.vx * dt;
    fp.mesh.position.y += fp.vy * dt;
    fp.mesh.position.z += fp.vz * dt;
    fp.mesh.rotation.x += 4 * dt;
    fp.mesh.rotation.y += 5 * dt;
    fp.mesh.material.opacity = Math.max(0, 1 - fp.age / fp.life);
  }

  // Landmarks
  if (anim.wheel) {
    anim.wheel.rotation.z = t * 0.4;
    anim.gondolas.forEach(p => { p.rotation.z = -anim.wheel.rotation.z; });
  }
  if (anim.stamp) anim.stamp.position.y = anim.stamp.userData.baseY + Math.abs(Math.sin(t * 2.6)) * 0.22;
  if (anim.cross) anim.cross.rotation.y = t * 1.05;
  if (anim.glass) anim.glass.rotation.y = Math.sin(t * 1.4) * 0.75;
  anim.windmills.forEach((w, i) => { w.rotation.z = -t * (1.2 + i * 0.2); });
  if (anim.lighthouseBeam) anim.lighthouseBeam.rotation.y = t * 0.95;

  // Taiwan HSR bullet train gliding smoothly across the sweeping elevated viaduct!
  if (anim.hsrTrain && anim.hsrCurve) {
    const u = 0.07 + (Math.sin(t * 0.35) + 1) * 0.43;
    const p = anim.hsrCurve.getPointAt(u);
    const tan = anim.hsrCurve.getTangentAt(u);
    const side = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
    anim.hsrTrain.position.copy(p).addScaledVector(side, -0.12);
    anim.hsrTrain.position.y += anim.hsrOffsetY || 0;
    anim.hsrTrain.lookAt(anim.hsrTrain.position.clone().add(tan));
  }
  // Tiny colorful vehicles on opposite lane of viaduct
  anim.roadCars.forEach(rc => {
    if (!anim.hsrCurve) return;
    if (!animPaused) rc.t = (rc.t + dt * rc.speed) % 1;
    const u = 0.96 - rc.t * 0.92;
    const p = anim.hsrCurve.getPointAt(u);
    const tan = anim.hsrCurve.getTangentAt(u);
    const side = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
    rc.mesh.position.copy(p).addScaledVector(side, 0.19);
    rc.mesh.position.y = p.y + (rc.offsetY ?? 0.14);
    rc.mesh.lookAt(rc.mesh.position.clone().sub(tan));
  });

  // Sailboats & ferries gliding around the bay
  anim.boats.forEach(b => {
    const cfg = b.userData;
    const a = t * cfg.speed + cfg.phase;
    b.position.set(Math.cos(a) * cfg.r, -0.22 + Math.sin(t * 2 + cfg.phase) * 0.04, Math.sin(a) * cfg.r);
    b.rotation.y = -a + (cfg.speed > 0 ? 0 : Math.PI);
  });

  // Airplane banking high
  if (anim.plane) {
    const pa = t * 0.28;
    anim.plane.position.set(Math.cos(pa) * 11.5, 6.2 + Math.sin(t) * 0.25, Math.sin(pa) * 10.5);
    anim.plane.rotation.y = -pa;
    anim.plane.rotation.z = 0.2;
  }

  // 30+ Tiny Animated Strolling Citizens & Mascot!
  anim.citizens.forEach(c => {
    const d = c.userData;
    const a = t * d.speed + d.phase;
    c.position.set(d.cx + Math.cos(a) * d.radius, d.y + Math.abs(Math.sin(t * 6.5 + d.phase)) * 0.035, d.cz + Math.sin(a) * d.radius);
    c.rotation.y = -a;
  });

  // Floating coins, steam puffs, clouds, fireflies
  anim.coinOrbs.forEach(o => {
    o.position.y = o.userData.baseY + Math.sin(t * 2.2 + o.userData.phase) * 0.12;
    o.rotation.y = t * 1.6;
  });
  anim.steamPuffs.forEach(p => {
    const cyc = (t * 0.4 + p.userData.phase) % 1;
    p.position.y = p.userData.baseY + cyc * 0.85;
    p.scale.setScalar(0.55 + cyc * 0.85);
    p.material.opacity = (1 - cyc) * 0.5;
  });
  anim.clouds.forEach(c => {
    c.position.x = c.userData.baseX + Math.sin(t * 0.12 + c.userData.phase) * 2.4;
  });
  if (fireflies && fireflies.material.opacity > 0.01) {
    fireflies.rotation.y = t * 0.05;
  }

  // Synergy arc pulses
  arcPulses.forEach(ap => {
    if (!animPaused) ap.t = (ap.t + dt * ap.speed) % 1;
    ap.curve.getPoint(ap.t, ap.mesh.position);
  });

  // 每格：目前這站（金框呼吸＋光柱＋抬高）、滑鼠移過、身分路線、已逛過；未逛站的呼吸光圈；遊戲過關金星
  tileEntries.forEach(e => {
    const isActive = activeStopId !== null && e.tile.id === activeStopId;
    const hoverLift = (e === hoveredEntry) ? 0.22 : 0.0;
    const filterLift = e.inFilter ? 0.18 : 0.0;
    const activeLift = isActive ? 0.32 : 0.0;
    if (e.pulseY) {
      e.pulseY *= 0.88;
      if (Math.abs(e.pulseY) < 0.005) e.pulseY = 0;
    }
    const desired = e.baseY + Math.max(filterLift, hoverLift, activeLift) + (e.pulseY || 0);
    e.group.position.y += (desired - e.group.position.y) * 0.16;

    if (e.unplayedHalo && e.unplayedHalo.visible) {
      const pulse = 0.28 + (Math.sin(t * 2.8 + e.tile.q) * 0.5 + 0.5) * 0.42;
      e.unplayedHalo.material.opacity = pulse;
    }
    if (e.clearedStar && e.clearedStar.visible) {
      e.clearedStar.position.y = e.clearedStar.userData.baseY + Math.sin(t * 2.4 + e.clearedStar.userData.phase) * 0.14;
      e.clearedStar.rotation.y = t * 1.8;
    }

    let rim = 0;
    if (isActive) rim = 0.7 + (Math.sin(t * 3.2) * 0.5 + 0.5) * 0.3;
    else if (e === hoveredEntry) rim = 0.95;
    else if (e.inFilter) rim = 0.85;
    else if (currentStageFilter === 'all' && e.visited) rim = 0.36;
    e.rimMesh.material.opacity = rim;
    e.pillarMesh.material.opacity = isActive ? 0.22 : (e.inFilter && e.tile.kind !== 'scenic') ? 0.16 : 0.0;
  });

  // 導覽抽屜打開／關閉時，鏡頭畫面平滑偏移
  updateMascot(dt, t);
  updatePetals(t);
  const dxo = viewOffsetTarget.x - viewOffsetCur.x;
  const dyo = viewOffsetTarget.y - viewOffsetCur.y;
  if (Math.abs(dxo) > 0.3 || Math.abs(dyo) > 0.3) {
    viewOffsetCur.x += dxo * 0.18;
    viewOffsetCur.y += dyo * 0.18;
    if (Math.abs(viewOffsetTarget.x - viewOffsetCur.x) <= 0.3) viewOffsetCur.x = viewOffsetTarget.x;
    if (Math.abs(viewOffsetTarget.y - viewOffsetCur.y) <= 0.3) viewOffsetCur.y = viewOffsetTarget.y;
    applyViewOffset();
  }

  if (flyTarget) {
    flyTarget.progress += 0.055;
    camera.position.lerp(flyTarget.camEnd, 0.12);
    controls.target.lerp(flyTarget.lookEnd, 0.14);
    if (flyTarget.progress >= 1) {
      const cb = flyTarget.onArrive;
      flyTarget = null;
      cb && cb();
    }
  } else {
    controls.update();
  }

  renderer.render(scene, camera);
}

/* ==========================================================================
   Blender 精雕地標（GLB）載入、夜景柔光暈、防癌站櫻花瓣、3D 小管家陪逛
   ========================================================================== */
let glowTexture = null;
function getGlowTexture() {
  if (glowTexture) return glowTexture;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,236,170,1)');
  g.addColorStop(0.35, 'rgba(255,214,120,0.55)');
  g.addColorStop(1, 'rgba(255,200,100,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  glowTexture = new THREE.CanvasTexture(c);
  glowTexture.colorSpace = THREE.SRGBColorSpace;
  return glowTexture;
}

function addGlowSprite(parent, pos, size) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({
    map: getGlowTexture(), color: 0xffd27a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0
  }));
  sp.position.copy(pos);
  sp.scale.set(size, size, 1);
  sp.renderOrder = 8;
  sp.visible = false;
  parent.add(sp);
  glowSprites.push(sp);
}

// 防癌站：緩緩飄落的櫻花瓣（24 片 InstancedMesh）
function buildPetals() {
  const entry = tileEntries.find(e => e.tile.id === 'cancer');
  if (!entry) return;
  const geo = new THREE.CircleGeometry(0.05, 5);
  geo.scale(1, 0.7, 1);
  const m = new THREE.MeshBasicMaterial({ color: PAL.sakuraLight, side: THREE.DoubleSide, transparent: true, opacity: 0.92 });
  const im = new THREE.InstancedMesh(geo, m, 24);
  const data = [];
  for (let i = 0; i < 24; i++) {
    data.push({
      x: -1.25 + ((i * 0.6180339) % 1) * 2.2,
      z: -0.95 + ((i * 0.7548776) % 1) * 1.9,
      period: 8 + (i % 5) * 1.7,
      phase: (i * 1.37) % 8,
      sway: 0.12 + (i % 3) * 0.06,
      spin: 1.2 + (i % 4) * 0.5
    });
  }
  entry.group.add(im);
  petals = { im, data, topY: entry.topY, m4: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), v: new THREE.Vector3(), s: new THREE.Vector3(1, 1, 1) };
}

function updatePetals(t) {
  if (!petals) return;
  const { im, data, topY, m4, q, e, v, s } = petals;
  data.forEach((d, i) => {
    const u = ((t + d.phase) % d.period) / d.period;
    v.set(d.x + Math.sin(t * 0.7 + i) * d.sway + u * 0.35, topY + 2.0 - u * 1.9, d.z + Math.cos(t * 0.6 + i * 1.7) * d.sway);
    e.set(t * d.spin + i, t * d.spin * 0.7, i);
    q.setFromEuler(e);
    const fade = Math.min(1, u * 8, (1 - u) * 8);
    s.setScalar(Math.max(0.01, fade));
    m4.compose(v, q, s);
    im.setMatrixAt(i, m4);
  });
  im.instanceMatrix.needsUpdate = true;
}

// ---------- 3D 小管家 ----------
const mascotState = { entry: null, from: new THREE.Vector3(), to: new THREE.Vector3(), t: 1, dur: 1, arc: 0, moving: false, waveUntil: 0, yaw: 0, pendingId: null, offset: new THREE.Vector3() };

function mascotEntryFor(id) {
  return tileEntries.find(e => e.tile.id === id && (e.tile.kind === 'fund' || e.tile.kind === 'hub')) || tileEntries.find(e => e.tile.id === 'hub');
}

function mascotGoal(entry) {
  const o = entry.tile.id === 'hub' ? { x: 0.4, z: 1.05 } : { x: 0.1, z: 1.05 };
  return new THREE.Vector3(entry.worldPos.x + o.x, entry.topY + entry.group.position.y, entry.worldPos.z + o.z);
}

function mascotGoTo(id) {
  const m = glbState.mascot;
  if (!m) { mascotState.pendingId = id || 'hub'; return; }
  const entry = mascotEntryFor(id || 'hub');
  if (!entry || entry === mascotState.entry) return;
  mascotState.from.copy(m.position);
  mascotState.entry = entry;
  mascotState.to.copy(mascotGoal(entry));
  const dist = Math.hypot(mascotState.to.x - m.position.x, mascotState.to.z - m.position.z);
  mascotState.dur = Math.max(0.7, dist / 2.7);
  mascotState.arc = Math.min(1.1, 0.25 + dist * 0.09);
  mascotState.t = 0;
  mascotState.moving = true;
  mascotState.waveUntil = 0;
}

function angleLerp(a, b, k) {
  let d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
  return a + d * k;
}

function updateMascot(dt, t) {
  const m = glbState.mascot;
  if (!m) return;
  const S = mascotState;
  const arm = glbState.mascotArm;
  if (S.moving && S.entry) {
    S.to.copy(mascotGoal(S.entry));
    S.t += dt / S.dur;
    const u = Math.min(1, S.t);
    const k = u * u * (3 - 2 * u);
    m.position.x = S.from.x + (S.to.x - S.from.x) * k;
    m.position.z = S.from.z + (S.to.z - S.from.z) * k;
    const hop = Math.abs(Math.sin(t * 10)) * 0.06 * Math.sin(Math.PI * u);
    m.position.y = S.from.y + (S.to.y - S.from.y) * k + Math.sin(Math.PI * u) * S.arc + hop;
    const dx = S.to.x - S.from.x, dz = S.to.z - S.from.z;
    if (Math.hypot(dx, dz) > 0.05) S.yaw = angleLerp(S.yaw, Math.atan2(dx, dz), 0.2);
    if (u >= 1) { S.moving = false; S.waveUntil = t + 2.6; }
  } else if (S.entry) {
    const gy = S.entry.topY + S.entry.group.position.y;
    m.position.y += (gy - m.position.y) * 0.2;
    const tx = camera ? camera.position.x - m.position.x : 0;
    const tz = camera ? camera.position.z - m.position.z : 1;
    S.yaw = angleLerp(S.yaw, Math.atan2(tx, tz), 0.06);
    m.position.y += Math.sin(t * 3.2) * 0.003;
  }
  m.rotation.y = S.yaw;
  if (arm) {
    const waving = !S.moving && t < S.waveUntil;
    const target = waving ? -2.45 + Math.sin(t * 9) * 0.38 : (S.moving ? -0.55 + Math.sin(t * 10) * 0.35 : -0.12);
    arm.rotation.z += (target - arm.rotation.z) * 0.25;
  }
}

function tintClone(proto, fromName, hex) {
  const cl = proto.clone(true);
  if (!hex) return cl;
  cl.traverse((o) => {
    if (o.isMesh && o.material && (o.material.name || '').indexOf(fromName) === 0) {
      const m = o.material.clone();
      m.color.setHex(hex);
      envMats.push(m);
      o.material = m;
    }
  });
  return cl;
}

function onGlbLoaded(gltf) {
  const root = gltf.scene;
  const seen = new Set();
  const NO_CAST = /^(Mat_Window|Mat_Lantern|Mat_WaterPool|Mat_Gold|Mat_Blush|Mat_HsrOrange|Mat_HsrNavy)/;
  root.traverse((o) => {
    if (!o.isMesh) return;
    const ms = Array.isArray(o.material) ? o.material : [o.material];
    const mName = (ms[0] && ms[0].name) || '';
    const isFarOrSmall = /^(islet_|anim_boat_|anim_road_car|anim_plane|prop_windmill)/.test(o.name || '');
    o.castShadow = !isFarOrSmall && !NO_CAST.test(mName);
    o.receiveShadow = !isFarOrSmall;
    ms.forEach((m) => {
      if (seen.has(m)) return;
      seen.add(m);
      m.flatShading = false;
      if (envTexture) m.envMap = envTexture;
      m.envMapIntensity = (m.metalness || 0) > 0.2 ? ENV_SHINY : ENV_CLAY;
      const nm = m.name || '';
      if (nm.indexOf('Mat_Window') === 0) { glowingWindows.push(m); m.envMapIntensity = ENV_SHINY; }
      if (nm.indexOf('Mat_Lantern') === 0) lanternMats.push(m);
      envMats.push(m);
    });
  });

  // 1) 全島 19 格地標：換上 Blender 精雕版，舊的程式版隱藏
  const glbOrbs = [];
  tileEntries.forEach((entry) => {
    const id = entry.tile.id;
    const node = root.getObjectByName('tile_' + id);
    if (!node) return;
    entry.group.add(node);
    node.position.set(0, entry.topY, 0);
    if (entry.procGroup) entry.procGroup.visible = false;
    entry.glbNode = node;
    node.traverse((o) => {
      if (o.name && o.name.indexOf('glow_') === 0 && o.name !== 'glow_hub_1' && o.name !== 'glow_hub_2') {
        addGlowSprite(node, o.position, o.name === 'glow_hub_0' ? 0.8 : 0.48);
      }
    });
    if (id === 'game1') {
      const st = node.getObjectByName('anim_stamp');
      if (st) { st.userData = { baseY: st.position.y }; anim.stamp = st; }
    } else if (id === 'game2') {
      const cr = node.getObjectByName('anim_cross');
      if (cr) anim.cross = cr;
    } else if (id === 'game3') {
      const gl = node.getObjectByName('anim_glass');
      if (gl) anim.glass = gl;
    } else if (id === 'game4') {
      const wheel = node.getObjectByName('anim_wheel');
      const gons = [];
      for (let i = 0; i < 8; i++) { const g = node.getObjectByName('anim_gondola_' + i); if (g) gons.push(g); }
      if (wheel && gons.length === 8) { anim.wheel = wheel; anim.gondolas = gons; }
    } else if (id === 'senior') {
      anim.steamPuffs.forEach((p, idx) => {
        entry.group.add(p);
        p.position.x = 0.58 + (idx - 1) * 0.14;
        p.position.z = 0.45;
      });
    } else if (id === 'lp') {
      const o = node.getObjectByName('anim_orb_lp');
      if (o) { o.userData = { baseY: o.position.y, phase: 0 }; glbOrbs.push(o); }
    } else if (id === 'ls') {
      for (let i = 0; i < 3; i++) {
        const o = node.getObjectByName('anim_orb_ls_' + i);
        if (o) { o.userData = { baseY: o.position.y, phase: i * 2 }; glbOrbs.push(o); }
      }
    } else if (id === 'ci') {
      const o = node.getObjectByName('anim_orb_ci');
      if (o) { o.userData = { baseY: o.position.y, phase: 0.9 }; glbOrbs.push(o); }
    }
  });
  if (glbOrbs.length) anim.coinOrbs = glbOrbs;

  // 2) 衛星離島精雕（燈塔、風車、茶園、陽傘海灘、沙洲礁岩）
  [['lighthouse', 'islet_lighthouse'], ['tea', 'islet_tea'], ['beach', 'islet_beach'], ['sand', 'islet_sand']].forEach(([key, name]) => {
    const ref = isletRefs[key];
    const node = root.getObjectByName(name);
    if (!ref || !node) return;
    ref.proc.visible = false;
    node.position.y = 0.30;
    ref.host.add(node);
    node.traverse((o) => {
      if (o.name && o.name.indexOf('glow_') === 0) addGlowSprite(node, o.position, 0.85);
    });
    if (key === 'lighthouse' && anim.lighthouseBeam) anim.lighthouseBeam.position.y = 2.17;
  });
  const wmPole = root.getObjectByName('prop_windmill_pole');
  const wmBlades = root.getObjectByName('anim_windmill_blades');
  if (isletRefs.wind && wmPole && wmBlades) {
    isletRefs.wind.proc.visible = false;
    anim.windmills = [];
    [-0.55, 0.55].forEach((wx, idx) => {
      const pole = wmPole.clone(true);
      pole.position.set(wx, 0.30, idx * 0.2 - 0.1);
      const blades = wmBlades.clone(true);
      blades.position.set(wx, 2.14, idx * 0.2 - 0.04);
      isletRefs.wind.host.add(pole, blades);
      anim.windmills.push(blades);
    });
  }

  // 3) 動態載具：雙車頭高鐵 700T、迷你巴士、帆船與渡輪、小飛機、全通關熱氣球
  const train = root.getObjectByName('anim_hsr_train');
  if (train) {
    if (anim.hsrTrain) scene.remove(anim.hsrTrain);
    scene.add(train);
    anim.hsrTrain = train;
    anim.hsrOffsetY = 0.07;
  }
  const carProto = root.getObjectByName('anim_road_car');
  if (carProto && anim.roadCars.length) {
    const carCols = [null, PAL.teal, PAL.ochre];
    anim.roadCars.forEach((rc, i) => {
      scene.remove(rc.mesh);
      const c = tintClone(carProto, 'Mat_Coral', carCols[i % carCols.length]);
      scene.add(c);
      rc.mesh = c;
      rc.offsetY = 0.07;
    });
  }
  const sailProto = root.getObjectByName('anim_boat_sail');
  const ferryProto = root.getObjectByName('anim_boat_ferry');
  if (sailProto && ferryProto && anim.boats.length) {
    anim.boats.forEach((b) => {
      while (b.children.length) b.remove(b.children[0]);
      const cfg = b.userData || {};
      const m = cfg.sail
        ? tintClone(sailProto, 'Mat_Coral', cfg.col === PAL.coral ? null : cfg.col)
        : tintClone(ferryProto, 'Mat_Teal', cfg.col === PAL.teal ? null : cfg.col);
      b.add(m);
    });
  }
  const planeProto = root.getObjectByName('anim_plane');
  if (planeProto) {
    if (anim.plane) scene.remove(anim.plane);
    scene.add(planeProto);
    anim.plane = planeProto;
  }
  const balProto = root.getObjectByName('anim_balloon');
  if (balProto && balloons.length) {
    balloons.forEach((g, idx) => {
      while (g.children.length) g.remove(g.children[0]);
      g.add(tintClone(balProto, 'Mat_Coral', idx === 1 ? PAL.teal : null));
    });
  }

  // 4) 樹與路燈改用精雕版
  ['prop_tree_round', 'prop_tree_pine', 'prop_tree_sakura', 'prop_lamp'].forEach((n) => {
    const node = root.getObjectByName(n);
    if (node) glbState.props[n] = node;
  });
  swapInstancesToGlb();

  // 5) 3D 小管家
  const mascot = root.getObjectByName('anim_mascot');
  if (mascot) {
    scene.add(mascot);
    glbState.mascot = mascot;
    glbState.mascotArm = mascot.getObjectByName('anim_mascot_arm');
    const hubEntry = tileEntries.find(e => e.tile.id === 'hub');
    const startId = mascotState.pendingId || activeStopId || 'hub';
    const entry = mascotEntryFor(startId) || hubEntry;
    mascotState.entry = entry;
    const g = mascotGoal(entry);
    mascot.position.copy(g);
    mascotState.yaw = 0;
    mascotState.waveUntil = 0;
  }

  glbState.loaded = true;
  setTimeOfDay(currentTimeKey);
}

function ensureEnvTexture(RoomEnvironment) {
  if (envTexture || !renderer || !RoomEnvironment) return;
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
  } catch (err) {
    console.warn('環境柔光建立失敗，沿用原本光線：', err);
  }
}

function whenIntroClosed(fn) {
  const modal = document.getElementById('modal-intro-video');
  if (!modal || modal.classList.contains('hidden')) { fn(); return; }
  const obs = new MutationObserver(() => {
    if (modal.classList.contains('hidden')) {
      obs.disconnect();
      fn();
    }
  });
  obs.observe(modal, { attributes: true, attributeFilter: ['class'] });
}

function loadGlbModel() {
  const am = window.ASSETS_MANIFEST;
  const ready = (am && am.detected && am.detected.model3d)
    ? Promise.resolve(true)
    : (am && am.scanAll ? am.scanAll().then(d => Boolean(d && d.model3d)).catch(() => false) : Promise.resolve(false));
  ready.then((ok) => {
    if (!ok) return;
    const url = (am && am.model3d) || GLB_URL_DEFAULT;
    // 等開場短片關掉後再動態載入 GLTFLoader／DRACOLoader／RoomEnvironment 並解碼，不搶片頭播放資源
    setTimeout(() => whenIntroClosed(() => {
      Promise.all([
        import('three/addons/loaders/GLTFLoader.js'),
        import('three/addons/loaders/DRACOLoader.js'),
        import('three/addons/environments/RoomEnvironment.js')
      ]).then(([{ GLTFLoader }, { DRACOLoader }, { RoomEnvironment }]) => {
        ensureEnvTexture(RoomEnvironment);
        const draco = new DRACOLoader();
        draco.setDecoderPath(DRACO_PATH);
        draco.setWorkerLimit(1);
        const loader = new GLTFLoader();
        loader.setDRACOLoader(draco);
        loader.load(url, (gltf) => {
          try { onGlbLoaded(gltf); } catch (err) { glbState.failed = true; console.warn('GLB 掛載失敗，沿用程式版小島：', err); }
          draco.dispose();
        }, undefined, (err) => {
          glbState.failed = true;
          console.warn('GLB 載入失敗，沿用程式版小島：', err);
        });
      }).catch((err) => {
        glbState.failed = true;
        console.warn('3D 載入器取得失敗，沿用程式版小島：', err);
      });
    }), 80);
  });
}

function init3D() {
  const canvas = document.getElementById('island-3d-canvas');
  if (!canvas) return;
  if (window.location.protocol === 'file:') {
    window.APP && window.APP.show2DFallback('離線模式（執行 start_game.bat 可開啟 3D 互助島）');
    return;
  }

  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    const mob = window.innerWidth < 768;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, mob ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  } catch {
    window.APP && window.APP.show2DFallback('裝置不支援 WebGL，已切換 2D 模式');
    return;
  }

  scene = new THREE.Scene();
  scene.fog = new THREE.Fog(TIME_PRESETS.day.fog, 42, 108);

  const isMobile = window.innerWidth < 768;
  // 📷 PILLAR 4: Low FOV 29° Telephoto Miniature Diorama Lens!
  camera = new THREE.PerspectiveCamera(29, window.innerWidth / window.innerHeight, 0.5, 220);
  camera.position.set(isMobile ? 0 : -2.5, isMobile ? 28.5 : 21.5, isMobile ? 41.0 : 30.5);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.maxPolarAngle = Math.PI / 2.25;
  controls.minPolarAngle = 0.35;
  controls.minDistance = 12;
  controls.maxDistance = 58;
  controls.target.set(0, 0.3, 0.5);
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.32;

  hemiLight = new THREE.HemisphereLight(0xfffdf8, 0x99b385, 1.18);
  scene.add(hemiLight);
  sunLight = new THREE.DirectionalLight(0xfff7e6, 1.55);
  sunLight.position.set(16, 24, 15);
  sunLight.castShadow = true;
  const shadowSize = isMobile ? 1024 : 2048;
  sunLight.shadow.mapSize.width = shadowSize;
  sunLight.shadow.mapSize.height = shadowSize;
  sunLight.shadow.camera.left = -20;
  sunLight.shadow.camera.right = 20;
  sunLight.shadow.camera.top = 20;
  sunLight.shadow.camera.bottom = -20;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  raycaster = new THREE.Raycaster();
  pointer = new THREE.Vector2();

  buildAtmosphere();
  buildBackdropMountainsAndSatellites();
  buildHexIsland();
  buildElevatedViaductAndVehicles();
  flushInstancedProps();
  buildPetals();
  setTimeOfDay('day');
  loadGlbModel();

  // Raycast Interaction
  const tooltip = document.getElementById('island-3d-tooltip');
  const hitObjects = tileEntries.map(e => e.group);

  function updatePointer(cx, cy) {
    pointer.x = (cx / window.innerWidth) * 2 - 1;
    pointer.y = -(cy / window.innerHeight) * 2 + 1;
  }

  canvas.addEventListener('pointerdown', (e) => {
    controls.autoRotate = false;
    pointerDownPos = { x: e.clientX, y: e.clientY };
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isRunning) return;
    updatePointer(e.clientX, e.clientY);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(hitObjects, true);
    if (hits.length > 0) {
      let obj = hits[0].object;
      while (obj.parent && !obj.userData.tile) obj = obj.parent;
      hoveredEntry = tileEntries.find(te => te.group === obj) || null;
    } else {
      hoveredEntry = null;
    }

    if (hoveredEntry && tooltip) {
      const t = hoveredEntry.tile;
      canvas.style.cursor = 'pointer';
      const hint = t.kind === 'game' ? '🎮 挑戰區小遊戲'
        : (t.kind === 'fund' || t.fundRef) ? '點我看這一站'
        : t.kind === 'hub' ? '從這裡開始導覽' : '微縮風景';
      const prefix = t.kind === 'fund' ? `${stopNumOf(t.id)} 號站 ` : '';
      tooltip.textContent = `${prefix}${t.label} ‧ ${hint}`;
      tooltip.style.left = `${e.clientX}px`;
      tooltip.style.top = `${e.clientY}px`;
      tooltip.classList.remove('hidden');
    } else if (tooltip) {
      canvas.style.cursor = 'grab';
      tooltip.classList.add('hidden');
    }
  });

  canvas.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 8) return;
    updatePointer(e.clientX, e.clientY);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(hitObjects, true);
    if (hits.length > 0) {
      let obj = hits[0].object;
      while (obj.parent && !obj.userData.tile) obj = obj.parent;
      const entry = tileEntries.find(te => te.group === obj);
      if (entry) handleHexClick(entry);
    }
  });

  window.addEventListener('resize', () => {
    if (!renderer) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    applyViewOffset();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  if (latestProgress) {
    syncProgress(latestProgress);
  } else if (window.STORAGE && window.STORAGE.getIslandProgress) {
    syncProgress(window.STORAGE.getIslandProgress());
  }

  // 導覽：站號名牌與已逛紀錄、上次選的身分路線
  if (latestTour) {
    syncTour(latestTour);
  } else if (window.TOUR_CONTENT && window.STORAGE && window.STORAGE.getTour) {
    syncTour({ order: window.TOUR_CONTENT.order, visited: window.STORAGE.getTour().visited });
  }
  if (window.TOUR && window.TOUR.onIslandReady) window.TOUR.onIslandReady();

  // 網頁字型載入完成後重畫名牌（避免先用到系統字型）
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      tileEntries.forEach(e => redrawLabel(e, {}));
    }).catch(() => {});
  }

  isRunning = true;
  requestAnimationFrame(animate);
}

function handleHexClick(entry) {
  const t = entry.tile;
  window.SOUND && window.SOUND.click();
  window.SOUND && window.SOUND.ensureBgm();

  if (t.kind === 'game') {
    flyToEntry(entry, () => window.APP && window.APP.openBooth(t.id));
  } else if (t.kind === 'fund' || t.fundRef) {
    // 導覽站：立刻打開站卡（站卡會自己把鏡頭飛過去），抽屜開著時點別站就直接換站
    window.APP && window.APP.openFundCard(t.kind === 'fund' ? t.id : t.fundRef);
  } else if (t.id === 'hub') {
    flyToEntry(entry);
    window.APP && window.APP.openHubInfo();
  } else {
    flyToEntry(entry, () => window.APP && window.APP.toast(`${t.label}：微縮風景。點有號碼牌的地標，看互助基金介紹！`));
  }
}

window.ISLAND_3D = {
  setTimeOfDay,
  setStageFilter,
  toggleLabels,
  toggleAllArcs,
  togglePauseAnim,
  resetCamera,
  zoomCamera,
  focusById,
  syncProgress,
  triggerFireworks,
  pulseBooth,
  syncTour,
  setActiveStop,
  setTourLinks,
  setViewInset,
  // 給自動測試用：畫面負擔與 GLB 狀態
  info: () => ({
    calls: renderer ? renderer.info.render.calls : 0,
    triangles: renderer ? renderer.info.render.triangles : 0,
    glbLoaded: glbState.loaded,
    glbFailed: glbState.failed,
    mascotAt: glbState.mascot ? glbState.mascot.position.toArray() : null,
    mascotMoving: mascotState.moving
  }),
  setTimeOfDayKey: setTimeOfDay
};

window.addEventListener('DOMContentLoaded', init3D);
