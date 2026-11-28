---
name: science-slide-studio
description: Create or edit science slides and interactive presentations only when the requested deliverable is an HTML slide or HTML slide deck, delivered as a self-contained static HTML file with narration and rich animation. Do not use for non-HTML slides, direct video generation or rendering, MP4/WebM, short videos, or HTML-to-video projects without a requested HTML slide deliverable. For HTML slide animation components, coordinate with science-motion-studio through the public handoff.
metadata:
  short-description: "Design rich single-file HTML science decks"
  version: "0.6.0"
  contract: "1.0"
---

# Science Slide Studio

Turn a science topic, script, outline, or technical document into a designed explainer deck that teaches a concept instead of reading a transcript over slides.

## Default Deliverable

Generate one self-contained `.html` file that the user can double-click and open through `file://`.

- Default: a landscape 16:9 stage on a 960x540 logical canvas, with CSS scaling and a 2x backing store.
- Optional: a portrait 9:16 HTML slide stage on a 540x960 logical canvas, also suitable for later recording.
- Right: the synchronized narration prompter, chapter navigation, timing, speed, and playback controls.
- Inside the stage: slide composition, Canvas/SVG/DOM animation, scene transitions, progress, and a clean-capture mode.
- All CSS, JavaScript, presentation data, and small assets are inline. No server, build step, module import, `fetch`, CDN, or network request is required.

Choose one template before designing the storyboard:

| Target | Template | Logical stage | Content canvas |
|---|---|---|---|
| Landscape HTML slides, desktop, course, default | `assets/templates/static-deck/landscape.html` | 960x540 | 864x300 |
| Portrait HTML slides, optionally recorded for Douyin/Reels/Shorts | `assets/templates/static-deck/portrait.html` | 540x960 | 468x480 |

Replace the template's sample story and scene renderers; keep the single-file runtime shell. The bundled TLS sample is a QA fixture, not required content.

### Portrait Douyin Safe Area

Do not fill the full 540px width with essential content. A 9:16 video is often displayed with `object-fit: cover` in a taller phone viewport. On a 1080x2376 (20:9) screen, the stage scales to the screen height, producing a visible logical width of about 436px: roughly 52px is cropped from each side.

- Keep titles, labels, nodes, arrows, charts, and takeaways inside `x = 52..488`.
- Decoration, background grids, and particles may bleed into the outer 52px margins.
- Use the same 52px inset for the DOM text bands and the Canvas content.
- Open the portrait template with `?safe=1` to show the cover-safe overlay; remove or hide it before delivery.
- Add `data-safe-x="52"` and `data-safe-width="436"` to the `<html>` element so validators can check the contract.

The visual quality bar is a canvas-essay format: one clear visual argument per slide, a number of readable animation steps that matches the visual phases, and a visible change on every step. A multi-slide deck should normally use at least four different scene grammars, three animation categories, and two layout variants. Do not reuse one layout or one reveal for the whole deck.

## When To Use

Use this skill only when the user requests an HTML slide, HTML slide deck, or interactive HTML slide presentation. Within that scope, use it to:

- analyze a topic, script, outline, article, or technical document;
- build a knowledge structure and chapter/slide/scene breakdown;
- design visual storytelling, storyboard, layouts, and narration mapping;
- identify which ideas need animation and specify the visual change;
- implement rich inline Canvas/SVG/CSS scenes in a static HTML deck;
- add step playback, auto playback, keyboard control, speed, and clean capture;
- prepare narration, re-record, screen-capture, and source-verification handoff.

Do not use it to build a standalone animation package or a separate renderer product. For reusable motion design, use the public handoff in `references/motion-handoff.md`; if `science-motion-studio` is available, ask the coordinating Codex agent to load it.

### Entry Boundary

- Create or edit an HTML slide or animated HTML slide deck: use this skill.
- Create an HTML slide deck that the user will later record as a video: use this skill for the deck; keep the recording handoff.
- Generate or render a video directly: do not use this skill or delegate the video work to `science-motion-studio`. Follow the requested video workflow.
- A science topic, narration script, storyboard, 16:9/9:16 format, or HTML implementation alone does not establish HTML slide intent. Do not convert a video request into a slide deck.
- Non-HTML slides, including PowerPoint-only deliverables, are outside this skill's scope.
- If HTML slides and a video are both requested, use this skill only to create or edit the HTML slides; follow the video workflow for rendering.
- If the deliverable is genuinely unclear, clarify whether the user wants HTML slides or a rendered video before choosing this workflow.

