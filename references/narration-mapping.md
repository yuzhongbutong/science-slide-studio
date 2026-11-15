# Narration Mapping

## Static Deck Model

For a static HTML deck, narration is inline:

```js
{
  key: "handshake",
  lines: [
    "握手开始时，客户端先发送 ClientHello……",
    "服务端回复 ServerHello……"
  ],
  cues: [
    "客户端先说：<em>我支持什么</em>",
    "服务端选择参数并返回密钥份额"
  ],
  beatSeconds: [9, 12],
  seconds: 21
}
```

Rules:

- One spoken line per visual step.
- The number of steps equals the number of meaningful visual changes, not a fixed four. A slow reveal may use one 15-second beat; a comparison may use five 5-second beats.
- A long animation gets a long beat with a hold. Several short animations get several short beats. Never split one continuous idea into four mechanical paragraphs to satisfy a template.
- A long narration beat must include a repeatable secondary motion that stays active while the sentence is spoken; the conclusion or label itself should remain stable.
- One cue per step; the cue is the short on-stage takeaway, not a duplicate of the paragraph.
- One `beatSeconds` value per step.
- `lines.length === cues.length === beatSeconds.length`.
- `seconds === sum(beatSeconds)`.
- Step `i` uses `lines[i]`, `cues[i]`, and the visual phase `i` in the scene renderer.
- Step 0 must describe what is already visible at the start of the scene. Do not write a line that waits for a later arrow.

## Long-Form Schema

The durable schema for future renderer extraction and cross-skill handoff remains in `references/contracts/`:

```text
Narration
  id
  slideId
  segments[]
    id
    text
    startMs
    durationMs
    audioAssetId
    takeId
    status: empty | recorded | stale | verified
    syncPoints[]
      atMs
      label
      textRange
```

Use milliseconds at the public boundary. The static deck may use seconds for authoring convenience, but convert to integer milliseconds when exporting a manifest.

## Timing Process

1. Write the narration beats before choosing the animation.
2. Estimate spoken duration in the target language.
3. Reserve a readable hold after the sentence lands.
4. Set `beatSeconds` to the total of speech plus hold.
5. Check that the visual change on step `i` is visible while `lines[i]` is being read.
6. Check that the cue and visual highlight the same thing.
7. Check that the slide's total `seconds` covers all beats.

Do not use the same duration for every step. A definition may need 6 seconds; a protocol sequence may need 12.

## Step Count Examples

```js
// One continuous cover animation: one beat is enough.
lines: ["一个完整的长句……"], cues: ["核心命题"], beatSeconds: [16]

// Five-stage process: five beats, each tied to a visible state change.
lines: ["先看全局……", "推进到……", "跟踪……", "聚焦……", "拉回全局……"],
cues: ["全景", "第一层", "第二层", "第三层", "收束"],
beatSeconds: [7, 8, 8, 8, 7]
```

Do not add a beat for a visual change that does not exist. Do not merge two distinct visual changes into one beat if the viewer must understand them separately.

## Sync Points

A step is a visual control point. A sync point is an optional narration reference inside a step.

Use a sync point only when a phrase must land on a precise visual change, for example:

```text
segment: "服务端选择参数并返回密钥份额"
syncPoint: atMs 4200, label "ServerHello arrow reaches client"
```

Do not create sync points for every word. They complicate re-recording and are rarely needed in the MVP.

## Re-record

- Keep the slide/step timeline stable.
- A replacement take is trimmed or padded to the planned duration.
- If the take overflows, warn the user; do not silently move later slides.
- Mark a take `stale` when the text or `beatSeconds` changes.
- Keep the previous take until the user confirms replacement.

## Recording Status

- `empty`: no audio.
- `recorded`: audio exists for the current text.
- `stale`: text or timing changed after the take.
- `verified`: the user reviewed the take and its sync.

## Accessibility

- Display the full narration text in the prompter.
- Keep the current step highlighted.
- Do not rely on audio alone for a technical claim.
- Provide a transcript or export the inline text.
- Respect reduced motion; the text and final visual state must still make sense.
