// free signals: https://194-242-56-10.sslip.io/m/gh
import { app, BrowserWindow, screen } from 'electron';
import path from 'node:path';
import fs from 'node:fs';

let current: BrowserWindow | null = null;
let stateDirectory:(()=>string)|undefined;
type Bounds={x:number;y:number;width:number;height:number};
export function configureSettingsWindowState(directory:()=>string):void {stateDirectory=directory;}
function savedBounds():Bounds|undefined {
 if(!stateDirectory)return;
 try{
  const saved=JSON.parse(fs.readFileSync(path.join(stateDirectory(),'settings-window.json'),'utf8')) as Bounds;
  if(![saved.x,saved.y,saved.width,saved.height].every(Number.isFinite)||saved.width<100||saved.height<100)return;
  const displays=screen.getAllDisplays();
  const display=displays.find(d=>saved.x<d.workArea.x+d.workArea.width&&saved.x+saved.width>d.workArea.x&&saved.y<d.workArea.y+d.workArea.height&&saved.y+saved.height>d.workArea.y)??screen.getPrimaryDisplay();
  const area=display.workArea,width=Math.min(Math.max(720,saved.width),area.width),height=Math.min(Math.max(520,saved.height),area.height);
  return {x:Math.max(area.x,Math.min(saved.x,area.x+area.width-width)),y:Math.max(area.y,Math.min(saved.y,area.y+area.height-height)),width,height};
 }catch{return;}
}

/**
 * Отдельное окно настроек: панель оверлея остаётся прозрачной и клик-через, а редактировать
 * параметры в ней неудобно. Окно обычное — его можно двигать, ресайзить и закрыть без выхода из приложения.
 */
export function openSettingsWindow(bounds?: { x: number; y: number; width: number; height: number }): BrowserWindow {
  if (current && !current.isDestroyed()) {
    if (current.isMinimized()) current.restore();
    current.show();
    current.focus();
    return current;
  }

  bounds ??= savedBounds();
  current = new BrowserWindow({
    icon: path.join(app.getAppPath(), 'assets', process.platform === 'win32' ? 'exilecompass.ico' : 'exilecompass-icon-256.png'),
    x: bounds?.x,
    y: bounds?.y,
    width: bounds?.width ?? 980,
    height: bounds?.height ?? 740,
    minWidth: 720,
    minHeight: 520,
    show: false,
    title: 'Exile Compass',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(app.getAppPath(), 'dist/main/preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });
  const window=current;
  let pending:Bounds|undefined,timer:ReturnType<typeof setTimeout>|undefined;
  const flush=()=>{
   clearTimeout(timer);timer=undefined;
   if(!pending||!stateDirectory)return;
   try{const file=path.join(stateDirectory(),'settings-window.json');fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file+'.tmp',JSON.stringify(pending));fs.renameSync(file+'.tmp',file);pending=undefined;}catch{/* Keep the previous saved geometry on an I/O failure. */}
  };
  const remember=()=>{
   if(!stateDirectory||window.isDestroyed()||window.isMinimized()||window.isMaximized?.())return;
   const next=window.getBounds();if(![next.x,next.y,next.width,next.height].every(Number.isFinite)||next.width<100||next.height<100)return;
   pending=next;clearTimeout(timer);timer=setTimeout(flush,250);timer.unref?.();
  };
  window.on('move',remember);window.on('resize',remember);
  app.once?.('before-quit',flush);
  window.on('close',()=>{remember();flush();});
  window.on('closed',()=>{flush();app.removeListener?.('before-quit',flush);});

  current.once('ready-to-show', () => current?.show());
  current.on('closed', () => {
    current = null;
  });

  void current.loadFile(path.join(app.getAppPath(), 'dist/renderer', 'index.html'), { query: { view: 'settings' } });
  return current;
}

export function settingsWindowBounds(): { x: number; y: number; width: number; height: number } | null {
  if (!current || current.isDestroyed()) {
    return null;
  }
  const b = current.getBounds();
  return { x: b.x, y: b.y, width: b.width, height: b.height };
}

export function settingsWindowVisible(): boolean {
  return Boolean(current && !current.isDestroyed() && current.isVisible());
}

/** Hide only our settings window during the explicitly requested graphical editor. */
export function hideSettingsForStashFrame(): () => void {
  const window = current;
  const wasVisible = !!window && !window.isDestroyed() && window.isVisible();
  if (wasVisible) window!.hide();
  return () => { if (wasVisible && window && current === window && !window.isDestroyed()) window.show(); };
}

export function isSettingsSender(sender: unknown): boolean { return !!current && !current.isDestroyed() && current.webContents === sender; }
export function hideSettingsWindow(): void { if (current && !current.isDestroyed()) current.hide(); }
