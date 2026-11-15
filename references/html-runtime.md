# Static HTML Deck Runtime

## Delivery Shape

Default delivery is one self-contained HTML file:

```text
science-video.html
```

It must open by double-clicking through `file://`. No local server is required.

Optional external assets are allowed only when the user accepts a folder delivery:

```text
science-video/
├── index.html
└── assets/
    ├── images/
    ├── audio/
    └── fonts/
```

Even in folder delivery, do not use `fetch()` for local JSON, `import` for local modules, or an external CDN. Inline the presentation data and runtime; reference media by relative path.

## Page Layout

- Default left stage: 16:9, 960x540 logical pixels, scaled with CSS to the available space.
- Optional portrait stage: 9:16, 540x960 logical pixels, scaled with CSS to the available height.
- Right: narration prompter, current slide metadata, chapter navigation, speed, font size, and clean mode.
- Below the stage: previous/next page, previous/next step, step counter, replay.
- The stage is the screen-capture region; keep it free of controls in clean mode.
- The stage contains no page header, eyebrow row, footer, page number, dots, or running title.
- Do not depend on a fixed browser window size. Compute scale from `innerWidth`, `innerHeight`, and the requested clean mode.

The template uses:

- `landscape.html`: `.slide { width:960px; height:540px }`, content canvas `864x300`, ambient cover `960x540`.
- `portrait.html`: `.slide { width:540px; height:960px }`, content canvas `468x480`, ambient cover `540x960`.
- Canvas backing store at 2x the logical size.
- Layout variants live on `.slide[data-layout="..."]`: `display`, `left`, `right`, `center`, `wide`, and `compact`. They must be applied from `slide.layout` during render.

Keep the root stage metadata in every generated deck:

```html
<html data-orientation="landscape" data-aspect-ratio="16:9"
      data-logical-width="960" data-logical-height="540"
      data-canvas-width="864" data-canvas-height="300">
```

```html
<html data-orientation="portrait" data-aspect-ratio="9:16"
      data-logical-width="540" data-logical-height="960"
      data-canvas-width="468" data-canvas-height="480"
      data-safe-x="52" data-safe-width="436">
```

## Portrait Cover-Safe Area

Short-video apps may display 9:16 content with `object-fit: cover`. On a 1080x2376 screen the 540x960 stage is scaled to full height; the visible source width becomes about 436 logical pixels, with roughly 52px cropped on each side.

- Essential text, nodes, arrows, charts, and current takeaways stay inside stage `x = 52..488`.
- Backgrounds, grids, and accidental particles may bleed outside.
- The portrait template includes a `.safe-guide` overlay shown with `?safe=1`; it must not appear in clean capture.
- The DOM title and takeaway already use the same 52px insets.

## Typography And Overflow

- Minimum rendered font on the stage is 15px. The Canvas `text()` helper clamps to this floor; do not bypass it.
- Keep titles to two lines in content slides and one to two subtitle lines. Use `display` only when the composition gives the title more room.
- Use `overflow:hidden` plus line clamping for DOM text so a long sentence cannot enter the Canvas region. If text is clipped, shorten the copy or split the slide.
- No label, card, arrow, chart annotation, or takeaway may overlap another element. The validator checks Canvas font size, but overlap and visual balance still require browser review.
- Do not add page headers, eyebrows, footers, page numbers, dots, or running titles to the stage.

## Inline Data Model

```js
const presentation = {
  schemaVersion: "1.0",
  title: "TLS 1.3",
  kicker: "NETWORK SECURITY / VISUAL ESSAY",
  sources: "RFC 8446; RFC 5246. 教学示意，协议细节以规范为准。",
  episodes: [{
    name: "正片",
    title: "一次安全握手的旅程",
    slides: [{
      key: "handshake",
      scene: "handshake",
      layout: "left",
      idle: "scan",
      title: "先交换能力，<br><em>再确认身份</em>",
      sub: "三条消息，建立一条加密通道。",
      seconds: 44,
      loop: true,
      lines: ["...", "...", "...", "..."],
      cues: ["...", "...", "...", "..."],
      tip: "每一步只强调一个消息角色。",
      beatSeconds: [9, 12, 12, 11]
    }]
  }]
};
```

Invariants:

- `lines.length === cues.length === beatSeconds.length`.
- `seconds === sum(beatSeconds)`.
- `key` is unique across the deck.
- `scene` maps to a renderer in the `renderers` object.
- `idle` is one of `pulse`, `scan`, `drift`, `glint`, or `orbit`. It is required on every slide.
- Each slide has at least one step. A cover may have one long step.
- `lines` are spoken paragraphs, `cues` are short on-stage takeaways.

## Runtime State

The page owns these variables:

```js
episode;   // current episode index
slides;    // current episode's slides
page;      // current slide index
step;      // current step index inside the slide
playing;   // auto-play flag
spent;     // seconds spent in the current step
ended;     // reached the end of the episode
clean;     // capture-only mode
```

The runtime exposes a debug surface:

```js
window.deck = {
  presentation,
  get slides() {},
  get missingScenes() {},
  get state() {},
  go(page, step),
  draw(progress, ambientTime),
  advance(direction),
  setPlaying(value),
  changeEpisode(index),
  toggleClean(),
  tick(now)
};
```

Use this surface in Node/browser QA. It is not a public API for other Skills.

## Master Clock And Playback

