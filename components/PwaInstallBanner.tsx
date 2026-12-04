'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

type InstallMode = 'native' | 'ios' | 'android-menu';

const DISMISSED_STORAGE_KEY = 'puds-install-banner-dismissed';
const SHOW_DELAY_MS = 3000;

const INSTALL_HINTS: Record<InstallMode, string> = {
  native: 'Install it in one tap, then open PUDS from your home screen.',
  ios: 'Tap the Share button, then choose Add to Home Screen.',
  'android-menu': 'Open the browser menu, then choose Add to Home Screen.',
};

function isInstalledApp() {
  const isStandaloneDisplay = window.matchMedia('(display-mode: standalone)').matches;
  const isIosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return isStandaloneDisplay || isIosStandalone;
}

function wasDismissed() {
  try {
    return window.localStorage.getItem(DISMISSED_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function rememberDismissal() {
  try {
    window.localStorage.setItem(DISMISSED_STORAGE_KEY, 'true');
  } catch {
    // Storage can be blocked (private mode); the banner then simply shows again next visit.
  }
}

function detectManualInstallMode(): InstallMode | null {
  const userAgent = navigator.userAgent;
  const isIos = /iPad|iPhone|iPod/.test(userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isIos) return 'ios';
  if (/Android/i.test(userAgent)) return 'android-menu';
  return null;
}

export default function PwaInstallBanner() {
  const [mode, setMode] = useState<InstallMode | null>(null);
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null);

  useEffect(() => {
    if (isInstalledApp() || wasDismissed()) return;

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as InstallPromptEvent);
      setMode('native');
    };
    const handleAppInstalled = () => setMode(null);

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    const showTimer = window.setTimeout(() => {
      setMode((current) => current ?? detectManualInstallMode());
    }, SHOW_DELAY_MS);

    return () => {
      window.clearTimeout(showTimer);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const dismiss = () => {
    rememberDismissal();
    setInstallEvent(null);
    setMode(null);
  };

  const install = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    await installEvent.userChoice;
    dismiss();
  };

  if (!mode) return null;

  return (
    <section
      aria-labelledby="pwa-install-title"
      className="fixed inset-x-3 bottom-[calc(64px+env(safe-area-inset-bottom)+12px)] z-50 mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-(--green-dark) p-3 text-(--cream) shadow-lg min-[761px]:bottom-6"
    >
      <Image
        src="/icons/icon-192x192.png"
        alt=""
        width={44}
        height={44}
        className="size-11 shrink-0 rounded-xl"
      />
      <div className="min-w-0 flex-1">
        <p id="pwa-install-title" className="text-[13px] leading-snug font-bold">
          Add PUDS to Home Screen for the best experience.
        </p>
        <p className="mt-1 text-[11px] leading-relaxed opacity-80">{INSTALL_HINTS[mode]}</p>
      </div>
      {mode === 'native' && (
        <button
          type="button"
          onClick={install}
          className="flex shrink-0 items-center gap-1.5 rounded-lg bg-(--cream) px-3 py-2 text-[11px] font-bold text-(--green-dark)"
        >
          <Download size={14} aria-hidden="true" />
          Install
        </button>
      )}
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss install suggestion"
        className="flex size-8 shrink-0 items-center justify-center rounded-lg text-(--cream) opacity-80 hover:opacity-100"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </section>
  );
}
