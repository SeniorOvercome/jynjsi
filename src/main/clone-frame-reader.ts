// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import { createInterface } from 'node:readline';
import type { CloneFrame, CloneFrameImage } from '../core/features/clone-frames';
import type { Rect } from '../shared/types';

/** Small live crops, one persistent native worker and at most one outstanding request. */
export class CloneFrameReader {
  private child: ChildProcessWithoutNullStreams | null = null;
  private pending: ((images: CloneFrameImage[]) => void) | null = null;
  private timeout: ReturnType<typeof setTimeout> | undefined;
  private retryAfter = 0;
  constructor(private readonly script: string) {}
  read(pid: number, bounds: Rect, frames: CloneFrame[]): Promise<CloneFrameImage[]> {
    if (process.platform !== 'win32' || this.pending || Date.now() < this.retryAfter) return Promise.resolve([]);
    const regions = frames.filter(f => f.enabled && Math.abs(bounds.width / bounds.height / f.source.aspect - 1) <= .02).map(f => ({
      id: f.id, x: bounds.x + Math.round(f.source.x * bounds.width), y: bounds.y + Math.round(f.source.y * bounds.height),
      width: Math.round(f.source.width * bounds.width), height: Math.round(f.source.height * bounds.height),
    })).filter(r => r.width >= 4 && r.height >= 4 && r.width <= 512 && r.height <= 512);
    if (!regions.length) { this.stop(); return Promise.resolve([]); }
    if (!this.child) this.start();
    const child = this.child!;
    return new Promise(resolve => {
      this.pending = resolve; this.timeout = setTimeout(() => this.fail(child), 5000);
      child.stdin.write(JSON.stringify({ pid, bounds, regions }) + '\n', error => { if (error) this.fail(child); });
    });
  }
  stop() { const child = this.child; this.child = null; clearTimeout(this.timeout); const pending = this.pending; this.pending = null; pending?.([]); child?.kill(); }
  private fail(child: ChildProcessWithoutNullStreams) { if (this.child === child) { this.retryAfter = Date.now() + 10000; this.stop(); } }
  private start() {
    const child = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', this.script.replace(/\.asar([\\/])/iu, '.asar.unpacked$1')], { windowsHide: true });
    this.child = child; child.stderr.resume(); child.stdin.on('error', () => this.fail(child));
    const lines = createInterface({ input: child.stdout });
    lines.on('line', line => {
      if (this.child !== child) return;
      try {
        if (line.length > 12000000) throw Error('Oversized frame');
        const result: unknown = JSON.parse(line);
        if (!Array.isArray(result) || result.length > 8 || !result.every(f => f && typeof f.id === 'string' && typeof f.image === 'string' && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/u.test(f.image) && Number.isInteger(f.width) && f.width > 0 && f.width <= 512 && Number.isInteger(f.height) && f.height > 0 && f.height <= 512)) throw Error('Invalid frames');
        clearTimeout(this.timeout); const pending = this.pending; this.pending = null; pending?.(result);
      } catch { this.fail(child); }
    });
    child.on('error', () => this.fail(child)); child.on('exit', () => { lines.close(); this.fail(child); });
  }
}
