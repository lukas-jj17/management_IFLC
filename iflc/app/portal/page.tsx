'use client';

import React from 'react';
import Link from 'next/link';
import { Smartphone, QrCode, ShieldCheck, ArrowRight, Sparkles, Flame, CheckCircle2 } from 'lucide-react';

export default function MobilePortalNoticePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans flex flex-col justify-between relative overflow-hidden p-6">
      {/* Background Ambient Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-blue-600/20 rounded-full blur-[140px] pointer-events-none" />

      {/* Header */}
      <header className="max-w-4xl mx-auto w-full flex items-center justify-between py-4 border-b border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-400 to-blue-600 flex items-center justify-center shadow-lg">
            <Flame className="w-5 h-5 text-white" />
          </div>
          <span className="font-extrabold text-sm tracking-wide text-white">IFLC MOBILE PORTAL</span>
        </div>
        <Link
          href="/"
          className="flex items-center space-x-2 text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-blue-400 hover:text-white hover:bg-slate-800 transition-all"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Ke Web Admin Gereja</span>
        </Link>
      </header>

      {/* Main Notice */}
      <main className="max-w-2xl mx-auto w-full text-center space-y-8 py-12">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center shadow-2xl shadow-emerald-500/20 border border-emerald-400/30">
          <Smartphone className="w-10 h-10 text-white" />
        </div>

        <div className="space-y-3">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 inline-flex items-center space-x-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Aplikasi Mobile Terpisah (Expo Go)</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Portal Jemaat Kini Eksklusif di <br />
            <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
              Aplikasi Mobile IFLC
            </span>
          </h1>
          <p className="text-sm text-slate-400 max-w-lg mx-auto leading-relaxed">
            Sesuai permintaan Anda, fitur Portal Jemaat (Kartu ID Digital, Presensi QR, Duty Pelayanan, & Warta) kini dapat diakses **khusus melalui aplikasi mobile Expo Go** di smartphone Anda.
          </p>
        </div>

        {/* Expo Go Mobile Instructions Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 text-left space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
            <QrCode className="w-4 h-4 text-amber-400" />
            <span>Panduan Preview Aplikasi Mobile Jemaat:</span>
          </h3>

          <div className="space-y-3 text-xs text-slate-300">
            <div className="flex items-start space-x-3 bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
              <span className="w-6 h-6 rounded-lg bg-blue-600/30 text-blue-400 flex items-center justify-center font-bold shrink-0">1</span>
              <div>
                <p className="font-semibold text-white">Buka Terminal PowerShell / Command Prompt</p>
                <p className="text-slate-400">Masuk ke folder aplikasi mobile: <code className="bg-slate-800 px-1.5 py-0.5 rounded text-amber-300 font-mono">cd iflc-mobile</code></p>
              </div>
            </div>

            <div className="flex items-start space-x-3 bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
              <span className="w-6 h-6 rounded-lg bg-blue-600/30 text-blue-400 flex items-center justify-center font-bold shrink-0">2</span>
              <div>
                <p className="font-semibold text-white">Jalankan Expo Server</p>
                <p className="text-slate-400">Ketik perintah: <code className="bg-slate-800 px-1.5 py-0.5 rounded text-emerald-300 font-mono">npx expo start -c</code></p>
              </div>
            </div>

            <div className="flex items-start space-x-3 bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
              <span className="w-6 h-6 rounded-lg bg-blue-600/30 text-blue-400 flex items-center justify-center font-bold shrink-0">3</span>
              <div>
                <p className="font-semibold text-white">Scan QR Code di Smartphone</p>
                <p className="text-slate-400">Buka aplikasi **Expo Go** di HP Anda dan scan QR Code yang muncul di terminal.</p>
              </div>
            </div>
          </div>
        </div>

        <div>
          <Link
            href="/"
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-sm hover:from-blue-500 hover:to-indigo-500 transition-all shadow-lg shadow-blue-600/30"
          >
            <span>Buka Web Admin / Management System IFLC</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-slate-500 py-4 border-t border-slate-800">
        International Father&apos;s Love Church (IFLC) • Separate Architecture (Next.js Web Admin + Expo Mobile App)
      </footer>
    </div>
  );
}
