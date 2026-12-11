// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
import type { OverlayApi } from '../shared/ipc';

declare global {
  interface Window {
    marketRitual: OverlayApi;
  }
}

export {};
