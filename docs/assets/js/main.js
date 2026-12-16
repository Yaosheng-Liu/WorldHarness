/**
 * WorldHarness V2 — Interactive Project Page Controller (Bilingual EN ⇄ 中文)
 */

import { HeroBackdropStage } from './hero_backdrop.js?v=20261217v17';
import { RealSceneStage, REAL_SCENE_CONFIGS } from './real_scene_stage.js?v=20261217v17';
import {
  OBSERVE_ABLATION,
  QUALITATIVE_SCENES,
  EDITING_SCENES,
  CUTAWAY_SCENES,
  PART_AUDITS,
  CONVERGENCE_DATA,
} from './data.js?v=20261217v17';
import {
  initI18n,
  onLangChange,
  isZh,
  ui,
  sceneName,
  OBSERVE_ABLATION_ZH,
  QUALITATIVE_ZH,
  EDITING_ZH,
  CUTAWAY_BADGE_ZH,
  PART_AUDITS_ZH,
  REAL_STAGE_HUD_ZH,
} from './i18n.js?v=20261217v17';

// ============================================================================
// 0. FULL-BLEED COVER BACKDROP, TRANSPARENT→GLASS NAV & SILKY PAGE-TURN ENGINE
// ============================================================================
function createCubicBezier(x1, y1, x2, y2) {
  const sampleX = (t) => (((1 - 3 * x2 + 3 * x1) * t + (3 * x2 - 6 * x1)) * t + 3 * x1) * t;
  const sampleY = (t) => (((1 - 3 * y2 + 3 * y1) * t + (3 * y2 - 6 * y1)) * t + 3 * y1) * t;
  const sampleDX = (t) => (3 * (1 - 3 * x2 + 3 * x1) * t + 2 * (3 * x2 - 6 * x1)) * t + 3 * x1;

  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const err = sampleX(t) - x;
      if (Math.abs(err) < 1e-6) break;
      const dx = sampleDX(t);
      if (Math.abs(dx) < 1e-6) break;
      t -= err / dx;
    }
    if (t < 0 || t > 1 || Number.isNaN(t)) {
      let lo = 0;
      let hi = 1;
      t = x;
      for (let i = 0; i < 12; i++) {
        const cur = sampleX(t);
        if (Math.abs(cur - x) < 1e-6) break;
        if (cur < x) lo = t;
        else hi = t;
        t = 0.5 * (lo + hi);
      }
    }
    return sampleY(Math.max(0, Math.min(1, t)));
  };
}

