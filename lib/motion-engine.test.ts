import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_DURATION,
  DEFAULT_LOGO_ASSET,
  DEFAULT_PHOTO_ASSETS,
  DEFAULT_VO_ASSET,
  PHOTO_SLOTS,
  SCENES,
  SUBTITLE_CUES,
  clamp01,
  prog,
  easeOutCubic,
  easeOutBack,
  fmtTime,
  computeStageScale,
  getActiveSceneIndex,
  getActiveCueIndex,
  sanitizeSceneStarts,
  scaleSceneStarts,
  clampLogoPosition,
  clampLogoSize,
  getTypewriterSlice,
} from './motion-engine';

test('Built-in VO, logo, and preserved photo slots are mapped', () => {
  assert.equal(
    DEFAULT_VO_ASSET.url,
    '/assets/aistudio/Generated_Audio_December_02__2026_-_2_56PM_2b57586c.wav'
  );
  assert.ok(DEFAULT_LOGO_ASSET.url.startsWith('/assets/aistudio/'));
  assert.equal(PHOTO_SLOTS.length, 2);
  for (const slot of PHOTO_SLOTS) {
    assert.ok(DEFAULT_PHOTO_ASSETS[slot.key].url.startsWith('/assets/aistudio/'));
  }
});

test('SCENES (8 scenes) and SUBTITLE_CUES maintain monotonic ordering', () => {
  assert.equal(SCENES.length, 8);
  assert.equal(SCENES[0].defStart, 0);
  for (let i = 1; i < SCENES.length; i++) {
    assert.ok(SCENES[i].defStart > SCENES[i - 1].defStart);
    assert.ok(SCENES[i].defStart < DEFAULT_DURATION);
  }
  for (let i = 1; i < SUBTITLE_CUES.length; i++) {
    assert.ok(SUBTITLE_CUES[i].t > SUBTITLE_CUES[i - 1].t);
    assert.ok(SUBTITLE_CUES[i].t < DEFAULT_DURATION);
  }
});

test('getActiveSceneIndex resolves correct scene across all 8 scenes', () => {
  const starts = SCENES.map((s) => s.defStart);
  assert.equal(getActiveSceneIndex(0, starts), 0);
  assert.equal(getActiveSceneIndex(12.39, starts), 0);
  assert.equal(getActiveSceneIndex(12.4, starts), 1);
  assert.equal(getActiveSceneIndex(26.3, starts), 2);
  assert.equal(getActiveSceneIndex(34.05, starts), 3);
  assert.equal(getActiveSceneIndex(47.25, starts), 4);
  assert.equal(getActiveSceneIndex(57.35, starts), 5);
  assert.equal(getActiveSceneIndex(65.75, starts), 6);
  assert.equal(getActiveSceneIndex(89.0, starts), 7);
});

test('getActiveCueIndex scales proportionally with totalDuration', () => {
  assert.equal(getActiveCueIndex(0, DEFAULT_DURATION), 0);
  assert.equal(getActiveCueIndex(1.6, DEFAULT_DURATION), 1);
  assert.equal(getActiveCueIndex(3.2, DEFAULT_DURATION * 2), 1);
});

test('sanitizeSceneStarts prevents inverted or out-of-range starts for 8 scenes', () => {
  const sanitized = sanitizeSceneStarts([5, 0.1, 0.2, 95, 96, 97, 98, 99], DEFAULT_DURATION);
  assert.equal(sanitized[0], 0);
  assert.equal(sanitized.length, 8);
  for (let i = 1; i < sanitized.length; i++) {
    assert.ok(sanitized[i] >= sanitized[i - 1] + 0.5);
    assert.ok(sanitized[i] <= DEFAULT_DURATION);
  }
});

test('scaleSceneStarts scales default timestamps cleanly', () => {
  const doubled = scaleSceneStarts(DEFAULT_DURATION * 2);
  assert.equal(doubled[0], 0);
  assert.ok(Math.abs(doubled[1] - 24.8) < 0.05);
});

test('computeStageScale never returns 0 or NaN', () => {
  const zero = computeStageScale(0, 0);
  assert.ok(Number.isFinite(zero.scale) && zero.scale > 0.05);
  const desktop = computeStageScale(1440, 820);
  assert.ok(desktop.width > 0 && desktop.height > 0);
  assert.ok(Math.abs(desktop.width / desktop.height - 9 / 16) < 0.02);
});

test('clampLogoPosition, clampLogoSize, and getTypewriterSlice enforce bounds', () => {
  assert.deepEqual(clampLogoPosition(-999, 10), { x: -350, y: 20 });
  assert.deepEqual(clampLogoPosition(999, 999), { x: 350, y: 600 });
  assert.deepEqual(clampLogoSize(100), { size: 120, scenePaddingTop: 355 });
  assert.deepEqual(clampLogoSize(260), { size: 260, scenePaddingTop: 415 });
  assert.equal(getTypewriterSlice('BAZNAS', 0), '');
  assert.equal(getTypewriterSlice('BAZNAS', 0.5), 'BAZ');
  assert.equal(getTypewriterSlice('BAZNAS', 1), 'BAZNAS');
});

test('easing and formatting utilities stay within expected bounds', () => {
  assert.equal(clamp01(-1), 0);
  assert.equal(clamp01(2), 1);
  assert.equal(prog(5, 2, 6), 0.5);
  assert.equal(easeOutCubic(0), 0);
  assert.equal(easeOutCubic(1), 1);
  assert.equal(easeOutBack(0), 0);
  assert.equal(easeOutBack(1), 1);
  assert.equal(fmtTime(0), '00:00');
  assert.equal(fmtTime(90.42), '01:30');
});
