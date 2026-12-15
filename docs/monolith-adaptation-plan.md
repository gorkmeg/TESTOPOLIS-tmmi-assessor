# Monolith Studio style: adaptation plan for the KumbaraPay assessor

Status: proposal only. Nothing in `index.html` or `content.js` has been changed.
Reference: the skill `~/.claude/skills/monolith-studio-style/` (SKILL.md, tokens.css,
components.md, motion.md, screenshots/).

## 1. Is it a fit?

The game today uses "Direction C": magenta/sunflower/mint, chunky pressable 3D buttons,
14-20px radii, dotted backgrounds and playful stamp animations, aimed at university students.
Monolith is the opposite register: monochrome, flat, hairline, slow, museum-serious.

The audit subject actually suits Monolith well (evidence binder, case file, "rate what is done,
not what is said" is a sober, forensic job). But a full swap would remove the colour coding
the game depends on. So the plan keeps the game's information design and its four rating
colours, and borrows Monolith's **structure, typography, restraint and motion timing**.

What fits:
- Giant tight display type for one word or title per screen (title screen, report score).
- A grey paper / black ink base with sections that flip to black for "serious" moments.
- Hairline dividers and full-width rows instead of many rounded boxed cards.
- Outlined buttons with a small corner arrow that fill with ink on hover, for secondary actions.
- Small uppercase bold labels for meta (Case file 3.2, Unit K2, Step 4 of 17).
- The black "Sidenote" card as the model for hints, misconceptions and the golden rule.
- Header that hides on scroll down and returns on scroll up.
- List rows that light up from .65 opacity with an arrow appearing (evidence list, report table).
- Calm 350-600ms easeOut / outQuart timings.

What to leave out, and why:
- Smooth-scroll hijacking (Lenis): the binder is a sticky, scrollable panel; hijacking breaks it
  and keyboard scrolling.
- `user-select:none` and hidden scrollbars: learners copy evidence text and results JSON.
- `vw`-only font sizing and 10-11px labels: the game must keep 15-16px body and 44px targets.
- `mix-blend-mode:difference` header: fine over flat grey/black, unreadable over illustrations.
- Statue / frame-sequence scrub, fog video, ambient music: heavy assets, no learning value, and
  the imagery belongs to the studio.
- The marquee: content that moves on its own competes with reading.
- Dropping colour: N/P/L/F (`--N #c62828`, `--P #ad4707`, `--L #1e63d6`, `--F #12804a`) stay
  exactly as they are and become the only saturated colours on screen. That actually makes them
  stronger.
- 35%-alpha borders: below 3:1. Use the skill's adapted 60% borders.

## 2. Small ordered steps

Each step is independent, shippable and reversible. Do them in a separate preview file first
(for example `preview-monolith.html`) and compare with the live page before merging.

### Step 1: tokens behind a theme switch (no visual change yet)
- Add a `data-style="monolith"` attribute option on `<html>` and a block
  `:root[data-style=monolith]{...}` that remaps the existing variables:
  `--bg:#e0e0e0; --ink:#010101; --card:#e0e0e0; --panel:#d6d6d6 (inferred step); --line:#01010133;
  --mute:#4f4f4f (= .65 ink, 6.2:1); --brand:#010101; --brand2:#d0d0d0; --highlight:#010101`.
  Dark theme: `--bg:#010101; --ink:#f1f1f1; --line:#f1f1f159; --mute:#a6a6a6`.
- Keep `--N/--P/--L/--F`, `--ok`, `--bad` unchanged.
- Why first: every later step reads these variables, and the switch lets you A/B the whole look.

### Step 2: typography
- Keep Figtree for body (it is already a clean grotesk; close enough to SK Modernist at text size).
  Add Archivo (wdth 112-125, wght 800) for display only.
- New classes: `.m-display` (uppercase, 800, tracking -.05em, line-height .8) and `.m-label`
  (12px, 700, uppercase, tracking -.01em).
- Section headings (`.sec-h`, `.case-h`, report `h2`): weight 400, tracking -.04em, line-height .95,
  sentence case. This is the Monolith "Artists / Latest news" pattern.
- Body stays 16px/1.55; `.small` stays 14px. Do not adopt the site's 13px body.

### Step 3: title screen (`intro()`, `.title-screen`)
- Background: flat `#010101` (remove the magenta radial gradient and the dot grid).
- `.ts-title`: one display word set huge, edge to edge: "ASSESSOR" in `.m-display` at
  `clamp(56px,14vw,220px)`, with "KumbaraPay" above it as an `.m-label`. Let the coin/magnifier
  illustration overlap the word the way the statue overlaps "MONOLITH" (art on top, z-index).
- `.ts-chips` become a single uppercase label line: `CASE FILE 3.2 · TMMI LEVEL 2 · 45 MIN · SOLO`
  with a 4px dot separator (the header "4:29 PM, ET • NYC" pattern).
- Rating stamps N/P/L/F in `titleArt()` keep their colours; that is the only colour on the screen.
- Primary action "Play the case" stays the one dominant control: full-width-on-mobile
  `.m-block` (white fill on black, 52px, uppercase), not a 3D sunflower button.
  "How to play" becomes `.m-btn` outlined with the ↗ arrow; "Watch the intro" stays a text link
  with hover opacity .65.
- Route map (`.route`): replace the round 56px bubbles with a hairline timeline: a 1px line,
  12px dots (done = filled ink, now = filled `--sun` or white ring, todo = outline), labels as `.m-label`.
  Keep `aria-current="step"`.
- Scroll cue: bottom-right "OPEN THE CASE FILE ↓" label, like the site's "KEEP SCROLLING".

### Step 4: case section (`.case`)
- Background `#e0e0e0`, no dot grid. Layout as the site's 58/41 split: story left, art right.
- `.case-h` ("2,340 customers paid the same bill twice."): section-title style, 400 weight, large.
- `.incident` cards: turn into hairline list rows (`.m-row` without the hover dimming): icon,
  bold line, muted line, separated by `1px solid var(--line)`. Drop the coloured bottom borders.
- `.ceo` quote: a large lead-paragraph quote (about 24px, weight 400) with the attribution as an
  `.m-label`, no card.
- `.stats`: four columns divided by vertical hairlines, the number in display weight
  (`clamp(32px,4vw,56px)`, 700, tracking -.04em), caption below. No tinted backgrounds.
- `.mission` 1-2-3: keep the numbers, set them as big outline numerals is not Monolith; instead
  use `01 / 02 / 03` labels above each column, hairline top border on each column.
- `.golden` rule: becomes the black Sidenote card (`.m-note`), title "Golden rule" with the dot.
  This is the single black element on the grey section, so it gets noticed.
- `.start-card`: a full-width band with a top hairline, like the "BOOK EXPERIENCE" band:
  "READY, ASSESSOR?" in display size on the left, learner code field (Monolith field: transparent,
  1px border, 52px) and the start button in a square cell on the right that fills ink on hover.

### Step 5: task screen (`taskScreen()`, `.desk`, `.binder`)
- Keep the two-column desk. Binder panel: `#d6d6d6`-ish panel or plain grey with a vertical
  hairline between binder and task (the site's split panels), radius 2px.
- Evidence tabs (`.tabs`): list rows rather than rounded tiles: `E1` as `.m-label`, title next to it,
  hairline between rows; selected = full ink text + left 2px ink bar; cited = small filled dot at
  right (the Book page "BOOK ●" dot). Unselected rows at opacity .75, hover to 1.
- `.doc` reader: no card border; kind line as `.m-label`; blockquote with a 1px ink left rule
  instead of the magenta 4px bar.
- Cite button: `.m-btn` with ↗ replaced by a check when cited (`aria-pressed` kept).
- `.step > h3 span` numbers: `01`, `02`, `03` as labels, not black circles.
- Stamps N/P/L/F: keep colours and the stamp idea; make them flat (no 3D shadow), 2px radius,
  coloured 1px border at rest, colour fill when chosen. They remain the visual hero of the task.
- Reasoning options (`.opts label`): hairline rows; chosen = ink border all round + filled radio.
- Submit: `.m-block` dark fill, disabled = opacity .5 with the reason shown below in `.small`.

### Step 6: feedback and dialogs
- `.fb` feedback: grey section with a top hairline; "Your path / Expert path" as two columns
  split by a vertical hairline (the book page tabs layout). Score line as a large display number.
- `.mis` misconception box: black `.m-note` card (Sidenote) instead of yellow.
- How-to dialog (`.howto`): square-ish (radius 2px), grey, scene panel black on the left; dots in
  `.ht-dots` become the site's sticky anchor dots (active white/ink, others 40%).
  Open: opacity 0 -> 1 and translateY 12px -> 0, 600ms outQuart. Backdrop `rgba(1,1,1,.6)`.
- Intro splash (`.splash`): black, one display word per beat ("TIMEOUT", "RETRY", "2×", "AUDIT"),
  the existing scene art kept. Progress dots as a 1px line that fills (already similar).

### Step 7: top bar
- Make `.top` behave like the Monolith header: hide on scroll down / show on scroll up
  (600ms easeOut; JS in motion.md), and show again on `focusin`.
- Brand as an uppercase bold label; progress label as `.m-label`; the 6px step bars become 2px
  hairline segments (done ink, current `--sun` or ink at full, todo 25%).
- Top actions: text links with hover opacity .65, not boxed buttons, but keep 44px hit areas
  with padding. Keep the solid background (no blend mode), because the bar sits over illustrations.
  On mobile keep it solid `#e0e0e0` with a `1px rgba(1,1,1,.2)` bottom border, as the site does.

### Step 8: report and results
- Report heading "Kumbara is at Level 1": display uppercase "LEVEL 1" as the one giant word.
- Score `.big`: display weight, tight tracking.
- Goal-by-goal table: full-width rows with hairlines; rows at .8 opacity that lift to 1 on hover
  (the news-row pattern), rating pills unchanged.
- Results page "For the pilot": textarea on black panel with paper text; "Copy results" `.m-block`.

### Step 9: motion pass
- Replace `--ease-out:cubic-bezier(.22,1,.36,1)` entrance timing with Monolith values: entrances
  600ms outQuart (`cubic-bezier(.165,.84,.44,1)`), hovers 350ms easeOut, sheets 800ms
  `cubic-bezier(.719,.007,.281,.995)`.
- Keep the stamp "thunk" (it is the game's signature and teaches the rating act) but shorten the
  overshoot (scale 1.4 instead of 1.9) so it sits better in a calmer page.
- Optional scroll moment: when the player scrolls from the title screen into the case, flip the
  page background black -> grey with the section-flip snippet (IntersectionObserver class toggle).
- Existing `prefers-reduced-motion` rules stay; add the new header hide/show and section flip to them.

### Step 10: check
- Contrast: every text pair at least 4.5:1, control borders at least 3:1 (use 60% alphas).
- Widths 390 / 768 / 1440, light and dark.
- Keyboard: focus ring visible on grey and black (`outline:2px solid currentColor`).
- Rating colours remain the only saturated colours; nothing else may use red/orange/blue/green.

## 3. What stays exactly as it is
Content and logic in `content.js`, scoring, state, ids and `data-*` hooks used by the event
handlers (`#play`, `#begin`, `#who`, `#start-form`, `#howto-*`, `#sp-*`, `data-doc`, `data-cite`,
`data-rate`, `data-roll`, `data-opt`, `data-level`), the theme toggle, the icon set, and the
N/P/L/F colours.
