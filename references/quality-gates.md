# Quality Gates

## Automated Static Checks

Run:

```bash
node science-slide-studio/scripts/validate-static-deck.mjs path/to/science-video.html
node --test science-slide-studio/tests/static-deck.test.mjs
node science-slide-studio/scripts/validate-skill.mjs
```

The static validator checks:

- at least one inline `<script>` and one inline `<style>`, with no external script or stylesheet;
- no external script, stylesheet, module import, `fetch`, `XMLHttpRequest`, or WebSocket;
- no CDN or localhost dependency in the delivered file;
- no `setTimeout` timeline and no per-frame `Math.random()`;
- required stage, prompter, timeline, and control IDs;
- non-empty presentation/episode/slide data;
- `lines`, `cues`, and `beatSeconds` have equal lengths;
- `seconds` equals the sum of `beatSeconds`;
- unique slide keys;
- every scene has a registered renderer at every step;
- every scene can draw at progress `0`, `0.5`, and `1` without throwing;
- every step produces visible text/values at its final state;
- every slide declares a supported `idle` motion and produces a different drawing at two ambient times;
- every slide keeps requesting animation frames after its entrance completes;
- every rendered Canvas font is at least 15px;
- no `.eyebrow` header or `.slide-footer` footer is present in the delivered deck;
- multi-slide decks declare at least two `layout` variants;
- template orientation metadata: landscape `960x540` with `864x300`, portrait `540x960` with `468x480`;
- portrait `data-safe-x="52"` and `data-safe-width="436"`, plus the `.safe-guide` overlay;
- the default template is the landscape 16:9 deck;
- `window.deck` is exposed for QA.

The Node harness stubs the DOM and Canvas; it catches syntax, initialization, missing renderers, and common runtime errors without launching a browser. It does not prove visual quality or real permission behavior.

## Browser Checks

Open the file directly (double-click or `file://`). Check:

- no console errors on load or scene change;
- the stage is 16:9 or 9:16 as declared and scales without clipping;
- every visible font is at least 15px, including Canvas labels and chart annotations;
- no title, subtitle, takeaway, card, label, arrow, or chart overlaps another element or leaves the stage;
- no page header, eyebrow, footer, page number, dots, or running title remains;
- title alignment and scale vary across slides; content is not placed at the same coordinates every time;
- narration step counts vary with the animation, not a fixed four per slide;
- the portrait `?safe=1` overlay matches the intended 436px visible width;
- no title, label, arrow, chart, or takeaway enters the portrait outer 52px margins;
- every step produces a visible change;
- every slide stays visibly alive without keyboard, pointer, or auto-play input;
- a long narration beat has secondary motion, while the main conclusion stays stable;
- idle motion types vary across pages and do not read as the same background loop;
- step 0 is meaningful, not an empty grid;
- prior steps remain visible where required;
- auto playback pauses, resumes, replays, and changes speed;
- Up/Down, Left/Right, Space, Enter, Home, End work;
- inputs, selects, and buttons are not hijacked by global shortcuts;
- clean mode hides the prompter and capture chrome;
- URL `episode/page/step/clean` state restores correctly;
- reduced motion shows a readable final state;
- the page remains readable at 1280x800, 1440x900, and a narrow window.

Use Playwright or another host-side browser only when browser launch is permitted. The static deck must not require a local server to pass these checks, except for recording permissions.

## Visual Checks

- One primary knowledge goal per slide.
- Layout chosen by relationship, not habit.
- At least four scene grammars in a multi-slide deck.
- At least three animation categories across the deck.
- Every animation has a stated purpose and a readable hold.
- Every page has a repeatable idle animation; at least one element moves without user input.
- The active focus is obvious; secondary elements are dimmed, not deleted.
- No arrow, particle, camera move, or transition covers the title, takeaway, or labels.
- Portrait camera moves settle on a focus that is fully inside the cover-safe width.
- The final state is understandable without motion.
- Visual style is consistent across the deck; categories may vary.
- Palette and typography are derived from the content, not copied from the sample theme by default.

## Narration Checks

- Every step has one spoken line, one cue, and one duration.
- The cue matches the visual change on that step.
- The line does not describe a visual that appears one step later.
- No step overflows the slide duration.
- Technical claims have sources.
- Illustrative numbers, tokenizations, weights, and architectures are labeled as teaching schematics.

## Recording Checks

Microphone and screen capture are permission-bound and are not guaranteed from `file://`.

- Denied permission shows a clear state and does not break playback.
- Screen capture uses a user-selected surface.
- The stage rectangle and step cues are recorded for later crop/assembly.
- Pause/resume does not corrupt the manifest.
- Re-recording does not silently shift later slides.

## Engineering Checks

- No hard-coded Skill installation path.
- No private import from `science-motion-studio`.
- No absolute local asset path.
- No reference to the removed `static-deck/template.html` path.
- No leaked RAF, listener, canvas context, or media stream.
- The delivered file works without Codex and without network access.
- The template's `window.deck` surface is retained for QA.
