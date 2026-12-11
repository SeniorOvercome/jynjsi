// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
import type { TrialScanImage } from '../shared/ipc';

/** Navigation happens only after a successful, still-authorized capture. */
export async function captureThenOpenTrialScanner(ports: {
  authorized: () => boolean;
  capture: () => Promise<TrialScanImage | null>;
  openScanner: (capture: TrialScanImage) => void | Promise<void>;
}): Promise<boolean> {
  if (!ports.authorized()) return false;
  const capture = await ports.capture();
  if (!capture || !ports.authorized()) return false;
  await ports.openScanner(capture);
  return true;
}