function initHeroBackdropAndNav() {
  const nav = document.getElementById('site-nav');
  const heroEl = document.getElementById('hero-cover') || document.querySelector('.hero-fullbleed');
  const pageSheet = document.getElementById('page-content-sheet');
  const heroCanvas = document.getElementById('hero-backdrop-canvas');
  const lightboxEl = document.getElementById('figure-lightbox');
  const navSectionLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const trackedSections = navSectionLinks
    .map((a) => ({ link: a, el: document.querySelector(a.getAttribute('href')) }))
    .filter((item) => item.el);

  document.documentElement.classList.add('wh-js-motion');

  let heroStage = null;
  if (heroCanvas) {
    try {
      heroStage = new HeroBackdropStage(heroCanvas);
      window.__whHero = heroStage;
    } catch (err) {
      console.warn('Hero backdrop WebGL fallback:', err);
    }
  }

  // Silky editorial quintic/expo ease-out curve with graceful acceleration and lush mid-turn glide
  const easePageTurn = createCubicBezier(0.38, 0.04, 0.14, 1.0);
  const reducedMotionMq = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };

  const clamp01 = (v) => (v < 0 ? 0 : (v > 1 ? 1 : v));
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);

  let isAnimating = false;
  let animRafId = 0;
  let animWatchdogId = 0;
  let wheelLockUntil = 0;
  let currentCoverP = 0;

  const isLightboxOpen = () => Boolean(lightboxEl && lightboxEl.classList.contains('open'));

  const getHeroBoundary = () => {
    if (pageSheet) return Math.max(1, Math.round(pageSheet.offsetTop));
    if (heroEl) return Math.max(1, Math.round(heroEl.offsetHeight));
    return Math.max(1, window.innerHeight);
  };

  const isCoverMode = () => {
    if (reducedMotionMq.matches) return false;
    if (window.innerWidth <= 720) return false;
    if (!heroEl || !pageSheet) return false;
    const boundary = getHeroBoundary();
    return boundary >= 520 && heroEl.scrollHeight <= window.innerHeight + 18;
  };

  const updateActiveNavLink = (sy) => {
    if (!trackedSections.length) return;
    const probeY = sy + 130;
    let activeHref = null;
    for (const item of trackedSections) {
      const top = item.el.getBoundingClientRect().top + sy;
      if (probeY >= top) activeHref = item.link.getAttribute('href');
    }
    for (const item of trackedSections) {
      item.link.classList.toggle('active-sec', item.link.getAttribute('href') === activeHref);
    }
  };

  const syncCoverVisuals = (overrideY = null) => {
    const sy = overrideY !== null ? overrideY : window.scrollY;
    const heroH = getHeroBoundary();
    const coverMode = isCoverMode();
    const rawP = coverMode ? clamp01(sy / heroH) : (sy > 36 ? 1 : 0);
    currentCoverP = rawP;

    if (nav) {
      const isScrolled = coverMode ? rawP >= 0.34 : sy > 36;
      nav.classList.toggle('scrolled', isScrolled);
    }

    if (heroEl) {
      heroEl.style.setProperty('--cover-p', coverMode ? rawP.toFixed(4) : '0');
      const covered = coverMode && rawP >= 0.995 && !isAnimating;
      heroEl.classList.toggle('hero-covered', covered);
    }

    if (pageSheet) {
      const settled = !coverMode || rawP >= 0.992;
      const lip = (!settled && rawP > 0.002) ? Math.sin(rawP * Math.PI) : 0;
      const stageRev = settled ? 1 : easeOutCubic((rawP - 0.14) / 0.72);
      const cardRev = settled ? 1 : easeOutCubic((rawP - 0.22) / 0.74);
      pageSheet.style.setProperty('--sheet-lip', lip.toFixed(4));
      pageSheet.style.setProperty('--stage-reveal', stageRev.toFixed(4));
      pageSheet.style.setProperty('--stage-card-reveal', cardRev.toFixed(4));
      pageSheet.classList.toggle('sheet-settled', settled);
    }

    if (heroStage) {
      const heroActive = coverMode ? (rawP < 0.995 || isAnimating) : (sy < heroH + 140);
      heroStage.setTransitionProgress(coverMode ? rawP : 0);
      heroStage.setActive(heroActive);
    }

    updateActiveNavLink(sy);
  };

  const cancelTransition = () => {
    if (animRafId) {
      cancelAnimationFrame(animRafId);
      animRafId = 0;
    }
    if (animWatchdogId) {
      clearTimeout(animWatchdogId);
      animWatchdogId = 0;
    }
    isAnimating = false;
  };

  const getTargetYForHash = (hash) => {
    if (!hash || hash === '#top' || hash === '#hero-cover') return 0;
    if (hash === '#interactive-3d') return getHeroBoundary();
    const el = document.querySelector(hash);
    if (!el) return null;
    const rawTop = Math.round(el.getBoundingClientRect().top + window.scrollY - 68);
    return Math.max(getHeroBoundary(), rawTop);
  };

  const animateScrollTo = (targetY, durationMs, hash = null) => {
    cancelTransition();

    const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const clampedTarget = Math.max(0, Math.min(maxY, Math.round(targetY)));
    const startY = window.scrollY;
    const delta = clampedTarget - startY;

    if (Math.abs(delta) < 2) {
      syncCoverVisuals(clampedTarget);
      return;
    }

    if (reducedMotionMq.matches || durationMs <= 0) {
      window.scrollTo({ top: clampedTarget, left: 0, behavior: 'instant' });
      syncCoverVisuals(clampedTarget);
      if (hash && window.history && window.history.replaceState) {
        const nextUrl = hash === '#top' ? `${window.location.pathname}${window.location.search}` : `${window.location.pathname}${window.location.search}${hash}`;
        window.history.replaceState(null, '', nextUrl);
      }
      return;
    }

    // Wake cover immediately before frame 1 when returning upward to Hero
    const heroH = getHeroBoundary();
    if (clampedTarget < heroH && heroEl) {
      heroEl.classList.remove('hero-covered');
      if (heroStage) heroStage.setActive(true);
    }

    isAnimating = true;
    const startTime = performance.now();

    const finishTransition = () => {
      if (!isAnimating) return;
      if (animRafId) {
        cancelAnimationFrame(animRafId);
        animRafId = 0;
      }
      if (animWatchdogId) {
        clearTimeout(animWatchdogId);
        animWatchdogId = 0;
      }
      isAnimating = false;
      wheelLockUntil = performance.now() + 240;
      window.scrollTo({ top: clampedTarget, left: 0, behavior: 'instant' });
      syncCoverVisuals(clampedTarget);
      if (hash && window.history && window.history.replaceState) {
        const nextUrl = hash === '#top'
          ? `${window.location.pathname}${window.location.search}`
          : `${window.location.pathname}${window.location.search}${hash}`;
        window.history.replaceState(null, '', nextUrl);
      }
    };

    // Safety watchdog: guarantees clean completion even if rAF pauses (e.g. backgrounded tab)
    animWatchdogId = setTimeout(finishTransition, durationMs + 140);

    const step = (now) => {
      if (!isAnimating) return;
      const u = clamp01((now - startTime) / durationMs);
      const eased = easePageTurn(u);
      const nextY = startY + delta * eased;

      window.scrollTo({ top: nextY, left: 0, behavior: 'instant' });
      syncCoverVisuals(nextY);

      if (u < 1) {
        animRafId = requestAnimationFrame(step);
      } else {
        finishTransition();
      }
    };

    animRafId = requestAnimationFrame(step);
  };

  const transitionToHash = (hash, customDuration = null) => {
    const targetY = getTargetYForHash(hash);
    if (targetY === null) return;
    const heroH = getHeroBoundary();
    const startY = window.scrollY;
    const crossesCover = (startY < heroH * 0.9 && targetY >= heroH * 0.9)
      || (startY >= heroH * 0.9 && targetY < heroH * 0.9);
    const dist = Math.abs(targetY - startY);
    const duration = customDuration !== null
      ? customDuration
      : (crossesCover
        ? (dist <= heroH * 1.15 ? 960 : Math.min(1060, 960 + Math.round((dist - heroH) * 0.04)))
        : Math.max(740, Math.min(940, 700 + Math.round(dist * 0.08))));
    animateScrollTo(targetY, duration, hash);
  };

  // Intercept internal anchor clicks (bottom arrow, Hero CTAs, Nav links, Brand Logo)
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      if (hash === '#top' || hash === '#hero-cover' || document.querySelector(hash)) {
        e.preventDefault();
        transitionToHash(hash);
      }
    });
  });

  // Never hijack wheel inside Three.js 3D viewport, split sliders, code/table scrollers, or lightbox
  const isInsideProtectedScroller = (target) => {
    if (!target || typeof target.closest !== 'function') return false;
    return Boolean(
      target.closest('#real-scene-canvas, .stage-viewport, .ba-slider, .table-scroll, pre, .lightbox')
    );
  };

  const onWheel = (e) => {
    if (isInsideProtectedScroller(e.target)) return;
    if (!isCoverMode() || e.ctrlKey || e.metaKey || isLightboxOpen()) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.2) return;

    if (isAnimating || performance.now() < wheelLockUntil) {
      e.preventDefault();
      return;
    }

    const sy = window.scrollY;
    const heroH = getHeroBoundary();

    // Gentle downward scroll from full-bleed cover -> silky page turn to #interactive-3d
    if (sy <= 48 && e.deltaY > 6) {
      e.preventDefault();
      transitionToHash('#interactive-3d', 960);
      return;
    }

    // Gentle upward scroll at the top of #interactive-3d -> silky reverse turn back to cover
    if (e.deltaY < -8 && sy > 24 && sy <= heroH + 28) {
      e.preventDefault();
      transitionToHash('#top', 960);
    }
  };

  window.addEventListener('wheel', onWheel, { passive: false });

  // Keyboard page-turn triggers on Cover & at top of Content Page
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || isLightboxOpen()) return;
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (document.activeElement && document.activeElement.isContentEditable)) {
      return;
    }
    if (!isCoverMode()) return;

    const sy = window.scrollY;
    const heroH = getHeroBoundary();

    if (sy <= 48) {
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey && (tag === 'BODY' || document.activeElement === document.getElementById('hero-scroll-btn')))) {
        e.preventDefault();
        transitionToHash('#interactive-3d', 960);
      }
    } else if (e.key === 'Home') {
      e.preventDefault();
      transitionToHash('#top', 960);
    } else if (e.key === 'PageUp' && sy <= heroH + 28) {
      e.preventDefault();
      transitionToHash('#top', 960);
    }
  });

  // Keep visuals smoothly synced on native scrollbar drags / normal scrolling
  window.addEventListener('scroll', () => {
    if (isAnimating) return;
    syncCoverVisuals();
  }, { passive: true });

  window.addEventListener('touchstart', () => {
    if (isAnimating) cancelTransition();
  }, { passive: true });

  window.addEventListener('resize', () => {
    if (heroStage) heroStage.handleResize();
    syncCoverVisuals();
  }, { passive: true });

  // Initial sync (and clean hash handling on page load)
  syncCoverVisuals();
  if (window.location.hash && window.location.hash !== '#top') {
    const initialTarget = getTargetYForHash(window.location.hash);
    if (initialTarget !== null) {
      requestAnimationFrame(() => {
        window.scrollTo({ top: initialTarget, left: 0, behavior: 'instant' });
        syncCoverVisuals(initialTarget);
      });
    }
  }

  window.__whPageTransition = {
    goTo: (hash, dur) => transitionToHash(hash, dur),
    toContent: (dur = 920) => transitionToHash('#interactive-3d', dur),
    toCover: (dur = 920) => transitionToHash('#top', dur),
    getState: () => ({
      scrollY: window.scrollY,
      heroHeight: getHeroBoundary(),
      coverMode: isCoverMode(),
      coverProgress: currentCoverP,
      isAnimating,
      navScrolled: Boolean(nav && nav.classList.contains('scrolled')),
      sheetSettled: Boolean(pageSheet && pageSheet.classList.contains('sheet-settled')),
    }),
  };
}

