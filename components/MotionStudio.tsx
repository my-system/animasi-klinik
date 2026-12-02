'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_DURATION,
  DEFAULT_LOGO_ASSET,
  DEFAULT_PHOTO_ASSETS,
  DEFAULT_VO_ASSET,
  SCENES,
  SUBTITLE_CUES,
  clamp01,
  clampLogoPosition,
  clampLogoSize,
  computeStageScale,
  easeOutBack,
  easeOutCubic,
  fmtTime,
  getActiveCueIndex,
  getActiveSceneIndex,
  getTypewriterSlice,
  prog,
  sanitizeSceneStarts,
  scaleSceneStarts,
  type LogoStyleMode,
  type MediaAssetRef,
  type PhotoSlotKey,
} from '@/lib/motion-engine';
import {
  clearAllStoredAssets,
  deleteAssetRecord,
  exportStandaloneHtml,
  fileToDataUrl,
  loadAllAssetRecords,
  loadStudioConfig,
  saveAssetRecord,
  saveStudioConfig,
} from '@/lib/asset-storage';
import { StageScenes } from './StageScenes';
import { PlayerBar } from './PlayerBar';
import { AssetDrawer } from './AssetDrawer';

declare global {
  interface Window {
    stepAndExport?: (sec: number) => void;
    assetsReady?: boolean;
  }
}

function animateTap(
  cursorId: string,
  rippleId: string,
  targetBtnId: string | null,
  lp: number,
  approachStart: number,
  clickStart: number,
  holdUntil = 0.98
) {
  const cursor = document.getElementById(cursorId);
  const ripple = document.getElementById(rippleId);
  const btn = targetBtnId ? document.getElementById(targetBtnId) : null;

  const moveP = easeOutCubic(prog(lp, approachStart, 0.1));
  const fadeOutP = prog(lp, holdUntil, 0.08);
  const clickP = prog(lp, clickStart, 0.07);
  const rippleP = easeOutCubic(prog(lp, clickStart + 0.01, 0.16));
  const visible = lp >= approachStart ? clamp01(moveP * 2.2) * (1 - fadeOutP) : 0;

  if (cursor) {
    const cx = (1 - moveP) * 90;
    const cy = (1 - moveP) * 95;
    const tapScale = clickP > 0 && clickP < 1 ? 0.82 : 1;
    cursor.style.opacity = visible.toFixed(3);
    cursor.style.transform = `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px) scale(${tapScale})`;
  }
  if (ripple) {
    const rOpacity = rippleP > 0 && rippleP < 1 ? (1 - rippleP) * 0.85 : 0;
    ripple.style.opacity = rOpacity.toFixed(3);
    ripple.style.transform = `translate(-50%, -50%) scale(${(0.3 + rippleP * 2.9).toFixed(2)})`;
  }
  if (btn) {
    const highlightP = easeOutCubic(prog(lp, Math.max(0, approachStart - 0.04), 0.12));
    const pressDip = clickP > 0 && clickP < 0.7 ? 0.96 : 1;
    const zoomFactor = 1 + 0.08 * highlightP * (1 - fadeOutP);
    btn.style.transform = `scale(${(zoomFactor * pressDip).toFixed(4)})`;
  }
}

