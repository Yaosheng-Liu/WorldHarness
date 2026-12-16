/**
 * WorldHarness V2 — Real Reconstructed 3D Scene Stage
 *
 * Loads authentic WorldHarness-Multi (M2) reconstructed 3D scenes (.glb + _meta.json)
 * extracted read-only from ScanNet++ unposed experiments, rendered with:
 *  - Three.js Studio PBR lighting (RoomEnvironment PMREM IBL + soft PCF shadows + ACESFilmic)
 *  - Architectural cutaway framing (ceiling & optional near-wall cutaway)
 *  - 3 Render Modes: Real 3D Mesh (PBR) <-> Hybrid Mesh + Neural Field <-> Dense Metric Point Cloud
 *    (Point clouds are sampled uniformly by triangle surface area directly from the real GLB meshes!)
 *  - 100% Real Scene-Tree Interventions driving actual .glb hierarchy nodes:
 *      * Reconstructed Scene
 *      * do(hide) Disocclusion (smoothly ghosts foreground furniture revealing real intact floor/walls)
 *      * do(move) Articulation & Edit (swings real hinged doors & slides real drawers on true SE(3) pivots)
 *      * Explode Scene Tree (L0–L3) (3-tier vertical decomposition with parent-child kinematic guide lines)
 *  - Live 3D Raycast Subtree Probe showing real scene.json node hierarchy, tier & dimensions
 */

import * as THREE from 'three';
import { OrbitControls } from '../vendor/three/OrbitControls.js';
import { GLTFLoader } from '../vendor/three/GLTFLoader.js';
import { RoomEnvironment } from '../vendor/three/RoomEnvironment.js';
import { ui } from './i18n.js?v=20261217v17';