// ============================================================================
// 1. REAL WORLDHARNESS-MULTI (M2) 3D INTERACTIVE SCENE STAGE
// ============================================================================
function initRealSceneStage() {
  const canvas = document.getElementById('real-scene-canvas');
  if (!canvas) return;

  const hudLevel = document.getElementById('hud-level');
  const hudPath = document.getElementById('hud-path');
  const hudJoint = document.getElementById('hud-joint');
  const hudNote = document.getElementById('hud-note');
  const tierOverlay = document.getElementById('stage-tier-overlay');
  const countBadge = document.getElementById('stage-particle-count');
  const sceneHeading = document.getElementById('stage-scene-heading');
  const loaderEl = document.getElementById('stage-loader');
  const loaderText = document.getElementById('stage-loader-text');

  const sceneButtons = Array.from(document.querySelectorAll('[data-real-scene]'));
  const styleButtons = Array.from(document.querySelectorAll('[data-render-style]'));
  const modeButtons = Array.from(document.querySelectorAll('[data-stage-mode]'));
  const cutawayBtn = document.getElementById('stage-cutaway-btn');
  const orbitBtn = document.getElementById('stage-orbit-btn');
  const autoTourBtn = document.getElementById('stage-autotour-btn');
  const resetBtn = document.getElementById('stage-reset-btn');

  let currentSceneInfo = {
    id: 'green_living',
    title: 'Green Living',
    nodeCount: 256,
    pointCount: 52000,
    hudSummary: REAL_SCENE_CONFIGS.green_living.hudSummary,
  };
  let stage = null;
  let lastLoadingTitle = 'Green Living';

  const getLocalizedHud = (scId, mode) => {
    if (isZh() && REAL_STAGE_HUD_ZH[scId] && REAL_STAGE_HUD_ZH[scId][mode]) {
      return REAL_STAGE_HUD_ZH[scId][mode];
    }
    const enSet = (currentSceneInfo && currentSceneInfo.hudSummary) || REAL_SCENE_CONFIGS.green_living.hudSummary;
    return enSet[mode] || REAL_SCENE_CONFIGS.green_living.hudSummary.assembled;
  };

  const applyDefaultHud = (mode) => {
    const info = getLocalizedHud(currentSceneInfo.id, mode);
    if (hudLevel) hudLevel.textContent = info.level;
    if (hudPath) hudPath.textContent = info.path;
    if (hudJoint) hudJoint.textContent = info.joint;
    if (hudNote) hudNote.textContent = info.note;
  };

  const syncStageChromeLanguage = () => {
    const t = ui();
    if (sceneHeading) {
      sceneHeading.textContent = sceneName(currentSceneInfo.id, currentSceneInfo.title);
    }
    if (countBadge) {
      countBadge.textContent = t.stageCount(
        currentSceneInfo.nodeCount,
        (currentSceneInfo.pointCount / 1000).toFixed(1)
      );
    }
    if (loaderText && loaderEl && !loaderEl.classList.contains('hidden')) {
      loaderText.textContent = t.stageLoading(sceneName(currentSceneInfo.id, lastLoadingTitle));
    }
    if (cutawayBtn && stage) {
      cutawayBtn.textContent = stage.cutawayEnabled ? t.cutawayOn : t.cutawayOff;
    }
    if (orbitBtn && stage) {
      orbitBtn.textContent = stage.autoOrbit ? t.orbitOn : t.orbitOff;
    }
    if (autoTourBtn && stage) {
      autoTourBtn.textContent = stage.autoTour ? t.tourOn : t.tourOff;
    }
    if (stage) {
      stage.refreshLanguage();
      if (!stage.hoveredNodeId) {
        applyDefaultHud(stage.mode);
      }
    } else {
      applyDefaultHud('assembled');
    }
  };

  try {
    stage = new RealSceneStage(canvas, {
      tierOverlayContainer: tierOverlay,
      onLoadProgress: ({ loading, sceneId, title }) => {
        lastLoadingTitle = title;
        if (loaderEl) loaderEl.classList.toggle('hidden', !loading);
        if (loaderText && loading) {
          loaderText.textContent = ui().stageLoading(sceneName(sceneId, title));
        }
      },
      onSceneLoaded: (info) => {
        currentSceneInfo = info;
        syncStageChromeLanguage();
        // Pre-render the loaded GLB immediately even while off-screen below the 100vh cover,
        // so Page 2 glides in with the complete 3D room already painted (zero blank flash).
        if (stage && stage.renderer && stage.scene && stage.camera) {
          stage.handleResize();
          if (stage.controls) stage.controls.update();
          stage.renderer.render(stage.scene, stage.camera);
        }
      },
      onNodeHover: (node) => {
        if (!node) {
          applyDefaultHud(stage ? stage.mode : 'assembled');
          return;
        }
        if (hudLevel) hudLevel.textContent = node.level;
        if (hudPath) hudPath.textContent = node.path;
        if (hudJoint) hudJoint.textContent = node.joint;
        if (hudNote) hudNote.textContent = node.note;
      },
      onModeChange: (mode) => {
        modeButtons.forEach((b) => b.classList.toggle('active', b.dataset.stageMode === mode));
        applyDefaultHud(mode);
      },
      onRenderStyleChange: (style) => {
        styleButtons.forEach((b) => b.classList.toggle('active', b.dataset.renderStyle === style));
      },
    });
    window.__whStage = stage;
  } catch (err) {
    console.warn('Real 3D Scene Stage error:', err);
    if (loaderText) loaderText.textContent = ui().stageUnavailable;
    return;
  }

  sceneButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const sid = btn.dataset.realScene;
      sceneButtons.forEach((b) => b.classList.toggle('active', b === btn));
      stage.setAutoTour(false);
      if (autoTourBtn) {
        autoTourBtn.classList.remove('active');
        autoTourBtn.textContent = ui().tourOff;
      }
      stage.loadScene(sid).catch((e) => console.error('Scene load error:', e));
    });
  });

  styleButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      stage.setRenderStyle(btn.dataset.renderStyle);
    });
  });

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      stage.setAutoTour(false);
      if (autoTourBtn) {
        autoTourBtn.classList.remove('active');
        autoTourBtn.textContent = ui().tourOff;
      }
      stage.setMode(btn.dataset.stageMode);
    });
  });

  if (cutawayBtn) {
    cutawayBtn.addEventListener('click', () => {
      const next = !stage.cutawayEnabled;
      stage.setCutaway(next);
      cutawayBtn.classList.toggle('active', next);
      cutawayBtn.textContent = next ? ui().cutawayOn : ui().cutawayOff;
    });
  }

  if (orbitBtn) {
    orbitBtn.addEventListener('click', () => {
      const next = !stage.autoOrbit;
      stage.setAutoOrbit(next);
      orbitBtn.classList.toggle('active', next);
      orbitBtn.textContent = next ? ui().orbitOn : ui().orbitOff;
    });
  }

  if (autoTourBtn) {
    autoTourBtn.addEventListener('click', () => {
      const next = !stage.autoTour;
      stage.setAutoTour(next);
      autoTourBtn.classList.toggle('active', next);
      autoTourBtn.textContent = next ? ui().tourOn : ui().tourOff;
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => stage.resetView());
  }

  syncStageChromeLanguage();
  onLangChange(() => syncStageChromeLanguage());

  // Optional URL deep-link support (?scene=warm_bedroom&style=pbr&mode=explode)
  const urlParams = new URLSearchParams(window.location.search);
  const initScene = REAL_SCENE_CONFIGS[urlParams.get('scene')] ? urlParams.get('scene') : 'green_living';
  const initStyle = ['pbr', 'hybrid', 'pointcloud'].includes(urlParams.get('style')) ? urlParams.get('style') : null;
  const initMode = ['assembled', 'hide', 'move', 'explode'].includes(urlParams.get('mode')) ? urlParams.get('mode') : null;

  sceneButtons.forEach((b) => b.classList.toggle('active', b.dataset.realScene === initScene));

  stage.loadScene(initScene)
    .then(() => {
      if (initStyle) stage.setRenderStyle(initStyle);
      if (initMode) {
        stage.setMode(initMode, { animateCamera: true });
        if (urlParams.get('snap') === '1') {
          stage.snapAnimations();
        }
      }
    })
    .catch((e) => console.error('Initial scene load error:', e));
}

// ============================================================================
// 2. REUSABLE BEFORE / AFTER SPLIT-CURTAIN SLIDER HELPER
// ============================================================================
function bindSplitSlider(container, initialPct = 50) {
  if (!container) return null;
  const leftClip = container.querySelector('.ba-left-clip');
  const divider = container.querySelector('.ba-divider');
  const handle = container.querySelector('.ba-handle');
  let pct = initialPct;
  let dragging = false;

  const setPct = (val) => {
    pct = Math.max(4, Math.min(96, val));
    if (leftClip) leftClip.style.clipPath = `inset(0 ${(100 - pct).toFixed(2)}% 0 0)`;
    if (divider) divider.style.left = `${pct.toFixed(2)}%`;
    if (handle) handle.style.left = `${pct.toFixed(2)}%`;
  };

  const updateFromEvent = (clientX) => {
    const rect = container.getBoundingClientRect();
    if (rect.width <= 0) return;
    setPct(((clientX - rect.left) / rect.width) * 100);
  };

  container.addEventListener('pointerdown', (e) => {
    dragging = true;
    container.setPointerCapture(e.pointerId);
    updateFromEvent(e.clientX);
  });

  container.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    updateFromEvent(e.clientX);
  });

  const endDrag = () => { dragging = false; };
  container.addEventListener('pointerup', endDrag);
  container.addEventListener('pointercancel', endDrag);

  setPct(initialPct);
  return { setPct };
}

