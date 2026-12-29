# Visual review and release checks

This is the shared acceptance checklist for the site and mobile onboarding.
A staged design remains a candidate until Pedro reviews it. No validation,
measurement, account, routing or paywall decisions follow from this document.

## What the footage demonstrates

Five original files were hashed and sampled at 24 time positions each.
Durations and labels below refer to playback, not UI animation durations.
Only clip C has audio. Local speech recognition identified music only.
The rationale and adaptation below are our interpretation of the visible edits.
The screen labels establish which treatment is old and which is proposed.

| Source suffix | Observed sequence | Apply | Reject |
| --- | --- | --- | --- |
| A · 4346515, 34.70 s | Desktop comparison. The upper Antes view shows a brown page with dark bordered panels. The lower Depois view at 0–5.78 s keeps a bright field, headline and curved foreground in view while the subject changes. From 14.46–20.24 s the phone stays central as yellow, pink and orange scenes change. At 26.03–33.25 s detailed copy returns and the ending recalls the start. | Keep the food and the question together. Carry the scanner through the composition. Reserve the dense reference directory for after the first decision. | Treating the upper panels or their repeated statistics as the goal. Copying a phone mockup or animating every paragraph. |
| B · 4306217, 43.15 s | Mobile product comparison. Left is Antes, right is Depois. At 1.80–5.39 s the keyboard, input and characters share space. At 10.79–14.38 s cards change color and position before a combined result. At 32.36–37.76 s a date choice, keyboard and map each have specific visual feedback. | Keep the next action reachable with the keyboard, preserve entered text, tie selection feedback to the precise item. In food discovery keep source and quantity visible together. | Adopting the dark low-contrast left column, copying mascots or letting artwork cover input. No change to the final validator. |
| C · 4224471, 31.00 s | The dark serif treatment is explicitly the old identity at 9.04 s. The new header at 10.33 s, search at 11.62 s and previews at 12.92 s reuse the same characters. Compare choice at 14.21/15.50 s, scheduling at 18.08/19.38 s and saved memory at 20.67/21.96 s. The mark resolves at 27.12–29.71 s. | Use a recognizable visual family from the first frame to the result. Carry the ingredient pictogram into discovery and the actual recipe illustration from list to detail. | Copying the promotional typography, confetti, soundtrack or the before-state lighting. A brand is more than a favicon. |
| D · 4136700, 43.15 s | Same bytes as B, SHA-256 e532a18e444a7a94ea93bd15dcbc7604c5b6194236df66381d63f8ac7a041253. At 17.98–21.57 s the right side gives a reveal and then places selected photos into the story. At 41.35 s the next step is a clear account action. | A result should visibly reflect the preceding action. Preserve the visible 50 g portion and its recomputed energy. | Counting a duplicate as another independent reference or implying live account creation in the preview. |
| E · 4260550, 34.40 s | Mobile website. Left is Antes. At 2.87–10.03 s the right side keeps the masthead stable while characters react and a single phrase is emphasized. At 14.33–20.07 s a centered device changes through yellow, pink and orange. At 22.93–27.23 s the circular foreground expands into a quieter explanation. At 32.97 s the opening color returns. | Show the food action before the directory. Keep mobile copy short, use one emphasized word and let the plate move with scroll. Keep the reading surface still. | Treating mobile as a scaled desktop screenshot, using the left-side wall of copy or making a scroll animation mandatory for access. |

## Review procedure

- [ ] Compare the previous revision and candidate in Chrome at 320, 390, 768 and 1366 where appropriate. Inspect first viewport, ordinary scrolling, taps and keyboard-only focus. Record the scenario at normal speed and review start, intermediate and settled frames. Store source videos and comparative boards outside Git and Pages.
- [ ] The brand must show the three-tine fork, inward blade and four scanner corners. Use the same first-party mark in header, footer, favicon and metadata. The flat vector follows the shared silhouette. The master and material finish were not provided. Review legibility at 16, 24 and 40 px.
- [ ] Check the question, serving illustration, primary food link and secondary calculator link as one composition. Dark navigation, blue and white fields and the yellow word have distinct jobs. Use one visual focal point at a time. Avoid repeated pill groups, decorative gradients and category cards without content.
- [ ] Confirm search by name and GTIN, no-match recovery, source and preparation, accurate 50 g scaling, recipe navigation, activity filter, working language controls, isolated RTL names and native form errors. Unknown products never become diary items.
- [ ] Respect reduced motion. If supported, animate the shared recipe illustration for 280 ms. Replace text immediately. Never crossfade overlapping bodies of copy. When view transitions are unavailable the link must still work. Watch mobile keyboard and focus retention on real hardware before release.
- [ ] On mobile, test actual scrolling, larger text, both appearances, selection, back and error states independently of the portal. Preserve all seven steps. Review the header movement and disabled final action separately with Pedro.

## Findings

An early white layout boxed the artwork, then abruptly became a directory.
The next version used a full-width blue composition, a soft change of
surface and related chapter illustrations. The first recording revealed
weak continuity on the recipe page. A later two-document fade superimposed
the outgoing food data on the recipe headline. The revised motion keeps
only the dish as the shared illustration. The comparison is still less
theatrical than the source. It intentionally avoids pinned scroll scenes
and character animation over measurements.

The Base site and Uber Brasil informed the masthead and page grid.
Locally rendered reference sheets informed the white content surfaces,
paired labels and prominent actions. Figma Starter blocked the screenshot
request and the public Gallery page returned an access error. Never imply
pixel-level approval. There are no standalone article or legal templates
in this checkout. Do not create empty routes to suggest coverage.

## Accepted identity and geometry · 2026-12-28

Pedro approved the scanner mark and MacroSecret wordmark shown at f8d5057.
Preserve mark.svg, name and masthead typography. The plate remains separate artwork.
Use original paths for the food and cutlery, mirrored scanner corners and a neutral field.
Interface arrows, search and chevron use Base Web paths under the included MIT notice.
Shortcut illustrations come from Sampaio Tech Base 5acbe63.

[Uber estimates](https://www.uber.com/global/pt-br/price-estimate/) measured 52/64
and 36/44 headings and 16/24 inputs at 1366 CSS pixels. Use bundled licensed Inter
instead of proprietary Uber Move. Check [Input](https://baseweb.design/components/input/),
[Select](https://baseweb.design/components/select/) and [type](https://baseweb.design/components/typography/).
Keep native keyboard handling, a single focus edge, 12 px feedback spacing and
12 px between recipe title and deck even with wrapped titles. After generating Pages,
run node scripts/review-components.js /path/to/private-review for both languages.
Compare normal and reduced motion. Inspect graphics and keyboard focus visually.
