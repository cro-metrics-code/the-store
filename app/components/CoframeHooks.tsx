'use client';
import { useEffect } from 'react';

export function CoframeHooks() {
  // Send page hydrated event
  useEffect(() => {
    window.CFQ = window.CFQ || [];
    window.CFQ.push({ pageHydrated: true });
  }, []);
  return null;
}
