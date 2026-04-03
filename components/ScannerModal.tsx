"use client";

import { useState, useCallback, useRef } from "react";
import { BarcodeScanner } from "react-barcode-scanner";
import "react-barcode-scanner/polyfill";
import type { DetectedBarcode } from "react-barcode-scanner";

interface ScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (barcode: string) => void;
}

// Prevent same barcode firing twice within 2s
const DEBOUNCE_MS = 2000;

export default function ScannerModal({ isOpen, onClose, onScanSuccess }: ScannerModalProps) {
  const [flash,    setFlash]    = useState(false);
  const [lastCode, setLastCode] = useState<string | null>(null);
  const lastScanned = useRef<{ code: string; ts: number } | null>(null);

  // Short beep on successful scan
  const playBeep = useCallback(() => {
    try {
      const ctx  = new AudioContext();
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 1800;
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.15);
    } catch { /* audio unavailable */ }
  }, []);

  const handleCapture = useCallback((barcodes: DetectedBarcode[]) => {
    if (!barcodes.length) return;

    const code = barcodes[0].rawValue;
    if (!code) return;

    // Debounce: skip same barcode scanned within 2 seconds
    const now = Date.now();
    if (lastScanned.current?.code === code && now - lastScanned.current.ts < DEBOUNCE_MS) return;
    lastScanned.current = { code, ts: now };

    // ✅ Log to console as requested
    console.log("[BarcodeScanner] Scanned:", code, "| Format:", barcodes[0].format);

    // Visual + audio feedback
    playBeep();
    setFlash(true);
    setLastCode(code);
    setTimeout(() => setFlash(false), 300);

    onScanSuccess(code);
  }, [onScanSuccess, playBeep]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">

        {/* Header */}
        <div className="modal-header">
          <div className="modal-title-row">
            <div className="pulse-dot" />
            <span className="modal-title">Scanning… point at any barcode</span>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Close">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <line x1="1" y1="1" x2="13" y2="13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              <line x1="13" y1="1" x2="1"  y2="13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {/* Viewfinder */}
        <div className="viewfinder-wrap">
          <BarcodeScanner
            onCapture={handleCapture}
            trackConstraints={{ facingMode: "environment" }}
            options={{ formats: ["ean_13", "ean_8", "code_128", "code_39", "upc_a", "upc_e", "qr_code"] }}
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />

          {/* Green flash on scan */}
          {flash && <div className="scan-flash" />}

          {/* Corner frame overlay */}
          <div className="frame-overlay">
            <div className="frame-box">
              <div className="corner corner-tl" />
              <div className="corner corner-tr" />
              <div className="corner corner-bl" />
              <div className="corner corner-br" />
              <div className="scan-line" />
            </div>
          </div>
        </div>

        {/* Last scanned result */}
        <div className="scan-result-area">
          {lastCode ? (
            <div className="last-scanned">
              <span className="last-scanned-label">Scanned:</span>
              <span className="last-scanned-code">{lastCode}</span>
            </div>
          ) : (
            <p className="scan-hint">
              Hold any barcode inside the frame — it scans automatically
            </p>
          )}
        </div>

        {/* Done button */}
        <div className="scan-action">
          <button className="btn-close-scanner" onClick={onClose}>
            Done — Close Scanner
          </button>
        </div>

      </div>
    </div>
  );
}
