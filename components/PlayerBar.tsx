'use client';

import React from 'react';
import { Play, Pause, ShieldAlert, Maximize2, FolderOpen } from 'lucide-react';
import { SCENES, fmtTime } from '@/lib/motion-engine';

interface PlayerBarProps {
  playing: boolean;
  totalDuration: number;
  activeSceneIdx: number;
  safeZoneVisible: boolean;
  scrubberRef: React.RefObject<HTMLInputElement | null>;
  timecodeRef: React.RefObject<HTMLSpanElement | null>;
  onTogglePlay: () => void;
  onScrub: (val: number) => void;
  onJumpScene: (idx: number) => void;
  onToggleSafeZone: () => void;
  onToggleFullscreen: () => void;
  onOpenDrawer: () => void;
}

export function PlayerBar({
  playing,
  totalDuration,
  activeSceneIdx,
  safeZoneVisible,
  scrubberRef,
  timecodeRef,
  onTogglePlay,
  onScrub,
  onJumpScene,
  onToggleSafeZone,
  onToggleFullscreen,
  onOpenDrawer,
}: PlayerBarProps) {
  return (
    <footer className="min-h-16 bg-[#0b1120] border-t border-white/10 px-3.5 py-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 z-40 shrink-0">
      <div className="flex items-center gap-2">
        <button
          id="btn-play"
          type="button"
          onClick={onTogglePlay}
          aria-label={playing ? 'Pause animasi' : 'Putar animasi'}
          className="inline-flex items-center gap-1.5 rounded-[10px] px-3 py-2 text-xs font-bold bg-[#059669] hover:bg-[#047857] text-white border border-[#34d399] transition-transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
        >
          {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{playing ? 'Pause' : 'Play'}</span>
        </button>

        <span
          ref={timecodeRef}
          id="timecode"
          className="font-mono-tabular text-xs font-bold text-slate-300 whitespace-nowrap"
        >
          00:00 / {fmtTime(totalDuration)}
        </span>
      </div>

      <div className="flex-1 min-w-[160px] flex items-center gap-2.5">
        <input
          ref={scrubberRef}
          id="scrubber"
          type="range"
          min={0}
          max={totalDuration}
          step={0.02}
          defaultValue={0}
          onInput={(e) => onScrub(parseFloat((e.target as HTMLInputElement).value) || 0)}
          aria-label="Timeline Scrubber"
          className="w-full h-1.5 accent-[#10b981] cursor-pointer"
        />
      </div>

      <div className="flex items-center gap-1 flex-wrap" aria-label="Lompat Adegan">
        {SCENES.map((sc, idx) => {
          const isActive = idx === activeSceneIdx;
          const numStr = String(idx + 1).padStart(2, '0');
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => onJumpScene(idx)}
              title={`SC ${numStr}: ${sc.label}`}
              aria-label={`Lompat ke SC ${numStr}: ${sc.label}`}
              aria-pressed={isActive}
              className={`w-7 h-7 rounded-[7px] border font-mono-tabular text-[11px] font-extrabold inline-flex items-center justify-center transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#059669] border-[#34d399] text-white'
                  : 'bg-[#1e293b] border-white/15 text-slate-300 hover:bg-[#334155] hover:text-white'
              }`}
            >
              {numStr}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        <button
          id="btn-sz"
          type="button"
          onClick={onToggleSafeZone}
          aria-pressed={safeZoneVisible}
          className={`inline-flex items-center gap-1.5 rounded-[10px] px-3 py-2 text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            safeZoneVisible
              ? 'bg-[#0284c7] border-[#7dd3fc] text-white'
              : 'bg-[#1e293b] border-white/15 text-slate-100 hover:bg-[#334155]'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Safe Zone</span>
        </button>

        <button
          id="btn-fs"
          type="button"
          onClick={onToggleFullscreen}
          className="inline-flex items-center gap-1.5 rounded-[10px] px-3 py-2 text-xs font-bold bg-[#1e293b] hover:bg-[#334155] text-slate-100 border border-white/15 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span>Fullscreen</span>
        </button>

        <button
          id="btn-drawer"
          type="button"
          onClick={onOpenDrawer}
          className="inline-flex items-center gap-1.5 rounded-[10px] px-3 py-2 text-xs font-bold bg-[#f97316] hover:bg-[#ea580c] text-white border border-[#fdba74] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <FolderOpen className="w-3.5 h-3.5" />
          <span>Aset, Logo &amp; VO</span>
        </button>
      </div>
    </footer>
  );
}