export function MotionStudio() {
  const [playing, setPlaying] = useState(true);
  const [totalDuration, setTotalDuration] = useState(DEFAULT_DURATION);
  const [sceneStarts, setSceneStarts] = useState<number[]>(() => SCENES.map((s) => s.defStart));
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [safeZoneVisible, setSafeZoneVisible] = useState(false);
  const [fullscreenMode, setFullscreenMode] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [voInfo, setVoInfo] = useState<MediaAssetRef | null>(DEFAULT_VO_ASSET);
  const [logoInfo, setLogoInfo] = useState<MediaAssetRef | null>(DEFAULT_LOGO_ASSET);
  const [logoSize, setLogoSize] = useState(200);
  const [logoX, setLogoX] = useState(0);
  const [logoY, setLogoY] = useState(130);
  const [logoStyle, setLogoStyle] = useState<LogoStyleMode>('light');
  const [photos, setPhotos] = useState<Partial<Record<PhotoSlotKey, MediaAssetRef>>>(
    () => ({ ...DEFAULT_PHOTO_ASSETS })
  );

  // DOM refs for 60fps compositor rendering without React re-renders
  const viewportRef = useRef<HTMLElement>(null);
  const stageWrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const voAudioRef = useRef<HTMLAudioElement>(null);
  const scrubberRef = useRef<HTMLInputElement>(null);
  const timecodeRef = useRef<HTMLSpanElement>(null);
  const syncClockRef = useRef<HTMLDivElement>(null);
  const hudScTextRef = useRef<HTMLSpanElement>(null);
  const hudProgressFillRef = useRef<HTMLDivElement>(null);
  const subtitleBoxRef = useRef<HTMLDivElement>(null);
  const logoDraggableRef = useRef<HTMLDivElement>(null);

  // Mutable animation clock refs
  const curTRef = useRef(0);
  const playingRef = useRef(true);
  const totalDurationRef = useRef(DEFAULT_DURATION);
  const sceneStartsRef = useRef<number[]>(SCENES.map((s) => s.defStart));
  const hasVoAudioRef = useRef(false);
  const lastRenderedSceneRef = useRef(-1);
  const lastRenderedCueRef = useRef(-1);
  const stageScaleRef = useRef(0.35);
  const lastTsRef = useRef<number | null>(null);
  const logoPosRef = useRef({ x: 0, y: 130 });
  const dragStateRef = useRef({
    active: false,
    startClientX: 0,
    startClientY: 0,
    originX: 0,
    originY: 0,
  });

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    totalDurationRef.current = totalDuration;
  }, [totalDuration]);

  useEffect(() => {
    sceneStartsRef.current = sceneStarts;
  }, [sceneStarts]);

  useEffect(() => {
    logoPosRef.current = { x: logoX, y: logoY };
    document.documentElement.style.setProperty('--logo-x', `${logoX}px`);
    document.documentElement.style.setProperty('--logo-y', `${logoY}px`);
  }, [logoX, logoY]);

  useEffect(() => {
    const { size, scenePaddingTop } = clampLogoSize(logoSize);
    document.documentElement.style.setProperty('--logo-h', `${size}px`);
    document.documentElement.style.setProperty('--scene-pt', `${scenePaddingTop}px`);
  }, [logoSize]);

  useEffect(() => {
    saveStudioConfig({
      logoX,
      logoY,
      logoSize,
      logoStyle,
      sceneStarts,
    });
  }, [logoX, logoY, logoSize, logoStyle, sceneStarts]);

  const renderAt = useCallback((t: number) => {
    const durTotal = totalDurationRef.current;
    const starts = sceneStartsRef.current;
    const safeT = Math.max(0, Math.min(durTotal, Number.isFinite(t) ? t : 0));
    const idx = getActiveSceneIndex(safeT, starts);
    const cueIdx = getActiveCueIndex(safeT, durTotal);
    const startT = starts[idx];
    const endT = idx < SCENES.length - 1 ? starts[idx + 1] : durTotal;
    const dur = Math.max(0.5, endT - startT);
    const lp = clamp01((safeT - startT) / dur);

    const byId = (id: string) => document.getElementById(id);

    const o1 = byId('orb-1');
    const o2 = byId('orb-2');
    const o3 = byId('orb-3');
    if (o1) {
      o1.style.transform = `translate(${(Math.sin(safeT * 0.45) * 42).toFixed(1)}px,${(
        Math.cos(safeT * 0.35) * 34
      ).toFixed(1)}px)`;
    }
    if (o2) {
      o2.style.transform = `translate(${(Math.cos(safeT * 0.4) * -46).toFixed(1)}px,${(
        Math.sin(safeT * 0.5) * 38
      ).toFixed(1)}px)`;
    }
    if (o3) {
      o3.style.transform = `translate(${(Math.sin(safeT * 0.6) * 30).toFixed(1)}px,${(
        Math.cos(safeT * 0.5) * -36
      ).toFixed(1)}px)`;
    }

    SCENES.forEach((sc, i) => {
      const el = byId(sc.id);
      if (!el) return;
      if (i === idx) {
        const fadeIn = easeOutCubic(prog(lp, 0, 0.08));
        const fadeOut = idx === SCENES.length - 1 ? 1 : 1 - prog(lp, 0.94, 0.06);
        el.style.opacity = (fadeIn * fadeOut).toFixed(3);
        el.style.transform = `translateY(${((1 - fadeIn) * 24).toFixed(1)}px)`;
      } else {
        el.style.opacity = '0';
      }
    });

    if (idx !== lastRenderedSceneRef.current) {
      lastRenderedSceneRef.current = idx;
      if (hudScTextRef.current) {
        hudScTextRef.current.textContent = `SC ${String(idx + 1).padStart(2, '0')} / ${String(
          SCENES.length
        ).padStart(2, '0')}`;
      }
      setActiveSceneIdx(idx);
    }

    if (cueIdx !== lastRenderedCueRef.current && subtitleBoxRef.current) {
      lastRenderedCueRef.current = cueIdx;
      subtitleBoxRef.current.innerHTML = SUBTITLE_CUES[cueIdx].text;
    }

    if (subtitleBoxRef.current) {
      const cueStart = SUBTITLE_CUES[cueIdx].t * (durTotal / DEFAULT_DURATION);
      const cuePop = easeOutCubic(prog(safeT, cueStart, 0.14));
      subtitleBoxRef.current.style.opacity = (0.35 + 0.65 * cuePop).toFixed(3);
      subtitleBoxRef.current.style.transform = `translateY(${((1 - cuePop) * 10).toFixed(1)}px)`;
    }

    if (hudProgressFillRef.current) {
      hudProgressFillRef.current.style.width = `${((safeT / durTotal) * 100).toFixed(2)}%`;
    }
    if (scrubberRef.current) {
      scrubberRef.current.value = safeT.toFixed(2);
    }
    if (timecodeRef.current) {
      timecodeRef.current.textContent = `${fmtTime(safeT)} / ${fmtTime(durTotal)}`;
    }
    if (syncClockRef.current) {
      syncClockRef.current.textContent = `${safeT.toFixed(2)}s / ${durTotal.toFixed(2)}s`;
    }

    // ==================== PER-SCENE KEYFRAME CHOREOGRAPHY ====================
    if (idx === 0) {
      // SC 01: Kinetic Title + Flow Diagram + 3D Doctor rising from bottom
      const pTitle = easeOutBack(prog(lp, 0.02, 0.16));
      const titleEl = byId('sc1-title');
      if (titleEl) {
        titleEl.style.opacity = clamp01(pTitle).toFixed(3);
        titleEl.style.transform = `scale(${(0.78 + 0.22 * pTitle).toFixed(4)})`;
      }

      const pFlow = easeOutBack(prog(lp, 0.24, 0.18));
      const flowEl = byId('sc1-flow');
      if (flowEl) {
        flowEl.style.opacity = clamp01(pFlow).toFixed(3);
        flowEl.style.transform = `translateY(${((1 - pFlow) * 28).toFixed(1)}px)`;
      }

      const arrowEl = byId('sc1-arrow');
      if (arrowEl) {
        const shift = Math.sin(safeT * 5.2) * 7;
        arrowEl.style.transform = `translateX(${shift.toFixed(1)}px)`;
      }

      const pDoc = easeOutBack(prog(lp, 0.16, 0.24));
      const docWrap = byId('sc1-doc-wrap');
      if (docWrap) {
        const floatY = Math.sin(safeT * 2.4) * 5;
        docWrap.style.opacity = clamp01(pDoc).toFixed(3);
        docWrap.style.transform = `translateY(${((1 - pDoc) * 150 + floatY).toFixed(1)}px)`;
      }

      const ptrBadge = byId('sc1-pointer-badge');
      if (ptrBadge) {
        const pPtr = easeOutBack(prog(lp, 0.68, 0.16));
        const bob = Math.sin(safeT * 4.5) * 4;
        ptrBadge.style.opacity = clamp01(pPtr).toFixed(3);
        ptrBadge.style.transform = `translateY(${((1 - pPtr) * 20 + bob).toFixed(1)}px) scale(${(
          0.9 +
          0.1 * pPtr
        ).toFixed(3)})`;
      }
    } else if (idx === 1) {
      // SC 02: Download Mobile JKN (Store Mockup + Install Ripple + Play/App Store + Anak Pill)
      const pPhone = easeOutBack(prog(lp, 0.04, 0.18));
      const phoneWrap = byId('sc2-phone-wrap');
      if (phoneWrap) {
        phoneWrap.style.opacity = clamp01(pPhone).toFixed(3);
        phoneWrap.style.transform = `translateY(${((1 - pPhone) * 46).toFixed(1)}px) scale(${(
          0.92 +
          0.08 * pPhone
        ).toFixed(4)})`;
      }

      animateTap('sc2-cursor', 'sc2-ripple', 'sc2-install-btn', lp, 0.18, 0.3, 0.56);

      const dlProg = easeOutCubic(prog(lp, 0.34, 0.32));
      const dlFill = byId('sc2-dl-fill');
      const dlCaption = byId('sc2-dl-caption');
      const installLabel = byId('sc2-install-label');
      const installBtn = byId('sc2-install-btn');
      if (dlFill) dlFill.style.width = `${(dlProg * 100).toFixed(1)}%`;
      if (dlCaption) {
        dlCaption.textContent =
          dlProg <= 0.02
            ? 'Ketuk tombol Unduh / Install'
            : dlProg >= 0.98
            ? 'Mobile JKN siap dibuka ✓'
            : `Mengunduh Mobile JKN... ${Math.round(dlProg * 100)}%`;
      }
      if (installLabel && installBtn) {
        if (dlProg >= 0.98) {
          installLabel.textContent = 'Terpasang ✓';
          installBtn.classList.add('done');
        } else {
          installLabel.textContent = 'Unduh / Install';
          installBtn.classList.remove('done');
        }
      }

      const pPlay = easeOutBack(prog(lp, 0.42, 0.15));
      const pApp = easeOutBack(prog(lp, 0.54, 0.15));
      const bPlay = byId('sc2-badge-play');
      const bApp = byId('sc2-badge-app');
      if (bPlay) {
        bPlay.style.opacity = clamp01(pPlay).toFixed(3);
        bPlay.style.transform = `translateY(${((1 - pPlay) * 28).toFixed(1)}px)`;
      }
      if (bApp) {
        bApp.style.opacity = clamp01(pApp).toFixed(3);
        bApp.style.transform = `translateY(${((1 - pApp) * 28).toFixed(1)}px)`;
      }

      const famPill = byId('sc2-family-pill');
      if (famPill) {
        const pFam = easeOutBack(prog(lp, 0.7, 0.16));
        famPill.style.opacity = clamp01(pFam).toFixed(3);
        famPill.style.transform = `translateY(${((1 - pFam) * 24).toFixed(1)}px) scale(${(
          0.9 +
          0.1 * pFam
        ).toFixed(3)})`;
      }
    } else if (idx === 2) {
      // SC 03: Syarat Sebelum Pindah (2 Clean Daylight cards + sequential checkmarks)
      const p1 = easeOutBack(prog(lp, 0.1, 0.22));
      const p2 = easeOutBack(prog(lp, 0.46, 0.22));
      const c1 = byId('sc3-card1');
      const c2 = byId('sc3-card2');
      const chk1 = byId('sc3-chk1');
      const chk2 = byId('sc3-chk2');
      if (c1) {
        c1.style.opacity = clamp01(p1).toFixed(3);
        c1.style.transform = `translateY(${((1 - p1) * 40).toFixed(1)}px)`;
      }
      if (c2) {
        c2.style.opacity = clamp01(p2).toFixed(3);
        c2.style.transform = `translateY(${((1 - p2) * 40).toFixed(1)}px)`;
      }
      if (chk1) {
        const pc1 = easeOutBack(prog(lp, 0.2, 0.18));
        chk1.style.transform = `scale(${(0.4 + 0.6 * pc1).toFixed(3)})`;
      }
      if (chk2) {
        const pc2 = easeOutBack(prog(lp, 0.56, 0.18));
        chk2.style.transform = `scale(${(0.4 + 0.6 * pc2).toFixed(3)})`;
      }

      const tip = byId('sc3-tip');
      if (tip) {
        const pt = easeOutCubic(prog(lp, 0.72, 0.2));
        tip.style.opacity = pt.toFixed(3);
        tip.style.transform = `translateY(${((1 - pt) * 20).toFixed(1)}px)`;
      }
    } else if (idx === 3) {
      // SC 04: Menu Perubahan Data -> Scroll ke Faskes Tingkat I -> Pop-up Centang Satu Keluarga
      const pPhone = easeOutBack(prog(lp, 0.02, 0.14));
      const phoneWrap = byId('sc4-phone-wrap');
      if (phoneWrap) {
        phoneWrap.style.opacity = clamp01(pPhone).toFixed(3);
        phoneWrap.style.transform = `translateY(${((1 - pPhone) * 42).toFixed(1)}px)`;
      }

      const vHome = byId('sc4-view-home');
      const vProfile = byId('sc4-view-profile');
      const vModal = byId('sc4-view-modal');
      const scrollInner = byId('sc4-scroll-inner');
      const modalSheet = byId('sc4-modal-sheet');
      const checkboxBox = byId('sc4-checkbox-box');
      const checkboxTick = byId('sc4-checkbox-tick');
      const checkboxCard = byId('sc4-checkbox-card');

      // Phase 1: Home (0 - 0.34)
      const homeFadeOut = prog(lp, 0.3, 0.08);
      if (vHome) {
        vHome.style.opacity = (1 - homeFadeOut).toFixed(3);
      }
      animateTap('sc4-cursor-1', 'sc4-ripple-1', 'sc4-menu-ubah', lp, 0.12, 0.22, 0.32);

      // Phase 2: Profile Scroll -> Faskes Tingkat I (0.30 - 0.66)
      const profIn = easeOutCubic(prog(lp, 0.3, 0.08));
      if (vProfile) {
        vProfile.style.opacity = profIn.toFixed(3);
      }
      if (scrollInner) {
        const scrollP = easeOutCubic(prog(lp, 0.36, 0.16));
        scrollInner.style.transform = `translateY(${(-scrollP * 190).toFixed(1)}px)`;
      }
      animateTap('sc4-cursor-2', 'sc4-ripple-2', 'sc4-row-faskes', lp, 0.45, 0.56, 0.66);

      // Phase 3: Pop-up + Checkbox "Perubahan Satu Keluarga" (0.64 - 1.0)
      const modalIn = easeOutCubic(prog(lp, 0.64, 0.09));
      if (vModal) {
        vModal.style.opacity = modalIn.toFixed(3);
      }
      if (modalSheet) {
        const sheetSlide = easeOutBack(prog(lp, 0.64, 0.12));
        modalSheet.style.transform = `translateY(${((1 - sheetSlide) * 60).toFixed(1)}px)`;
      }

      animateTap('sc4-cursor-3', 'sc4-ripple-3', 'sc4-checkbox-card', lp, 0.73, 0.84, 0.99);

      const isChecked = lp >= 0.85;
      if (checkboxBox && checkboxTick && checkboxCard) {
        if (isChecked) {
          checkboxBox.classList.add('checked');
          checkboxCard.classList.add('checked');
          checkboxTick.style.opacity = '1';
          checkboxTick.style.transform = 'scale(1)';
        } else {
          checkboxBox.classList.remove('checked');
          checkboxCard.classList.remove('checked');
          checkboxTick.style.opacity = '0';
          checkboxTick.style.transform = 'scale(0.4)';
        }
      }
    } else if (idx === 4) {
      // SC 05: Pilih Provinsi Sulawesi Tengah -> Kota Palu -> Ketik BAZNAS -> Sorot RSB Palu
      const provBox = byId('sc5-prov');
      const provVal = byId('sc5-prov-val');
      const kotaBox = byId('sc5-kota');
      const kotaVal = byId('sc5-kota-val');
      const searchBox = byId('sc5-search');
      const searchText = byId('sc5-search-text');
      const caret = byId('sc5-caret');
      const resultRsb = byId('sc5-result-rsb');
      const pickedBadge = byId('sc5-picked-badge');
      const resultOther = byId('sc5-result-other');

      if (provBox && provVal) {
        const pProv = prog(lp, 0.06, 0.1);
        if (pProv >= 0.5) {
          provVal.textContent = 'Sulawesi Tengah';
          provBox.classList.add('filled');
        } else {
          provVal.textContent = 'Pilih Provinsi...';
          provBox.classList.remove('filled');
        }
      }

      if (kotaBox && kotaVal) {
        const pKota = prog(lp, 0.2, 0.1);
        if (pKota >= 0.5) {
          kotaVal.textContent = 'Kota Palu';
          kotaBox.classList.add('filled');
        } else {
          kotaVal.textContent = 'Pilih Kota / Kabupaten...';
          kotaBox.classList.remove('filled');
        }
      }

      const typeP = prog(lp, 0.34, 0.22);
      if (searchText && searchBox && caret) {
        const typed = getTypewriterSlice('BAZNAS', typeP);
        searchText.textContent = typed || 'Ketik nama klinik...';
        searchBox.classList.toggle('active', lp >= 0.32);
        searchText.classList.toggle('placeholder', !typed);
        caret.style.opacity = lp >= 0.32 && lp < 0.62 ? (Math.floor(safeT * 4) % 2 === 0 ? '1' : '0') : '0';
      }

      const resP = easeOutBack(prog(lp, 0.56, 0.16));
      if (resultRsb) {
        resultRsb.style.opacity = clamp01(resP).toFixed(3);
      }
      if (resultOther) {
        resultOther.style.opacity = (clamp01(resP) * 0.72).toFixed(3);
      }

      animateTap('sc5-cursor', 'sc5-ripple', 'sc5-result-rsb', lp, 0.64, 0.76, 0.99);

      if (resultRsb && pickedBadge) {
        const selected = lp >= 0.76;
        resultRsb.classList.toggle('selected', selected);
        pickedBadge.style.opacity = selected ? '1' : '0';
      }
    } else if (idx === 5) {
      // SC 06: Simpan -> Setuju -> OTP WA/SMS -> 6 Digit PIN -> Sukses!
      const vConfirm = byId('sc6-view-confirm');
      const modalSetuju = byId('sc6-modal-setuju');
      const vVerify = byId('sc6-view-verify');
      const vSuccess = byId('sc6-view-success');
      const otpBanner = byId('sc6-otp-banner');
      const successCircle = byId('sc6-success-circle');

      // Phase 1: Simpan (0 - 0.22) + Setuju modal (0.20 - 0.42)
      const confirmOut = prog(lp, 0.4, 0.07);
      if (vConfirm) vConfirm.style.opacity = (1 - confirmOut).toFixed(3);
      animateTap('sc6-cursor-1', 'sc6-ripple-1', 'sc6-btn-simpan', lp, 0.04, 0.13, 0.21);

      const modalIn = easeOutCubic(prog(lp, 0.19, 0.07));
      if (modalSetuju) modalSetuju.style.opacity = (modalIn * (1 - confirmOut)).toFixed(3);
      animateTap('sc6-cursor-2', 'sc6-ripple-2', 'sc6-btn-setuju', lp, 0.24, 0.33, 0.41);

      // Phase 2: OTP + 6 Digit PIN (0.42 - 0.80)
      const verifyIn = easeOutCubic(prog(lp, 0.41, 0.07));
      const verifyOut = prog(lp, 0.78, 0.07);
      if (vVerify) {
        vVerify.style.opacity = (verifyIn * (1 - verifyOut)).toFixed(3);
      }
      if (otpBanner) {
        const otpSlide = easeOutBack(prog(lp, 0.44, 0.12));
        otpBanner.style.opacity = clamp01(otpSlide).toFixed(3);
        otpBanner.style.transform = `translateY(${((1 - otpSlide) * -36).toFixed(1)}px)`;
      }

      const pinP = prog(lp, 0.56, 0.2);
      const filledDigits = Math.floor(pinP * 6.4);
      for (let d = 0; d < 6; d++) {
        const dotEl = byId(`sc6-pin-${d}`);
        if (dotEl) {
          dotEl.classList.toggle('filled', d < filledDigits);
        }
      }

      // Phase 3: Success (0.78 - 1.0)
      const succIn = easeOutCubic(prog(lp, 0.78, 0.09));
      if (vSuccess) {
        vSuccess.style.opacity = succIn.toFixed(3);
      }
      if (successCircle) {
        const scPop = easeOutBack(prog(lp, 0.8, 0.14));
        successCircle.style.transform = `scale(${(0.5 + 0.5 * scPop).toFixed(3)})`;
      }
    } else if (idx === 6) {
      // SC 07: Kartu Kalender Tanggal 1 + Kartu WA PANDAWA BPJS 0811-8165-165
      const cardCal = byId('sc7-card-cal');
      const cardWa = byId('sc7-card-wa');
      const pCal = easeOutBack(prog(lp, 0.05, 0.2));
      const pWa = easeOutBack(prog(lp, 0.42, 0.2));

      if (cardCal) {
        cardCal.style.opacity = clamp01(pCal).toFixed(3);
        cardCal.style.transform = `translateY(${((1 - pCal) * 38).toFixed(1)}px)`;
      }
      if (cardWa) {
        cardWa.style.opacity = clamp01(pWa).toFixed(3);
        cardWa.style.transform = `translateY(${((1 - pWa) * 38).toFixed(1)}px)`;
      }
    } else if (idx === 7) {
      // SC 08: Foto Gedung RSB Palu + Kartu Jadwal/Alamat + Pulsing BAGIKAN KE KELUARGA CTA
      const z = byId('zoom-gedung');
      if (z) z.style.transform = `scale(${(1 + lp * 0.08).toFixed(4)})`;

      const locCard = byId('sc8-info-card');
      if (locCard) {
        const pLoc = easeOutBack(prog(lp, 0.16, 0.2));
        locCard.style.opacity = clamp01(pLoc).toFixed(3);
        locCard.style.transform = `translateY(${((1 - pLoc) * 30).toFixed(1)}px)`;
      }

      const ctaWrap = byId('sc8-cta-wrap');
      const ctaBtn = byId('sc8-cta-btn');
      if (ctaWrap) {
        const pCta = easeOutBack(prog(lp, 0.55, 0.2));
        ctaWrap.style.opacity = clamp01(pCta).toFixed(3);
        ctaWrap.style.transform = `translateY(${((1 - pCta) * 26).toFixed(1)}px)`;
      }
      if (ctaBtn) {
        const pulse = 1 + Math.sin(safeT * 4.2) * 0.025;
        ctaBtn.style.transform = `scale(${pulse.toFixed(4)})`;
      }
      animateTap('sc8-cursor', 'sc8-tap-ripple', null, lp, 0.72, 0.84, 0.99);
    }
  }, []);

  const fitStage = useCallback(() => {
    const vp = viewportRef.current;
    const wrap = stageWrapRef.current;
    const stg = stageRef.current;
    if (!vp || !wrap || !stg) return;

    const rect = vp.getBoundingClientRect();
    const { scale, width, height } = computeStageScale(
      rect.width || window.innerWidth,
      rect.height || window.innerHeight - 64
    );
    stageScaleRef.current = scale;
    wrap.style.width = `${width}px`;
    wrap.style.height = `${height}px`;
    stg.style.transform = `scale(${scale.toFixed(5)})`;
  }, []);

  const seekTo = useCallback(
    (sec: number) => {
      const nextT = Math.max(0, Math.min(totalDurationRef.current, sec));
      curTRef.current = nextT;
      const audio = voAudioRef.current;
      if (hasVoAudioRef.current && audio && Number.isFinite(audio.duration)) {
        try {
          audio.currentTime = nextT;
        } catch {
          // Ignore media seek constraint before ready
        }
      }
      renderAt(nextT);
    },
    [renderAt]
  );

  const togglePlay = useCallback(() => {
    setPlaying((prev) => {
      const next = !prev;
      playingRef.current = next;
      lastTsRef.current = null;
      const audio = voAudioRef.current;
      if (hasVoAudioRef.current && audio) {
        if (next) {
          audio.play().catch(() => {});
        } else {
          audio.pause();
        }
      }
      return next;
    });
  }, []);

  useEffect(() => {
    let active = true;

    const bindAudioSource = (srcUrl: string) => {
      const audio = voAudioRef.current;
      if (!audio) return;
      audio.src = srcUrl;
      audio.load();
      hasVoAudioRef.current = true;
      audio.onloadedmetadata = () => {
        if (!active) return;
        if (Number.isFinite(audio.duration) && audio.duration > 1) {
          const nextDur = Number(audio.duration.toFixed(2));
          setTotalDuration(nextDur);
          totalDurationRef.current = nextDur;
          setSceneStarts((prev) => {
            const next = sanitizeSceneStarts(prev, nextDur);
            sceneStartsRef.current = next;
            return next;
          });
        }
      };
      if (playingRef.current) {
        audio.currentTime = curTRef.current;
        audio.play().catch(() => {});
      }
    };

    const unlockAudioOnGesture = () => {
      const audio = voAudioRef.current;
      if (playingRef.current && hasVoAudioRef.current && audio && audio.paused) {
        audio.currentTime = curTRef.current;
        audio.play().catch(() => {});
      }
      window.removeEventListener('pointerdown', unlockAudioOnGesture);
      window.removeEventListener('keydown', unlockAudioOnGesture);
    };
    window.addEventListener('pointerdown', unlockAudioOnGesture);
    window.addEventListener('keydown', unlockAudioOnGesture);

    (async () => {
      const [assetsMap, cfg] = await Promise.all([loadAllAssetRecords(), loadStudioConfig()]);
      if (!active) return;

      if (cfg) {
        const clampedPos = clampLogoPosition(cfg.logoX, cfg.logoY);
        setLogoX(clampedPos.x);
        setLogoY(clampedPos.y);
        setLogoSize(clampLogoSize(cfg.logoSize).size);
        setLogoStyle(cfg.logoStyle);
        if (Array.isArray(cfg.sceneStarts) && cfg.sceneStarts.length === SCENES.length) {
          const sanitized = sanitizeSceneStarts(cfg.sceneStarts, totalDurationRef.current);
          setSceneStarts(sanitized);
          sceneStartsRef.current = sanitized;
        }
      }

      const customVo = assetsMap.vo;
      if (customVo) {
        setVoInfo({ url: customVo.dataUrl, name: customVo.fileName });
        bindAudioSource(customVo.dataUrl);
      } else {
        bindAudioSource(DEFAULT_VO_ASSET.url);
      }

      if (assetsMap.logo) {
        setLogoInfo({ url: assetsMap.logo.dataUrl, name: assetsMap.logo.fileName });
      }

      const mergedPhotos: Partial<Record<PhotoSlotKey, MediaAssetRef>> = { ...DEFAULT_PHOTO_ASSETS };
      for (const [k, rec] of Object.entries(assetsMap)) {
        if (k === 'char3d' || k === 'gedung') {
          mergedPhotos[k as PhotoSlotKey] = { url: rec.dataUrl, name: rec.fileName };
        }
      }
      setPhotos(mergedPhotos);
    })();

    return () => {
      active = false;
      window.removeEventListener('pointerdown', unlockAudioOnGesture);
      window.removeEventListener('keydown', unlockAudioOnGesture);
    };
  }, []);

  useEffect(() => {
    fitStage();
    renderAt(0);

    window.stepAndExport = (sec: number) => {
      setPlaying(false);
      playingRef.current = false;
      const audio = voAudioRef.current;
      if (hasVoAudioRef.current && audio) {
        try {
          audio.pause();
        } catch {
          // ignore
        }
      }
      const nextT = Math.max(0, Math.min(totalDurationRef.current, Number(sec) || 0));
      curTRef.current = nextT;
      renderAt(nextT);
    };
    window.assetsReady = true;

    let rafId = 0;
    const loop = (ts: number) => {
      if (playingRef.current) {
        const audio = voAudioRef.current;
        if (hasVoAudioRef.current && audio && !audio.paused && Number.isFinite(audio.currentTime)) {
          curTRef.current = audio.currentTime;
          if (curTRef.current >= totalDurationRef.current) {
            curTRef.current = 0;
            audio.currentTime = 0;
          }
        } else {
          if (lastTsRef.current !== null) {
            curTRef.current =
              (curTRef.current + (ts - lastTsRef.current) / 1000) % totalDurationRef.current;
          }
          lastTsRef.current = ts;
        }
        renderAt(curTRef.current);
      } else {
        lastTsRef.current = null;
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && viewportRef.current) {
      ro = new ResizeObserver(fitStage);
      ro.observe(viewportRef.current);
    }
    window.addEventListener('resize', fitStage);

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('resize', fitStage);
    };
  }, [fitStage, renderAt]);

  const toggleFullscreen = useCallback(() => {
    setFullscreenMode((prev) => {
      const next = !prev;
      if (next && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else if (!next && document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      setTimeout(fitStage, 60);
      return next;
    });
  }, [fitStage]);

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setFullscreenMode(false);
        setTimeout(fitStage, 60);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if (e.key === 'Escape') {
        if (fullscreenMode) {
          setFullscreenMode(false);
          setTimeout(fitStage, 60);
        } else if (drawerOpen) {
          setDrawerOpen(false);
        }
        return;
      }
      if (isInput) return;

      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        seekTo(curTRef.current + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        seekTo(curTRef.current - 1);
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === 'z' || e.key === 'Z') {
        e.preventDefault();
        setSafeZoneVisible((v) => !v);
      }
    };

    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen, fitStage, fullscreenMode, seekTo, toggleFullscreen, togglePlay]);

  async function handleUploadVo(file: File) {
    const dataUrl = await fileToDataUrl(file);
    const audio = voAudioRef.current;
    setVoInfo({ url: dataUrl, name: file.name });
    await saveAssetRecord({
      key: 'vo',
      dataUrl,
      fileName: file.name,
      mimeType: file.type,
      updatedAt: Date.now(),
    });

    if (audio) {
      audio.src = dataUrl;
      audio.load();
      audio.onloadedmetadata = () => {
        if (Number.isFinite(audio.duration) && audio.duration > 1) {
          const nextDur = Number(audio.duration.toFixed(2));
          setTotalDuration(nextDur);
          totalDurationRef.current = nextDur;
          const scaled = scaleSceneStarts(nextDur);
          setSceneStarts(scaled);
          sceneStartsRef.current = scaled;
          hasVoAudioRef.current = true;
          seekTo(0);
          setPlaying(true);
          playingRef.current = true;
          audio.play().catch(() => {});
        }
      };
    }
  }

  async function handleRemoveVo() {
    const audio = voAudioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    hasVoAudioRef.current = false;
    setVoInfo(null);
    setTotalDuration(DEFAULT_DURATION);
    totalDurationRef.current = DEFAULT_DURATION;
    const defaults = SCENES.map((s) => s.defStart);
    setSceneStarts(defaults);
    sceneStartsRef.current = defaults;
    await deleteAssetRecord('vo');
    seekTo(0);
  }

  async function handleUploadLogo(file: File) {
    const dataUrl = await fileToDataUrl(file);
    setLogoInfo({ url: dataUrl, name: file.name });
    await saveAssetRecord({
      key: 'logo',
      dataUrl,
      fileName: file.name,
      mimeType: file.type,
      updatedAt: Date.now(),
    });
  }

  async function handleRemoveLogo() {
    setLogoInfo(null);
    await deleteAssetRecord('logo');
  }

  async function handleUploadPhoto(slot: PhotoSlotKey, file: File) {
    const dataUrl = await fileToDataUrl(file);
    setPhotos((prev) => ({
      ...prev,
      [slot]: { url: dataUrl, name: file.name },
    }));
    await saveAssetRecord({
      key: slot,
      dataUrl,
      fileName: file.name,
      mimeType: file.type,
      updatedAt: Date.now(),
    });
  }

  async function handleRemovePhoto(slot: PhotoSlotKey) {
    setPhotos((prev) => {
      const next = { ...prev };
      delete next[slot];
      return next;
    });
    await deleteAssetRecord(slot);
  }

  async function handleResetAllAssets() {
    await clearAllStoredAssets();
    setVoInfo(DEFAULT_VO_ASSET);
    const audio = voAudioRef.current;
    if (audio) {
      audio.src = DEFAULT_VO_ASSET.url;
      audio.load();
      hasVoAudioRef.current = true;
      if (playingRef.current) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      }
    }
    setLogoInfo(DEFAULT_LOGO_ASSET);
    setPhotos({ ...DEFAULT_PHOTO_ASSETS });
    setLogoX(0);
    setLogoY(130);
    setLogoSize(200);
    setLogoStyle('light');
    const defaults = SCENES.map((s) => s.defStart);
    setSceneStarts(defaults);
    sceneStartsRef.current = defaults;
    seekTo(0);
  }

  function handleNudgeSceneStart(idx: number, delta: number) {
    setSceneStarts((prev) => {
      const next = [...prev];
      next[idx] = Number((next[idx] + delta).toFixed(2));
      const sanitized = sanitizeSceneStarts(next, totalDurationRef.current);
      sceneStartsRef.current = sanitized;
      renderAt(curTRef.current);
      return sanitized;
    });
  }

  function handleSetSceneStartToNow(idx: number) {
    setSceneStarts((prev) => {
      const next = [...prev];
      next[idx] = Number(curTRef.current.toFixed(2));
      const sanitized = sanitizeSceneStarts(next, totalDurationRef.current);
      sceneStartsRef.current = sanitized;
      renderAt(curTRef.current);
      return sanitized;
    });
  }

  function handleResetSync() {
    const scaled = scaleSceneStarts(totalDurationRef.current);
    setSceneStarts(scaled);
    sceneStartsRef.current = scaled;
    renderAt(curTRef.current);
  }

  function handleLogoPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (fullscreenMode) return;
    dragStateRef.current = {
      active: true,
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: logoPosRef.current.x,
      originY: logoPosRef.current.y,
    };
    e.currentTarget.classList.add('dragging');
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    e.preventDefault();
    e.stopPropagation();
  }

  function handleLogoPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragStateRef.current.active) return;
    const dx = (e.clientX - dragStateRef.current.startClientX) / Math.max(0.05, stageScaleRef.current);
    const dy = (e.clientY - dragStateRef.current.startClientY) / Math.max(0.05, stageScaleRef.current);
    const clamped = clampLogoPosition(
      dragStateRef.current.originX + dx,
      dragStateRef.current.originY + dy
    );
    setLogoX(clamped.x);
    setLogoY(clamped.y);
  }

  function handleLogoPointerEnd(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    e.currentTarget.classList.remove('dragging');
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  }

  async function handleExportHtml() {
    const photoDataUrls: Partial<Record<PhotoSlotKey, string>> = {};
    for (const [k, val] of Object.entries(photos)) {
      if (val?.url) photoDataUrls[k as PhotoSlotKey] = val.url;
    }
    await exportStandaloneHtml({
      voDataUrl: voInfo?.url || '',
      logoDataUrl: logoInfo?.url || '',
      photos: photoDataUrls,
      logoX,
      logoY,
      logoSize,
      logoStyle,
      sceneStarts,
    });
  }

  return (
    <div
      className={`w-screen h-screen flex flex-col overflow-hidden bg-[#0f172a] text-[#f8fafc] select-none${
        fullscreenMode ? ' fullscreen-active' : ''
      }`}
    >
      <audio
        ref={voAudioRef}
        id="vo-audio"
        preload="auto"
        onEnded={() => {
          const audio = voAudioRef.current;
          if (playingRef.current && audio) {
            audio.currentTime = 0;
            audio.play().catch(() => {});
          }
        }}
      />

      {fullscreenMode && (
        <button
          id="fs-hint"
          type="button"
          onClick={() => {
            setFullscreenMode(false);
            if (document.fullscreenElement && document.exitFullscreen) {
              document.exitFullscreen().catch(() => {});
            }
            setTimeout(fitStage, 60);
          }}
          className="fixed top-3.5 right-3.5 z-50 bg-slate-900/85 text-slate-200 border border-white/20 rounded-[10px] px-3.5 py-2 text-xs font-bold cursor-pointer"
        >
          Tekan ESC atau klik di sini untuk keluar Fullscreen
        </button>
      )}

      {/* Centered 9:16 Stage Viewport */}
      <main
        ref={viewportRef}
        id="viewport"
        className="flex-1 min-h-0 relative flex items-center justify-center overflow-hidden"
        style={{ background: 'radial-gradient(circle at 50% 35%, #1e293b 0%, #0f172a 75%)' }}
      >
        <div
          ref={stageWrapRef}
          id="stage-wrap"
          className="relative shrink-0 rounded-[18px] overflow-hidden bg-[#ecfdf5]"
          style={{
            boxShadow: '0 28px 80px rgba(0, 0, 0, 0.58), 0 0 0 1px rgba(255, 255, 255, 0.12)',
          }}
        >
          <div
            ref={stageRef}
            id="stage"
            data-testid="motion-stage"
            className="w-[1080px] h-[1920px] relative overflow-hidden origin-top-left text-[#0f172a]"
            style={{ background: 'linear-gradient(155deg, #ecfdf5 0%, #e0f2fe 52%, #f8fafc 100%)' }}
          >
            {/* Clean Daylight Ambient Background */}
            <div className="stage-bg-dot-grid" />
            <div className="ambient-orb orb-emerald" id="orb-1" />
            <div className="ambient-orb orb-sky" id="orb-2" />
            <div className="ambient-orb orb-orange" id="orb-3" />

            {/* Top-Left Minimal Scene Counter */}
            <div className="hud-sc-pill">
              <span className="hud-dot" />
              <span ref={hudScTextRef} id="hud-sc-text">
                SC 01 / 08
              </span>
            </div>

            {/* Permanent Large Top-Center Draggable Logo Box */}
            <div
              ref={logoDraggableRef}
              className="logo-anchor"
              id="logo-draggable"
              title="Geser untuk memindahkan posisi logo"
              onPointerDown={handleLogoPointerDown}
              onPointerMove={handleLogoPointerMove}
              onPointerUp={handleLogoPointerEnd}
              onPointerCancel={handleLogoPointerEnd}
            >
              <div
                className={`logo-card style-${logoStyle}${logoInfo ? ' has-custom' : ''}`}
                id="logo-card"
              >
                {logoInfo && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    className="logo-custom-img"
                    id="logo-custom-img"
                    src={logoInfo.url}
                    alt="Logo RSB Sitti Masyithah Palu"
                    draggable={false}
                    referrerPolicy="no-referrer"
                  />
                )}
                <div className="logo-fallback" id="logo-fallback">
                  <svg className="logo-garuda-svg" viewBox="0 0 120 100" fill="none" aria-hidden="true">
                    <path
                      d="M60 12 L72 28 L98 22 L84 44 L106 54 L78 64 L84 86 L60 74 L36 86 L42 64 L14 54 L36 44 L22 22 L48 28 Z"
                      fill="#FACC15"
                      stroke="#CA8A04"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M48 36 H72 V58 C72 66 60 72 60 72 C60 72 48 66 48 58 V36 Z"
                      fill="#059669"
                      stroke="#FFFFFF"
                      strokeWidth="2.5"
                    />
                    <path d="M60 44 V62 M51 53 H69" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
                  </svg>
                  <div className="logo-baznas-title">BAZNAS</div>
                  <div className="logo-rsb-sub">RUMAH SEHAT BAZNAS PALU</div>
                </div>
              </div>
              <div className="logo-drag-badge">✥ Geser Logo</div>
            </div>

            {/* 8 Animated Motion Scenes */}
            <StageScenes photos={photos} />

            {/* Persistent Bottom Subtitle & Progress Bar */}
            <div className="hud-bottom">
              <div ref={subtitleBoxRef} className="subtitle-box" id="subtitle-box">
                Warga Palu, tahu nggak?
              </div>
              <div className="hud-progress-track">
                <div ref={hudProgressFillRef} className="hud-progress-fill" id="hud-progress-fill" />
              </div>
            </div>

            {/* Optional 9:16 Safe Zone Overlay */}
            <div
              className={`safe-zone-overlay${safeZoneVisible ? ' visible' : ''}`}
              id="safe-zone-overlay"
            >
              <div className="sz-mask" style={{ top: 0, left: 0, right: 0, height: '180px' }}>
                SAFE ZONE ATAS (REELS / TIKTOK)
              </div>
              <div className="sz-mask" style={{ bottom: 0, left: 0, right: 0, height: '320px' }}>
                SAFE ZONE BAWAH (CAPTION UI)
              </div>
              <div
                className="sz-mask"
                style={{ top: '180px', right: 0, bottom: '320px', width: '140px', writingMode: 'vertical-rl' }}
              >
                TOMBOL LIKE / SHARE
              </div>
            </div>
          </div>
        </div>
      </main>

      {!fullscreenMode && (
        <PlayerBar
          playing={playing}
          totalDuration={totalDuration}
          activeSceneIdx={activeSceneIdx}
          safeZoneVisible={safeZoneVisible}
          scrubberRef={scrubberRef}
          timecodeRef={timecodeRef}
          onTogglePlay={togglePlay}
          onScrub={seekTo}
          onJumpScene={(idx) => {
            const starts = sceneStartsRef.current;
            const startT = starts[idx] ?? 0;
            const endT = idx < SCENES.length - 1 ? starts[idx + 1] : totalDurationRef.current;
            const dur = Math.max(0.5, endT - startT);
            const targetT = playingRef.current
              ? startT + 0.05
              : startT + Math.min(dur * 0.85, Math.max(0.4, dur - 0.15));
            seekTo(targetT);
          }}
          onToggleSafeZone={() => setSafeZoneVisible((v) => !v)}
          onToggleFullscreen={toggleFullscreen}
          onOpenDrawer={() => setDrawerOpen(true)}
        />
      )}

      <AssetDrawer
        open={drawerOpen}
        activeSceneIdx={activeSceneIdx}
        totalDuration={totalDuration}
        sceneStarts={sceneStarts}
        voInfo={voInfo}
        logoInfo={logoInfo}
        logoSize={logoSize}
        logoX={logoX}
        logoY={logoY}
        logoStyle={logoStyle}
        photos={photos}
        syncClockRef={syncClockRef}
        onClose={() => setDrawerOpen(false)}
        onUploadVo={handleUploadVo}
        onRemoveVo={handleRemoveVo}
        onUploadLogo={handleUploadLogo}
        onRemoveLogo={handleRemoveLogo}
        onChangeLogoSize={(val) => setLogoSize(clampLogoSize(val).size)}
        onChangeLogoX={(val) => setLogoX(clampLogoPosition(val, logoPosRef.current.y).x)}
        onChangeLogoY={(val) => setLogoY(clampLogoPosition(logoPosRef.current.x, val).y)}
        onResetLogoPos={() => {
          setLogoX(0);
          setLogoY(130);
        }}
        onChangeLogoStyle={setLogoStyle}
        onUploadPhoto={handleUploadPhoto}
        onRemovePhoto={handleRemovePhoto}
        onNudgeSceneStart={handleNudgeSceneStart}
        onSetSceneStartToNow={handleSetSceneStartToNow}
        onResetSync={handleResetSync}
        onExportHtml={handleExportHtml}
        onResetAllAssets={handleResetAllAssets}
        onSyncTabOpen={() => {
          if (syncClockRef.current) {
            syncClockRef.current.textContent = `${curTRef.current.toFixed(2)}s / ${totalDurationRef.current.toFixed(2)}s`;
          }
        }}
      />
    </div>
  );
}
