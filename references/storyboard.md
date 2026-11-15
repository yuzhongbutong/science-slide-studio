# Storyboard

## Storyboard Record

```text
Presentation: <title>
Audience: <audience>
Objective: <one sentence>
Stage: 16:9 / 960x540 logical canvas (default) | 9:16 / 540x960 (portrait, safe width 436)
Source refs: <ids>

Chapter <id> — <title>
  Slide <id> — <title>
    Knowledge goal: <one sentence>
    Layout: <layout family>
    Layout variant: <display | left | right | center | wide | compact>
    Idle motion: <pulse | scan | drift | glint | orbit>
    Visual metaphor: <metaphor or diagram>
    Scene <id>:
      Scene grammar: <hero | protocol | hub | matrix | split | timeline | chart | cutaway | camera | summary>
      Visual state: <what the viewer sees>
      Narration beat: <what is said>
      Motion need: <reveal | animation category>
      Motion purpose: <what changes and why>
      Repeatable motion: <what keeps moving during the hold>
    Narration steps: <1 | 3 | 5 | ...; match the number of visual phases>
      Step holds: <readable pauses>
    Sources: <refs>
    Risks: <accuracy or visual risks>
```

## Example

```text
Presentation: TLS 1.3 — 一次安全握手的旅程
Audience: 有基础网络概念的技术从业者
Objective: 理解 TLS 1.3 握手为什么能建立共享密钥并验证身份

Chapter tls — 建立安全连接
  Slide tls-01 — 三条消息的往返
    Knowledge goal: 先识别客户端、服务端和握手消息的顺序
    Layout: sequence diagram
    Layout variant: left
    Idle motion: scan
    Visual metaphor: 两条生命线之间的消息箭线
    Scene tls-01-s1:
      Visual state: Client/Server 两个节点，三条消息箭头
      Narration beat: 客户端先发出 ClientHello
      Motion need: diagram + particle-data-flow
      Motion purpose: 展示消息顺序和方向
      Repeatable motion: 握手消息包沿着生命线循环移动
      Narration steps: 4
      Step holds: ClientHello / ServerHello / Finished
    Sources: rfc8446
```

## Rules

- Write the narration beat before choosing the motion.
- Write the readable hold before adding another animation.
- Step 0 must already show the first meaningful visual state, not an empty frame.
- One narration line, one cue, and one duration per step.
- The number of steps follows the animation. Do not force four beats when the visual has one or seven phases.
- Every slide needs one repeatable idle motion and at least one content-specific motion during long holds.
- Do not plan a page header, eyebrow row, footer, page number, or running title.
- Vary layout variants across the deck; do not reuse the same title position on every slide.
- Mark the reason for every scene.
- Mark the source for every factual claim.
- If the storyboard cannot be understood without the animation, the static composition is not ready.
