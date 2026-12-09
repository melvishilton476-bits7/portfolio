# Strota case study: build handoff (final)

Build the Strota case study page on my portfolio. Match the Figma page below and reuse my site's existing components and styles. Read this whole file before starting.

## Source of truth
- **Figma page:** https://www.figma.com/design/9jLWq4FeUqK9eEJkWpHI8g?node-id=154-1870 (frame `154:1870`). This is the only frame to build from. Ignore every other frame in the file (pass 1, v3, v4, 107:1018).
- Use the Figma connector to inspect anything not covered here. Take all copy from the Figma text layers, and don't rewrite it.
- `layouts/*.json` gives every element's position for the composed rows (phones, cards, notes, connectors, nodes, text), exported from that page. Figma wins if the two ever disagree.

## Page sections (top to bottom, all 1440 wide, content column 1100 starting at x 170)
| # | Section | Figma node | Notes |
|---|---|---|---|
| 01 | Hero | 154:1871 | Phone pair + two floating cards: `layouts/hero-visual.json`. The centre "IMAGE / Hero…" text is a placeholder for a photo I haven't supplied. Leave a marked slot. |
| 02 | Problem | 154:1908 | Five-channels diagram + text |
| 03 | Research | 154:1947 | Stats, quotes, insights, Five Whys |
| 04 | Solution | 154:2048 | Headline + the UI clip: four phones with numbered text, plus the intro film (see below) |
| 05 | How it works | 154:2122 | "Designed bottom-up" strip + five step rows, a dashed full-width rule between rows |
| 06 | Outcomes | 154:2427 | Text + two phones joined by a node connector: `layouts/outcomes-payoff.json` |
| 07 | Reflection | 154:2436 | Two lessons (copy is final) |
| 08 | Meta | 154:2443 | |

### How it works rows
| Row | Layout file | Phones (view) | Floating cards |
|---|---|---|---|
| 7:42 · In the field | how-1-742 | home, first-signal | none (notes connect to the phone) |
| 8:10 · The story grows | how-2-810 | stories, field-log | fl_query |
| 9:30 · Before the draft | how-3-930 | verification | v_progress, v_critical, v_save |
| 10:15 · Filing | how-4-1015 | drafts-submit, drafts-filing (cropped window) | d_complete, d_auto |
| Throughout · Safety | how-5-safety | safety, profile | p_visibility, p_protocol |

Rows 8:10 and 10:15 are flipped: visuals on the left, text column on the right (x 800). The others have text on the left.

## Visual language (my site)
- Space Grotesk. Ink #2C2C2C, body #4A4A4A, grey #8A8A8A, lines #D9D9D9, orange #E8792B. White background, square corners on page elements.
- Corner-bracket tags (time label on each row), two-column heading/body, dashed rules.
- No glows, no background grids, no peach/warm panels behind content.

## Flat phone (every phone on the page)
- White body, 1px #D9D9D9 stroke, outer radius 27.8 at 180 wide (scale proportionally), soft two-layer drop shadow, screen inset 4px with inner radius ~24, black island pill 44 x 13 placed 5px into the screen.
- `frame/flat-phone.png` is this frame at 4x (720 x 1524) with a transparent screen, as a reference or for direct use. Add the shadow in CSS.
- Status bar inside the screen: time at the top left (Inter Semi Bold is fine), plus signal/wifi/battery icons at the top right. Times per view are in each timeline (`statusTime`).
- Screen = 390 x 845 viewport:
  - first 50px is the status bar, filled with the screen background
  - views resting at scrollY 0 show the top bar pinned at y 50
  - views resting scrolled have no top bar; a status-bar blur sits on top instead (white 15%, progressive background blur fading downward, 92px). Exception: **safety has no blur.**
  - navbar pinned at y 760, frosted (backdrop-filter blur 18px, ~60% warm-white tint)
  - field-log and verification also pin the "Query the field intel" bar above the navbar
  - content scrolls underneath: viewportY = contentY − scrollY + 50

## Phone views (`clips/<view>.timeline.json` + `.preview.mp4`)
| View | Screen layers | Rests at | What the video does |
|---|---|---|---|
| home | screens/home | 0 | scroll to Open Tasks, swipe the task cards sideways (separate strip layer), back |
| first-signal | screens/first-signal | 0 | tap record, scroll, tap Urgent, tap Authorize & Submit, back |
| stories | screens/stories | 0 | small scroll and back |
| field-log | screens/field-log | 1060 | scroll up a little and back |
| verification | screens/verification | 150 | scroll down to Critical Number + Save, back |
| drafts-filing | screens/drafts-filing | 230 | tap Auto-Generate, scroll, back |
| drafts-submit | screens/drafts-filing | 1350 | scroll up and back (ends on Submit to CMS) |
| safety | screens/safety | 100 | press-hold Emergency Signal, scroll, back |
| profile | screens/profile | 0 | scroll down to location visibility + safety protocol, back |

