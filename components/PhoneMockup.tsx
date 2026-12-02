'use client';

import React from 'react';

interface PhoneMockupProps {
  id?: string;
  height?: number;
  width?: number;
  statusTime?: string;
  children: React.ReactNode;
}

export function PhoneMockup({
  id,
  height = 930,
  width = 700,
  statusTime = '09:41',
  children,
}: PhoneMockupProps) {
  return (
    <div
      id={id}
      className="phone-device"
      style={{ width: `${width}px`, height: `${height}px` }}
    >
      {/* Side hardware buttons */}
      <div className="phone-btn-vol-up" aria-hidden="true" />
      <div className="phone-btn-vol-down" aria-hidden="true" />
      <div className="phone-btn-power" aria-hidden="true" />

      {/* Outer white/silver bezel -> inner dark screen rim */}
      <div className="phone-screen">
        {/* Top status bar + Dynamic Island */}
        <div className="phone-status-bar">
          <span className="font-mono-tabular">{statusTime}</span>
          <div className="phone-island" aria-hidden="true">
            <div className="phone-camera-lens" />
          </div>
          <div className="phone-signal-icons" aria-hidden="true">
            <svg width="26" height="16" viewBox="0 0 26 16" fill="currentColor">
              <rect x="0" y="10" width="4" height="6" rx="1" />
              <rect x="6" y="7" width="4" height="9" rx="1" />
              <rect x="12" y="4" width="4" height="12" rx="1" />
              <rect x="18" y="0" width="4" height="16" rx="1" />
            </svg>
            <svg width="28" height="16" viewBox="0 0 28 16" fill="none">
              <rect x="1" y="2" width="22" height="12" rx="3" stroke="currentColor" strokeWidth="2" />
              <rect x="4" y="5" width="16" height="6" rx="1.5" fill="currentColor" />
              <rect x="24" y="5" width="3" height="6" rx="1" fill="currentColor" />
            </svg>
          </div>
        </div>

        {/* App viewport */}
        <div className="phone-app-body">{children}</div>

        {/* Bottom home indicator */}
        <div className="phone-home-bar" aria-hidden="true">
          <div className="phone-home-pill" />
        </div>
      </div>
    </div>
  );
}

interface TapPointerProps {
  cursorId: string;
  rippleId: string;
  className?: string;
}

export function TapPointer({ cursorId, rippleId, className = '' }: TapPointerProps) {
  return (
    <div className={`tap-pointer-layer ${className}`} aria-hidden="true">
      <div id={rippleId} className="tap-ripple" />
      <svg id={cursorId} className="tap-hand-svg" viewBox="0 0 64 64" fill="none">
        <path
          d="M24 10 C24 6.5 29.5 6.5 29.5 10 V27 H31.5 C34.5 27 36.5 29 36.5 31.5 H38.5 C41.5 31.5 43.5 33.5 43.5 36 H45.5 C48.5 36 50.5 38 50.5 41 V45.5 C50.5 53.5 44.5 59 35.5 59 H27.5 C21.5 59 17.5 55.5 15 50.5 L10 40.5 C8.5 37.5 11.5 34.5 14.5 36 L20.5 39.5 V10 Z"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <circle cx="26.8" cy="11.5" r="2.2" fill="#0284C7" />
      </svg>
    </div>
  );
}