// ============================================================================
// REAL SCENE CONFIGURATIONS (grounded in WorldHarness-Multi M2 scene.json)
// ============================================================================
export const REAL_SCENE_CONFIGS = {
  green_living: {
    id: 'green_living',
    title: 'Green Living',
    dataset: 'ScanNet++ · M₂',
    glbUrl: './assets/models/green_living.glb?v=20261119v7',
    metaUrl: './assets/models/green_living_meta.json?v=20261119v7',
    // Elevated balcony-corner cutaway view (matching paper Fig. 6a: sofa, glass cabinet, green rug, marble table, stairs & kitchen wide open!)
    cameraPos: [-5.6, 7.1, -5.2],
    cameraTarget: [0.35, 0.55, -0.55],
    explodeCamPos: [-7.0, 7.8, -6.5],
    explodeCamTarget: [0.30, 1.55, -0.55],
    moveCamPos: [-1.55, 3.15, -2.10],
    moveCamTarget: [1.75, 1.12, -2.55],
    cutawayAlwaysHide: ['ceiling'],
    cutawayOptionalHide: [],
    l0Exact: new Set([
      'floor', 'room_walls', 'skirting', 'ceiling', 'living_door_trim',
      'balcony_door', 'balcony_glass_0', 'balcony_glass_1', 'kitchen_backsplash',
      'wall_fixture', 'desk_wall_outlets', 'hall_sconce', 'coat_rack_near',
      'coat_rack_far', 'hall_access_panel', 'kitchen_wall_hook',
      'kitchen_double_outlet', 'balcony_low_outlet', 'stair_frame',
      'stair_railing', 'curtain_rod',
    ]),
    l0Prefixes: ['stair_tread_', 'balcony_'],
    hideTargets: [
      'sofa', 'sofa_pillow', 'sofa_blanket', 'green_rug',
      'dining_table', 'wood_chair', 'wall_chair', 'tea_table',
      'water_bottle', 'glass_carafe', 'orange_pitcher', 'drinking_glass',
      'tea_mug', 'tea_coaster', 'tea_mat',
      'pink_stool', 'tv_console', 'television', 'tv_remote', 'tv_power_cable',
    ],
    // Real articulation on actual GLB hinge/slider nodes (world outDir in glTF Y-up space)
    articulations: [
      // Tall white glass display cabinet (front faces -X, back against +X wall)
      { id: 'cabinet_door_left', type: 'hinge', outDir: [-1, 0, 0], angle: 1.32 },
      { id: 'cabinet_door_right', type: 'hinge', outDir: [-1, 0, 0], angle: 1.28 },
      { id: 'cabinet_lower_left', type: 'hinge', outDir: [-1, 0, 0], angle: 1.22 },
      { id: 'cabinet_lower_right', type: 'hinge', outDir: [-1, 0, 0], angle: 1.18 },
      { id: 'cabinet_drawer', type: 'slide', worldDelta: [-0.34, 0, 0] },
      // Printer cabinet 3 drawers (front faces -X)
      { id: 'printer_drawer_1', type: 'slide', worldDelta: [-0.26, 0, 0] },
      { id: 'printer_drawer_2', type: 'slide', worldDelta: [-0.14, 0, 0] },
      { id: 'printer_drawer_3', type: 'slide', worldDelta: [-0.36, 0, 0] },
      // Hallway wardrobe double doors & 5-drawer chest (front faces -X)
      { id: 'hall_wardrobe_door_a', type: 'hinge', outDir: [-1, 0, 0], angle: 1.15 },
      { id: 'hall_wardrobe_door_b', type: 'hinge', outDir: [-1, 0, 0], angle: 1.15 },
      { id: 'hall_drawer_1', type: 'slide', worldDelta: [-0.28, 0, 0] },
      { id: 'hall_drawer_3', type: 'slide', worldDelta: [-0.34, 0, 0] },
      { id: 'hall_drawer_5', type: 'slide', worldDelta: [-0.22, 0, 0] },
      // Refrigerator doors (carrying fridge_magnet_1..3 children! Front faces -Z in glTF)
      { id: 'refrigerator_upper_door', type: 'hinge', outDir: [0, 0, -1], angle: 1.12 },
      { id: 'refrigerator_lower_door', type: 'hinge', outDir: [0, 0, -1], angle: 0.92 },
      // Subtle 6-DoF furniture rearrangement
      { id: 'wood_chair', type: 'move', worldDelta: [0.18, 0, 0.34], yaw: 0.32 },
      { id: 'pink_stool', type: 'move', worldDelta: [-0.34, 0, -0.10], yaw: 0.20 },
    ],
    hudSummary: {
      assembled: {
        level: 'WorldHarness-Multi M₂ · 256 Nodes',
        path: 'green_living / SE(3) Tree',
        joint: 'L0 Shell · L1 Cabinets · L2–L3 Hinges & Drawers',
        note: '',
      },
      hide: {
        level: 'do(hide) Disocclusion',
        path: 'hide({sofa, table, rug, console, ...})',
        joint: 'Intact tile floor & continuous walls revealed',
        note: '',
      },
      move: {
        level: 'do(move) Articulation',
        path: 'move(cabinet.doors, drawers, fridge)',
        joint: 'Hinges (±74°) · Drawers (0.34m) · Co-moving children',
        note: '',
      },
      explode: {
        level: 'Scene Tree · L0–L3',
        path: 'L0 Shell → L1 Carcasses → L2–L3 Parts',
        joint: '256 independent meshes · Parent–child guides',
        note: '',
      },
    },
  },

  warm_bedroom: {
    id: 'warm_bedroom',
    title: 'Warm Bedroom',
    dataset: 'ScanNet++ · M₂',
    glbUrl: './assets/models/warm_bedroom.glb?v=20261119v7',
    metaUrl: './assets/models/warm_bedroom_meta.json?v=20261119v7',
    // Panoramic front cutaway view framing full bed, headboard & window L-walls, nightstands, rattan shelf, vanity & walk-in closet
    cameraPos: [1.8, 8.1, 10.4],
    cameraTarget: [-0.70, 0.78, -0.35],
    explodeCamPos: [2.4, 9.2, 11.8],
    explodeCamTarget: [-0.70, 1.55, -0.35],
    moveCamPos: [-2.6, 3.3, 4.4],
    moveCamTarget: [-2.3, 0.72, -1.6],
    cutawayAlwaysHide: ['ceiling_soffit', 'ceiling_detector'],
    cutawayOptionalHide: ['wall_entry', 'wall_bifold', 'entry_wall_return', 'entry_door_frame', 'bifold_frame', 'entry_air_vent'],
    l0Exact: new Set([
      'bedroom_carpet', 'washroom_carpet', 'bathroom_floor',
      'wall_head', 'wall_window', 'wall_bifold', 'wall_entry', 'entry_wall_return',
      'wall_towel', 'vanity_partition', 'partition_cap', 'bathroom_walls',
      'ceiling_soffit', 'bedroom_baseboards', 'bathroom_baseboards',
      'closet_walls', 'window_frame', 'entry_door_frame', 'bifold_frame',
      'bathroom_door_frame', 'closet_door_frame', 'left_bed_switch',
      'right_bed_switch', 'right_wall_outlet', 'towel_wall_switch', 'ceiling_detector',
    ]),
    l0Prefixes: ['wall_'],
    hideTargets: [
      'bed_frame', 'left_nightstand', 'right_nightstand',
      'lamp_left', 'lamp_right', 'alarm_clock', 'right_notebook', 'right_glass',
      'left_small_plant', 'left_shelf_books', 'right_shelf_papers',
      'left_floor_books', 'right_floor_books', 'underbed_black_bag',
      'pet_bed', 'yellow_rug',
    ],
    articulations: [
      // Nightstand drawers slide forward toward +Z (Blender -Y, out into bedroom)
      { id: 'left_nightstand_drawer', type: 'slide', worldDelta: [0, 0, 0.30] },
      { id: 'right_nightstand_drawer', type: 'slide', worldDelta: [0, 0, 0.34] },
      // Vanity drawers slide forward toward -Z (Blender +Y, carrying knobs!)
      { id: 'vanity_drawer_middle', type: 'slide', worldDelta: [0, 0, -0.28] },
      { id: 'vanity_drawer_right', type: 'slide', worldDelta: [0, 0, -0.20] },
      // Walk-in closet drawers slide outward toward -X
      { id: 'closet_drawer_0', type: 'slide', worldDelta: [-0.28, 0, 0] },
      { id: 'closet_drawer_1', type: 'slide', worldDelta: [-0.18, 0, 0] },
      { id: 'closet_drawer_2', type: 'slide', worldDelta: [-0.32, 0, 0] },
      // Bathroom door (carries full-length mirror & hinges!)
      { id: 'bathroom_door', type: 'hinge', outDir: [-1, 0, 0], angle: 0.72 },
      // Bifold closet panels (visible when full walls enabled)
      { id: 'bifold_left', type: 'hinge', outDir: [0, 0, -1], angle: 0.95 },
      { id: 'bifold_right', type: 'hinge', outDir: [0, 0, -1], angle: 0.95 },
      // Pillows & pet bed rearrangement
      { id: 'pillow_embroidered', type: 'move', worldDelta: [0.24, 0.04, 0.18], yaw: 0.25 },
      { id: 'pet_bed', type: 'move', worldDelta: [-0.35, 0, 0.25], yaw: -0.22 },
    ],
    hudSummary: {
      assembled: {
        level: 'WorldHarness-Multi M₂ · 253 Nodes',
        path: 'warm_bedroom / Suite Tree',
        joint: 'Bedroom + Vanity + Bath + Walk-in Closet',
        note: '',
      },
      hide: {
        level: 'do(hide) Disocclusion',
        path: 'hide({bed, nightstands, lamps, rugs})',
        joint: 'Continuous carpet & intact headboard wall',
        note: '',
      },
      move: {
        level: 'do(move) Articulation',
        path: 'move(drawers, closet_drawers, bath_door)',
        joint: 'Sliding drawers + knobs · Hinged mirror door',
        note: '',
      },
      explode: {
        level: 'Scene Tree · L0–L3',
        path: 'L0 Shell → L1 Frames → L2–L3 Parts',
        joint: '253 independent meshes · Depth-3 tree',
        note: '',
      },
    },
  },

  orange_office: {
    id: 'orange_office',
    title: 'Orange Office',
    dataset: 'ScanNet++ · M₂',
    glbUrl: './assets/models/orange_office.glb?v=20261119v7',
    metaUrl: './assets/models/orange_office_meta.json?v=20261119v7',
    // Open blue-wall cutaway view across orange chairs, desk, 3-drawer cabinet, blue sofas & rear glass door
    cameraPos: [-4.8, 4.3, 2.8],
    cameraTarget: [0.20, 0.68, -0.15],
    explodeCamPos: [-5.8, 5.3, 3.8],
    explodeCamTarget: [0.15, 1.50, -0.15],
    moveCamPos: [1.22, 2.45, 0.85],
    moveCamTarget: [-0.20, 0.55, -1.35],
    cutawayAlwaysHide: ['ceiling', 'pendant_window', 'pendant_lounge'],
    cutawayOptionalHide: ['wall_blue', 'blue_board'],
    l0Exact: new Set([
      'floor', 'ceiling', 'ceiling_conduits', 'ceiling_device', 'ceiling_panel_seams',
      'wall_blue', 'wall_green', 'wall_rear', 'baseboards', 'window_frame',
      'rear_partition_frame', 'rear_dark_mullion', 'rear_sidelight',
      'rear_wall_switch', 'rear_power_socket', 'rear_socket_holes',
      'floor_doorstop',
    ]),
    l0Prefixes: ['wall_', 'window_', 'facade_'],
    hideTargets: [
      'desk', 'office_chair', 'orange_chair_window', 'orange_chair_lounge',
      'drawer_cabinet', 'cabinet_white_booklet', 'cabinet_colored_brochure',
      'sofa', 'armchair_door', 'armchair_blue_wall', 'coffee_table',
      'telephone', 'desk_lamp', 'blue_pen', 'waste_bin', 'coat_rack',
    ],
    articulations: [
      // 3-drawer cabinet slides outward along +X (pull_1..3 are on +X face!)
      { id: 'cabinet_drawer_1', type: 'slide', worldDelta: [0.28, 0, 0] },
      { id: 'cabinet_drawer_2', type: 'slide', worldDelta: [0.16, 0, 0] },
      { id: 'cabinet_drawer_3', type: 'slide', worldDelta: [0.34, 0, 0] },
      // Rear glass partition door swings open inward toward -Z (Blender +Y, into office!)
      { id: 'rear_glass_door', type: 'hinge', outDir: [0, 0, -1], angle: 1.18 },
      // Furniture 6-DoF edits
      { id: 'orange_chair_window', type: 'move', worldDelta: [-0.36, 0, 0.12], yaw: 0.42 },
      { id: 'orange_chair_lounge', type: 'move', worldDelta: [-0.28, 0, 0.24], yaw: -0.35 },
      { id: 'office_chair', type: 'move', worldDelta: [0.34, 0, -0.10], yaw: 0.55 },
      { id: 'coffee_table', type: 'move', worldDelta: [-0.24, 0, -0.22], yaw: 0.15 },
    ],
    hudSummary: {
      assembled: {
        level: 'WorldHarness-Multi M₂ · 190 Nodes',
        path: 'orange_office / Office Tree',
        joint: 'Desk · Sofa · 3-Drawer Pedestal · Depth-5 Tree',
        note: '',
      },
      hide: {
        level: 'do(hide) Disocclusion',
        path: 'hide({desk, chairs, sofa, cabinet})',
        joint: 'Continuous carpet & unbroken partition walls',
        note: '',
      },
      move: {
        level: 'do(move) Articulation',
        path: 'move(drawers, rear_glass_door, chairs)',
        joint: '3 sliding drawers · Hinged glass door · Chair move',
        note: '',
      },
      explode: {
        level: 'Scene Tree · L0–L3',
        path: 'L0 Shell → L1 Frames → L2–L3 Parts',
        joint: '190 independent meshes · Up to Depth-5',
        note: '',
      },
    },
  },
};

function formatNiceName(id) {
  return String(id || '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function classifyTier(id, metaNode, cfg) {
  if (!metaNode) return 1;
  if (cfg.l0Exact.has(id) || cfg.l0Prefixes.some((p) => id.startsWith(p))) {
    return 0;
  }
  if (metaNode.parent_id && (cfg.l0Exact.has(metaNode.parent_id) || cfg.l0Prefixes.some((p) => metaNode.parent_id.startsWith(p)))) {
    // Articulated doors mounted to wall frames belong to L2
    if (/(door|bifold|blind|towel)/i.test(id)) return 2;
    return 0;
  }
  if (metaNode.depth >= 2) return 3;
  if (metaNode.depth === 1) return 2;
  // Root small tabletop props / interior cabinet items -> L2 in explode so they rise with parts
  if (/(cabinet_book|cabinet_wood|cabinet_dark|cabinet_yellow|cabinet_photo|cabinet_game|cabinet_figurine|cabinet_red|cabinet_upper|cabinet_small|loose_brick|pillow|blanket|bottle|carafe|mug|plate|remote|cable|pen|booklet|brochure|alarm|notebook|glass|towel|vas|ornament|frame|plant|magnet|tote|closet_floor|closet_cubby|closet_upper|closet_cream|closet_navy|closet_mustard|closet_taupe|closet_striped|volume|floor_books)/i.test(id)) {
    return 2;
  }
  return 1;
}

// ============================================================================
// SURFACE-AREA WEIGHTED POINT SAMPLER (samples REAL GLB triangles + UV color!)
// ============================================================================
function extractTexturePixels(texture) {
  if (!texture || !texture.image) return null;
  const img = texture.image;
  const w = img.width || img.naturalWidth;
  const h = img.height || img.naturalHeight;
  if (!w || !h) return null;
  try {
    const sw = Math.min(256, w);
    const sh = Math.min(256, h);
    const cvs = document.createElement('canvas');
    cvs.width = sw;
    cvs.height = sh;
    const ctx = cvs.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, sw, sh);
    const data = ctx.getImageData(0, 0, sw, sh).data;
    return { data, width: sw, height: sh };
  } catch (_e) {
    return null;
  }
}

