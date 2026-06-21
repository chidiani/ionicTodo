import { Capacitor } from '@capacitor/core';
import { SplashScreen as CapSplashScreen } from '@capacitor/splash-screen';
import { useEffect, useState } from 'react';

interface SplashScreenProps {
  onFinish: () => void;
  durationMs?: number;
}

export function SplashScreen({ onFinish, durationMs = 2000 }: SplashScreenProps) {
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      CapSplashScreen.hide();
    }
  }, []);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFadeOut(true), durationMs - 400);
    const finishTimer = setTimeout(onFinish, durationMs);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(finishTimer);
    };
  }, [durationMs, onFinish]);

  return (
    <div
      className={`splash-screen${fadeOut ? ' splash-screen--fade-out' : ''}`}
      aria-hidden="true"
    >
      <img
        src="/hand-pen-logo.png"
        alt="TooDoo"
        className="splash-screen__logo"
      />
      <h1 className="splash-screen__title">TooDoo</h1>
    </div>
  );
}
