# Recording And Capture

## Default: Static Deck Plus External Capture

The default deck is a single HTML file that opens through `file://`. It is designed so the user can read the prompter, drive the animation, and capture the stage with a trusted screen recorder. Use the 16:9 template by default, or the 9:16 portrait template for short-video delivery.

Recommended MVP workflow:

1. Open the deck.
2. Press `F` or use the clean button to hide the prompter and controls.
3. Enter fullscreen if the recorder needs a stable surface.
4. Record the stage window with the microphone in the recorder.
5. Use the deck's step cues and exported timing data for assembly.

This avoids browser permission variability and keeps the deck fully static.

## Browser Constraints

- `getUserMedia` and `getDisplayMedia` require a secure context in modern browsers. `file://` is not a reliable secure context for these APIs.
- The browser and operating system may require separate microphone permissions.
- Request permission only after a user action and show a clear denied/unsupported state.
- `getDisplayMedia` lets the user choose a tab, window, or screen. The page cannot force an arbitrary DOM region.
- Element/Region Capture is an optional Chromium enhancement; do not make it an MVP dependency.
- A page cannot silently record in the background or bypass the user's capture picker.

## Optional Companion Recorder

If built-in capture is required, create a separate companion page outside the delivered deck and serve it from `https://` or `localhost`.

The companion page may:

- display or embed the deck in a 16:9 or 9:16 container;
- call `getUserMedia({ audio: true })`;
- call `getDisplayMedia({ video: true, audio: false })` after a gesture;
- mix microphone audio with captured audio through Web Audio;
- record with `MediaRecorder` (WebM/Opus for MVP);
- store takes in IndexedDB;
- export `recording-manifest.json`.

The companion recorder is not a third Skill and is not part of the single-file deck. It is an optional delivery option.

## Segment Recording

- Default to one narration segment per slide, or one segment per step when the slide has distinct visual beats.
- Use `MediaRecorder` with a supported MIME type, preferably `audio/webm;codecs=opus`.
- Store `takeId`, slide/step IDs, duration, MIME type, creation time, and text hash.
- Keep the previous take until the user confirms replacement.
- Support pause/resume.
- Mark a take `stale` when the narration text or timing changes.
- Do not silently reflow later slides when a new take is longer; warn the user and preserve the timeline for MVP.

## Manifest

Export data shaped like:

```json
{
  "schemaVersion": "1.0",
  "presentationId": "tls-1",
  "recordingId": "rec-001",
  "mode": "screen",
  "mimeType": "video/webm;codecs=vp9,opus",
  "durationMs": 210000,
  "clockOriginMs": 0,
  "stageRect": { "orientation": "portrait", "width": 540, "height": 960, "scale": 1.6, "safeInsets": { "left": 52, "right": 52 } },
  "cues": [
    { "atMs": 0, "kind": "slide-enter", "slideId": "cover", "stepIndex": 0 },
    { "atMs": 16000, "kind": "slide-enter", "slideId": "handshake", "stepIndex": 0 },
    { "atMs": 25000, "kind": "step-enter", "slideId": "handshake", "stepIndex": 1 }
  ],
  "takes": [
    { "takeId": "take-1", "slideId": "cover", "startMs": 0, "durationMs": 16000, "status": "recorded" }
  ]
}
```

Use relative capture time for cues; keep the presentation clock offset so a take can be aligned to the deck later.

## Sync Model

- The deck's `lines`, `cues`, and `beatSeconds` are the source of truth for visual steps.
- A narration take records `slideId`, optional `stepIndex`, `startMs`, and `durationMs`.
- If the user records per slide, align the take start to the slide start.
- If the user records per step, align each take to the step's `beatSeconds` start.
- On replay, do not assume the recorded audio duration equals the planned duration; trim or pad and warn on overflow.
- Keep `syncPoints` optional; use them only when a phrase must land on a specific visual change.

## Video Assembly

- MVP: WebM from `MediaRecorder`; use FFmpeg for MP4, crop, scale, or muxing.
- Capture the whole stage window and crop using `stageRect` metadata.
- For portrait short-video delivery, preserve the 52px side insets when cropping or reframing; assume `object-fit: cover` may crop them on taller phones.
- Mix microphone and system audio explicitly; do not assume the browser captures both.
- Keep the original takes and the manifest; assembly should be reproducible.
- Do not add a full video editor to the deck.

## Verification

- Test a real microphone in Chrome and Safari on the host.
- Test permission denial and missing devices.
- Test pause/resume and page reload persistence.
- Test a real display capture and confirm the selected surface.
- Confirm the exported WebM plays and cues match the visuals.
- Confirm the static deck itself still works with no network and no server.