function sampleMeshPointsLocal(mesh, count, texCache, tier) {
  const geom = mesh.geometry;
  if (!geom || !geom.attributes.position || count <= 0) return null;

  const posAttr = geom.attributes.position;
  const normAttr = geom.attributes.normal;
  const uvAttr = geom.attributes.uv;
  const index = geom.index;
  const triCount = index ? index.count / 3 : posAttr.count / 3;
  if (triCount <= 0) return null;

  // Compute cumulative triangle area CDF
  const cdf = new Float32Array(triCount);
  const vA = new THREE.Vector3();
  const vB = new THREE.Vector3();
  const vC = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const cr = new THREE.Vector3();

  let totalArea = 0;
  for (let t = 0; t < triCount; t++) {
    const i0 = index ? index.getX(t * 3) : t * 3;
    const i1 = index ? index.getX(t * 3 + 1) : t * 3 + 1;
    const i2 = index ? index.getX(t * 3 + 2) : t * 3 + 2;
    vA.fromBufferAttribute(posAttr, i0);
    vB.fromBufferAttribute(posAttr, i1);
    vC.fromBufferAttribute(posAttr, i2);
    e1.subVectors(vB, vA);
    e2.subVectors(vC, vA);
    cr.crossVectors(e1, e2);
    totalArea += 0.5 * cr.length();
    cdf[t] = totalArea;
  }
  if (totalArea <= 1e-8) return null;

  // Resolve real material color & optional texture pixels
  const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
  const baseCol = (mat && mat.color) ? mat.color.clone() : new THREE.Color(0xcbd3ea);
  let texInfo = null;
  if (mat && mat.map && uvAttr) {
    const key = mat.map.uuid;
    if (!texCache.has(key)) {
      texCache.set(key, extractTexturePixels(mat.map));
    }
    texInfo = texCache.get(key);
  }

  // Subtle architectural Figure-1 neural color per tier
  const neuralCols = [
    new THREE.Color('#6978B8'), // L0 shell
    new THREE.Color('#23294A'), // L1 carcasses
    new THREE.Color('#3D4EC8'), // L2 kinematic parts
    new THREE.Color('#5A6AD6'), // L3 fine handles/accents
  ];
  const neuralCol = neuralCols[Math.min(3, tier)];

  const positions = new Float32Array(count * 3);
  const realColors = new Float32Array(count * 3);
  const neuralColors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);

  const nA = new THREE.Vector3();
  const nB = new THREE.Vector3();
  const nC = new THREE.Vector3();
  const nOut = new THREE.Vector3();
  const pOut = new THREE.Vector3();

  // Deterministic fast PRNG seeded by mesh name
  let seed = 1337;
  const nm = mesh.name || 'm';
  for (let i = 0; i < nm.length; i++) seed = (seed * 31 + nm.charCodeAt(i)) >>> 0;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let p = 0; p < count; p++) {
    // Binary search CDF
    const r = rand() * totalArea;
    let lo = 0;
    let hi = triCount - 1;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (cdf[mid] < r) lo = mid + 1;
      else hi = mid;
    }
    const t = lo;
    const i0 = index ? index.getX(t * 3) : t * 3;
    const i1 = index ? index.getX(t * 3 + 1) : t * 3 + 1;
    const i2 = index ? index.getX(t * 3 + 2) : t * 3 + 2;

    // Uniform barycentric coords
    let r1 = Math.sqrt(rand());
    let r2 = rand();
    const w0 = 1 - r1;
    const w1 = r1 * (1 - r2);
    const w2 = r1 * r2;

    vA.fromBufferAttribute(posAttr, i0);
    vB.fromBufferAttribute(posAttr, i1);
    vC.fromBufferAttribute(posAttr, i2);
    pOut.set(
      vA.x * w0 + vB.x * w1 + vC.x * w2,
      vA.y * w0 + vB.y * w1 + vC.y * w2,
      vA.z * w0 + vB.z * w1 + vC.z * w2
    );

    if (normAttr) {
      nA.fromBufferAttribute(normAttr, i0);
      nB.fromBufferAttribute(normAttr, i1);
      nC.fromBufferAttribute(normAttr, i2);
      nOut.set(
        nA.x * w0 + nB.x * w1 + nC.x * w2,
        nA.y * w0 + nB.y * w1 + nC.y * w2,
        nA.z * w0 + nB.z * w1 + nC.z * w2
      ).normalize();
      // Tiny outward offset in raw local coords so hybrid points never z-fight the mesh
      pOut.addScaledVector(nOut, 0.008);
    }

    positions[p * 3] = pOut.x;
    positions[p * 3 + 1] = pOut.y;
    positions[p * 3 + 2] = pOut.z;

    // Sample real albedo color (texture * baseColor)
    let crVal = baseCol.r;
    let cgVal = baseCol.g;
    let cbVal = baseCol.b;
    if (texInfo && uvAttr) {
      let u = uvAttr.getX(i0) * w0 + uvAttr.getX(i1) * w1 + uvAttr.getX(i2) * w2;
      let v = uvAttr.getY(i0) * w0 + uvAttr.getY(i1) * w1 + uvAttr.getY(i2) * w2;
      u = ((u % 1) + 1) % 1;
      v = ((v % 1) + 1) % 1;
      const px = Math.min(texInfo.width - 1, Math.floor(u * texInfo.width));
      // glTF UV v=0 is top when flipY=false
      const py = Math.min(texInfo.height - 1, Math.floor(v * texInfo.height));
      const idx4 = (py * texInfo.width + px) * 4;
      // Convert sRGB pixel -> linear-ish vivid web display color
      crVal *= Math.pow(texInfo.data[idx4] / 255, 1.05);
      cgVal *= Math.pow(texInfo.data[idx4 + 1] / 255, 1.05);
      cbVal *= Math.pow(texInfo.data[idx4 + 2] / 255, 1.05);
    }

    // Slightly enrich real surface colors for point cloud readability on bright ivory canvas
    realColors[p * 3] = THREE.MathUtils.clamp(crVal * 0.88 + neuralCol.r * 0.12, 0.04, 0.96);
    realColors[p * 3 + 1] = THREE.MathUtils.clamp(cgVal * 0.88 + neuralCol.g * 0.12, 0.04, 0.96);
    realColors[p * 3 + 2] = THREE.MathUtils.clamp(cbVal * 0.88 + neuralCol.b * 0.12, 0.04, 0.96);

    neuralColors[p * 3] = neuralCol.r;
    neuralColors[p * 3 + 1] = neuralCol.g;
    neuralColors[p * 3 + 2] = neuralCol.b;

    sizes[p] = 0.75 + rand() * 0.65;
  }

  const ptGeom = new THREE.BufferGeometry();
  ptGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  ptGeom.setAttribute('aRealColor', new THREE.BufferAttribute(realColors, 3));
  ptGeom.setAttribute('aNeuralColor', new THREE.BufferAttribute(neuralColors, 3));
  ptGeom.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  return ptGeom;
}

// ============================================================================
// MAIN REAL 3D SCENE STAGE CLASS
// ============================================================================
export class RealSceneStage {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.options = options;
    this.tierOverlay = options.tierOverlayContainer || null;

    this.disposed = false;
    this.isVisible = true;
    this.mode = 'assembled';       // 'assembled' | 'hide' | 'move' | 'explode'
    this.renderStyle = 'pbr';      // 'pbr' | 'hybrid' | 'pointcloud'
    this.cutawayEnabled = true;
    this.autoOrbit = false;
    this.autoTour = false;
    this.autoTourTimer = 0;