## Workflow

1. **Intake**: Identify audience, purpose, language, target duration, source material, and accuracy constraints.
2. **Content analysis**: Build the claim/concept map, prerequisites, sequence, misconceptions, and source list. Read `references/content-analysis.md`.
3. **Storyboard**: Define chapters, slides, scene grammar, visual goals, narration beats, and readable holds. Read `references/visual-storytelling.md` and `references/storyboard.md`.
4. **Slide design**: Choose a layout by the knowledge relationship, not by habit. Read `references/slide-layouts.md`.
5. **Narration mapping**: Write one spoken line per visual step, with a matching cue and duration. Use as many steps as the animation needs: one long beat for a slow reveal, several short beats for fast comparisons. Do not force a fixed count. Read `references/narration-mapping.md`.
6. **Motion plan**: Mark the animation category, purpose, target, steps, timing, and repeatable idle motion for each scene. Read `references/animation-recipes.md`; for a complex category, ask the coordinating agent to load `science-motion-studio` and request the relevant animation through the public handoff.
7. **Inline implementation**: Implement each scene as a deterministic renderer inside the HTML. Read `references/html-runtime.md` and `references/animation-recipes.md`.
8. **Assembly**: Copy the selected static template, replace `presentation`, add scene renderers, and keep the left-stage/right-prompter layout.
9. **Validation**: Run `node scripts/validate-static-deck.mjs <file.html>` and the structural tests. Open the file directly and check scenes, steps, keyboard, reduced motion, and console errors. Read `references/quality-gates.md`.
10. **Recording handoff**: Keep the deck static. Use the stage rectangle and step cues for external screen capture or an optional companion recorder. Read `references/recording.md`.

## Hard Rules

- One slide has one primary knowledge goal; supporting points are secondary.
- One narration line, one cue, and one `beatSeconds` entry per visual step. Their array indexes must match.
- The number of narration steps is content-driven. A slide may use 1, 3, 5, or more steps; never pad or merge beats just to reach four.
- Step 0 must already show a meaningful visual state. Do not reserve the first step for an empty grid.
- Every step must change what the viewer sees. A text swap alone is not an animation step.
- Use animation only to explain change, sequence, causality, structure, scale, or comparison. Remove decorative motion.
- Every slide must have at least one repeatable idle animation that runs without keyboard or playback input. Use `idle: pulse | scan | drift | glint | orbit`; vary it by page and tie it to the scene's system rather than adding random decoration.
- A long narration beat must keep secondary motion alive at a slower cadence. Animate packets, scan lines, focus pulses, bar shimmer, ambient particles, or orbit markers while the main conclusion stays stable.
- Keep the stage readable at 960x540 or 540x960. Animation must not cover the title, current takeaway, or labels.
- All rendered slide text must be at least 15px. This applies to Canvas labels, captions, chart annotations, and DOM copy. Never use tiny 9-12px labels to squeeze in more content; reduce the number of labels instead.
- No text, chart, arrow, card, or image may overlap another element or overflow the stage. If content does not fit, split the slide or shorten the copy; do not shrink below 15px.
- Do not render a page header, eyebrow row, footer, page number, dots, or running title. The slide should contain only the idea, its visual, and optional in-scene takeaways.
- Do not reuse one fixed composition for the whole deck. Vary title alignment, title scale, reading order, diagram structure, and negative space. The `layout` field must select at least two layout variants in a multi-slide deck.
- Theme and palette are content-derived. Choose colors, typography, texture, and contrast from the subject and audience. Do not default every deck to the sample dark teal/coral palette.
- In portrait, keep essential content inside the 436px Douyin cover-safe width. Do not let camera moves, labels, or arrows enter the outer 52px margins.
- Time is deterministic and driven by the presentation clock. Do not create `setTimeout` chains or independent master loops.
- No `Math.random()` per frame. Particles and simulations must use closed-form or seeded positions.
- Use Canvas 2D for diagrams, charts, particles, and camera-like canvases. Use DOM/CSS for text and layout. Use SVG when it is clearer. Use Three.js/WebGL only when spatial depth is part of the knowledge point.
- No CDN, external font, external stylesheet, module import, `fetch`, or local HTTP server in the delivered file.
- Do not hard-code the installation path of `science-motion-studio`. Do not import its private modules.
- Preserve source references for every technical claim and number. Label teaching schematics as illustrations.
- Keep `SKILL.md` as a router and workflow; put detailed rules in `references/`.

