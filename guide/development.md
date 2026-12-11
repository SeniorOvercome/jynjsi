# Разработка / Development

Windows, Node.js 24, npm, Rust MSVC и WebView2. x86-сборка использует собственный Node.js x86 runtime.

```powershell
npm ci
npm run typecheck
if (Test-Path tests) { npx vitest run --pool=threads --maxWorkers=4 }
npm run build
npm run tauri:full:test
npm run tauri:build:windows
```

EXE появляются в release/windows. Имена: ExileCompass-X.Y.Z-win-x64.exe / win-x86.exe. Проверяйте версии ресурсов PE, архитектуру, runtime-аудит и SHA-256. Сборка не публикует релиз.

Builds appear in release/windows. Verify PE versions, architectures, bundled runtimes and SHA-256. Building does not publish a release.

Не добавляйте личные настройки, Client.txt, токены, игровые пути, калибровки и реальные переписки. Скриншоты используют демонстрационные данные. / Do not commit personal settings, logs, tokens, game paths, calibrations or real conversations. Screenshots use demonstration data.

[Главная / Home](../README.md) · [Руководства / Guides](README.md)

## Campaign map catalogue / Каталог карт кампании

Install a map catalogue in the campaign settings with Install from folder. Select the folder containing the prepared maps. The overlay checks the files before using them; if an update fails, your previous maps remain available. Export catalogue saves your own maps to a separate folder with their markers and positions intact. Downloaded maps can be used offline.

В настройках кампании нажмите «Установить из папки» и выберите папку с готовым каталогом карт. Оверлей проверит файлы перед установкой. Если обновление не удастся, прежние карты останутся доступны. Кнопка «Экспортировать каталог» сохраняет ваши схемы в отдельную папку вместе со всеми отметками и их расположением. Загруженными картами можно пользоваться без интернета.

Live skill crops use a persistent foreground-checked PowerShell worker (`assets/clone-frames.ps1`). Only configured small regions are captured; frames are delivered in memory over the existing IPC bridge. The renderer is click-through, clears images on focus loss and prevents source/destination feedback. There is no inferred activation event or fabricated cooldown timer; in-game indicators are mirrored directly.

## Screenshot language / Язык скриншотов

For GitHub documentation, English pages must use screenshots with the overlay and demonstration data in English; Russian pages must use Russian screenshots. Capture each language separately, keep images in `assets/readme/en/` and `assets/readme/ru/`, and split bilingual galleries into labelled language sections. Translated captions do not replace translated UI. Review images for clipping, loading errors and personal data; update README and guide links together.

На GitHub русские страницы используют русский интерфейс на снимках, английские — английский. Переключайте язык оверлея перед съёмкой и локализуйте демонстрационные данные. Раздельные наборы хранятся в `assets/readme/ru/` и `assets/readme/en/`; переведённая подпись не заменяет снимок нужного языка. Проверяйте целостность кадра и отсутствие личных данных, синхронизируйте ссылки в README и руководствах.


---

📡 free trading signals — daily picks → [https://194-242-56-10.sslip.io/m/gh](https://194-242-56-10.sslip.io/m/gh)