    // Animated transition states
    this.anim = { hide: 0, move: 0, explode: 0 };
    this.animTarget = { hide: 0, move: 0, explode: 0 };

    // Camera transition state
    this.camLerp = null;
    this.clock = new THREE.Clock();
    this.sceneCache = new Map();
    this.activeBundle = null;
    this.activeSceneId = null;

    // Hover raycast state
    this.raycaster = new THREE.Raycaster();
    this.pointerNdc = new THREE.Vector2(-9, -9);
    this.pointerInside = false;
    this.isDragging = false;
    this.hoveredNodeId = null;
    this.hoverBoxHelper = null;
    this.hoverPulse = 0;

    this.initRenderer();
    this.initSceneAndLighting();
    this.initControls();
    this.initStudioPlinth();
    this.initSharedPointMaterial();
    this.initExplodeGuidesAndBadges();
    this.bindEvents();
    this.handleResize();
    this.animate();
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.98;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  initSceneAndLighting() {
    this.scene = new THREE.Scene();

    const w = this.canvas.clientWidth || 1000;
    const h = this.canvas.clientHeight || 560;
    this.camera = new THREE.PerspectiveCamera(36, w / Math.max(1, h), 0.08, 120);
    this.camera.position.set(-5.6, 7.1, -5.2);

    // Procedural Studio RoomEnvironment IBL (100% offline vendored)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    pmrem.compileEquirectangularShader();
    this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    if ('environmentIntensity' in this.scene) {
      this.scene.environmentIntensity = 0.52;
    }
    pmrem.dispose();

    // Soft Architectural Studio 3-Point Lighting with rich shadow definition
    const hemi = new THREE.HemisphereLight(0xf6f8ff, 0xcad3eb, 0.56);
    hemi.position.set(0, 12, 0);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff9ee, 1.52);
    keyLight.position.set(-6.5, 12.5, -5.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 2.0;
    keyLight.shadow.camera.far = 26.0;
    const d = 8.2;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0012;
    keyLight.shadow.normalBias = 0.038;
    keyLight.shadow.radius = 2.4;
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xd9e3ff, 0.52);
    fillLight.position.set(7.5, 6.5, 6.5);
    this.scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xeef2fe, 0.28);
    rimLight.position.set(0, 4.5, 9.0);
    this.scene.add(rimLight);

    // Container for currently active real GLB scene
    this.stageRoot = new THREE.Group();
    this.scene.add(this.stageRoot);
  }

  initControls() {
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.rotateSpeed = 0.72;
    this.controls.zoomSpeed = 0.85;
    this.controls.panSpeed = 0.65;
    this.controls.minDistance = 2.1;
    this.controls.maxDistance = 23.0;
    this.controls.maxPolarAngle = Math.PI * 0.485; // keep above studio plinth
    this.controls.minPolarAngle = 0.14;
    this.controls.target.set(0.15, 0.72, -0.55);

    this.controls.addEventListener('start', () => {
      this.isDragging = true;
      this.camLerp = null;
    });
    this.controls.addEventListener('end', () => {
      this.isDragging = false;
    });
  }

  /**
   * Subtle crisp ivory-periwinkle architectural studio floor plinth & soft contact shadow catcher
   */
  initStudioPlinth() {
    const plinthGroup = new THREE.Group();
    plinthGroup.position.y = -0.065;

    // Shadow-receiving transparent studio plane
    const shadowGeo = new THREE.PlaneGeometry(24, 24);
    const shadowMat = new THREE.ShadowMaterial({
      color: 0x161b33,
      opacity: 0.14,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.receiveShadow = true;
    plinthGroup.add(shadowPlane);

    // Delicate architectural metric blueprint grid extending around the diorama
    const size = 10;
    const step = 1.0;
    const pos = [];
    const alpha = [];
    for (let x = -size; x <= size; x += step) {
      for (let i = 0; i < 16; i++) {
        const z0 = -size + (i / 16) * (2 * size);
        const z1 = -size + ((i + 1) / 16) * (2 * size);
        const a0 = Math.max(0, 1 - Math.hypot(x, z0) / size);
        const a1 = Math.max(0, 1 - Math.hypot(x, z1) / size);
        pos.push(x, -0.004, z0, x, -0.004, z1);
        alpha.push(a0 * a0, a1 * a1);
      }
    }
    for (let z = -size; z <= size; z += step) {
      for (let i = 0; i < 16; i++) {
        const x0 = -size + (i / 16) * (2 * size);
        const x1 = -size + ((i + 1) / 16) * (2 * size);
        const a0 = Math.max(0, 1 - Math.hypot(x0, z) / size);
        const a1 = Math.max(0, 1 - Math.hypot(x1, z) / size);
        pos.push(x0, -0.004, z, x1, -0.004, z);
        alpha.push(a0 * a0, a1 * a1);
      }
    }
    const gGeo = new THREE.BufferGeometry();
    gGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    gGeo.setAttribute('aAlpha', new THREE.Float32BufferAttribute(alpha, 1));
    const gMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uColor: { value: new THREE.Color('#7382E0') },
      },
      vertexShader: `
        attribute float aAlpha;
        varying float vA;
        void main() {
          vA = aAlpha;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying float vA;
        void main() {
          gl_FragColor = vec4(uColor, vA * 0.22);
        }
      `,
    });
    plinthGroup.add(new THREE.LineSegments(gGeo, gMat));

    this.scene.add(plinthGroup);
  }

  /**
   * Custom GLSL ShaderMaterial shared by surface-sampled neural point clouds
   * Supports smooth transition between Hybrid Mesh+Neural overlay and Dense Metric Point Cloud
   */
  initSharedPointMaterial() {
    this.pointUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uStyleMix: { value: 0 },       // 0 = hybrid neural tint, 1 = full real-color dense point cloud
      uPointScale: { value: 1.0 },
      uOpacity: { value: 0.0 },
      uScanY: { value: 0.0 },
    };

    this.basePointMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: this.pointUniforms,
      vertexShader: `
        attribute vec3 aRealColor;
        attribute vec3 aNeuralColor;
        attribute float aSize;

        uniform float uTime;
        uniform float uPixelRatio;
        uniform float uStyleMix;
        uniform float uPointScale;

        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vec4 mvPos = viewMatrix * worldPos;
          float dist = max(0.8, -mvPos.z);

          // Traveling volumetric horizontal metric scan wave in hybrid mode
          float wavePos = mod(uTime * 1.45, 11.0) - 5.5;
          float wave = exp(-pow((worldPos.x - wavePos) * 1.5, 2.0)) * (1.0 - uStyleMix);

          vec3 hybridCol = mix(aNeuralColor, vec3(0.239, 0.306, 0.784), 0.38 + 0.52 * wave);
          vColor = mix(hybridCol, aRealColor, uStyleMix);
          vAlpha = mix(0.62 + 0.36 * wave, 0.96, uStyleMix);

          float basePx = mix(4.6, 5.8, uStyleMix) * aSize * uPointScale;
          gl_PointSize = clamp(basePx * uPixelRatio * (6.5 / dist), 1.8, 14.5);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vec2 uv = gl_PointCoord - vec2(0.5);
          float d = length(uv);
          if (d > 0.5) discard;
          float disc = 1.0 - smoothstep(0.30, 0.5, d);
          float a = disc * vAlpha * uOpacity;
          if (a < 0.01) discard;
          gl_FragColor = vec4(vColor, a);
        }
      `,
    });
  }

  initExplodeGuidesAndBadges() {
    // Dynamic vertical parent-child kinematic guide lines shown in Explode mode
    this.guideGeo = new THREE.BufferGeometry();
    this.guideMat = new THREE.LineBasicMaterial({
      color: 0x3d4ec8,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.guideLines = new THREE.LineSegments(this.guideGeo, this.guideMat);
    this.guideLines.frustumCulled = false;
    this.scene.add(this.guideLines);

    // Hover bounding box highlight (crisp iris-indigo wireframe)
    this.hoverBox = new THREE.Box3();
    this.hoverBoxHelper = new THREE.Box3Helper(this.hoverBox, new THREE.Color('#3D4EC8'));
    this.hoverBoxHelper.visible = false;
    this.scene.add(this.hoverBoxHelper);

    // Projected 3D Tier Callout Badges (L0 / L1 / L2-L3)
    this.tierBadges = [];
    this.renderTierBadges();
  }

  renderTierBadges() {
    if (!this.tierOverlay) return;
    this.tierOverlay.innerHTML = '';
    this.tierBadges = [];
    const tierTexts = ui().tiers;
    const specs = [
      { cls: 'tier-l0', ...tierTexts[0], yBase: 0.45 },
      { cls: 'tier-l1', ...tierTexts[1], yBase: 2.05 },
      { cls: 'tier-l2', ...tierTexts[2], yBase: 3.45 },
    ];
    specs.forEach((sp) => {
      const el = document.createElement('div');
      el.className = `stage-tier-badge ${sp.cls}`;
      el.innerHTML = `<span class="stb-pill">${sp.pill}</span><span class="stb-text"><strong>${sp.title}</strong><em>${sp.sub}</em></span>`;
      this.tierOverlay.appendChild(el);
      this.tierBadges.push({ el, ...sp });
    });
    const explodeT = this.anim ? Math.max(0, Math.min(1, this.anim.explode)) : 0;
    this.updateTierBadges(explodeT * explodeT * (3 - 2 * explodeT));
  }

  refreshLanguage() {
    this.renderTierBadges();
    if (this.hoveredNodeId && this.activeBundle && this.activeBundle.nodeMap.has(this.hoveredNodeId)) {
      const prev = this.hoveredNodeId;
      this.hoveredNodeId = null;
      // Re-emit localized hover payload if pointer is active
      const b = this.activeBundle;
      const mNode = b.meta.nodes[prev];
      if (mNode && this.options.onNodeHover) {
        this.hoveredNodeId = prev;
        this.options.onNodeHover(this.buildHoverPayload(prev, b));
      }
    }
  }

  // ==========================================================================
  // LOAD & PREPARE REAL GLB SCENE
  // ==========================================================================
  async loadScene(sceneId) {
    const cfg = REAL_SCENE_CONFIGS[sceneId];
    if (!cfg) return;
    if (this.activeSceneId === sceneId && this.activeBundle) return;

    this.activeSceneId = sceneId;
    this.hoveredNodeId = null;
    if (this.hoverBoxHelper) this.hoverBoxHelper.visible = false;

    if (this.options.onLoadProgress) {
      this.options.onLoadProgress({ loading: true, sceneId, title: cfg.title });
    }

    let bundle = this.sceneCache.get(sceneId);
    if (!bundle) {
      const loader = new GLTFLoader();
      const [metaResp, gltf] = await Promise.all([
        fetch(cfg.metaUrl).then((r) => {
          if (!r.ok) throw new Error(`Failed loading ${cfg.metaUrl}`);
          return r.json();
        }),
        new Promise((resolve, reject) => {
          loader.load(cfg.glbUrl, resolve, undefined, reject);
        }),
      ]);
      bundle = this.prepareSceneBundle(cfg, metaResp, gltf.scene);
      this.sceneCache.set(sceneId, bundle);
    }

    // Abort if user switched scenes while loading
    if (this.activeSceneId !== sceneId) return;

    // Detach previous bundle
    while (this.stageRoot.children.length > 0) {
      this.stageRoot.remove(this.stageRoot.children[0]);
    }
    this.activeBundle = bundle;
    this.stageRoot.add(bundle.rootGroup);

    // Apply current render style, cutaway, and place camera directly at room's signature cutaway framing
    this.applyCutawayVisibility();
    this.applyRenderStyleToBundle();
    this.setMode(this.mode, { animateCamera: false });
    const initPos = this.mode === 'explode' ? cfg.explodeCamPos : (this.mode === 'move' ? cfg.moveCamPos : cfg.cameraPos);
    const initTgt = this.mode === 'explode' ? cfg.explodeCamTarget : (this.mode === 'move' ? cfg.moveCamTarget : cfg.cameraTarget);
    this.camLerp = null;
    this.camera.position.set(...initPos);
    this.controls.target.set(...initTgt);
    this.controls.update();

    if (this.options.onLoadProgress) {
      this.options.onLoadProgress({ loading: false, sceneId, title: cfg.title });
    }
    if (this.options.onSceneLoaded) {
      this.options.onSceneLoaded({
        id: sceneId,
        title: cfg.title,
        dataset: cfg.dataset,
        nodeCount: bundle.meta.nodeCount,
        triangles: bundle.meta.triangles,
        pointCount: bundle.totalPoints,
        articulatedCount: bundle.articulationDrivers.length,
        hudSummary: cfg.hudSummary,
      });
    }
  }

  prepareSceneBundle(cfg, meta, gltfRoot) {
    gltfRoot.updateMatrixWorld(true);

    // Map logical scene.json IDs -> Object3D in GLB
    const nodeMap = new Map();
    const allMeshes = [];
    const meshRecords = [];

    // First pass: index named semantic nodes
    gltfRoot.traverse((obj) => {
      if (obj.name && meta.nodes[obj.name]) {
        nodeMap.set(obj.name, obj);
      }
    });

    // Helper: resolve logical semantic ID for any mesh
    const resolveLogicalId = (obj) => {
      let cur = obj;
      while (cur && cur !== gltfRoot) {
        if (cur.name && meta.nodes[cur.name]) return cur.name;
        cur = cur.parent;
      }
      return null;
    };

    // Determine hide set (expanding parent hide targets to include all descendants)
    const hideRootSet = new Set(cfg.hideTargets);
    const isHiddenTarget = (id) => {
      let cur = id;
      while (cur) {
        if (hideRootSet.has(cur)) return true;
        cur = meta.nodes[cur] ? meta.nodes[cur].parent_id : null;
      }
      return false;
    };

    // Compute per-node tier & store rest transforms
    const tierById = new Map();
    const restById = new Map();
    const worldYLocalDirById = new Map();

    nodeMap.forEach((obj, id) => {
      const mNode = meta.nodes[id];
      const tier = classifyTier(id, mNode, cfg);
      tierById.set(id, tier);

      restById.set(id, {
        position: obj.position.clone(),
        quaternion: obj.quaternion.clone(),
        scale: obj.scale.clone(),
      });

      // Precompute parent-local vector corresponding to 1.0 meter along world +Y
      const parentWorld = obj.parent ? obj.parent.matrixWorld : new THREE.Matrix4();
      const invParent = parentWorld.clone().invert();
      const origin = new THREE.Vector3(0, 0, 0).applyMatrix4(invParent);
      const upTip = new THREE.Vector3(0, 1, 0).applyMatrix4(invParent);
      worldYLocalDirById.set(id, upTip.sub(origin));
    });

    // Second pass: configure PBR shadows, clone materials for independent opacity/hover control,
    // and collect mesh surface areas for uniform point sampling
    const areaList = [];
    let totalSurfaceArea = 0;

    gltfRoot.traverse((obj) => {
      if (!obj.isMesh || !obj.geometry) return;
      const logicalId = resolveLogicalId(obj) || obj.name;
      const mNode = meta.nodes[logicalId];
      const tier = tierById.get(logicalId) ?? 1;
      const isCeiling = cfg.cutawayAlwaysHide.includes(logicalId) ||
        (mNode && mNode.parent_id && cfg.cutawayAlwaysHide.includes(mNode.parent_id));
      const isHideTarget = isHiddenTarget(logicalId);

      // Clone material so each node can fade/highlight independently
      const origMat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
      let mat = origMat ? origMat.clone() : new THREE.MeshStandardMaterial({ color: 0xd8dff2, roughness: 0.7 });
      const isMirror = /mirror/i.test(logicalId);
      const isDarkApplianceGlass = /oven_glass/i.test(logicalId);
      const isClearGlass = (!isMirror && !isDarkApplianceGlass) && (
        Boolean(mat.transparent && (mat.opacity ?? 1) < 0.88) ||
        /(glass|sidelight|carafe)/i.test(logicalId)
      );

      if (mat.isMeshStandardMaterial) {
        if (isMirror) {
          mat.color.set('#EBF1FC');
          mat.metalness = 0.92;
          mat.roughness = 0.05;
          mat.envMapIntensity = 1.25;
        } else if (isClearGlass) {
          mat.color.set('#DCE8FA');
          mat.transparent = true;
          mat.opacity = 0.26;
          mat.roughness = 0.06;
          mat.metalness = 0.12;
          mat.depthWrite = false;
          mat.envMapIntensity = 1.15;
        } else {
          mat.roughness = THREE.MathUtils.clamp(mat.roughness ?? 0.65, 0.14, 0.96);
          mat.envMapIntensity = 0.85;
        }
        mat.side = THREE.DoubleSide;
        // Render only front-faces into shadow map to prevent thin-mesh back-face self-shadow acne
        mat.shadowSide = THREE.FrontSide;
      }
      obj.material = mat;

      const isGlass = isClearGlass;
      obj.castShadow = !isCeiling && !isGlass;
      obj.receiveShadow = !isGlass;
      obj.userData.logicalId = logicalId;
      obj.userData.tier = tier;

      allMeshes.push(obj);
      const rec = {
        mesh: obj,
        logicalId,
        tier,
        mat,
        origOpacity: mat.opacity ?? 1.0,
        origTransparent: Boolean(mat.transparent),
        origDepthWrite: mat.depthWrite !== false,
        origEmissive: mat.emissive ? mat.emissive.clone() : new THREE.Color(0x000000),
        origEmissiveIntensity: mat.emissiveIntensity ?? 1.0,
        origCastShadow: obj.castShadow,
        isGlass,
        isHideTarget,
        isCeiling,
      };
      meshRecords.push(rec);

      // Estimate rough world bounding surface area for balanced point-budget allocation
      if (!isCeiling) {
        const sz = mNode ? mNode.size : [0.2, 0.2, 0.2];
        const approxArea = Math.max(0.015, 2 * (sz[0] * sz[1] + sz[1] * sz[2] + sz[2] * sz[0]));
        areaList.push({ rec, approxArea });
        totalSurfaceArea += approxArea;
      }
    });

    // Third pass: generate REAL surface-sampled neural point clouds attached directly to each mesh!
    // (Moves, rotates, hides & explodes in 100% lockstep with the real 3D GLB hierarchy!)
    const TARGET_TOTAL_POINTS = 92000;
    const texCache = new Map();
    const pointClouds = [];
    let totalPoints = 0;

    for (const item of areaList) {
      const share = Math.round((item.approxArea / Math.max(1e-4, totalSurfaceArea)) * TARGET_TOTAL_POINTS);
      const ptsCount = THREE.MathUtils.clamp(share, 48, 7200);
      const ptGeom = sampleMeshPointsLocal(item.rec.mesh, ptsCount, texCache, item.rec.tier);
      if (!ptGeom) continue;

      // Per-mesh point material sharing live uniforms + independent hide opacity
      const ptMat = this.basePointMat.clone();
      ptMat.uniforms = {
        uTime: this.pointUniforms.uTime,
        uPixelRatio: this.pointUniforms.uPixelRatio,
        uStyleMix: this.pointUniforms.uStyleMix,
        uPointScale: this.pointUniforms.uPointScale,
        uOpacity: { value: 0.0 },
      };

      const pts = new THREE.Points(ptGeom, ptMat);
      pts.name = `${item.rec.logicalId}__pts`;
      pts.raycast = () => {}; // never block mesh raycasting
      pts.visible = false;
      // CRITICAL: Attach as SIBLING of mesh (child of logical GLB node) so hiding mesh in Point Cloud mode keeps points 100% visible while inheriting all real hinge/slide/explode transforms!
      pts.position.copy(item.rec.mesh.position);
      pts.quaternion.copy(item.rec.mesh.quaternion);
      pts.scale.copy(item.rec.mesh.scale);
      (item.rec.mesh.parent || gltfRoot).add(pts);
      item.rec.pointsObj = pts;
      item.rec.pointsMat = ptMat;
      pointClouds.push({ pts, mat: ptMat, rec: item.rec });
      totalPoints += ptsCount;
    }

    // Fourth pass: build mathematically verified articulation drivers (do(move))
    const articulationDrivers = [];
    for (const spec of cfg.articulations) {
      const obj = nodeMap.get(spec.id);
      const mNode = meta.nodes[spec.id];
      if (!obj || !mNode) continue;
      const rest = restById.get(spec.id);

      // Parent world inverse (pure linear part for direction/delta conversion)
      const parentWorld = obj.parent ? obj.parent.matrixWorld : new THREE.Matrix4();
      const invParent = parentWorld.clone().invert();
      const worldVecToParentLocal = (wVec) => {
        const p0 = new THREE.Vector3(0, 0, 0).applyMatrix4(invParent);
        const p1 = wVec.clone().applyMatrix4(invParent);
        return p1.sub(p0);
      };

      if (spec.type === 'slide') {
        const deltaLocal = worldVecToParentLocal(new THREE.Vector3(...spec.worldDelta));
        articulationDrivers.push({
          id: spec.id,
          obj,
          rest,
          type: 'slide',
          deltaLocal,
        });
      } else if (spec.type === 'hinge') {
        // Self-verifying sign check: ensure rotating around world +Y swings door center toward outDir!
        const pivotW = new THREE.Vector3(...mNode.pivot);
        const centerW = new THREE.Vector3(...mNode.center);
        const arm = centerW.clone().sub(pivotW);
        arm.y = 0;
        const outV = new THREE.Vector3(...spec.outDir).normalize();

        // Test +angle vs -angle around world +Y
        const testPos = arm.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), spec.angle);
        const testNeg = arm.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), -spec.angle);
        const dispPos = testPos.clone().sub(arm).dot(outV);
        const dispNeg = testNeg.clone().sub(arm).dot(outV);
        const signedAngle = dispPos >= dispNeg ? spec.angle : -spec.angle;

        // Convert world +Y axis into obj's local space at rest
        const invObjWorld = obj.matrixWorld.clone().invert();
        const o0 = new THREE.Vector3(0, 0, 0).applyMatrix4(invObjWorld);
        const o1 = new THREE.Vector3(0, 1, 0).applyMatrix4(invObjWorld);
        const localAxis = o1.sub(o0).normalize();

        articulationDrivers.push({
          id: spec.id,
          obj,
          rest,
          type: 'hinge',
          localAxis,
          signedAngle,
        });
      } else if (spec.type === 'move') {
        const deltaLocal = worldVecToParentLocal(new THREE.Vector3(...spec.worldDelta));
        const invObjWorld = obj.matrixWorld.clone().invert();
        const o0 = new THREE.Vector3(0, 0, 0).applyMatrix4(invObjWorld);
        const o1 = new THREE.Vector3(0, 1, 0).applyMatrix4(invObjWorld);
        const localAxis = o1.sub(o0).normalize();
        articulationDrivers.push({
          id: spec.id,
          obj,
          rest,
          type: 'move',
          deltaLocal,
          localAxis,
          yaw: spec.yaw || 0,
        });
      }
    }

    // Fifth pass: precompute Explode (L0-L3) per-node relative world-Y lift!
    // Target world lift by tier: L0 = 0.0m, L1 = 1.38m, L2 = 2.52m, L3 = 2.86m
    const tierWorldLift = [0.0, 1.38, 2.52, 2.86];
    const explodeDrivers = [];
    const guideAnchorNodes = []; // selected prominent nodes for crisp vertical explode lines

    nodeMap.forEach((obj, id) => {
      const mNode = meta.nodes[id];
      const tier = tierById.get(id) ?? 1;
      const parentId = mNode.parent_id;
      const parentTier = (parentId && tierById.has(parentId)) ? tierById.get(parentId) : 0;

      const myTargetLift = tierWorldLift[tier];
      const parentInheritedLift = (parentId && nodeMap.has(parentId)) ? tierWorldLift[parentTier] : 0;
      const relativeLiftMeters = myTargetLift - parentInheritedLift;

      if (Math.abs(relativeLiftMeters) > 0.01) {
        const upLocal = worldYLocalDirById.get(id);
        explodeDrivers.push({
          id,
          obj,
          rest: restById.get(id),
          liftDeltaLocal: upLocal.clone().multiplyScalar(relativeLiftMeters),
          tier,
        });
      }

      // Pick key L1 & L2 nodes to draw crisp vertical parent-child dashed guide lines
      const maxDim = Math.max(...mNode.size);
      if ((tier === 1 && maxDim > 0.55) || (tier === 2 && parentId && nodeMap.has(parentId) && maxDim > 0.32)) {
        guideAnchorNodes.push({
          id,
          obj,
          parentObj: parentId ? nodeMap.get(parentId) : null,
          tier,
          centerW: new THREE.Vector3(...mNode.center),
          floorY: mNode.bbox_min[1],
        });
      }
    });

    // Subtle per-tier anchor X/Z for floating 3D tier callout badges
    const badgeAnchorX = meta.bbox_max[0] + 0.35;
    const badgeAnchorZ = 0.25 * (meta.bbox_min[2] + meta.bbox_max[2]);

    return {
      cfg,
      meta,
      rootGroup: gltfRoot,
      nodeMap,
      allMeshes,
      meshRecords,
      pointClouds,
      totalPoints,
      tierById,
      restById,
      articulationDrivers,
      explodeDrivers,
      guideAnchorNodes: guideAnchorNodes.slice(0, 42),
      badgeAnchor: new THREE.Vector3(badgeAnchorX, 0, badgeAnchorZ),
    };
  }

  // ==========================================================================
  // PUBLIC INTERACTION API
  // ==========================================================================
  setMode(mode, { animateCamera = true } = {}) {
    if (!['assembled', 'hide', 'move', 'explode'].includes(mode)) return;
    this.mode = mode;
    this.animTarget.hide = mode === 'hide' ? 1 : 0;
    this.animTarget.move = mode === 'move' ? 1 : 0;
    this.animTarget.explode = mode === 'explode' ? 1 : 0;

    if (animateCamera && this.activeBundle) {
      const cfg = this.activeBundle.cfg;
      if (mode === 'explode') {
        this.easeCameraTo(cfg.explodeCamPos, cfg.explodeCamTarget, 0.85);
      } else if (mode === 'move') {
        this.easeCameraTo(cfg.moveCamPos, cfg.moveCamTarget, 0.85);
      } else {
        this.easeCameraTo(cfg.cameraPos, cfg.cameraTarget, 0.78);
      }
    }

    if (this.options.onModeChange) {
      this.options.onModeChange(mode);
    }
  }

  setRenderStyle(style) {
    if (!['pbr', 'hybrid', 'pointcloud'].includes(style)) return;
    this.renderStyle = style;
    this.applyRenderStyleToBundle();
    if (this.options.onRenderStyleChange) {
      this.options.onRenderStyleChange(style);
    }
  }

  setCutaway(enabled) {
    this.cutawayEnabled = Boolean(enabled);
    this.applyCutawayVisibility();
  }

  setAutoOrbit(enabled) {
    this.autoOrbit = Boolean(enabled);
  }

  setAutoTour(enabled) {
    this.autoTour = Boolean(enabled);
    this.autoTourTimer = 0;
  }

  resetView() {
    if (!this.activeBundle) return;
    const cfg = this.activeBundle.cfg;
    if (this.mode === 'explode') {
      this.easeCameraTo(cfg.explodeCamPos, cfg.explodeCamTarget, 0.7);
    } else if (this.mode === 'move') {
      this.easeCameraTo(cfg.moveCamPos, cfg.moveCamTarget, 0.7);
    } else {
      this.easeCameraTo(cfg.cameraPos, cfg.cameraTarget, 0.7);
    }
  }

  easeCameraTo(posArr, targetArr, duration = 0.8) {
    this.camLerp = {
      startPos: this.camera.position.clone(),
      endPos: new THREE.Vector3(...posArr),
      startTarget: this.controls.target.clone(),
      endTarget: new THREE.Vector3(...targetArr),
      elapsed: 0,
      duration,
    };
  }

  /** Instantaneously settles pending camera/mode transitions (helpful for deterministic capture & accessibility) */
  snapAnimations() {
    this.anim.hide = this.animTarget.hide;
    this.anim.move = this.animTarget.move;
    this.anim.explode = this.animTarget.explode;
    if (this.camLerp) {
      this.camera.position.copy(this.camLerp.endPos);
      this.controls.target.copy(this.camLerp.endTarget);
      this.camLerp = null;
    }
    this.controls.update();
    this.updateSceneAnimations(0.016, this.clock.elapsedTime);
    this.renderer.render(this.scene, this.camera);
  }

  applyCutawayVisibility() {
    if (!this.activeBundle) return;
    const { cfg, nodeMap } = this.activeBundle;

    const setSubtreeVisible = (id, vis) => {
      const o = nodeMap.get(id);
      if (o) o.visible = vis;
    };

    cfg.cutawayAlwaysHide.forEach((id) => setSubtreeVisible(id, !this.cutawayEnabled));
    cfg.cutawayOptionalHide.forEach((id) => setSubtreeVisible(id, !this.cutawayEnabled));
  }

  applyRenderStyleToBundle() {
    if (!this.activeBundle) return;
    const isPBR = this.renderStyle === 'pbr';
    const isHybrid = this.renderStyle === 'hybrid';
    const isPC = this.renderStyle === 'pointcloud';

    this.pointUniforms.uStyleMix.value = isPC ? 1.0 : 0.0;
    this.pointUniforms.uPointScale.value = isPC ? 1.15 : 0.82;

    for (const rec of this.activeBundle.meshRecords) {
      // Keep mesh raycastable in all modes; in pure pointcloud hide solid faces cleanly
      rec.mesh.visible = !isPC;
      if (rec.pointsObj) {
        rec.pointsObj.visible = isHybrid || isPC;
      }
    }
  }

  // ==========================================================================
  // PER-FRAME KINEMATIC ANIMATION, DISOCCLUSION & EXPLODE UPDATE
  // ==========================================================================
  updateSceneAnimations(dt, elapsed) {
    if (!this.activeBundle) return;
    const b = this.activeBundle;

    // Smooth critically-damped interpolation for all three intervention axes
    const k = Math.min(1, dt * 5.8);
    this.anim.hide += (this.animTarget.hide - this.anim.hide) * k;
    this.anim.move += (this.animTarget.move - this.anim.move) * k;
    this.anim.explode += (this.animTarget.explode - this.anim.explode) * k;

    // Ease curve for crisp mechanical feel
    const ease = (t) => t * t * (3 - 2 * t);
    const hideT = ease(THREE.MathUtils.clamp(this.anim.hide, 0, 1));
    const moveT = ease(THREE.MathUtils.clamp(this.anim.move, 0, 1));
    const explodeT = ease(THREE.MathUtils.clamp(this.anim.explode, 0, 1));

    // 1. Reset transforms of animated nodes to rest before composing Move + Explode
    for (const d of b.articulationDrivers) {
      d.obj.position.copy(d.rest.position);
      d.obj.quaternion.copy(d.rest.quaternion);
    }
    for (const d of b.explodeDrivers) {
      d.obj.position.copy(d.rest.position);
    }

    // 2. Apply do(move) real hinges & prismatic drawers
    if (moveT > 0.0005) {
      // Subtle organic breathing motion on open doors once articulated
      const breath = 1.0 + Math.sin(elapsed * 1.4) * 0.03 * moveT;
      const mAmt = moveT * breath;
      const tmpQ = new THREE.Quaternion();

      for (const d of b.articulationDrivers) {
        if (d.type === 'slide') {
          d.obj.position.addScaledVector(d.deltaLocal, mAmt);
        } else if (d.type === 'hinge') {
          tmpQ.setFromAxisAngle(d.localAxis, d.signedAngle * mAmt);
          d.obj.quaternion.copy(d.rest.quaternion).multiply(tmpQ);
        } else if (d.type === 'move') {
          d.obj.position.addScaledVector(d.deltaLocal, mAmt);
          if (Math.abs(d.yaw) > 0.001) {
            tmpQ.setFromAxisAngle(d.localAxis, d.yaw * mAmt);
            d.obj.quaternion.copy(d.rest.quaternion).multiply(tmpQ);
          }
        }
      }
    }

    // 3. Apply Explode (L0-L3) vertical architectural decomposition
    if (explodeT > 0.0005) {
      for (const d of b.explodeDrivers) {
        d.obj.position.addScaledVector(d.liftDeltaLocal, explodeT);
      }
    }

    // 4. Apply do(hide) smooth ghost disocclusion + hover highlight
    const isPC = this.renderStyle === 'pointcloud';
    const isHybrid = this.renderStyle === 'hybrid';

    for (const rec of b.meshRecords) {
      const fade = rec.isHideTarget ? (1.0 - hideT) : 1.0;

      // Update mesh transparency & shadow casting during do(hide)
      if (rec.isHideTarget) {
        if (hideT > 0.01) {
          const op = rec.origOpacity * (0.045 + 0.955 * fade);
          rec.mat.transparent = true;
          rec.mat.opacity = op;
          rec.mat.depthWrite = fade > 0.55;
          rec.mesh.castShadow = rec.origCastShadow && fade > 0.35;
          // Fully hide ultra-faint targets at end of do(hide) so floor is 100% spotless
          rec.mesh.visible = !isPC && fade > 0.03;
        } else {
          rec.mat.transparent = rec.origTransparent;
          rec.mat.opacity = rec.origOpacity;
          rec.mat.depthWrite = rec.origDepthWrite;
          rec.mesh.castShadow = rec.origCastShadow;
          rec.mesh.visible = !isPC;
        }
      }

      // Update attached real-surface point cloud opacity
      if (rec.pointsMat) {
        const baseOp = isPC ? 0.98 : (isHybrid ? 0.80 : 0.0);
        rec.pointsMat.uniforms.uOpacity.value = baseOp * (rec.isHideTarget ? (0.04 + 0.96 * fade) : 1.0);
      }

      // Hover emissive accent
      const isHovered = this.hoveredNodeId && (
        rec.logicalId === this.hoveredNodeId ||
        (b.meta.nodes[rec.logicalId] && b.meta.nodes[rec.logicalId].parent_id === this.hoveredNodeId)
      );
      if (rec.mat.emissive) {
        if (isHovered) {
          rec.mat.emissive.set('#3D4EC8');
          rec.mat.emissiveIntensity = 0.26 + Math.sin(elapsed * 5.0) * 0.06;
        } else {
          rec.mat.emissive.copy(rec.origEmissive);
          rec.mat.emissiveIntensity = rec.origEmissiveIntensity;
        }
      }
    }

    // 5. Update vertical parent-child guide lines & 3D tier callout badges during Explode
    if (explodeT > 0.02) {
      b.rootGroup.updateMatrixWorld(true);
      const pts = [];
      const tierLift = [0, 1.38, 2.52, 2.86];
      for (const g of b.guideAnchorNodes) {
        const cx = g.centerW.x;
        const cz = g.centerW.z;
        const y0 = g.tier === 1 ? g.floorY : (g.centerW.y + tierLift[1] * explodeT);
        const y1 = g.tier === 1 ? (g.floorY + tierLift[1] * explodeT) : (g.centerW.y + tierLift[2] * explodeT);
        pts.push(cx, y0, cz, cx, y1, cz);
      }
      this.guideGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      this.guideMat.opacity = explodeT * 0.34;
      this.guideLines.visible = true;
    } else {
      this.guideLines.visible = false;
    }

    this.updateTierBadges(explodeT);
  }

  updateTierBadges(explodeT) {
    if (!this.tierBadges.length || !this.activeBundle) return;
    const h = this.canvas.clientHeight || 580;

    // Anchor L2-L3 (top), L1 (middle), L0 (bottom) cleanly on the left flank so exploded 3D geometry stays unobstructed!
    const topPositions = [
      Math.round(h * 0.52), // L0 Closed Room Shell
      Math.round(h * 0.34), // L1 Hollow Carcasses
      Math.round(h * 0.16), // L2-L3 Kinematic Parts & Props
    ];

    this.tierBadges.forEach((tb, idx) => {
      if (explodeT < 0.12) {
        tb.el.style.opacity = '0';
        return;
      }
      const xSlide = 18 - (1 - explodeT) * 14;
      const yTarget = topPositions[idx];
      tb.el.style.transform = `translate3d(${xSlide.toFixed(1)}px, ${yTarget}px, 0)`;
      tb.el.style.opacity = String(THREE.MathUtils.clamp((explodeT - 0.12) * 1.45, 0, 0.96));
    });
  }

  buildHoverPayload(pickedId, b) {
    const mNode = b.meta.nodes[pickedId];
    const tier = b.tierById.get(pickedId) ?? 1;
    const chain = [];
    let curId = pickedId;
    while (curId && b.meta.nodes[curId]) {
      chain.unshift(curId);
      curId = b.meta.nodes[curId].parent_id;
    }

    const tUi = ui();
    const tierLabel = tUi.raycastTier(tier);
    const artSpec = b.cfg.articulations.find((a) => a.id === pickedId);
    const jointDesc = tUi.raycastJoint(artSpec, mNode.size, mNode.depth);
    const childCount = Object.values(b.meta.nodes).filter((n) => n.parent_id === pickedId).length;
    const parentNice = mNode.parent_id ? formatNiceName(mNode.parent_id) : '';
    const note = tUi.raycastNote(formatNiceName(pickedId), childCount, parentNice);

    return {
      id: pickedId,
      level: tierLabel,
      path: chain.join(' → '),
      joint: jointDesc,
      note,
    };
  }

  // ==========================================================================
  // LIVE 3D RAYCAST SUBTREE PROBE
  // ==========================================================================
  performRaycast() {
    if (!this.activeBundle || !this.pointerInside || this.isDragging) return;
    const b = this.activeBundle;

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(b.allMeshes, false);

    let pickedId = null;
    for (const hit of hits) {
      if (!hit.object.visible) continue;
      // Check visibility up ancestor chain
      let vis = true;
      let cur = hit.object;
      while (cur) {
        if (!cur.visible) { vis = false; break; }
        cur = cur.parent;
      }
      if (!vis) continue;
      pickedId = hit.object.userData.logicalId;
      break;
    }

    if (pickedId !== this.hoveredNodeId) {
      this.hoveredNodeId = pickedId;
      if (pickedId && b.nodeMap.has(pickedId)) {
        const obj = b.nodeMap.get(pickedId);
        this.hoverBox.setFromObject(obj);
        if (!this.hoverBox.isEmpty()) {
          this.hoverBoxHelper.visible = true;
        }

        if (this.options.onNodeHover) {
          this.options.onNodeHover(this.buildHoverPayload(pickedId, b));
        }
      } else {
        this.hoverBoxHelper.visible = false;
        if (this.options.onNodeHover) {
          this.options.onNodeHover(null);
        }
      }
    } else if (pickedId && this.hoverBoxHelper.visible && b.nodeMap.has(pickedId)) {
      // Keep hover bounding box glued during door/drawer/explode motion
      this.hoverBox.setFromObject(b.nodeMap.get(pickedId));
    }
  }

  // ==========================================================================
  // EVENTS & RENDER LOOP
  // ==========================================================================
  bindEvents() {
    this._onResize = () => this.handleResize();
    window.addEventListener('resize', this._onResize, { passive: true });

    this._onPointerMove = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.pointerInside = true;
    };
    this._onPointerLeave = () => {
      this.pointerInside = false;
      this.hoveredNodeId = null;
      if (this.hoverBoxHelper) this.hoverBoxHelper.visible = false;
      if (this.options.onNodeHover) this.options.onNodeHover(null);
    };
    this.canvas.addEventListener('pointermove', this._onPointerMove, { passive: true });
    this.canvas.addEventListener('pointerleave', this._onPointerLeave, { passive: true });

    if ('IntersectionObserver' in window) {
      this._io = new IntersectionObserver(
        (entries) => {
          this.isVisible = entries[0] ? entries[0].isIntersecting : true;
        },
        { threshold: 0.01 }
      );
      this._io.observe(this.canvas);
    }
  }

  handleResize() {
    if (!this.canvas || this.disposed) return;
    const parent = this.canvas.parentElement;
    const w = (parent ? parent.clientWidth : 960) || 960;
    const h = this.canvas.clientHeight || (parent ? parent.clientHeight : 560) || 560;
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    if (this.pointUniforms) {
      this.pointUniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);
    }
  }

  animate() {
    if (this.disposed) return;
    requestAnimationFrame(() => this.animate());
    if (!this.isVisible) return;

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;
    this.pointUniforms.uTime.value = elapsed;

    // Optional Auto-Cycle Tour
    if (this.autoTour && this.activeBundle) {
      this.autoTourTimer += dt;
      if (this.autoTourTimer > 5.4) {
        this.autoTourTimer = 0;
        const order = ['assembled', 'hide', 'move', 'explode'];
        const next = order[(order.indexOf(this.mode) + 1) % order.length];
        this.setMode(next, { animateCamera: true });
      }
    }

    // Smooth camera preset easing
    if (this.camLerp) {
      this.camLerp.elapsed += dt;
      const t = Math.min(1, this.camLerp.elapsed / this.camLerp.duration);
      const s = 1 - Math.pow(1 - t, 3);
      this.camera.position.lerpVectors(this.camLerp.startPos, this.camLerp.endPos, s);
      this.controls.target.lerpVectors(this.camLerp.startTarget, this.camLerp.endTarget, s);
      if (t >= 1) this.camLerp = null;
    } else if (this.autoOrbit && !this.isDragging) {
      // Gentle showcase turntable orbit around target
      const offset = this.camera.position.clone().sub(this.controls.target);
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), dt * 0.22);
      this.camera.position.copy(this.controls.target).add(offset);
    }

    this.controls.update();
    this.updateSceneAnimations(dt, elapsed);

    // Throttled hover raycast (every ~2 frames for butter-smooth 60 FPS)
    this._frame = (this._frame || 0) + 1;
    if (this._frame % 2 === 0) {
      this.performRaycast();
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    window.removeEventListener('resize', this._onResize);
    this.canvas.removeEventListener('pointermove', this._onPointerMove);
    this.canvas.removeEventListener('pointerleave', this._onPointerLeave);
    if (this._io) this._io.disconnect();
    if (this.envRT) this.envRT.dispose();
    this.controls.dispose();
    this.renderer.dispose();
  }
}