## Content Model

The static deck uses one inline object:

```js
presentation = {
  schemaVersion: "1.0",
  title,
  kicker,
  sources,
  theme: { id, motionProfile, tokens: { background, surface, text, muted, accent, accentSecondary, line, fontSans, fontMono } },
  episodes: [{
    name,
    title,
    slides: [{
      key, scene, layout, idle, title, sub,
      seconds, mode?, loop?,
      lines[], cues[], tip, beatSeconds[]
    }]
  }]
}
```

- `Slide` is the page the viewer navigates to.
- `scene` selects a canvas renderer such as `handshake`, `camera`, `flow`, `split`, or `summary`.
- `layout` selects a composition variant such as `display`, `left`, `right`, `center`, `wide`, or `compact`. It controls title placement and scale, not the scene's visual grammar.
- `idle` selects the repeatable background layer: `pulse`, `scan`, `drift`, `glint`, or `orbit`. The runtime draws it from the master ambient time even when auto-play is paused.
- `theme.tokens` drives the runtime CSS variables and Canvas palette. Replace the sample colors and fonts when the subject calls for a different visual language; do not ship the TLS fixture palette as a default brand.
- `lines` are the spoken paragraphs; `cues` are the short on-stage takeaways; `beatSeconds` are their durations.
- `seconds` must equal the sum of `beatSeconds`.
- Keep the richer Presentation/Scene/Animation schemas in `references/contracts/` for future renderer extraction and cross-skill handoff.

One slide may contain multiple scenes over time, but the static template defaults to one scene renderer per slide with multiple steps. Do not add a generic scene framework unless the deck actually needs it.

## Typography And Layout Freedom

The template provides a safe shell, not a house style. Treat layout as a content decision:

- Use `display` for a hero idea, `left`/`right` for asymmetric composition, `center` for a single balanced claim, `wide` for diagrams that need the full measure, and `compact` for dense but short statements.
- Alternate title position and scale across slides. Do not place every title at the same coordinates.
- Use negative space deliberately. A slide with one strong object and no takeaway can be stronger than a slide with four labels.
- Keep text blocks within their measured region. Prefer 2 title lines and 1-2 subtitle lines; if the title needs more, rewrite it.
- Build the Canvas composition around the current layout. Do not reuse identical node positions for every scene.
- Use a coherent palette across the deck, but adapt it to the subject through `presentation.theme.tokens`. Keep contrast sufficient for labels and charts.
- Vary both title placement and takeaway alignment. A fixed bottom takeaway on every page is still a repeated template.

## Layout Selection By Stage

Landscape 16:9 supports horizontal comparisons, timelines, wide architecture diagrams, and side-by-side data. Portrait 9:16 favors vertical stacks, two-actor columns, central hubs, and top-to-bottom sequences. Do not merely compress one into the other; redesign the reading order.

Choose by relationship:

- Opening/hero: full-bleed ambient visual with title.
- Protocol/sequence: two actors and directional message arrows.
- Pipeline/process: staged nodes with flow and state.
- Architecture/hierarchy: layered blocks with progressive reveal.
- Matrix/attention/data table: grid heatmap with row/column focus.
- Contrast: split screen, before/after, or two-version comparison.
- Change over time: timeline or evolution strip.
- Magnitude/trend: animated bar, line, or scatter chart.
- Structure: exploded view, cutaway, or labeled cross-section.
- Spatial relation: camera push/pull over a diagram.
- Synthesis: orbit, chain, or three-point summary.

Read `references/slide-layouts.md` for composition rules and `references/animation-recipes.md` for matching scene recipes.

## Motion Handoff

Write a public request when motion work is delegated:

```text
contracts/motion-requests/<requestId>.json
```

Include presentation/slide/scene IDs, knowledge point, animation purpose, visual change, target elements, duration, playback mode, neighboring scenes, visual style, and timeline constraints.

For a static deck, accept an **inline renderer** response:

- animation metadata and step table;
- a deterministic draw function or code block using the deck's `ctx`, palette, helpers, and `(step, progress, time)` inputs;
- integration notes and a standalone visual description;
- no required import from another Skill directory.

