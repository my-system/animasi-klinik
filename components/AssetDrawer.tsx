'use client';

import React, { useRef, useState } from 'react';
import {
  X,
  Upload,
  RotateCcw,
  Trash2,
  Download,
  Mic,
  Image as ImageIcon,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import {
  SCENES,
  PHOTO_SLOTS,
  type LogoStyleMode,
  type PhotoSlotKey,
} from '@/lib/motion-engine';

interface AssetDrawerProps {
  open: boolean;
  activeSceneIdx: number;
  totalDuration: number;
  sceneStarts: number[];
  voInfo: { url: string; name: string } | null;
  logoInfo: { url: string; name: string } | null;
  logoSize: number;
  logoX: number;
  logoY: number;
  logoStyle: LogoStyleMode;
  photos: Partial<Record<PhotoSlotKey, { url: string; name: string }>>;
  syncClockRef: React.RefObject<HTMLDivElement | null>;
  onClose: () => void;
  onUploadVo: (file: File) => void;
  onRemoveVo: () => void;
  onUploadLogo: (file: File) => void;
  onRemoveLogo: () => void;
  onChangeLogoSize: (val: number) => void;
  onChangeLogoX: (val: number) => void;
  onChangeLogoY: (val: number) => void;
  onResetLogoPos: () => void;
  onChangeLogoStyle: (mode: LogoStyleMode) => void;
  onUploadPhoto: (slot: PhotoSlotKey, file: File) => void;
  onRemovePhoto: (slot: PhotoSlotKey) => void;
  onNudgeSceneStart: (idx: number, delta: number) => void;
  onSetSceneStartToNow: (idx: number) => void;
  onResetSync: () => void;
  onExportHtml: () => Promise<void>;
  onResetAllAssets: () => void;
  onSyncTabOpen?: () => void;
}

export function AssetDrawer({
  open,
  activeSceneIdx,
  totalDuration,
  sceneStarts,
  voInfo,
  logoInfo,
  logoSize,
  logoX,
  logoY,
  logoStyle,
  photos,
  syncClockRef,
  onClose,
  onUploadVo,
  onRemoveVo,
  onUploadLogo,
  onRemoveLogo,
  onChangeLogoSize,
  onChangeLogoX,
  onChangeLogoY,
  onResetLogoPos,
  onChangeLogoStyle,
  onUploadPhoto,
  onRemovePhoto,
  onNudgeSceneStart,
  onSetSceneStartToNow,
  onResetSync,
  onExportHtml,
  onResetAllAssets,
  onSyncTabOpen,
}: AssetDrawerProps) {
  const [activeTab, setActiveTab] = useState<'assets' | 'sync'>('assets');
  const [exporting, setExporting] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (open && activeTab === 'sync') {
      onSyncTabOpen?.();
    }
  }, [open, activeTab, onSyncTabOpen]);

  const uploadedPhotoCount = Object.keys(photos).length;

  async function handleExportClick() {
    setExporting(true);
    setExportNotice(null);
    try {
      await onExportHtml();
      setExportNotice('File HTML lengkap berhasil diunduh.');
    } catch (err) {
      setExportNotice(err instanceof Error ? err.message : 'Gagal mengekspor HTML.');
    } finally {
      setExporting(false);
    }
  }

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden={!open}
        className={`fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 transition-opacity duration-200 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Panel Aset, Logo dan VO"
        hidden={!open}
        className={`fixed top-0 right-0 bottom-0 w-[min(450px,94vw)] bg-[#0f172a] border-l border-white/15 z-50 flex flex-col shadow-[-20px_0_60px_rgba(0,0,0,0.55)] transition-transform duration-250 ease-out ${
          open ? 'translate-x-0' : 'translate-x-full pointer-events-none'
        }`}
      >
        <div className="px-4 py-3.5 border-b border-white/10 flex items-center justify-between gap-2.5">
          <div>
            <div className="text-[15px] font-extrabold text-slate-50">Aset, Logo &amp; Voice Over</div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Tersimpan otomatis di browser ({uploadedPhotoCount}/{PHOTO_SLOTS.length} foto terpasang)
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel aset"
            className="inline-flex items-center gap-1 rounded-[10px] px-3 py-1.5 text-xs font-bold bg-[#1e293b] hover:bg-[#334155] text-slate-100 border border-white/15 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Tutup</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 px-4 py-2.5 bg-[#0b1120] border-b border-white/10">
          <button
            type="button"
            onClick={() => setActiveTab('assets')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-[10px] px-2.5 py-2 text-xs font-extrabold border cursor-pointer transition-colors ${
              activeTab === 'assets'
                ? 'bg-[#059669] border-[#34d399] text-white'
                : 'bg-[#1e293b] border-white/10 text-slate-300 hover:bg-[#334155]'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Aset &amp; Audio VO</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sync')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-[10px] px-2.5 py-2 text-xs font-extrabold border cursor-pointer transition-colors ${
              activeTab === 'sync'
                ? 'bg-[#059669] border-[#34d399] text-white'
                : 'bg-[#1e293b] border-white/10 text-slate-300 hover:bg-[#334155]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Sinkronisasi Waktu VO</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5">
          {activeTab === 'assets' ? (
            <>
              {/* Audio VO Box */}
              <div className="rounded-[14px] p-3.5 border border-emerald-500/50 bg-gradient-to-br from-emerald-500/15 to-[#1e293b]">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[12.5px] font-extrabold text-slate-50">
                    <Mic className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Audio Voice Over (.wav / .mp3)</span>
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <label className="inline-flex items-center gap-1 bg-[#059669] hover:bg-[#047857] text-white px-3 py-1.5 rounded-lg text-[11.5px] font-extrabold cursor-pointer whitespace-nowrap shrink-0">
                      <Upload className="w-3 h-3 shrink-0" />
                      <span>Upload VO</span>
                      <input
                        id="input-vo"
                        type="file"
                        accept=".wav,.mp3,.m4a,audio/*"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) onUploadVo(file);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    {voInfo && (
                      <button
                        type="button"
                        onClick={onRemoveVo}
                        aria-label="Hapus audio VO"
                        className="p-1.5 rounded-lg bg-slate-900 text-rose-300 border border-rose-400/30 hover:bg-rose-950/50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="text-[11.5px] text-slate-300">
                  {voInfo ? (
                    <span className="inline-flex items-center gap-1 text-emerald-300 font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      {voInfo.name} ({totalDuration.toFixed(1)}s) — Audio-Master aktif
                    </span>
                  ) : (
                    <span>Belum ada file VO — memakai durasi default {totalDuration.toFixed(1)} detik.</span>
                  )}
                </div>
              </div>

              {/* Logo Box */}
              <div className="rounded-[14px] p-3.5 border border-white/10 bg-[#1e293b]">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[13px] font-extrabold text-slate-50">
                    Logo RSB (Bisa Digeser Langsung)
                  </span>
                  <div className="flex items-center gap-1.5">
                    <input
                      ref={logoInputRef}
                      id="input-logo"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) onUploadLogo(file);
                        e.target.value = '';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => logoInputRef.current?.click()}
                      className="inline-flex items-center gap-1 bg-[#059669] hover:bg-[#047857] text-white px-3 py-1.5 rounded-lg text-[11.5px] font-extrabold cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Upload className="w-3 h-3 shrink-0" />
                      <span>Upload Logo</span>
                    </button>
                    {logoInfo && (
                      <button
                        type="button"
                        onClick={onRemoveLogo}
                        className="px-2 py-1.5 rounded-lg bg-[#0f172a] text-rose-300 border border-rose-400/40 text-[11px] font-bold cursor-pointer"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </div>

                <div className="text-[11px] text-slate-400 mb-2">
                  {logoInfo ? (
                    <span className="text-emerald-400 font-bold">Terpasang: {logoInfo.name}</span>
                  ) : (
                    'Menggunakan emblem bawaan (klik Upload Logo untuk ganti)'
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="w-full h-[68px] rounded-lg bg-[#0f172a] border border-dashed border-white/20 flex items-center justify-center text-[11px] text-slate-400 overflow-hidden mb-3 cursor-pointer hover:border-emerald-400/50"
                >
                  {logoInfo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={logoInfo.url}
                      alt="Preview Logo RSB"
                      className="w-full h-full object-contain bg-white p-1"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span>Default Emblem BAZNAS (Tengah Atas)</span>
                  )}
                </button>

                <div className="space-y-2.5">
                  <div>
                    <div className="flex justify-between text-[11.5px] font-bold text-slate-200 mb-1">
                      <label htmlFor="input-logo-size">Ukuran Logo</label>
                      <span className="font-mono-tabular text-emerald-400">{logoSize}px</span>
                    </div>
                    <input
                      id="input-logo-size"
                      type="range"
                      min={120}
                      max={320}
                      step={2}
                      value={logoSize}
                      onChange={(e) => onChangeLogoSize(Number(e.target.value))}
                      className="w-full accent-[#10b981] cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11.5px] font-bold text-slate-200 mb-1">
                      <label htmlFor="input-logo-y">Posisi Atas–Bawah (Y)</label>
                      <span className="font-mono-tabular text-sky-400">{logoY}px</span>
                    </div>
                    <input
                      id="input-logo-y"
                      type="range"
                      min={20}
                      max={600}
                      step={2}
                      value={logoY}
                      onChange={(e) => onChangeLogoY(Number(e.target.value))}
                      className="w-full accent-[#38bdf8] cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11.5px] font-bold text-slate-200 mb-1">
                      <label htmlFor="input-logo-x">Posisi Kiri–Kanan (X)</label>
                      <span className="font-mono-tabular text-orange-400">{logoX}px</span>
                    </div>
                    <input
                      id="input-logo-x"
                      type="range"
                      min={-350}
                      max={350}
                      step={2}
                      value={logoX}
                      onChange={(e) => onChangeLogoX(Number(e.target.value))}
                      className="w-full accent-[#f97316] cursor-pointer"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onResetLogoPos}
                  className="w-full mt-2.5 inline-flex items-center justify-center gap-1.5 rounded-[10px] px-3 py-2 text-xs font-bold bg-[#0f172a] hover:bg-[#334155] text-slate-100 border border-white/15 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Posisi Tengah (X:0, Y:130)</span>
                </button>

                <div className="grid grid-cols-3 gap-1.5 mt-2.5">
                  {(
                    [
                      { mode: 'dark', label: 'Kartu Gelap' },
                      { mode: 'light', label: 'Kartu Putih' },
                      { mode: 'transparent', label: 'Transparan' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.mode}
                      type="button"
                      onClick={() => onChangeLogoStyle(item.mode)}
                      className={`rounded-lg px-2 py-2 text-[11px] font-bold border cursor-pointer transition-colors ${
                        logoStyle === item.mode
                          ? 'bg-[#059669] border-[#34d399] text-white'
                          : 'bg-[#0f172a] border-white/15 text-slate-300 hover:bg-[#334155]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 9 Photo Slots */}
              <div className="grid grid-cols-2 gap-2.5">
                {PHOTO_SLOTS.map((slot) => {
                  const photo = photos[slot.key];
                  return (
                    <div
                      key={slot.key}
                      className={`rounded-xl p-2.5 border flex flex-col gap-2 ${
                        slot.featured
                          ? 'col-span-2 border-sky-400 bg-gradient-to-br from-sky-500/20 to-[#1e293b]'
                          : 'border-white/10 bg-[#1e293b]'
                      }`}
                    >
                      {slot.featured ? (
                        <>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-sky-300">
                              ⭐ {slot.title}
                            </span>
                            <div className="flex items-center gap-1">
                              <label className="inline-flex items-center gap-1 bg-[#059669] hover:bg-[#047857] text-white px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold cursor-pointer whitespace-nowrap shrink-0">
                                <Upload className="w-3 h-3 shrink-0" />
                                <span>Pilih Foto</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  data-slot={slot.key}
                                  className="sr-only"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) onUploadPhoto(slot.key, file);
                                    e.target.value = '';
                                  }}
                                />
                              </label>
                              {photo && (
                                <button
                                  type="button"
                                  onClick={() => onRemovePhoto(slot.key)}
                                  aria-label={`Hapus foto ${slot.title}`}
                                  className="p-1.5 rounded-lg bg-[#0f172a] text-rose-300 border border-rose-400/30 cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </div>
                          <div className="w-full h-[68px] rounded-lg bg-[#0f172a] border border-dashed border-white/20 flex items-center justify-center text-[10.5px] text-slate-400 overflow-hidden">
                            {photo ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={photo.url}
                                alt={`Preview ${slot.key}`}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <span>{slot.placeholderLabel}</span>
                            )}
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="w-full h-[68px] rounded-lg bg-[#0f172a] border border-dashed border-white/20 flex items-center justify-center text-[10.5px] text-slate-400 overflow-hidden">
                            {photo ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={photo.url}
                                alt={`Preview ${slot.key}`}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <span>{slot.placeholderLabel}</span>
                            )}
                          </div>
                          <div className="text-[11px] font-extrabold text-slate-100 truncate" title={slot.title}>
                            {slot.title}
                          </div>
                          <div className="flex items-center gap-1">
                            <label className="flex-1 inline-flex items-center justify-center gap-1 bg-[#059669] hover:bg-[#047857] text-white px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold cursor-pointer">
                              <Upload className="w-3 h-3" />
                              <span>Pilih Foto</span>
                              <input
                                type="file"
                                accept="image/*"
                                data-slot={slot.key}
                                className="sr-only"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) onUploadPhoto(slot.key, file);
                                  e.target.value = '';
                                }}
                              />
                            </label>
                            {photo && (
                              <button
                                type="button"
                                onClick={() => onRemovePhoto(slot.key)}
                                aria-label={`Hapus foto ${slot.title}`}
                                className="p-1.5 rounded-lg bg-[#0f172a] text-rose-300 border border-rose-400/30 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Standalone Export & Reset Actions */}
              <div className="rounded-[14px] p-3.5 border border-white/10 bg-[#1e293b] space-y-2">
                <div className="text-[12.5px] font-extrabold text-slate-100">Paket HTML Mandiri &amp; Reset</div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Unduh file HTML lengkap dengan seluruh logo, foto, dan audio VO yang sudah Anda pasang agar bisa diputar offline di mana saja.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={exporting}
                    onClick={handleExportClick}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-[10px] px-3 py-2 text-xs font-extrabold bg-[#0284c7] hover:bg-[#0369a1] disabled:opacity-60 text-white cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{exporting ? 'Menyiapkan HTML...' : 'Unduh HTML Lengkap'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onResetAllAssets}
                    className="inline-flex items-center justify-center gap-1 rounded-[10px] px-3 py-2 text-xs font-bold bg-[#0f172a] hover:bg-rose-950/60 text-rose-300 border border-rose-400/30 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Reset Aset</span>
                  </button>
                </div>
                {exportNotice && (
                  <div className="text-[11px] font-semibold text-emerald-300">{exportNotice}</div>
                )}
              </div>
            </>
          ) : (
            /* TAB 2: SINKRONISASI WAKTU VO */
            <div className="space-y-2.5">
              <div className="rounded-[14px] p-3.5 border border-white/10 bg-[#1e293b] flex items-center justify-between gap-2.5">
                <div>
                  <div className="text-[11px] text-slate-400">Posisi Waktu Saat Ini</div>
                  <div
                    ref={syncClockRef}
                    className="font-mono-tabular text-base font-extrabold text-emerald-400"
                  >
                    0.00s / {totalDuration.toFixed(2)}s
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onResetSync}
                  className="inline-flex items-center gap-1.5 rounded-[10px] px-3 py-2 text-xs font-bold bg-[#0f172a] hover:bg-[#334155] text-slate-100 border border-white/15 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Waktu</span>
                </button>
              </div>

              {SCENES.map((sc, idx) => {
                const isActive = idx === activeSceneIdx;
                const numStr = String(idx + 1).padStart(2, '0');
                return (
                  <div
                    key={sc.id}
                    className={`rounded-xl p-3 border space-y-2 ${
                      isActive
                        ? 'border-emerald-500 bg-emerald-500/15'
                        : 'border-white/10 bg-[#1e293b]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span className="text-slate-100">
                        SC {numStr} · {sc.label}
                      </span>
                      <span className="font-mono-tabular text-emerald-400">
                        {sceneStarts[idx].toFixed(2)}s
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 leading-snug">“{sc.cue}”</div>
                    <div className="flex items-center gap-1.5">
                      {idx === 0 ? (
                        <span className="text-[11px] text-slate-400">Mulai tetap di 0.00s</span>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => onNudgeSceneStart(idx, -0.5)}
                            className="rounded-[7px] px-2.5 py-1.5 text-[11px] font-bold bg-[#0f172a] hover:bg-[#334155] text-slate-200 border border-white/15 cursor-pointer"
                          >
                            -0.5s
                          </button>
                          <button
                            type="button"
                            onClick={() => onNudgeSceneStart(idx, 0.5)}
                            className="rounded-[7px] px-2.5 py-1.5 text-[11px] font-bold bg-[#0f172a] hover:bg-[#334155] text-slate-200 border border-white/15 cursor-pointer"
                          >
                            +0.5s
                          </button>
                          <button
                            type="button"
                            onClick={() => onSetSceneStartToNow(idx)}
                            className="flex-1 rounded-[7px] px-2.5 py-1.5 text-[11px] font-bold bg-[#0284c7] hover:bg-[#0369a1] border border-[#7dd3fc] text-white cursor-pointer"
                          >
                            Set ke Detik Ini
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