// ============================================================================
// 3. SECTION 2: METHOD TABS + OBSERVE ABLATION + AUDIT TRACE SWITCHER
// ============================================================================
function initMethodSection() {
  // 4-Stage Method Tabs
  const tabBtns = Array.from(document.querySelectorAll('[data-method-tab]'));
  const tabPanels = Array.from(document.querySelectorAll('[data-method-panel]'));
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.methodTab;
      tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
      tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.methodPanel === target));
    });
  });

  // Interactive Figure 3 Observe Proxy Ablation
  const ablPillsHost = document.getElementById('obs-abl-pills');
  const ablImg = document.getElementById('obs-abl-img');
  const ablBadge = document.getElementById('obs-abl-badge');
  const ablDesc = document.getElementById('obs-abl-desc');
  const barSkirt = document.getElementById('omb-skirt-bar');
  const valSkirt = document.getElementById('omb-skirt-val');
  const barBleed = document.getElementById('omb-bleed-bar');
  const valBleed = document.getElementById('omb-bleed-val');
  const barYield = document.getElementById('omb-yield-bar');
  const valYield = document.getElementById('omb-yield-val');

  if (ablPillsHost && ablImg) {
    let activeAblItem = OBSERVE_ABLATION[4];

    const renderAblPillsAndCard = () => {
      const t = ui();
      const zhMap = isZh() ? OBSERVE_ABLATION_ZH : null;

      ablPillsHost.querySelectorAll('.pill-btn').forEach((b) => {
        const id = b.dataset.ablId;
        const base = OBSERVE_ABLATION.find((x) => x.id === id);
        if (base) {
          b.textContent = (zhMap && zhMap[id]) ? zhMap[id].short : base.short;
        }
        b.classList.toggle('active', id === activeAblItem.id);
      });

      const loc = (zhMap && zhMap[activeAblItem.id]) ? zhMap[activeAblItem.id] : activeAblItem;
      ablImg.src = activeAblItem.img;
      ablImg.alt = loc.label;
      if (ablBadge) ablBadge.textContent = loc.badge;
      if (ablDesc) ablDesc.textContent = loc.desc;

      if (activeAblItem.skirt === null) {
        valSkirt.textContent = t.welded;
        barSkirt.style.width = '100%';
        barSkirt.style.background = '#9AA3BE';
        valBleed.textContent = t.fused100;
        barBleed.style.width = '100%';
        barBleed.style.background = '#7E3B52';
        valYield.textContent = t.zeroParts;
        barYield.style.width = '8%';
        barYield.style.background = '#9AA3BE';
      } else {
        valSkirt.textContent = `${activeAblItem.skirt.toFixed(1)}%`;
        barSkirt.style.width = `${(activeAblItem.skirt / 30.0) * 100}%`;
        barSkirt.style.background = activeAblItem.isOurs ? '#3D4EC8' : '#6A7294';

        valBleed.textContent = `${activeAblItem.bleed.toFixed(1)}%`;
        barBleed.style.width = activeAblItem.bleed === 0 ? '3%' : `${(activeAblItem.bleed / 7.0) * 100}%`;
        barBleed.style.background = activeAblItem.bleed === 0 ? '#3D4EC8' : '#7E3B52';

        valYield.textContent = `${activeAblItem.yield.toFixed(1)}%`;
        barYield.style.width = `${activeAblItem.yield}%`;
        barYield.style.background = activeAblItem.isOurs ? '#3D4EC8' : '#525B7A';
      }
    };

    OBSERVE_ABLATION.forEach((item) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pill-btn';
      b.dataset.ablId = item.id;
      b.textContent = item.short;
      b.addEventListener('click', () => {
        activeAblItem = item;
        renderAblPillsAndCard();
      });
      ablPillsHost.appendChild(b);
    });

    renderAblPillsAndCard();
    onLangChange(() => renderAblPillsAndCard());
  }

  // Interactive Trace Switcher in Tab 04 (Art Studio vs Study Carrels)
  const traceBtns = Array.from(document.querySelectorAll('[data-trace-scene]'));
  const traceBoxes = Array.from(document.querySelectorAll('[data-trace-box]'));
  traceBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const sc = btn.dataset.traceScene;
      traceBtns.forEach((b) => b.classList.toggle('active', b === btn));
      traceBoxes.forEach((bx) => {
        bx.style.display = bx.dataset.traceBox === sc ? 'grid' : 'none';
      });
    });
  });
}