- All PNGs are @2x. Timeline coordinates are CSS px in the 390 x 845 viewport.
- Each preview mp4 is the approved motion reference. Match it.
- Play when in view. Phones in rows play once per entry into view, then rest on their resting frame. UI-clip phones loop.
- prefers-reduced-motion: show the resting frame, no motion.
- **UI clip / Solution (4 phones):** use first-signal, verification, drafts-filing, safety at scrollY 0 with the top bar visible.
- **Outcomes:** first-signal (rest 0) and field-log (rest 1060), static resting frames.

## Annotations
- A note is a number (Space Grotesk Regular 12, #B3B3B3), a title (Medium 15, #4A4A4A, line height 130%) and a description (Regular 13, #9A9A9A, line height 150%). The gap between title row and description is 3px.
- Connectors: 1px #8A8A8A line with rounded elbows. Nodes are 6px rings (white fill, 1px #2C2C2C stroke) at both ends. Exact paths and node centres are in the layout files.
- Nodes sit just outside the element or card edge. Lines never cross UI.
- Notes connected to a **phone** (row 7:42, row 8:10 notes 01–02): visible while the phone rests; fade out while it moves.
- Notes connected to a **card**: appear with their card (below).

## Floating UI cards: scroll-revealed pop-ups (build in code)
Images are in `cards/` (@2x). Sizes and positions per row are in the layout files. The cream panel shows directly with radius ~12 and a soft shadow, with no white border (`wrap.fill` false). Exception: `p_protocol` keeps its white card wrap.

**Rule:** a card is hidden until the phone video in its row has the matching element on screen. When that happens, the card pops out beside the phone, and its note and connector fade in with it. Each card's element position in the screen content (contentY of its top, CSS px) is below. It counts as on screen when its centre is between viewport y 100 and 740.

| Card | Row phone (view) | Element contentY / height |
|---|---|---|
| fl_query | field-log | pinned query bar: on screen from the start |
| v_progress | verification | stepper ≈ 179 / 20: on screen at rest |
| v_critical | verification | 1302 / 184 |
| v_save | verification | 1508 / 56 |
| d_complete | drafts-filing (cropped) | 268 / 118 |
| d_auto | drafts-filing (cropped) | 406 / 68 (also the tap target) |
| p_visibility | profile | 1160 / 128 |
| p_protocol | profile | 1288 / 278 |

**Motion** (reference: compact notification stack):
- Appear: opacity 0, y +8, scale 0.96 → 1. Spring ~0.45s with slight overshoot (Framer Motion spring, stiffness 420, damping 28).
- When a second card in the same column appears, it slides out from under the one above it (starts tucked behind at scale 0.94) and settles into its layout position. The card above lifts 4px.
- Collapse when the video scrolls back past the element: the lower card tucks back behind the upper one, then fades out (opacity 0, y +6, 0.3s ease-out).
- Once the phone has finished its single play, leave all cards visible in their layout positions.
- prefers-reduced-motion: all cards visible, static.

Hero cards (`fs_urgency`, `d_complete`) are part of the hero composition. Show them statically, fading in once with the hero. `d_complete` comes from the Drafts screen, which isn't one of the two hero phones. This is an open item for me to decide.

## UI clip intro film (Solution section): build in code
A short camera run-through that ends on the four-phone grid. It's one stage (four phones + their text, laid out as the final grid), and a "camera" is one CSS transform on the stage wrapper.
- Spec: `clips/ui-film.timeline.json` (stage, columns, camera keyframes, taps, text stagger). Reference: `clips/ui-film.preview.mp4` (an animatic. Match its camera and timing, not its pixel quality).
- Camera: translate so (cx, cy) is at the stage centre, then scale s. Ease x/y with easeInOutCubic, and interpolate s in log space. Render phones at 2x so zoomed text stays sharp.
- Sequence (~13s): fade in on phone 01 → zoom to the record button and tap → glide to phone 02's stepper and tap → phone 03's Auto-Generate and tap → phone 04's Emergency Signal, press and hold → pull back to the grid → text blocks fade up 8px, staggered 0.12s.
- Plays once when the section enters view. Then the four phones start their loops. prefers-reduced-motion: show the final grid only.

## Taps
Soft ring: ink #2C2C2C, 12px radius at 22% opacity growing to 34px and fading out over 0.5s, inner fill 10%. `press` = hold the ring for that many seconds before releasing.

## Files
- `layouts/*.json`: element positions for the hero visual, the bottom-up strip, the five How-it-works rows and the outcomes pair
- `screens/<screen>/`: content.png (scrolling), top-bar.png, navbar.png, query-bar.png (field-log, verification), open-tasks-carousel.png (home)
- `clips/<view>.timeline.json` + `.preview.mp4`: nine phone views, plus ui-film
- `cards/*.png`: floating UI cards, @2x
- `frame/flat-phone.png`: flat phone frame, 4x
- `diagrams/`: SVGs

## Open items (mine)
- Hero photo (placeholder in the hero)
- Whether to keep `d_complete` in the hero
- Teammate names in Meta, if not already in Figma
