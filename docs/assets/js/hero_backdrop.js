/**
 * WorldHarness V2 — Full-Bleed Dynamic Artistic Hero Backdrop
 *
 * Figure-1 Aesthetic: Crisp Ivory / Ice-Periwinkle / Royal Iris-Indigo (#3D4EC8) / Deep Ink (#161B33)
 * Renders an architectural multi-view light-field featuring:
 *  - Calibrated camera frustum trajectory ring {K_i, T_i} with crisp wireframes, translucent sensor quads & metric sightlines
 *  - Coherent braided 3D parametric wave-ribbon micro-particles (custom GLSL crisp fine points, zero blobby dots)
 *  - Sweeping epipolar / metric ray streamlines with traveling luminous pulses
 *  - Subtle architectural floor datum grid, calibration rings & flanking SE(3) proxy wireframes
 *  - Smooth damped mouse parallax & automatic off-screen pause
 */

import * as THREE from 'three';

export class HeroBackdropStage {
  constructor(canvas) {
    this.canvas = canvas;
    this.disposed = false;
    this.isVisible = true;
    this.forcePaused = false;
    this.transitionProgress = 0;
    this.smoothTransition = 0;
    this.mouseNdc = { x: 0, y: 0 };
    this.smoothMouse = { x: 0, y: 0 };
    this.clock = new THREE.Clock();

    this.initRenderer();
    this.initScene();
    this.buildArchitecturalGrid();
    this.buildCameraFrustumRing();
    this.buildMetricStreamlines();
    this.buildSculptedWaveParticles();
    this.bindEvents();
    this.handleResize();
    this.animate();
  }

  setTransitionProgress(p) {
    this.transitionProgress = Math.max(0, Math.min(1, Number(p) || 0));
  }

  setActive(active) {
    const nextPaused = !active;
    if (this.forcePaused && !nextPaused) {
      this.forcePaused = false;
      this.clock.getDelta(); // avoid large dt spike on resume
    } else {
      this.forcePaused = nextPaused;
    }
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
  }