If the Motion Skill returns a standalone package, treat it as a design reference. Extract or rewrite the deterministic render logic inline in the deck; do not import the package under `file://` and do not copy its private runtime blindly.

If motion design is unavailable, implement a limited but meaningful inline fallback: reveal, draw-on, count-up, or camera push. Mark it as `fallback`, and never silently remove a visual change required for comprehension.

## Static Runtime Contract

The generated page must expose:

- One master clock using `performance.now()`, with a 50 ms tick for beat progression.
- A continuous requestAnimationFrame idle loop that keeps the current slide alive while the user reads or records. Only `prefers-reduced-motion` may stop it.
- `page`, `step`, `playing`, `spent`, `ended`, and `clean` state.
- `go(page, step)`, `advance(direction)`, `setPlaying(boolean)`, and per-scene `draw(progress, time)`.
- Step navigation, page navigation, auto playback, pause, replay, speed, chapter jump, and clean-capture mode.
- `window.deck` debug surface for QA: presentation, current slides, state, missing scenes, and navigation functions.

Keyboard:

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

Ignore shortcuts in inputs, selects, textareas, contenteditable elements, buttons (for non-arrow keys), and `[data-local-keys]`. Ignore composition events. Call `preventDefault()` only when handled.

## Recording

The static deck is presentation-first. Microphone and screen capture are optional and permission-bound.

- `getUserMedia` and `getDisplayMedia` need a secure context. Do not promise they work from a double-clicked `file://` page.
- Recommended MVP: use an external screen recorder (OBS, QuickTime, or OS capture) while the deck runs fullscreen/clean.
- Optional companion recorder: a separate page served over localhost or HTTPS that records audio/video and consumes the deck's stage rectangle and cues. It is not part of the single-file deck.
- Keep narration text, per-step `beatSeconds`, `recording_status`, and `syncPoints` in the exported manifest.
- Screen capture captures a user-selected surface, not an arbitrary DOM region. Record the whole stage window (16:9 or 9:16) or crop later with FFmpeg using stage metadata.

Read `references/recording.md` before implementing any capture UI.

## Quality Gates

Before delivery:

- `node scripts/validate-static-deck.mjs <file.html>` passes.
- The file opens by double-click with no server, CDN, module import, or network request.
- Every scene has a registered renderer; no missing-scene state appears.
- Every slide has clear narration, matching cues, and readable holds.
- Narration step counts follow the animation; the deck is not forced into four beats per slide.
- Every slide has a visible repeating idle animation and keeps requesting frames without input.
- Animation advances on every step and remains readable at 960x540 or 540x960.
- Every rendered font on the stage is at least 15px; no label uses tiny type to fit.
- No DOM block, Canvas label, card, arrow, or chart overlaps another element or leaves the stage.
- No page header, eyebrow row, footer, page number, or running title is present.
- Multi-slide decks use at least two layout variants and do not repeat one fixed composition.
- Palette and typography fit the subject; the sample colors are not treated as a default brand.
- Portrait critical content stays inside the 436px cover-safe width; `?safe=1` confirms the overlay.
- Auto playback, pause, replay, previous/next step, speed, Home/End, and clean mode work.
- Inputs, selects, and buttons are isolated from global shortcuts.
- Reduced motion produces a readable final state.
- Technical claims cite sources; teaching schematics are labeled.

## Reference Map

- `references/content-analysis.md` — input analysis, knowledge structure, decomposition.
- `references/visual-storytelling.md` — metaphor, focus, continuity, rhythm.
- `references/slide-layouts.md` — layout families and selection rules.
- `references/storyboard.md` — storyboard record and examples.
- `references/narration-mapping.md` — line/cue/beat model, sync points, re-record.
- `references/animation-recipes.md` — ten animation categories as inline Canvas/CSS recipes.
- `references/motion-handoff.md` — public request and inline-renderer response.
- `references/html-runtime.md` — single-file runtime, state, keyboard, performance.
- `references/recording.md` — static-deck recording and capture options.
- `references/quality-gates.md` — automated and manual acceptance.
- `references/contracts/` — long-lived Presentation/Animation/Narration/Recording schemas.
- `assets/templates/static-deck/landscape.html` — default 16:9 working deck and QA fixture.
- `assets/templates/static-deck/portrait.html` — optional 9:16 deck with Douyin cover-safe overlay.
- `assets/templates/themes/` — visual token examples.
- `scripts/validate-static-deck.mjs` — single-file and data-model validator.
