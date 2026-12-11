[Exile Compass](../../README.md) · [All sections](../README.md) · [Русский](../ru/settings.md)

# Settings and data

Settings are grouped into General, Overlay frame, Trading, Campaign and farming, Equipment and loot, Game data, What’s new and About. Top tabs stay pinned while scrolling.

- **Hotkeys:** General → Hotkeys, searchable by tool name or combination. Record a press or select keys, then save.
- **Appearance:** decorative and simple grey themes, opacity, saved positions and sizes. Pinning prevents moving and resizing.
- **Trading:** DND, sound, volume, custom audio, conversation display and reply templates.
- **Quest guidance:** Trading → Price check → Search, after manual capture.
- **Item position frame:** Trading → Price check → Search. Choose any color and a square, circle or diamond shape, with a preview. The selection is saved in your profile and applied to the frame at the capture position.
- **Sources:** Client.txt and production_Config.ini under General → Game and files, with explanations.
- **What’s new:** versioned changes, shown for the installed version after updating.

Personal settings, logs and plans are excluded from the public repository. Profiles live in ExileCompass beside the game; service data may use AppData/ExileCompass. MarketRitual remains a migration source.

About contains contacts, sources and third-party licences. “More than … installations” is a rounded count of EXE downloads across releases, not unique installs. Update checks open the release page; this documentation does not change the endpoint.

## Screenshots

[![Hotkey search](../../assets/readme/en/gallery-settings-018.png)](../../assets/readme/en/gallery-settings-018.png)

The settings window automatically remembers its size and position. Reopening restores its geometry; if the monitor is unavailable, the window is moved onto an available display.

Toggle the “Your item” column in Trading → Price check → Search using “Show my item values in listing previews”. It is enabled by default and saved in the profile. When disabled, listing properties use the full card width.

“Highlight selected stats in listing previews” under Price check → Search controls gold outlines on matching stats. It is enabled by default, saved in the profile and independent of the “Your item” column.

The item position frame supports no animation, blinking, a smooth pulse with a colored fill, and an orbiting contour highlight with a trail. Animation follows the selected color and shape, appears immediately in the preview and is saved in the profile. Older profiles keep a static frame.

Under Overlay → Game window and skills → Enlarged skills and cooldowns, take a screenshot, select both corners of an icon including its in-game indicator, set destination X/Y percentages, scale and opacity, then save. Up to 8 crops refresh up to 10 times a second while the game is active. This is a live copy of visible UI: cooldown animations and numbers come from the game, with no keypress-based timer. If the game displays no indicator, no countdown is invented. Copies are click-through. Source regions are limited to 512×512 game pixels; copies overlapping source icons are hidden to prevent recursive capture. Reselect after changing the window aspect ratio. Images stay in memory and are not written to disk.

About → Components and licenses → Exile-UI · MIT includes Lailloken attribution, the original project link and the complete MIT text for Act-Decoder materials. The notice is available offline even before downloading the catalogue.

In campaign layouts, side buttons open map selection, information and the legend; rotation, mirroring, zoom and opacity sit below the drawing. Help and legend are click-to-open in Russian and English.

Each quick-menu action and category has a separate corner i button. Descriptions open only on click, do not launch the tool and do not appear on ordinary hover. Click again, click outside or press Escape to close. Descriptions are available in Russian and English; title alignment is unchanged.

Enlarged skill icon setup uses a dedicated skill-bar capture mode with its own prompts and 3 → 2 → 1 countdown, without Sekhema map instructions.

Capture includes only the bottom-right skill bar and enlarges it for icon selection. The area is anchored to the corner and scales with game window height; selected icons retain full-window coordinates. Intended for the standard keyboard and mouse HUD.

Skill icons are detected in the capture automatically. Empty dark slots are skipped; key labels are excluded from occupancy checks. Click a green frame to add one skill or use Add all detected skills. Two-corner manual selection remains available for missed icons. For best results, capture the bar while skills are off cooldown.

Detection requires a regular row of at least three equally sized slots. The mana globe area and upper decorations are excluded; empty slots help establish the row but are not added as skills.

On the Overlay page, enlarged skills and game window settings are grouped under Game window and skills. Both sections start collapsed and open when their heading is clicked. Enlarged skills carry the same In development badge as campaign map sample collection.

Window layouts and Game window and skills have separate bordered blocks. The latter lists the collapsed game window and stash grid section first, followed by enlarged skills and cooldowns with the In development badge.

The native window title displays only Exile Compass. Inside settings, the current version appears beside the app name and remains available in About.

Settings content reserves space for the vertical scrollbar. Expanding lists and licence disclosures no longer changes the page width or reflows the description at the top.

About → Community and feedback provides styled Discord and GitHub links. GitHub opens the Exile Compass project page. Failed update checks suggest trying later or checking the version manually on GitHub; the project link also works when automatic checking fails.