  initScene() {
    this.scene = new THREE.Scene();

    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(40, w / Math.max(1, h), 0.1, 140);
    this.baseCamPos = new THREE.Vector3(0, 2.25, 16.4);
    this.camera.position.copy(this.baseCamPos);
    this.camera.lookAt(0, -0.15, 0);

    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);
  }

  /**
   * Subtle perspective architectural floor datum & concentric calibration rings
   */
  buildArchitecturalGrid() {
    const gridGroup = new THREE.Group();
    gridGroup.position.y = -4.15;

    const size = 28;
    const step = 1.85;
    const positions = [];
    const alphas = [];

    for (let x = -size; x <= size; x += step) {
      const segs = 22;
      for (let i = 0; i < segs; i++) {
        const z0 = -size + (i / segs) * (2 * size);
        const z1 = -size + ((i + 1) / segs) * (2 * size);
        const r0 = Math.hypot(x, z0) / size;
        const r1 = Math.hypot(x, z1) / size;
        const a0 = Math.max(0, 1 - r0 * r0 * 1.18) * (0.30 + 0.70 * Math.min(1, Math.hypot(x, z0) / 5.5));
        const a1 = Math.max(0, 1 - r1 * r1 * 1.18) * (0.30 + 0.70 * Math.min(1, Math.hypot(x, z1) / 5.5));
        positions.push(x, 0, z0, x, 0, z1);
        alphas.push(a0, a1);
      }
    }
    for (let z = -size; z <= size; z += step) {
      const segs = 22;
      for (let i = 0; i < segs; i++) {
        const x0 = -size + (i / segs) * (2 * size);
        const x1 = -size + ((i + 1) / segs) * (2 * size);
        const r0 = Math.hypot(x0, z) / size;
        const r1 = Math.hypot(x1, z) / size;
        const a0 = Math.max(0, 1 - r0 * r0 * 1.18) * (0.30 + 0.70 * Math.min(1, Math.hypot(x0, z) / 5.5));
        const a1 = Math.max(0, 1 - r1 * r1 * 1.18) * (0.30 + 0.70 * Math.min(1, Math.hypot(x1, z) / 5.5));
        positions.push(x0, 0, z, x1, 0, z);
        alphas.push(a0, a1);
      }
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('aAlpha', new THREE.Float32BufferAttribute(alphas, 1));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uColor: { value: new THREE.Color('#4B5CC4') },
        uOpacity: { value: 0.44 },
      },
      vertexShader: `
        attribute float aAlpha;
        varying float vAlpha;
        void main() {
          vAlpha = aAlpha;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying float vAlpha;
        void main() {
          gl_FragColor = vec4(uColor, vAlpha * uOpacity);
        }
      `,
    });

    gridGroup.add(new THREE.LineSegments(geom, mat));

    // Concentric calibration datum arcs + subtle radial tick marks
    const ringRadii = [5.4, 9.2, 13.0];
    ringRadii.forEach((rad, idx) => {
      const pts = [];
      const N = 128;
      for (let i = 0; i <= N; i++) {
        const th = (i / N) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(th) * rad, 0.02, Math.sin(th) * rad * 0.70));
      }
      const rGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const rMat = new THREE.LineBasicMaterial({
        color: idx === 1 ? 0x3442b0 : 0x6273d9,
        transparent: true,
        opacity: idx === 1 ? 0.48 : 0.28,
      });
      gridGroup.add(new THREE.Line(rGeo, rMat));
    });

    this.gridGroup = gridGroup;
    this.worldGroup.add(gridGroup);
  }

  /**
   * Calibrated Multi-View Camera Frustum Trajectory Ring {K_i, T_i}
   * Crisp architectural frustums orbiting cleanly around the periphery
   */
  buildCameraFrustumRing() {
    this.frustumGroup = new THREE.Group();
    this.frustums = [];
    this.camCount = 12;

    // Primary smooth orbital camera spline
    const orbitPts = [];
    const orbitSteps = 180;
    for (let i = 0; i <= orbitSteps; i++) {
      const t = (i / orbitSteps) * Math.PI * 2;
      orbitPts.push(this.evalOrbitPoint(t));
    }
    const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPts);
    const orbitMat = new THREE.LineBasicMaterial({
      color: 0x3d4ec8,
      transparent: true,
      opacity: 0.34,
    });
    this.frustumGroup.add(new THREE.Line(orbitGeo, orbitMat));

    // Secondary outer elevation calibration arc sweeping through the upper navbar zone
    const outerPts = [];
    for (let i = 0; i <= orbitSteps; i++) {
      const t = (i / orbitSteps) * Math.PI * 2;
      const p = this.evalOrbitPoint(t);
      outerPts.push(new THREE.Vector3(p.x * 1.15, p.y * 1.24 + 1.42, p.z * 1.10));
    }
    const outerGeo = new THREE.BufferGeometry().setFromPoints(outerPts);
    const outerMat = new THREE.LineBasicMaterial({
      color: 0x6273d9,
      transparent: true,
      opacity: 0.28,
    });
    this.frustumGroup.add(new THREE.Line(outerGeo, outerMat));

    // Crisp camera frustum geometry (pointing along -Z in local camera frame)
    const fw = 0.56;
    const fh = 0.37;
    const fd = 0.86;
    const fVerts = new Float32Array([
      0, 0, 0, -fw, fh, -fd,
      0, 0, 0,  fw, fh, -fd,
      0, 0, 0,  fw, -fh, -fd,
      0, 0, 0, -fw, -fh, -fd,
      -fw, fh, -fd,  fw, fh, -fd,
       fw, fh, -fd,  fw, -fh, -fd,
       fw, -fh, -fd, -fw, -fh, -fd,
      -fw, -fh, -fd, -fw, fh, -fd,
      // crisp optical axis reticle & up-chevron
      -0.14, fh + 0.05, -fd, 0, fh + 0.19, -fd,
       0, fh + 0.19, -fd, 0.14, fh + 0.05, -fd,
      -0.08, 0, -fd, 0.08, 0, -fd,
       0, -0.08, -fd, 0, 0.08, -fd,
    ]);
    const frustumWireGeo = new THREE.BufferGeometry();
    frustumWireGeo.setAttribute('position', new THREE.BufferAttribute(fVerts, 3));

    const sensorPlaneGeo = new THREE.PlaneGeometry(fw * 1.96, fh * 1.96);
    const centerDotGeo = new THREE.SphereGeometry(0.068, 12, 12);

    // Subtle extended metric projection rays converging inward
    const rayVerts = new Float32Array([
      -fw, fh, -fd,  -fw * 3.0, fh * 3.0, -fd * 4.2,
       fw, fh, -fd,   fw * 3.0, fh * 3.0, -fd * 4.2,
       fw, -fh, -fd,  fw * 3.0, -fh * 3.0, -fd * 4.2,
      -fw, -fh, -fd, -fw * 3.0, -fh * 3.0, -fd * 4.2,
    ]);
    const rayGeo = new THREE.BufferGeometry();
    rayGeo.setAttribute('position', new THREE.BufferAttribute(rayVerts, 3));

    for (let i = 0; i < this.camCount; i++) {
      const camNode = new THREE.Group();
      const baseAngle = (i / this.camCount) * Math.PI * 2;

      const wireMat = new THREE.LineBasicMaterial({
        color: i % 3 === 0 ? 0x161b33 : 0x3442b0,
        transparent: true,
        opacity: 0.85,
      });
      camNode.add(new THREE.LineSegments(frustumWireGeo, wireMat));

      const planeMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x3d4ec8 : 0x6475de,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const plane = new THREE.Mesh(sensorPlaneGeo, planeMat);
      plane.position.z = -fd;
      camNode.add(plane);

      const dotMat = new THREE.MeshBasicMaterial({
        color: 0x3442b0,
        transparent: true,
        opacity: 0.96,
      });
      camNode.add(new THREE.Mesh(centerDotGeo, dotMat));

      const rayMat = new THREE.LineBasicMaterial({
        color: 0x4859c8,
        transparent: true,
        opacity: 0.25,
      });
      camNode.add(new THREE.LineSegments(rayGeo, rayMat));

      this.frustumGroup.add(camNode);
      this.frustums.push({
        group: camNode,
        baseAngle,
        wireMat,
        planeMat,
        rayMat,
        dotMat,
      });
    }

    this.buildFlankingArchitecturalProxies();
    this.worldGroup.add(this.frustumGroup);
  }

  /**
   * Architectural SE(3) hierarchical proxy wireframes framing the left & right flanks
   */
  buildFlankingArchitecturalProxies() {
    const proxySpecs = [
      { pos: [-7.6, -1.45, -1.8], size: [2.25, 1.50, 1.55], rotY: 0.36, color: 0x3442b0, op: 0.56 },
      { pos: [-6.5, -0.52, -1.5], size: [0.92, 0.78, 0.80], rotY: 0.36, color: 0x161b33, op: 0.48 },
      { pos: [-8.5, 1.65, -3.1], size: [1.45, 1.95, 1.05], rotY: 0.28, color: 0x3d4ec8, op: 0.46 },
      { pos: [7.8, -1.25, -1.8], size: [2.35, 1.68, 1.40], rotY: -0.38, color: 0x3442b0, op: 0.56 },
      { pos: [6.8, 0.55, -1.5], size: [1.10, 1.18, 0.86], rotY: -0.38, color: 0x161b33, op: 0.48 },
      { pos: [8.8, 1.75, -3.2], size: [1.65, 1.02, 1.20], rotY: -0.30, color: 0x3d4ec8, op: 0.46 },
    ];

    this.proxyMeshes = [];
    proxySpecs.forEach((sp, idx) => {
      const box = new THREE.BoxGeometry(sp.size[0], sp.size[1], sp.size[2]);
      const edges = new THREE.EdgesGeometry(box);
      const lineMat = new THREE.LineBasicMaterial({
        color: sp.color,
        transparent: true,
        opacity: sp.op,
      });
      const wire = new THREE.LineSegments(edges, lineMat);
      wire.position.set(sp.pos[0], sp.pos[1], sp.pos[2]);
      wire.rotation.y = sp.rotY;
      wire.userData = { baseY: sp.pos[1], phase: idx * 1.13, rotY: sp.rotY };

      const faceMat = new THREE.MeshBasicMaterial({
        color: sp.color,
        transparent: true,
        opacity: sp.op * 0.14,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      wire.add(new THREE.Mesh(box, faceMat));

      // Tiny crisp local SE(3) triad axes at corner
      const axisLen = 0.36;
      const axVerts = new Float32Array([
        0, 0, 0, axisLen, 0, 0,
        0, 0, 0, 0, axisLen, 0,
        0, 0, 0, 0, 0, axisLen,
      ]);
      const axGeo = new THREE.BufferGeometry();
      axGeo.setAttribute('position', new THREE.BufferAttribute(axVerts, 3));
      const axLines = new THREE.LineSegments(
        axGeo,
        new THREE.LineBasicMaterial({ color: 0x3d4ec8, transparent: true, opacity: 0.5 })
      );
      axLines.position.set(-sp.size[0] * 0.5, -sp.size[1] * 0.5, sp.size[2] * 0.5);
      wire.add(axLines);

      this.worldGroup.add(wire);
      this.proxyMeshes.push(wire);
    });
  }

  evalOrbitPoint(theta) {
    const rx = 10.7;
    const rz = 6.2;
    const x = Math.cos(theta) * rx;
    const z = Math.sin(theta) * rz - 1.4;
    const y = Math.sin(theta * 2.0 + 0.45) * 2.15 + Math.cos(theta) * 0.78 + 0.30;
    return new THREE.Vector3(x, y, z);
  }

  /**
   * Sweeping epipolar / metric ray streamlines curving gracefully across full 100vh (including top bar)
   */
  buildMetricStreamlines() {
    const streamGroup = new THREE.Group();
    const numStreams = 26;
    const ptsPerStream = 72;

    const positions = [];
    const progress = [];
    const streamIds = [];

    for (let s = 0; s < numStreams; s++) {
      const frac = s / numStreams;
      const side = s % 2 === 0 ? -1 : 1;
      const yBase = -4.2 + frac * 9.5;
      const zBase = -4.8 + ((s * 1.41) % 5.6);
      const ampY = 0.65 + (s % 4) * 0.28;
      const ampZ = 1.3 + (s % 3) * 0.55;
      const xSpan = 17.4;

      for (let i = 0; i < ptsPerStream - 1; i++) {
        const u0 = i / (ptsPerStream - 1);
        const u1 = (i + 1) / (ptsPerStream - 1);

        const evalPt = (u) => {
          const x = (u - 0.5) * 2.0 * xSpan * side;
          const centerDip = Math.exp(-Math.pow((u - 0.5) * 3.0, 2));
          const y = yBase + Math.sin(u * Math.PI * 2.0 + s * 0.65) * ampY + (yBase >= 0 ? 1.25 : -1.25) * centerDip;
          const z = zBase - centerDip * 3.0 + Math.cos(u * Math.PI * 1.7 + s * 0.5) * ampZ;
          return [x, y, z];
        };

        const p0 = evalPt(u0);
        const p1 = evalPt(u1);
        positions.push(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2]);
        progress.push(u0, u1);
        streamIds.push(frac, frac);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('aProgress', new THREE.Float32BufferAttribute(progress, 1));
    geo.setAttribute('aStreamId', new THREE.Float32BufferAttribute(streamIds, 1));

    this.streamUniforms = {
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color('#3D4EC8') },
      uColorB: { value: new THREE.Color('#8A9BE8') },
    };

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: this.streamUniforms,
      vertexShader: `
        attribute float aProgress;
        attribute float aStreamId;
        uniform float uTime;
        varying float vProg;
        varying float vSid;
        varying vec2 vNdc;

        void main() {
          vProg = aProgress;
          vSid = aStreamId;
          vec3 pos = position;
          pos.y += sin(aProgress * 6.2831 + uTime * 0.58 + aStreamId * 12.0) * 0.14;
          vec4 clip = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          vNdc = clip.xy / max(0.001, clip.w);
          gl_Position = clip;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        varying float vProg;
        varying float vSid;
        varying vec2 vNdc;

        void main() {
          float edgeFade = sin(vProg * 3.14159265);
          float pulsePos = fract(uTime * 0.13 + vSid * 1.73);
          float dPulse = abs(vProg - pulsePos);
          dPulse = min(dPulse, 1.0 - dPulse);
          float pulse = exp(-dPulse * 16.0);

          vec2 cDist = vec2(vNdc.x * 0.80, (vNdc.y + 0.02) * 1.24);
          float centerClear = smoothstep(0.28, 0.72, length(cDist));

          vec3 col = mix(uColorB, uColorA, pulse * 0.88 + 0.22);
          float alpha = edgeFade * (0.20 + 0.56 * pulse) * (0.18 + 0.82 * centerClear);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    streamGroup.add(new THREE.LineSegments(geo, mat));
    this.worldGroup.add(streamGroup);
  }

  /**
   * Sculptural Fine Architectural Micro-Particle Field (Braided Wave Ribbons + Topographic Contours)
   * Crisp fine laser-scan point sizes (1.8px - 6.8px), zero blobby polka dots!
   */
  buildSculptedWaveParticles() {
    const positions = [];
    const colors = [];
    const sizes = [];
    const seeds = [];

    const palette = [
      new THREE.Color('#161B33'), // Deep Ink anchor micro-points
      new THREE.Color('#3442B0'), // Deep Iris
      new THREE.Color('#3D4EC8'), // Royal Iris-Indigo
      new THREE.Color('#6475DE'), // Cornflower Periwinkle
      new THREE.Color('#95A5EC'), // Airy Mist Periwinkle
    ];

    let s = 20270319;
    const rand = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };

    const pushPt = (x, y, z, sz, colIdx) => {
      positions.push(x, y, z);
      const c = palette[colIdx];
      colors.push(c.r, c.g, c.b);
      sizes.push(sz);
      seeds.push(rand() * Math.PI * 2, 0.45 + rand() * 0.75, rand());
    };

    // 1. Sculpted Silk-Like Topographic Wave Ribbons (upper canopy through top bar + lower floor flow bands)
    const ribbonBands = 30;
    const ptsPerBand = 112;
    for (let b = 0; b < ribbonBands; b++) {
      const bf = b / (ribbonBands - 1);
      const isUpper = b >= ribbonBands / 2;
      const localF = isUpper ? (b - ribbonBands / 2) / (ribbonBands / 2) : b / (ribbonBands / 2);
      const zBase = -8.5 + localF * 12.5;
      const yBase = isUpper ? (2.68 + localF * 3.05) : (-2.42 - localF * 2.15);

      for (let i = 0; i < ptsPerBand; i++) {
        const u = i / (ptsPerBand - 1);
        const x = (u - 0.5) * 29.0;
        const ridge = Math.sin(x * 0.28 + localF * 2.6) * 0.95 + Math.cos(x * 0.16 - zBase * 0.22) * 0.55;
        const y = yBase + ridge * (isUpper ? 0.85 : 1.05);
        const z = zBase + Math.sin(x * 0.20 + bf * 4.0) * 0.75;
        const colIdx = (i % 9 === 0) ? 0 : (localF < 0.45 ? 2 : (localF < 0.75 ? 3 : 4));
        pushPt(x, y, z, 2.0 + (i % 5 === 0 ? 1.5 : rand() * 1.1), colIdx);
      }
    }

    // 2. Fine Orbital Camera-Ring Neural Point Cloud Halo (delicate structured swarm following {K_i, T_i})
    const haloCount = 2600;
    for (let i = 0; i < haloCount; i++) {
      const th = rand() * Math.PI * 2;
      const base = this.evalOrbitPoint(th);
      const radNoise = (rand() - 0.5) * 3.4;
      const angNoise = rand() * Math.PI * 2;
      const x = base.x + Math.cos(angNoise) * radNoise * 1.05;
      const y = base.y + Math.sin(angNoise) * radNoise * 0.85;
      const z = base.z + (rand() - 0.5) * 2.4;
      const colIdx = rand() < 0.14 ? 0 : (rand() < 0.55 ? 2 : (rand() < 0.82 ? 3 : 4));
      pushPt(x, y, z, 1.8 + rand() * 2.4, colIdx);
    }

    // 3. Architectural Point-Cloud Feature Anchors on Flanking SE(3) Proxies
    const anchors = [
      [-7.6, -1.45, -1.8, 2.25, 1.50, 1.55],
      [7.8, -1.25, -1.8, 2.35, 1.68, 1.40],
      [-8.5, 1.65, -3.1, 1.45, 1.95, 1.05],
      [8.8, 1.75, -3.2, 1.65, 1.02, 1.20],
    ];
    anchors.forEach((a) => {
      for (let k = 0; k < 220; k++) {
        // Sample surface faces of each flanking architectural proxy
        const face = Math.floor(rand() * 6);
        let lx = (rand() - 0.5) * a[3];
        let ly = (rand() - 0.5) * a[4];
        let lz = (rand() - 0.5) * a[5];
        if (face === 0) lx = -a[3] * 0.5;
        else if (face === 1) lx = a[3] * 0.5;
        else if (face === 2) ly = -a[4] * 0.5;
        else if (face === 3) ly = a[4] * 0.5;
        else if (face === 4) lz = -a[5] * 0.5;
        else lz = a[5] * 0.5;
        pushPt(a[0] + lx, a[1] + ly, a[2] + lz, 2.1 + rand() * 1.4, k % 4 === 0 ? 1 : 2);
      }
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('aColor', new THREE.Float32BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.Float32BufferAttribute(sizes, 1));
    geo.setAttribute('aSeed', new THREE.Float32BufferAttribute(seeds, 3));

    this.particleUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uMouse: { value: new THREE.Vector2(0, 0) },
    };

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: this.particleUniforms,
      vertexShader: `
        attribute vec3 aColor;
        attribute float aSize;
        attribute vec3 aSeed;
        uniform float uTime;
        uniform float uPixelRatio;
        uniform vec2 uMouse;

        varying vec3 vColor;
        varying float vAlpha;
        varying float vPulse;

        void main() {
          vec3 pos = position;
          float t = uTime * 0.42 * aSeed.y + aSeed.x;

          // Graceful coherent harmonic flow
          pos.y += sin(uTime * 0.55 + pos.x * 0.26 + pos.z * 0.18) * 0.24;
          pos.x += cos(t * 0.65 + pos.z * 0.20) * 0.09;

          // Subtle pointer parallax sway
          pos.x += uMouse.x * (0.30 + aSeed.z * 0.35);
          pos.y += uMouse.y * (0.22 + aSeed.z * 0.28);

          // Traveling radial metric scan pulse
          float scanR = mod(uTime * 2.6, 22.0);
          float distR = length(pos.xz);
          float pulse = exp(-pow((distR - scanR) * 1.0, 2.0));
          vPulse = pulse;

          vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
          float depth = -mvPos.z;
          vec4 clip = projectionMatrix * mvPos;
          vec2 ndc = clip.xy / max(0.001, clip.w);

          // Soft clearing behind the central title & metric card while keeping top navbar band vivid
          vec2 centerVec = vec2(ndc.x * 0.76, (ndc.y + 0.02) * 1.22);
          float cDist = length(centerVec);
          float centerAtten = mix(0.12, 1.0, smoothstep(0.26, 0.74, cDist));

          float depthFade = smoothstep(32.0, 12.0, depth) * smoothstep(2.5, 6.5, depth);

          vColor = mix(aColor, vec3(0.20, 0.26, 0.72), pulse * 0.68);
          vAlpha = (0.58 + 0.34 * aSeed.z + 0.36 * pulse) * centerAtten * depthFade;

          // Keep every particle razor-crisp and visible
          float ptScale = (aSize * 1.25 * (1.0 + 0.35 * pulse)) * uPixelRatio * (14.2 / max(4.5, depth));
          gl_PointSize = clamp(ptScale, 2.0, 8.8);
          gl_Position = clip;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        varying float vPulse;

        void main() {
          vec2 uv = gl_PointCoord - vec2(0.5);
          float d = length(uv);
          if (d > 0.5) discard;

          float core = 1.0 - smoothstep(0.26, 0.5, d);
          float a = core * vAlpha;
          if (a < 0.01) discard;

          gl_FragColor = vec4(vColor, a);
        }
      `,
    });

    this.particles = new THREE.Points(geo, mat);
    this.worldGroup.add(this.particles);
  }

  bindEvents() {
    this._onResize = () => this.handleResize();
    window.addEventListener('resize', this._onResize, { passive: true });

    this._onPointerMove = (e) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      this.mouseNdc.x = ((e.clientX / w) - 0.5) * 2;
      this.mouseNdc.y = -((e.clientY / h) - 0.5) * 2;
    };
    window.addEventListener('pointermove', this._onPointerMove, { passive: true });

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
    const w = (parent ? parent.clientWidth : window.innerWidth) || 1200;
    const h = (parent ? parent.clientHeight : window.innerHeight) || 720;
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    if (this.particleUniforms) {
      this.particleUniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);
    }
  }

  animate() {
    if (this.disposed) return;
    requestAnimationFrame(() => this.animate());
    if (this.forcePaused || !this.isVisible) return;
    this.renderSingleFrame();
  }

  renderSingleFrame() {
    if (this.disposed) return;

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    this.smoothMouse.x += (this.mouseNdc.x - this.smoothMouse.x) * Math.min(1, dt * 3.6);
    this.smoothMouse.y += (this.mouseNdc.y - this.smoothMouse.y) * Math.min(1, dt * 3.6);
    this.smoothTransition += (this.transitionProgress - this.smoothTransition) * Math.min(1, dt * 11.0);

    const tp = this.smoothTransition;
    const camX = this.smoothMouse.x * 1.40 * (1 - tp * 0.5) + Math.sin(elapsed * 0.22) * 0.45;
    const camY = this.baseCamPos.y + this.smoothMouse.y * 0.80 * (1 - tp * 0.5) + Math.cos(elapsed * 0.18) * 0.22 + tp * 1.15;
    const camZ = this.baseCamPos.z + Math.sin(elapsed * 0.15) * 0.30 + tp * 2.85;
    this.camera.position.set(camX, camY, camZ);
    this.camera.lookAt(this.smoothMouse.x * 0.30 * (1 - tp * 0.5), -0.16 + this.smoothMouse.y * 0.15 + tp * 0.45, -1.2);

    const orbitSpeed = 0.055;
    const activePhase = (elapsed * 0.85) % this.camCount;
    const lookTarget = new THREE.Vector3(0, -0.55, -1.4);

    for (let i = 0; i < this.frustums.length; i++) {
      const f = this.frustums[i];
      const th = f.baseAngle + elapsed * orbitSpeed;
      const pos = this.evalOrbitPoint(th);
      f.group.position.copy(pos);
      f.group.lookAt(lookTarget);

      let dist = Math.abs(i - activePhase);
      dist = Math.min(dist, this.camCount - dist);
      const highlight = Math.exp(-dist * dist * 0.9);

      const lateralFactor = Math.min(1, Math.hypot(pos.x / 5.2, Math.max(0, pos.y - 1.1) / 2.2));
      const vis = 0.30 + 0.70 * lateralFactor;

      f.wireMat.opacity = (0.46 + 0.46 * highlight) * vis;
      f.planeMat.opacity = (0.10 + 0.18 * highlight) * vis;
      f.rayMat.opacity = (0.08 + 0.16 * highlight) * vis;
      f.dotMat.opacity = (0.60 + 0.40 * highlight) * vis;
    }

    if (this.proxyMeshes) {
      for (const m of this.proxyMeshes) {
        m.position.y = m.userData.baseY + Math.sin(elapsed * 0.55 + m.userData.phase) * 0.14;
        m.rotation.y = m.userData.rotY + Math.sin(elapsed * 0.30 + m.userData.phase) * 0.05;
      }
    }

    if (this.streamUniforms) this.streamUniforms.uTime.value = elapsed;
    if (this.particleUniforms) {
      this.particleUniforms.uTime.value = elapsed;
      this.particleUniforms.uMouse.value.set(this.smoothMouse.x, this.smoothMouse.y);
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('pointermove', this._onPointerMove);
    if (this._io) this._io.disconnect();
    this.renderer.dispose();
  }
}