// ============================================================================
// 4. SECTION 3: MULTI-SCENE QUALITATIVE COMPARISON & VIDEO SHOWCASE
// ============================================================================
function initQualitativeGallery() {
  const pillsHost = document.getElementById('qual-scene-pills');
  const sliderEl = document.getElementById('qual-ba-slider');
  if (!pillsHost || !sliderEl) return;

  bindSplitSlider(sliderEl, 50);

  const imgLeft = document.getElementById('qual-img-left');
  const imgRight = document.getElementById('qual-img-right');
  const badgeLeft = document.getElementById('qual-badge-left');
  const badgeRight = document.getElementById('qual-badge-right');
  const titleEl = document.getElementById('qual-scene-title');
  const protoEl = document.getElementById('qual-scene-proto');
  const insightEl = document.getElementById('qual-scene-insight');
  const fiveStrip = document.getElementById('qual-five-strip');

  const mcLeftTitle = document.getElementById('mc-left-title');
  const mcRightTitle = document.getElementById('mc-right-title');
  const mcLeftRows = document.getElementById('mc-left-rows');
  const mcRightRows = document.getElementById('mc-right-rows');

  const compareButtons = Array.from(document.querySelectorAll('[data-qual-left]'));
  const backboneButtons = Array.from(document.querySelectorAll('[data-qual-backbone]'));

  let currentScene = QUALITATIVE_SCENES[0];
  let leftMethod = 'single_basic'; // 'ref' | 'dense_tsdf' | 'single_basic' | 'single_tools'
  let backbone = 'astra';

  const buildImgPath = (sc, bb, mKey) => `./assets/qualitative/${sc.prefix}_${bb}_${sc.key}_${mKey}.jpg`;

  const renderMetricRows = (mObj, isScanNet) => {
    const t = ui();
    if (!mObj) {
      return t.gtRows
        .map(([k, v]) => `<div class="mc-row"><span>${k}</span><strong>${v}</strong></div>`)
        .join('');
    }
    const labels = t.metricLabels(isScanNet);
    return `
      <div class="mc-row"><span>${labels[0]}</span><strong>${mObj.ray}</strong></div>
      <div class="mc-row"><span>${labels[1]}</span><strong>${mObj.p2s}</strong></div>
      <div class="mc-row"><span>${labels[2]}</span><strong>${mObj.iou}</strong></div>
      <div class="mc-row"><span>${labels[3]}</span><strong>${mObj.esr}</strong></div>
    `;
  };

  const renderQual = () => {
    const t = ui();
    const sc = currentScene;
    const isSN = sc.dataset === 'scannetpp';
    const bbLabel = backbone === 'astra' ? 'GPT-6-Astra' : 'GPT-6.1-Sol';
    const zhSc = isZh() ? QUALITATIVE_ZH[sc.id] : null;
    const methodNames = t.methodNames;

    pillsHost.querySelectorAll('.scene-pill').forEach((b) => {
      const sid = b.dataset.sceneId;
      const baseSc = QUALITATIVE_SCENES.find((x) => x.id === sid);
      const nameSpan = b.querySelector('.sp-name');
      if (nameSpan && baseSc) {
        nameSpan.textContent = sceneName(baseSc.id, baseSc.name);
      }
      b.classList.toggle('active', sid === sc.id);
    });
    compareButtons.forEach((b) => b.classList.toggle('active', b.dataset.qualLeft === leftMethod));
    backboneButtons.forEach((b) => b.classList.toggle('active', b.dataset.qualBackbone === backbone));

    titleEl.textContent = sceneName(sc.id, sc.name);
    const dsBadge = zhSc ? zhSc.datasetBadge : sc.datasetBadge;
    const proto = zhSc ? zhSc.protocol : sc.protocol;
    protoEl.textContent = `${dsBadge} · ${proto} · ${t.backbonePrefix}: ${bbLabel}`;
    insightEl.textContent = zhSc ? zhSc.highlight : sc.highlight;

    imgLeft.src = buildImgPath(sc, backbone, leftMethod);
    imgRight.src = buildImgPath(sc, backbone, 'harness_tools');
    badgeLeft.textContent = methodNames[leftMethod];
    badgeRight.textContent = `WH-Multi (${bbLabel})`;

    const mSet = sc.metrics[backbone] || sc.metrics.astra;
    mcLeftTitle.textContent = methodNames[leftMethod];
    if (mcRightTitle) mcRightTitle.textContent = t.mcRightTitle;
    mcLeftRows.innerHTML = renderMetricRows(leftMethod === 'ref' ? null : mSet[leftMethod], isSN);
    mcRightRows.innerHTML = renderMetricRows(mSet.harness_tools, isSN);

    // 5-Column synchronized strip
    const cols = ['ref', 'dense_tsdf', 'single_basic', 'single_tools', 'harness_tools'];
    fiveStrip.innerHTML = '';
    cols.forEach((ck) => {
      const div = document.createElement('div');
      const isOurs = ck === 'harness_tools';
      const isSelLeft = ck === leftMethod;
      div.className = `fc-item${isOurs ? ' ours' : ''}${isSelLeft ? ' selected-left' : ''}`;
      div.title = isOurs ? t.stripTipOurs : t.stripTipLeft(methodNames[ck]);
      const cap = ck === 'ref' ? t.stripShortRef : (ck === 'harness_tools' ? t.stripShortOurs : methodNames[ck]);
      div.innerHTML = `
        <img src="${buildImgPath(sc, backbone, ck)}" alt="${methodNames[ck]}" loading="lazy">
        <div class="fc-cap">${cap}</div>
      `;
      if (!isOurs) {
        div.addEventListener('click', () => {
          leftMethod = ck;
          renderQual();
        });
      }
      fiveStrip.appendChild(div);
    });
  };

  QUALITATIVE_SCENES.forEach((sc) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'scene-pill';
    btn.dataset.sceneId = sc.id;
    btn.innerHTML = `<span class="sp-name">${sceneName(sc.id, sc.name)}</span><span class="sp-ds">${sc.dataset === 'scannetpp' ? 'SN++' : 'DL3DV'}</span>`;
    btn.addEventListener('click', () => {
      currentScene = sc;
      renderQual();
    });
    pillsHost.appendChild(btn);
  });

  compareButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      leftMethod = btn.dataset.qualLeft;
      renderQual();
    });
  });

  backboneButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      backbone = btn.dataset.qualBackbone;
      renderQual();
    });
  });

  renderQual();
  onLangChange(() => renderQual());

  // Synchronized DL3DV Video Showcase
  const vidSceneBtns = Array.from(document.querySelectorAll('[data-vid-scene]'));
  const vidOrig = document.getElementById('vid-orig');
  const vidRecon = document.getElementById('vid-recon');
  const vidSyncBtn = document.getElementById('vid-sync-toggle');

  if (vidOrig && vidRecon) {
    const syncVidBtnLabel = () => {
      if (!vidSyncBtn) return;
      vidSyncBtn.textContent = vidOrig.paused ? ui().vidPlay : ui().vidPause;
    };

    const loadVideoScene = (scKey) => {
      vidSceneBtns.forEach((b) => b.classList.toggle('active', b.dataset.vidScene === scKey));
      vidOrig.src = `./assets/videos/${scKey}_original.mp4`;
      vidRecon.src = `./assets/videos/${scKey}_reconstructed.mp4`;
      vidOrig.currentTime = 0;
      vidRecon.currentTime = 0;
      vidOrig.play().catch(() => {});
      vidRecon.play().catch(() => {});
      if (vidSyncBtn) vidSyncBtn.textContent = ui().vidPause;
    };

    vidSceneBtns.forEach((btn) => {
      btn.addEventListener('click', () => loadVideoScene(btn.dataset.vidScene));
    });

    vidOrig.addEventListener('seeking', () => {
      if (Math.abs(vidRecon.currentTime - vidOrig.currentTime) > 0.25) {
        vidRecon.currentTime = vidOrig.currentTime;
      }
    });

    if (vidSyncBtn) {
      syncVidBtnLabel();
      vidSyncBtn.addEventListener('click', () => {
        if (vidOrig.paused) {
          vidRecon.currentTime = vidOrig.currentTime;
          vidOrig.play().catch(() => {});
          vidRecon.play().catch(() => {});
          vidSyncBtn.textContent = ui().vidPause;
        } else {
          vidOrig.pause();
          vidRecon.pause();
          vidSyncBtn.textContent = ui().vidPlay;
        }
      });
      onLangChange(() => syncVidBtnLabel());
    }
  }
}

