'use client';

import React from 'react';
import type { PhotoSlotKey } from '@/lib/motion-engine';
import { PhoneMockup, TapPointer } from './PhoneMockup';

interface StageScenesProps {
  photos: Partial<Record<PhotoSlotKey, { url: string; name: string }>>;
}

export const StageScenes = React.memo(function StageScenes({ photos }: StageScenesProps) {
  return (
    <>
      {/* ==================== SC 01: HOOK & PENJELASAN FASKES 1 ==================== */}
      <section className="scene" id="sc-1">
        <div className="eyebrow">TUTORIAL MOBILE JKN · BPJS KESEHATAN</div>

        <div className="sc1-kinetic-wrap" id="sc1-title">
          <div className="sc1-kinetic-main">PINDAH FASKES 1</div>
          <div className="sc1-kinetic-accent">KE RSB PALU</div>
        </div>

        <div className="glass-card sc1-flow-card" id="sc1-flow">
          <div className="sc1-flow-node old">
            <div className="sc1-flow-tag">SEBELUMNYA</div>
            <div className="sc1-flow-name">Faskes 1 Lama</div>
          </div>
          <div className="sc1-flow-arrow" id="sc1-arrow" aria-hidden="true">
            ➔
          </div>
          <div className="sc1-flow-node target">
            <div className="sc1-flow-tag">TUJUAN BARU</div>
            <div className="sc1-flow-name">Rumah Sehat BAZNAS Palu</div>
          </div>
        </div>

        <div className="sc1-doctor-stage" id="sc1-doc-wrap">
          <div
            className={`photo-frame sc1-doctor-frame${photos.char3d ? ' has-photo' : ''}`}
            id="frame-char3d"
          >
            <span className="slot-chip">SLOT FOTO 01: Karakter 3D Dokter RSB</span>
            <div className="photo-zoom-inner" id="zoom-char3d">
              {photos.char3d && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  className="photo-real-img"
                  id="img-char3d"
                  src={photos.char3d.url}
                  style={{
                    objectFit: 'contain',
                    objectPosition: 'center bottom',
                    paddingTop: '54px',
                    background: '#ffffff',
                  }}
                  alt="Karakter 3D Dokter Seragam Putih RSB Palu"
                  referrerPolicy="no-referrer"
                />
              )}
              <div className="photo-svg-placeholder">
                <svg viewBox="0 0 800 500" width="100%" height="100%">
                  <rect width="800" height="500" fill="#ffffff" />
                  <circle cx="400" cy="240" r="180" fill="#ecfdf5" />
                  <circle cx="400" cy="165" r="56" fill="#fde68a" />
                  <path d="M320 265 C320 225 480 225 480 265 L495 450 H305 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="5" />
                  <text x="400" y="482" textAnchor="middle" fill="#047857" fontSize="22" fontWeight="800">
                    Dokter RSB Sitti Masyithah Palu
                  </text>
                </svg>
              </div>
            </div>

            <div className="sc1-pointer-badge" id="sc1-pointer-badge">
              <span>☝️</span>
              <span>Cara Pindahnya Lewat HP!</span>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SC 02: DOWNLOAD APLIKASI MOBILE JKN ==================== */}
      <section className="scene" id="sc-2">
        <div className="eyebrow">LANGKAH 1 · UNDUH APLIKASI RESMI</div>
        <h2 className="scene-heading" style={{ marginBottom: '20px' }}>
          Download Aplikasi <span>Mobile JKN</span>
        </h2>

        <div id="sc2-phone-wrap" className="phone-entrance-wrap">
          <PhoneMockup id="sc2-phone" width={680} height={770}>
            <div className="store-topbar">
              <span className="store-chip">APLIKASI RESMI BPJS</span>
              <span className="store-verified">✓ Terverifikasi</span>
            </div>

            <div className="store-app-header">
              <div className="jkn-app-icon">
                <span>JKN</span>
              </div>
              <div className="store-app-meta">
                <div className="store-app-title">Mobile JKN</div>
                <div className="store-app-dev">BPJS Kesehatan</div>
                <div className="store-app-stats">4.7 ★ · Resmi &amp; Gratis</div>
              </div>
            </div>

            <div className="store-install-area" id="sc2-install-zone">
              <div className="store-install-btn" id="sc2-install-btn">
                <span id="sc2-install-label">Unduh / Install</span>
              </div>
              <TapPointer cursorId="sc2-cursor" rippleId="sc2-ripple" className="sc2-tap-pos" />
            </div>

            <div className="store-progress-wrap" id="sc2-dl-prog-wrap">
              <div className="store-progress-track">
                <div className="store-progress-fill" id="sc2-dl-fill" />
              </div>
              <div className="store-progress-caption" id="sc2-dl-caption">
                Menyiapkan unduhan...
              </div>
            </div>

            <div className="store-preview-grid">
              <div className="store-preview-card">
                <div className="store-preview-title">Pindah Faskes 1</div>
                <div className="store-preview-sub">Praktis dari rumah</div>
              </div>
              <div className="store-preview-card">
                <div className="store-preview-title">Kartu KIS Digital</div>
                <div className="store-preview-sub">Tanpa antre kantor</div>
              </div>
            </div>
          </PhoneMockup>
        </div>

        <div className="sc2-store-badges">
          <div className="store-float-badge play" id="sc2-badge-play">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 3.5L19.5 12L4 20.5V3.5Z" fill="#059669" />
            </svg>
            <div>
              <div className="store-badge-title">Google Play</div>
              <div className="store-badge-sub">Untuk HP Android</div>
            </div>
          </div>

          <div className="store-float-badge apple" id="sc2-badge-app">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="2" y="2" width="20" height="20" rx="5.5" fill="#0284C7" />
              <path
                d="M12 6.5L7.5 16.5M12 6.5L16.5 16.5M8.5 14H15.5"
                stroke="#FFFFFF"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div>
              <div className="store-badge-title">App Store</div>
              <div className="store-badge-sub">Untuk Pengguna iPhone</div>
            </div>
          </div>
        </div>

        <div className="sc2-family-pill" id="sc2-family-pill">
          <span>👨‍👩‍👧</span>
          <span>Bisa minta tolong anak di rumah</span>
        </div>
      </section>

      {/* ==================== SC 03: SYARAT SEBELUM PINDAH ==================== */}
      <section className="scene" id="sc-3">
        <div className="eyebrow">LANGKAH 2 · CEK PERSYARATAN</div>
        <h2 className="scene-heading" style={{ marginBottom: '34px' }}>
          Pastikan 2 Syarat <span>Sebelum Pindah</span>
        </h2>

        <div className="sc3-cards-stack">
          <div className="glass-card sc3-req-card" id="sc3-card1">
            <div className="sc3-check-badge" id="sc3-chk1">
              ✓
            </div>
            <div className="sc3-req-body">
              <div className="sc3-req-kicker">SYARAT PERTAMA</div>
              <div className="sc3-req-title">Iuran BPJS Aktif</div>
              <div className="sc3-req-sub">Tanpa tunggakan iuran bulanan</div>
            </div>
          </div>

          <div className="glass-card sc3-req-card" id="sc3-card2">
            <div className="sc3-check-badge sky" id="sc3-chk2">
              ✓
            </div>
            <div className="sc3-req-body">
              <div className="sc3-req-kicker sky">SYARAT KEDUA</div>
              <div className="sc3-req-title">Minimal 3 Bulan</div>
              <div className="sc3-req-sub">Terdaftar di Faskes 1 yang lama</div>
            </div>
          </div>
        </div>

        <div className="sc3-info-strip" id="sc3-tip">
          Status kepesertaan aktif bisa langsung dicek di menu Info Peserta Mobile JKN
        </div>
      </section>

      {/* ==================== SC 04: MENU PERUBAHAN DATA & SATU KELUARGA ==================== */}
      <section className="scene" id="sc-4">
        <div className="eyebrow">LANGKAH 3 · MENU PERUBAHAN DATA</div>
        <h2 className="scene-heading" style={{ marginBottom: '20px' }}>
          Pilih Menu &amp; <span>Satu Keluarga</span>
        </h2>

        <div id="sc4-phone-wrap" className="phone-entrance-wrap">
          <PhoneMockup id="sc4-phone" width={700} height={950}>
            {/* View 1: Beranda Mobile JKN */}
            <div className="jkn-layer" id="sc4-view-home">
              <div className="jkn-header">
                <div>
                  <div className="jkn-header-brand">Mobile JKN</div>
                  <div className="jkn-header-sub">Halo, Warga Palu</div>
                </div>
                <div className="jkn-status-tag">AKTIF</div>
              </div>

              <div className="jkn-home-content">
                <div className="jkn-card-banner">
                  <div className="jkn-card-banner-label">MENU UTAMA PESERTA</div>
                  <div className="jkn-card-banner-title">Ketuk Perubahan Data Peserta</div>
                </div>

                <div className="jkn-menu-grid">
                  <div className="jkn-menu-tile">
                    <div className="jkn-tile-icon blue">🪪</div>
                    <div className="jkn-tile-label">Info Peserta</div>
                  </div>
                  <div className="jkn-menu-tile target" id="sc4-menu-ubah">
                    <div className="jkn-tile-icon emerald">📝</div>
                    <div className="jkn-tile-label">Perubahan Data Peserta</div>
                    <TapPointer cursorId="sc4-cursor-1" rippleId="sc4-ripple-1" className="sc4-tap-menu" />
                  </div>
                  <div className="jkn-menu-tile">
                    <div className="jkn-tile-icon sky">📅</div>
                    <div className="jkn-tile-label">Antrean Online</div>
                  </div>
                  <div className="jkn-menu-tile">
                    <div className="jkn-tile-icon orange">🏥</div>
                    <div className="jkn-tile-label">Lokasi Faskes</div>
                  </div>
                </div>
              </div>
            </div>

            {/* View 2: Scroll ke Kolom Fasilitas Kesehatan Tingkat I */}
            <div className="jkn-layer" id="sc4-view-profile" style={{ opacity: 0 }}>
              <div className="jkn-header compact">
                <div className="jkn-header-brand">Perubahan Data Peserta</div>
              </div>
              <div className="jkn-scroll-viewport">
                <div className="jkn-scroll-inner" id="sc4-scroll-inner">
                  <div className="jkn-field-card">
                    <div className="jkn-field-label">Nama Peserta</div>
                    <div className="jkn-field-val">Ahmad Fauzi (Peserta JKN)</div>
                  </div>
                  <div className="jkn-field-card">
                    <div className="jkn-field-label">Nomor Kartu BPJS</div>
                    <div className="jkn-field-val font-mono-tabular">0001 2849 5730 2</div>
                  </div>
                  <div className="jkn-field-card">
                    <div className="jkn-field-label">Nomor Handphone</div>
                    <div className="jkn-field-val font-mono-tabular">0812-45XX-XXXX</div>
                  </div>
                  <div className="jkn-field-card target" id="sc4-row-faskes">
                    <div>
                      <div className="jkn-field-label emerald">Ketuk Bagian Ini</div>
                      <div className="jkn-field-val big">Fasilitas Kesehatan Tingkat I</div>
                      <div className="jkn-field-hint">Saat ini: Faskes 1 Lama ➔ Ubah</div>
                    </div>
                    <div className="jkn-row-chevron">›</div>
                    <TapPointer cursorId="sc4-cursor-2" rippleId="sc4-ripple-2" className="sc4-tap-row" />
                  </div>
                </div>
              </div>
            </div>

            {/* View 3: Pop-up Form + Zoomed Checkbox Perubahan Satu Keluarga */}
            <div className="jkn-layer jkn-modal-backdrop" id="sc4-view-modal" style={{ opacity: 0 }}>
              <div className="jkn-modal-sheet" id="sc4-modal-sheet">
                <div className="jkn-modal-title">Ubah Fasilitas Kesehatan Tingkat I</div>
                <div className="jkn-modal-sub">
                  Ingin memindahkan seluruh anggota keluarga sekaligus?
                </div>

                <div className="jkn-checkbox-card" id="sc4-checkbox-card">
                  <div className="jkn-checkbox-box" id="sc4-checkbox-box">
                    <span id="sc4-checkbox-tick">✓</span>
                  </div>
                  <div className="jkn-checkbox-text">
                    <div className="jkn-checkbox-title">Perubahan Satu Keluarga</div>
                    <div className="jkn-checkbox-desc">
                      Centang kotak ini agar 1 KK ikut pindah otomatis
                    </div>
                  </div>
                  <TapPointer cursorId="sc4-cursor-3" rippleId="sc4-ripple-3" className="sc4-tap-check" />
                </div>

                <div className="jkn-modal-next-btn">Lanjut Pilih Klinik RSB Palu</div>
              </div>
            </div>
          </PhoneMockup>
        </div>
      </section>

      {/* ==================== SC 05: PILIH WILAYAH & CARI BAZNAS ==================== */}
      <section className="scene" id="sc-5">
        <div className="eyebrow">LANGKAH 4 · CARI NAMA KLINIK</div>
        <h2 className="scene-heading" style={{ marginBottom: '20px' }}>
          Pilih Wilayah &amp; <span>Cari BAZNAS</span>
        </h2>

        <PhoneMockup id="sc5-phone" width={700} height={950}>
          <div className="jkn-header compact">
            <div className="jkn-header-brand">Pilih Faskes Tingkat I</div>
          </div>

          <div className="jkn-form-body">
            <div className="jkn-select-box" id="sc5-prov">
              <div className="jkn-select-label">Provinsi</div>
              <div className="jkn-select-value" id="sc5-prov-val">
                Pilih Provinsi...
              </div>
            </div>

            <div className="jkn-select-box" id="sc5-kota">
              <div className="jkn-select-label">Kota / Kabupaten</div>
              <div className="jkn-select-value" id="sc5-kota-val">
                Pilih Kota / Kabupaten...
              </div>
            </div>

            <div className="jkn-search-box" id="sc5-search">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#0284C7" strokeWidth="2.8" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20L16.5 16.5" strokeLinecap="round" />
              </svg>
              <div className="jkn-search-input">
                <span id="sc5-search-text" />
                <span className="jkn-caret" id="sc5-caret" />
              </div>
            </div>

            <div className="jkn-results-wrap" id="sc5-results">
              <div className="jkn-result-card target" id="sc5-result-rsb">
                <div className="jkn-result-top">
                  <span className="jkn-result-badge">KLINIK PRATAMA</span>
                  <span className="jkn-result-picked" id="sc5-picked-badge">
                    ✓ DIPILIH
                  </span>
                </div>
                <div className="jkn-result-name">RUMAH SEHAT BAZNAS PALU</div>
                <div className="jkn-result-addr">Jl. WR. Supratman No. 13, Lere, Kota Palu</div>
                <TapPointer cursorId="sc5-cursor" rippleId="sc5-ripple" className="sc5-tap-result" />
              </div>

              <div className="jkn-result-card muted" id="sc5-result-other">
                <div className="jkn-result-name muted">Pastikan Nama Klinik Tepat</div>
                <div className="jkn-result-addr">Jangan sampai salah pilih nama klinik ya</div>
              </div>
            </div>
          </div>
        </PhoneMockup>
      </section>

      {/* ==================== SC 06: SIMPAN, SETUJU & VERIFIKASI KEAMANAN ==================== */}
      <section className="scene" id="sc-6">
        <div className="eyebrow">LANGKAH 5 · KONFIRMASI &amp; KEAMANAN</div>
        <h2 className="scene-heading" style={{ marginBottom: '20px' }}>
          Simpan, OTP &amp; <span>PIN 6 Digit</span>
        </h2>

        <PhoneMockup id="sc6-phone" width={700} height={950}>
          {/* Layer 1: Simpan & Pop-up Setuju */}
          <div className="jkn-layer" id="sc6-view-confirm">
            <div className="jkn-header compact">
              <div className="jkn-header-brand">Ringkasan Perubahan</div>
            </div>
            <div className="jkn-form-body">
              <div className="jkn-summary-card">
                <div className="jkn-field-label">Faskes 1 Tujuan Baru</div>
                <div className="jkn-summary-clinic">Rumah Sehat BAZNAS Palu</div>
                <div className="jkn-field-hint">Satu Keluarga · Mulai Tgl 1 Bulan Depan</div>
              </div>

              <div className="jkn-primary-btn" id="sc6-btn-simpan">
                Simpan
                <TapPointer cursorId="sc6-cursor-1" rippleId="sc6-ripple-1" className="sc6-tap-btn" />
              </div>
            </div>

            <div className="jkn-modal-backdrop inner" id="sc6-modal-setuju" style={{ opacity: 0 }}>
              <div className="jkn-modal-sheet">
                <div className="jkn-modal-title">Konfirmasi Perubahan</div>
                <div className="jkn-modal-sub">
                  Apakah Anda yakin ingin memindahkan Faskes 1 ke Rumah Sehat BAZNAS Palu?
                </div>
                <div className="jkn-agree-btn" id="sc6-btn-setuju">
                  Setuju
                  <TapPointer cursorId="sc6-cursor-2" rippleId="sc6-ripple-2" className="sc6-tap-btn" />
                </div>
              </div>
            </div>
          </div>

          {/* Layer 2: Notifikasi OTP WA/SMS + 6 Digit PIN */}
          <div className="jkn-layer" id="sc6-view-verify" style={{ opacity: 0 }}>
            <div className="jkn-header compact">
              <div className="jkn-header-brand">Verifikasi Keamanan</div>
            </div>
            <div className="jkn-form-body">
              <div className="wa-otp-banner" id="sc6-otp-banner">
                <div className="wa-otp-icon">WA</div>
                <div>
                  <div className="wa-otp-sender">WhatsApp / SMS · BPJS Kesehatan</div>
                  <div className="wa-otp-msg">
                    Kode Verifikasi OTP Anda: <strong className="font-mono-tabular">482910</strong>
                  </div>
                </div>
              </div>

              <div className="jkn-verify-block">
                <div className="jkn-verify-label">1. Kode Verifikasi (OTP)</div>
                <div className="jkn-otp-row font-mono-tabular" id="sc6-otp-boxes">
                  <span>4</span>
                  <span>8</span>
                  <span>2</span>
                  <span>9</span>
                  <span>1</span>
                  <span>0</span>
                </div>
              </div>

              <div className="jkn-verify-block">
                <div className="jkn-verify-label">2. PIN 6 Digit Mobile JKN</div>
                <div className="jkn-pin-row" id="sc6-pin-row">
                  {[0, 1, 2, 3, 4, 5].map((d) => (
                    <div className="jkn-pin-dot" id={`sc6-pin-${d}`} key={d}>
                      <span className="jkn-pin-core" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Layer 3: Layar Sukses */}
          <div className="jkn-layer jkn-success-layer" id="sc6-view-success" style={{ opacity: 0 }}>
            <div className="jkn-success-circle" id="sc6-success-circle">
              ✓
            </div>
            <div className="jkn-success-title">Perubahan Berhasil!</div>
            <div className="jkn-success-sub">
              Faskes 1 baru Anda telah terdaftar di
              <br />
              <strong>Rumah Sehat BAZNAS Palu</strong>
            </div>
          </div>
        </PhoneMockup>
      </section>

      {/* ==================== SC 07: WAKTU AKTIF & JALUR WA PANDAWA ==================== */}
      <section className="scene" id="sc-7">
        <div className="eyebrow">INFO PENTING · SILAKAN SCREENSHOT</div>
        <h2 className="scene-heading" style={{ marginBottom: '28px' }}>
          Waktu Aktif &amp; <span>WA Resmi BPJS</span>
        </h2>

        <div className="sc7-info-stack">
          <div className="glass-card sc7-big-card" id="sc7-card-cal">
            <div className="sc7-cal-icon" aria-hidden="true">
              <div className="sc7-cal-top">TGL</div>
              <div className="sc7-cal-num font-mono-tabular">1</div>
            </div>
            <div className="sc7-big-body">
              <div className="sc7-kicker sky">JADWAL AKTIF OTOMATIS</div>
              <div className="sc7-big-title">Aktif Tanggal 1 Bulan Depan</div>
              <div className="sc7-big-sub">
                Setelah berhasil di Mobile JKN, Faskes 1 baru berlaku otomatis mulai tanggal 1 bulan berikutnya.
              </div>
            </div>
          </div>

          <div className="glass-card sc7-big-card wa" id="sc7-card-wa">
            <div className="sc7-wa-badge" aria-hidden="true">
              <svg width="58" height="58" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 2.5C6.75 2.5 2.5 6.55 2.5 11.55C2.5 13.45 3.12 15.22 4.18 16.68L3 21L7.55 19.83C8.9 20.57 10.4 20.98 12 20.98C17.25 20.98 21.5 16.93 21.5 11.93C21.5 6.93 17.25 2.5 12 2.5Z"
                  fill="#25D366"
                />
                <path
                  d="M9.1 8.4C8.85 7.9 8.6 7.88 8.35 7.87H7.75C7.5 7.87 7.12 7.96 6.8 8.32C6.48 8.68 5.6 9.5 5.6 11.18C5.6 12.86 6.82 14.48 7 14.72C7.18 14.96 9.36 18.42 12.78 19.8C15.62 20.95 16.2 20.72 16.82 20.66C17.44 20.6 18.8 19.85 19.08 19.07C19.36 18.29 19.36 17.63 19.28 17.49C19.2 17.35 18.97 17.27 18.62 17.1C18.27 16.93 16.56 16.08 16.24 15.96C15.92 15.84 15.69 15.79 15.46 16.14C15.23 16.49 14.56 17.27 14.36 17.5C14.16 17.73 13.96 17.76 13.61 17.59C13.26 17.42 12.14 17.05 10.8 15.86C9.76 14.94 9.06 13.8 8.86 13.45C8.66 13.1 8.84 12.91 9.01 12.74C9.17 12.58 9.36 12.33 9.53 12.13C9.7 11.93 9.76 11.78 9.88 11.55C10 11.32 9.94 11.12 9.85 10.95C9.76 10.78 9.1 8.4 9.1 8.4Z"
                  fill="#FFFFFF"
                />
              </svg>
            </div>
            <div className="sc7-big-body">
              <div className="sc7-kicker wa">TIDAK PAKAI APLIKASI MOBILE JKN?</div>
              <div className="sc7-big-title">WA PANDAWA BPJS</div>
              <div className="sc7-wa-number font-mono-tabular">0811-8165-165</div>
              <div className="sc7-big-sub">
                Hubungi WhatsApp resmi BPJS Kesehatan untuk layanan pindah Faskes 1
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SC 08: LOKASI, JAM BUKA & CTA ==================== */}
      <section className="scene" id="sc-8">
        <div className="eyebrow">SIAP MELAYANI KELUARGA ANDA</div>
        <h2 className="scene-heading" style={{ marginBottom: '20px' }}>
          Berobat di <span>RSB Sitti Masyithah Palu</span>
        </h2>

        <div
          className={`photo-frame${photos.gedung ? ' has-photo' : ''}`}
          id="frame-gedung"
          style={{ height: '450px' }}
        >
          <span className="slot-chip">SLOT FOTO 02: Tampak Depan Gedung RSB Palu</span>
          <div className="photo-zoom-inner" id="zoom-gedung">
            {photos.gedung && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className="photo-real-img"
                id="img-gedung"
                src={photos.gedung.url}
                alt="Gedung Tampak Depan Rumah Sehat BAZNAS Sitti Masyithah Palu"
                referrerPolicy="no-referrer"
              />
            )}
            <div className="photo-svg-placeholder">
              <svg viewBox="0 0 960 450" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
                <rect width="960" height="450" fill="#e0f2fe" />
                <rect x="140" y="150" width="680" height="225" rx="14" fill="#ffffff" stroke="#e2e8f0" strokeWidth="6" />
                <polygon points="110,155 480,70 850,155" fill="#059669" />
                <text x="480" y="250" textAnchor="middle" fill="#047857" fontSize="28" fontWeight="900">
                  RUMAH SEHAT BAZNAS SITTI MASYITHAH PALU
                </text>
              </svg>
            </div>
          </div>
        </div>

        <div className="glass-card sc8-loc-card" id="sc8-info-card">
          <div className="sc8-loc-row emerald">
            <span className="sc8-loc-icon" aria-hidden="true">🕒</span>
            <span>Senin–Sabtu | 08.00–20.00 WITA</span>
          </div>
          <div className="sc8-loc-row">
            <span className="sc8-loc-icon" aria-hidden="true">📍</span>
            <span>Jl. WR. Supratman No. 13, Lere, Palu</span>
          </div>
        </div>

        <div className="cta-btn-wrap" id="sc8-cta-wrap">
          <div className="sc8-cta-btn" id="sc8-cta-btn">
            BAGIKAN KE KELUARGA
            <div className="sc10-ripple" id="sc8-ripple" />
          </div>
          <TapPointer cursorId="sc8-cursor" rippleId="sc8-tap-ripple" className="sc8-tap-cta" />
        </div>
      </section>
    </>
  );
});
