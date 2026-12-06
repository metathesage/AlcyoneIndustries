import test from 'node:test';
import assert from 'node:assert/strict';
import {
  deterministicHash,
  pairDotSets,
  samplePixelsToDots,
} from './halftoneSampler';
import {
  clampSetting,
  computeIntroProgress,
  createParticleStates,
  stepParticles,
  stepShockwaves,
} from './particlePhysics';
import { buildStandaloneSplashHtml } from './exportHtml';
import { GAME_PROJECTS, WORKSHOP_TOOLS } from './portfolioData';
import {
  buildAllDossiers,
  filterGamesByCategory,
  filterToolsByCategory,
  findDossierById,
  generateTrackGlyphRings,
} from './portfolioHelpers';

test('deterministicHash stays bounded in [0, 1) and is repeatable', () => {
  const a = deterministicHash(42);
  const b = deterministicHash(42);
  assert.equal(a, b);
  assert.ok(a >= 0 && a < 1);
  assert.notEqual(deterministicHash(1), deterministicHash(2));
});

test('samplePixelsToDots centers bright pixels and filters background noise', () => {
  // 10x10 synthetic image: dark background (12,12,12) with bright 2x2 center square at (4..5, 4..5)
  const width = 10;
  const height = 10;
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    rgba[i * 4] = 12;
    rgba[i * 4 + 1] = 12;
    rgba[i * 4 + 2] = 12;
    rgba[i * 4 + 3] = 255;
  }
  const brightCoords = [
    [4, 4],
    [5, 4],
    [4, 5],
    [5, 5],
  ];
  for (const [x, y] of brightCoords) {
    const idx = (y * width + x) * 4;
    rgba[idx] = 250;
    rgba[idx + 1] = 245;
    rgba[idx + 2] = 230;
    rgba[idx + 3] = 255;
  }

  const dots = samplePixelsToDots(rgba, width, height, {
    step: 1,
    threshold: 40,
    fitScale: 1.0,
    maxDots: 100,
    coreThreshold: 230,
  });

  assert.equal(dots.length, 4);
  // Bounding box center is (4.5, 4.5), so mean nx and ny must be ~0
  const meanX = dots.reduce((sum, d) => sum + d.nx, 0) / dots.length;
  const meanY = dots.reduce((sum, d) => sum + d.ny, 0) / dots.length;
  assert.ok(Math.abs(meanX) < 1e-6);
  assert.ok(Math.abs(meanY) < 1e-6);
  assert.ok(dots.every((d) => d.isCore));
});

test('pairDotSets aligns unequal sets and fades excess particles cleanly', () => {
  const setA = [
    { nx: -0.5, ny: 0, luma: 1, size: 1, r: 255, g: 255, b: 255, z: 0, isCore: true },
    { nx: 0.5, ny: 0, luma: 0.8, size: 0.9, r: 240, g: 240, b: 245, z: 0, isCore: false },
    { nx: 0, ny: 0.5, luma: 0.6, size: 0.8, r: 220, g: 225, b: 240, z: 0, isCore: false },
  ];
  const setB = [
    { nx: 0, ny: 0, luma: 1, size: 1.1, r: 255, g: 255, b: 255, z: 0, isCore: true },
  ];

  const paired = pairDotSets(setA, setB, 10);
  assert.equal(paired.length, 3);
  assert.ok(paired[0].aAlpha > 0 && paired[0].bAlpha > 0);
  // Excess entries in B fade out cleanly (bAlpha === 0)
  assert.equal(paired[1].bAlpha, 0);
  assert.equal(paired[2].bAlpha, 0);
});