// ============================================================================
// 5. SECTION 4: COUNTERFACTUAL 3D EDITING & HIERARCHY CUTAWAYS
// ============================================================================
function initEditingAndHierarchy() {
  // Part A: 6-Scene Counterfactual 3D Editing Explorer
  const editPillsHost = document.getElementById('edit-scene-pills');
  const editSlider = document.getElementById('edit-ba-slider');
  const editImgLeft = document.getElementById('edit-img-left');
  const editImgRight = document.getElementById('edit-img-right');
  const editBadgeLeft = document.getElementById('edit-badge-left');
  const editBadgeRight = document.getElementById('edit-badge-right');
  const editStepper = document.getElementById('edit-stepper');
  const editThumbs = document.getElementById('edit-filmstrip');
  const editNote = document.getElementById('edit-stage-note');

  if (editPillsHost && editSlider) {
    const sliderCtrl = bindSplitSlider(editSlider, 38);
    let curScene = EDITING_SCENES[0];
    let curStageIdx = 1; // Default compare (a) Reconstructed vs (b) Object Removal!

    const renderEditing = () => {
      const t = ui();
      const zhEd = isZh() ? EDITING_ZH[curScene.id] : null;

      editPillsHost.querySelectorAll('.scene-pill').forEach((b) => {
        const sid = b.dataset.editScene;
        const baseSc = EDITING_SCENES.find((x) => x.id === sid);
        const nameSpan = b.querySelector('.sp-name');
        if (nameSpan && baseSc) {
          nameSpan.textContent = sceneName(baseSc.id, baseSc.name);
        }
        b.classList.toggle('active', sid === curScene.id);
      });

      const st = curScene.stages[curStageIdx];
      const stLoc = (zhEd && zhEd.stages[curStageIdx]) ? zhEd.stages[curStageIdx] : st;
      const origPath = `./assets/editing/${curScene.id}_orig.jpg`;
      const targetPath = `./assets/editing/${curScene.id}_${st.key}.jpg`;

      editImgLeft.src = origPath;
      editImgRight.src = targetPath;
      editBadgeLeft.textContent = t.editLeftBadge;
      editBadgeRight.textContent = stLoc.title;

      const sName = sceneName(curScene.id, curScene.name);
      const sDs = zhEd ? zhEd.dataset : curScene.dataset;
      const sNodes = zhEd ? zhEd.nodes : curScene.nodes;
      if (editNote) editNote.textContent = `${sName} (${sDs} · ${sNodes})：${stLoc.note}`;

      if (curStageIdx === 0 && sliderCtrl) {
        sliderCtrl.setPct(50);
      }

      editStepper.innerHTML = '';
      editThumbs.innerHTML = '';

      curScene.stages.forEach((s, idx) => {
        const locS = (zhEd && zhEd.stages[idx]) ? zhEd.stages[idx] : s;
        const sb = document.createElement('button');
        sb.type = 'button';
        sb.className = `step-card-btn${idx === curStageIdx ? ' active' : ''}`;
        sb.innerHTML = `<strong>${locS.title}</strong><span>${idx === 0 ? t.editStepSub0 : t.editStepSubN}</span>`;
        sb.addEventListener('click', () => {
          curStageIdx = idx;
          renderEditing();
        });
        editStepper.appendChild(sb);

        const th = document.createElement('div');
        th.className = `ef-thumb${idx === curStageIdx ? ' active' : ''}`;
        th.innerHTML = `
          <img src="./assets/editing/${curScene.id}_${s.key}.jpg" alt="${locS.title}" loading="lazy">
          <div>${locS.title}</div>
        `;
        th.addEventListener('click', () => {
          curStageIdx = idx;
          renderEditing();
        });
        editThumbs.appendChild(th);
      });
    };

    EDITING_SCENES.forEach((sc) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'scene-pill';
      b.dataset.editScene = sc.id;
      b.innerHTML = `<span class="sp-name">${sceneName(sc.id, sc.name)}</span><span class="sp-ds">${sc.dataset.includes('ScanNet') ? 'SN++' : 'DL3DV'}</span>`;
      b.addEventListener('click', () => {
        curScene = sc;
        curStageIdx = 1;
        renderEditing();
      });
      editPillsHost.appendChild(b);
    });

    renderEditing();
    onLangChange(() => renderEditing());
  }

  // Part B: 6-Scene Bird's-Eye 3D Cutaway Assemble <-> Explode Toggle
  const cutSceneHost = document.getElementById('cutaway-scene-pills');
  const cutImgAssembled = document.getElementById('cutaway-img-assembled');
  const cutImgExploded = document.getElementById('cutaway-img-exploded');
  const cutBadge = document.getElementById('cutaway-badge');
  const cutStateBtns = Array.from(document.querySelectorAll('[data-cutaway-mode]'));

  if (cutSceneHost && cutImgAssembled && cutImgExploded) {
    let curCut = CUTAWAY_SCENES[0];
    let isExploded = true;

    const renderCutaway = () => {
      const t = ui();
      cutSceneHost.querySelectorAll('.pill-btn').forEach((b) => {
        const cid = b.dataset.cutId;
        const baseC = CUTAWAY_SCENES.find((x) => x.id === cid);
        if (baseC) b.textContent = sceneName(baseC.id, baseC.name);
        b.classList.toggle('active', cid === curCut.id);
      });
      cutStateBtns.forEach((b) => {
        b.classList.toggle('active', (b.dataset.cutawayMode === 'exploded') === isExploded);
      });
      cutImgAssembled.src = `./assets/hierarchy/${curCut.id}_assembled.jpg`;
      cutImgExploded.src = `./assets/hierarchy/${curCut.id}_exploded.jpg`;
      cutImgExploded.style.opacity = isExploded ? '1' : '0';
      const badgePrefix = (isZh() && CUTAWAY_BADGE_ZH[curCut.id]) ? CUTAWAY_BADGE_ZH[curCut.id] : curCut.badge;
      cutBadge.textContent = `${badgePrefix} · ${isExploded ? t.cutawayExploded : t.cutawayAssembled}`;
    };

    CUTAWAY_SCENES.forEach((c) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pill-btn';
      b.dataset.cutId = c.id;
      b.textContent = sceneName(c.id, c.name);
      b.addEventListener('click', () => {
        curCut = c;
        renderCutaway();
      });
      cutSceneHost.appendChild(b);
    });

    cutStateBtns.forEach((b) => {
      b.addEventListener('click', () => {
        isExploded = b.dataset.cutawayMode === 'exploded';
        renderCutaway();
      });
    });

    renderCutaway();
    onLangChange(() => renderCutaway());
  }

  // Part C: Shared-Camera Part Separation Audit Switcher
  const auditPillsHost = document.getElementById('audit-target-pills');
  const auditGrid = document.getElementById('audit-3col-grid');
  if (auditPillsHost && auditGrid) {
    let activeAudit = PART_AUDITS[0];

    const renderAudit = () => {
      const t = ui();
      const zhMap = isZh() ? PART_AUDITS_ZH : null;

      auditPillsHost.querySelectorAll('.pill-btn').forEach((b) => {
        const aid = b.dataset.auditId;
        const baseA = PART_AUDITS.find((x) => x.id === aid);
        if (baseA) {
          b.textContent = (zhMap && zhMap[aid]) ? zhMap[aid].shortTitle : baseA.title.split(' (')[0];
        }
        b.classList.toggle('active', aid === activeAudit.id);
      });

      const zhItem = zhMap ? zhMap[activeAudit.id] : null;
      const cols = t.auditCols;
      auditGrid.innerHTML = `
        <div class="audit-col">
          <img src="${activeAudit.direct.img}" alt="${cols[0]}">
          <div class="ac-info">
            <strong>${cols[0]}</strong>
            <span>${zhItem ? zhItem.directTag : activeAudit.direct.tag}</span>
          </div>
        </div>
        <div class="audit-col">
          <img src="${activeAudit.single.img}" alt="${cols[1]}">
          <div class="ac-info">
            <strong>${cols[1]}</strong>
            <span>${zhItem ? zhItem.singleTag : activeAudit.single.tag}</span>
          </div>
        </div>
        <div class="audit-col ours">
          <img src="${activeAudit.multi.img}" alt="${cols[2]}">
          <div class="ac-info">
            <strong>${cols[2]}</strong>
            <span>${zhItem ? zhItem.multiTag : activeAudit.multi.tag}</span>
          </div>
        </div>
      `;
    };

    PART_AUDITS.forEach((item) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pill-btn';
      b.dataset.auditId = item.id;
      b.textContent = item.title.split(' (')[0];
      b.addEventListener('click', () => {
        activeAudit = item;
        renderAudit();
      });
      auditPillsHost.appendChild(b);
    });

    renderAudit();
    onLangChange(() => renderAudit());
  }
}

