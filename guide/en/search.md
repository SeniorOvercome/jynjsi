[Exile Compass](../../README.md) · [All sections](../README.md) · [Русский](../ru/search.md)

# Price checks, search and comparison

## Price checking

Hover an item and use your assigned capture shortcut. Enable properties and set minimum/maximum bounds. Only filters in the trade catalogue are searchable; unknown properties never receive invented IDs.

Capturing an item in-game leaves a small 24×24 pixel frame at the cursor position in your inventory or stash. Choose its color and shape (square, circle or diamond) with a preview under “Trading → Price check → Search”; the default is a gold square. It passes mouse clicks through and remains during search refinement. Capturing another item moves it; closing the price check removes it. The frame hides when the game loses focus or its window size changes. Saved searches and pasted item text do not show a frame.

Numeric implicit modifiers can also be selected with minimum/maximum bounds, including charm slot count. For example, “Has 2(1-2) Charm Slots” has an actual value of 2; parentheses show the possible roll. Singular and plural charm slot wording is recognized in Russian and English.

Selecting a prefix or suffix reveals minimum/maximum inputs. For damage ranges from X to Y, inputs use the original endpoints without averaging: 1 to 4 → minimum 1, maximum 4; 6 to 9 → minimum 6, maximum 9. These bounds are sent to the trade filter without recalculation.

Found-item tooltips mark properties selected for the current search with a gold border and soft background, with spacing around the text. Matching uses the property's identity regardless of its numeric value; different conditions and implicit/explicit sources remain distinct. Highlights update after a new search.

Identical variants of one modifier source are grouped as alternative IDs. Reduced requirements and other inverse modifiers use correct API bounds. Additive local Armour, Evasion and Energy Shield contributions are combined, with original rolls and tiers retained in tooltips.

Prices are asking prices from fetched listings, not guaranteed sale values. Currency summaries remain separate; sampling and outliers are shown in the distribution section.

## Item search

Search inside the overlay using category, name/base type, rarity, league, seller status, price, requirements, properties and modifiers. Groups collapse. Import a URL, edit its values and save favourites or templates. Results appear below the form in the same window. Hover a listing for its tooltip; Buy prepares a request.

## Shared comparison

Compare up to five items from price checks, search or inventory. Compact names sit above their own value columns; hover for the full tooltip. Headers and property names stay pinned, with horizontal scrolling when needed. Tiers are beside their values and differences below them. Missing data is “—”, never zero.

In search, click Equipped item, return to the game during the three-second countdown and hover your equipment. It remains the reference while search is open. Inventory comparison accepts up to five items of the same type.

## Quest items

Manual capture shows the destination, NPC or target object, and next action without searching trade. The catalogue has 217 names: 197 confirmed uses, four legacy records from removed interludes and 16 explicitly unconfirmed records. Instance-local keys and soul cores are covered and labelled.

Toggle guidance under Trading → Price check → Search. Names and instructions follow the captured item’s language. Unknown future items never receive a guessed destination.

## Screenshots

[![Aggregated item properties](../../assets/readme/en/gallery-price-018.png)](../../assets/readme/en/gallery-price-018.png)

[![Compact comparison](../../assets/readme/en/gallery-comparison-018.png)](../../assets/readme/en/gallery-comparison-018.png)

[![Quest destinations](../../assets/readme/en/gallery-quest-018.png)](../../assets/readme/en/gallery-quest-018.png)

Unselected stats use the available width; range fields appear on the right after selecting a row. Help is kept separate from search actions.

Matching additive stats share one total row regardless of stat category: for example, 30% and 31% increased armour become 61%. Original rolls and tiers remain available in the tooltip. Different conditions, sources and independent multipliers stay separate.

Equipment sockets are selectable as a numeric price-check filter, including copied letter notation such as `S`. Found item previews show a “Your item” column with the captured values of matching properties, independently of search bounds. Missing or ambiguous matches stay blank. Weapons with known damage and attack speed show total, physical and elemental DPS; DPS rows are omitted when calculation data is missing.

The “Your item” column has a continuous divider and consistent width and spacing for highlighted, plain and wrapped rows.

Found item previews remain fully inside the viewport. Placement uses the actual card height; cards taller than the available space scale down proportionally without internal scrolling.

The preview uses compact typography: properties and requirements are smaller than modifiers, metadata is subdued, and fine separators use minimal spacing. Gold selection outlines do not change row sizes; captured values keep consistent column alignment, with the “Your item” heading centered over the values.

Toggle the “Your item” column in Trading → Price check → Search using “Show my item values in listing previews”. It is enabled by default and saved in the profile. When disabled, listing properties use the full card width.

“Highlight selected stats in listing previews” under Price check → Search controls gold outlines on matching stats. It is enabled by default, saved in the profile and independent of the “Your item” column.

The item position frame supports no animation, blinking, a smooth pulse with a colored fill, and an orbiting contour highlight with a trail. Animation follows the selected color and shape, appears immediately in the preview and is saved in the profile. Older profiles keep a static frame.

In the Your item column, reductions use the captured roll: 30% reduced displays as 30, without the search catalogue’s internal minus. Actual negative rolls retain their sign.

Defence modifier matching now distinguishes local item Armour, Evasion Rating and Energy Shield from global bonuses such as those on rings. Numeric bounds apply to the selected modifier roll rather than the item’s final defence value.

The same scope resolution applies to local weapon Attack Speed and Accuracy, shield Block Chance and percentage defence modifiers. Jewel, Charm and Flask catalogue annotations are matched to the item class, so identically worded duration modifiers remain separate.

DPS is available for any weapon class when attack damage and a positive attacks-per-second value are present. It is calculated as average damage × attacks per second; total DPS includes physical, elemental and chaos damage. This applies to price-check filters and found item cards. DPS rows are hidden when required data is missing or the result is invalid.

In the Your item column, a green ↑ follows each value that is higher on your item, and a red ↓ follows a lower value. Equal values have no arrow. Ranges use a dash, for example 6 – 9; endpoints are compared separately. The arrow tooltip shows the numeric difference; colour indicates numeric comparison rather than whether the stat is beneficial to your character.

Lines marked “— Unscalable Value” are collected in one Unscalable group with a single label. They are displayed as static text and cannot be selected as search filters or assigned numeric bounds.

Percentage attribute reductions remain selectable: for example, 10% reduced Dexterity matches a negative increased Dexterity roll in the trade catalogue. Modifier text and the Unscalable group are centred.


---

📡 Signals: [free trading signals — daily picks](https://194-242-56-10.sslip.io/m/gh)