test('particle physics converges toward active target and reacts to pointer repel', () => {
  assert.equal(computeIntroProgress(0, 2000, true), 1);
  assert.equal(computeIntroProgress(0, 2000, false), 0);
  assert.equal(computeIntroProgress(2000, 2000, false), 1);
  assert.equal(clampSetting(999, 0, 10), 10);

  const targets = pairDotSets(
    [{ nx: 0, ny: 0, luma: 1, size: 1, r: 255, g: 255, b: 255, z: 0, isCore: true }],
    [{ nx: 0.5, ny: 0, luma: 1, size: 1, r: 255, g: 255, b: 255, z: 0, isCore: true }],
    10
  );
  const particles = createParticleStates(targets, 500, 400, 200, true);
  assert.equal(particles[0].x, 500);

  // Morph to mark mode (target x = 500 + 0.5 * 200 = 600)
  for (let i = 0; i < 60; i++) {
    stepParticles(particles, 0.03, {
      mode: 'mark',
      pointerMode: 'repel',
      width: 1000,
      height: 800,
      centerX: 500,
      centerY: 400,
      scalePx: 200,
      pointerX: 0,
      pointerY: 0,
      pointerActive: false,
      parallaxX: 0,
      parallaxY: 0,
      fieldRadius: 150,
      introProgress: 1,
      reducedMotion: false,
      shockwaves: [],
    });
  }
  assert.ok(Math.abs(particles[0].x - 600) < 2, `Expected x near 600, got ${particles[0].x}`);

  // Pointer placed just left of particle repels it rightward
  const beforeX = particles[0].x;
  stepParticles(particles, 0.03, {
    mode: 'mark',
    pointerMode: 'repel',
    width: 1000,
    height: 800,
    centerX: 500,
    centerY: 400,
    scalePx: 200,
    pointerX: beforeX - 25,
    pointerY: particles[0].y,
    pointerActive: true,
    parallaxX: 0,
    parallaxY: 0,
    fieldRadius: 150,
    introProgress: 1,
    reducedMotion: false,
    shockwaves: [],
  });
  assert.ok(particles[0].x > beforeX);

  const waves = stepShockwaves(
    [{ x: 500, y: 400, radius: 10, maxRadius: 100, strength: 1, age: 0 }],
    0.05
  );
  assert.equal(waves.length, 1);
  assert.ok(waves[0].radius > 10 && waves[0].strength < 1);
});

test('buildStandaloneSplashHtml produces valid self-contained HTML with embedded assets', () => {
  const html = buildStandaloneSplashHtml({
    brandName: 'Alcyone',
    initialMode: 'orbital',
    pointerMode: 'orbit',
    dotScale: 1.15,
    fieldRadius: 180,
    orbitalDataUrl: 'data:image/jpeg;base64,ORBITAL_TEST',
    markDataUrl: 'data:image/jpeg;base64,MARK_TEST',
  });

  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(html.includes('<title>Alcyone — Interactive Splash</title>'));
  assert.ok(html.includes('data:image/jpeg;base64,ORBITAL_TEST'));
  assert.ok(html.includes('data:image/jpeg;base64,MARK_TEST'));
  assert.ok(html.includes('const dotScale = 1.15;'));
  assert.ok(html.includes('const fieldRadius = 180;'));
  assert.ok(html.includes('</html>'));
});

test('portfolio filters and dossier registry return accurate results', () => {
  assert.equal(filterGamesByCategory(GAME_PROJECTS, 'all').length, 8);
  const browserGames = filterGamesByCategory(GAME_PROJECTS, 'browser');
  assert.ok(browserGames.length > 0 && browserGames.every((g) => g.category === 'browser'));

  assert.equal(filterToolsByCategory(WORKSHOP_TOOLS, 'all').length, 16);
  const extensions = filterToolsByCategory(WORKSHOP_TOOLS, 'extension');
  assert.equal(extensions.length, 2);

  const dossiers = buildAllDossiers();
  assert.ok(dossiers.length >= 25);
  const nuLight = findDossierById(dossiers, 'nu-light');
  assert.equal(nuLight?.title, 'NU LIGHT');
  assert.equal(findDossierById(dossiers, 'pnthr')?.section, 'Flagship');

  const rings = generateTrackGlyphRings(11, 5);
  assert.equal(rings.length, 5);
  assert.ok(rings.every((r) => r.r > 0 && r.opacity > 0));
});

test('orreryModel provides valid PBR finishes, clamped explode offsets, and 7 Pleiades stars', async () => {
  const {
    computeExplodedLayerOffsets,
    getOrreryCameraPose,
    getOrreryFinishConfig,
    getPleiadesStars3D,
  } = await import('./orreryModel');

  for (const finish of ['obsidian', 'champagne', 'cryo'] as const) {
    const cfg = getOrreryFinishConfig(finish);
    assert.ok(
      Math.abs(cfg.coreRoughness - cfg.ringRoughness) >= 0.25,
      `Expected >= 0.25 roughness separation between core and ring for ${finish}`
    );
  }

  const zero = computeExplodedLayerOffsets(-0.5);
  assert.equal(zero.equatorialRingY, 0);
  assert.equal(zero.outerGimbalScale, 1);

  const full = computeExplodedLayerOffsets(2.0);
  assert.ok(full.equatorialRingY > 0 && full.starSpreadScale > 1);

  assert.equal(getOrreryCameraPose('hero').position.length, 3);
  assert.equal(getOrreryCameraPose('polar').position[1] > 4, true);

  const stars = getPleiadesStars3D();
  assert.equal(stars.length, 7);
  assert.equal(stars.filter((s) => s.isPrimary).length, 1);
  assert.equal(stars[0].name, 'Alcyone');
});