// ============================================================================
// 6. SECTION 5: INTERACTIVE SVG CHARTS & QUANTITATIVE TABLES
// ============================================================================
function renderConvergenceSVGCharts(backboneScope = 'macro') {
  const t = ui();
  const snpp = CONVERGENCE_DATA.snpp[backboneScope];
  const drift = CONVERGENCE_DATA.drift_dl3dv_astra;
  const tauSet = CONVERGENCE_DATA.tau_sweeps[backboneScope];
  const tauX = CONVERGENCE_DATA.tau_sweeps.taus;
  const defects = CONVERGENCE_DATA.defects_27runs;

  // Chart 1: ScanNet++ Convergence (Dual Stacked: FH@5cm up, RayErr down)
  const host1 = document.getElementById('svg-chart-snpp');
  if (host1) {
    const W = 500, H = 226, padL = 50, padR = 26;
    const xMap = (i) => padL + (i / 2) * (W - padL - padR);
    const yFH = (v) => 16 + (1 - (v - 34) / (60 - 34)) * 74;
    const yRay = (v) => 118 + (1 - (v - 5.0) / (11.5 - 5.0)) * 74;

    const poly = (vals, ym) => vals.map((v, i) => `${xMap(i).toFixed(1)},${ym(v).toFixed(1)}`).join(' ');
    const areaPoly = (vA, vB, ym) => {
      const top = vA.map((v, i) => `${xMap(i).toFixed(1)},${ym(v).toFixed(1)}`).join(' ');
      const bot = [...vB].reverse().map((v, i) => `${xMap(2 - i).toFixed(1)},${ym(v).toFixed(1)}`).join(' ');
      return `${top} ${bot}`;
    };

    const dots = (vals, ym, col, unit = '%') => vals.map((v, i) => `
      <g>
        <circle cx="${xMap(i)}" cy="${ym(v)}" r="4.2" fill="${col}" stroke="#FFFFFF" stroke-width="1.4">
          <title>M${i}: ${v.toFixed(2)}${unit}</title>
        </circle>
        <text x="${xMap(i) + (i === 0 ? 10 : 0)}" y="${ym(v) - 7}" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="${col}" text-anchor="middle">${v.toFixed(1)}</text>
      </g>
    `).join('');

    host1.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" width="100%" height="226">
        <line x1="${padL}" y1="16" x2="${W - padR}" y2="16" stroke="#E1E4F2" stroke-width="1"/>
        <line x1="${padL}" y1="53" x2="${W - padR}" y2="53" stroke="#E1E4F2" stroke-width="1"/>
        <line x1="${padL}" y1="90" x2="${W - padR}" y2="90" stroke="#9AA3BE" stroke-width="1"/>
        <text x="12" y="55" font-size="10.2" font-weight="700" fill="#161B33" transform="rotate(-90 12 55)" text-anchor="middle">${t.chart1FH}</text>
        <text x="${padL - 6}" y="20" font-size="9.5" fill="#525B7A" text-anchor="end">60</text>
        <text x="${padL - 6}" y="92" font-size="9.5" fill="#525B7A" text-anchor="end">34</text>

        <polygon points="${areaPoly(snpp.fh5.multi, snpp.fh5.single, yFH)}" fill="#ECEFFC" opacity="0.85"/>
        <polyline points="${poly(snpp.fh5.single, yFH)}" fill="none" stroke="#525B7A" stroke-width="2.1" stroke-dasharray="5,3"/>
        <polyline points="${poly(snpp.fh5.multi, yFH)}" fill="none" stroke="#3D4EC8" stroke-width="2.6"/>
        ${dots(snpp.fh5.single, yFH, '#525B7A')}
        ${dots(snpp.fh5.multi, yFH, '#3D4EC8')}

        <line x1="${padL}" y1="118" x2="${W - padR}" y2="118" stroke="#E1E4F2" stroke-width="1"/>
        <line x1="${padL}" y1="155" x2="${W - padR}" y2="155" stroke="#E1E4F2" stroke-width="1"/>
        <line x1="${padL}" y1="192" x2="${W - padR}" y2="192" stroke="#9AA3BE" stroke-width="1"/>
        <text x="12" y="155" font-size="10.2" font-weight="700" fill="#161B33" transform="rotate(-90 12 155)" text-anchor="middle">${t.chart1Ray}</text>
        <text x="${padL - 6}" y="122" font-size="9.5" fill="#525B7A" text-anchor="end">11.5</text>
        <text x="${padL - 6}" y="194" font-size="9.5" fill="#525B7A" text-anchor="end">5.0</text>

        <polygon points="${areaPoly(snpp.ray.single, snpp.ray.multi, yRay)}" fill="#ECEFFC" opacity="0.85"/>
        <polyline points="${poly(snpp.ray.single, yRay)}" fill="none" stroke="#525B7A" stroke-width="2.1" stroke-dasharray="5,3"/>
        <polyline points="${poly(snpp.ray.multi, yRay)}" fill="none" stroke="#3D4EC8" stroke-width="2.6"/>
        ${dots(snpp.ray.single, yRay, '#525B7A')}
        ${dots(snpp.ray.multi, yRay, '#3D4EC8')}

        <text x="${xMap(0) + 6}" y="213" font-size="10.2" font-weight="700" fill="#23294A" text-anchor="middle">${t.chart1X[0]}</text>
        <text x="${xMap(1)}" y="213" font-size="10.2" font-weight="700" fill="#23294A" text-anchor="middle">${t.chart1X[1]}</text>
        <text x="${xMap(2) - 6}" y="213" font-size="10.2" font-weight="700" fill="#23294A" text-anchor="middle">${t.chart1X[2]}</text>
      </svg>
    `;
  }

  // Chart 2: 2D PSNR vs 3D RayErr Self-Review Drift (DL3DV GPT-6-Astra)
  const host2 = document.getElementById('svg-chart-drift');
  if (host2) {
    const W = 500, H = 220, padL = 50, padR = 20;
    const xMap = (invIdx) => padL + (invIdx / 2) * (W - padL - padR);
    const yPSNR = (v) => 16 + (1 - (v - 15.2) / (16.35 - 15.2)) * 74;
    const yRay = (v) => 118 + (1 - (v - 4.0) / (9.4 - 4.0)) * 74;
    const poly = (vals, ym) => vals.map((v, i) => `${xMap(i).toFixed(1)},${ym(v).toFixed(1)}`).join(' ');

    const driftFill = `${xMap(0)},${yRay(6.36)} ${xMap(1)},${yRay(8.02)} ${xMap(2)},${yRay(7.73)} ${xMap(2)},${yRay(6.36)}`;

    host2.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" width="100%" height="220">
        <line x1="${padL}" y1="16" x2="${W - padR}" y2="16" stroke="#E1E4F2" stroke-width="1"/>
        <line x1="${padL}" y1="53" x2="${W - padR}" y2="53" stroke="#E1E4F2" stroke-width="1"/>
        <line x1="${padL}" y1="90" x2="${W - padR}" y2="90" stroke="#9AA3BE" stroke-width="1"/>
        <text x="12" y="55" font-size="10.2" font-weight="700" fill="#161B33" transform="rotate(-90 12 55)" text-anchor="middle">${t.chart2PSNR}</text>
        <text x="${padL - 6}" y="20" font-size="9.5" fill="#525B7A" text-anchor="end">16.3</text>
        <text x="${padL - 6}" y="92" font-size="9.5" fill="#525B7A" text-anchor="end">15.2</text>

        <polyline points="${poly(drift.psnr.direct, yPSNR)}" fill="none" stroke="#8C95B2" stroke-width="1.7" stroke-dasharray="3,3"/>
        <polyline points="${poly(drift.psnr.single, yPSNR)}" fill="none" stroke="#7E3B52" stroke-width="2.2" stroke-dasharray="5,3"/>
        <polyline points="${poly(drift.psnr.multi, yPSNR)}" fill="none" stroke="#3D4EC8" stroke-width="2.5"/>
        <text x="${xMap(2) - 4}" y="${yPSNR(16.17) - 6}" font-family="JetBrains Mono, monospace" font-size="9.2" font-weight="700" fill="#7E3B52" text-anchor="end">${t.chart2SingleUp}</text>

        <line x1="${padL}" y1="118" x2="${W - padR}" y2="118" stroke="#E1E4F2" stroke-width="1"/>
        <line x1="${padL}" y1="155" x2="${W - padR}" y2="155" stroke="#E1E4F2" stroke-width="1"/>
        <line x1="${padL}" y1="192" x2="${W - padR}" y2="192" stroke="#9AA3BE" stroke-width="1"/>
        <text x="12" y="155" font-size="10.2" font-weight="700" fill="#161B33" transform="rotate(-90 12 155)" text-anchor="middle">${t.chart2Ray}</text>
        <text x="${padL - 6}" y="122" font-size="9.5" fill="#525B7A" text-anchor="end">9.4</text>
        <text x="${padL - 6}" y="194" font-size="9.5" fill="#525B7A" text-anchor="end">4.0</text>

        <polygon points="${driftFill}" fill="#F8EEF2"/>
        <text x="${xMap(1.12)}" y="${yRay(6.95)}" font-size="9.5" font-weight="700" fill="#7E3B52" text-anchor="middle">${t.chart2Drift}</text>

        <polyline points="${poly(drift.ray.direct, yRay)}" fill="none" stroke="#8C95B2" stroke-width="1.7" stroke-dasharray="3,3"/>
        <polyline points="${poly(drift.ray.single, yRay)}" fill="none" stroke="#7E3B52" stroke-width="2.2" stroke-dasharray="5,3"/>
        <polyline points="${poly(drift.ray.multi, yRay)}" fill="none" stroke="#3D4EC8" stroke-width="2.6"/>

        <circle cx="${xMap(2)}" cy="${yRay(7.73)}" r="4" fill="#7E3B52"/>
        <text x="${xMap(2) - 6}" y="${yRay(7.73) - 6}" font-size="9.2" font-weight="700" fill="#7E3B52" text-anchor="end">${t.chart2Worse}</text>
        <circle cx="${xMap(2)}" cy="${yRay(4.49)}" r="4.4" fill="#3D4EC8"/>
        <text x="${xMap(2) - 6}" y="${yRay(4.49) - 7}" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="800" fill="#3D4EC8" text-anchor="end">${t.chart2Ours}</text>

        <text x="${xMap(0)}" y="211" font-size="10.5" font-weight="700" fill="#23294A" text-anchor="middle">M₀</text>
        <text x="${xMap(1)}" y="211" font-size="10.5" font-weight="700" fill="#23294A" text-anchor="middle">M₁</text>
        <text x="${xMap(2)}" y="211" font-size="10.5" font-weight="700" fill="#23294A" text-anchor="middle">M₂</text>
      </svg>
    `;
  }

  // Chart 3: Strict 3D Grounding Sweep tau_IoU in [0.25..0.60]
  const host3 = document.getElementById('svg-chart-tau');
  if (host3) {
    const W = 500, H = 220, padL = 50, padR = 20, topY = 18, botY = 186;
    const xMap = (tv) => padL + ((tv - 0.25) / (0.60 - 0.25)) * (W - padL - padR);
    const yMap = (v) => topY + (1 - v / 76.0) * (botY - topY);
    const poly = (vals) => vals.map((v, i) => `${xMap(tauX[i]).toFixed(1)},${yMap(v).toFixed(1)}`).join(' ');

    host3.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" width="100%" height="220">
        ${[0, 20, 40, 60].map((gv) => `
          <line x1="${padL}" y1="${yMap(gv)}" x2="${W - padR}" y2="${yMap(gv)}" stroke="${gv === 0 ? '#9AA3BE' : '#E1E4F2'}" stroke-width="1"/>
          <text x="${padL - 6}" y="${yMap(gv) + 3}" font-size="9.5" fill="#525B7A" text-anchor="end">${gv}%</text>
        `).join('')}
        <text x="12" y="104" font-size="10.2" font-weight="700" fill="#161B33" transform="rotate(-90 12 104)" text-anchor="middle">${t.chart3Y}</text>

        <polyline points="${poly(tauSet.direct)}" fill="none" stroke="#8C95B2" stroke-width="1.9" stroke-dasharray="3,3"/>
        <polyline points="${poly(tauSet.single)}" fill="none" stroke="#525B7A" stroke-width="2.2" stroke-dasharray="5,3"/>
        <polyline points="${poly(tauSet.multi)}" fill="none" stroke="#3D4EC8" stroke-width="2.7"/>

        ${tauX.map((tv, i) => `
          <circle cx="${xMap(tv)}" cy="${yMap(tauSet.multi[i])}" r="3.6" fill="#3D4EC8"/>
          <circle cx="${xMap(tv)}" cy="${yMap(tauSet.single[i])}" r="3.2" fill="#525B7A"/>
        `).join('')}

        <text x="${xMap(0.60) - 4}" y="${yMap(tauSet.multi[7]) - 8}" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="800" fill="#3D4EC8" text-anchor="end">${t.chart3Multi(tauSet.multi[7].toFixed(1))}</text>
        <text x="${xMap(0.60) - 4}" y="${yMap(tauSet.single[7]) + 14}" font-family="JetBrains Mono, monospace" font-size="9.2" font-weight="700" fill="#525B7A" text-anchor="end">${t.chart3Single(tauSet.single[7].toFixed(1))}</text>

        ${[0.25, 0.35, 0.45, 0.50, 0.60].map((tv) => `
          <text x="${xMap(tv)}" y="205" font-family="JetBrains Mono, monospace" font-size="9.5" fill="#23294A" text-anchor="middle">τ=${tv.toFixed(2)}</text>
        `).join('')}
      </svg>
    `;
  }

  // Chart 4: Counterfactual Audit Defect Resolution (R1 -> R2 across 27 WH-Multi runs)
  const host4 = document.getElementById('svg-chart-defects');
  if (host4) {
    const W = 500, H = 228, padL = 50, padR = 20, topY = 20, botY = 182;
    const yMap = (v) => topY + (1 - v / 86.0) * (botY - topY);
    const colW = (W - padL - padR) / 4;

    host4.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" width="100%" height="228">
        ${[0, 25, 50, 75].map((gv) => `
          <line x1="${padL}" y1="${yMap(gv)}" x2="${W - padR}" y2="${yMap(gv)}" stroke="${gv === 0 ? '#9AA3BE' : '#E1E4F2'}" stroke-width="1"/>
          <text x="${padL - 6}" y="${yMap(gv) + 3}" font-size="9.5" fill="#525B7A" text-anchor="end">${gv}</text>
        `).join('')}
        <text x="12" y="102" font-size="10.2" font-weight="700" fill="#161B33" transform="rotate(-90 12 102)" text-anchor="middle">${t.chart4Y}</text>

        ${defects.map((d, i) => {
          const cx = padL + (i + 0.5) * colW;
          const bw = 28;
          const y1 = yMap(d.r1);
          const y2 = yMap(d.r2);
          const catLabel = t.chart4Cats[i] || d.cat;
          return `
            <rect x="${cx - bw - 2}" y="${y1}" width="${bw}" height="${botY - y1}" rx="3" fill="#9AA3BE"/>
            <text x="${cx - bw / 2 - 2}" y="${y1 - 5}" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#525B7A" text-anchor="middle">${d.r1}</text>

            <rect x="${cx + 2}" y="${y2}" width="${bw}" height="${botY - y2}" rx="3" fill="#3D4EC8"/>
            <text x="${cx + bw / 2 + 2}" y="${y2 - 5}" font-family="JetBrains Mono, monospace" font-size="9.8" font-weight="800" fill="#3D4EC8" text-anchor="middle">${d.r2}</text>

            <text x="${cx}" y="199" font-size="10" font-weight="700" fill="#161B33" text-anchor="middle">${catLabel}</text>
            <text x="${cx}" y="213" font-family="JetBrains Mono, monospace" font-size="9.0" font-weight="700" fill="#3442B0" text-anchor="middle">${d.drop}</text>
          `;
        }).join('')}

        <rect x="350" y="14" width="11" height="11" rx="2" fill="#9AA3BE"/>
        <text x="365" y="23" font-size="10" font-weight="700" fill="#363E63">${t.chart4R1}</text>
        <rect x="420" y="14" width="11" height="11" rx="2" fill="#3D4EC8"/>
        <text x="435" y="23" font-size="10" font-weight="700" fill="#3D4EC8">${t.chart4R2}</text>
      </svg>
    `;
  }
}

