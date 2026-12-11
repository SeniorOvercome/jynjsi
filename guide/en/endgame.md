[Exile Compass](../../README.md) · [All sections](../README.md) · [Русский](../ru/endgame.md)

# Endgame

Open Campaign and farming → Endgame: Atlas maps, Sekhema, Chaos, Ritual, Expedition and the Lost Temple.

## Atlas and map modifiers

Atlas cards show known area and boss information and link to run history. Search an alphabetic catalogue. Unknown layouts and unverified translations are not presented as confirmed. Waystone helpers show dangerous modifiers and risk combinations with character preferences.

## Sekhema

The Sekhema planner and relic sections start collapsed. Click a heading to expand the section you need.

The relic placement planner is first inside Sekhema relics, indented above the relic list and saved sets. The altar is fixed at 5 columns and 4 rows; its size cannot be changed. Choose bonuses from the catalogue before capturing items, but placement requires your own relics with their dimensions specified.

Under Sekhema relics → Relic placement planner → Read relic altar, manual mode immediately shows a 5×4 grid without a screenshot or countdown. Click a cell to toggle Open / Closed. Apply the altar grid, then save settings.

Automatic mode starts with a 3 → 2 → 1 countdown and captures the active game window. Once detected, the altar is shown cropped and enlarged. If its bounds are uncertain, select them in the screenshot. Locks, plugs and uncertain cells initially become closed. There are only two states: red for closed and green for open. Clicking toggles either state; explicit corrections take priority when applying. The region and explicitly saved samples are stored in the profile; the screenshot is not saved.

Brightness and contrast are normalized only in internal recognition data; the preview keeps the original image. Plug matching focuses on the central medallion, excluding the decorative frame and smooth lighting gradients. Matches with confident symbols in the same screenshot do not become new references or get saved as training samples automatically.

Capture the selected game-map region after a three-second countdown. Select two corners, adjust and confirm; later captures use that region. Review detected rooms and connections. Correct links with room snapping and undo before transferring to the plan.

The plan preserves positions, goals, visited rooms and avoidance marks. A catalogue contains rewards, afflictions, boons and pacts. Room tooltip text is not read automatically; select effects manually. Relics have a separate preparation tool.

All 18 pledges have readable names and descriptions, searchable by their exchange conditions. Records without a source title use descriptive labels; existing saved plans remain compatible.

Project coloured markers and routes over the game map, with opacity adjustment and hiding when map closure is confirmed. Automatic planner opening requires its setting and available log/screen signals; verify it on your configuration.

The planner automatically appears each time the Sekhema map opens. Two confirmations of the heading open the card; two confirmations that the map closed rearm the next opening. Brief OCR failures or focus loss do not count as closing. Room marks persist when reopening the map in the same Sekhema instance; a new instance is identified by the log seed. RU/EN headings and OCR line breaks are supported.

After automatic opening, Scan map offers to update the layout. Clicking it first captures a screenshot after a countdown, then opens the settings scanner with that image, without taking a second screenshot for navigation. Cancellation keeps the current plan; transferring the detected layout requires confirmation in the scanner.

Click a room on the diagram to show Target, Passed and Avoid beside that node. Marks appear on the nodes themselves. Only the selected room's name and effects are shown.

## Chaos

Capture offered options after a countdown or search the catalogue. Selected afflictions become compact chips and disappear from available choices. Summaries separate ordinary and maximum resistances, defence reductions and recognised effects. Conditional effects remain separate instead of becoming inaccurate totals.

## Ritual and Expedition

Ritual compares asking prices for rewards against Tribute costs and records your decision. Asking prices do not guarantee sales. Expedition collects selected risks and planning preferences; it does not play or decide for you.

## Lost Temple

Plan rooms, tiers, neighbour effects, goals and confirmed connections. Save named plans, import/export JSON and project a transparent in-game layout. Sample-based scanning requires grid alignment and your own labelled icons. Review rooms before transfer; unknown rooms and links are not guessed.

## Screenshots

[![Temple planner](../../assets/readme/en/gallery-temple-018.png)](../../assets/readme/en/gallery-temple-018.png)

[![Trial of the Sekhemas](../../assets/readme/en/gallery-sekhema-018.png)](../../assets/readme/en/gallery-sekhema-018.png)

Room and connector recognition adjusts brightness and contrast internally; the preview keeps the original colors. A partially clipped circle is recognized as a room when enough of its contour remains visible to verify it.