- Use `performance.now()` as the monotonic source.
- `setInterval(() => tick(performance.now()), 50)` advances the beat state.
- `spent` is the number of seconds spent in the current step.
- `beatSeconds[step]` is the readable duration of that step.
- Auto playback advances to the next step when `spent >= beatSeconds[step]`.
- A speed control multiplies beat progression and visual ambient time. Clamp to a small supported set such as `0.8x`, `1.0x`, `1.2x`, `1.5x`.
- Pause sets `playing = false` and preserves `spent`.
- Replay resets `spent` and re-enters the current step.
- Step jump calls `go(page, step)` and resets the scene entrance.

Do not use a `setTimeout` chain for slide sequencing. A single periodic tick is acceptable because it reads the master clock and is idempotent.

## Step Entrance

```js
function animate(now) {
  const elapsed = ((now - animationStart) / 1000) * speed;
  const progress = easeOutCubic(clamp(elapsed / 0.85, 0, 1));
  draw(progress, elapsed);
  const loop = currentSlide().loop !== false;
  if (!reduced.matches && loop) {
    frame = requestAnimationFrame(animate);
  }
}
```

- `progress` is only the entrance progress of the current step.
- Prior steps must render at full opacity.
- The current step may animate its main change during `progress`.
- When `prefers-reduced-motion: reduce`, draw the final state immediately and do not loop.

## Living-Slide Idle Layer

`draw(progress, ambientTime)` draws the selected `slide.idle` layer before the scene renderer:

```js
if (slide.mode !== "ambient") {
  drawIdleMotion(slide.idle || "pulse", ambientTime);
}
renderer();
```

- The idle layer is a low-emphasis background animation, never the only explanation.
- It uses closed-form `sin`, modulo, or seeded positions from `ambientTime`.
- It does not reset or mutate `step`, `spent`, or the current narration state.
- It stays visible when auto-play is paused and while the presenter is recording.
- It must use different types and geometry across pages; do not hard-code the same drifting dots on every slide.
- Scene renderers should also include a content-specific repeating motion for long beats: moving packets, focus pulses, bar shimmer, or orbit markers.

## Renderer Contract

```js
function drawHandshake(progress, time) {
  phase(0, (amount) => { /* nodes and first message */ }, progress);
  phase(1, (amount) => { /* second message */ }, progress);
  phase(2, (amount) => { /* certificate and finished */ }, progress);
  phase(3, (amount) => { /* record layer */ }, progress);
}

const renderers = {
  cover: () => drawCover(ambientTime),
  handshake: () => drawHandshake(progress, ambientTime)
};
```

The renderer must:

- be deterministic for the same `(step, progress, time)`;
- use only inline helpers and its own geometry;
- avoid network, modules, and global timers;
- restore canvas state after each helper;
- avoid random per-frame placement;
- leave a readable final composition.

If a scene name has no renderer, draw a visible missing-scene panel and record it in `missingScenes`; do not silently fall back to another scene.

## Keyboard

| Key | Action |
|---|---|
| Up | Previous slide |
| Down | Next slide |
| Left | Previous animation step |
| Right | Next animation step |
| Space | Play / pause |
| Enter | Play or next step depending on mode |
| Home | First slide |
| End | Last slide |

Ignore when the target is `INPUT`, `SELECT`, `TEXTAREA`, `contenteditable`, a button for non-arrow keys, or `[data-local-keys]`. Ignore `event.isComposing`. Use optional chaining for `closest()` on `document`/`window` targets.

## URL State

Use `history.replaceState` to persist:

```text
?episode=1&page=3&step=2&clean=1
```

Parse with `URLSearchParams` and clamp values. Wrap `replaceState` in `try/catch`; some `file://` contexts restrict history writes.

## Reduced Motion

- Read `matchMedia("(prefers-reduced-motion: reduce)")`.
- Render the final step state without entrance animation.
- Disable continuous ambient loops.
- Keep all text and conclusions visible.
- Do not remove the ability to step through the deck.

## File Protocol Constraints

- `file://` can open inline HTML, CSS, and JavaScript reliably.
- `file://` often blocks `fetch()` of adjacent JSON, module imports, and some storage APIs.
- Microphone and display-capture permission are not reliable from `file://`; they generally require a secure context (`https://` or `localhost`).
- Do not promise that double-clicking gives access to `getUserMedia`, `getDisplayMedia`, or IndexedDB in every browser.
- Inline images as data URLs when they are small; keep large media external and relative.

## Performance

- Cap the backing store at 2x; the portrait canvas is at most 1080x1920, and the landscape content canvas is at most 1728x600.
- Do not create gradients, huge arrays, or new DOM nodes inside every frame.
- Prefer one canvas for the stage; use DOM for static text and controls.
- Pause RAF on `visibilitychange` and when the document is hidden.
- Avoid shadow blur on hundreds of particles.
- Keep the deck usable on a laptop without discrete GPU.

## Recording Handoff

The static deck itself does not need to record. Expose enough data for capture:

- the 16:9 or 9:16 stage rectangle, orientation, and safe insets;
- `episode`, `page`, `step`, and elapsed time;
- slide/step labels;
- narration text and `beatSeconds`.

An external recorder can capture the clean stage. An optional companion recorder page can use `getUserMedia`/`getDisplayMedia` under HTTPS or localhost and export `recording-manifest.json`. See `references/recording.md`.

## Delivery Note

Do not start a server to preview or deliver the deck. If the project needs a multi-file development layout, keep the final build reproducible as one self-contained HTML file and verify that it still works through `file://`.