function initQuantitativeSection() {
  let activeScope = 'macro';
  renderConvergenceSVGCharts(activeScope);

  const scopeBtns = Array.from(document.querySelectorAll('[data-conv-scope]'));
  scopeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeScope = btn.dataset.convScope;
      scopeBtns.forEach((b) => b.classList.toggle('active', b === btn));
      renderConvergenceSVGCharts(activeScope);
    });
  });

  onLangChange(() => renderConvergenceSVGCharts(activeScope));

  // Quantitative Table Tabs
  const tBtns = Array.from(document.querySelectorAll('[data-table-tab]'));
  const tPanels = Array.from(document.querySelectorAll('[data-table-panel]'));
  tBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.tableTab;
      tBtns.forEach((b) => b.classList.toggle('active', b === btn));
      tPanels.forEach((p) => p.classList.toggle('active', p.dataset.tablePanel === k));
    });
  });
}

// ============================================================================
// 7. LIGHTBOX ZOOM MODAL & BIBTEX ONE-CLICK COPY
// ============================================================================
function initUtilities() {
  const lightbox = document.getElementById('figure-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  if (lightbox && lightboxImg) {
    document.querySelectorAll('[data-zoomable]').forEach((wrap) => {
      wrap.addEventListener('click', () => {
        const img = wrap.querySelector('img');
        if (!img) return;
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt || 'Expanded Figure';
        lightbox.classList.add('open');
      });
    });
    lightbox.addEventListener('click', () => lightbox.classList.remove('open'));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') lightbox.classList.remove('open');
    });
  }

  const copyBtn = document.getElementById('copy-bibtex-btn');
  const bibCode = document.getElementById('bibtex-code');
  if (copyBtn && bibCode) {
    const syncCopyText = () => {
      if (!copyBtn.classList.contains('copied')) {
        copyBtn.textContent = ui().copyBib;
      } else {
        copyBtn.textContent = ui().copiedBib;
      }
    };
    syncCopyText();
    onLangChange(() => syncCopyText());

    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(bibCode.textContent.trim());
        copyBtn.classList.add('copied');
        copyBtn.textContent = ui().copiedBib;
        setTimeout(() => {
          copyBtn.classList.remove('copied');
          copyBtn.textContent = ui().copyBib;
        }, 2200);
      } catch (_e) {
        const range = document.createRange();
        range.selectNodeContents(bibCode);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
    });
  }
}

// ============================================================================
// BOOTSTRAP
// ============================================================================
window.addEventListener('DOMContentLoaded', () => {
  initI18n();
  initHeroBackdropAndNav();
  initRealSceneStage();
  initMethodSection();
  initQualitativeGallery();
  initEditingAndHierarchy();
  initQuantitativeSection();
  initUtilities();
});
