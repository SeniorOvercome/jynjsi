param([switch]$Check)
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
Add-Type @"
using System;
using System.Runtime.InteropServices;
public static class ExileCloneWindow {
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr handle, out uint pid);
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
}
"@
$null = [ExileCloneWindow]::SetProcessDPIAware()
function Encode-Frame([System.Drawing.Bitmap]$bitmap) {
  $memory = [System.IO.MemoryStream]::new()
  try { $bitmap.Save($memory, [System.Drawing.Imaging.ImageFormat]::Png); return 'data:image/png;base64,' + [Convert]::ToBase64String($memory.ToArray()) }
  finally { $memory.Dispose() }
}
if ($Check) {
  $bitmap = [System.Drawing.Bitmap]::new(32,32)
  try { if (!(Encode-Frame $bitmap).StartsWith('data:image/png;base64,iVBOR')) { throw 'Frame encoding failed' }; [Console]::WriteLine('ok') }
  finally { $bitmap.Dispose() }
  exit 0
}
while ($line = [Console]::ReadLine()) {
  try {
    $request = $line | ConvertFrom-Json
    $handle = [ExileCloneWindow]::GetForegroundWindow(); $actualPid = [uint32]0
    $null = [ExileCloneWindow]::GetWindowThreadProcessId($handle, [ref]$actualPid)
    if ($actualPid -ne $request.pid -or @($request.regions).Count -gt 8) { throw 'Game focus changed' }
    $result = @()
    foreach ($r in $request.regions) {
      if ($r.width -lt 4 -or $r.height -lt 4 -or $r.width -gt 512 -or $r.height -gt 512 -or $r.x -lt $request.bounds.x -or $r.y -lt $request.bounds.y -or $r.x+$r.width -gt $request.bounds.x+$request.bounds.width -or $r.y+$r.height -gt $request.bounds.y+$request.bounds.height) { throw 'Invalid source region' }
      $bitmap = [System.Drawing.Bitmap]::new([int]$r.width,[int]$r.height)
      $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
      try { $graphics.CopyFromScreen([int]$r.x,[int]$r.y,0,0,$bitmap.Size); $result += @{id=$r.id;image=(Encode-Frame $bitmap);width=$r.width;height=$r.height} }
      finally { $graphics.Dispose(); $bitmap.Dispose() }
    }
    if ([ExileCloneWindow]::GetForegroundWindow() -ne $handle) { throw 'Game focus changed' }
    [Console]::WriteLine((ConvertTo-Json -InputObject @($result) -Compress))
  } catch { [Console]::WriteLine('[]') }
}
